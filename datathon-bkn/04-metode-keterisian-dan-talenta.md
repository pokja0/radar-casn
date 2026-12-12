# 04 · Metode usulan: keterisian formasi dan talenta tersaring tempat

Dokumen ini menjelaskan metode untuk Modul B dan C di proposal. Berbeda dari
`03`, sebagian besar **belum dibangun**. Tiap bagian disusun sebagai resep:
pertanyaan → data → langkah → cara menguji → jebakan.

---

## A. Faktor yang memengaruhi keterisian formasi

### A.1 Pertanyaan

> Formasi seperti apa yang kursinya tidak terisi, dan faktor apa yang bisa
> diubah pemerintah untuk menaikkan keterisian?

### A.2 Satuan dan target

- **Satuan analisis:** satu formasi (instansi × jabatan × lokasi × jenis)
  pada satu tahun seleksi (2021, 2024).
- **Target:** `terisi_f` dari `kuota_f` kursi. Karena berupa "berapa dari
  berapa", target alaminya **binomial**, bukan persentase biasa. Formasi
  kuota 1 dan kuota 50 tidak diperlakukan sama.

Di repo saat ini, keterisian baru tersedia per **instansi** (`fill21`,
`fill24`, `sisa24` di `instansi.json`). Per formasi perlu dibangun ulang dari
`Scraping CASN/clean_data` (PDF hasil akhir per instansi).

### A.3 Faktor kandidat

Kelompokkan supaya mudah dijelaskan:

| Kelompok | Faktor | Sumber di repo |
|---|---|---|
| Persaingan | pelamar per kursi (log), peserta SKD per kursi, % lulus ambang SKD | histori 2021/2024, estimasi 2026 |
| Syarat | jumlah jurusan diterima, jenjang, butuh STR, batas usia, jenis formasi | `jmlJurusan`, `str`, `usia`, `jenis` |
| Suplai | lulusan PDDikti nasional dan lokal (prodi diterima, ≤35 th) | `suplaiNasional`, `suplaiLokal` |
| Lokasi | provinsi, pulau, jarak ke ibu kota provinsi, status 3T | `lat/lon`, `provinsi` |
| Daya tarik | gaji min/maks, instansi pusat vs daerah | `gajiMin`, `gajiMax` |
| Struktur | kuota formasi, total kuota instansi, perubahan kuota dari tahun lalu | `kuota`, `kuotaVs2024` |

### A.4 Langkah membangun model

**Langkah 1 · Baseline yang mudah dijelaskan: regresi logistik binomial.**

```
terisi_f ~ Binomial(kuota_f, p_f)
logit(p_f) = β0 + β1·log(rasio_f) + β2·log(jmlJurusan_f) + β3·log(suplaiLokal_f) + ...
```

`logit(p) = log(p / (1−p))`. Koefisien dibaca sebagai *odds ratio*:
`e^β2 = 1,4` berarti melipatgandakan jumlah jurusan menaikkan peluang
(odds) kursi terisi 1,4 kali, faktor lain tetap.

Di R:

```r
m1 <- glm(cbind(terisi, kuota - terisi) ~ log(rasio) + log(jml_jurusan) +
            log1p(suplai_lokal) + str + jenis + log(gaji_min),
          family = binomial, data = formasi_hist)
summary(m1); exp(coef(m1))
```

**Langkah 2 · Model hierarkis (bertingkat).** Formasi dalam instansi yang
sama saling mirip (budaya rekrutmen, waktu pengumuman). Tambahkan efek acak
instansi dan jabatan:

```
logit(p_f) = β0 + Xβ + u_instansi + v_jabatan
u ~ Normal(0, σ_u²),  v ~ Normal(0, σ_v²)
```

Efek acak memberi **shrinkage**: instansi dengan sedikit formasi ditarik ke
rata-rata nasional, mirip prinsip `k` nasional di `03`.

```r
library(lme4)
m2 <- glmer(cbind(terisi, kuota - terisi) ~ log(rasio) + log(jml_jurusan) +
              log1p(suplai_lokal) + str + jenis + (1 | instansi) + (1 | jabatan),
            family = binomial, data = formasi_hist)
# Versi Bayesian (interval lebih jujur untuk data kecil):
# brms::brm(terisi | trials(kuota) ~ ... + (1|instansi) + (1|jabatan), family = binomial)
```

Kalau data lebih "menyebar" dari binomial (banyak formasi 0% atau 100%),
pakai **beta-binomial** (`brms` family `beta_binomial`).

**Langkah 3 · Model pembanding non-linear.** Gradient boosting (LightGBM/
XGBoost) dengan SHAP value untuk memeriksa apakah ada efek non-linear yang
terlewat (misalnya keterisian anjlok tajam di bawah 3 pelamar per kursi).
Kalau boosting tidak jauh lebih akurat, **pilih model hierarkis** karena
lebih mudah dijelaskan ke juri dan pembuat kebijakan.

### A.5 Cara menguji

- **Validasi temporal:** latih di 2021, uji di 2024. Inilah skenario nyata
  (memprediksi tahun yang belum terjadi).
- **Grouped CV per instansi:** pastikan model tidak menghafal instansi.
- **Ukuran:** Brier score atau log-loss per kursi; kalibrasi (formasi yang
  diprediksi 70% terisi memang terisi ±70%); AUC untuk "ada kursi kosong ya/tidak".
- **Baseline:** "keterisian = rata-rata instansi tahun lalu". Model harus
  mengalahkannya.

### A.6 Dari model ke rekomendasi

1. **Skor risiko kosong** per formasi 2026: `kuota × (1 − p̂)` = perkiraan
   kursi kosong.
2. **Simulasi "bagaimana jika"**: ubah satu faktor yang bisa dikendalikan
   (tambah jurusan serumpun, gabung lokasi, longgarkan STR untuk jabatan
   tertentu) lalu hitung ulang `p̂`. Tampilkan sebagai "tambahan kursi
   terisi".

### A.7 Jebakan

- **Korelasi bukan sebab.** Formasi dengan banyak jurusan mungkin memang
  jabatan umum yang diminati. Bahasakan hasil sebagai "faktor yang
  berasosiasi", dan untuk klaim sebab cari eksperimen alami (misalnya
  jabatan yang syarat jurusannya berubah antara 2021 dan 2024).
- **Rasio pelamar adalah hasil, bukan input**, untuk peramalan sebelum
  pendaftaran. Untuk peringatan dini, gunakan estimasi rasio dari Modul A,
  bukan rasio akhir yang belum diketahui.
- **Kursi kosong karena mundur** berbeda dari kosong karena tak ada yang
  lulus. Pisahkan bila datanya ada.

---

## B. Mengukur talenta yang tersaring karena tempat

### B.1 Pertanyaan

> Berapa banyak pelamar yang gagal **bukan karena nilainya kurang**, melainkan
> karena bersaing di formasi yang padat, padahal ada formasi serupa yang
> kosong atau diisi nilai lebih rendah?

### B.2 Definisi

- **Formasi sebanding** `S(f)`: formasi lain dengan jabatan, jenjang, dan
  kualifikasi pendidikan yang sama, jenis formasi sama, lokasi atau
  instansi berbeda.
- **Ambang efektif** formasi `g`: nilai terendah yang lulus akhir di `g`.
  Bila `g` punya kursi kosong, ambang efektifnya adalah nilai ambang batas
  resmi (NAB), karena siapa pun yang lolos NAB bisa mengisinya.
- **Talenta tersaring tempat (kuat):** pelamar `i` gagal di formasinya,
  lolos NAB, dan nilainya ≥ ambang efektif suatu formasi sebanding yang
  **punya kursi kosong**. Orang ini benar-benar terbuang: ada kursi, ada
  orang yang layak, tapi tidak dipertemukan.
- **Talenta tersaring tempat (lemah):** nilainya ≥ ambang efektif formasi
  sebanding mana pun. Orang ini lebih baik dari yang diterima di tempat lain.

Nilai yang dibandingkan: **SKD total** (sama untuk semua formasi). Nilai SKB
khusus jabatan sehingga juga bisa dibandingkan untuk formasi sebanding;
nilai integrasi (SKD + SKB) dipakai bila tersedia.

### B.3 Versi agregat (bisa sekarang, data publik)

`contoh/kesenjangan-ambang.mjs` memakai `data/skd-2024-per-instansi.json`
(min, median, maks SKD lulus akhir per instansi × jabatan):

```
untuk tiap jabatan (formasi UMUM):
    ambil instansi dengan ≥5 lulusan
    gap = max(min lulus) − min(min lulus) antarinstansi
```

Hasil 2024: 152 jabatan dapat dibandingkan, median gap 80 poin, 123 jabatan
gap ≥50 poin. Ini bukti awal yang kuat, tapi masih **batas atas kasar**:
agregat per instansi mencampur banyak lokasi, dan lulus akhir juga
dipengaruhi SKB.

### B.4 Versi per peserta (butuh data BKN atau Detail_Final.csv)

`Scraping CASN/Hasil CPNS 2021 & 2024/_Data/Detail_Final.csv` sudah berisi
nilai per peserta dari PDF hasil akhir. Kalau kolom formasi dan lokasi
lengkap, langkahnya:

```
1. Bersihkan: satu baris per peserta, kolom formasi_id, jabatan, kualifikasi,
   jenis, lokasi, skd_total, skb, nilai_akhir, is_lulus, lolos_nab.
2. Untuk tiap formasi g: ambang_g = min(skd_total | is_lulus = 1);
   kalau kursi_kosong_g > 0, ambang_g = NAB.
3. Untuk tiap peserta i dengan is_lulus = 0 dan lolos_nab = 1:
     S = formasi sebanding dengan formasi i
     kuat_i  = ada g di S dengan kursi_kosong_g > 0
     lemah_i = skd_i ≥ min(ambang_g untuk g di S)
4. Laporkan: jumlah kuat/lemah per jabatan, provinsi, instansi;
   distribusi nilai mereka dibanding nilai yang lulus.
```

Tetap Non-PII: yang dilaporkan hanya hitungan dan distribusi.

### B.5 Ukuran tambahan: "indeks keberuntungan tempat"

Seberapa besar hasil seleksi ditentukan tempat, bukan nilai? Untuk tiap
jabatan, ranking semua peserta **nasional** berdasarkan SKD, lalu:

```
logit(P(lulus_i)) = α + β1·persentil_nasional_i + β2·log(rasio_formasi_i) + (1 | jabatan)
```

Kalau seleksi murni meritokratis secara nasional, `β2 ≈ 0`. Semakin negatif
`β2`, semakin besar peran "salah pilih tempat". Bandingkan pula: dari
peserta di 10% teratas nasional, berapa persen yang gagal? Angka ini mudah
dikomunikasikan ("1 dari X peserta 10% terbaik nasional gagal").

### B.6 Jebakan

- **Pelamar memilih tempat dengan alasan** (domisili, keluarga). Tidak semua
  akan mau dipindah. Karena itu simulasi di bagian C memakai **pilihan
  berurut sukarela**, bukan pemindahan paksa.
- **Formasi kosong sering di daerah sulit.** Orang yang terserap ke sana
  mungkin mundur. Gabungkan dengan Alt-4 (risiko mundur) bila ada data.
- **Lulus akhir bergantung SKB**, yang berbeda per jabatan. Untuk perbandingan
  lintas formasi, nilai SKD paling adil.

---

## C. Simulasi kebijakan penempatan

### C.1 Pertanyaan

> Jika pelamar boleh memilih 2–3 formasi berurut (atau optimalisasi diperluas
> lintas lokasi dengan persetujuan), berapa kursi kosong yang terisi dan
> berapa rata-rata nilai CASN terpilih naik?

Konteks aturan: KepmenPANRB 674/2026 membolehkan kebutuhan yang belum
terpenuhi diisi lintas jenis kebutuhan **dengan syarat jabatan, kualifikasi,
unit/lokasi yang sesuai** (lihat `docs/DASAR-HUKUM.md`). Jadi optimalisasi
saat ini terkunci pada lokasi. Simulasi ini mengukur nilai dari membuka kunci
itu secara sukarela.

### C.2 Algoritma: deferred acceptance (Gale–Shapley, pelamar mengajukan)

Dipakai luas untuk penerimaan sekolah dan residensi dokter karena:
stabil (tidak ada pasangan pelamar–formasi yang sama-sama lebih suka satu
sama lain), dan **jujur adalah strategi terbaik** bagi pelamar (tidak
untung memalsukan urutan pilihan).

```
semua pelamar belum ditempatkan
selama ada pelamar i yang belum ditempatkan dan masih punya pilihan:
    g = pilihan berikutnya dari i
    masukkan i ke daftar sementara g
    kalau daftar g melebihi kuota_g:
        buang peserta dengan nilai terendah dari daftar g
        (yang dibuang lanjut ke pilihan berikutnya)
hasil = daftar sementara tiap formasi
```

Urutan formasi atas pelamar = nilai (integrasi atau SKD), sesuai sistem
merit. Hanya pelamar yang lolos NAB yang ikut.

Di Python, ±30 baris; untuk 2–3 juta pelamar tetap cepat (setiap pelamar
paling banyak mengajukan 3 kali).

### C.3 Data pilihan: sintetis dulu, nyata nanti

Pilihan ke-2 dan ke-3 belum pernah dikumpulkan BKN. Untuk simulasi:

1. Pilihan 1 = formasi asli pelamar.
2. Pilihan 2–3 diambil dari formasi sebanding `S(f)`, dengan peluang
   menurun terhadap jarak dari lokasi pilihan 1 (misalnya
   `∝ e^(−jarak/300 km)`), karena orang cenderung memilih yang dekat.
3. Jalankan 3 skenario kesediaan: 30%, 60%, 90% pelamar mau mengisi
   pilihan tambahan.

**Uji kepekaan** wajib: hasil tidak boleh bergantung pada satu angka asumsi.

### C.4 Ukuran keluaran

| Ukuran | Arti |
|---|---|
| Kursi terisi (total dan % kenaikan) | Kebocoran 1 tertutup |
| Rata-rata dan persentil-10 nilai CASN terpilih | Mutu naik |
| % pelamar mendapat pilihan pertama | Tidak mengorbankan kebebasan memilih |
| Jumlah talenta tersaring (kuat) yang terserap | Kebocoran 2 tertutup |
| Distribusi per provinsi (terutama 3T) | Pemerataan |

### C.5 Versi tanpa data per peserta

Bila BKN tidak memberi data, bangun **populasi sintetis** yang meniru
distribusi nyata: jumlah pelamar per formasi dari Modul A, distribusi SKD per
jabatan dari `skd-2024-per-jenis.json` (median, min, maks → distribusi
normal terpotong). Hasilnya ilustratif, dan disebut demikian di proposal.

---

## D. Mencegah dari hulu: rekomendasi untuk pelamar

Radar CASN sudah memberi zona peluang per formasi. Pengembangan untuk lomba:

1. **Formasi serupa yang lebih longgar.** Di halaman detail formasi, tampilkan
   3 formasi sebanding (`S(f)`) dengan estimasi rasio lebih rendah,
   diurutkan jarak.
2. **Rasio real-time.** Rasio diperbarui setiap rekap BKN keluar (Modul A),
   sehingga bila banyak orang pindah ke formasi yang tadinya longgar,
   rasionya naik dan rekomendasi bergeser. Ini mencegah efek "semua orang
   lari ke tempat yang sama".
3. **Ukur dampaknya:** bandingkan sebaran pelamar per formasi 2026 dengan
   2024 untuk jabatan yang sering dilihat di Radar CASN (butuh analitik
   kunjungan, agregat).

---

## Ringkasan: apa yang bisa dibuat dengan data apa

| Analisis | Data publik di repo | Detail_Final.csv | Data BKN |
|---|---|---|---|
| A. Faktor keterisian | Per instansi | Per formasi | Per formasi + mundur |
| B. Talenta tersaring | Agregat (bukti awal) | Per peserta | Per peserta + lokasi tepat |
| C. Simulasi penempatan | Sintetis | Semi-nyata | Nyata (bila pilihan berurut diuji coba) |
| D. Rekomendasi pelamar | Sudah bisa | – | Lebih tajam dengan rekap per formasi |

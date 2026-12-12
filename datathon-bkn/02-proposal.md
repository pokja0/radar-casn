# 02 · Draf proposal

Kerangka mengikuti isi proposal yang diminta BKN di AI Hackathon 2025
(judul, masalah, solusi, pengguna, keunggulan, dampak, rencana, RAB).
Sesuaikan begitu panduan Datathon resmi keluar.

---

## Judul kerja

**Radar Talenta CASN: memprediksi peminat formasi untuk mengisi lebih banyak
kursi dengan talenta terbaik**

Alternatif judul pendek: *"Kalah tempat, bukan kalah nilai"*.

## 1. Masalah

Seleksi CASN memperlakukan setiap formasi sebagai arena tertutup: pelamar
memilih **satu** formasi, lalu bersaing hanya dengan pelamar di formasi itu.
Akibatnya ada dua kebocoran sekaligus.

**Kebocoran 1: kursi kosong.** Di 22 instansi yang membuka formasi 2026,
CPNS 2024 menyisakan **15.311 dari 75.159 kursi (20%) tidak terisi**.
Contoh: Kemendikdasmen 4.041 kursi sisa (keterisian 68,5%), Kementerian Agama
3.551, Kejaksaan 2.637, Kementerian Kehutanan 1.031 (66,4%).

**Kebocoran 2: talenta tersaring karena tempat.** Untuk jabatan yang sama,
nilai SKD terendah yang masih lulus akhir 2024 berbeda **median 80 poin**
antarinstansi (skala 0–550). Dari 152 jabatan yang bisa dibandingkan,
123 berselisih ≥50 poin. Contoh nyata:

| Jabatan | SKD terendah yang lulus (tempat longgar) | SKD terendah yang lulus (tempat padat) |
|---|---|---|
| Auditor Ahli Pertama | 316 (Kab. Banyuasin) | 439 (Kota Malang) |
| Perencana Ahli Pertama | 314 (Kab. Flores Timur) | 434 (Kota Surabaya) |
| Penata Kelola Sistem & TI | 315 (Kab. Nias) | 436 (Kota Semarang) |

Pelamar ber-SKD 430 yang gagal di Surabaya bukan tidak layak: nilainya 116 poin di atas orang yang lulus untuk jabatan yang sama di Flores Timur. Ia kalah
karena memilih tempat paling ramai, sementara formasi serupa di tempat lain
kosong atau diisi nilai jauh lebih rendah.

**Akar masalah:** pelamar memilih formasi tanpa informasi persaingan.
Rasio pelamar per kursi 2026 sangat timpang: median formasi ±3, tetapi 10%
formasi teratas ≥28 dan 1% teratas ≥100. Pemerintah juga belum punya alat
untuk memprediksi formasi mana yang akan kebanjiran atau kosong **saat
pendaftaran masih berjalan**.

> Catatan kejujuran data: "nilai terendah yang lulus" diambil dari agregat
> hasil akhir (SKD + SKB), bukan ambang resmi. Angka di atas bukti awal;
> analisis tuntas butuh data per peserta milik BKN (lihat bagian 4).

## 2. Solusi

Tiga modul yang saling menyambung. Modul A sudah berjalan di
radar-casn.vercel.app; modul B dan C adalah inti usulan lomba.

### Modul A · Peramal peminat (sudah ada)

Memprediksi jumlah pelamar akhir per instansi dan per formasi **selama
pendaftaran berjalan**, dengan memadukan model historis 2021/2024 (prior) dan
rekap pelamar harian BKN (data) lewat pembaruan Bayesian.

- Hasil 8 Des 2026: proyeksi total pelamar saat tutup ±2,29 juta
  (80%: 1,85–2,82 juta).
- Backtest: rekap 1 dan 4 Des dipakai menebak rekap 8 Des di 22 instansi.
  Galat median **5,9%** (prior saja 50,7%). Semua 22 instansi masuk interval 80%.
- Penjelasan lengkap: `03-belajar-estimasi-bayes.md`.

### Modul B · Faktor keterisian formasi (usulan)

Model yang menjawab: **formasi seperti apa yang berisiko kosong, dan apa
penyebabnya?** Target: proporsi kursi terisi per formasi 2021/2024.
Faktor kandidat: rasio pelamar per kursi, jumlah jurusan yang diterima,
suplai lulusan PDDikti lokal, jarak/keterpencilan lokasi, gaji, jenis
formasi, syarat khusus (STR, usia), kuota per formasi, tingkat lulus SKD.

Metode: regresi binomial hierarkis (instansi → jabatan → formasi) supaya
formasi kecil tetap bisa diestimasi dan efek tiap faktor terbaca jelas.
Luaran: **skor risiko kosong** per formasi dan **faktor yang bisa diubah**
(misalnya "tambah 3 jurusan serumpun menaikkan peluang terisi X poin").
Rincian: `04-metode-keterisian-dan-talenta.md` bagian A.

### Modul C · Penjaring talenta (usulan)

1. **Ukur** talenta tersaring tempat: berapa pelamar yang gagal di formasinya
   tetapi nilainya melebihi nilai terendah yang lulus pada formasi serupa
   (jabatan dan kualifikasi sama) di tempat lain yang kosong atau longgar.
2. **Simulasikan** kebijakan: berapa kursi kosong yang terisi dan berapa
   rata-rata nilai naik bila pelamar boleh mendaftar dengan 2–3 pilihan
   berurut, atau bila optimalisasi diperluas lintas lokasi dengan persetujuan
   pelamar. Penempatan dihitung dengan algoritma *deferred acceptance*
   (Gale–Shapley) yang adil dan tidak bisa dimanipulasi pelamar.
3. **Cegah sejak awal**: tampilkan prediksi persaingan (Modul A) kepada
   pelamar saat memilih formasi, plus saran formasi serupa yang lebih longgar.

Rincian: `04-metode-keterisian-dan-talenta.md` bagian B dan C.

## 3. Pengguna sasaran

| Pengguna | Yang didapat |
|---|---|
| BKN (Deputi Pengadaan, SIDIGI) | Dasbor nowcasting pendaftaran; peringatan dini formasi berisiko kosong; simulasi kebijakan penempatan |
| KemenPANRB | Bukti kuantitatif untuk desain formasi dan aturan optimalisasi |
| Instansi (BKD/Biro SDM) | Rekomendasi: perluas jurusan, gabung lokasi, perpanjang sosialisasi |
| Pelamar | Peluang realistis per formasi, saran formasi serupa yang lebih longgar |

## 4. Data

| Data | Status | Dipakai untuk |
|---|---|---|
| Formasi 2026 SSCASN (28.683 formasi, 142.954 kursi) | Ada, publik | Semua modul |
| Rekap pelamar harian BKN per instansi | Ada, dari rilis media | Modul A |
| Hasil akhir 2021/2024 per formasi (PDF instansi) | Ada, agregat | Prior A, target B |
| Agregat SKD lulus per instansi × jabatan | Ada, Non-PII | Bukti awal C |
| Lulusan PDDikti per prodi × provinsi | Ada | Faktor B |
| **Pelamar per formasi harian** | Butuh BKN | Mempertajam A ke level formasi |
| **Nilai SKD/SKB per peserta (anonim) + formasi pilihan** | Butuh BKN | Ukuran C yang tepat, simulasi kebijakan |
| **Status pengisian akhir + pengunduran diri** | Butuh BKN | Target B yang lengkap |

Prinsip privasi: semua keluaran publik berupa agregat; data per peserta
hanya diolah di lingkungan BKN dengan ID yang dianonimkan.

## 5. Keunggulan

- **Sudah jalan dan teruji.** Situs publik dengan data 2026 nyata, backtest
  terdokumentasi, kode terbuka untuk ditinjau.
- **Bisa dijelaskan.** Model Bayesian dan regresi hierarkis, bukan kotak
  hitam. Setiap angka bisa dihitung ulang tangan
  (`contoh/hitung-manual.mjs`).
- **Jujur soal ketidakpastian.** Setiap estimasi diberi rentang 80% dan
  label keyakinan.
- **Murah.** Situs statis + SSR di Vercel; pembaruan cukup satu skrip
  saat rekap BKN baru keluar.

## 6. Dampak dan potensi skala

Ilustrasi yang perlu divalidasi dengan data BKN:

- Bila separuh dari 15.311 kursi kosong 2024 bisa diisi pelamar yang sudah
  memenuhi nilai ambang di formasi serupa, ±7.600 kursi tambahan terisi
  **tanpa seleksi ulang** dan tanpa biaya CAT tambahan.
- Pelamar ber-nilai tinggi yang selama ini gugur di formasi padat terserap
  ke formasi yang kekurangan, sehingga rata-rata nilai CASN terpilih naik.
- Dasbor nowcasting memberi BKN gambaran jumlah pelamar akhir sejak
  sepertiga masa pendaftaran, berguna untuk kapasitas titik lokasi SKD.
- Metode berlaku untuk CPNS dan PPPK, pusat dan daerah.

## 7. Rencana eksekusi

| Minggu | Kegiatan | Luaran |
|---|---|---|
| 1 | Rapikan Modul A, tambah rekap BKN terbaru, dasbor nowcasting | Demo A |
| 2–3 | Bangun data latih keterisian 2021/2024 per formasi, latih model B, backtest 2021→2024 | Skor risiko kosong + faktor |
| 3–4 | Ukur talenta tersaring (agregat), simulator kebijakan C dengan data sintetis yang meniru distribusi 2024 | Simulator + angka dampak |
| 5 | Integrasi ke situs, halaman "untuk instansi", uji pengguna | Prototipe utuh |
| 6 | Laporan, slide, video demo | Bahan final |

## 8. Rancangan anggaran (RAB) awal

| Pos | Perkiraan |
|---|---|
| Hosting (Vercel Pro, 3 bulan) | Rp1–1,5 juta |
| Domain .id | Rp250 ribu |
| Komputasi model (laptop sendiri; cloud opsional) | Rp0–1 juta |
| Akses data (PDDikti, scraping ulang) | Rp0 |
| Transport/akomodasi bootcamp | Sesuai lokasi |

Pastikan pos RAB mengikuti format panduan resmi.

## 9. Struktur presentasi 10 menit

1. (1') Satu cerita: pelamar Perencana dengan SKD 430 gagal di Surabaya,
   sementara jabatan yang sama di Flores Timur lulus dengan 314.
2. (1,5') Dua kebocoran dengan angka: 20% kursi kosong, selisih 80 poin.
3. (2,5') Demo Modul A live: proyeksi pelamar, backtest 5,9%.
4. (2') Modul B: peta risiko kosong + faktor yang bisa diubah.
5. (2') Modul C: simulator, "jika 3 pilihan berurut, X kursi terisi".
6. (1') Data yang dibutuhkan dari BKN, privasi, rencana 6 minggu.

---

## Ide alternatif yang sesuai tema

Bisa dipakai bila tema resmi berbeda, atau digabung sebagai fitur tambahan.

### Alt-1 · Peringatan dini formasi kosong (fokus Modul B saja)

Prediksi keterisian **saat pendaftaran masih buka**, dari rasio pelamar
sementara + faktor struktural. Instansi mendapat peringatan di hari ke-7,
misalnya "formasi Dokter Ahli Pertama di 41 puskesmas Papua berisiko kosong"
sehingga sempat memperluas sosialisasi atau mengajukan perubahan
kualifikasi. Paling mudah dikerjakan, dampaknya langsung terlihat.

### Alt-2 · Peta celah suplai–permintaan jurusan

Bandingkan kebutuhan formasi per jurusan × provinsi dengan suplai lulusan
PDDikti (usia ≤35, prodi diterima). Hasilnya peta: formasi yang menuntut
jurusan langka di wilayah yang hampir tidak punya lulusannya. Rekomendasi
berupa daftar jurusan serumpun yang aman ditambahkan. Data sudah ada di
repo (`suplaiLokal`, `kampusUtama`).

### Alt-3 · Simulator desain formasi (pengelompokan lokasi)

Formasi kuota 1 berjumlah 18.744 dari 28.683 (65%). Semakin kecil kuota
dan sempit lokasi, semakin besar varians keterisian. Simulasikan dampak
menggabungkan formasi sejenis di satu provinsi menjadi satu kelompok dengan
penempatan setelah lulus. Luaran: kurva "keterisian vs tingkat
pengelompokan" untuk KemenPANRB.

### Alt-4 · Prediksi risiko mundur dan cadangan pengganti

Ribuan CPNS 2024 mengundurkan diri setelah lulus. Model risiko mundur per
formasi (jarak dari domisili, gaji, keterpencilan, persaingan rendah yang
menarik pelamar "coba-coba"), lalu tentukan berapa cadangan peringkat
berikutnya yang perlu disiapkan. Butuh data pengunduran diri dari BKN.

### Alt-5 · Dasbor nowcasting pendaftaran untuk BKN

Versi internal Modul A: kurva pendaftaran per instansi dan per formasi
diperbarui tiap jam, dengan deteksi anomali (lonjakan tak wajar, instansi
yang tertinggal dari kurvanya) dan proyeksi kebutuhan kursi CAT per titik
lokasi. Cocok bila tema menekankan "AI untuk layanan".

### Rekomendasi

Pakai **judul utama (A + B + C)** bila tema menyentuh seleksi CASN atau
manajemen talenta. Ceritanya kuat, A sudah terbukti, B dan C memberi kebaruan.
Bila waktu sempit atau tim kecil, **Alt-1 + Modul A** adalah versi minimal
yang tetap utuh.

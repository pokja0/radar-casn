# 03 · Belajar estimasi pelamar dengan pembaruan Bayesian

Materi ini menjelaskan, dari nol, bagaimana Radar CASN menebak **berapa orang
yang akan melamar** tiap instansi dan formasi saat pendaftaran CPNS 2026 masih
berjalan. Kode produksinya ada di `scripts/build-estimasi-bayes.mjs`.
Setiap angka contoh di sini bisa dicetak ulang dengan:

```bash
node datathon-bkn/contoh/hitung-manual.mjs            # Badan Pusat Statistik
```

Baca berurutan. Tiap bagian memakai konsep bagian sebelumnya.

---

## 0. Gambaran besar dalam satu analogi

Bayangkan menebak jumlah penonton konser saat pintu baru dibuka satu jam.

- Sebelum pintu dibuka, kamu sudah punya **tebakan awal** dari pengalaman
  konser serupa tahun lalu. Itu **prior**.
- Setelah satu jam, petugas melapor 3.000 orang sudah masuk. Itu **data**.
- Kamu tahu biasanya penonton datang makin ramai menjelang mulai. Itu
  **model kurva**: dari 3.000 di jam pertama, kamu memproyeksikan total.
- Tebakan akhir kamu adalah **gabungan** tebakan awal dan proyeksi dari data,
  dengan bobot sesuai mana yang lebih bisa dipercaya. Itu **posterior**.

Semakin lama pintu dibuka, data makin banyak dan makin dipercaya, sehingga
tebakan awal makin tidak berpengaruh.

Radar CASN melakukan persis ini, untuk 23 instansi dan 28.683 formasi:

```
prior (model historis 2021/2024)
        +                         ──►  posterior per instansi  ──►  turunkan ke formasi
data (rekap pelamar harian BKN)
        +
kurva pendaftaran (bentuk dipelajari dari data nasional)
```

---

## 1. Kenapa semuanya dihitung dalam logaritma

Jumlah pelamar sangat timpang: ada instansi dengan 8 ribu pelamar, ada yang
300 ribu. Galat juga bersifat **perkalian**: salah tebak "2 kali lipat" sama
buruknya untuk instansi kecil maupun besar.

Logaritma natural (`log`, `ln`) mengubah perkalian menjadi penjumlahan:

| Bentuk asli | Bentuk log |
|---|---|
| `N × 2` | `log N + 0,693` |
| `N × 1,5` | `log N + 0,405` |
| `N ÷ 0,65` | `log N + 0,431` |
| `N × tau^k` | `log N + k · log tau` |

Keuntungannya:

1. Kurva yang melengkung menjadi garis lurus (bagian 4), sehingga bisa
   pakai regresi linear.
2. Distribusi normal di skala log berarti **distribusi lognormal** di skala
   asli: tidak pernah negatif dan miring ke kanan, cocok untuk jumlah orang.
3. Simpangan baku (sd) di skala log bisa dibaca sebagai "persen galat":
   sd 0,30 ≈ galat khas ±30%.

**Aturan praktis:** `e^x` (dibaca "exp x") membalik log. `e^11,828 ≈ 136.968`.

---

## 2. Bekal statistik: normal, sd, presisi, interval

### 2.1 Distribusi normal

Kita menyatakan keyakinan tentang suatu besaran `θ` (misal log jumlah
pelamar akhir) sebagai `θ ~ Normal(μ, σ²)`:

- `μ` (mu) = tebakan terbaik (rata-rata);
- `σ` (sigma) = simpangan baku, seberapa ragu kita;
- `σ²` = ragam (variance).

### 2.2 Presisi

**Presisi = 1 / ragam.** Ragam kecil berarti presisi besar, artinya yakin.
Presisi memudahkan menggabungkan informasi: dua sumber independen tentang
besaran yang sama digabung dengan **menjumlahkan presisi**.

### 2.3 Interval

Untuk normal, `μ ± z·σ` memuat peluang tertentu:

| Interval | z |
|---|---|
| 70% | 1,0364 |
| 80% | 1,2816 |
| 95% | 1,96 |

Dalam skala log, interval 80% untuk jumlah pelamar adalah
`[e^(μ − 1,2816σ), e^(μ + 1,2816σ)]`. Interval ini **tidak simetris** di skala
asli, dan memang seharusnya begitu.

### 2.4 Membaca sd dari sebuah rentang

Kalau sebuah model lama memberi rentang 70% `[low, high]`, maka
`log high − log low = 2 · 1,0364 · σ`, sehingga

```
σ = ln(high / low) / (2 × 1,0364)
```

Rumus ini dipakai untuk mengubah rentang model historis menjadi prior.

---

## 3. Prior: tebakan sebelum melihat data 2026

### 3.1 Dari mana prior datang

Sebelum pendaftaran dibuka, pipeline *Scraping CASN* (dalam R) sudah
membuat estimasi per formasi dari data 2021/2024: rasio historis instansi
dan jabatan, elastisitas terhadap perubahan kuota, lonjakan kuota instansi,
lebar jurusan yang diterima, suplai lulusan PDDikti, dan faktor regional.
Model ini diuji dengan *grouped cross-validation* per instansi dan mencapai
MdAPE 65,2% (tebakan naif 88,8%). Lihat `docs/MODEL-ESTIMASI.md`.

Artinya prior ini **kasar**: galat median sekitar 65%. Itulah alasan kita
butuh data 2026.

### 3.2 Masalah skala: "peserta SKD" vs "pelamar BKN"

Model historis menebak **peserta SKD** (orang yang benar-benar ikut ujian),
karena itulah yang tercatat di PDF hasil 2021/2024. Rekap BKN menghitung
**pelamar** (akun yang sudah memilih formasi). Keduanya beda:

```
2024:  ±3,9 juta pelamar
       → 2,86 juta lolos administrasi (73%)
       → ±90% hadir SKD
       → r = 0,73 × 0,90 ≈ 0,65 peserta SKD per pelamar
```

Maka prior dalam skala pelamar adalah `prior_SKD / r`, atau dalam log:
`log(prior_SKD) − log(0,65)`. Karena `r` sendiri tidak pasti, kita beri
`sd(log r) = 0,15` dan menambahkannya ke ragam prior.

### 3.3 Contoh: Badan Pusat Statistik

```
model historis (skala SKD): low 8.656 · base 26.254 · high 73.562
σ0 = ln(73.562 / 8.656) / (2 × 1,0364) = 1,032        ← ragu sekali
skala pelamar: 26.254 / 0,65 = 40.391
μ0 = ln(40.391) = 10,606
ragam prior = 1,032² + 0,15² = 1,088  (sd 1,043)
```

Prior BPS sangat lebar (sd 1,04 ≈ bisa meleset hampir 3 kali lipat).
Wajar, karena kuota BPS 2026 melonjak 18 kali dari 2024; data historis
kurang relevan.

---

## 4. Kurva pendaftaran: menghubungkan "sekarang" dengan "saat tutup"

### 4.1 Waktu dinormalkan

Pendaftaran CPNS 2026 dibuka 27 Nov 00.00 WIB dan ditutup 21 Des 23.59 WIB.
Definisikan

```
tau = (waktu rilis − waktu buka) / (waktu tutup − waktu buka)
```

jadi `tau = 0` saat buka dan `tau = 1` saat tutup.

| Rilis BKN | tau | log tau | Total pelamar |
|---|---|---|---|
| 1 Des 12.00 | 0,180 | −1,715 | 297.061 |
| 4 Des 11.00 | 0,298 | −1,210 | 570.546 |
| 8 Des 09.30 | 0,456 | −0,786 | 886.583 |

### 4.2 Bentuk kurva

Kita anggap jumlah pelamar kumulatif mengikuti

```
C(tau) = N · tau^k
```

- `N` = pelamar akhir (yang ingin kita tebak), karena `C(1) = N`.
- `k` = bentuk kurva. `k = 1`: pelamar masuk merata. `k > 1`: makin ramai
  menjelang tutup (kebiasaan orang menunda). `k < 1`: ramai di awal.

Ambil log kedua sisi:

```
log C = log N + k · log tau
  y   =   a   + k ·   x
```

Ini **garis lurus** dengan intersep `a = log N` dan kemiringan `k`.
Menebak pelamar akhir sama dengan menebak intersep garis ini.

### 4.3 Dari mana prior k

Titik 2024: 4 Sep pukul 17.00 (tau ≈ 0,714) sudah 2,72 juta dari total
3,9 juta (69,7%). Maka `k ≈ ln 0,697 / ln 0,714 ≈ 1,07`. Pola tahun-tahun
sebelumnya di kisaran 1,1–1,3. Prior: `k ~ Normal(1,2; 0,3²)`.

---

## 5. Kurva nasional: regresi linear Bayesian dua parameter

### 5.1 Ide

Kita punya tiga titik `(x, y)` nasional dan prior untuk `a` dan `k`.
Regresi Bayesian mencari garis yang **seimbang** antara mengikuti titik data
dan tidak menjauh dari prior.

### 5.2 Rumus (versi matriks, untuk yang ingin tahu)

Tulis parameter `θ = [a, k]`. Tiap pengamatan punya baris `X = [1, x]`.
Dengan prior `θ ~ Normal(m0, S0)` dan galat pengamatan `σ_obs = 0,06`
(salah ketik, beda jam rilis), posteriornya juga normal:

```
presisi posterior   P  = S0⁻¹ + (XᵀX) / σ_obs²
rata-rata posterior m  = P⁻¹ · ( S0⁻¹ m0 + (Xᵀy) / σ_obs² )
kovarians posterior S  = P⁻¹
```

Bacaannya: **presisi bertambah** dari prior ke data, dan rata-rata
posterior adalah rata-rata **berbobot presisi** antara prior dan data.
Di kode, ini fungsi `posterior()` dengan matriks 2×2.

### 5.3 Hasil

```
prior:      log N ~ Normal(14,395 ; 1²)    → N ≈ 1,79 juta
            k     ~ Normal(1,2 ; 0,3²)
posterior:  k = 1,18 ± 0,09
            log N = 14,642 ± 0,113          → N ≈ 2,29 juta
```

Data menaikkan tebakan total dari 1,79 juta ke 2,29 juta, dan `k` tetap
dekat prior (1,18), artinya pola 2026 mirip pola biasa.

Untuk interval saat tutup, ditambah ragam ekstrapolasi `0,12²` (risiko
lonjakan hari terakhir yang tak terlihat di data):

```
sd akhir = √(0,113² + 0,12²) = 0,165
80%: e^(14,642 ± 1,2816 × 0,165) = 1,85 juta – 2,82 juta
```

---

## 6. Level instansi: update konjugat normal satu parameter

### 6.1 Kenapa tidak regresi penuh per instansi

Tiap instansi punya 3 titik. Kalau `k` diestimasi sendiri, ia sangat liar
(instansi bisa terlambat buka atau tiba-tiba viral). Maka `k` **dipinjam**
dari nasional, dan per instansi kita hanya memperbarui satu angka: level
`log N_i`.

### 6.2 Mengubah satu rilis menjadi "pengamatan" log N_i

Dari `log C = log N + k · log tau`, maka

```
y_i = log C_i − k · log tau
```

adalah tebakan `log N_i` dari data saja: "kalau instansi ini mengikuti kurva
nasional, sebanyak inilah pelamar akhirnya". Hanya rilis **terakhir** yang
dipakai, karena rilis awal paling terpengaruh jam buka instansi.

### 6.3 Seberapa percaya pada pengamatan itu

Ragam pengamatan punya tiga sumber:

```
var_obs = 0,06²                    galat rilis
        + (log tau)² · var(k)      k nasional tidak pasti
        + (0,35 · log tau)²        instansi bisa menyimpang dari kurva nasional
```

Dua suku terakhir dikali `log tau`. Semakin awal (tau kecil, `|log tau|`
besar), semakin ragu. Mendekati tutup (`tau → 1`, `log tau → 0`), keraguan
itu hilang dan data hampir pasti benar. Persis seperti intuisi.

### 6.4 Konjugat normal

"Konjugat" artinya prior normal + data normal menghasilkan posterior yang
juga normal, dengan rumus tertutup:

```
presisi_post = 1/var_prior + 1/var_obs
μ_post       = (μ_prior/var_prior + y/var_obs) / presisi_post
var_post     = 1 / presisi_post
bobot data   = (1/var_obs) / presisi_post
```

---

## 7. Contoh lengkap: Badan Pusat Statistik

Rilis 8 Des 09.30: BPS 59.562 pelamar, kuota 7.285 kursi.

**Langkah A · pengamatan**

```
log tau = −0,786
proyeksi dari data = 59.562 / 0,456^1,18 = 150.481
y = ln 59.562 − 1,18 × (−0,786) = 11,922
var_obs = 0,06² + 0,786² × 0,09² + (0,35 × 0,786)² = 0,0838   (sd 0,290)
```

**Langkah B · gabung dengan prior**

```
presisi prior = 1 / 1,088  =  0,92
presisi data  = 1 / 0,0838 = 11,93
bobot data    = 11,93 / 12,85 = 92,8%

μ_post = (10,606 × 0,92 + 11,922 × 11,93) / 12,85 = 11,828
N_BPS  = e^11,828 = 136.968 pelamar
```

Prior bilang ±40 ribu, data bilang ±150 ribu. Karena prior sangat ragu
(sd 1,04) dan data cukup yakin (sd 0,29), hasilnya 137 ribu, dekat ke data.

**Langkah C · interval dan zona**

```
sd akhir = √(1/12,85 + 0,12²) = 0,304
80%: 136.968 × e^(±1,2816 × 0,304) = 92.804 – 202.149
rasio = 136.968 / 7.285 = 18,8 pelamar per kursi  → zona "sedang"
```

Zona: **longgar** < 10, **sedang** 10–40, **ketat** ≥ 40 pelamar per kursi.

**Pembanding:** seandainya hanya memakai prior, tebakan BPS untuk 8 Des
adalah `e^(10,606 + 1,2 × (−0,786)) ≈ 15.700`. Kenyataannya 59.562.
Prior meleset hampir 4 kali, karena kuota BPS melonjak 18 kali lipat.
Inilah nilai jual pembaruan Bayesian.

---

## 8. Turun ke formasi

BKN hanya merilis angka per **instansi**. Untuk formasi:

1. Hitung pergeseran instansi: `δ = μ_post − μ_prior = 11,828 − 10,606 = 1,221`.
   Artinya data mengoreksi prior BPS dengan faktor `e^1,221 = 3,39`.
2. Setiap formasi BPS mewarisi koreksi yang sama:
   `estimasi_formasi = (prior_formasi / r) × e^δ`.
   Formasi dengan prior 100 peserta SKD menjadi `100 / 0,65 × 3,39 ≈ 522`
   pelamar.
3. Ketidakpastian formasi = ketidakpastian **di dalam** instansi
   (bagaimana pelamar terbagi antarformasi, minimal sd 0,30) ditambah
   ketidakpastian level instansi:

```
var_dalam = max(σ_formasi_lama² − σ_instansi_lama², 0,30²)
sd_formasi = √(var_dalam + sd_akhir_instansi²)
```

Asumsi penting: **pembagian** pelamar antarformasi dalam satu instansi tetap
mengikuti model historis. Data BKN mengoreksi total instansi, bukan
proporsi antarformasi. Ini keterbatasan terbesar, dan alasan data per
formasi dari BKN akan sangat membantu (bagian 11).

---

## 9. Menguji model: backtest

Model yang bagus harus bisa menebak data yang belum dilihatnya.

**Cara:** pakai rilis 1 dan 4 Des saja, tebak angka per instansi pada
rilis 8 Des, lalu bandingkan dengan angka sebenarnya.

**Ukuran:**

- **MdAPE** (*median absolute percentage error*): median dari
  `|tebakan / aktual − 1| × 100%`. Median dipakai, bukan rata-rata, supaya
  satu instansi aneh tidak mendominasi.
- **Cakupan interval 80%:** berapa persen instansi yang angka aktualnya jatuh
  di dalam interval 80%. Idealnya sekitar 80%. Jauh di atas berarti interval
  terlalu lebar; jauh di bawah berarti terlalu percaya diri.

**Hasil (22 instansi):**

| Metode | MdAPE | Cakupan 80% |
|---|---|---|
| Prior saja (model historis + kurva) | 50,7% | – |
| Bayesian | **5,9%** | 100% |

Cakupan 100% artinya interval masih **terlalu lebar** untuk horizon pendek
(4 hari). Itu pilihan sadar: lebih baik jujur ragu daripada percaya diri
salah. Saat lebih banyak rilis masuk, parameter `SD_KURVA_INSTANSI` bisa
dikalibrasi turun.

Catatan jujur: backtest ini menebak **4 hari ke depan**, sedangkan proyeksi
ke hari tutup menebak **±13 hari ke depan**. Galat ke hari tutup pasti lebih
besar dari 5,9%. Validasi sebenarnya baru bisa dilakukan setelah 21 Des.

---

## 10. Daftar asumsi (hafalkan untuk sesi tanya jawab)

| Asumsi | Nilai | Risiko bila salah | Cara menguji |
|---|---|---|---|
| Rasio peserta SKD per pelamar | r = 0,65 ± 15% | Prior bergeser; efeknya kecil karena bobot data tinggi | Bandingkan dengan jumlah lolos administrasi 2026 |
| Kurva pangkat | C = N·tau^k | Lonjakan hari terakhir tidak tertangkap | Tambah suku lonjakan akhir; cek pola 2024 |
| k sama untuk semua instansi (± deviasi 0,35) | | Instansi yang viral di akhir di-underestimate | Model hierarkis k per instansi |
| Pembagian antarformasi mengikuti model lama | | Formasi tertentu jauh meleset | Butuh data per formasi |
| Rilis media = rilis BKN | galat 6% | Salah kutip | Cek ke akun resmi BKN |

---

## 11. Arah pengembangan (bahan "rencana" di proposal)

1. **k hierarkis per instansi.** `k_i ~ Normal(k_nasional, τ_k²)`, diestimasi
   bersama dari semua rilis. Instansi yang konsisten ramai di akhir mendapat
   `k_i` lebih besar, sisanya tetap mendekati nasional (*shrinkage*).
2. **Data per formasi dari BKN.** Dengan rekap per formasi, langkah 6
   diterapkan langsung ke tiap formasi (dengan prior formasi dan `k`
   instansi), menghapus asumsi pembagian di bagian 8.
3. **Kurva dengan lonjakan akhir.** Misalnya campuran dua bagian: porsi
   `(1 − w)` mengikuti `tau^k`, porsi `w` datang di 1–2 hari terakhir.
   `w` diestimasi dari pola 2024, atau langsung memakai bentuk kurva 2024
   secara empiris.
4. **Pembaruan otomatis.** Skrip sudah idempoten (prior asli disimpan di
   kolom `prior*`), jadi cukup tambahkan rilis baru di
   `data/pelamar-bkn-2026.json` lalu jalankan skrip.

---

## 12. Menjelaskan ke juri dalam 30 detik

> "Kami mulai dari tebakan berbasis data 2021 dan 2024. Tebakan itu kasar,
> meleset rata-rata 50%. Lalu setiap kali BKN merilis jumlah pelamar,
> kami memproyeksikannya ke hari penutupan memakai bentuk kurva pendaftaran
> nasional, dan menggabungkan proyeksi itu dengan tebakan awal sesuai
> tingkat keyakinan masing-masing. Hasilnya, galat per instansi turun ke 6%,
> dan setiap angka punya rentang ketidakpastian yang jujur."

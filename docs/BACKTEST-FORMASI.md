# Backtest fitur formasi 2024

Dokumen ini merangkum uji level formasi memakai data pelamar SKD 2024.
Tujuannya memilih fitur/model yang layak, bukan langsung mengganti estimator
produksi.

- Skrip: `Scraping CASN/scripts/11_backtest_formasi_2024.R`
- Input: `Scraping CASN/produk_lynk_id/clean_data/fitur_formasi_2024.csv`
- Output: `backtest_formasi_2024.csv`, `backtest_formasi_2024_ringkas.csv`,
  `backtest_formasi_2024.json`
- Data: 39.650 formasi, 220 instansi, target `pelamar_skd`.
- Validasi: 5-fold **grouped per instansi** (instansi test tidak terlihat) dan
  5-fold **acak per formasi**.

## Model yang diuji

| Model | Fitur |
|---|---|
| `ols_base` | `log(kuota) + kelas JF/JP` |
| `ols_bin` | + bin kuota 1, 2–5, 6–9, 10–19, 20–49, 50–99, 100+ |
| `ols_full` | + `log(n_lokasi)`, `log(total_kuota_jabatan)`, prodi eksklusif, `log(jumlah_prodi)` |
| `nb_flat` | Negative Binomial GLM dengan fitur lengkap |
| `hurdle_nb` | Logistik nol + Negative Binomial pada formasi positif |
| `gam_nb` | Negative Binomial GAM + random effect instansi & jabatan |

Semua fitur bersifat struktural (kuota, lokasi, prodi, kelas); target pelamar
tidak dipakai sebagai fitur.

## Hasil utama

Diurutkan dari MdAPE terbaik per skema CV:

| CV | Model | MdAPE | Coverage 80% | WIS mean | WIS median |
|---|---|---:|---:|---:|---:|
| Acak | `gam_nb` | **32,1%** | 90,4% | **139,6** | **12,0** |
| Acak | `ols_full` | 82,3% | 83,0% | 422,7 | 19,3 |
| Acak | `ols_base` | 93,5% | 79,2% | 246,1 | 17,9 |
| Grouped instansi | `ols_full` | **82,8%** | 82,7% | 757,5 | **21,8** |
| Grouped instansi | `gam_nb` | 86,2% | **34,6%** | 425,5 | 28,3 |
| Grouped instansi | `ols_base` | 105,8% | 79,7% | 256,2 | 28,5 |

Catatan: WIS mean sangat dipengaruhi beberapa outlier berukuran besar; WIS
median/p90 lebih informatif. CV acak membuat instansi/jabatan test sudah
terlihat di training, sehingga hasil `gam_nb` di kolom acak optimistis. Pada CV
grouped, `gam_nb` hanya punya coverage 34,6%, jadi interval population-level-nya
tidak boleh dipakai untuk instansi baru.

## Interpretasi

1. **Fitur struktural membantu model global.**
   `ols_full` menurunkan MdAPE dari 93,5% ke 82,3% pada CV acak, dan dari
   105,8% ke 82,8% pada CV grouped. Ini bukti awal bahwa `n_lokasi`, prodi
   eksklusif, jumlah prodi, dan bin kuota menambah informasi.

2. **Model hierarkis bagus jika histori tersedia.**
   `gam_nb` sangat kuat pada CV acak (MdAPE 32,1%; coverage 90,4%; WIS median
   12,0), tetapi gagal cold-start: pada CV grouped coverage hanya 34,6% dan
   MdAPE 86,2%. Random effect instansi/jabatan tidak otomatis menyelamatkan
   instansi yang belum pernah terlihat.

3. **Model count mentah belum layak jadi estimator titik.**
   `nb_flat` dan `hurdle_nb` punya coverage tinggi tetapi MdAPE 190–237%;
   prediksi mean count terlalu agresif untuk distribusi yang sangat skew.
   Mereka bisa berguna untuk komponen interval/zero, bukan sebagai pengganti
   point estimate global.

4. **Jangan memakai `gam_nb` population-level untuk instansi baru.**
   Fallback yang lebih aman adalah model log-linear global dengan fitur
   struktural, atau prior instansi/jabatan yang sekarang dipakai `01`.

## Hasil hybrid (GAM untuk instansi dikenal, OLS untuk cold-start)

Aturan hybrid: pakai `gam_nb` jika instansi punya minimal N baris training;
selain itu `ols_full`. Diuji pada CV grouped instansi, grouped jabatan, dan acak.

| CV | Model | MdAPE | Coverage 80% | WIS median |
|---|---|---:|---:|---:|
| Grouped instansi | `ols_full` / `hybrid_5/20/50` | **82,8%** | 82,7% | 21,8 |
| Grouped instansi | `gam_nb` | 86,2% | 34,6% | 28,3 |
| Grouped jabatan | `gam_nb` | **35,8%** | 83,5% | 10,9 |
| Grouped jabatan | `hybrid_5` | 35,8% | 83,5% | 10,9 |
| Grouped jabatan | `hybrid_20` | 37,7% | 83,3% | 11,2 |
| Grouped jabatan | `hybrid_50` | 48,5% | 82,4% | 12,2 |
| Grouped jabatan | `ols_full` | 84,2% | 82,7% | 20,7 |
| Acak | `gam_nb` | **32,1%** | 90,5% | 11,9 |
| Acak | `hybrid_5` | 32,2% | 90,5% | 11,9 |
| Acak | `ols_full` | 82,3% | 83,0% | 19,3 |

Kesimpulan:

- **Hybrid ambang 5** paling seimbang. Cold-start instansi otomatis memakai
  OLS; instansi yang sudah dikenal memakai GAM.
- **Jabatan baru di instansi lama** tetap ditangani baik oleh GAM (MdAPE 35,8%),
  karena random effect instansi masih tersedia.
- Ambang 50 terlalu agresif: banyak instansi jatuh ke OLS dan MdAPE naik ke
  48,5%.
- Hybrid belum boleh langsung menjadi produksi: masih perlu prototipe 2026,
  kalibrasi ke total BKN per instansi, dan perbandingan dengan estimator
  produksi.

## Prototipe 2026: hasil dan peringatan

Prototipe `Scraping CASN/scripts/13_prototype_hybrid_2026.R` memakai hybrid
2024, lalu mengalibrasi total per instansi ke rilis BKN. Hasilnya **tidak layak
langsung menjadi produksi**:

- 27.423 formasi memakai GAM, 1.260 memakai OLS.
- Setelah kalibrasi ke total proyeksi instansi yang sama, zona berubah pada
  **4.008 dari 28.683 formasi** (86% tetap).
- **1.543 formasi** berubah >3× lipat; **4.522 formasi** berubah <1/3.
- Formasi **3419 Statistisi Kemenimipas**: produksi **2**, prototipe
  **163** pelamar.
- Contoh lain: Manggala Agni Kemenhut 1.522 → 50; BPKP Pranata Humas
  33 → 1.697.

Artinya, rata-rata backtest yang bagus bisa menyembunyikan kesalahan besar
per formasi. GAM memakai random effect instansi/jabatan, sehingga formasi
niche dalam instansi besar bisa ikut “kecipratan” permintaan tinggi. Model
produksi yang punya prior per jabatan/jalur lebih aman untuk kasus seperti
3419.

## Kandidat blend 2026 (bukan produksi)

`Scraping CASN/scripts/14_blend_prior_2026.py` membuat kandidat:

- prior produksi `estBase` menjadi dasar;
- koreksi GAM hanya 10% untuk formasi non-special yang memakai GAM;
- guardrail 100% prior untuk formasi 1 kursi, jalur non-UMUM, prodi
  eksklusif, atau fallback OLS;
- total per instansi dipertahankan sama dengan produksi.

Hasil:

| Metrik | Nilai |
|---|---:|
| Formasi | 28.683 |
| Guardrail (tetap prior) | 20.136 |
| Dikoreksi GAM 10% | 8.547 |
| Zona berubah | **405** (1,4%) |
| Zona prior* | longgar 22.900 · sedang 3.905 · ketat 1.878 |
| Zona blend* | longgar 23.138 · sedang 3.582 · ketat 1.963 |
| Multiplier p10–p90 | 0,955–1,068 |
| Formasi 3419 | prior 2 → blend 2,14 (longgar) |

\* Snapshot saat kandidat dibuat (sebelum zona `belum` dan pembaruan Bayesian
terakhir). Angka produksi terkini ada di `docs/MODEL-ESTIMASI.md` dan `meta.blend.zona`
(11 Des 2026: longgar 22.306 · sedang 4.134 · ketat 1.980 · belum 263).

Ini jauh lebih aman daripada prototipe GAM penuh (4.008 zona berubah; 3419
menjadi 163). Kandidat **sudah diterapkan sebagai layer konservatif** pada
11 Des 2026; validasi dengan label 2026 per formasi belum tersedia, jadi
pemantauan lanjutan tetap diperlukan.

## Rekomendasi

1. **Tambahkan fitur struktural ke prior/fallback global** lebih dulu:
   `n_lokasi`, `total_kuota_jabatan`, prodi eksklusif, jumlah prodi, bin kuota,
   dan kelas JF/JP. Uji sebagai kovariat log-linear atau multiplier sebelum
   mengubah `01`/`09`.

2. **Jangan mengganti alokasi per formasi dengan GAM/hybrid secara langsung.**
   Gunakan GAM sebagai pembanding atau blend dengan prior produksi, dengan
   shrinkage kuat ke prior. Validasi per formasi, bukan hanya rata-rata.

3. **Hybrid per tingkat histori:**
   - histori instansi/jabatan cukup → boleh dipertimbangkan model hierarkis;
   - instansi baru atau histori tipis → prior produksi/OLS global;
   - formasi niche (1 kursi, jalur khusus, prodi eksklusif) → prior
     jabatan/jalur produksi lebih aman sampai ada bukti sebaliknya.

4. **Kalibrasi interval dengan WIS**, bukan coverage saja. Laporkan median dan
   p90 WIS; mean WIS didominasi outlier.

5. **Uji tambahan yang diperlukan:**
   - metrik level formasi: zone accuracy, error pada formasi 1 kursi, error
     pada formasi niche, dan tail WIS;
   - blend/shrinkage GAM terhadap prior produksi;
   - interval hierarkis yang memasukkan ketidakpastian random effect
     (parametric bootstrap), bukan hanya NB simulation dengan random effect 0;
   - backtest ulang pada model produksi `01`/`09`, bukan hanya OLS kandidat.

## Batasan

- Target 2024 adalah peserta SKD, sedangkan BKN 2026 adalah pelamar
  administrasi; konversi `r = 0,65` tetap asumsi.
- Backtest ini memakai fitur struktural dari daftar formasi penuh; tidak ada
  kebocoran target, tetapi bukan bukti kausal.
- Hasil belum boleh dianggap sebagai pengganti estimator produksi. Perubahan
  `01`/`09` hanya setelah model baru menang pada MdAPE dan WIS di backtest
  yang setara.

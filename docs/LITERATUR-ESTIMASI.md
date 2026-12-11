# Literatur estimasi permintaan formasi

Dokumen ini merangkum literatur yang relevan untuk memperbaiki estimasi pelamar
per formasi dan interval ketidakpastiannya. Fokusnya bukan menambah klaim, tapi
memilih metode dan kovariat yang bisa diuji dengan data 2024 yang kita punya.

## 1. Perilaku pelamar dan permintaan kerja pemerintah

### Nicholas Kuipers, “Failing the Test: The Countervailing Attitudinal Effects of Civil Service Examinations”

- *American Political Science Review* 117(3), 2023, hlm. 891–908.
- DOI: <https://doi.org/10.1017/S0003055422001149>
- Memakai data administrasi seluruh pelamar CPNS Indonesia 2018–2019
  (3.636.262 pelamar untuk 180.623 formasi) dan survei 204.989 responden.
- Temuan yang relevan: pelamar yang hampir lolos vs hampir gagal menunjukkan
  premi upah sektor publik sekitar 28%; kegagalan seleksi juga memengaruhi
  sikap politik.
- Implikasi: data pelamar tingkat nasional tersedia dan besar, tetapi studi ini
  tidak memodelkan permintaan per formasi. Kita tetap perlu backtest sendiri
  untuk level formasi.

### Nicholas Kuipers, “Explaining the Heightened Demand for Government Jobs”

- Dalam *States against Nations: Meritocracy, Patronage, and the Challenges of
  Bureaucratic Selection*, Cambridge University Press, 2025, hlm. 108–124.
- DOI: <https://doi.org/10.1017/9781009589208.004>
- Memakai data administrasi, survei pelamar, dan eksperimen daring di Indonesia.
- Temuan penting:
  - premi upah sektor publik sekitar 22–34%;
  - elastisitas permintaan terhadap premi upah hanya **0,37** (inelastis);
  - status/prestise menjadi alasan penting; 79,6% responden menyebut status
    sebagai alasan “agak” atau “sangat” penting.
- Implikasi untuk Radar CASN:
  - gaji saja tidak akan menjelaskan variasi antar-formasi;
  - efek instansi/jabatan yang persisten (prestise, histori) perlu dipertahankan;
  - jika menambah kovariat gaji, jangan memakai elastisitas 1; gunakan 0,37
    sebagai prior/regularisasi, lalu uji dengan data kita.

### Rizky Fitria, “Wage Premium of the Public Sector in Indonesia”

- *Jurnal Wacana Kinerja: Kajian Praktis-Akademis Kinerja dan Administrasi
  Pelayanan Publik*.
- URL: <https://jwk.lan.go.id/index.php/jwk/article/view/96>
- Memakai IFLS 5 (2014), Heckman correction, dan quantile wage regression.
- Temuan: premi upah sektor publik positif, lebih besar bagi berpendidikan
  tinggi, dan bervariasi di sepanjang distribusi upah.
- Implikasi: efek gaji tidak homogen; jika dipakai, interaksikan dengan jenjang
  pendidikan/wilayah, dan waspadai selection bias.

### Arma Wangsa dkk., “Memengaruhi Keputusan Calon Pelamar CPNS Dosen Melalui Webinar Kiat Sukses Memilih Formasi”

- *Jurnal Pengabdian kepada Masyarakat Nusantara* 5(4), 2024.
- DOI: <https://doi.org/10.55338/jpkmn.v5i4.4763>
- Survei kecil (39 peserta, 15 responden evaluasi): 69,2% ragu memilih formasi;
  alasan terbesar adalah khawatir jumlah pelamar.
- Implikasi: kebutuhan informasi formasi nyata, tetapi bukti ini bersifat
  pengabdian dan tidak boleh dipakai sebagai estimasi kausal.

## 2. Small-area estimation untuk data hitungan

Formasi 1 kursi dan formasi tanpa pelamar adalah “small area” dengan count
rendah. Model log-normal sederhana mudah menghasilkan interval terlalu lebar
atau titik estimasi 0.

### Matilde Trevisani & Nicola Torelli, “A Comparison of Hierarchical Bayesian Models for Small Area Estimation of Counts”

- *Open Journal of Statistics* 7(3), 2017.
- DOI: <https://doi.org/10.4236/ojs.2017.73036>
- Membandingkan beberapa model hierarchical Bayes untuk count.
- Temuan: spesifikasi Fay–Herriot standar dan Poisson-lognormal dengan sampling
  stage normal dapat gagal; model dengan sampling variance stokastik dan
  sampling stage non-normal lebih baik dalam bias, akurasi, dan reliabilitas.
- Implikasi: jangan hanya memakai interval log-normal ad hoc; modelkan varians
  dan distributional assumption secara eksplisit.

### Shonosuke Sugasawa & Tatsuya Kubokawa, “Small area estimation with mixed models: a review”

- *Japanese Journal of Statistics and Data Science* 3(2), 2020, hlm. 693–720.
- DOI: <https://doi.org/10.1007/s42081-020-00076-x>
- Review MSE dan interval kepercayaan untuk small-area estimators.
- Temuan: interval naif dapat undercover; koreksi orde kedua atau parametric
  bootstrap diperlukan untuk coverage yang benar.
- Implikasi: kalibrasi interval kita dengan simulasi/backtest, bukan hanya
  mengalikan `estBase` dengan faktor low/high.

### Emily Berg, “Empirical Best Prediction of Small Area Means Based on a Unit-Level Gamma-Poisson Model”

- *Journal of Survey Statistics and Methodology* 11(4), 2023, hlm. 873–894.
- DOI: <https://doi.org/10.1093/jssam/smac026>
- Model gamma-Poisson unit-level; predictor dan MSE closed-form; interval
  prediksi 95% mendekati nominal; cukup robust terhadap misspesifikasi.
- Implikasi: kandidat model utama untuk count per formasi; sederhana secara
  komputasi dan menangani area kecil.

### Emily Berg, “Small area prediction of general small area parameters for unit-level count data”

- *Survey Methodology* 49(2), 2023, hlm. 547–568.
- URL: <https://www150.statcan.gc.ca/n1/pub/12-001-x/2023002/article/00003-eng.pdf>
- Memperluas prediksi ke parameter non-linear (median, kuartil) untuk count;
  membandingkan gamma-Poisson dan Poisson GLMM; coverage interval 92–98%.
- Implikasi: kita bisa memprediksi kuantil (bukan hanya mean), lalu memakai
  kuantil itu untuk zona dan interval.

### Kusman Sadik, Rahma Anisa, Euis Aqmaliyah, “Small Area Estimation on Zero-Inflated Data Using Frequentist and Bayesian Approach”

- *Journal of Modern Applied Statistical Methods*, 2019.
- DOI: <https://doi.org/10.22237/jmasm/1582727606>
- Studi Indonesia; membandingkan SAE frequentist/Bayesian untuk data
  zero-inflated dengan survey regression.
- Temuan: pendekatan SAE lebih akurat daripada survey regression yang
  mengabaikan zero-inflation.
- Implikasi: 42,3% formasi kuota 1 di 2024 punya 0 pelamar SKD; model harus
  membedakan “struktural nol” (formasi khusus/terpencil) dari nol acak.

### Francisca Corpas-Burgos, Gonzalo García-Donato, Miguel A. Martínez-Beneito, “Some findings on zero-inflated and hurdle Poisson models for disease mapping”

- *Statistics in Medicine* 37(23), 2018, hlm. 3325–3337.
- DOI: <https://doi.org/10.1002/sim.7819>
- Temuan: zero-inflation/hurdle naif bisa oversmooth; probabilitas nol perlu
  dimodelkan eksplisit dan bervariasi antar-area.
- Implikasi: jangan asal menambah zero-inflation; modelkan peluang nol dengan
  kovariat (jalur khusus, lokasi terpencil, kualifikasi langka).

## 3. Evaluasi interval: lebar vs kalibrasi

### Tilmann Gneiting & Adrian E. Raftery, “Strictly Proper Scoring Rules, Prediction, and Estimation”

- *Journal of the American Statistical Association* 102(477), 2007, hlm. 359–378.
- DOI: <https://doi.org/10.1198/016214506000001437>
- Merumuskan interval score (Winkler): lebar interval + penalti jika observasi
  keluar dari interval.
- Implikasi: interval harus dinilai dengan proper score, bukan hanya “apakah
  mencakup nilai aktual”.

### Johannes Bracher, Evan L. Ray, Tilmann Gneiting, Nicholas G. Reich, “Evaluating epidemic forecasts in an interval format”

- *PLOS Computational Biology* 17(2), 2021, e1008618.
- DOI: <https://doi.org/10.1371/journal.pcbi.1008618>
- Memperkenalkan weighted interval score (WIS) yang menggabungkan sharpness dan
  calibration; dapat dihitung dari beberapa interval kuantil.
- Implikasi: pakai WIS untuk memilih model/interval. Coverage 100% bukan prestasi
  jika intervalnya terlalu lebar; sebaliknya interval sempit yang sering meleset
  juga buruk.

## 4. Implikasi konkret untuk pipeline kita

1. **Ganti interval log-normal ad hoc dengan model count hierarkis.**
   Kandidat: gamma-Poisson atau Negative Binomial dengan random effect
   `(instansi, jabatan, jalur)`. Prediksi kuantil 10/50/90, bukan hanya
   `low/base/high`.

2. **Modelkan nol secara eksplisit.**
   Banyak formasi 1 kursi bernilai 0. Gunakan hurdle/zero-inflated dengan
   kovariat: jalur khusus, lokasi terpencil, prodi langka, kuota, kelas jabatan.
   Jangan memaksa estimasi 0 menjadi “≈0”; tampilkan `<1` atau “data tipis”.

3. **Tambahkan kovariat yang didukung literatur dan data kita:**
   - `n_lokasi` dan `total_kuota_jabatan` (pemecahan lokasi);
   - `prodi_eksklusif` (prodi yang hanya bisa melamar di satu formasi);
   - bin kuota non-linear (1, 2–5, 6–9, 10–19, 20+);
   - kelas jabatan `JF`/`JP`;
   - gaji/penghasilan, dengan elastisitas 0,37 sebagai prior;
   - rasio historis instansi/jabatan dan jalur formasi;
   - pasokan PDDikti dan faktor regional.

4. **Gunakan data 2024 untuk backtest level formasi.**
   Latih model pada 2024, uji dengan grouped CV per instansi. Bandingkan:
   - baseline `log(kuota)` + kelas;
   - + bin kuota;
   - + `n_lokasi` dan prodi eksklusif;
   - + model count hierarkis.
   Metrik: MdAPE, MAE log, coverage 80/95%, dan WIS. Jangan mengganti estimator
   produksi sebelum model baru menang pada metrik ini.

5. **Kalibrasi 2026 dengan data BKN per instansi.**
   Model count menghasilkan proyeksi per formasi; kalibrasi total per instansi
   ke rilis BKN terbaru. Ini mempertahankan batasan data yang ada, tanpa
   menerapkan faktor instansi yang seragam ke semua formasi secara buta.

6. **Perbaiki tampilan interval.**
   Tampilkan titik estimasi dan interval hanya jika tajam; jika tidak, tampilkan
   peluang zona dan label “data tipis”. Ini menjawab kritik bahwa rentang
   `50–100` atau `1–1000` tidak bermakna.

## 5. Batasan literatur

- Belum ada paper peer-reviewed yang secara langsung memodelkan permintaan
  pelamar per **lokasi formasi CPNS 2026** dengan data kita. Literatur CPNS
  lebih banyak kualitatif, deskriptif, atau tentang seleksi, bukan demand
  estimation.
- Studi Kuipers memakai data 2018–2019 dan survei; elastisitas 0,37 adalah
  estimasi agregat, bukan parameter per formasi.
- Model small-area mengasumsikan exchangeability dan kovariat lengkap; kita
  harus menguji asumsi dan melakukan backtest sebelum produksi.
- Data 2024 kita adalah peserta SKD, sedangkan BKN 2026 adalah pelamar
  administrasi. Konversi `r = 0,65` tetap asumsi dan harus diuji sensitivitasnya.

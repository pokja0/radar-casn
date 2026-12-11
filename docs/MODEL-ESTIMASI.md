# Catatan model estimasi pendaftar 2026

Dokumen ini mencatat hasil uji model alternatif dan keputusan yang diambil.
Model yang tampil di Radar CASN adalah **prior** dari
`Scraping CASN/scripts/01_build_clean_datasets.R` yang diperbarui secara
Bayesian dengan rekap pelamar BKN (`scripts/build-estimasi-bayes.mjs`).

## Cek data SSCASN

- 3 Desember 2026, 09.44 WITA.
- Event `Seleksi CASN Nasional 2026`.
- 23 instansi · 28.683 formasi · 142.954 kursi.
- Dibandingkan dengan snapshot 2 Desember: 0 ID baru, 0 ID hilang, 0 baris
  berubah. Kemenpora belum tayang.

## Prior model (sebelum lapisan Bayesian)

Angka berikut menggambarkan kualitas prior sebelum rekap BKN masuk. Backtest
lapisan Bayesian ada di bagian bawah.

- Backtest 5-fold grouped per instansi.
- MdAPE 65,2% vs baseline naif 88,8%.
- Interval low–high dikalibrasi pada ~70% coverage.
- Memakai elastisitas kuota, surge instansi/jabatan, lebar jurusan, PDDikti,
  faktor regional, dan path multipliers per jenis formasi.

## Model alternatif yang diuji

Data latih: 23.765 formasi UMUM 2024 dengan target `log(pelamar / kuota)`.

Fitur: kuota, rasio jabatan 2021, rasio instansi 2021, fill rate, surge
instansi, lebar jurusan, pool PDDikti nasional/lokal, tipe instansi, dan pulau.

1. **Random forest kuantil** (`ranger`, 300 pohon, quantreg).
   - MdAPE CV: **71,4%**.
   - Coverage interval: 74,1%.
   - BPS Sumut Statistisi: 13.143 pendaftar (26,7 per kursi) — jauh di atas
     prior (2.055 / 4,2 per kursi).
2. **Regresi log-linear** (kuota, rasio historis, pool, wilayah).
   - MdAPE CV: **69,9%**.
   - BPS Sumut: 17.712 pendaftar.

Keduanya lebih buruk dari prior (65,2%) dan mengabaikan efek
**surge kuota tingkat instansi** yang membuat rasio BPS Sumut turun drastis.
Karena itu model alternatif **tidak dipasang**.

## Yang diterapkan

- Hybrid SKD: acuan instansi bila `n >= 20` lulusan akhir, fallback nasional.
- Tabel perbandingan menampilkan pembeda: skenario pendaftar, skenario rasio,
  keyakinan, lulusan lokal, kampus utama, dan acuan SKD.
- Angka utama tetap base; rentang ditampilkan sebagai “skenario”, bukan
  headline.

## Langkah berikutnya bila ingin model baru

- Tambahkan fitur surge instansi ke model non-linear dan uji ulang dengan
  grouped CV.
- Gunakan model hierarkis (instansi → jabatan → keluarga jabatan → nasional)
  dengan shrinkage, bukan model global.
- Target: MdAPE < 65,2%, coverage 75–85%, dan lebar interval tidak lebih
  lebar dari model sekarang pada kasus cold-start.

## Pembaruan Bayesian dengan data pelamar BKN (Desember 2026)

Skrip: `scripts/build-estimasi-bayes.mjs`, data: `data/pelamar-bkn-2026.json`.
Dijalankan otomatis di `bun run sync:data`, atau sendiri setelah menambah rilis
BKN baru: `node scripts/build-estimasi-bayes.mjs` (idempoten, prior asli
disimpan di kolom `prior*`).

1. **Prior**: estimasi model `01` (skala peserta SKD) dibagi `r = 0,65`
   (peserta SKD per pelamar BKN, pola 2024: ±3,9 jt pelamar → 2,86 jt lolos
   administrasi → ±90% hadir SKD), sd log r 0,15. Ragam prior instansi dari
   rentang 70% model lama.
2. **Kurva nasional**: `log pelamar = log N + k·log tau`, regresi Bayesian
   (prior k ~ N(1,2; 0,3²), galat rilis 0,06) pada total rekap BKN.
3. **Level instansi**: update konjugat normal dengan rekap terakhir instansi,
   `y = log C − k·log tau`, ragam = galat rilis + |log tau|²·var(k) +
   (0,35·log tau)² untuk deviasi kurva instansi (buka telat, ramai di akhir).
   Ditambah 0,12² ketidakpastian ekstrapolasi ke hari tutup.
   - **Instansi tayang belakangan** (absen di rilis awal): tau dihitung dari jam
     buka efektif instansi itu, yaitu titik tengah antara rilis terakhir tanpa
     dirinya dan rilis pertamanya (minimal 6 jam sebelum rilis itu). Ketidakpastian
     jam buka (seragam di rentang itu) ditambahkan ke ragam pengamatan.
   - **Lantai satu rilis**: instansi yang baru muncul di satu rilis tidak boleh
     turun di bawah 0,5× prior, dan ditandai `rekapTipis` di `instansi.json`
     (UI: “Data rekap tipis”).
   - Kasus pemicu: Kemdiktisaintek baru muncul di rekap 8 Des (4.698 pelamar).
     Dengan tau sejak 27 Nov, prior 59.252 pelamar terpangkas ke 13.055 (0,22×),
     rasio median dosen ±1 dan 7.071 formasinya longgar. Dengan jam buka efektif
     6 Des, proyeksi menjadi ±55 ribu (0,93× prior, lantai tidak terpakai), rasio
     median 3,4.
4. **Formasi**: pergeseran log instansi diwariskan; ragam formasi =
   max(ragam lama − ragam instansi lama, 0,3²) + ragam posterior instansi.
   Interval yang ditampilkan 80%.
5. **Zona per formasi** dari proyeksi pelamar per kursi: longgar < 10,
   sedang 10–40, ketat ≥ 40. Formasi tanpa prior (263 formasi guru Sekolah
   Nasional Terintegrasi/SMA Unggul tanpa kualifikasi jurusan) berzona `belum`
   dan tidak punya `est*`. Sinyal lama instansi disimpan sebagai `zonaSinyal`
   dan ditampilkan sebagai tren kuota.

Backtest (rekap 1 dan 4 Des menebak rekap 8 Des, 22 instansi): MdAPE
Bayesian 5,9% vs prior saja 50,7%; cakupan interval 80% = 100% (cenderung
lebar untuk horizon pendek). Proyeksi total pelamar saat tutup ±2,29 jt
(80%: 1,85–2,82 jt), di atas prior ±1,79 jt.

Keterbatasan: angka rekap diambil dari media yang mengutip BKN; per formasi
belum ada data nyata; r dan bentuk kurva diasumsikan dari 2024.

**Total formasi ≠ proyeksi nasional.** Jumlah `estBase` semua formasi
(±2,19 jt setelah blend) lebih kecil dari `meta.bayes.proyeksiTotal` (±2,29 jt).
Proyeksi nasional berasal dari kurva total rekap BKN, sedangkan jumlah formasi
adalah gabungan posterior per instansi (yang menyusut ke prior masing-masing),
tanpa 263 formasi berzona `belum` dan tanpa Kemenpora yang belum tayang.
Keduanya sengaja tidak dipaksa sama; UI memakai proyeksi nasional untuk angka
total dan angka formasi untuk zona.

**Rekap basi.** UI menampilkan “data pelamar per <tanggal rilis>” dan catatan
basi bila rekap terakhir lebih tua dari 3 hari (`HARI_REKAP_BASI` di
`src/lib/format.ts`). Jangan mengisi angka rilis yang tidak ada.

## Blend formasi 2026 (diterapkan 11 Des 2026)

Setelah posterior instansi, estimasi per formasi dikoreksi oleh model GAM 2024
dengan bobot kecil. Ini bukan pengganti prior; tujuannya menangkap efek lokasi
dan prodi tanpa menggeser formasi niche secara ekstrem.

- Bobot prior produksi: **90%**; koreksi GAM: **10%**.
- Guardrail 100% prior: formasi 1 kursi, jalur non-UMUM, prodi eksklusif, dan
  formasi tanpa histori/GAM.
- Batas perubahan: 0,5×–2× prior.
- Total pelamar per instansi dipertahankan.
- Hasil awal (peta cocok penuh): 27.082 formasi diterapkan.
- **Blend relatif.** Bila `estBase` sudah berubah sejak peta dibuat (rilis BKN
  baru, perbaikan Bayesian), baris itu tidak lagi ditolak: blend diterapkan
  sebagai faktor `blend/prior` (juga `low/prior`, `high/prior`) terhadap
  `estBase` baru. Baris tanpa entri peta memakai estimasi Bayesian apa adanya;
  skrip hanya gagal bila > 5% formasi tidak ada di peta. Regenerasi `14` tetap
  dianjurkan bila banyak baris relatif (dicatat di `meta.blend.relatif`).
- **Zona dihitung ulang** dari `estRasio` final dengan AMBANG yang sama (10/40),
  bukan diambil dari kolom `zona` peta. Sebelumnya 289 formasi tidak konsisten
  di batas (mis. #31 rasio 10 longgar, #11 rasio 40 sedang).
- Hasil 11 Des 2026 (peta diregenerasi setelah perbaikan Kemdiktisaintek):
  28.420 diterapkan penuh (0 relatif), 263 dilewati (tanpa prior, zona `belum`),
  guardrail 19.870, 461 zona berubah. **Zona final** (dipakai UI dan dokumen):
  longgar 22.306, sedang 4.134, ketat 1.980, belum ada estimasi 263.
- **Urutan regenerasi peta:** skrip `14` membaca `estBase` dari `formasi.json`
  Radar, jadi harus dijalankan setelah langkah Bayesian dan *sebelum* blend:
  `node scripts/sync-snapshot.mjs && node scripts/build-explorer-data.mjs &&
  node scripts/build-estimasi-bayes.mjs`, lalu `python3 scripts/14_blend_prior_2026.py`
  di Scraping CASN, lalu `node scripts/apply-blend-2026.mjs && node scripts/validate-data.mjs`.
  Menjalankan `14` setelah `sync:data` penuh akan membaca `estBase` yang sudah
  di-blend.
  `meta.bayes.zona` adalah zona sebelum blend dan tidak ditampilkan.
- Formasi Statistisi Kemenimipas 3419 tetap longgar (2 → 2,14).

Skrip: `scripts/apply-blend-2026.mjs`; peta dibuat oleh
`Scraping CASN/scripts/14_blend_prior_2026.py`.

## Skor peluang lolos (lapisan presentasi, 11 Des 2026)

Bukan pengganti model zona. Dipakai untuk urutan default `sort=lolos`:

- tingkat lolos 2024 = kursi terisi ÷ peserta SKD per kursi jabatan (`fill24/100/rasio24`,
  maks. 1). Bila kursi 2024 ≥ 95% terisi, angka itu batas bawah sehingga diambil
  `max(nilai, acuan)`; acuan = median jabatan yang tidak penuh (≈18,6%).
- fallback: instansi 2024 → acuan median; batas bawah 2%.
- pesaing lolos per kursi = `estRasio × rasioSkdPerPelamar (0,65) × tingkat lolos`.
- Tidak ada backtest terpisah (label 2026 belum ada); UI memberi label estimasi dan
  menjelaskannya di `/tentang-data`.

## Rujukan

Lihat `docs/LITERATUR-ESTIMASI.md` untuk literatur perilaku pelamar, small-area
estimation untuk count, zero-inflation, dan evaluasi interval. Hasil backtest
fitur level formasi ada di `docs/BACKTEST-FORMASI.md`.

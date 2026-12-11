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
4. **Formasi**: pergeseran log instansi diwariskan; ragam formasi =
   max(ragam lama − ragam instansi lama, 0,3²) + ragam posterior instansi.
   Interval yang ditampilkan 80%.
5. **Zona per formasi** dari proyeksi pelamar per kursi: longgar < 10,
   sedang 10–40, ketat ≥ 40. Sinyal lama instansi disimpan sebagai
   `zonaSinyal` dan ditampilkan sebagai tren kuota.

Backtest (rekap 1 dan 4 Des menebak rekap 8 Des, 22 instansi): MdAPE
Bayesian 5,9% vs prior saja 50,7%; cakupan interval 80% = 100% (cenderung
lebar untuk horizon pendek). Proyeksi total pelamar saat tutup ±2,29 jt
(80%: 1,85–2,82 jt), di atas prior ±1,79 jt.

Keterbatasan: angka rekap diambil dari media yang mengutip BKN; per formasi
belum ada data nyata; r dan bentuk kurva diasumsikan dari 2024.

## Blend formasi 2026 (diterapkan 11 Des 2026)

Setelah posterior instansi, estimasi per formasi dikoreksi oleh model GAM 2024
dengan bobot kecil. Ini bukan pengganti prior; tujuannya menangkap efek lokasi
dan prodi tanpa menggeser formasi niche secara ekstrem.

- Bobot prior produksi: **90%**; koreksi GAM: **10%**.
- Guardrail 100% prior: formasi 1 kursi, jalur non-UMUM, prodi eksklusif, dan
  formasi tanpa histori/GAM.
- Batas perubahan: 0,5×–2× prior.
- Total pelamar per instansi dipertahankan.
- Hasil: 27.072 formasi diterapkan, 1.611 formasi prior 0/kosong dilewati,
  398 zona berubah. Zona final: longgar 22.875, sedang 3.845, ketat 1.963.
- Formasi Statistisi Kemenimipas 3419 tetap longgar (2 → 2,14).

Skrip: `scripts/apply-blend-2026.mjs`; peta dibuat oleh
`Scraping CASN/scripts/14_blend_prior_2026.py`. Peta harus cocok dengan
`estBase`; jika tidak, `sync:data` gagal dan peta perlu diregenerasi.

## Rujukan

Lihat `docs/LITERATUR-ESTIMASI.md` untuk literatur perilaku pelamar, small-area
estimation untuk count, zero-inflation, dan evaluasi interval. Hasil backtest
fitur level formasi ada di `docs/BACKTEST-FORMASI.md`.

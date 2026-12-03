# Catatan model estimasi pendaftar 2026

Dokumen ini mencatat hasil uji model alternatif dan keputusan yang diambil.
Model produksi tetap model di `Scraping CASN/scripts/01_build_clean_datasets.R`.

## Cek data SSCASN

- 3 Desember 2026, 09.44 WITA.
- Event `Seleksi CASN Nasional 2026`.
- 22 instansi · 21.429 formasi · 132.498 kursi.
- Dibandingkan dengan snapshot 2 Desember: 0 ID baru, 0 ID hilang, 0 baris
  berubah. Kemdiktisaintek dan Kemenpora belum tayang.

## Model produksi saat ini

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
     model produksi (2.055 / 4,2 per kursi).
2. **Regresi log-linear** (kuota, rasio historis, pool, wilayah).
   - MdAPE CV: **69,9%**.
   - BPS Sumut: 17.712 pendaftar.

Keduanya lebih buruk dari model produksi (65,2%) dan mengabaikan efek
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

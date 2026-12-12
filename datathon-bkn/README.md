# Datathon BKN · Radar CASN

Folder ini berisi bahan untuk mengikutkan Radar CASN ke kompetisi data BKN:
ringkasan aturan lomba yang bisa ditemukan, draf proposal, dan materi belajar
metode estimasi yang dipakai (dan yang diusulkan).

> **Status referensi (10 Desember 2026):** halaman resmi bernama "BKN Datathon"
> belum ditemukan lewat pencarian web. Yang terverifikasi adalah
> **ASN Digital AI Hackathon 2025** dari BKN (hackathon.bkn.go.id) dan
> **LAN Datathon 2026** dari LAN. Format proposal di sini mengikuti panduan
> BKN 2025 sebagai acuan terdekat. Begitu panduan resmi Datathon BKN keluar,
> sesuaikan `02-proposal.md` (lihat daftar cek di `01-referensi-lomba.md`).

## Urutan baca

| No | Berkas | Isi | Waktu baca |
|---|---|---|---|
| 1 | [01-referensi-lomba.md](01-referensi-lomba.md) | Apa yang diketahui soal lomba, kriteria penilaian, yang perlu dicek | 5 menit |
| 2 | [02-proposal.md](02-proposal.md) | Draf proposal: masalah, ide utama, ide alternatif, rencana, dampak | 15 menit |
| 3 | [03-belajar-estimasi-bayes.md](03-belajar-estimasi-bayes.md) | **Materi inti.** Cara estimasi pelamar, dari nol sampai angka akhir, dengan contoh hitung BPS | 45–60 menit |
| 4 | [04-metode-keterisian-dan-talenta.md](04-metode-keterisian-dan-talenta.md) | Metode yang diusulkan untuk lomba: faktor keterisian, talenta tersaring tempat, rekomendasi | 30 menit |
| 5 | [05-latihan.md](05-latihan.md) | Soal latihan + kunci, untuk menguji pemahaman sebelum presentasi | 30 menit |

## Contoh yang bisa dijalankan

Keduanya hanya membaca data, tidak mengubah apa pun. Jalankan dari root repo.

```bash
# Hitung ulang estimasi satu instansi langkah demi langkah (default BPS)
node datathon-bkn/contoh/hitung-manual.mjs
node datathon-bkn/contoh/hitung-manual.mjs "Kementerian Pertanian"

# Bukti awal: selisih nilai SKD terendah yang lulus antarinstansi, jabatan sama
node datathon-bkn/contoh/kesenjangan-ambang.mjs
node datathon-bkn/contoh/kesenjangan-ambang.mjs 40 10
```

## Angka kunci untuk dihafal

Semua dihitung dari data repo ini (bukan angka resmi BKN):

- **Pelamar 2026:** 886.583 per 8 Des (rilis BKN). Proyeksi saat tutup
  **±2,29 juta** (80%: 1,85–2,82 juta).
- **Akurasi:** backtest per instansi, MdAPE **5,9%** (Bayes) vs **50,7%**
  (model historis saja).
- **Ketimpangan persaingan:** median formasi 2026 ±3 pelamar per kursi,
  10% formasi teratas ≥28, 1% teratas ≥100.
- **Kursi kosong 2024:** di 22 instansi yang buka 2026, **15.311 dari 75.159
  kursi (20%)** tidak terisi.
- **Talenta tersaring tempat:** untuk jabatan yang sama, nilai SKD terendah
  yang lulus berbeda **median 80 poin** antarinstansi; 123 dari 152 jabatan
  berselisih ≥50 poin. Contoh: Auditor Ahli Pertama lulus dengan 316 di
  Kab. Banyuasin, tetapi 439 di Kota Malang.

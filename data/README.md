# Sumber data pendukung

Folder ini berisi data referensi yang **bukan** hasil pipeline Scraping CASN.
Isinya dipakai `scripts/build-explorer-data.mjs` untuk menambah konteks
geografis pada formasi.

## `wilayah-kota.csv`

- Isi: 514 kabupaten/kota, `id`, `name`, `province_id`, `latitude`, `longitude`.
- Asal: <https://github.com/junwatu/geocode-wilayah-indonesia>
  (`kabupaten-kota-dengan-koordinat.csv`).
- Turunan: koordinat titik pusat wilayah dari OpenStreetMap.
- Lisensi data: © OpenStreetMap contributors, ODbL.
- Dipakai untuk: autocomplete lokasi, centroid kota/kabupaten, centroid provinsi.

## `provinsi.json`

- Isi: 38 provinsi (`id`, `name`).
- Asal: API wilayah Indonesia <https://www.emsifa.com/api-wilayah-indonesia/>.
- Dipakai untuk: memetakan `province_id` pada data kota ke nama provinsi.

## `kantor-pemerintah.json`

- Isi: titik kantor gubernur (38 provinsi) dan kantor bupati/walikota
  (514 kabupaten/kota), plus fallback ibu kota.
- Asal kantor: OpenStreetMap via Overpass API, diambil 3 Desember 2026.
- Asal ibu kota: <https://www.emsifa.com/api-wilayah-indonesia/> v2 (BPS).
- Cakupan: 32 dari 38 kantor gubernur dan 312 dari 514 kantor bupati/walikota
  terpetakan langsung; sisanya memakai koordinat ibu kota.
- Dipakai untuk: titik asal/tujuan jarak, menggantikan centroid kabupaten/kota.
- Lisensi: © OpenStreetMap contributors, ODbL.

## `skd-2024-per-jenis.json`

- Isi: agregat nilai SKD 2024 per `jabatan_norm` × `jenis_formasi`
  (`n`, `min`, `med`, `max`).
- Definisi: peserta dengan `is_lulus = 1` (lulus akhir), bukan sekadar lolos
  passing grade.
- Populasi: 123.274 lulus akhir; 121.636 dipakai setelah validasi.
- Asal: `Hasil CPNS 2021 & 2024/_Data/Detail_Final.csv` (BKN 2024 via
  pipeline Scraping CASN).
- Dibangun oleh: `bun run build:skd`.
- Sifat: agregat Non-PII; tidak memuat nama, NIK, atau nomor peserta.

## `skd-2024-per-instansi.json`

- Isi: agregat nilai SKD 2024 per `instansi_nama` × `jabatan_norm` ×
  `jenis_formasi` (`n`, `min`, `med`, `max`).
- Dipakai hybrid: kalau `n >= 20`, website memakai acuan instansi; kalau
  kurang, fallback ke agregat nasional `skd-2024-per-jenis.json`.
- Definisi dan sumber sama dengan file per jenis: peserta `is_lulus = 1`
  (lulus akhir), BKN 2024 via Scraping CASN.
- Sifat: agregat Non-PII.

## `instansi-koordinat.json`

- Isi: 22 instansi CPNS 2026, koordinat kantor pusat, akurasi, dan sumber OSM.
- Asal: Nominatim/Overpass OpenStreetMap, diperiksa 2 Desember 2026.
- Dipakai untuk: fallback jarak ketika lokasi penempatan tidak menyebut
  kota/kabupaten atau provinsi.
- Lisensi: © OpenStreetMap contributors, ODbL.

## Atribusi di aplikasi

Atribusi wajib ditampilkan di halaman `/tentang-data` dan footer:
"Data peta © OpenStreetMap contributors (ODbL)".

## `pelamar-bkn-2026.json`

- Isi: rekap pelamar dan submit CPNS 2026 per instansi yang dirilis BKN
  (Instagram @bkngoidofficial), plus jadwal pendaftaran dan titik kurva 2024.
- Asal: artikel media yang mengutip rilis BKN (URL di tiap rilis).
- Dipakai oleh: `scripts/build-estimasi-bayes.mjs` (pembaruan Bayesian estimasi).
- Cara menambah: tambahkan objek baru di `rilis` (waktu ISO WIB, total, per
  instansi dengan nama persis seperti `src/lib/data/instansi.json`), lalu
  jalankan `node scripts/build-estimasi-bayes.mjs`.

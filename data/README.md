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

## `instansi-koordinat.json`

- Isi: 22 instansi CPNS 2026, koordinat kantor pusat, akurasi, dan sumber OSM.
- Asal: Nominatim/Overpass OpenStreetMap, diperiksa 2 Desember 2026.
- Dipakai untuk: fallback jarak ketika lokasi penempatan tidak menyebut
  kota/kabupaten atau provinsi.
- Lisensi: © OpenStreetMap contributors, ODbL.

## Atribusi di aplikasi

Atribusi wajib ditampilkan di halaman `/tentang-data` dan footer:
"Data peta © OpenStreetMap contributors (ODbL)".

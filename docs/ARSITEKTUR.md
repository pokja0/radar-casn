# Arsitektur Radar CASN

Dokumen ini menjelaskan rancangan teknis antarmuka publik: alur data, komponen
halaman `/formasi`, skema koordinat, prosedur pembaruan koordinat, checklist
validasi, dan rencana integrasi logo/sosial media.

## 1. Ringkasan

Gaya bahasa UI: semi-formal ala Zenius—santai, pakai analogi, tetap akurat.
Angka dan disclaimer tidak dibuat bercanda.

- SvelteKit 3 + Svelte 5 (runes) + TypeScript, Vite 8, Bun 1.4.
- Tailwind CSS 4 untuk styling; Fuse.js untuk autocomplete jurusan/wilayah.
- SSR di Vercel (`@sveltejs/adapter-vercel`). Dataset besar hanya dibaca di
  server; browser menerima HTML hasil filter dan dua berkas autocomplete kecil.
- PWA: manifest, service worker, ikon 192/512.

### Sumber publik

- **Formasi 2026:** portal SSCASN BKN (`sscasn.bkn.go.id/daftar-formasi`),
  diambil sebagai snapshot event “Seleksi CASN Nasional 2026”.
- **Histori 2021/2024:** PDF pengumuman resmi tiap instansi yang memuat
  formasi, hasil SKD, dan hasil akhir; masing-masing ditandatangani pimpinan
  instansi. Tidak ada satu PDF nasional untuk seluruh instansi. Arsip portal
  SSCASN 2024 masih tersedia di `sscasn-2024.bkn.go.id`.
- **Publikasi:** situs hanya menampilkan agregat Non-PII. PDF mentah dan data
  pribadi pelamar tidak dipublikasikan.
- **Jangan tampilkan** tautan repo, path `produk_lynk_id`, atau nama pipeline
  internal di UI publik.

## 2. Alur data

```
Scraping CASN/clean_data/*.csv + audit_summary.json
        │
        ▼  bun run sync:data
scripts/build-skd-jenis.mjs      → data/skd-2024-per-jenis.json (SKD per jenis)
scripts/sync-snapshot.mjs        → src/lib/casn-snapshot.ts (angka ringkas)
scripts/build-explorer-data.mjs  → src/lib/data/*.json (dataset eksplorer)
                                    static/data/*.json (autocomplete)
scripts/validate-data.mjs        → gagal bila tidak konsisten dengan audit
        │
        ▼  SSR (server load)
src/lib/server/data.ts + detail.ts
        │
        ▼
+page.svelte (HTML + data terfilter)
```

Aturan penting:

- Komponen Svelte **tidak** membaca CSV dan tidak melakukan fetch CSV.
- Semua angka headline memakai `src/lib/casn-snapshot.ts`.
- Dataset eksplorer hanya diimpor oleh modul `*.server.ts`.
- `jurusan_x_formasi_2026.csv` (104 MB) tidak pernah dikirim ke browser.

### Arsip statis

`arsip-statis/build.py` memakai tanggal dan angka dari `audit_summary.json`
serta menyalin Explorer HTML dari Scraping CASN. Landing berbagi palet dan
font sorotan dengan situs melalui `src/lib/identitas.css`. Plus Jakarta Sans
diambil dari seri universitas Pitu Labs. Build arsip berjalan terpisah dari SvelteKit.

## 3. Rancangan halaman `/formasi`

### Berkas

| Berkas | Peran |
|---|---|
| `src/routes/formasi/+page.server.ts` | Parse query, panggil `cariFormasi`, kirim hasil + opsi filter; pilih 20 kartu atau 100 baris tabel |
| `src/routes/formasi/+page.svelte` | Layout hasil, sort, filter, pagination bernomor, reset filter, toggle kartu/tabel, share |
| `src/lib/components/Autocomplete.svelte` | Fuse.js client-side untuk 4.464 jurusan / 514 wilayah |
| `src/lib/components/MultiSelect.svelte` | Instansi/jabatan multi-pilih, maksimal 4; panel lazy, pilihan lokal, debounce 180 ms |
| `src/lib/components/FilterPanel.svelte` | Select provinsi, jenis, jenjang, rumpun |
| `src/lib/components/Seo.svelte` | Title, description, OG/Twitter, dan gambar preview per halaman |
| `src/lib/components/LoadingBar.svelte` | Bar progres tipis saat navigasi SvelteKit |
| `src/lib/components/ShareButton.svelte` | Web Share API + fallback salin tautan; tombol ada di formasi, detail, bandingkan, footer |
| `src/lib/components/FormasiCard.svelte` | Kartu hasil + tombol bandingkan |
| `src/lib/server/data.ts` | Indeks in-memory, filter, sort, Haversine, facet |

### Kontrak URL

Semua state ada di URL agar bisa dibagikan dan tahan refresh. Parameter
`jurusan` opsional; tanpa itu halaman menampilkan semua formasi secara
berpaginasi, sehingga pengguna bisa mulai dari instansi atau jabatan.

| Parameter | Contoh | Arti |
|---|---|---|
| `jurusan` | `d-iii-akuntansi` | Slug jurusan; membatasi ke formasi yang menerima jurusan itu |
| `cari` | `statistisi` | Pencarian teks nama instansi/jabatan; semua kata harus cocok |
| `wilayah` | `35.78` | Kode kota/kabupaten; sumber jarak |
| `lat`, `lon` | `-7.28`, `112.66` | Lokasi perangkat (mengalahkan `wilayah`) |
| `jenjang` | `D-III` | Formasi yang menerima minimal satu jurusan jenjang ini |
| `rumpun` | `Ekonomi, Akuntansi & Manajemen` | Filter rumpun |
| `provinsi` | `JAWA TIMUR` | Provinsi penempatan (termasuk `NASIONAL`) |
| `jenis` | `UMUM` | Jenis formasi |
| `instansi` | `kementerian-keuangan` (boleh diulang) | Slug instansi; maksimal 4 |
| `jabatan` | `Statistisi Ahli Pertama` (boleh diulang) | Nama jabatan; maksimal 4; opsi mengikuti instansi/jurusan |
| `sort` | `peluang\|jarak\|kuota\|skd` | Urutan hasil |
| `tampilan` | `tabel` | Mode tabel 100 baris; tanpa ini kartu 20 per halaman |
| `page` | `2` | Halaman (20 kartu atau 100 baris tabel) |

### Alur server

1. `load` mem-parse query dan memvalidasi nilai.
2. `cariFormasi` mengambil daftar id formasi dari `jurusan-map.json`; bila
   `jurusan` kosong, dipakai seluruh formasi. Ukuran halaman 20 untuk kartu dan
   100 untuk `tampilan=tabel`.
3. Setiap id di-join ke baris `formasi.json`, lalu difilter jenjang/rumpun
   (indeks balik `formasi → jurusan`), provinsi, jenis, dan instansi.
4. Jarak dihitung dengan Haversine bila ada `wilayah`/`lat`/`lon`.
5. Facet provinsi/jenis dihitung dari hasil terfilter untuk ditampilkan.
6. Sort: `estRasio` naik, `jarak` naik, `kuota` turun, atau `skdMin` naik; nilai
   kosong selalu di akhir. Tie-break kuota terbesar lalu nama jabatan.
7. Potong sesuai ukuran halaman, kirim ke halaman. Tidak ada dataset penuh di
   payload.
8. Hasil `cariFormasi()` dan `getOpsiCascading()` di-cache maksimal 64 entri di
   memori proses. Kunci mengabaikan `page`/`sort` untuk opsi, dan
   `wilayah`/`lat`/`lon` karena opsi tidak bergantung lokasi.

### Alur client

- `Autocomplete` memuat `/data/jurusan-index.json` (356 KB) atau
  `/data/wilayah.json` (40 KB) saat input pertama kali difokuskan, lalu
  membangun indeks Fuse. Tidak ada data formasi yang diunduh.
- Dropdown autocomplete harus bisa keluar dari section hero. Dekorasi hero
  memakai wrapper overflow sendiri; jangan memasang `overflow-hidden` pada
  section pembungkus form.
- Memilih opsi memanggil `goto()` dengan query baru dan `{ reset: false }` agar
  posisi scroll tidak melompat; SvelteKit mengambil HTML hasil filter dari server.
- `MultiSelect` menyimpan pilihan lokal supaya checkbox langsung berubah, lalu
  mengirim satu navigasi setelah 180 ms. Panel baru dirender saat dibuka, jadi
  tidak ada ratusan checkbox di DOM saat tertutup. Klik luar/Escape/Selesai
  mem-flush pilihan dan menutup panel.
- Whitelist jurusan (`batasJurusan`) hanya dikirim bila ada filter yang
  mempersempit jurusan; tanpa filter, Autocomplete memakai daftar penuh dari
  `/data/jurusan-index.json`.
- Filter Instansi/Jabatan/Jurusan saling mengunci: opsi instansi dihitung tanpa
  filter instansi, opsi jabatan tanpa filter jabatan, dan whitelist jurusan tanpa
  filter jurusan. `getOpsiCascading()` di server menghitungnya dari dataset.
- Filter memakai `<select>` dan langsung menavigasi; pagination memakai tombol
  prev/next, nomor halaman, dan input “Ke” yang menulis `page` ke URL. Mode
  tabel menampilkan 100 baris dengan kolom formasi, jenis, kuota, estimasi
  rasio, SKD, gaji, dan zona; kolom pertama sticky saat digeser di layar kecil
  dan berisi tombol Bandingkan.
- Pencarian `cari` memakai debounce 350 ms dan berlaku untuk tampilan kartu
  maupun tabel. Semua kata kueri harus ada di nama instansi atau jabatan.
- Sort membandingkan nilai secara langsung, bukan selisih `Infinity`; nilai
  kosong selalu di akhir. Ini juga berlaku untuk SKD dan jarak.
- Pilihan bandingkan disimpan di `localStorage` (maksimal 4), lalu dikirim ke
  `/bandingkan?ids=...`.

### Format angka

- `rasio()` membulatkan rasio ke bilangan bulat minimal 1 : 1; rasio mentah
  tetap dipakai untuk sorting dan perhitungan zona.
- `estimasi()` dan `rentangEstimasi()` membulatkan jumlah orang ke puluhan/
  ratusan/ribuan sesuai besaran.
- `persen()` membulatkan persentase ≥1% ke bilangan bulat; nilai <1% tetap
  satu desimal agar tidak hilang.
- Pembulatan hanya di presentasi; JSON/dataset tidak diubah.

### Loading

- `LoadingBar` membaca `navigating` dari `$app/state` dan menampilkan bar tipis
  di atas viewport. Halaman `/formasi` juga menampilkan status “Memuat…” di
  dekat jumlah hasil.
- Bar tidak menutup konten dan tidak perlu state global tambahan.

### Animasi

- Action **GSAP** di `src/lib/motion.ts` menangani sapuan radar, pertumbuhan
  batang grafik, kemunculan hasil, dan respons tombol. `IntersectionObserver`
  memulai sapuan dan grafik satu kali saat elemen masuk viewport.
- Panel filter tetap `panel-pop`; bottom bar perbandingan tetap `bar-slide-up`;
  kartu memakai `lift` CSS hanya pada perangkat ber-hover.
- Animasi perpindahan halaman berlangsung 240 ms saat pathname berubah.
- `prefers-reduced-motion` menonaktifkan animasi GSAP dan mempersingkat
  transisi CSS. Konten dirender lengkap oleh SSR.

### Unduh adu formasi

Label **Lulusan lokal ≤35 thn** berarti lulusan PDDikti TA 2024 berusia maksimal
35 tahun di provinsi penempatan, dari prodi yang diterima formasi—bukan jumlah
pelamar. Keterangan ini tampil di bawah tabel perbandingan.

- `/bandingkan` menyediakan menu **Unduh**:
  - **PDF** — `jspdf` + `jspdf-autotable`, A4 landscape, tabel vektor dan
    kredit “Radar CASN by Pitu Labs”.
  - **Tabel CSV** — satu baris per formasi, semua metrik dari `baris`.
- Karakter `≈`, `≤`, `–`, `—`, `…` disanitasi sebelum masuk PDF agar tidak
  menjadi glyph rusak.
- Menu ditutup saat klik di luar; status unduhan diumumkan lewat `role="status"`.

### Share & preview

- `ShareButton` memakai `navigator.share` bila tersedia; kalau tidak, menyalin
  URL ke clipboard. Label berubah menjadi “Tersalin” dan status diumumkan lewat
  `aria-live`.
- Tombol share ada di `/formasi` (membawa query filter), detail formasi,
  halaman bandingkan, dan footer (situs).
- `Seo.svelte` mengisi title, description, `og:*`, dan `twitter:*` per halaman.
  Gambar `static/og-radar-casn.png` berukuran 1200×630; angkanya mengikuti
  snapshot saat dibuat, jadi perbarui bila angka utama berubah.
- `site.url` di `src/lib/site.ts` dipakai untuk URL absolut preview; ganti bila
  domain produksi berubah.

### Visualisasi beranda

Bagian “CPNS 2026 dalam angka” di `/` memakai SVG/CSS tanpa library chart:

- kartu angka: instansi, formasi, kursi, jurusan;
- bar kuota 6 instansi teratas, dihitung dari `INSTANSI` dan total kursi;
- donut komposisi formasi per jenis dari `hitungJenis()`;
- bar cakupan kursi resmi dari snapshot (92,8%);
- strip zona peluang dari `hitungZona()`.

Semua agregat dihitung di server. Tautan bar mengarah ke `/formasi?instansi=...`;
tautan sumber mengarah ke `/tentang-data#sumber`. Animasi bar dinonaktifkan
otomatis oleh aturan `prefers-reduced-motion`.

### Jarak (hanya untuk sorting)

`haversine(lat1, lon1, lat2, lon2)` di `src/lib/server/data.ts`, radius 6.371 km,
dibulatkan satu desimal. Titik tujuan berurutan:

1. centroid kota/kabupaten yang terdeteksi pada `lokasi_penempatan`;
2. centroid provinsi penempatan;
3. koordinat kantor pusat instansi.

Label UI selalu `≈` karena titik bisa berupa centroid. Jika sumber bukan
kota/kabupaten, kartu menambahkan “(perkiraan)”.

## 4. Skema koordinat dan join

Aplikasi statis tidak memakai database runtime. Skema berikut adalah model
logis yang diterapkan sebagai JSON hasil build.

```sql
CREATE TABLE instansi (
  slug            TEXT PRIMARY KEY,
  nama            TEXT NOT NULL UNIQUE,
  kuota_2026      INTEGER,
  formasi_2026    INTEGER
);

CREATE TABLE instansi_koordinat (
  instansi_slug   TEXT PRIMARY KEY REFERENCES instansi(slug),
  latitude        REAL NOT NULL,
  longitude       REAL NOT NULL,
  akurasi         TEXT NOT NULL,   -- 'kantor pusat' | 'perkiraan'
  sumber          TEXT NOT NULL,   -- 'OSM way 123', 'Nominatim', ...
  diperiksa_pada  TEXT NOT NULL
);

CREATE TABLE wilayah (
  kode            TEXT PRIMARY KEY, -- '35.78'
  nama            TEXT NOT NULL,    -- 'Surabaya'
  provinsi        TEXT NOT NULL,
  latitude        REAL NOT NULL,
  longitude       REAL NOT NULL
);

CREATE TABLE formasi (
  id              INTEGER PRIMARY KEY,
  instansi_slug   TEXT REFERENCES instansi(slug),
  jabatan         TEXT NOT NULL,
  provinsi        TEXT NOT NULL,
  kuota           INTEGER NOT NULL
);

CREATE TABLE formasi_geo (
  formasi_id      INTEGER PRIMARY KEY REFERENCES formasi(id),
  wilayah_kode    TEXT REFERENCES wilayah(kode),
  latitude        REAL NOT NULL,
  longitude       REAL NOT NULL,
  sumber          TEXT NOT NULL CHECK (sumber IN ('kota','provinsi','instansi')),
  akurasi         TEXT NOT NULL CHECK (akurasi IN ('kantor','ibukota','instansi','centroid')),
  label           TEXT NOT NULL,
  perkiraan       INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE jurusan (
  slug            TEXT PRIMARY KEY,
  nama            TEXT NOT NULL UNIQUE,
  jenjang         TEXT NOT NULL,
  rumpun          TEXT NOT NULL
);

CREATE TABLE formasi_jurusan (
  formasi_id      INTEGER REFERENCES formasi(id),
  jurusan_slug    TEXT REFERENCES jurusan(slug),
  PRIMARY KEY (formasi_id, jurusan_slug)
);
```

Join yang dipakai:

```sql
-- formasi + jurusan
SELECT f.* FROM formasi f
JOIN formasi_jurusan fj ON fj.formasi_id = f.id
WHERE fj.jurusan_slug = :slug;

-- titik jarak
SELECT fg.latitude, fg.longitude, fg.sumber, fg.label
FROM formasi_geo fg WHERE fg.formasi_id = :id;
```

Padanan JSON:

| Tabel | Berkas |
|---|---|
| `instansi` + `instansi_koordinat` | `src/lib/data/instansi.json`, `data/instansi-koordinat.json` |
| `wilayah` | `src/lib/data/wilayah.json` |
| `formasi` + `formasi_geo` | `src/lib/data/formasi.json` (kolom `lat`, `lon`, `geoSumber`, `geoNama`, `geoAkurasi`) |
| `formasi_jurusan` | `src/lib/data/jurusan-map.json` |
| `jurusan` | `src/lib/data/jurusan-index.json` |

`scripts/build-explorer-data.mjs` melakukan join ini sekali saat build data,
sehingga request tidak perlu join lagi.

## 5. Pengambilan koordinat

Sumber yang dipakai:

- **OpenStreetMap/Overpass** untuk kantor gubernur, bupati, dan walikota.
- **Nominatim** untuk verifikasi kantor pusat instansi dan beberapa kantor
  daerah (satu request per titik, User-Agent jelas, jeda ≥1 detik).
- **Dataset kota/kabupaten**: `data/wilayah-kota.csv` (514 wilayah) dan
  `data/provinsi.json` (38 provinsi).
- **Ibu kota**: emsifa/api-wilayah-indonesia v2 (BPS) sebagai fallback bila
  kantor pemerintahan belum terpetakan.

Prosedur pembaruan:

1. Jalankan query Overpass, simpan hasil mentah di luar repo.
2. Cocokkan nama instansi; prioritaskan hasil di Jakarta untuk kantor pusat.
3. Verifikasi manual untuk instansi yang OSM-nya ambigu (contoh: Kementerian
   Kehutanan → Gedung Manggala Wanabakti; BSSN → Jl. Sawangan, Depok).
4. Tulis hasil final ke `data/instansi-koordinat.json` dengan `sumber` dan
   `akurasi`.
5. Jalankan `bun run sync:data` untuk mem-join ulang ke formasi.

Urutan titik lokasi:

| Prioritas | Titik | `geoAkurasi` | Label UI |
|---|---|---|---|
| 1 | Kantor bupati/walikota | `kantor` | `(titik: Kantor Bupati …)` |
| 2 | Ibu kota kabupaten/kota | `ibukota` | `(perkiraan: Ibu kota …)` |
| 3 | Kantor gubernur | `kantor` | `(titik: Kantor Gubernur …)` |
| 4 | Ibu kota provinsi | `ibukota` | `(perkiraan: Ibu kota …)` |
| 5 | Kantor pusat instansi | `instansi` | `(perkiraan: Kantor pusat …)` |

Cakupan saat ini: 32/38 kantor gubernur dan 312/514 kantor bupati/walikota
terpetakan langsung. Sisanya memakai ibu kota, bukan centroid kabupaten.
Titik ini hanya dipakai untuk **sort jarak**; angka jarak tidak ditampilkan di
kartu/detail karena koordinat fasilitas spesifik (puskesmas, balai) belum lengkap.

Catatan: koordinat OSM bisa tidak lengkap untuk instansi daerah. Jangan
menghapus label “perkiraan” hanya karena hasilnya terlihat masuk akal.

## 6. Checklist validasi data

Otomatis (`bun run validate:data`):

- [ ] Jumlah formasi = `audit_summary.counts.formasi_2026_live`.
- [ ] Jumlah jurusan = `counts.jurusan_unik_2026`.
- [ ] Jumlah pemetaan = `counts.jurusan_x_formasi_2026`.
- [ ] Jumlah instansi = `counts.instansi_2026_live`.
- [ ] Tidak ada id formasi duplikat; semua pemetaan menunjuk id valid.
- [ ] Kuota per instansi sama dengan `ringkasan_instansi_2026.csv`.
- [ ] Setiap rentang SKD memenuhi `skdMax >= skdMin`.
- [ ] Total sumber geolokasi = jumlah formasi.
- [ ] Tidak ada kolom PII (`nik`, `email`, `no_hp`, dst.).
- [ ] `meta.json` konsisten dengan hasil hitung ulang.

Manual sebelum publikasi:

- [ ] `bun run check` 0 error, `bun run build` sukses.
- [ ] Angka banner = `audit_summary.json` dan `src/lib/casn-snapshot.ts`.
- [ ] Cakupan 23/24 instansi dan 92,8% kuota ditampilkan di `/instansi`.
- [ ] Tiga formasi diuji: satu match kota, satu provinsi, satu `NASIONAL`.
- [ ] Sort jarak berubah saat lokasi diganti; angka km tidak tampil di UI.
- [ ] Cek `/formasi`, `/formasi/[id]`, `/bandingkan`, `/instansi` di Safari iOS
      dan Chrome Android.
- [ ] Lighthouse mobile: performance/accessibility/best-practices/SEO ≥ 90.
- [ ] Service worker tidak menyajikan HTML lama setelah deploy.

## 7. Logo dan sosial media

1. Header, halaman offline, dan landing arsip memakai lencana 7 node arang dari
   `static/pitulabs-icon.png`. Footer dan halaman Tentang memakai wordmark
   horizontal arang dari `static/pitulabs-logo.png`. Aset bersumber dari
   `../Pitulabs/Logo`.
2. Jalankan `bun run build:icons` untuk menghasilkan favicon, 192/512,
   maskable, dan apple-touch-icon dari ikon Pitu Labs.
3. Isi URL di `src/lib/site.ts` (Instagram `@pitulabs` sudah terisi):

```ts
socials: {
  instagram: 'https://instagram.com/...',
  youtube: 'https://youtube.com/@...'
}
```

4. Ikon otomatis muncul di header, footer, menu mobile, dan `/tentang`.
   Selama URL kosong, tautan disembunyikan agar tidak ada tautan mati.

## 8. Catatan performa

- Dataset server ±27 MB (formasi + detail + pemetaan) tidak masuk bundle client.
- Skor SKD memakai rentang lulus akhir 2024 per **jabatan + jenis formasi**
  dari `data/skd-2024-per-jenis.json`; hybrid memakai
  `data/skd-2024-per-instansi.json` bila instansi punya minimal 20 lulusan
  akhir. Keduanya dibangun dari `Detail_Final.csv` (123.274 lulus akhir).
  Tidak boleh dicampur antar jenis.
- JS client terbesar ±54 KB (Fuse.js + runtime SvelteKit), CSS ±39 KB.
- Font Plus Jakarta Sans di-self-host (satu berkas woff2 ±27 KB).
- Autocomplete dimuat saat fokus, bukan saat first paint.
- Uji Lighthouse mobile lokal pada 11 Desember 2026 menghasilkan skor 100
  untuk performa, aksesibilitas, praktik terbaik, dan SEO di beranda, formasi,
  detail formasi, instansi, dan bandingkan.

## 9. Palet krim, beige, dan merah

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-paper` | `#FFFAF0` | Latar situs dan landing arsip |
| `--color-surface` | `#FFFAF0` | Bidang baca dan kontrol |
| `--color-cream` | `#FFF4E2` | Bidang radar, filter, dan footer |
| `--color-surface-2` | `#FBF0DB` | Bidang pendamping |
| `--color-field` | `#F3DFC0` | Panel hangat dan sorotan perbandingan |
| `--color-beige` | `#E2C29A` | Bidang aksen dan sorotan data |
| `--color-ink` | `#232527` | Judul, angka, dan teks utama |
| `--color-muted` | `#564638` | Teks pendamping |
| `--color-brand-strong` | `#E8101E` | Tombol utama dengan teks putih dan sorotan pada pencarian serta grafik |
| `--color-brand-deep` | `#A4131C` | Tautan dan hover tombol |

Token dasar di `src/lib/identitas.css` dipakai situs dan landing arsip. Status
memakai warna dan label teks. Ikon PWA memakai latar krim. `theme-color` dan
`background_color` PWA memakai gading.
Ikon fungsi berbagi komponen `src/lib/components/Icon.svelte`. Judul beranda
pasangkan Noto Sans 900 dengan satu baris Playfair Display Italic berwarna
arang. Radar dan bidang diagonal berada di lapisan dekoratif terpisah dari
formulir, sehingga daftar saran tetap bisa keluar dari panel. Sistem visual
dan alasan pemilihan warna ada di `design.md`.

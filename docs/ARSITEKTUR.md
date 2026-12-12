# Arsitektur Radar CASN

Dokumen ini menjelaskan rancangan teknis antarmuka publik: alur data termasuk
estimasi Bayesian, komponen halaman `/formasi`, skema koordinat, prosedur
pembaruan koordinat, checklist validasi, dan integrasi logo/sosial media.

## 1. Ringkasan

Gaya bahasa UI: semi-formal ala Zenius—santai, pakai analogi, tetap akurat.
Angka dan disclaimer tidak dibuat bercanda.

- SvelteKit 3 + Svelte 5 (runes) + TypeScript, Vite 8, Bun 1.4.
- Tailwind CSS 4 untuk styling; Fuse.js untuk autocomplete jurusan/wilayah.
- GSAP untuk animasi; semua action menghormati `prefers-reduced-motion` dan
  konten tetap tampil tanpa JavaScript.
- Estimasi persaingan: prior model historis + update Bayesian dari rekap
  pelamar BKN; zona dihitung per formasi.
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
- **Rekap pelamar 2026:** rilis BKN per instansi yang dihimpun di
  `data/pelamar-bkn-2026.json`; dipakai untuk estimasi Bayesian, bukan angka
  resmi pelamar per formasi.
- **Publikasi:** situs hanya menampilkan agregat Non-PII. PDF mentah dan data
  pribadi pelamar tidak dipublikasikan.
- **Jangan tampilkan** tautan repo, path `produk_lynk_id`, atau nama pipeline
  internal di UI publik.

## 2. Alur data

```
Scraping CASN/clean_data/*.csv + audit_summary.json
        │
        ▼  bun run sync:data
scripts/sync-snapshot.mjs        → src/lib/casn-snapshot.ts (angka ringkas)
scripts/build-explorer-data.mjs  → src/lib/data/*.json (dataset eksplorer)
                                    static/data/*.json (autocomplete)
scripts/build-estimasi-bayes.mjs → update est*/zona dari data/pelamar-bkn-2026.json
scripts/apply-blend-2026.mjs     → koreksi formasi 10% + guardrail + total instansi tetap
scripts/validate-data.mjs        → gagal bila tidak konsisten dengan audit
        │
        ▼  SSR (server load)
src/lib/server/data.ts + detail.ts
        │
        ▼
+page.svelte (HTML + data terfilter)
```

`bun run build:skd` adalah perintah terpisah untuk agregat SKD; perintah itu
bukan bagian dari `sync:data`.

Aturan penting:

- Komponen Svelte **tidak** membaca CSV dan tidak melakukan fetch CSV.
- Semua angka headline memakai `src/lib/casn-snapshot.ts`.
- Dataset eksplorer hanya diimpor oleh modul `*.server.ts`.
- `jurusan_x_formasi_2026.csv` (±113 MB) tidak pernah dikirim ke browser.

### Estimasi Bayesian

- **Prior:** estimasi model historis `01` (skala peserta SKD), dikonversi ke
  skala pelamar BKN dengan rasio `r = 0,65` dan sd log 0,15.
- **Kurva nasional:** `log(pelamar) = log N + k·log(tau)`; `k` diperbarui dari
  rilis BKN dengan prior pola 2024.
- **Posterior per instansi:** update konjugat normal memakai rekap terakhir;
  formasi mewarisi koreksi instansi, interval yang ditampilkan 80%. Instansi
  yang absen di rilis awal memakai jam buka efektif sendiri (tengah antara rilis
  tanpa dirinya dan rilis pertamanya) plus ragam ekstra; instansi dengan satu
  rilis dibatasi minimal 0,5× prior dan ditandai `rekapTipis`.
- **Sumber rekap:** `data/pelamar-bkn-2026.json` (rilis 1, 4, dan 8 Des 2026;
  terakhir 886.583 pelamar dan 359.451 submit).
- **Output:** `meta.bayes`, `estLow/estBase/estHigh`, `estRasio`, dan `zona` di
  `formasi.json`; `pelamarKini`, `riwayatPelamar`, `estDiperbarui`, dan
  `bobotData` di `instansi.json`. Prior asli disimpan di `prior*`/`zonaSinyal`.
- **Ambang zona:** longgar <10, sedang 10–40, ketat ≥40 pelamar per kursi.
  Formasi tanpa prior (mis. guru Sekolah Nasional Terintegrasi tanpa kualifikasi
  jurusan) berzona `belum` ("Belum ada estimasi"), bukan `sedang`.
- **Blend:** `apply-blend-2026.mjs` menerapkan peta blend; baris yang
  `estBase`-nya berubah sejak peta dibuat memakai faktor relatif blend/prior.
  Zona final dihitung ulang dari `estRasio` final; `validate-data.mjs` gagal bila
  ada zona yang tidak sesuai rasio atau `meta.blend.zona` berbeda dari data.
- **Backtest** 22 instansi: MdAPE 5,9% vs prior 50,7%; cakupan interval 80%
  cenderung lebar untuk horizon pendek. Angka per formasi tetap alokasi model,
  bukan rilis BKN per formasi.
- Skrip idempoten. Untuk rilis baru, tambah objek di `data/pelamar-bkn-2026.json`,
  lalu jalankan `bun run sync:data`.
- Setelah Bayesian, `apply-blend-2026.mjs` menerapkan koreksi GAM 10% untuk
  formasi non-special. Formasi 1 kursi/jalur khusus/prodi eksklusif/OLS tetap
  memakai prior; total per instansi dipertahankan. Peta blend harus cocok
  dengan `estBase`, jika tidak proses gagal dan minta regenerasi `14`.

### Arsip statis

`arsip-statis/build.py` memakai tanggal dan angka dari `audit_summary.json`
serta menyalin Explorer HTML dari Scraping CASN. Landing memakai alias
`--pitu-*` yang dipetakan dari token Pagi Cerah di `src/lib/identitas.css`;
Plus Jakarta Sans diambil dari seri universitas Pitu Labs. Build arsip berjalan
terpisah dari SvelteKit.

## 3. Rancangan halaman `/formasi`

### Berkas

| Berkas | Peran |
|---|---|
| `src/routes/formasi/+page.server.ts` | Parse query, panggil `cariFormasi`, kirim hasil + opsi filter; 20 kartu per halaman |
| `src/routes/formasi/+page.svelte` | Layout hasil, sort, filter (jurusan, lokasi, instansi, jabatan, provinsi, jenis), pagination bernomor, reset filter, share |
| `src/lib/components/Autocomplete.svelte` | Fuse.js client-side untuk 4.464 jurusan / 514 wilayah |
| `src/lib/components/MultiSelect.svelte` | Instansi/jabatan multi-pilih, maksimal 4; panel lazy, pilihan lokal, debounce 180 ms |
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
| `cari` | `statistisi`, `rsud kerinci` | Pencarian teks instansi, jabatan, lokasi, titik geolokasi, dan provinsi; semua kata harus cocok. Singkatan `rsud`/`rsup`/`rs`/`kab.` ikut dikenali |
| `wilayah` | `35.78` | Kode kota/kabupaten; sumber jarak |
| `lat`, `lon` | `-7.28`, `112.66` | Lokasi perangkat (mengalahkan `wilayah`) |
| `provinsi` | `JAWA TIMUR` | Provinsi penempatan efektif (ikut kab/kota hasil geolokasi; `NASIONAL` hanya bila lokasi tidak terbaca) |
| `jenis` | `UMUM` | Jenis formasi. Tanpa `jenis`, `sort=lolos` menaruh jalur non-UMUM di belakang |
| `instansi` | `kementerian-keuangan` (boleh diulang) | Slug instansi; maksimal 4 |
| `jabatan` | `Statistisi Ahli Pertama` (boleh diulang) | Nama jabatan; maksimal 4; opsi mengikuti instansi/jurusan |
| `sort` | `lolos\|jarak\|kuota` | Urutan hasil. `lolos` (default bila ada jurusan) = estimasi pesaing lolos ambang per kursi |
| `page` | `2` | Halaman (20 kartu) |

Param lama `jenjang`, `rumpun`, `usia`, `str`, `tampilan`, serta `sort=peluang|skd`
dihapus demi UI minimalis dan diabaikan tanpa error.

### Alur server

1. `load` mem-parse query dan memvalidasi nilai.
2. `cariFormasi` mengambil daftar id formasi dari `jurusan-map.json`; bila
   `jurusan` kosong, dipakai seluruh formasi. Ukuran halaman 20.
3. Setiap id di-join ke baris `formasi.json`, lalu difilter provinsi, jenis,
   instansi, jabatan, dan `cari`
   (logika yang sama dipakai `getOpsiCascading()`).
4. Jarak dihitung dengan Haversine bila ada `wilayah`/`lat`/`lon`.
5. Facet provinsi/jenis dihitung dari hasil terfilter untuk ditampilkan.
6. Sort: `pesaingLolos` naik, `jarak` naik, atau `kuota` turun; nilai kosong
   selalu di akhir. Tie-break kuota terbesar lalu nama jabatan. Untuk `lolos`
   tanpa `jenis`, formasi UMUM selalu di depan jalur khusus
   (disabilitas/Papua/cum laude).
7. Potong sesuai ukuran halaman, kirim ke halaman. Tidak ada dataset penuh di
   payload.
8. Hasil `cariFormasi()` dan `getOpsiCascading()` di-cache maksimal 64 entri di
   memori proses. Kunci mengabaikan `page`/`sort` untuk opsi, dan
   `wilayah`/`lat`/`lon` karena opsi tidak bergantung lokasi.

### Alur client

- `Autocomplete` memuat `/data/jurusan-index.json` (±515 KB) atau
  `/data/wilayah.json` (±68 KB) saat input pertama kali difokuskan, lalu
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
  prev/next dan nomor halaman yang menulis `page` ke URL.
- Pencarian `cari` memakai debounce 350 ms dan berlaku untuk daftar kartu.
  Semua kata kueri harus ada di nama instansi atau jabatan.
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

Baris perbandingan: instansi, lokasi, kuota, proyeksi rasio, pesaing lolos
ambang/kursi, SKD lulus akhir 2024 (dengan catatan “acuan kasar” bila perlu),
gaji, usia, dan jenis.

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

Beranda menampilkan “CPNS 2026 dalam angka” dan “Radar pelamar” memakai SVG/CSS
tanpa library chart:

- kartu angka: instansi, formasi, kursi, jurusan;
- bar kuota 6 instansi teratas, dihitung dari `INSTANSI` dan total kursi;
- donut komposisi formasi per jenis dari `hitungJenis()`;
- bar cakupan kursi resmi dari snapshot (92,8%);
- strip zona peluang dari `hitungZona()` (hasil proyeksi Bayesian);
- panel “Radar pelamar”: rekap BKN terakhir, proyeksi total + interval 80%,
  prior, serta instansi teramai/tersepi.

Semua agregat dihitung di server. Tautan bar mengarah ke `/formasi?instansi=...`;
tautan sumber mengarah ke `/tentang-data#sumber`. Animasi bar dinonaktifkan
otomatis oleh aturan `prefers-reduced-motion`.

### Jarak (hanya untuk sorting)

`haversine(lat1, lon1, lat2, lon2)` di `src/lib/server/data.ts`, radius 6.371 km,
dibulatkan satu desimal. Titik tujuan berurutan:

1. kantor bupati/walikota;
2. ibu kota kabupaten/kota;
3. kantor gubernur;
4. ibu kota provinsi;
5. kantor pusat instansi.

Jarak tidak ditampilkan sebagai angka di kartu atau halaman detail. Jika titik
jatuh ke kantor pusat instansi (`geoSumber = 'instansi'`), kartu hanya
menambahkan label “titik perkiraan”. Angka km dipakai untuk urutan `sort=jarak`.

### Pencocokan lokasi dan provinsi efektif

`matchCity()` di `scripts/build-explorer-data.mjs`:

1. Lokasi dipecah per `|`; segmen paling kanan (paling spesifik) dicek lebih
   dulu, sehingga “RSUP … Manado | RSUD Undata, Kota Palu” jatuh ke Palu.
   Segmen yang hanya menyebut provinsi (mis. “RSUD Provinsi Papua Barat”)
   menghentikan pencarian kota di segmen induk.
2. Kandidat yang tertutup kandidat lebih panjang dibuang (“Bone” di dalam
   “Bone Bolango”). Awalan `KAB.`/`KOTA` memilih tipe yang sesuai.
3. Kandidat **lemah** (satu kata, tanpa awalan KAB./KOTA/Kampus/PSDKU/kurung)
   yang provinsinya bertentangan dengan provinsi sumber ditolak (“Batang” di
   “Taman Nasional Batang Gadis”, Sumut). Provinsi pemekaran dianggap serasi
   dengan induknya (Papua Barat ↔ Papua Barat Daya, Papua ↔ Papua Tengah/
   Selatan/Pegunungan).
4. `normalLokasi()` membersihkan frasa non-wilayah (`KARO OPS POLDA` = Kepala
   Biro) dan ejaan berbeda (`PADANG SIDEMPUAN`).

`provinsi` di `formasi.json` adalah **provinsi efektif**: provinsi kab/kota hasil
geolokasi, lalu provinsi yang terbaca dari lokasi, lalu provinsi sumber.
`NASIONAL` hanya tersisa bila lokasi tidak terbaca (titik kantor pusat). Provinsi
sumber yang berbeda disimpan di `formasi-detail.json` (`provinsiSumber`) dan
ditampilkan sebagai catatan di halaman detail.

Kode kab/kota seperti `35.20` sempat terbaca `35.2` di `wilayah-kota.csv` dan
`kantor-pemerintah.json`, sehingga sebagian titik kantor menunjuk kabupaten
lain. Untuk kode berformat rusak, titik kantor yang tidak memuat nama kab/kota
dan berjarak > 15 km dari koordinat referensi diabaikan (dicetak saat build).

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

`formasi.json` juga menyimpan kolom `fill24`/`rasio24` (kursi terisi dan
peserta per kursi jabatan nasional 2024, untuk tanda “Tantangan utama: ambang
SKD”), `priorLow`, `priorBase`, `priorHigh`, dan `zonaSinyal`; `instansi.json`
menyimpan `pelamarKini`, `submitKini`, `riwayatPelamar`, `tren`, `estDiperbarui`,
`bobotData`, `nRilis`, `rekapTipis`, `bukaTelat`, `bukaEfektif`, dan
`dibatasiLantai` dari langkah Bayesian. `formasi-detail.json` menyimpan
`provinsiSumber` bila provinsi sumber berbeda dari provinsi efektif. Jangan mengedit kolom-kolom itu secara manual.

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

| Prioritas | Titik | `geoAkurasi` | Tampilan |
|---|---|---|---|
| 1 | Kantor bupati/walikota | `kantor` | Titik presisi; nama kantor ada di `geoNama` |
| 2 | Ibu kota kabupaten/kota | `ibukota` | Titik pusat ibu kota; tanpa angka km |
| 3 | Kantor gubernur | `kantor` | Titik presisi; tanpa angka km |
| 4 | Ibu kota provinsi | `ibukota` | Titik pusat ibu kota; tanpa angka km |
| 5 | Kantor pusat instansi | `instansi` | Kartu menampilkan “titik perkiraan”; detail menyebut `geoNama` |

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
- [ ] `meta.bayes` terisi; rilis terakhir dan proyeksi total tidak kosong.
- [ ] `prior*`/`zonaSinyal` ada dan `zona` konsisten dengan `AMBANG_ZONA`
      (longgar <10, ketat ≥40).
- [ ] `data/pelamar-bkn-2026.json` memuat rilis terbaru beserta sumbernya.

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

- Dataset server ±36 MB (formasi ±12 MB, detail ±22 MB, pemetaan ±1,2 MB)
  tidak masuk bundle client.
- Skor SKD memakai rentang lulus akhir 2024 per **jabatan + jenis formasi**
  dari `data/skd-2024-per-jenis.json`; hybrid memakai
  `data/skd-2024-per-instansi.json` bila instansi punya minimal 20 lulusan
  akhir. Keduanya dibangun dari `Detail_Final.csv` (123.274 lulus akhir).
  Tidak boleh dicampur antar jenis.
- JS client memuat runtime SvelteKit, Fuse.js, dan GSAP; CSS dan font
  di-self-host.
- Font Plus Jakarta Sans di-self-host (satu berkas woff2 ±27 KB).
- Autocomplete dimuat saat fokus, bukan saat first paint.
- Uji Lighthouse mobile lokal pada 11 Desember 2026 menghasilkan skor 100
  untuk performa, aksesibilitas, praktik terbaik, dan SEO di beranda, formasi,
  detail formasi, instansi, dan bandingkan.

## 9. Palet “Pagi Cerah”

Situs memakai palet Pagi Cerah. Token sumber ada di `src/lib/identitas.css`
(`--cerah-*`) dan dipetakan ke Tailwind lewat `@theme` di `src/app.css`.
Landing arsip memakai alias `--pitu-*`.

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-paper` | `#FFFCF5` | Latar utama |
| `--color-surface` | `#FFFFFF` | Kartu, formulir, panel |
| `--color-cream` | `#FFF6E0` | Bidang hero dan angka di kartu |
| `--color-surface-2` | `#EEF4FF` | Panel filter, footer, kotak catatan |
| `--color-ink` | `#1C2433` | Judul dan teks utama |
| `--color-muted` | `#4F596B` | Teks pendamping |
| `--color-brand-strong` | `#1F5BE0` | Aksi utama dengan teks putih |
| `--color-brand-deep` | `#1743B3` | Hover, tautan, dan garis fokus |
| `--color-sun` | `#FFC83D` | Stabilo, sorotan, angka kursi |
| `--color-mint` | `#14A670` | Peluang tinggi, berhasil, jawaban benar |
| `--color-coral` | `#F2674F` | Waspada dan jawaban salah (bukan merah alarm) |
| `--color-lilac` | `#8B6CF0` | Kategori data pendamping |

Aturan:

- Satu aksi utama per bagian, biru dengan teks putih.
- Kuning untuk menyorot, bukan untuk teks; teks di atas kuning memakai `ink`
  atau `sun-ink`.
- Status selalu punya label teks + ikon (`ZoneBadge`); warna hanya penguat.
- Token try out: `benar` (mint), `salah` (coral), dan `ragu` (`sun-strong`).
- Judul memakai Noto Sans 900 dengan stabilo kuning (`.stabilo`), bukan italic;
  isi memakai Plus Jakarta Sans. Playfair Display hanya dipertahankan sebagai
  alias untuk landing arsip.
- Ikon fungsi memakai `Icon.svelte`; sistem visual lengkap ada di `design.md`.

## Tambahan ronde 2 (11 Des 2026)

- `provinsi` di URL dinormalkan ke huruf besar di server; filter provinsi memakai
  provinsi efektif (lihat atas) dan UI memberi catatan.
- `jurusan` lama (ejaan yang digabung) di-redirect 301 lewat `jurusan-alias.json`.
- `/sitemap.xml` (server route) + `robots.txt`.
- `skdTingkat` bisa `kasar-instansi`/`kasar-nasional` (selalu berlabel “acuan kasar”).
- `tingkatLolos`, `tingkatLolosSumber`, `pesaingLolos` dihitung di `#lib/server/data.ts`
  saat modul dimuat dari `src/lib/data/tingkat-skd.json` (proporsi lolos ambang SKD 2024 per
  jabatan → instansi → jalur, min. 20 peserta); `jurusanRingkas` + `jurusanTotal` ditambahkan per item halaman hasil; daftar lengkap lewat `GET /formasi/[id]/jurusan`.

## Tambahan ronde 3 (12 Des 2026)

- **Persaingan `/instansi` (`PersainganInstansi.svelte`):** memilih `?instansi=<slug>` menampilkan
  profil persaingan 2026 (kursi, pelamar BKN, estimasi rasio & kisaran) serta riwayat SKD 2024 dan
  2021 (peserta SKD, peserta per kursi, lolos ambang, median skor hadir). Parameter opsional `cari`
  dan `formasi=<id>` memfilter formasi di instansi tersebut dan menampilkan riwayat SKD gabungan
  jabatannya dari `src/lib/data/histori-jabatan.json` (termasuk pemetaan induk pemekaran kementerian
  dan normalisasi awalan jenjang 2021 seperti `ASISTEN AHLI - DOSEN`). Canonical `/instansi?instansi=<slug>`
  disertakan di `/sitemap.xml`.
- **Peringkat `/fakta#peringkat` (`PeringkatFakta.svelte`):** menampilkan 5 besar instansi dengan
  pelamar tercatat tertinggi & 5 besar formasi dengan estimasi pelamar tertinggi pada 2026, serta
  tab arsip 2024/2021 untuk 5 besar peserta SKD terbanyak dan median SKD tertinggi (instansi &
  formasi, minimal 20 skor hadir valid, dari `scripts/build-histori-skd.py` → `histori-skd.json`).
- **ID publik stabil:** `data/registri-id-2026.json` menjaga pemetaan UUID formasi SSCASN ke ID
  integer publik lewat `src/lib/data/id-publik.json`; `data/tautan-sebelum-7-des.json` memberi
  tautan formasi asal untuk URL yang sempat dibagikan sebelum 7 Desember 2026.

## Tambahan ronde 4 (12 Des 2026)

- **Filter `/instansi` multi-instansi.** `instansi` boleh diulang di URL maksimal 3
  (`?instansi=<slug>&instansi=<slug>`); nilai ganda, tidak dikenal, atau lebih dari 3
  dipotong di server. Filter memakai `MultiSelect` seperti `/formasi` (panel cari,
  checkbox, chip `×`), pilihan langsung navigasi tanpa tombol submit, dan kolom
  formasi memakai debounce 350 ms. Menghapus chip terakhir kembali ke daftar awal
  `/instansi` dan membersihkan `cari`/`formasi`.
- **Profil ditumpuk.** Setiap instansi terpilih menampilkan satu profil
  `PersainganInstansi` berurutan; ID heading, formasi pilihan, dan anchor dibuat unik
  per slug. Pencarian formasi berlaku per profil (instansi masing-masing).
- **Canonical.** Satu instansi tetap `/instansi?instansi=<slug>`; kombinasi 2–3
  instansi memakai `/instansi` agar tidak membuat ribuan URL kombinasi terindeks.

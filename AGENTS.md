# Radar CASN

> Status: aktif · Terakhir diverifikasi: 2026-12-12 (audit lengkap; persaingan /instansi + histori SKD 2021/2024; peringkat pelamar & median SKD /fakta; ID publik stabil)

## Tujuan

Situs publik mobile-first untuk menjelajah peluang formasi CPNS 2026: cari
menurut jurusan dan lokasi, lihat estimasi persaingan, SKD acuan, jarak, lalu
bandingkan 2–4 formasi. Proyek ini adalah **konsumen data** dari
`../Scraping CASN`, bukan pipeline data.

## Stack

SvelteKit 3 + Svelte 5 (runes), TypeScript, Vite 8, Tailwind CSS 4, Fuse.js,
GSAP, Bun 1.4, adapter-vercel. Estimasi persaingan memakai prior model historis
yang diperbarui secara Bayesian dari rekap pelamar BKN. PWA dengan manifest +
service worker.

## Perintah

Jalankan dari root proyek (path berisi spasi, selalu kutip).

| Keperluan | Perintah | Catatan |
|---|---|---|
| Jalankan dev | `bun run dev` | Default `http://localhost:5173` |
| Cek tipe | `bun run check` | Harus 0 error sebelum commit |
| Build produksi | `bun run build` | Memakai adapter-vercel |
| Pratinjau build | `bun run preview` | |
| Bangun arsip statis | `python3 arsip-statis/build.py` | Sumber lokal dari Scraping CASN dan Pitulabs |
| Sinkron data | `bun run sync:data` | Snapshot + dataset + Bayesian + blend + validasi |
| Validasi saja | `bun run validate:data` | Gagal bila tidak cocok audit |
| Regenerasi ikon | `bun run build:icons` | Butuh `static/pitulabs-icon.png` |
| Fakta 2021/2024 | `bun run build:fakta` | Butuh pandas, pyarrow, scipy + `Detail_SKD.parquet`; tulis `src/lib/data/fakta-formasi.json` |
| Histori SKD 2021/2024 | `bun run build:histori` | Python standar + `Detail_SKD.csv`; tulis `histori-skd.json` & `histori-jabatan.json` |
| Regenerasi SKD | `bun run build:skd` | Butuh `Detail_Final.csv` 148 MB; hasil nasional + per instansi |
| Sumber data lain | `CASN_DIR="/path/Scraping CASN" bun run sync:data` | |

## Struktur

```
src/routes/+page.svelte            # beranda + pencarian cepat
src/routes/formasi/                # daftar + filter + sorting + pagination
src/routes/formasi/[id]/           # detail formasi
src/routes/bandingkan/             # perbandingan 2-4 formasi
src/routes/instansi/               # cek persaingan hingga 3 instansi (multi-select; formasi opsional & histori SKD 2021/2024)
src/routes/tentang-data/           # sumber, metodologi, disclaimer
src/routes/fakta/                  # fakta data 2021/2024 + peringkat pelamar & median SKD tertinggi
src/lib/components/                # Header, Footer, Autocomplete, MultiSelect, FormasiCard, PersainganInstansi, PeringkatFakta
src/lib/server/data.ts             # indeks, filter, sort, Haversine (server-only)
src/lib/server/detail.ts           # detail formasi & pemetaan tautan lama (server-only)
src/lib/server/histori.ts          # riwayat SKD 2021/2024 instansi & jabatan serta peringkat arsip (server-only)
src/lib/stores/compare.svelte.ts   # pilihan bandingkan di localStorage
src/lib/data/*.json                # HASIL GENERATE, jangan edit manual
src/lib/casn-snapshot.ts           # HASIL GENERATE, angka headline
static/data/*.json                 # autocomplete jurusan/wilayah
data/                              # referensi wilayah, koordinat, SKD, rekap pelamar BKN
scripts/                           # sync-snapshot, build-explorer-data, build-estimasi-bayes, apply-blend-2026, validate, icons
docs/ARSITEKTUR.md                 # kontrak URL, skema koordinat, checklist
docs/MODEL-ESTIMASI.md             # prior, Bayesian, backtest
docs/LITERATUR-ESTIMASI.md         # rujukan model count & evaluasi interval
docs/BACKTEST-FORMASI.md           # hasil uji fitur formasi 2024
arsip-statis/                      # template dan build landing + Explorer offline
```

## Sumber data

Semua angka berasal dari `../Scraping CASN`:

- `produk_lynk_id/clean_data/formasi_2026_enriched.csv` — 28.683 formasi, 55 kolom.
- `produk_lynk_id/clean_data/jurusan_x_formasi_2026.csv` — 205.770 pemetaan.
- `produk_lynk_id/clean_data/ringkasan_instansi_2026.csv` — 23 instansi.
- `produk_lynk_id/clean_data/audit_summary.json` — sumber kebenaran angka.
- `produk_lynk_id/clean_data/calibration_params.json` — parameter estimasi.
- `data/pelamar-bkn-2026.json` — rekap pelamar BKN per instansi (rilis 1, 4, dan
  8 Des 2026); dasar pembaruan Bayesian.

Snapshot 11 Desember 2026 memuat 23 instansi, 28.683 formasi, 142.954 kursi,
dan 4.464 jurusan.
Resmi 24 instansi/154.052 kursi (92,8%); Kemenpora belum
tayang. Histori 2024: 45.154 formasi, 1.921.627 pelamar SKD, 123.274 lulus.

Dataset referensi lokal:

- `data/wilayah-kota.csv` — 514 kabupaten/kota + koordinat (OSM).
- `data/provinsi.json` — 38 provinsi.
- `data/instansi-koordinat.json` — 23 kantor pusat + sumber OSM.
- `data/kantor-pemerintah.json` — kantor gubernur/bupati/walikota + fallback
  ibu kota; titik utama perhitungan jarak.
- `data/skd-2024-per-jenis.json` — agregat Non-PII SKD lulus akhir 2024 per
  jabatan × jenis formasi, dibangun dari `Detail_Final.csv`.
- `data/skd-2024-per-instansi.json` — agregat yang sama per instansi; dipakai
  hybrid bila `n >= 20`, selain itu fallback nasional.
- `data/registri-id-2026.json` — registri UUID formasi SSCASN → ID publik integer
  stabil (selisih terhadap nomor baris CSV ditulis ke `src/lib/data/id-publik.json`).
- `data/tautan-sebelum-7-des.json` — petunjuk formasi asal untuk URL lama yang
  dibagikan sebelum penomoran 7 Desember 2026.

## Dasar hukum

- **KepmenPANRB No. 674 Tahun 2026** (20 November 2026) tentang Mekanisme
  Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD TA 2026.
- Ambang batas umum: TWK 65, TIU 80, TKP 166 (total 311).
- Cum laude/diaspora: kumulatif ≥311 dan TIU ≥85. Disabilitas/Papua:
  kumulatif ≥286 dan TIU ≥60. Olahragawan: nilai terendah pelamar khusus.
- SKD: 110 soal (TWK 30, TIU 35, TKP 45), 100 menit (130 untuk disabilitas
  sensorik netra), skor maksimum 550.
- Ambang batas ditentukan oleh `jenis_formasi`; jangan hardcode 311 untuk semua
  formasi. Helper: `ambangBatas()` di `src/lib/format.ts`.
- Teks lengkap: `site.legalBasis` (PDF), `#dasar-hukum` di `/tentang-data`,
  dan rangkuman rinci di `docs/DASAR-HUKUM.md`. Model estimasi produksi adalah
  prior dari `01` yang diperbarui Bayesian dengan rekap BKN; backtest dan
  catatan model ada di `docs/MODEL-ESTIMASI.md`.

## Alur data

1. `bun run sync:data` menjalankan lima skrip berurutan.
2. `sync-snapshot.mjs` menulis `src/lib/casn-snapshot.ts` dari audit summary.
3. `build-explorer-data.mjs` membaca CSV, mencocokkan lokasi ke kota/provinsi/
   instansi, mengambil SKD hybrid dari `data/skd-2024-per-*.json`, lalu
   menulis `src/lib/data/*.json` + `static/data/*.json`.
4. `build-estimasi-bayes.mjs` memperbarui estimasi formasi/instansi dari prior
   `01` + rilis BKN di `data/pelamar-bkn-2026.json`. Hasilnya ada di `meta.bayes`,
   kolom `est*`, dan `zona`; prior asli disimpan di `prior*`/`zonaSinyal`.
5. `apply-blend-2026.mjs` menerapkan kandidat blend dari
   `../Scraping CASN/produk_lynk_id/clean_data/candidate_blend_2026_map.json`:
   prior tetap dominan (90%), koreksi GAM 10%, guardrail formasi 1 kursi/jalur
   khusus/prodi eksklusif/OLS, total per instansi dipertahankan. Baris yang
   `estBase`-nya berubah sejak peta dibuat memakai faktor relatif blend/prior
   (dicatat di `meta.blend.relatif`); skrip gagal hanya bila > 5% formasi tidak
   ada di peta. Zona final dihitung ulang dari `estRasio` final.
6. `validate-data.mjs` mencocokkan jumlah, join, kuota, zona (termasuk zona vs
   `estRasio` dan `meta.blend.zona`), provinsi efektif, dan geolokasi dengan
   audit summary; keluar 1 bila gagal.
7. Halaman memakai `src/lib/server/data.ts` (SSR) dan hanya mengirim hasil
   terfilter ke browser. Autocomplete memuat JSON statis saat fokus.
8. `bun run build` menghasilkan fungsi Vercel. Build Vercel **tidak** membaca
   `../Scraping CASN`; dataset hasil sync harus sudah di-commit.

`bun run build:skd` dan `bun run build:histori` berdiri sendiri, bukan bagian dari
`sync:data`, dan hanya perlu dijalankan bila data mentah `Detail_Final.csv` /
`Detail_SKD.csv` berubah.

## Konvensi

- Bahasa Indonesia ringkas untuk UI dan dokumentasi.
- Gaya bahasa UI: semi-formal dan hangat ala Zenius. Pakai “kamu”, analogi
  singkat, dan partikel sehari-hari (“nggak”, “banget”, “nanti”). Tetap jelas,
  jangan berlebihan, dan jangan bercanda di bagian disclaimer/angka resmi.
- Svelte 5 runes; jangan gaya Svelte 4.
- Alias impor proyek adalah `#lib/*` (SvelteKit 3), bukan `$lib/*`.
- Dataset besar hanya diimpor dari `#lib/server/*`; jangan pernah dari
  komponen client.
- Lokasi penempatan ditampilkan lengkap; jangan memakai “+N unit” atau
  mengulang nama instansi yang sudah ada di atas kartu. Provinsi efektif ditambahkan
  sebagai keterangan kecil (Title Case) lewat `provinsiTambahan()` di `#lib/format`:
  kartu (`… · Sulawesi Selatan`) dan baris Lokasi `/bandingkan`; dilewati bila
  `NASIONAL` atau namanya sudah tertulis. CSV/PDF bandingkan punya kolom “Provinsi”.
  Segmen lokasi berupa angka murni (nomor internal SSCASN di awal lokasi
  Kemdiktisaintek, mis. “4725 | Universitas …”) disaring `lokasiTanpaInstansi()`;
  data JSON tetap utuh.
- Semua state filter ada di URL agar bisa dibagikan. Instansi/jabatan boleh
  diulang di URL, maksimal 4 tiap filter. Instansi, jabatan, dan jurusan saling
  mengunci lewat `getOpsiCascading()`; jangan mengembalikan opsi statis tanpa
  mempertimbangkan filter lain.
- Urutan jenjang untuk saran Jurusan dan ringkasan jurusan di kartu: S-1, S-2, S-3, diploma,
  lalu SMA/sederajat. Aturannya di `src/lib/jenjang.ts`; hasil pencarian yang
  diketik tetap mengikuti relevansi Fuse.
- `cari` adalah pencarian teks instansi, jabatan, lokasi, `geoNama`, dan
  provinsi (plus singkatan `rsud`/`rsup`/`rs`/`kab.`) yang berlaku untuk daftar
  kartu; gunakan debounce 350 ms dan reset `page` saat berubah.
- **UI minimalis** (keputusan pemilik, 11 Des 2026): setiap elemen harus membantu
  keputusan “formasi mana yang peluangnya tinggi untukku”. Sudah dihapus: filter
  usia, STR, jenjang, rumpun; urutan `peluang` (rasio) dan `skd`; tampilan tabel
  (`tampilan=tabel`); lompat-ke-halaman; di beranda blok kuota terbesar, komposisi
  jenis, cakupan, radar pelamar, zona, dan “susun pilihanmu”; di detail rekap
  2021/2024, tren/sinyal histori, catatan rekap tipis/provinsi sumber; di kartu chip
  “Rawan”, “Tantangan SKD”, “acuan kasar”, “kisaran”, “titik perkiraan”; di
  bandingkan baris proyeksi pelamar, dasar data, lulusan lokal, kampus, median SKD,
  provinsi, acuan SKD, kursi terisi. Param URL lama diabaikan tanpa error. Filter
  yang tersisa (jurusan, lokasi, instansi, jabatan, provinsi, jenis, cari) tampil
  langsung tanpa panel samping. Kartu hanya punya satu badge (zona), diikuti teks
  jenis formasi untuk semua jenis termasuk “Umum”.
- **Filter `/instansi` mengikuti model `/formasi`.** `instansi` boleh diulang di URL
  maksimal 3 (MultiSelect + chip), pilihan langsung navigasi tanpa tombol submit,
  dan kolom formasi memakai debounce 350 ms. Menghapus chip terakhir kembali ke
  daftar awal `/instansi` serta membersihkan `cari`/`formasi`; profil tiap instansi
  ditumpuk. Canonical hanya untuk satu instansi; kombinasi multi memakai `/instansi`.
- **Mobile-first.** Basis gaya = HP (360–390 px), breakpoint `sm`/`lg` untuk layar
  lebar. Semua target sentuh minimal 44 px (`min-h-11`, `min-w-11` untuk tombol ikon);
  tautan breadcrumb/judul memakai `-my-* py-*` supaya area sentuh besar tanpa
  menambah tinggi. Di HP, filter instansi/jabatan/provinsi/jenis di `/formasi` dilipat
  di balik tombol “Filter instansi, jabatan, provinsi” (otomatis terbuka bila ada
  yang aktif) supaya hasil cepat terlihat. Cek `scrollWidth` = lebar layar di 360,
  375, dan 390 px sebelum commit.
  Catatan di daftar `/formasi` cukup satu kalimat (estimasi + tanggal rekap BKN +
  tautan “Cara hitung”); rincian metodologi tinggal di `/tentang-data`. Jangan
  menambah paragraf penjelasan di daftar atau panel filter.
- `sort=lolos` (default saat jurusan dipilih) mengurutkan estimasi **pesaing lolos
  ambang per kursi** = `estRasio` × porsi ikut SKD × tingkat lolos 2024 (jabatan →
  instansi → acuan median). Dihitung di `#lib/server/data.ts` saat boot, bukan di JSON.
  Pilihan urutan: `lolos`, `kuota`, `jarak`. Zona tidak berubah.
  Hanya bila tidak ada penyempit sama sekali (`tanpaPenyempit()` di `types.ts`), `sort=lolos`
  menaruh formasi wajib STR di belakang dan UI menampilkan tip satu baris. Jurusan tidak
  pernah wajib; default tanpa jurusan tetap `kuota`.
- Di detail, formasi 1 kursi diberi catatan “1 kursi: siapkan skor SKD terbaikmu” + tautan
  `/fakta#kebutuhan` (kecuali sudah ada callout “Tantangan utama: ambang SKD”, cukup satu),
  termasuk formasi zona `belum` karena aturan 3 besar SKD tetap berlaku.
  Label lama “Rawan: 1 kursi” diganti atas keputusan pemilik (12 Des 2026) karena data /fakta
  Temuan 1 menunjukkan kebutuhan 1 tidak lebih ramai; yang lebih berat adalah skor masuk SKB.
  Jangan kembali ke kata “Rawan”.
- Kartu menampilkan 2 jurusan pertama + tombol “lainnya (+N)” (`JurusanRingkas.svelte`;
  `jurusanRingkas`/`jurusanTotal` dihitung server per halaman). Daftar lengkap baru diambil
  dari `GET /formasi/[id]/jurusan` saat tombol dibuka; jangan kirim semua nama jurusan di
  daftar. `/bandingkan` punya baris “Jurusan yang bisa mendaftar” (jumlah + tombol yang sama,
  CSV memuat daftar lengkap). Formasi tanpa kualifikasi ditampilkan “—”, bukan “0 jurusan”.
  Bila `jurusan` dipilih, jurusan itu jadi nama pertama dan **disorot** (latar `peluang-soft`,
  tebal, plus teks `sr-only` “jurusan pilihanmu”) di kartu (`jurusanUtama` dari
  `ringkasJurusan()`), detail, dan `/bandingkan`; sisanya tetap urut jenjang. Tanpa teks
  badge “Jurusanmu” (keputusan pemilik, 12 Des 2026: pengguna sudah tahu itu jurusannya). Param `jurusan` diteruskan ke detail, CompareBar, dan tautan bandingkan;
  slug lama dikenali lewat `slugJurusanAktif()`. Tanpa jurusan terpilih, tidak ada sorotan.
- `sort=lolos` tanpa `jenis` menaruh jalur non-UMUM (disabilitas/Papua/cum
  laude) di belakang (tanpa teks penjelasan di daftar). Jangan mencampurnya lagi.
- Label zona di UI: `tinggi` → “Pesaing sedikit”, `sedang` → “Pesaing cukup banyak”,
  `ketat` → “Pesaing banyak” (`zonaMeta`); ambang muncul di tooltip dan detail. Jangan
  kembali ke “longgar/ketat” di teks pengguna; nilai internal zona tetap.
- Zona `belum` (“Belum ada estimasi”) untuk formasi tanpa prior; jangan
  kembalikan ke `sedang`. Tipe `Zona` dan semua `Record<Zona, …>` wajib memuat
  `belum`.
- Formasi 1 kursi atau rasio ≥ 1 : 100 menampilkan kisaran rasio
  (`perluRentang()`/`rasioRentang()` di `#lib/format`).
- Callout detail “Tantangan utama: ambang SKD” memakai `tantanganSkd(fill24, rasio24)`:
  kursi terisi 2024 < 60% padahal pesertanya cukup.
- Tampilkan tanggal rekap BKN (“data pelamar per …”) di tempat angka pelamar
  muncul; catatan basi bila > `HARI_REKAP_BASI` (3) hari.
- Angka estimasi selalu diberi label “estimasi” dan tautan `/tentang-data`.
- Tampilkan angka ramah baca lewat helper `#lib/format`: `rasio()` untuk rasio
  (minimal 1 : 1), `estimasi()`/`rentangEstimasi()` untuk jumlah orang, dan
  `persen()` untuk persentase. Jangan menampilkan `1 : 0,5` atau desimal
  mentah untuk jumlah orang.
- Data yang tampil harus Non-PII (agregat).
- Halaman `/fakta` membaca `src/lib/data/fakta-formasi.json` (agregat Non-PII hasil
  `scripts/build-fakta-formasi.py`, ±7 KB). Jangan edit angkanya manual; jalankan ulang skrip bila
  data 2021/2024 di Scraping CASN berubah. Grafik memakai `BarFakta.svelte` (batang CSS, label teks,
  hijau = longgar, koral = ramai). TPT provinsi di skrip adalah BPS Agustus 2021/2024 via SIMREG.
  Teks `/fakta` memakai istilah SSCASN “kebutuhan” (Jumlah Kebutuhan, “pelamar per kebutuhan”),
  bukan “kursi”/“kuota” (keputusan pemilik, 11 Des 2026).
  Isi `/fakta` (keputusan pemilik, 11–12 Des 2026): 9 temuan + peringkat pelamar & median SKD
  tertinggi (`PeringkatFakta.svelte`: 2026 dari rekap BKN/estimasi + tab arsip 2024/2021 dari
  `histori-skd.json`) + “Apa kata riset” + cara pakai +
  metode. Temuan 1 = kebutuhan 1 orang tidak lebih ramai (uji jabatan & instansi sama) tapi skor
  masuk SKB lebih tinggi; grafik mentah 2021 vs 2024 sengaja di `<details>` karena terlihat
  bertolak belakang akibat campuran instansi. Temuan 6 memuat win rate jenjang 2024 + satu kalimat
  pola 2021 per jenjang (angka 2021 ditulis di teks, dihitung manual dari Detail_SKD/Lulus_Akhir
  untuk 215 instansi yang punya keduanya). “Apa kata riset” dan daftar literatur **hanya riset/data
  Indonesia** (riset luar negeri seperti Krueger dan Dal Bó/Meksiko sudah dihapus): Kuipers 2022
  (disertasi terbuka) & 2023, Fitria 2018 (IFLS 5, angka OLS), BKN Kanreg X 2025 (keterisian
  formasi 2024), Minza 2015, BPS TPT. Semua angka riset di /fakta sudah dicek ke sumber terbuka
  (12 Des 2026). Angka Kuipers 2025 di docs/LITERATUR-ESTIMASI.md (0,37; 79,6%; premi 22–34%)
  belum bisa dicek karena bab bukunya berbayar; jangan tampilkan di /fakta sebelum ada yang
  membaca bukunya. Jangan menambah angka riset tanpa membaca sumbernya.
- Grafik beranda memakai SVG/CSS tanpa library chart. Agregat dihitung di server
  (`hitungZona()`, `hitungJenis()`); jangan mengirim seluruh baris ke browser
  hanya untuk menggambar grafik.
- Share memakai Web Share API dengan fallback salin tautan. Jangan menambahkan
  skrip analytics/pelacak pengunjung tanpa izin; saat ini situs sengaja tanpa
  pelacakan.
- Semua halaman memakai `Seo.svelte`; jangan menaruh title/description/OG
  langsung di halaman baru. `site.url` harus sesuai domain produksi.
- UI publik tidak boleh menautkan repo GitHub, path dataset internal, atau nama
  pipeline internal. Halaman “Sumber pengumuman & formasi” memakai label
  “Portal SSCASN BKN & pengumuman resmi instansi”.
- Warna dan tipografi lewat token `@theme` di `src/app.css`. Ukuran body
  dinaikkan: minimal `text-sm` (14 px) untuk teks baca, `text-[12px]` untuk
  label kecil; jangan menurunkan paragraf ke `text-xs`.
- Palet **"Pagi Cerah"** (lihat `design.md`): kertas `#FFFCF5`, tinta `#1C2433`,
  biru langit `#1F5BE0` untuk aksi utama, kuning matahari `#FFC83D` untuk sorotan,
  hijau daun `#14A670` untuk peluang/benar, koral `#F2674F` untuk waspada/salah.
  Jangan kembali ke merah murni untuk aksi. Token sumber di `src/lib/identitas.css`
  (`--cerah-*`), dipetakan lewat `@theme`; alias `--pitu-*` untuk landing arsip.
  Token try out (`benar`, `salah`, `ragu`) sudah tersedia. Judul hero memakai
  Noto Sans 900 dengan stabilo kuning (`.stabilo`), bukan italic. Gunakan ikon
  fungsi `Icon.svelte` dan label teks pada status.

## Jebakan

- **SvelteKit 3 berbeda dari tutorial SvelteKit 2.** Modul env adalah
  `$app/env` (bukan `$app/environment`); `goto` memakai `replace` dan
  `reset: false` (bukan `keepFocus`/`noScroll`); opsi adapter ada di
  `vite.config.ts`, bukan `svelte.config.js`.
- **`src/lib/data/*.json` dan `casn-snapshot.ts` generated.** Edit skripnya,
  lalu jalankan `bun run sync:data`. Jangan tambal angka manual.
- **Dataset eksplorer ±36 MB** (`formasi.json` 12 MB, `formasi-detail.json`
  22 MB, `jurusan-map.json` 1,2 MB). Jangan impor ke komponen client.
- **`jurusan_x_formasi_2026.csv` ±113 MB.** Jangan pernah dikirim ke browser.
- **`audit_summary.json` bisa lebih tua dari scrape terbaru.** Bandingkan
  `generated_at` dengan `scraped_at_utc` di `output/` Scraping CASN.
- **Jangan klaim cakupan 100%.** API baru memuat 23 dari 24 instansi; Kemenpora belum tayang.
- **Data 2021 tidak punya nama jurusan maupun kampus.** Kolom `pendidikan` 2021 di
  `Detail_SKD`/`Detail_Final`/`Lulus_Akhir` berupa kode 7 angka BKN (mis. `5100208`) tanpa
  tabel kode→nama di mana pun di `../Scraping CASN`; 2024 berisi nama. Tidak ada kolom
  universitas di tahun mana pun, jadi analisis jurusan × kampus tidak bisa. Awalan kode hanya
  bisa dipakai menebak jenjang (3x SMA/SMK, 44 D-III, 41/46 diploma lain, 50–52 S-1, 60–62
  S-2/spesialis, 71 profesi). Win rate per kode 2021 tidak andal karena hasil akhir sebagian
  instansi tidak lengkap terekstrak (mis. Kemenag 2021).
- **Sumber 2021/2024 adalah PDF per instansi.** Setiap pengumuman formasi, hasil
  SKD, dan hasil akhir ditandatangani pimpinan instansi; tidak ada satu PDF
  nasional untuk semua instansi. Jangan mengarang tautan nasional. Contoh
  dokumen resmi BKN ada di `/tentang-data#sumber`.
- **Jurusan tidak wajib di `/formasi`.** Tanpa jurusan, halaman menampilkan
  semua formasi secara berpaginasi (20 kartu per halaman)
  supaya pengguna bisa menjelajah lewat instansi/jabatan. Jangan memblokir
  daftar lagi.
- **Jangan biarkan filter mereset scroll.** Semua `goto()` dari filter memakai
  `{ reset: false }`; tanpa itu pengguna terlempar ke atas setiap memilih opsi.
- **Panel MultiSelect dirender hanya saat terbuka.** Jangan mengembalikan
  ratusan checkbox ke DOM saat panel tertutup. Pilihan lokal di-debounce 180 ms
  sebelum navigasi, lalu di-flush saat panel ditutup.
- **Cache server 64 entri** menyimpan hasil `cariFormasi()` dan
  `getOpsiCascading()`. Dataset statis per deploy; jangan menambahkan invalidasi
  manual tanpa alasan.
- **Keyed `{#each}` jangan memakai teks data sebagai key.** Lokasi, kualifikasi, dan pilihan
  filter bisa berisi teks ganda (mis. “Bagian Umum | Bagian Umum” di 39 formasi; `?ids=1,1`);
  Svelte melempar `each_key_duplicate` dan halaman gagal hidrasi di produksi. Pakai indeks
  sebagai key, dan `ids` bandingkan sudah dideduplikasi di server. Audit 12 Des 2026 menemukan
  bug ini sudah live di 39 halaman detail.
- **Jabatan kapital semua ditampilkan Title Case** lewat `judulJabatan()` di `#lib/format`
  (≈2.300 formasi, mis. “PENELAAH TEKNIS KEBIJAKAN”); romawi dan singkatan (SDM, TI, …) tetap
  kapital. Hanya tampilan (kartu, detail, bandingkan, CSV/PDF); nilai filter/URL tetap teks asli.
- **Canonical** dibuat `Seo.svelte`: prop `path` bila ada, selain itu path tanpa query.
  `/formasi` mengirim `path` dari server (`kanonik`): hanya `instansi` tunggal dan `jurusan` yang
  valid yang dipertahankan, sama dengan URL `?instansi=` di sitemap; filter lain, urutan, dan
  halaman tidak membuat canonical baru. Judul/description `/formasi` ikut menyebut jurusan dan
  instansi tunggal supaya halaman landas tidak berjudul kembar.
- **Param `/formasi` divalidasi di server.** `jurusan`/`provinsi`/`jenis`/`instansi` yang tak
  dikenal diabaikan (dulu `?jurusan=salah` menampilkan semua formasi tapi opsi instansi kosong),
  `instansi`/`jabatan` dideduplikasi dan maksimal 4, dan `?page=abc` jatuh ke halaman 1 (dulu
  daftar kosong). Urutan efektif (`sortAktif`, termasuk default `jarak` saat `lat`/`lon`) dikirim
  server; jangan menghitung ulang default urutan di client.
- **Sort nilai kosong jangan pakai `Number.isFinite(selisih)`.** Nilai kosong
  diwakili `Infinity`, sehingga `Infinity - Infinity = NaN` dan baris tanpa
  SKD/jarak bisa muncul di atas. Bandingkan `va !== vb` lalu `va < vb`.
- **OG image memuat angka snapshot.** `static/og-radar-casn.png` harus
  diperbarui bila 23 instansi/28.683 formasi/142.954 kursi berubah.
- **`Seo.svelte` adalah satu-satunya tempat meta halaman.** Jangan menambah
  `<title>`/description/OG di halaman baru tanpa lewat komponen ini.
- **Loader global ada di `LoadingBar.svelte`.** Jangan menambahkan overlay
  loading per halaman yang menutup konten; biarkan bar tipis di atas dan
  indikator “Memuat…” di hasil filter.
- **Jangan beri `overflow-hidden` pada section hero beranda.** Dropdown
  Autocomplete jurusan akan terpotong. Lingkaran radar berada di lapisan
  `absolute inset-0 overflow-clip` tersendiri.
- **Angka manusia dibulatkan di presentasi, bukan di data.** Jangan mengubah
  nilai mentah di `clean_data`/JSON; gunakan helper format saat render.
- **Animasi situs memakai GSAP.** Action ada di `src/lib/motion.ts`
  (`motionHero`, `motionCount`, `motionStagger`, `motionReveal`, `motionGrow`,
  `motionLift`, `motionPress`, `motionWave`). `motionCount` memulihkan teks
  server di akhir; jangan render angka hanya dari JS.
  Semua animasi wajib punya fallback `prefers-reduced-motion` dan konten
  harus tetap terbaca bila JavaScript gagal. Landing arsip memakai animasi CSS.
- **GSAP dibundel untuk SSR** lewat `ssr.noExternal` di `vite.config.ts`.
  Impor eksternal GSAP gagal pada runtime Vercel saat deteksi format modul Node
  dimatikan. Verifikasi respons fungsi Vercel setelah mengubah konfigurasi bundling.
- **Animasi daftar memakai `{#key}` saat filter/halaman berubah.** Jangan
  membuat animasi yang menahan hasil baru atau mengubah posisi scroll.
- **Unduhan adu formasi:** CSV dibuat di client; PDF memakai `jspdf` +
  `jspdf-autotable` (vektor, ada kredit Pitu Labs). Jangan kembali ke PNG
  screenshot karena hasilnya raster/pecah.
- **Warna PDF bandingkan di-hardcode** (`warnaPdf`) karena jsPDF butuh hex;
  samakan dengan `identitas.css` bila palet berubah.
- **Ekspor PDF jangan mengambil style animasi.** Render dari data dan sanitasi
  karakter seperti `≈`, `≤`, `–`, `—` untuk font PDF.
- **Error page ada di `+error.svelte`.** Jangan mengembalikan halaman error
  default tanpa branding/noindex.
- **Acuan SKD kasar.** Jabatan tanpa data 2024 memakai gabungan semua jabatan di
  instansi (atau induk 2024, mis. KLHK untuk Kehutanan; n ≥ 20), lalu gabungan
  nasional per jenis. `skdTingkat` = `kasar-instansi`/`kasar-nasional`; detail dan
  bandingkan wajib memberi label “acuan kasar” (kartu tidak, demi minimalis).
- **Alias ejaan jurusan.** Nama yang hanya beda spasi/tanda baca digabung di
  `build-explorer-data.mjs` (6 ejaan, 4.458 jurusan aktif). Slug lama ada di
  `src/lib/data/jurusan-alias.json` dan `/formasi?jurusan=<lama>` di-redirect 301.
  Validator mengecek `jurusan + digabung = audit` dan `pemetaan + pemetaanGanda = audit`.
  Data di `../Scraping CASN` tidak diubah.
- **Sitemap** dibangkitkan `src/routes/sitemap.xml/+server.ts` (±28,7 ribu URL);
  `static/robots.txt` menunjuk ke situ. Ganti domain di keduanya bila `site.url` berubah.
- **Nama kab/kota berkurung** (“Pasangkayu (Mamuju Utara)”) dicocokkan dengan kedua
  nama; `KEP.` dinormalkan ke `KEPULAUAN`.
- **Rentang SKD lulus akhir dipisah per jenis formasi dan hybrid instansi.**
  Jangan mencampur UMUM dengan disabilitas/Papua/cum laude—nilai UMUM tidak
  boleh di bawah 311. Pakai acuan instansi hanya bila `n >= 20`; selain itu
  fallback nasional. Sumber: `skd-2024-per-instansi.json` dan
  `skd-2024-per-jenis.json` (dari `Detail_Final.csv`). Jangan menampilkannya
  sebagai jaminan lolos.
- **Jarak memakai kantor pemerintah, bukan centroid.** Urutannya: kantor
  bupati/walikota → ibu kota kabupaten/kota → kantor gubernur → ibu kota
  provinsi → kantor pusat instansi. Jangan mengembalikan ke centroid tanpa
  memperbarui `data/kantor-pemerintah.json` dan label `geoAkurasi`.
- **Jarak hanya untuk sorting, tidak ditampilkan.** Koordinat fasilitas spesifik
  (puskesmas, balai) belum lengkap; titik kantor pemerintah/ibu kota hanya dipakai
  untuk urutan. Jangan menampilkan angka km atau “0 km” di UI.
- **Jarak tetap perkiraan.** 55,5% formasi cocok ke kota, sisanya provinsi atau
  kantor pusat instansi.
- **`provinsi` adalah provinsi efektif.** Diturunkan dari kab/kota hasil
  geolokasi; label sumber (induk RS Kemenkes, Papua Barat sebelum pemekaran,
  NASIONAL) disimpan di `formasi-detail.json` sebagai `provinsiSumber`.
  `NASIONAL` hanya untuk lokasi yang tidak terbaca. Pencocokan kota memprioritaskan
  segmen lokasi paling kanan dan menolak kandidat lemah lintas provinsi; lihat
  `docs/ARSITEKTUR.md`.
- **Kode wilayah `xx.10/xx.20` terbaca `xx.1/xx.2`** di `wilayah-kota.csv` dan
  `kantor-pemerintah.json`. Build mengabaikan titik kantor yang jelas salah untuk
  kode itu; perbaiki sumbernya bila meregenerasi referensi wilayah.
- **Koordinat OSM bisa salah/ambigu.** Kementerian Kehutanan, Kemenag, dan BSSN
  sudah di-override manual di `data/instansi-koordinat.json`.
- **Sosial media:** Instagram Pitu Labs sudah terisi di `src/lib/site.ts`; YouTube
  masih kosong dan tautannya disembunyikan. Jangan mengarang URL.
  jangan mengarang URL.
- **Service worker punya versi cache.** Naikkan `VERSION` di `static/sw.js` bila
  strategi cache atau aset pramuat berubah, agar pengguna tidak tertahan versi lama.
  Sejak v7, `/data/*.json` memakai stale-while-revalidate (dulu cache-first, sehingga
  autocomplete basi setelah sinkron data); `/_app/immutable/` tetap cache-first.
- **`bun run sync:data` butuh folder saudara `Scraping CASN`.** Di CI/Vercel
  jangan jalankan sync; cukup pakai data yang sudah di-commit.
- **Skrip `.mjs` tidak ikut `svelte-check`.** Uji dengan menjalankannya langsung.
- **Autocomplete memakai input uncontrolled + `defaultValue`.** Jangan mengganti
  ke `value={label}`; itu menghapus teks yang diketik sebelum hidrasi selesai.
- **Logo resmi Pitu Labs** ada di `static/pitulabs-icon.png` (lencana 7 node arang)
  dan `static/pitulabs-logo.png` (wordmark horizontal arang). Gunakan varian
  resmi dari `../Pitulabs/Logo` dan regenerasi ikon PWA bila lencana berubah.
- **Istilah UI “fill rate” diganti “kursi terisi”.** “Fill rate” hanya boleh
  muncul di kode/nama kolom internal, bukan di teks yang dibaca pengguna.
- **Estimasi produksi = prior `01` + update Bayesian + blend formasi.**
  `build-estimasi-bayes.mjs` idempoten; prior asli disimpan di
  `prior*`/`zonaSinyal`. `apply-blend-2026.mjs` kemudian menerapkan koreksi
  10% dengan guardrail. Jangan mengedit `est*` atau `zona` di JSON secara manual.
- **Peta blend relatif bila prior berubah.** `apply-blend-2026.mjs` menerapkan
  faktor blend/prior untuk baris yang `estBase`-nya sudah berubah dan mencetak
  peringatan jumlahnya. Bila banyak baris relatif (setelah scrape/rilis BKN baru),
  regenerasi peta. Urutannya penting: `14` membaca `estBase` Radar, jadi jalankan
  `sync-snapshot` → `build-explorer-data` → `build-estimasi-bayes`, lalu
  `python3 scripts/14_blend_prior_2026.py` di Scraping CASN, lalu
  `apply-blend-2026` → `validate-data` (rincian di `docs/MODEL-ESTIMASI.md`).
  Menjalankan `14` setelah `sync:data` penuh membaca `estBase` yang sudah di-blend.
- **Instansi tayang belakangan.** `build-estimasi-bayes.mjs` menghitung tau dari
  jam buka efektif instansi (tengah antara rilis tanpa dirinya dan rilis
  pertamanya) dan membatasi instansi satu-rilis minimal 0,5× prior
  (`FLOOR_SATU_RILIS`). Jangan hapus lantai ini tanpa backtest; Kemdiktisaintek
  sempat terpangkas ke 0,22× prior.
- **Rekap BKN adalah referensi manual.** Tambahkan rilis baru di
  `data/pelamar-bkn-2026.json` (waktu, total, per instansi, sumber), lalu
  jalankan `bun run sync:data`. Jangan mengarang angka per instansi.
- **Ambang zona 10/40.** `AMBANG_ZONA` di `src/lib/format.ts` harus sama dengan
  `AMBANG` di `build-estimasi-bayes.mjs` dan `apply-blend-2026.mjs`. Setelah blend, `zona` adalah hasil
  proyeksi final; `zonaSinyal` tetap menyimpan sinyal lama untuk tren kuota.
- **Jangan mengganti model estimasi tanpa backtest.** RF kuantil dan regresi
  log-linear sudah diuji dan lebih buruk dari prior; backtest Bayesian ada di
  `docs/MODEL-ESTIMASI.md`.
- **Folder proyek berisi spasi.** Selalu kutip path di shell.

## Definition of done

- [ ] `bun run check` 0 error dan `bun run build` sukses.
- [ ] `bun run build:skd` dijalankan bila `Detail_Final.csv` berubah, lalu
      `bun run sync:data`; validasi OK.
- [ ] Langkah Bayesian berjalan; `meta.bayes` terisi dan zona konsisten.
- [ ] Angka headline sama dengan `audit_summary.json`.
- [ ] Tidak ada PII atau CSV besar yang masuk repo.
- [ ] Lighthouse mobile ≥ 90 untuk performance, accessibility, best practices,
      dan SEO pada beranda, formasi, detail, instansi, dan bandingkan.
- [ ] Diuji di viewport 390 px tanpa overflow horizontal.
- [ ] `AGENTS.md` dan `docs/ARSITEKTUR.md` diperbarui bila alur berubah.

## Pemeliharaan

Perbarui file ini pada perubahan yang sama bila perintah, dependensi, struktur,
alur data, atau jebakan berubah. Ubah baris `Terakhir diverifikasi` setiap kali
memverifikasi ulang.

# Radar CASN

Situs mobile-first untuk menjelajah peluang formasi CPNS 2026 menurut jurusan,
lokasi, dan estimasi persaingan. Dibangun dengan SvelteKit 3, Svelte 5, Bun,
Tailwind CSS 4, **GSAP** untuk animasi, dan **jsPDF** untuk unduhan PDF. Data
agregat berasal dari **Scraping CASN**; estimasi persaingan diperbarui secara
Bayesian dengan rekap pelamar BKN.

**Website:** https://radar-casn.vercel.app

## Halaman

| Rute | Isi |
|---|---|
| `/` | Hero, pencarian jurusan + lokasi, radar pelamar BKN, grafik ringkasan, instansi terbesar |
| `/formasi` | Daftar kartu dengan filter, urutan peluang lolos/kuota/jarak, dan pagination |
| `/formasi/[id]` | Detail formasi, kualifikasi, histori, dan SKD acuan |
| `/bandingkan` | Perbandingan 2–4 formasi side-by-side |
| `/instansi` | Pilih hingga 3 instansi: pelamar BKN terkini, estimasi rasio, dan histori 2021/2024 (profil ditumpuk) |
| `/tentang-data` | Sumber dataset, metodologi prior + Bayesian, geolokasi, disclaimer |
| `/tentang` | Profil proyek dan tautan sosial |

## Jalankan

```bash
bun install
bun run dev
```

Buka `http://localhost:5173`.

## Sinkron data

```bash
bun run sync:data
```

Perintah ini menjalankan lima langkah:

1. `scripts/sync-snapshot.mjs` → `src/lib/casn-snapshot.ts`
2. `scripts/build-explorer-data.mjs` → `src/lib/data/*.json` dan `static/data/*.json`
3. `scripts/build-estimasi-bayes.mjs` → memperbarui estimasi dan zona dari
   `data/pelamar-bkn-2026.json`
4. `scripts/apply-blend-2026.mjs` → koreksi formasi 10% dari peta
   `candidate_blend_2026_map.json`, dengan guardrail dan total instansi tetap
5. `scripts/validate-data.mjs` → membandingkan hasil dengan `audit_summary.json`

Langkah Bayesian bersifat idempoten: prior asli disimpan di kolom `prior*`, lalu
diperbarui dengan rekap pelamar BKN. Untuk menambah rilis BKN, tambahkan objek
baru di `data/pelamar-bkn-2026.json` (waktu, total, angka per instansi, sumber),
lalu jalankan ulang `sync:data`. Peta blend harus cocok dengan `estBase`; bila
tidak, regenerasi `14_blend_prior_2026.py` di Scraping CASN.

Sumber default: folder saudara `../Scraping CASN`. Bila berbeda:

```bash
CASN_DIR="/path/ke/Scraping CASN" bun run sync:data
```

Validasi saja:

```bash
bun run validate:data
```

Regenerasi agregat SKD per jenis (hanya bila `Detail_Final.csv` berubah):

```bash
bun run build:skd
```

Perintah ini membaca `Hasil CPNS 2021 & 2024/_Data/Detail_Final.csv`, mengambil
peserta `is_lulus = 1` (lulus akhir), lalu menulis
`data/skd-2024-per-jenis.json` dan `data/skd-2024-per-instansi.json`
(Non-PII). Website memakai acuan instansi bila minimal 20 lulusan akhir,
selain itu fallback nasional.

## Estimasi

Proyeksi pelamar dan zona persaingan memakai dua lapis:

1. **Prior** dari model historis Scraping CASN (2021/2024, kuota, jurusan,
   PDDikti).
2. **Update Bayesian** memakai rekap pelamar BKN per instansi di
   `data/pelamar-bkn-2026.json` (rilis 1, 4, dan 8 Des 2026).

Hasilnya disimpan di `meta.bayes`, `estLow/estBase/estHigh`, `estRasio`, dan
`zona`; interval yang ditampilkan 80%. Zona: “pesaing sedikit” <10, “cukup banyak” 10–40,
“banyak” ≥40 pelamar per kursi. Backtest 22 instansi menghasilkan MdAPE 5,9%
dibanding prior 50,7%. Setelah Bayesian, layer blend 2026 memberi koreksi GAM
10% dengan guardrail; formasi niche tetap memakai prior dan total per instansi
tidak berubah. Angka per formasi tetap alokasi model, bukan rilis BKN per
formasi. Rincian ada di `docs/MODEL-ESTIMASI.md`.

## Uji dan build

```bash
bun run check
bun run build
bun run preview
```

## Identitas visual dan ikon PWA

Radar CASN memakai palet **“Pagi Cerah”**: biru langit untuk aksi, kuning
matahari untuk sorotan, hijau daun untuk peluang, dan koral untuk peringatan.
Judul memakai Noto Sans 900 dengan stabilo; isi memakai Plus Jakarta Sans;
animasi memakai GSAP dengan fallback reduced motion. Lencana 7 node dan wordmark
horizontal arang Pitu Labs dipakai di header/footer. Detail ada di
[panduan desain](design.md). Setelah memperbarui `static/pitulabs-icon.png`,
jalankan perintah berikut.

```bash
bun run build:icons
```

Perintah ini menghasilkan favicon, ikon 192/512, maskable, dan apple-touch-icon.
`static/pitulabs-logo.png` menampung wordmark untuk footer dan halaman Tentang.

## Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Vercel: **Add New → Project**, import repo.
3. Framework SvelteKit; build `bun run build`, install `bun install`.
4. Tidak ada environment variable yang dibutuhkan.

Build Vercel tidak membaca folder `../Scraping CASN`, jadi dataset hasil
`sync:data` harus sudah di-commit. Setiap push ke `main` memicu deploy produksi.

## Arsip statis

Arsip berisi landing dan Explorer offline. Bangun dengan `python3 arsip-statis/build.py`
dan baca [panduan arsip](arsip-statis/README.md) untuk sumber aset dan cara pratinjau.

## Sosial media

Isi URL di `src/lib/site.ts` pada `socials.instagram` dan `socials.youtube`.
Ikon akan muncul di header, footer, menu mobile, dan `/tentang`. Selama kosong,
tautan disembunyikan.

## Dokumentasi teknis

- `design.md` — palet Pagi Cerah, tipografi, dan aturan animasi.
- `docs/DASAR-HUKUM.md` — rangkuman KepmenPANRB 674/2026 dan ambang batas SKD.
- `docs/MODEL-ESTIMASI.md` — uji model, pembaruan Bayesian, dan backtest.
- `docs/LITERATUR-ESTIMASI.md` — literatur perilaku pelamar, small-area count
  models, zero-inflation, dan evaluasi interval.
- `docs/BACKTEST-FORMASI.md` — hasil uji fitur formasi 2024 dan rekomendasi
  model hybrid.
- `docs/ARSITEKTUR.md` — alur data termasuk estimasi Bayesian, kontrak URL
  `/formasi`, skema koordinat, prosedur Overpass/fallback, checklist validasi,
  dan integrasi logo/sosial.
- `data/README.md` — atribusi dataset wilayah, koordinat, dan rekap pelamar BKN.

## Atribusi

- Data peta & kantor pemerintah: © OpenStreetMap contributors (ODbL).
- Koordinat ibu kota fallback: emsifa/api-wilayah-indonesia v2 (BPS).
- Data formasi 2026: portal SSCASN BKN.
- Rekap pelamar 2026: rilis BKN yang dikutip media, dihimpun di
  `data/pelamar-bkn-2026.json`.
- Histori 2021/2024: PDF pengumuman resmi tiap instansi (formasi, hasil SKD, hasil akhir).
- Estimasi bukan angka resmi. Selalu cek pengumuman SSCASN.

# Radar CASN

Situs mobile-first untuk menjelajah peluang formasi CPNS 2026 menurut jurusan,
lokasi, dan estimasi persaingan. Dibangun dengan SvelteKit 3, Svelte 5, Bun, dan
Tailwind CSS 4, **GSAP** untuk animasi, dan **jsPDF** untuk unduhan PDF. Data agregat berasal dari **Scraping CASN**.

**Website:** https://radar-casn.vercel.app

## Halaman

| Rute | Isi |
|---|---|
| `/` | Hero, pencarian jurusan + lokasi, grafik ringkasan, instansi terbesar |
| `/formasi` | Daftar hasil dengan filter, sorting (termasuk jarak), tampilan kartu/tabel, dan pagination |
| `/formasi/[id]` | Detail formasi, kualifikasi, histori, dan SKD acuan |
| `/bandingkan` | Perbandingan 2–4 formasi side-by-side |
| `/instansi` | Ringkasan 23 instansi + histori 2021/2024 |
| `/tentang-data` | Sumber dataset, metode estimasi, geolokasi, disclaimer |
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

Perintah ini menjalankan tiga langkah:

1. `scripts/sync-snapshot.mjs` → `src/lib/casn-snapshot.ts`
2. `scripts/build-explorer-data.mjs` → `src/lib/data/*.json` dan `static/data/*.json`
3. `scripts/validate-data.mjs` → membandingkan hasil dengan `audit_summary.json`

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

## Uji dan build

```bash
bun run check
bun run build
bun run preview
```

## Identitas visual dan ikon PWA

Radar CASN memakai lencana 7 node dan wordmark horizontal arang Pitu Labs.
Pemakaian warna, tipografi, dan animasi dicatat di [panduan desain](design.md).
Setelah memperbarui `static/pitulabs-icon.png`, jalankan perintah berikut.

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

- `docs/DASAR-HUKUM.md` — rangkuman KepmenPANRB 674/2026 dan ambang batas SKD.
- `docs/MODEL-ESTIMASI.md` — hasil uji model estimasi alternatif dan keputusan model.
- `docs/ARSITEKTUR.md` — alur data, kontrak URL `/formasi`, skema koordinat,
  prosedur Overpass/fallback, checklist validasi, rencana logo/sosial.
- `data/README.md` — atribusi dataset wilayah dan koordinat.

## Atribusi

- Data peta & kantor pemerintah: © OpenStreetMap contributors (ODbL).
- Koordinat ibu kota fallback: emsifa/api-wilayah-indonesia v2 (BPS).
- Data formasi 2026: portal SSCASN BKN.
- Histori 2021/2024: PDF pengumuman resmi tiap instansi (formasi, hasil SKD, hasil akhir).
- Estimasi bukan angka resmi. Selalu cek pengumuman SSCASN.

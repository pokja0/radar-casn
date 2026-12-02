# Radar Formasi

Situs untuk menjelajah peluang formasi CPNS 2026 dari data resmi SSCASN BKN.
Tahap ini masih kerangka hello world: fokus pada fondasi SvelteKit + Bun,
GitHub, dan Vercel, dengan ringkasan angka CASN yang sudah tersinkron.

## Jalankan

```bash
bun install
bun run dev
```

Buka `http://localhost:5173`.

## Sinkron angka data

Angka di halaman berasal dari proyek `Scraping CASN` (folder saudara):

```bash
bun run sync:data
```

Perintah ini membaca `produk_lynk_id/clean_data/audit_summary.json` lalu menulis
ulang `src/lib/casn-snapshot.ts`. Bila foldernya bukan `../Scraping CASN`:

```bash
CASN_DIR="/path/ke/Scraping CASN" bun run sync:data
```

## Uji dan build

```bash
bun run check
bun run build
bun run preview
```

## Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Di Vercel: **Add New → Project**, import repo `radar-formasi`.
3. Framework terdeteksi **SvelteKit**; build `bun run build`, install
   `bun install` (Vercel membaca `bun.lock`).
4. Tidak perlu environment variable untuk tahap hello world.

Setelah proyek terhubung, setiap push ke `main` otomatis memicu deploy
produksi, dan branch lain mendapat preview URL. Jadi progres terbaru langsung
tampil di domain Vercel tanpa langkah manual.

Build Vercel tidak membaca folder `../Scraping CASN`, jadi snapshot angka harus
sudah di-commit sebelum push.

## Data

Seluruh data bersifat Non-PII (agregat). Sumber dan rincian pipeline ada di
`AGENTS.md` dan proyek `Scraping CASN`.

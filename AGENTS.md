# Radar Formasi

> Status: aktif · Terakhir diverifikasi: 2026-12-02

## Tujuan

Situs web publik untuk menjelajah peluang formasi CPNS 2026: instansi, jabatan,
jurusan, lokasi penempatan, dan estimasi persaingan. Proyek ini adalah
**konsumen data** dari proyek `../Scraping CASN`, bukan pipeline data.

Tahap sekarang: kerangka hello world (SvelteKit + Bun) yang sudah menampilkan
ringkasan angka CASN tersinkron, siap disambungkan ke GitHub dan Vercel.
Explorer penuh (filter, tabel, unduhan) belum dibangun.

## Stack

SvelteKit 3 + Svelte 5 (runes), TypeScript, Vite 8, Bun 1.4, adapter-vercel.
Runtime produksi di Vercel memakai Node.js; Bun hanya untuk development/build
lokal.

## Perintah

Jalankan dari root proyek (path berisi spasi, selalu kutip).

| Keperluan | Perintah | Catatan |
|---|---|---|
| Jalankan dev | `bun run dev` | Default `http://localhost:5173` |
| Cek tipe | `bun run check` | Harus 0 error sebelum commit |
| Build produksi | `bun run build` | Memakai adapter-vercel |
| Pratinjau hasil build | `bun run preview` | |
| Sinkron angka CASN | `bun run sync:data` | Butuh folder `../Scraping CASN` |
| Sinkron dari path lain | `CASN_DIR="/path/Scraping CASN" bun run sync:data` | |

## Struktur

```
src/routes/+page.svelte        # halaman hello world + ringkasan angka
src/routes/+layout.svelte      # favicon, meta, CSS global
src/lib/casn-snapshot.ts       # HASIL GENERATE, jangan edit manual
src/lib/styles/app.css         # token warna, komponen dasar
scripts/sync-snapshot.mjs      # pembaca audit_summary.json -> snapshot TS
vite.config.ts                 # konfigurasi SvelteKit + adapter-vercel
```

Tidak ada `svelte.config.js`: SvelteKit 3 menaruh opsi adapter di
`vite.config.ts` dalam `sveltekit({ adapter })`.

## Sumber data: proyek Scraping CASN

Semua angka berasal dari `../Scraping CASN` (Python 3.14 + R 4.6). Yang relevan:

- `produk_lynk_id/clean_data/audit_summary.json` — sumber tunggal angka situs.
- `produk_lynk_id/clean_data/ringkasan_instansi_2026.csv` — per instansi: kuota,
  gaji, rasio historis, estimasi pendaftar.
- `produk_lynk_id/clean_data/formasi_2026_enriched.csv` — 21.429 baris formasi
  (jabatan, jenis, lokasi, kualifikasi, estimasi gaji, sinyal peluang).
- `produk_lynk_id/clean_data/jurusan_x_formasi_2026.csv` — pemetaan jurusan
  (104 MB, jangan disalin ke repo ini).
- `produk_lynk_id/02_Aplikasi_Web_Interaktif/CASN_Formasi_Explorer.html` —
  Explorer lengkap lama (data di-gzip + base64). Bisa jadi acuan fitur.

Pipeline Scraping CASN: `scrape_casn.py` → `06` (Tukin/TPP) → `01` (ETL +
estimasi) → `02`/`03`/`04`/`05` (Excel, web, grafik, cover). Jangan jalankan
ulang pipeline dari proyek ini; cukup minta/pastikan hasilnya sudah baru.

Snapshot terverifikasi 2 Des 2026 (dari `audit_summary.json`):

- Live API: **22 instansi, 21.429 formasi, 132.498 kursi**, 3.094 jurusan unik,
  187.517 pemetaan jurusan × formasi.
- Resmi: **24 instansi, 154.052 kursi**; cakupan 86%.
- Belum tayang di API: Kemdiktisaintek (10.456 kursi) dan Kemenpora.
- Histori 2024: 45.154 formasi, 1.921.627 pelamar SKD, 123.274 lulus.

## Alur data

1. Scraping CASN menghasilkan `clean_data/` dan `audit_summary.json`.
2. `bun run sync:data` membaca JSON itu, memvalidasi field wajib, lalu menulis
   ulang `src/lib/casn-snapshot.ts` (bertipe, `satisfies CasnSnapshot`).
3. Halaman mengimpor `casnSnapshot` lewat alias `#lib`; angka diformat
   `Intl.NumberFormat('id-ID')`.
4. `bun run build` menghasilkan fungsi Vercel. Build Vercel **tidak** punya
   akses ke folder `../Scraping CASN`, jadi snapshot harus sudah di-commit.
5. Deploy: push ke GitHub → Vercel meng-import repo → build `bun run build`.
   Setelah proyek terhubung, setiap push ke `main` memicu deploy produksi;
   branch/PR lain mendapat preview URL.

## Konvensi

- Bahasa Indonesia ringkas untuk UI dan dokumentasi.
- Svelte 5 runes (`$props`, `$state`, `$derived`); jangan gaya Svelte 4.
- Satu sumber angka: `casnSnapshot`. Jangan menulis angka CASN langsung di
  komponen.
- Semua data yang tampil harus Non-PII (agregat), tidak boleh data pelamar.
- Alias impor `#lib/*` (package.json `imports` + tsconfig `paths`).
- Perubahan warna/tipe teks lewat token di `src/lib/styles/app.css`.

## Jebakan

- **`src/lib/casn-snapshot.ts` generated.** Edit `scripts/sync-snapshot.mjs`,
  lalu jalankan `bun run sync:data`. Jangan tambal angka manual.
- **`audit_summary.json` bisa lebih tua dari scrape terbaru.** Bandingkan
  `generated_at` dengan `scraped_at_utc` di `output/` Scraping CASN.
- **Jangan klaim cakupan 100%.** API baru memuat 22 dari 24 instansi sampai
  Kemdiktisaintek dan Kemenpora tayang.
- **Nama instansi 2026 tidak selalu sama dengan 2024** (Kemendukbangga vs BKKBN,
  Kemenkop vs Kemenkop UKM). Cocokkan lewat kode, bukan nama.
- **Folder proyek berisi spasi.** Selalu kutip path di shell; path default
  `sync:data` mengasumsikan folder saudara bernama `Scraping CASN`.
- **Jangan salin CSV besar** (`jurusan_x_formasi_2026.csv` 104 MB) ke repo.
  Untuk Explorer, ekstrak agregat yang dibutuhkan saja.
- **`adapter-auto` sudah diganti `adapter-vercel`.** Jangan mengembalikannya
  tanpa alasan; itu membuat build Vercel bergantung deteksi otomatis.
- **`scripts/*.mjs` tidak ikut `svelte-check`** karena `tsconfig.include` hanya
  `src` dan `vite.config.ts`. Uji skrip dengan menjalankannya langsung.
- **Data 2026 masih bergerak.** Saat dua instansi tayang, jalankan ulang
  pipeline Scraping CASN lalu `bun run sync:data`; jangan edit snapshot manual.

## Definition of done

- [ ] `bun run check` 0 error dan `bun run build` sukses.
- [ ] `bun run sync:data` dijalankan bila data Scraping CASN berubah.
- [ ] Angka di halaman sama dengan `audit_summary.json`.
- [ ] Tidak ada data PII atau CSV mentah besar yang masuk repo.
- [ ] `AGENTS.md` diperbarui bila perintah, struktur, atau alur data berubah.

## Pemeliharaan

Perbarui file ini pada perubahan yang sama bila:

- perintah jalankan/build/uji berubah;
- dependensi atau versi stack berubah;
- struktur folder atau alur data berubah;
- ditemukan jebakan baru.

Ubah baris `Terakhir diverifikasi` setiap kali memverifikasi ulang.

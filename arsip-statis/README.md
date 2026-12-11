# Arsip statis Radar CASN

Arsip ini berisi landing dan Explorer offline dalam format HTML mandiri. Situs utama Radar CASN tersedia di https://radar-casn.vercel.app.

## Build lokal

Jalankan dari root Radar CASN.

```bash
python3 arsip-statis/build.py
```

Tanggal snapshot dan angka ringkas landing memakai `audit_summary.json`. Skrip menyalin Explorer HTML yang dibangun oleh `scripts/03_build_interactive_explorer.py` di proyek saudara `Scraping CASN`. Landing memakai alias token `--pitu-*` dari `src/lib/identitas.css` (palet Pagi Cerah); Playfair Display dipakai khusus hero landing arsip. Plus Jakarta Sans berasal dari seri kampus di `Pitulabs`. Gunakan `CASN_DIR` atau `RADAR_BRAND_DIR` jika direktori sumber ada di lokasi lain.

## Berkas

| Path dari folder arsip | Isi |
|---|---|
| `template/` | Sumber landing, `_headers`, dan `robots.txt` |
| `dist/index.html` | Landing hasil build |
| `dist/app/index.html` | Explorer offline lengkap |
| `dist/aset/` | Logo, tangkapan layar, palet, dan font |

Buka `dist/index.html` untuk pratinjau. Untuk hosting statis, unggah isi `dist/` dengan `index.html` di akar hosting. Artefak `dist/` diabaikan Git. Arsip memakai data formasi Non-PII.

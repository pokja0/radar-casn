#!/usr/bin/env python3
"""Bangun landing arsip statis dan salin Explorer offline dari Scraping CASN."""

from __future__ import annotations

import json
import os
import shutil
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ARCHIVE_DIR = Path(__file__).resolve().parent
RADAR_DIR = ARCHIVE_DIR.parent
WORKSPACE = RADAR_DIR.parent
CASN_DIR = Path(os.environ.get("CASN_DIR", WORKSPACE / "Scraping CASN")).expanduser()
DESIGN_DIR = Path(os.environ.get(
    "RADAR_BRAND_DIR",
    WORKSPACE / "Pitulabs" / "Konten" / "Konten 4 - Formasi CPNS 2026 per Universitas",
)).expanduser()
PRODUCT_DIR = CASN_DIR / "produk_lynk_id"
CLEAN_DIR = PRODUCT_DIR / "clean_data"
EXPLORER_HTML = PRODUCT_DIR / "02_Aplikasi_Web_Interaktif" / "CASN_Formasi_Explorer.html"
SITE_TEMPLATE_DIR = ARCHIVE_DIR / "template"
SITE_DIR = ARCHIVE_DIR / "dist"
ASSET_DIR = SITE_DIR / "aset"

ASSETS = {
    "pitu-labs-icon.png": RADAR_DIR / "static" / "pitulabs-icon.png",
    "preview-explorer.png": PRODUCT_DIR / "04_Kit_Jualan_LynkID" / "preview_aplikasi_explorer.png",
    "identitas-pitu-labs.css": RADAR_DIR / "src" / "lib" / "identitas.css",
    "fonts/noto-sans-900.woff": RADAR_DIR / "src" / "lib" / "fonts" / "noto-sans-900.woff",
    "fonts/playfair-display-italic.woff2": RADAR_DIR / "src" / "lib" / "fonts" / "playfair-display-italic.woff2",
    "fonts/OFL.txt": RADAR_DIR / "src" / "lib" / "fonts" / "OFL.txt",
    "plus-jakarta-sans-latin-wght-normal.woff2": DESIGN_DIR / "assets" / "fonts" / "plus-jakarta-sans-latin-wght-normal.woff2",
    "OFL-Plus-Jakarta-Sans.txt": DESIGN_DIR / "assets" / "fonts" / "OFL-Plus-Jakarta-Sans.txt",
}

BULAN = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
]
BULAN_SINGKAT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]


def fmt_int(value: int) -> str:
    return f"{int(value):,}".replace(",", ".")


def main() -> None:
    if not EXPLORER_HTML.exists():
        raise SystemExit(
            f"Explorer belum dibangun: {EXPLORER_HTML}\n"
            "Jalankan python3 scripts/03_build_interactive_explorer.py dari Scraping CASN lebih dulu."
        )
    missing_assets = [str(source) for source in ASSETS.values() if not source.is_file()]
    if missing_assets:
        raise SystemExit("Aset arsip statis belum tersedia:\n" + "\n".join(missing_assets))

    audit = json.loads((CLEAN_DIR / "audit_summary.json").read_text(encoding="utf-8"))
    snapshot = datetime.strptime(audit["generated_at"], "%Y-%m-%d %H:%M:%S WITA")
    built = datetime.now(ZoneInfo("Asia/Makassar"))

    counts = audit["counts"]
    values = {
        "__SNAPSHOT_LABEL__": f"{snapshot.day} {BULAN[snapshot.month - 1]} {snapshot.year}",
        "__SNAPSHOT_SHORT__": f"{snapshot.day} {BULAN_SINGKAT[snapshot.month - 1]} {snapshot.year}",
        "__BUILT_LABEL__": (
            f"{built.day} {BULAN[built.month - 1]} {built.year}, "
            f"{built.hour:02d}.{built.minute:02d} WITA"
        ),
        "__INSTANSI__": fmt_int(counts["instansi_2026_live"]),
        "__FORMASI__": fmt_int(counts["formasi_2026_live"]),
        "__KURSI__": fmt_int(counts["kuota_2026_live"]),
        "__JURUSAN__": fmt_int(counts["jurusan_unik_2026"]),
        "__HISTORIS_INSTANSI__": fmt_int(counts["instansi_2024"]),
    }

    html = (SITE_TEMPLATE_DIR / "index.template.html").read_text(encoding="utf-8")
    for token, value in values.items():
        html = html.replace(token, value)
    leftover = [token for token in values if token in html]
    if leftover:
        raise SystemExit(f"Placeholder belum terisi: {', '.join(leftover)}")

    (SITE_DIR / "app").mkdir(parents=True, exist_ok=True)
    (SITE_DIR / "index.html").write_text(html, encoding="utf-8")
    shutil.copyfile(EXPLORER_HTML, SITE_DIR / "app" / "index.html")

    for name, source in ASSETS.items():
        destination = ASSET_DIR / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)

    for name in ("_headers", "robots.txt"):
        shutil.copyfile(SITE_TEMPLATE_DIR / name, SITE_DIR / name)
    shutil.copyfile(ARCHIVE_DIR / "README.md", SITE_DIR / "README.md")

    print(f"Generated {SITE_DIR / 'index.html'}")
    print(f"Copied    {SITE_DIR / 'app' / 'index.html'} ({EXPLORER_HTML.stat().st_size / 1e6:.1f} MB)")
    print(f"Snapshot  {values['__SNAPSHOT_LABEL__']} · {values['__INSTANSI__']} instansi · {values['__FORMASI__']} formasi")


if __name__ == "__main__":
    main()

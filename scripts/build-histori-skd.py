"""Agregat peserta dan skor SKD 2021 & 2024 untuk /instansi dan /fakta. Python standar."""
import csv
import json
import os
import re
from array import array
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
CASN = Path(os.environ.get("CASN_DIR", ROOT.parent / "Scraping CASN"))
RAW = CASN / "Hasil CPNS 2021 & 2024" / "_Data"
YEARS = ("2024", "2021")
MIN_SCORES = 20
TOP_N = 5

PREFIX_RE = re.compile(
    r"^(?:PELAKSANA(?: PEMULA)?/(PEMULA|TERAMPIL)|"
    r"(AHLI (?:PERTAMA|MUDA|MADYA|UTAMA)|ASISTEN AHLI|LEKTOR|TERAMPIL|PEMULA|MAHIR|PENYELIA))"
    r"\s*-\s*(.+)$"
)


def norm_jabatan(nama: str) -> str:
    s = " ".join(nama.upper().strip().split())
    m = PREFIX_RE.match(s)
    if m:
        jenjang = m.group(1) or m.group(2)
        return f"{m.group(3)} {jenjang}"
    return s


def norm_jenis(jenis: str) -> str:
    return jenis.strip().replace("PUTRA/PUTRI PAPUA DAN PAPUA BARAT", "PUTRA/PUTRI PAPUA")


def angka_int(val: str):
    return int(float(val)) if val else None


def build():
    agencies = {}
    with (RAW / "Funnel_Instansi.csv").open() as source:
        for row in csv.DictReader(source):
            if row["tahun"] not in YEARS:
                continue
            peserta = angka_int(row["peserta_skd"])
            kebutuhan = angka_int(row["jumlah_formasi"])
            pg = angka_int(row["lulus_ambang_batas"])
            lulus_pg = pg if (peserta is not None and pg is not None and 0 <= pg <= peserta) else None
            agencies[row["tahun"], row["instansi_key"]] = {
                "nama": row["instansi_nama"],
                "peserta": peserta,
                "kebutuhan": kebutuhan,
                "lulusPg": lulus_pg,
            }

    scores = defaultdict(lambda: array("H"))
    counts = Counter()
    pg_counts = Counter()
    jobs = {}
    with (RAW / "Funnel_Formasi.csv").open() as source:
        for row in csv.DictReader(source):
            key = tuple(row[k].strip() for k in ("tahun", "instansi_key", "formasi_key", "jenis_formasi"))
            if all(key) and row["jabatan"].strip() not in ("", "-"):
                jobs[key] = row["jabatan"].strip(), row["lokasi"].strip()

    job_scores = defaultdict(lambda: array("H"))
    # Sumber telah mendeduplikasi peserta. Baca hanya kolom kelompok, status, dan skor (Non-PII).
    with (RAW / "Detail_SKD.csv").open() as source:
        reader = csv.reader(source)
        header = next(reader)
        columns = [
            header.index(k)
            for k in (
                "tahun",
                "instansi_key",
                "formasi_key",
                "jenis_formasi",
                "keterangan",
                "total",
                "jabatan",
                "lokasi",
            )
        ]
        for row in reader:
            year, agency, form, kind, status, total, title, location = (row[i].strip() for i in columns)
            inst = year, agency
            if inst not in agencies:
                continue
            key = year, agency, form, kind
            if form and form != "-" and kind:
                job, unit = jobs.get(key, ("", ""))
                if not job or job == "-":
                    job = title
                if not unit or unit == "-":
                    unit = location
                jobs[key] = job, unit
                counts[key] += 1
                if status in ("P", "P/L"):
                    pg_counts[key] += 1
            if total and status not in ("TH", "DIS", "TMS"):
                value = float(total)
                if value.is_integer() and 0 < value <= 550:
                    scores[inst].append(int(value))
                    if key in jobs:
                        job_scores[key].append(int(value))

    rank = {}
    job_groups = defaultdict(lambda: [0, 0, array("H")])
    for inst, item in agencies.items():
        values = scores[inst]
        item.update(n=len(values), median=median(values) if len(values) >= MIN_SCORES else None)

    def top(rows, metric):
        eligible = [r for r in rows if r[metric] is not None]
        return sorted(eligible, key=lambda r: (-r[metric], -r["n"], r["nama"]))[:TOP_N]

    for year in YEARS:
        insts = [v for (y, _), v in agencies.items() if y == year]
        forms = []
        for key, n in counts.items():
            y, agency, _, kind = key
            if y != year:
                continue
            title, location = jobs[key]
            values = job_scores[key]
            pg = pg_counts[key]
            if not title or title == "-":
                title = "Formasi " + key[2]
            elif agency.startswith(("1", "2", "3", "4")):
                group = job_groups[agency, year, norm_jabatan(title), norm_jenis(kind)]
                group[0] += n
                group[1] += pg
                group[2].extend(values)
            forms.append(
                {
                    "nama": title,
                    "lokasi": location,
                    "jenis": kind,
                    "kode": key[2],
                    "instansi": agencies[y, agency]["nama"],
                    "peserta": n,
                    "lulusPg": pg,
                    "n": len(values),
                    "median": median(values) if len(values) >= MIN_SCORES else None,
                }
            )
        rank[year] = {
            "pesertaInstansi": top(insts, "peserta"),
            "medianInstansi": top(insts, "median"),
            "pesertaFormasi": top(forms, "peserta"),
            "medianFormasi": top(forms, "median"),
            "jumlahInstansi": len(insts),
            "jumlahFormasi": len(forms),
        }

    history = defaultdict(dict)
    for (year, key), data in agencies.items():
        if key.startswith(("1", "2", "3", "4")):
            history[key][year] = data

    groups = defaultdict(lambda: defaultdict(dict))
    for (agency, year, title, kind), (count, pg, values) in job_groups.items():
        groups[agency][year][title + "|" + kind] = [
            count,
            pg,
            len(values),
            median(values) if len(values) >= MIN_SCORES else None,
        ]
    output = ROOT / "src/lib/data/histori-jabatan.json"
    output.write_text(json.dumps(groups, ensure_ascii=False, separators=(",", ":")) + "\n")
    return {"minSkor": MIN_SCORES, "peringkat": rank, "instansi": history}


if __name__ == "__main__":
    output = ROOT / "src/lib/data/histori-skd.json"
    output.write_text(json.dumps(build(), ensure_ascii=False, separators=(",", ":")) + "\n")

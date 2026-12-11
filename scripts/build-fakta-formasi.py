#!/usr/bin/env python3
"""Bangun agregat halaman /fakta dari data CASN 2021 & 2024.

Sumber: ../Scraping CASN (formasi_unik_2024, fitur_formasi_2024,
instansi_2021_2024, Funnel_*, Detail_SKD.parquet). Output Non-PII:
src/lib/data/fakta-formasi.json. Butuh pandas + pyarrow + scipy.

    python3 scripts/build-fakta-formasi.py
    CASN_DIR="/path/Scraping CASN" python3 scripts/build-fakta-formasi.py
"""
import json, os, re, sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import pyarrow.parquet as pq
from scipy.stats import spearmanr

ROOT = Path(__file__).resolve().parent.parent
CASN = Path(os.environ.get('CASN_DIR', ROOT.parent / 'Scraping CASN'))
CLEAN = CASN / 'produk_lynk_id' / 'clean_data'
RAW = CASN / 'Hasil CPNS 2021 & 2024' / '_Data'
OUT = ROOT / 'src' / 'lib' / 'data' / 'fakta-formasi.json'

# TPT Agustus per provinsi (BPS, via SIMREG Bappenas).
TPT = {
    2024: {'ACEH':5.75,'SUMATERA UTARA':5.60,'SUMATERA BARAT':5.75,'RIAU':3.70,'JAMBI':4.48,'SUMATERA SELATAN':3.86,'BENGKULU':3.11,'LAMPUNG':4.19,'KEPULAUAN BANGKA BELITUNG':4.63,'KEPULAUAN RIAU':6.39,'DKI JAKARTA':6.21,'JAWA BARAT':6.75,'JAWA TENGAH':4.78,'DI YOGYAKARTA':3.48,'JAWA TIMUR':4.19,'BANTEN':6.68,'BALI':1.79,'NUSA TENGGARA BARAT':2.73,'NUSA TENGGARA TIMUR':3.02,'KALIMANTAN BARAT':4.86,'KALIMANTAN TENGAH':4.01,'KALIMANTAN SELATAN':4.20,'KALIMANTAN TIMUR':5.14,'KALIMANTAN UTARA':3.90,'SULAWESI UTARA':5.85,'SULAWESI TENGAH':2.94,'SULAWESI SELATAN':4.19,'SULAWESI TENGGARA':3.09,'GORONTALO':3.13,'SULAWESI BARAT':2.68,'MALUKU':6.11,'MALUKU UTARA':4.03,'PAPUA BARAT':4.13,'PAPUA BARAT DAYA':6.48,'PAPUA':6.48,'PAPUA SELATAN':4.05,'PAPUA TENGAH':2.75,'PAPUA PEGUNUNGAN':1.32},
    2021: {'ACEH':6.30,'SUMATERA UTARA':6.33,'SUMATERA BARAT':6.52,'RIAU':4.42,'JAMBI':5.09,'SUMATERA SELATAN':4.98,'BENGKULU':3.65,'LAMPUNG':4.69,'KEPULAUAN BANGKA BELITUNG':5.03,'KEPULAUAN RIAU':9.91,'DKI JAKARTA':8.50,'JAWA BARAT':9.82,'JAWA TENGAH':5.95,'DI YOGYAKARTA':4.56,'JAWA TIMUR':5.74,'BANTEN':8.98,'BALI':5.37,'NUSA TENGGARA BARAT':3.01,'NUSA TENGGARA TIMUR':3.77,'KALIMANTAN BARAT':5.82,'KALIMANTAN TENGAH':4.53,'KALIMANTAN SELATAN':4.95,'KALIMANTAN TIMUR':6.83,'KALIMANTAN UTARA':4.58,'SULAWESI UTARA':7.06,'SULAWESI TENGAH':3.75,'SULAWESI SELATAN':5.72,'SULAWESI TENGGARA':3.92,'GORONTALO':3.01,'SULAWESI BARAT':3.13,'MALUKU':6.93,'MALUKU UTARA':4.71,'PAPUA BARAT':5.84,'PAPUA':3.33},
}

def r1(x):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else round(float(x), 1)

BIN_KUOTA = ([0, 1, 3, 9, 19, 49, 1e9], ['1', '2–3', '4–9', '10–19', '20–49', '50+'])

def cakupan_ok(per_formasi, funnel, tahun):
    fi = funnel[funnel.tahun == tahun].groupby('instansi_key').peserta_skd.first()
    cov = per_formasi.groupby('instansi_key').pelamar.sum() / fi.reindex(per_formasi.instansi_key.unique())
    return set(cov[(cov > 0.9) & (cov < 1.1)].index)

def within(df, kol='rasio'):
    df = df.assign(b3=pd.cut(df.kuota, [0, 1, 9, 1e9], labels=['1', '2-9', '10+']))
    g = df.groupby(['grp', 'b3'], observed=True)[kol].median().unstack()
    hasil = {}
    for a, b in [('1', '2-9'), ('1', '10+')]:
        if a in g and b in g:
            x = g[[a, b]].dropna()
            hasil[f'{a}_vs_{b}'] = {'grup': int(len(x)), 'persenLebihSepi': r1((x[a] < x[b]).mean() * 100),
                                    'persenSama': r1((x[a] == x[b]).mean() * 100),
                                    'medA': r1(x[a].median()), 'medB': r1(x[b].median())}
    return hasil

def main():
    funnel = pd.read_csv(RAW / 'Funnel_Instansi.csv', dtype={'instansi_key': str})
    u = pd.read_csv(CLEAN / 'formasi_unik_2024.csv', dtype={'instansi_key': str}, low_memory=False)
    f = pd.read_csv(CLEAN / 'fitur_formasi_2024.csv').drop_duplicates('id_formasi')
    u = u.merge(f[['id_formasi', 'kuota', 'kelas', 'n_lokasi', 'total_kuota_jabatan', 'jumlah_prodi', 'prodi_eksklusif']]
                .rename(columns={'id_formasi': 'formasi_key'}), on='formasi_key', how='left')
    d = u[u.pelamar_skd.notna() & (u.kuota > 0)].rename(columns={'pelamar_skd': 'pelamar'}).copy()
    d = d[d.instansi_key.isin(cakupan_ok(d, funnel, 2024))]
    d = d[d.daftar_jenis_formasi == 'UMUM'].copy()
    d['rasio'] = d.pelamar / d.kuota
    d['peluang'] = d.lulus_akhir / d.pelamar * 100
    d['pgKursi'] = d.lulus_pg_skd / d.kuota
    d['grp'] = d.instansi_key + '|' + d.jabatan_norm
    d['bin'] = pd.cut(d.kuota, BIN_KUOTA[0], labels=BIN_KUOTA[1])

    kuota24 = []
    for b, g in d.groupby('bin', observed=True):
        kuota24.append({'bin': b, 'formasi': int(len(g)), 'kursi': int(g.kuota.sum()), 'medRasio': r1(g.rasio.median()),
                        'p25': r1(g.rasio.quantile(.25)), 'p75': r1(g.rasio.quantile(.75)),
                        'medPelamar': r1(g.pelamar.median()), 'p90Pelamar': r1(g.pelamar.quantile(.9)),
                        'peluang': r1(g.peluang.median()), 'pgKursi': r1(g.pgKursi.median()),
                        'skdMinSkb': r1(g.skor_skd_min_skb.median()), 'skdMedLulus': r1(g.skor_skd_med_lulus.median())})

    # 2021: hitung pelamar per formasi dari detail SKD (hanya hitungan, Non-PII).
    t = pq.read_table(RAW / 'Detail_SKD.parquet', columns=['tahun', 'instansi_key', 'formasi_key', 'jenis_formasi', 'jabatan']).to_pandas()
    t = t[t.tahun == '2021']
    p = t.groupby('formasi_key').agg(pelamar=('jabatan', 'size'), instansi_key=('instansi_key', 'first'), jab=('jabatan', 'first'),
                                     jenis=('jenis_formasi', lambda s: '|'.join(sorted(set(s.dropna())))))
    ff = pd.read_csv(RAW / 'Funnel_Formasi.csv', dtype={'instansi_key': str})
    ff = ff[ff.tahun == 2021].groupby('formasi_key').agg(kuota=('jumlah_formasi', 'sum'), lulus=('lulus_akhir', 'sum'))
    m = p.join(ff, how='inner')
    m = m[m.kuota > 0]
    m = m[m.instansi_key.isin(cakupan_ok(m, funnel, 2021))]
    m = m[m.jenis == 'UMUM'].copy()
    m['rasio'] = m.pelamar / m.kuota
    m['grp'] = m.instansi_key + '|' + m.jab
    m['bin'] = pd.cut(m.kuota, BIN_KUOTA[0], labels=BIN_KUOTA[1])
    kuota21 = [{'bin': b, 'formasi': int(len(g)), 'medRasio': r1(g.rasio.median()), 'medPelamar': r1(g.pelamar.median())}
               for b, g in m.groupby('bin', observed=True)]

    # Prodi
    d['pb'] = pd.cut(d.jumlah_prodi, [0, 1, 2, 5, 10, 25, 1e9], labels=['1', '2', '3–5', '6–10', '11–25', '>25'])
    prodi = [{'bin': b, 'formasi': int(len(g)), 'medRasio': r1(g.rasio.median()), 'medPelamar': r1(g.pelamar.median())}
             for b, g in d.groupby('pb', observed=True)]
    prodi1 = [{'bin': b, 'formasi': int(len(g)), 'medRasio': r1(g.rasio.median())}
              for b, g in d[d.kuota == 1].groupby('pb', observed=True)]

    # Lokasi: jabatan yang sama dipecah ke berapa formasi dalam satu instansi
    d['nl'] = pd.cut(d.n_lokasi, [0, 1, 3, 9, 1e9], labels=['1 (tidak dipecah)', '2–3', '4–9', '10+'])
    lokasi = [{'bin': b, 'formasi': int(len(g)), 'medRasio': r1(g.rasio.median())} for b, g in d.groupby('nl', observed=True)]

    eks = {k: {'formasi': int(len(g)), 'medRasio': r1(g.rasio.median()), 'medPelamar': r1(g.pelamar.median())}
           for k, g in d.groupby(np.where(d.prodi_eksklusif > 0, 'ya', 'tidak'))}
    kelas = {k: {'formasi': int(len(g)), 'medRasio': r1(g.rasio.median())} for k, g in d.groupby('kelas') if k in ('fungsional', 'pelaksana')}

    jabatan = []
    for label, pola in [('Pengadaan Barang/Jasa', 'PENGADAAN'), ('Auditor', 'AUDITOR'), ('Analis Kebijakan', 'ANALIS KEBIJAKAN'),
                        ('Perencana', 'PERENCANA'), ('Statistisi', 'STATISTISI'), ('Perawat', 'PERAWAT'),
                        ('Arsiparis', 'ARSIPARIS'), ('Pranata Komputer', 'PRANATA KOMPUTER'), ('Dokter', 'DOKTER')]:
        g = d[d.jabatan_norm.str.contains(pola, na=False)]
        jabatan.append({'nama': label, 'formasi': int(len(g)), 'medRasio': r1(g.rasio.median())})

    ins = pd.read_csv(CLEAN / 'instansi_2021_2024.csv', dtype={'instansi_key': str})
    ins = ins[ins.rasio_saingan_skd.notna() & (ins.jumlah_formasi > 0)]
    nasional = {int(t_): r1(g.peserta_skd.sum() / g.jumlah_formasi.sum()) for t_, g in ins.groupby('tahun')}
    fav = []
    for label, nama in [('BPK', 'Badan Pemeriksa Keuangan'), ('BPKP', 'Badan Pengawasan Keuangan dan Pembangunan'),
                        ('Kemenkeu', 'Kementerian Keuangan'), ('Pemprov Jabar', 'Pemerintah Provinsi Jawa Barat'),
                        ('Kementerian ESDM', 'Kementerian Energi dan Sumber Daya Mineral'),
                        ('Kejaksaan Agung', 'Kejaksaan Agung'), ('Mahkamah Agung', 'Mahkamah Agung RI')]:
        row = {'nama': label}
        for t_ in (2021, 2024):
            x = ins[(ins.tahun == t_) & (ins.instansi_nama == nama)]
            row[str(t_)] = r1(x.rasio_saingan_skd.iloc[0]) if len(x) else None
        fav.append(row)

    # Pengangguran provinsi vs persaingan Pemda
    wil = pd.read_csv(ROOT / 'data' / 'wilayah-kota.csv', dtype={'id': str, 'province_id': str})
    prov_nama = {p_['id']: p_['name'] for p_ in json.load(open(ROOT / 'data' / 'provinsi.json'))}
    norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^A-Z ]', '', s.upper())).strip()
    wil['n'] = wil.name.map(norm)
    alias = {'DAERAH KHUSUS IBUKOTA JAKARTA': 'DKI JAKARTA', 'KEP BANGKA BELITUNG': 'KEPULAUAN BANGKA BELITUNG',
             'NTB': 'NUSA TENGGARA BARAT', 'NTT': 'NUSA TENGGARA TIMUR', 'DAERAH ISTIMEWA YOGYAKARTA': 'DI YOGYAKARTA'}
    manual = {'Pemerintah Daerah D I Yogyakarta': 'DI YOGYAKARTA', 'Pemerintah Kab. Batubara': 'SUMATERA UTARA',
              'Pemerintah Kab. Gunung Kidul': 'DI YOGYAKARTA', 'Pemerintah Kab. Limapuluh Kota': 'SUMATERA BARAT',
              'Pemerintah Kab. Pangkajene dan Kepulauan': 'SULAWESI SELATAN', 'Pemerintah Kab. Pohuwato': 'GORONTALO',
              'Pemerintah Kab. Toba Samosir': 'SUMATERA UTARA', 'Pemerintah Kota Parepare': 'SULAWESI SELATAN',
              'Pemerintah Kota Tanjungpinang': 'KEPULAUAN RIAU'}
    def provinsi(nama):
        if nama in manual:
            return manual[nama]
        n = nama.replace('Pemerintah ', '')
        if n.startswith('Provinsi '):
            q = norm(n[9:])
            return alias.get(q, q)
        if n.startswith('Aceh'):
            return 'ACEH'
        kota = n.startswith('Kota ')
        q = norm(re.sub(r'^(Kab\.|Kota|Kabupaten)\s*', '', n)).replace('KEP ', 'KEPULAUAN ')
        c = wil[wil.n.isin([q, 'KOTA ' + q] if kota else [q])]
        if kota and c.n.str.startswith('KOTA').any():
            c = c[c.n.str.startswith('KOTA')]
        if len(c) == 0:
            c = wil[wil.n.str.replace('KOTA ', '') == q]
        return alias.get(prov_nama.get(c.province_id.iloc[0]), prov_nama.get(c.province_id.iloc[0])) if len(c) else None
    pengangguran = {}
    for t_, batas in [(2021, [0, 4.5, 6, 99]), (2024, [0, 3.5, 5, 99])]:
        pm = ins[(ins.tahun == t_) & (ins.tipe_instansi == 'Pemda')].copy()
        pm['tpt'] = pm.instansi_nama.map(provinsi).map(TPT[t_])
        pm = pm[pm.tpt.notna()]
        rho, pv = spearmanr(pm.tpt, pm.rasio_saingan_skd)
        c = lambda v: str(v).replace('.', ',')
        lab = [f'< {c(batas[1])}%', f'{c(batas[1])}–{c(batas[2])}%', f'> {c(batas[2])}%']
        pm['tb'] = pd.cut(pm.tpt, batas, labels=lab)
        pengangguran[str(t_)] = {'pemda': int(len(pm)), 'rho': round(float(rho), 2), 'p': round(float(pv), 2),
                                 'kelompok': [{'bin': b, 'pemda': int(len(g)), 'medRasio': r1(g.rasio_saingan_skd.median())}
                                              for b, g in pm.groupby('tb', observed=True)]}


    # Kekuatan pesaing: rata-rata median SKD prodi pelamar (profil nasional per prodi).
    prof = pd.read_csv(CLEAN / 'profil_jurusan_2024.csv')
    skd_prodi = prof.set_index('pendidikan').med_skd_pelamar
    def kekuatan(teks):
        if not isinstance(teks, str):
            return np.nan
        tot = w = 0
        for mm in re.finditer(r'([^;|]+?)\s*\((\d+)\)', teks):
            nama, c = mm.group(1).strip(), int(mm.group(2))
            if nama in skd_prodi.index and not np.isnan(skd_prodi[nama]):
                tot += skd_prodi[nama] * c; w += c
        return tot / w if w else np.nan
    d['kuat'] = d.top_jurusan_pelamar.map(kekuatan)
    x = d.dropna(subset=['kuat', 'skor_skd_min_skb'])
    x = x[x.pelamar >= 3 * x.kuota].copy()
    x['kb'] = pd.qcut(x.kuat, 4, labels=['Paling lemah', 'Agak lemah', 'Agak kuat', 'Paling kuat'])
    rho_k, _ = spearmanr(x.kuat, x.skor_skd_min_skb)
    xs = x[(x.rasio > 6) & (x.rasio <= 12)]
    pesaing = {
        'formasi': int(len(x)), 'rho': round(float(rho_k), 2),
        'kuartil': [{'bin': b, 'formasi': int(len(g)), 'skdMinSkb': r1(g.skor_skd_min_skb.median()), 'medRasio': r1(g.rasio.median())}
                    for b, g in x.groupby('kb', observed=True)],
        'rasioSetara': [{'bin': b, 'formasi': int(len(g)), 'skdMinSkb': r1(g.skor_skd_min_skb.median())}
                        for b, g in xs.groupby('kb', observed=True)],
    }
    rumpun = []
    for nama, g in prof.groupby('rumpun_ilmu'):
        if g.pelamar_skd.sum() < 20000:
            continue
        rumpun.append({'nama': nama, 'pelamar': int(g.pelamar_skd.sum()),
                       'medSkd': r1((g.med_skd_pelamar * g.pelamar_skd).sum() / g.pelamar_skd.sum()),
                       'lolosAmbang': r1(g.lulus_pg.sum() / g.pelamar_skd.sum() * 100)})
    rumpun.sort(key=lambda r: -r['medSkd'])
    jenjang = []
    for nama, label in [('SLTA/SMA/SMK', 'SMA/SMK'), ('D-III', 'D-III'), ('D-IV', 'D-IV'), ('S-1', 'S-1'), ('Profesi', 'Profesi'), ('S-2/Spesialis', 'S-2/Spesialis')]:
        g = prof[prof.jenjang == nama]
        jenjang.append({'nama': label, 'pelamar': int(g.pelamar_skd.sum()), 'lulus': int(g.lulus_akhir_fin.sum()),
                        'winRate': r1(g.lulus_akhir_fin.sum() / g.pelamar_skd.sum() * 100)})
    besar = prof[prof.pelamar_skd >= 3000].assign(win=lambda t: t.lulus_akhir_fin / t.pelamar_skd * 100)
    def rapikan(n):
        t = n.title()
        for a, b in [(' Dan ', ' dan '), ('Pgmi', 'PGMI'), ('Pgsd', 'PGSD'), ('Smk', 'SMK'), ('D-Iii', 'D-III'), ("Qur'An", "Qur'an")]:
            t = t.replace(a, b)
        return t
    prodiWin = {
        'atas': [{'nama': rapikan(r.pendidikan), 'pelamar': int(r.pelamar_skd), 'winRate': r1(r.win), 'medSkd': r1(r.med_skd_pelamar)} for r in besar.nlargest(5, 'win').itertuples()],
        'bawah': [{'nama': rapikan(r.pendidikan), 'pelamar': int(r.pelamar_skd), 'winRate': r1(r.win), 'medSkd': r1(r.med_skd_pelamar)} for r in besar.nsmallest(5, 'win').itertuples()],
        'minPelamar': 3000,
    }

    # Konsistensi histori: jabatan vs instansi, 2021 -> 2024
    jb = pd.read_csv(CLEAN / 'jabatan_2021_vs_2024.csv').dropna(subset=['rasio_2021', 'rasio_2024'])
    jb = jb[(jb.kuota_2021 >= 10) & (jb.kuota_2024 >= 10)].copy()
    rho_j, _ = spearmanr(jb.rasio_2021, jb.rasio_2024)
    jb['t'] = pd.qcut(jb.rasio_2021, 3, labels=['Sepi di 2021', 'Sedang di 2021', 'Ramai di 2021'])
    hh = pd.read_csv(CLEAN / 'head_to_head_instansi_2021_2024.csv')
    hh = hh[hh.ada_di_kedua_tahun == True].dropna(subset=['rasio_saingan_2021', 'rasio_saingan_2024']).copy()
    rho_i, p_i = spearmanr(hh.rasio_saingan_2021, hh.rasio_saingan_2024)
    hh['t'] = pd.qcut(hh.rasio_saingan_2021, 3, labels=['Sepi di 2021', 'Sedang di 2021', 'Ramai di 2021'])
    histori = {
        'jabatan': {'n': int(len(jb)), 'rho': round(float(rho_j), 2),
                    'kelompok': [{'bin': b, 'n': int(len(g)), 'med2024': r1(g.rasio_2024.median())} for b, g in jb.groupby('t', observed=True)]},
        'instansi': {'n': int(len(hh)), 'rho': round(float(rho_i), 2), 'p': round(float(p_i), 2),
                     'kelompok': [{'bin': b, 'n': int(len(g)), 'med2024': r1(g.rasio_saingan_2024.median())} for b, g in hh.groupby('t', observed=True)]},
    }
    kosong = u[u.kuota > 0]
    kursiKosong = {'kosong': int(kosong.sisa_kuota_kosong.sum()), 'total': int(kosong.kuota.sum()),
                   'persen': r1(kosong.sisa_kuota_kosong.sum() / kosong.kuota.sum() * 100)}

    fn = funnel.groupby('tahun')[['peserta_skd', 'hadir_skd', 'lulus_ambang_batas']].sum()
    saringan = {str(t_): {'peserta': int(r.peserta_skd), 'hadir': int(r.hadir_skd), 'lulusAmbang': int(r.lulus_ambang_batas),
                          'persenHadir': r1(r.hadir_skd / r.peserta_skd * 100),
                          'persenLulusAmbang': r1(r.lulus_ambang_batas / r.peserta_skd * 100)} for t_, r in fn.iterrows()}

    out = {
        'dibuat': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
        'cakupan': {
            '2024': {'formasi': int(len(d)), 'instansi': int(d.instansi_key.nunique()), 'pelamar': int(d.pelamar.sum()), 'kursi': int(d.kuota.sum())},
            '2021': {'formasi': int(len(m)), 'instansi': int(m.instansi_key.nunique()), 'pelamar': int(m.pelamar.sum()), 'kursi': int(m.kuota.sum())},
        },
        'kuota2024': kuota24, 'kuota2021': kuota21,
        'sejenis': {'2024': within(d), '2021': within(m), 'skdMinSkb2024': within(d.dropna(subset=['skor_skd_min_skb']), 'skor_skd_min_skb')},
        'prodi': prodi, 'prodi1Kursi': prodi1, 'lokasi': lokasi, 'eksklusif': eks, 'kelas': kelas,
        'jabatan': jabatan, 'jabatanSemua': r1(d.rasio.median()),
        'instansi': fav, 'nasional': nasional,
        'pengangguran': pengangguran, 'saringan': saringan,
        'pesaing': pesaing, 'rumpun': rumpun, 'jenjang': jenjang, 'prodiWin': prodiWin,
        'histori': histori, 'kebutuhanKosong': kursiKosong,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(f'Tulis {OUT} ({OUT.stat().st_size} byte)')

if __name__ == '__main__':
    sys.exit(main())

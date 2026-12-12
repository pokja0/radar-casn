#!/usr/bin/env node
/**
 * Hitung manual estimasi Bayesian untuk SATU instansi, langkah demi langkah.
 *
 * Tujuannya belajar, bukan produksi. Rumusnya sama dengan
 * scripts/build-estimasi-bayes.mjs, tapi setiap angka antara dicetak
 * supaya bisa dicocokkan dengan penjelasan di 03-belajar-estimasi-bayes.md.
 *
 * Pemakaian (dari root repo):
 *   node datathon-bkn/contoh/hitung-manual.mjs                       # default BPS
 *   node datathon-bkn/contoh/hitung-manual.mjs "Kementerian Pertanian"
 *
 * Skrip ini hanya MEMBACA data, tidak menulis apa pun.
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const baca = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const pelamar = baca('data/pelamar-bkn-2026.json');
const instansiList = baca('src/lib/data/instansi.json');

const nama = process.argv[2] ?? 'Badan Pusat Statistik';
const inst = instansiList.find((i) => i.nama === nama);
if (!inst) {
	console.error(`Instansi "${nama}" tidak ada. Pilihan:\n- ` + instansiList.map((i) => i.nama).join('\n- '));
	process.exit(1);
}

// Parameter (sama dengan skrip produksi)
const Z70 = 1.0364, Z80 = 1.2816;
const R_SKD = 0.65, SD_LOG_R = 0.15;
const K_PRIOR = { mean: 1.2, sd: 0.3 };
const SD_KURVA_INSTANSI = 0.35, SD_OBS = 0.06, SD_EKSTRAPOLASI = 0.12;

const f = (x, d = 3) => Number(x).toFixed(d);
const ribu = (x) => Math.round(x).toLocaleString('id-ID');
const judul = (s) => console.log(`\n=== ${s} ===`);

const buka = Date.parse(pelamar.jadwal.buka);
const tutup = Date.parse(pelamar.jadwal.tutup);
const tauOf = (w) => Math.min(1, Math.max(1e-3, (Date.parse(w) - buka) / (tutup - buka)));
const rilis = [...pelamar.rilis].sort((a, b) => Date.parse(a.waktu) - Date.parse(b.waktu));

console.log(`Instansi: ${inst.nama} · kuota 2026 = ${ribu(inst.kuota)} kursi`);

// ---------------------------------------------------------------- LANGKAH 1
judul('Langkah 1 · Waktu dinormalkan menjadi tau (0 = buka, 1 = tutup)');
for (const r of rilis) {
	const t = tauOf(r.waktu);
	console.log(`  ${r.waktu}  tau = ${f(t)}  log(tau) = ${f(Math.log(t))}  total pelamar = ${ribu(r.totalPelamar)}`);
}

// ---------------------------------------------------------------- LANGKAH 2
judul('Langkah 2 · Kurva nasional log C = log N + k·log tau (regresi Bayesian 2 parameter)');
const totalPriorSkd = instansiList.reduce((s, i) => s + (i.priorBase ?? 0), 0);
const prior2 = { a: Math.log(totalPriorSkd / R_SKD), varA: 1, k: K_PRIOR.mean, varK: K_PRIOR.sd ** 2 };
console.log(`  Prior: log N ~ Normal(${f(prior2.a)}, 1²)  → N ≈ ${ribu(Math.exp(prior2.a))} (prior model historis / r)`);
console.log(`         k     ~ Normal(${prior2.k}, ${K_PRIOR.sd}²)  (bentuk kurva 2024)`);
// Presisi = kebalikan ragam. Posterior presisi = presisi prior + X'X/σ².
let P = [[1 / prior2.varA, 0], [0, 1 / prior2.varK]];
let b = [prior2.a / prior2.varA, prior2.k / prior2.varK];
for (const r of rilis) {
	const x = Math.log(tauOf(r.waktu)), y = Math.log(r.totalPelamar), w = 1 / SD_OBS ** 2;
	P = [[P[0][0] + w, P[0][1] + w * x], [P[1][0] + w * x, P[1][1] + w * x * x]];
	b = [b[0] + w * y, b[1] + w * x * y];
}
const det = P[0][0] * P[1][1] - P[0][1] * P[1][0];
const C = [[P[1][1] / det, -P[0][1] / det], [-P[1][0] / det, P[0][0] / det]];
const aPost = C[0][0] * b[0] + C[0][1] * b[1];
const kPost = C[1][0] * b[0] + C[1][1] * b[1];
console.log(`  Posterior: k = ${f(kPost, 2)} ± ${f(Math.sqrt(C[1][1]), 2)},  log N = ${f(aPost)} ± ${f(Math.sqrt(C[0][0]))}`);
const sdTot = Math.sqrt(C[0][0] + SD_EKSTRAPOLASI ** 2);
console.log(`  Proyeksi total pelamar saat tutup ≈ ${ribu(Math.exp(aPost))}` +
	` (80%: ${ribu(Math.exp(aPost - Z80 * sdTot))} – ${ribu(Math.exp(aPost + Z80 * sdTot))})`);

// ---------------------------------------------------------------- LANGKAH 3
judul('Langkah 3 · Prior instansi (dari model historis)');
const s0 = Math.log(inst.priorHigh / inst.priorLow) / (2 * Z70);
const mu0 = Math.log(inst.priorBase / R_SKD);
const var0 = s0 ** 2 + SD_LOG_R ** 2;
console.log(`  Model historis (skala peserta SKD): low ${ribu(inst.priorLow)}, base ${ribu(inst.priorBase)}, high ${ribu(inst.priorHigh)}`);
console.log(`  sd dari rentang 70%: ln(high/low)/(2·${Z70}) = ${f(s0)}`);
console.log(`  Ubah ke skala pelamar: base / r = ${ribu(inst.priorBase)} / ${R_SKD} = ${ribu(inst.priorBase / R_SKD)}`);
console.log(`  Prior log N_i ~ Normal(${f(mu0)}, ${f(Math.sqrt(var0))}²)   [ragam ditambah ketidakpastian r]`);

// ---------------------------------------------------------------- LANGKAH 4
judul('Langkah 4 · Data: rilis BKN terakhir untuk instansi ini');
const rilisInst = rilis.filter((r) => r.instansi[inst.nama]?.pelamar > 0);
if (!rilisInst.length) {
	console.log('  Tidak ada data rilis → posterior = prior.');
	process.exit(0);
}
const r = rilisInst[rilisInst.length - 1];
const lt = Math.log(tauOf(r.waktu));
const Ci = r.instansi[inst.nama].pelamar;
const y = Math.log(Ci) - kPost * lt;
const varObs = SD_OBS ** 2 + lt * lt * C[1][1] + (SD_KURVA_INSTANSI * lt) ** 2;
console.log(`  ${r.waktu}: ${ribu(Ci)} pelamar, log tau = ${f(lt)}`);
console.log(`  "Kalau kurva nasional berlaku", akhir = C / tau^k = ${ribu(Ci)} / ${f(Math.exp(lt))}^${f(kPost, 2)} = ${ribu(Math.exp(y))}`);
console.log(`  y = log C − k·log tau = ${f(y)}`);
console.log(`  Ragam pengamatan = ${f(SD_OBS)}² + (log tau)²·var(k) + (${SD_KURVA_INSTANSI}·log tau)² = ${f(varObs, 4)} (sd ${f(Math.sqrt(varObs))})`);

// ---------------------------------------------------------------- LANGKAH 5
judul('Langkah 5 · Update konjugat normal (rata-rata berbobot presisi)');
const p0 = 1 / var0, p1 = 1 / varObs, pPost = p0 + p1;
const muPost = (mu0 * p0 + y * p1) / pPost;
console.log(`  presisi prior = 1/${f(var0, 4)} = ${f(p0, 2)};  presisi data = 1/${f(varObs, 4)} = ${f(p1, 2)}`);
console.log(`  bobot data = ${f(p1, 2)} / (${f(p0, 2)} + ${f(p1, 2)}) = ${f((p1 / pPost) * 100, 1)}%`);
console.log(`  mu_post = (${f(mu0)}·${f(p0, 2)} + ${f(y)}·${f(p1, 2)}) / ${f(pPost, 2)} = ${f(muPost)}`);
console.log(`  → estimasi pelamar akhir = e^${f(muPost)} = ${ribu(Math.exp(muPost))}`);

// ---------------------------------------------------------------- LANGKAH 6
judul('Langkah 6 · Interval 80% dan rasio per kursi');
const sdAkhir = Math.sqrt(1 / pPost + SD_EKSTRAPOLASI ** 2);
const base = Math.exp(muPost);
console.log(`  sd akhir = √(ragam posterior + ${SD_EKSTRAPOLASI}²) = ${f(sdAkhir)}`);
console.log(`  80%: ${ribu(base * Math.exp(-Z80 * sdAkhir))} – ${ribu(base * Math.exp(Z80 * sdAkhir))}`);
const rasio = base / inst.kuota;
console.log(`  rasio = ${ribu(base)} / ${ribu(inst.kuota)} = ${f(rasio, 1)} pelamar per kursi → zona ${rasio < 10 ? 'longgar' : rasio >= 40 ? 'ketat' : 'sedang'}`);
console.log(`  Bandingkan: angka di instansi.json = ${ribu(inst.estBase)} (harus sama/mendekati).`);

// ---------------------------------------------------------------- LANGKAH 7
judul('Langkah 7 · Turun ke formasi (pergeseran log diwariskan)');
const delta = muPost - mu0;
console.log(`  delta = mu_post − mu_prior = ${f(delta)}  → semua formasi instansi ini dikali e^delta = ${f(Math.exp(delta), 2)}`);
console.log('  estimasi formasi = (prior formasi / r) · e^delta. Contoh prior formasi 100 peserta SKD →' +
	` ${ribu((100 / R_SKD) * Math.exp(delta))} pelamar.`);

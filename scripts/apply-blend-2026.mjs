#!/usr/bin/env node
/**
 * Terapkan kandidat blend 2026 ke dataset Radar.
 *
 * Input : <CASN_DIR>/produk_lynk_id/clean_data/candidate_blend_2026_map.json
 * Output: src/lib/data/formasi.json, instansi.json, meta.json
 *
 * Peta dibuat oleh:
 *   python3 scripts/14_blend_prior_2026.py   (di proyek Scraping CASN)
 *
 * Skrip ini sengaja menolak menerapkan peta yang tidak cocok dengan prior
 * `estBase` saat ini. Jalankan ulang `14` bila data dasar berubah.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const casnDir = process.env.CASN_DIR ?? join(root, '..', 'Scraping CASN');
const cleanDir = join(casnDir, 'produk_lynk_id', 'clean_data');
const mapPath = join(cleanDir, 'candidate_blend_2026_map.json');
const dataDir = join(root, 'src', 'lib', 'data');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, value, pretty = false) =>
	writeFileSync(path, pretty ? JSON.stringify(value, null, 1) : JSON.stringify(value));

const zonaDariRasio = (rasio) =>
	rasio == null ? 'sedang' : rasio < 10 ? 'tinggi' : rasio >= 40 ? 'ketat' : 'sedang';
const zonaLama = { longgar: 'tinggi', sedang: 'sedang', ketat: 'ketat' };

let peta;
try {
	peta = readJson(mapPath);
} catch {
	console.error(`Gagal membaca ${mapPath}`);
	console.error('Jalankan python3 scripts/14_blend_prior_2026.py di Scraping CASN lebih dulu.');
	process.exit(1);
}

const formasi = readJson(join(dataDir, 'formasi.json'));
const instansi = readJson(join(dataDir, 'instansi.json'));
const meta = readJson(join(dataDir, 'meta.json'));
const idx = Object.fromEntries(formasi.cols.map((name, i) => [name, i]));

let diterapkan = 0;
let dilewati = 0;
let guardrail = 0;
let zonaBerubah = 0;
const mismatch = [];

for (const row of formasi.rows) {
	const id = String(row[idx.id]);
	const entri = peta[id];
	if (!entri) {
		mismatch.push(`${id}: tidak ada di peta`);
		continue;
	}
	const prior = row[idx.estBase];
	if (prior == null || prior <= 0) {
		dilewati += 1;
		continue;
	}
	if (Math.abs(prior - entri.prior) > 0.51) {
		mismatch.push(`${id}: estBase ${prior} != peta ${entri.prior}`);
		continue;
	}

	const kuota = row[idx.kuota] || 1;
	let base = Math.max(0, Math.round(entri.blend));
	let low = Math.max(0, Math.round(entri.low));
	let high = Math.max(0, Math.round(entri.high));
	if (high < base) high = base;
	if (low > base) low = base;

	const zonaBaru = zonaLama[entri.zona] ?? row[idx.zona];
	if (row[idx.zona] !== zonaBaru) zonaBerubah += 1;
	row[idx.estBase] = base;
	row[idx.estLow] = low;
	row[idx.estHigh] = high;
	row[idx.estRasio] = Math.round((entri.blend / kuota) * 10) / 10;
	row[idx.zona] = zonaBaru;

	diterapkan += 1;
	if (entri.guardrail) guardrail += 1;
}

if (mismatch.length) {
	console.error(`Peta blend tidak cocok dengan formasi.json (${mismatch.length} baris).`);
	console.error(mismatch.slice(0, 10).join('\n'));
	console.error('Regenerasi peta: python3 scripts/14_blend_prior_2026.py');
	process.exit(1);
}

// Jaga total per instansi tetap konsisten setelah pembulatan.
const perInstansi = new Map();
for (const row of formasi.rows) {
	const nama = row[idx.instansi];
	const isi = perInstansi.get(nama) ?? { base: 0, low: 0, high: 0 };
	isi.base += row[idx.estBase] ?? 0;
	isi.low += row[idx.estLow] ?? 0;
	isi.high += row[idx.estHigh] ?? 0;
	perInstansi.set(nama, isi);
}
for (const item of instansi) {
	const isi = perInstansi.get(item.nama);
	if (!isi) continue;
	item.estBase = isi.base;
	item.estLow = isi.low;
	item.estHigh = isi.high;
	item.estRasio = item.kuota > 0 ? Math.round((isi.base / item.kuota) * 10) / 10 : null;
	item.zona = zonaDariRasio(item.estRasio);
}

const zonaCount = { tinggi: 0, sedang: 0, ketat: 0 };
for (const row of formasi.rows) zonaCount[row[idx.zona]] += 1;

meta.blend = {
	metode:
		'Prior produksi + koreksi GAM 10% dengan guardrail formasi 1 kursi/non-UMUM/prodi eksklusif/OLS; total per instansi dipertahankan',
	weightPrior: 0.9,
	cap: [0.5, 2],
	guardrail,
	zoneChanges: zonaBerubah,
	zona: zonaCount,
	sumber: 'candidate_blend_2026_map.json',
	appliedAt: new Date().toISOString().slice(0, 10)
};

writeJson(join(dataDir, 'formasi.json'), formasi);
writeJson(join(dataDir, 'instansi.json'), instansi);
writeJson(join(dataDir, 'meta.json'), meta, true);

console.log('Blend 2026 diterapkan.');
console.log(`  diterapkan: ${diterapkan} | dilewati (prior 0/kosong): ${dilewati}`);
console.log(`  guardrail: ${guardrail} | zona berubah: ${zonaBerubah}`);
console.log(`  zona: longgar=${zonaCount.tinggi} sedang=${zonaCount.sedang} ketat=${zonaCount.ketat}`);

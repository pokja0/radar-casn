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
 * Baris yang `estBase`-nya masih sama dengan `prior` di peta memakai nilai blend apa adanya.
 * Baris yang `estBase`-nya sudah berubah (mis. rilis BKN baru atau perbaikan model Bayesian)
 * tidak lagi ditolak: koreksi blend diterapkan sebagai FAKTOR relatif (blend/prior, low/prior,
 * high/prior) terhadap `estBase` baru, sehingga koreksi GAM 10% tetap berlaku tanpa menimpa
 * pembaruan Bayesian. Jumlahnya dicatat di meta.blend.relatif dan dicetak sebagai peringatan;
 * regenerasi `14` tetap dianjurkan bila banyak baris relatif.
 *
 * Zona akhir selalu dihitung ulang dari estRasio final dengan ambang yang sama dengan
 * build-estimasi-bayes.mjs (AMBANG 10/40), bukan diambil dari kolom `zona` peta.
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

/** Sama dengan AMBANG di build-estimasi-bayes.mjs dan AMBANG_ZONA di src/lib/format.ts. */
const AMBANG = { longgar: 10, ketat: 40 };
const zonaDariRasio = (rasio) =>
	rasio == null
		? 'belum'
		: rasio < AMBANG.longgar
			? 'tinggi'
			: rasio >= AMBANG.ketat
				? 'ketat'
				: 'sedang';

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
let relatif = 0;
const tidakAda = [];

for (const row of formasi.rows) {
	const id = String(row[idx.id]);
	const entri = peta[id];
	const prior = row[idx.estBase];
	if (!entri) {
		tidakAda.push(id);
		if (prior != null) row[idx.zona] = zonaDariRasio(row[idx.estRasio]);
		continue;
	}
	if (prior == null || prior <= 0 || !(entri.prior > 0)) {
		dilewati += 1;
		if (prior != null) row[idx.zona] = zonaDariRasio(row[idx.estRasio]);
		continue;
	}

	let nilai;
	if (Math.abs(prior - entri.prior) <= 0.51) {
		nilai = { blend: entri.blend, low: entri.low, high: entri.high };
	} else {
		const f = prior / entri.prior;
		nilai = { blend: entri.blend * f, low: entri.low * f, high: entri.high * f };
		relatif += 1;
	}

	const kuota = row[idx.kuota] || 1;
	let base = Math.max(0, Math.round(nilai.blend));
	let low = Math.max(0, Math.round(nilai.low));
	let high = Math.max(0, Math.round(nilai.high));
	if (high < base) high = base;
	if (low > base) low = base;

	const rasioBaru = Math.round((nilai.blend / kuota) * 10) / 10;
	const zonaBaru = zonaDariRasio(rasioBaru);
	if (row[idx.zona] !== zonaBaru) zonaBerubah += 1;
	row[idx.estBase] = base;
	row[idx.estLow] = low;
	row[idx.estHigh] = high;
	row[idx.estRasio] = rasioBaru;
	row[idx.zona] = zonaBaru;

	diterapkan += 1;
	if (entri.guardrail) guardrail += 1;
}

if (tidakAda.length > formasi.rows.length * 0.05) {
	console.error(`Peta blend tidak memuat ${tidakAda.length} formasi (>5%). Dataset dasar berubah.`);
	console.error('Regenerasi peta: python3 scripts/14_blend_prior_2026.py');
	process.exit(1);
}
if (tidakAda.length)
	console.warn(`  Peringatan: ${tidakAda.length} formasi tidak ada di peta; estimasi Bayesian dipakai apa adanya.`);
if (relatif)
	console.warn(
		`  Peringatan: ${relatif} formasi memakai blend relatif (estBase berubah sejak peta dibuat). ` +
			'Regenerasi 14 bila ingin blend penuh.'
	);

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

const zonaCount = { tinggi: 0, sedang: 0, ketat: 0, belum: 0 };
for (const row of formasi.rows) zonaCount[row[idx.zona]] += 1;

meta.blend = {
	metode:
		'Prior produksi + koreksi GAM 10% dengan guardrail formasi 1 kursi/non-UMUM/prodi eksklusif/OLS; total per instansi dipertahankan; baris yang estBase-nya berubah sejak peta dibuat memakai faktor relatif blend/prior; zona dihitung ulang dari estRasio final',
	weightPrior: 0.9,
	cap: [0.5, 2],
	guardrail,
	zoneChanges: zonaBerubah,
	relatif,
	tidakAdaDiPeta: tidakAda.length,
	ambang: AMBANG,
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
console.log(
	`  zona: longgar=${zonaCount.tinggi} sedang=${zonaCount.sedang} ketat=${zonaCount.ketat} belum=${zonaCount.belum}`
);

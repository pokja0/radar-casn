#!/usr/bin/env node
/**
 * Bangun agregat SKD 2024 per jabatan + jenis formasi dari data peserta
 * lulus akhir (Detail_Final.csv). Hasilnya kecil dan Non-PII.
 *
 * Pemakaian:
 *   bun run build:skd
 *   CASN_DIR="/path/Scraping CASN" bun run build:skd
 *
 * Sumber: <CASN_DIR>/Hasil CPNS 2021 & 2024/_Data/Detail_Final.csv
 * Definisi lulus: is_lulus = 1 (lulus akhir), nilai total_skd.
 * Output: data/skd-2024-per-jenis.json
 */
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const casnDir = process.env.CASN_DIR ?? join(root, '..', 'Scraping CASN');
const cleanDir = join(casnDir, 'produk_lynk_id', 'clean_data');
const finalPath = join(casnDir, 'Hasil CPNS 2021 & 2024', '_Data', 'Detail_Final.csv');
const outPath = join(root, 'data', 'skd-2024-per-jenis.json');
const outInstansiPath = join(root, 'data', 'skd-2024-per-instansi.json');

const JENIS_DIPAKAI = new Set([
	'UMUM',
	'LULUSAN TERBAIK',
	'PENYANDANG DISABILITAS',
	'PUTRA/PUTRI PAPUA DAN PAPUA BARAT'
]);

function parseLine(line) {
	const out = [];
	let field = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (quoted) {
			if (c === '"') {
				if (line[i + 1] === '"') {
					field += '"';
					i++;
				} else {
					quoted = false;
				}
			} else {
				field += c;
			}
		} else if (c === '"') {
			quoted = true;
		} else if (c === ',') {
			out.push(field);
			field = '';
		} else if (c !== '\r') {
			field += c;
		}
	}
	out.push(field);
	return out;
}

function readCsv(path) {
	const lines = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
	const header = parseLine(lines.shift());
	const rows = [];
	for (const line of lines) {
		if (!line) continue;
		const row = parseLine(line);
		if (row.length !== header.length) continue;
		rows.push(Object.fromEntries(header.map((key, i) => [key, row[i] ?? ''])));
	}
	return rows;
}

const formasiRows = readCsv(join(cleanDir, 'formasi_unik_2024.csv'));
const jabatanByKey = new Map();
const jabatanByKode = new Map();
for (const row of formasiRows) {
	const jabatan = (row.jabatan_norm ?? '').trim().toUpperCase();
	if (!jabatan) continue;
	if (row.formasi_key) jabatanByKey.set(row.formasi_key, jabatan);
	if (row.formasi_kode) jabatanByKode.set(row.formasi_kode, jabatan);
}

function cariJabatan(row) {
	const key = (row.formasi_key ?? '').trim();
	if (jabatanByKey.has(key)) return jabatanByKey.get(key);
	for (const bagian of key.split('|')) {
		const found = jabatanByKey.get(bagian);
		if (found) return found;
	}
	const kode = (row.formasi_kode ?? '').trim();
	return jabatanByKode.get(kode) ?? null;
}

function angka(value) {
	if (value == null || value === '') return null;
	const n = Number(value);
	return Number.isFinite(n) ? n : null;
}

const kelompok = new Map();
const kelompokInstansi = new Map();
let totalBaris = 0;
let lulus = 0;
let dipakai = 0;
let tanpaJabatan = 0;
let nilaiTidakValid = 0;

const stream = createInterface({
	input: createReadStream(finalPath, { encoding: 'utf8' }),
	crlfDelay: Infinity
});

let header = null;
for await (const line of stream) {
	if (!line) continue;
	const fields = parseLine(line);
	if (!header) {
		header = fields.map((h) => h.replace(/^\uFEFF/, ''));
		continue;
	}
	const row = Object.fromEntries(header.map((key, i) => [key, fields[i] ?? '']));
	totalBaris++;
	if (row.tahun !== '2024' || row.is_lulus !== '1') continue;
	lulus++;

	const jenis = (row.jenis_formasi ?? '').trim().toUpperCase();
	if (!JENIS_DIPAKAI.has(jenis)) continue;
	const jabatan = cariJabatan(row);
	if (!jabatan) {
		tanpaJabatan++;
		continue;
	}
	const nilai = angka(row.total_skd);
	if (nilai == null || nilai < 0 || nilai > 550) {
		nilaiTidakValid++;
		continue;
	}

	let perJabatan = kelompok.get(jabatan);
	if (!perJabatan) {
		perJabatan = {};
		kelompok.set(jabatan, perJabatan);
	}
	let agg = perJabatan[jenis];
	if (!agg) {
		agg = [];
		perJabatan[jenis] = agg;
	}
	agg.push(nilai);

	const instansi = (row.instansi_nama ?? '').trim();
	if (instansi) {
		let perJabatanInst = kelompokInstansi.get(instansi);
		if (!perJabatanInst) {
			perJabatanInst = {};
			kelompokInstansi.set(instansi, perJabatanInst);
		}
		let perJenisInst = perJabatanInst[jabatan];
		if (!perJenisInst) {
			perJenisInst = {};
			perJabatanInst[jabatan] = perJenisInst;
		}
		let aggInst = perJenisInst[jenis];
		if (!aggInst) {
			aggInst = [];
			perJenisInst[jenis] = aggInst;
		}
		aggInst.push(nilai);
	}
	dipakai++;
}

function ringkas(nilai) {
	nilai.sort((a, b) => a - b);
	const mid = Math.floor(nilai.length / 2);
	const median = nilai.length % 2 === 0 ? (nilai[mid - 1] + nilai[mid]) / 2 : nilai[mid];
	return {
		n: nilai.length,
		min: Math.round(nilai[0] * 10) / 10,
		med: Math.round(median * 10) / 10,
		max: Math.round(nilai[nilai.length - 1] * 10) / 10
	};
}

function finalisasi(sumber) {
	const hasil = {};
	let jumlah = 0;
	for (const [jabatan, perJabatan] of [...sumber.entries()].sort(([a], [b]) => a.localeCompare(b))) {
		hasil[jabatan] = {};
		for (const [jenis, nilai] of Object.entries(perJabatan)) {
			hasil[jabatan][jenis] = ringkas(nilai);
			jumlah++;
		}
	}
	return { data: hasil, jumlah };
}

const nasional = finalisasi(kelompok);

function finalisasiInstansi(sumber) {
	const hasil = {};
	let jumlah = 0;
	for (const [instansi, perJabatan] of [...sumber.entries()].sort(([a], [b]) => a.localeCompare(b))) {
		hasil[instansi] = {};
		for (const [jabatan, perJenis] of Object.entries(perJabatan)) {
			hasil[instansi][jabatan] = {};
			for (const [jenis, nilai] of Object.entries(perJenis)) {
				hasil[instansi][jabatan][jenis] = ringkas(nilai);
				jumlah++;
			}
		}
	}
	return { data: hasil, jumlah };
}

const perInstansi = finalisasiInstansi(kelompokInstansi);
const data = nasional.data;
const jumlahKelompok = nasional.jumlah;

const output = {
	sumber: 'Pengumuman hasil akhir CPNS 2024 (BKN) melalui proyek Scraping CASN',
	berkas: 'Hasil CPNS 2021 & 2024/_Data/Detail_Final.csv',
	definisi: 'Peserta dengan is_lulus = 1 (lulus akhir), nilai total_skd',
	tahun: 2024,
	populasi_lulus: lulus,
	dipakai,
	tanpa_jabatan: tanpaJabatan,
	nilai_tidak_valid: nilaiTidakValid,
	jumlah_kelompok: jumlahKelompok,
	generated_at: new Date().toISOString(),
	non_pii: true,
	data
};

writeFileSync(outPath, JSON.stringify(output, null, '\t'));

const outputInstansi = {
	...output,
	jumlah_kelompok: perInstansi.jumlah,
	data: perInstansi.data
};
writeFileSync(outInstansiPath, JSON.stringify(outputInstansi, null, '\t'));
console.log('Agregat SKD per jenis ditulis:', outPath);
console.log('Agregat SKD per instansi ditulis:', outInstansiPath);
console.log(
	`  baris=${totalBaris} lulus=${lulus} dipakai=${dipakai} kelompok=${jumlahKelompok} tanpaJabatan=${tanpaJabatan} nilaiInvalid=${nilaiTidakValid}`
);
console.log(`  contoh: ${JSON.stringify(data['AUDITOR AHLI PERTAMA']?.['LULUSAN TERBAIK'] ?? null)}`);

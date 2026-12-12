#!/usr/bin/env node
/**
 * Bukti awal "talenta tersaring karena tempat, bukan karena kemampuan".
 *
 * Untuk tiap jabatan (formasi UMUM, CPNS 2024), bandingkan NILAI SKD TERENDAH
 * yang masih lulus akhir di tiap instansi. Kalau di instansi A orang dengan
 * SKD 316 lulus, sementara di instansi B orang dengan SKD 438 pun belum tentu
 * lulus, maka pelamar B dengan nilai 317–438 gugur karena tempat ia bersaing.
 *
 * Data: data/skd-2024-per-instansi.json (agregat Non-PII: n, min, med, max).
 * Batasan: "min lulus" bukan ambang resmi; lulus akhir juga dipengaruhi SKB.
 * Analisis yang tepat butuh data per peserta (lihat 04-metode-keterisian-dan-talenta.md).
 *
 * Pemakaian (dari root repo):
 *   node datathon-bkn/contoh/kesenjangan-ambang.mjs            # 15 jabatan teratas
 *   node datathon-bkn/contoh/kesenjangan-ambang.mjs 40 10      # top 40, minimal n=10 per instansi
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const skd = JSON.parse(readFileSync(join(root, 'data', 'skd-2024-per-instansi.json'), 'utf8')).data;
const TOP = Number(process.argv[2] ?? 15);
const MIN_N = Number(process.argv[3] ?? 5);

const perJabatan = new Map();
for (const [instansi, jabatanMap] of Object.entries(skd)) {
	for (const [jabatan, jenisMap] of Object.entries(jabatanMap)) {
		const g = jenisMap.UMUM;
		if (!g || g.n < MIN_N || jabatan === '-') continue;
		if (!perJabatan.has(jabatan)) perJabatan.set(jabatan, []);
		perJabatan.get(jabatan).push({ instansi, ...g });
	}
}

const hasil = [];
for (const [jabatan, daftar] of perJabatan) {
	if (daftar.length < 3) continue;
	daftar.sort((a, b) => a.min - b.min);
	const rendah = daftar[0], tinggi = daftar[daftar.length - 1];
	hasil.push({ jabatan, instansi: daftar.length, gap: tinggi.min - rendah.min, rendah, tinggi });
}
hasil.sort((a, b) => b.gap - a.gap);

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
console.log(`Jabatan dengan ≥3 instansi (n ≥ ${MIN_N} lulus per instansi): ${hasil.length}`);
console.log(`Median selisih "nilai terendah yang lulus" antarinstansi: ${median(hasil.map((h) => h.gap))} poin (skala SKD 0–550)`);
console.log(`Selisih ≥ 50 poin: ${hasil.filter((h) => h.gap >= 50).length} jabatan · ≥ 80 poin: ${hasil.filter((h) => h.gap >= 80).length} jabatan\n`);
for (const h of hasil.slice(0, TOP)) {
	console.log(`${String(h.gap).padStart(3)} poin · ${h.jabatan} (${h.instansi} instansi)`);
	console.log(`          terendah lulus ${h.rendah.min} di ${h.rendah.instansi} · ${h.tinggi.min} di ${h.tinggi.instansi}`);
}

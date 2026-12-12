#!/usr/bin/env node
/**
 * Validasi dataset eksplorer sebelum dipublikasikan.
 * Membandingkan hasil build dengan audit_summary.json dari Scraping CASN.
 *
 * Pemakaian: bun run validate:data
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const casnDir = process.env.CASN_DIR ?? join(root, '..', 'Scraping CASN');
const cleanDir = join(casnDir, 'produk_lynk_id', 'clean_data');
const dataDir = join(root, 'src', 'lib', 'data');

const baca = (path) => JSON.parse(readFileSync(path, 'utf8'));
const errors = [];
const warnings = [];
const cek = (kondisi, pesan) => {
	if (!kondisi) errors.push(pesan);
};

const audit = baca(join(cleanDir, 'audit_summary.json'));
const meta = baca(join(dataDir, 'meta.json'));
const skdSumber = baca(join(root, 'data', 'skd-2024-per-jenis.json'));
const skdInstansi = baca(join(root, 'data', 'skd-2024-per-instansi.json'));
const formasi = baca(join(dataDir, 'formasi.json'));
const detail = baca(join(dataDir, 'formasi-detail.json'));
const jurusan = baca(join(dataDir, 'jurusan-index.json'));
const jurusanMap = baca(join(dataDir, 'jurusan-map.json'));
const instansi = baca(join(dataDir, 'instansi.json'));
const koordinat = baca(join(root, 'data', 'instansi-koordinat.json'));

const counts = audit.counts ?? {};
const cols = formasi.cols;
const rows = formasi.rows;
const idx = (nama) => cols.indexOf(nama);

// 1. Jumlah vs audit
cek(rows.length === counts.formasi_2026_live, `formasi ${rows.length} != audit ${counts.formasi_2026_live}`);
cek(
	// Ejaan yang hanya beda spasi/tanda baca digabung di build (meta.eksplorer.jurusanAlias).
	jurusan.length + (meta.eksplorer.jurusanAlias?.digabung ?? 0) === counts.jurusan_unik_2026,
	`jurusan ${jurusan.length} + alias ${meta.eksplorer.jurusanAlias?.digabung ?? 0} != audit ${counts.jurusan_unik_2026}`
);
cek(
	meta.eksplorer.pemetaan + (meta.eksplorer.jurusanAlias?.pemetaanGanda ?? 0) === counts.jurusan_x_formasi_2026,
	`pemetaan ${meta.eksplorer.pemetaan} != audit ${counts.jurusan_x_formasi_2026}`
);
cek(instansi.length === counts.instansi_2026_live, `instansi ${instansi.length} != audit ${counts.instansi_2026_live}`);

// 2. Integritas formasi
const ids = new Set();
for (const row of rows) {
	const id = row[idx('id')];
	cek(Number.isInteger(id) && id > 0, `id formasi tidak valid: ${id}`);
	cek(!ids.has(id), `id formasi duplikat: ${id}`);
	ids.add(id);
	cek(Boolean(row[idx('instansi')]), `instansi kosong pada formasi ${id}`);
	cek(Boolean(row[idx('jabatan')]), `jabatan kosong pada formasi ${id}`);
	cek(Boolean(row[idx('provinsi')]), `provinsi kosong pada formasi ${id}`);
	cek(Number(row[idx('kuota')]) > 0, `kuota tidak valid pada formasi ${id}`);
	const skdMin = row[idx('skdMin')];
	const skdMed = row[idx('skdMed')];
	const skdMax = row[idx('skdMax')];
	const skdN = row[idx('skdN')];
	const skdTingkat = row[idx('skdTingkat')];
	if (skdMin != null && skdMax != null) {
		cek(skdMax >= skdMin, `rentang SKD terbalik pada formasi ${id}: ${skdMin}–${skdMax}`);
	}
	if (skdMin != null && skdMed != null) {
		cek(skdMed >= skdMin, `median SKD di bawah minimum pada formasi ${id}`);
		if (skdMax != null) cek(skdMed <= skdMax, `median SKD di atas maksimum pada formasi ${id}`);
	}
	if (skdMax != null) cek(skdMax <= 550, `SKD maksimum melebihi 550 pada formasi ${id}`);
	if (skdMin != null) {
		cek(skdN != null && skdN > 0, `jumlah sampel SKD kosong pada formasi ${id}`);
		cek(
			['instansi', 'nasional', 'kasar-instansi', 'kasar-nasional'].includes(skdTingkat),
			`tingkat acuan SKD tidak valid pada formasi ${id}: ${skdTingkat}`
		);
		if (skdTingkat === 'instansi' || skdTingkat === 'kasar-instansi')
			cek(skdN >= 20, `acuan ${skdTingkat} dengan n < 20 pada formasi ${id}`);
	}
	if (row[idx('jenis')] === 'UMUM' && skdMin != null) {
		cek(skdMin >= 311, `SKD UMUM di bawah ambang batas umum pada formasi ${id}: ${skdMin}`);
	}
}
cek(Object.keys(detail).length === rows.length, `detail ${Object.keys(detail).length} != formasi ${rows.length}`);

// 3. Integritas jurusan dan pemetaan
const slugJurusan = new Set(jurusan.map((j) => j.s));
let totalPemetaan = 0;
for (const [slug, daftar] of Object.entries(jurusanMap)) {
	cek(slugJurusan.has(slug), `slug jurusan tidak dikenal: ${slug}`);
	for (const id of daftar) {
		cek(ids.has(id), `pemetaan ${slug} menunjuk formasi tidak ada: ${id}`);
		totalPemetaan++;
	}
}
cek(
	totalPemetaan + (meta.eksplorer.jurusanAlias?.pemetaanGanda ?? 0) === counts.jurusan_x_formasi_2026,
	`total pemetaan ${totalPemetaan} tidak sesuai audit`
);
const alias = baca(join(dataDir, 'jurusan-alias.json'));
for (const [lama, baru] of Object.entries(alias)) {
	cek(slugJurusan.has(baru), `alias jurusan ${lama} menunjuk slug tidak dikenal: ${baru}`);
	cek(!slugJurusan.has(lama), `alias jurusan ${lama} bentrok dengan slug aktif`);
}

// 4. Geolokasi
const geo = { kota: 0, provinsi: 0, instansi: 0 };
const akurasi = { kantor: 0, ibukota: 0, instansi: 0, centroid: 0 };
for (const row of rows) {
	geo[row[idx('geoSumber')]] = (geo[row[idx('geoSumber')]] ?? 0) + 1;
	const a = row[idx('geoAkurasi')];
	cek(a in akurasi, `nilai geoAkurasi tidak dikenal: ${a}`);
	akurasi[a] = (akurasi[a] ?? 0) + 1;
}
cek(
	geo.kota + geo.provinsi + geo.instansi === rows.length,
	'total sumber geolokasi tidak sama dengan jumlah formasi'
);
cek(
	Object.values(akurasi).reduce((acc, n) => acc + n, 0) === rows.length,
	'total akurasi geolokasi tidak sama dengan jumlah formasi'
);
cek(geo.kota > 0, 'tidak ada formasi yang cocok ke kota/kabupaten');
cek(akurasi.kantor > rows.length * 0.3, 'cakupan titik kantor pemerintah terlalu rendah');

const namaInstansi = new Set(instansi.map((i) => i.nama));
for (const k of koordinat.instansi) {
	if (!namaInstansi.has(k.nama)) warnings.push(`koordinat untuk instansi yang tidak dipakai: ${k.nama}`);
	cek(Number.isFinite(k.lat) && Number.isFinite(k.lon), `koordinat tidak valid: ${k.nama}`);
}
for (const i of instansi) {
	if (i.lat == null || i.lon == null) warnings.push(`instansi tanpa koordinat: ${i.nama}`);
}

// 5. Zona: konsisten dengan estRasio final (ambang sama dengan build-estimasi-bayes.mjs).
const AMBANG = meta.bayes?.ambang ?? { longgar: 10, ketat: 40 };
const zonaDariRasio = (r) =>
	r == null ? 'belum' : r < AMBANG.longgar ? 'tinggi' : r >= AMBANG.ketat ? 'ketat' : 'sedang';
const zona = { tinggi: 0, sedang: 0, ketat: 0, belum: 0 };
let zonaTakKonsisten = 0;
for (const row of rows) {
	const z = row[idx('zona')];
	cek(z in zona, `zona tidak dikenal pada formasi ${row[idx('id')]}: ${z}`);
	zona[z] = (zona[z] ?? 0) + 1;
	if (z !== zonaDariRasio(row[idx('estRasio')])) zonaTakKonsisten++;
}
cek(
	zona.tinggi + zona.sedang + zona.ketat + zona.belum === rows.length,
	'jumlah zona tidak sama dengan jumlah formasi'
);
cek(zonaTakKonsisten === 0, `${zonaTakKonsisten} formasi punya zona yang tidak sesuai estRasio`);
if (meta.blend?.zona) {
	cek(
		['tinggi', 'sedang', 'ketat', 'belum'].every((k) => (meta.blend.zona[k] ?? 0) === zona[k]),
		'meta.blend.zona tidak sama dengan hitungan zona formasi'
	);
}

// 5b. Provinsi efektif: NASIONAL hanya bila lokasi tidak terbaca (titik kantor pusat instansi).
let nasionalTerbaca = 0;
for (const row of rows) {
	if (row[idx('provinsi')] === 'NASIONAL' && row[idx('geoSumber')] !== 'instansi') nasionalTerbaca++;
}
cek(nasionalTerbaca === 0, `${nasionalTerbaca} formasi berlabel NASIONAL padahal lokasinya terbaca`);

// 6. Kuota per instansi
const kuotaPerInstansi = new Map();
for (const row of rows) {
	const nama = row[idx('instansi')];
	kuotaPerInstansi.set(nama, (kuotaPerInstansi.get(nama) ?? 0) + Number(row[idx('kuota')]));
}
for (const i of instansi) {
	const hitung = kuotaPerInstansi.get(i.nama) ?? 0;
	cek(hitung === i.kuota, `kuota ${i.nama}: ${hitung} != ${i.kuota}`);
}

// 7. Sumber SKD per jenis
cek(skdSumber.non_pii === true, 'dataset SKD per jenis belum ditandai Non-PII');
cek(
	typeof skdSumber.populasi_lulus === 'number' && skdSumber.populasi_lulus > 0,
	'populasi lulus akhir SKD tidak valid'
);
cek(
	meta.skd?.populasi === skdSumber.populasi_lulus && meta.skd?.dipakai === skdSumber.dipakai,
	'meta SKD tidak sinkron dengan data/skd-2024-per-jenis.json'
);
cek(skdInstansi.non_pii === true, 'dataset SKD per instansi belum ditandai Non-PII');
cek(
	skdInstansi.populasi_lulus === skdSumber.populasi_lulus,
	'populasi SKD instansi tidak sama dengan agregat nasional'
);

// 8. Tidak ada kolom data pribadi
const terlarang = ['nik', 'nama_pelamar', 'no_hp', 'email', 'alamat_pelamar', 'npwp'];
for (const kolom of cols) {
	cek(!terlarang.includes(kolom), `kolom berpotensi PII: ${kolom}`);
}

// 9. Konsistensi meta
cek(Math.abs(meta.eksplorer.geoPersenKota - (geo.kota / rows.length) * 100) < 0.2, 'persentase geolokasi tidak konsisten');

// 10. Registri ID publik, tautan lama, tingkat SKD, dan histori SKD 2021/2024
const registri = baca(join(root, 'data', 'registri-id-2026.json'));
const idPublik = baca(join(dataDir, 'id-publik.json'));
const tautanLama = baca(join(root, 'data', 'tautan-sebelum-7-des.json'));
const tingkatSkd = baca(join(dataDir, 'tingkat-skd.json'));
const historiSkd = baca(join(dataDir, 'histori-skd.json'));
const historiJabatan = baca(join(dataDir, 'histori-jabatan.json'));

cek(Array.isArray(registri) && registri.length >= rows.length, 'registri-id-2026 lebih kecil dari jumlah formasi');
cek(new Set(registri).size === registri.length, 'registri-id-2026 memuat UUID duplikat');

const idPublikAktif = new Set([...ids].map((no) => idPublik[no] ?? no));
cek(idPublikAktif.size === rows.length, 'id publik aktif bentrok setelah pemetaan id-publik.json');
for (const [idLama, tujuan] of Object.entries(tautanLama)) {
	cek(Array.isArray(tujuan) && tujuan.length > 0, `tautan lama ${idLama} kosong`);
	for (const t of tujuan) {
		cek(idPublikAktif.has(t), `tautan lama ${idLama} menunjuk id publik tidak ada: ${t}`);
	}
}

cek(typeof tingkatSkd.jenis?.UMUM === 'number', 'tingkat-skd.json tidak memuat jalur UMUM');
for (const grup of ['jabatan', 'instansi', 'jenis']) {
	for (const [k, v] of Object.entries(tingkatSkd[grup] ?? {})) {
		cek(typeof v === 'number' && v >= 0 && v <= 1, `tingkat-skd.${grup}[${k}] di luar [0,1]: ${v}`);
	}
}

cek(historiSkd.minSkor >= 20, `histori-skd.minSkor < 20: ${historiSkd.minSkor}`);
for (const tahun of ['2024', '2021']) {
	const p = historiSkd.peringkat?.[tahun];
	cek(Boolean(p), `peringkat histori SKD ${tahun} kosong`);
	for (const daftar of ['pesertaInstansi', 'medianInstansi', 'pesertaFormasi', 'medianFormasi']) {
		cek(Array.isArray(p?.[daftar]) && p[daftar].length >= 3, `peringkat ${tahun}.${daftar} kurang dari 3 entri`);
		for (const item of p?.[daftar] ?? []) {
			if (item.median != null) cek(item.median > 0 && item.median <= 550 && item.n >= historiSkd.minSkor, `median tidak valid pada ${tahun}.${daftar}: ${item.nama}`);
		}
	}
}
cek(Object.keys(historiJabatan).length >= 20, 'histori-jabatan.json terlalu sedikit instansi');

console.log('Validasi dataset Radar CASN');
console.log(`  formasi     : ${rows.length}`);
console.log(`  jurusan     : ${jurusan.length}`);
console.log(`  pemetaan    : ${totalPemetaan}`);
console.log(`  instansi    : ${instansi.length}`);
console.log(
	`  zona        : tinggi=${zona.tinggi} sedang=${zona.sedang} ketat=${zona.ketat} belum=${zona.belum}`
);
console.log(
	`  geolokasi   : kota=${geo.kota} provinsi=${geo.provinsi} instansi=${geo.instansi} (${meta.eksplorer.geoPersenKota}% kota)`
);
console.log(
	`  titik       : kantor=${akurasi.kantor} ibukota=${akurasi.ibukota} instansi=${akurasi.instansi} centroid=${akurasi.centroid}`
);
console.log(`  audit       : ${audit.generated_at}`);

if (warnings.length > 0) {
	console.log('\nPeringatan:');
	for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
	console.error('\nGAGAL:');
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}

console.log('\nOK: dataset konsisten dengan audit_summary.json.');

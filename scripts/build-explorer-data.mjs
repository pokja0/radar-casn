#!/usr/bin/env node
/**
 * Bangun dataset eksplorer Radar CASN dari hasil pipeline Scraping CASN.
 *
 * Sumber (read-only):
 *   <CASN_DIR>/produk_lynk_id/clean_data/formasi_2026_enriched.csv
 *   <CASN_DIR>/produk_lynk_id/clean_data/jurusan_x_formasi_2026.csv
 *   <CASN_DIR>/produk_lynk_id/clean_data/ringkasan_instansi_2026.csv
 *   <CASN_DIR>/produk_lynk_id/clean_data/audit_summary.json
 *   <CASN_DIR>/produk_lynk_id/clean_data/calibration_params.json
 *
 * Referensi lokal (repo ini):
 *   data/wilayah-kota.csv, data/provinsi.json, data/instansi-koordinat.json
 *
 * Keluaran:
 *   src/lib/data/*.json          -> dibaca server SvelteKit
 *   static/data/*.json           -> autocomplete di browser
 *
 * Pemakaian: bun run sync:data   (dipanggil setelah sync-snapshot.mjs)
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { hitungTingkat } from './peluang-skd.mjs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const casnDir = process.env.CASN_DIR ?? join(root, '..', 'Scraping CASN');
const cleanDir = join(casnDir, 'produk_lynk_id', 'clean_data');
const outData = join(root, 'src', 'lib', 'data');
const outStatic = join(root, 'static', 'data');
mkdirSync(outData, { recursive: true });
mkdirSync(outStatic, { recursive: true });

// ---------------------------------------------------------------- util CSV

function readCsv(path, mapRow) {
	const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
	const out = [];
	let header = null;
	let row = [];
	let field = '';
	let inQuotes = false;

	const finishRow = () => {
		if (!header) {
			header = row;
		} else if (row.length === header.length) {
			const raw = Object.fromEntries(header.map((key, i) => [key, row[i] ?? '']));
			out.push(mapRow ? mapRow(raw) : raw);
		}
		row = [];
	};

	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (inQuotes) {
			if (c === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else {
					inQuotes = false;
				}
			} else {
				field += c;
			}
		} else if (c === '"') {
			inQuotes = true;
		} else if (c === ',') {
			row.push(field);
			field = '';
		} else if (c === '\n') {
			row.push(field);
			field = '';
			finishRow();
		} else if (c !== '\r') {
			field += c;
		}
	}
	if (field !== '' || row.length > 0) {
		row.push(field);
		finishRow();
	}
	return out;
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

function num(value) {
	if (value === '' || value == null) return null;
	const n = Number(String(value).replace(',', '.'));
	return Number.isFinite(n) ? n : null;
}

const round = (n, digits = 1) => (n == null ? null : Math.round(n * 10 ** digits) / 10 ** digits);

function slugify(text) {
	return text
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
}

function uniqueSlug(base, used) {
	let slug = slugify(base) || 'item';
	let candidate = slug;
	let i = 2;
	while (used.has(candidate)) candidate = `${slug}-${i++}`;
	used.add(candidate);
	return candidate;
}

// ---------------------------------------------------------------- referensi

const provinsiById = new Map(readJson(join(root, 'data', 'provinsi.json')).map((p) => [p.id, p.name]));

const citiesRaw = readCsv(join(root, 'data', 'wilayah-kota.csv'));
const cities = citiesRaw.map((c) => {
	const name = c.name.replace(/^(Kota|Kabupaten|Kab\.)\s+/i, '').trim();
	// "Pasangkayu (Mamuju Utara)" → nama "Pasangkayu", alias "Mamuju Utara".
	const alias = [...name.matchAll(/\(([^)]+)\)/g)].map((m) => m[1].trim()).filter(Boolean);
	return {
		kode: c.id,
		nama: name.replace(/\s*\([^)]*\)\s*/g, ' ').trim(),
		alias,
		namaLengkap: c.name,
		tipe: /^Kota\s+/i.test(c.name) ? 'kota' : 'kabupaten',
		provinsiId: c.province_id,
		provinsi: provinsiById.get(c.province_id) ?? '',
		lat: Number(c.latitude),
		lon: Number(c.longitude)
	};
});

// Centroid provinsi dari rata-rata kabupaten/kota.
const provinceAgg = new Map();
for (const city of cities) {
	if (!city.provinsi || !Number.isFinite(city.lat) || !Number.isFinite(city.lon)) continue;
	const agg = provinceAgg.get(city.provinsi) ?? { lat: 0, lon: 0, n: 0 };
	agg.lat += city.lat;
	agg.lon += city.lon;
	agg.n++;
	provinceAgg.set(city.provinsi, agg);
}
const provinceCentroids = new Map(
	[...provinceAgg].map(([name, agg]) => [name, { lat: agg.lat / agg.n, lon: agg.lon / agg.n }])
);

const instansiGeo = new Map(
	readJson(join(root, 'data', 'instansi-koordinat.json')).instansi.map((i) => [i.nama, i])
);

const kantorData = readJson(join(root, 'data', 'kantor-pemerintah.json'));
const kantorProvinsi = new Map(Object.entries(kantorData.provinsi));
const kantorKotaMentah = new Map(Object.entries(kantorData.kabupaten_kota));

const jarakKm = (a, b) => {
	const rad = (d) => (d * Math.PI) / 180;
	const h =
		Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
		Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
};

/**
 * Titik kantor kab/kota, dengan pengaman: kode seperti "35.20" sempat terbaca "35.2"
 * sehingga beberapa entri menunjuk ibu kota kabupaten lain. Untuk kode seperti itu, titik
 * yang tidak memuat nama kab/kota dan berjarak > 15 km dari koordinat referensi diabaikan
 * (dipakai koordinat referensi). Kabupaten kepulauan dengan kode normal tidak disentuh.
 */
const kantorDitolak = [];
const kantorKota = new Map();
for (const city of cities) {
	const kantor = kantorKotaMentah.get(city.kode);
	if (!kantor) continue;
	const kodeRusak = city.kode.split('.')[1]?.length !== 2;
	const namaCocok = kantor.nama.toUpperCase().includes(city.nama.toUpperCase());
	if (kodeRusak && !namaCocok && Number.isFinite(city.lat) && jarakKm(kantor, city) > 15) {
		kantorDitolak.push(`${city.kode} ${city.nama} → ${kantor.nama}`);
		continue;
	}
	kantorKota.set(city.kode, kantor);
}

// Pencocokan nama wilayah: spasi dibuat fleksibel (Tanjung Balai = Tanjungbalai).
const boundary = (text) =>
	text
		.split(/\s+/)
		.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
		.join('\\s*');

const cityMatchers = cities
	.filter((c) => c.nama)
	.flatMap((c) =>
		[c.nama, ...c.alias].map((namaCocok) => ({
			...c,
			namaCocok,
			upper: namaCocok.toUpperCase(),
			re: new RegExp(`(?<![A-Za-z])${boundary(namaCocok)}(?![A-Za-z])`, 'i')
		}))
	)
	.sort((a, b) => b.namaCocok.length - a.namaCocok.length);

const provinceMatchers = [...provinceCentroids.keys()]
	.sort((a, b) => b.length - a.length)
	.map((name) => ({
		name,
		upper: name.toUpperCase(),
		re: new RegExp(`(?<![A-Za-z])${boundary(name)}(?![A-Za-z])`, 'i')
	}));

const provinceAlias = new Map([
	['DI YOGYAKARTA', ['YOGYAKARTA']],
	['DKI JAKARTA', ['JAKARTA']],
	['KEPULAUAN BANGKA BELITUNG', ['BANGKA BELITUNG']],
	['NUSA TENGGARA BARAT', ['NTB']],
	['NUSA TENGGARA TIMUR', ['NTT']]
]);

// Induk provinsi pemekaran: label lama "PAPUA BARAT" tetap cocok dengan Papua Barat Daya, dst.
const INDUK_PROVINSI = {
	'PAPUA BARAT DAYA': 'PAPUA BARAT',
	'PAPUA TENGAH': 'PAPUA',
	'PAPUA SELATAN': 'PAPUA',
	'PAPUA PEGUNUNGAN': 'PAPUA'
};
const provinsiSerasi = (a, b) =>
	!a || !b || a === 'NASIONAL' || b === 'NASIONAL' || a === b || INDUK_PROVINSI[a] === b || INDUK_PROVINSI[b] === a;

/**
 * Bersihkan frasa yang bukan nama wilayah tetapi mengandung nama kab/kota,
 * dan samakan ejaan yang berbeda dari referensi.
 */
function normalLokasi(text) {
	return text
		.replace(/\bBATANG\s+GADIS\b/gi, 'BTG-GADIS')
		.replace(/\bKARO\s+(?=\w+\s+POLDA\b)/gi, 'KEPALA-BIRO ')
		.replace(/PADANG\s*SID[EI]MPUAN/gi, 'PADANGSIDIMPUAN')
		.replace(/\bKEP\.\s*/gi, 'KEPULAUAN ');
}

/** Awalan yang menandai nama wilayah administratif secara tegas. */
const AWALAN_TEGAS = /(?:\bKAB(?:UPATEN)?\.?|\bKOTA|\bKAMPUS|\bPSDKU|\bKABUPATEN\/KOTA|\()\s*$/i;

function kandidatKota(segmen) {
	const upper = segmen.toUpperCase();
	const hasil = [];
	for (const city of cityMatchers) {
		if (!upper.includes(city.upper)) continue;
		const m = city.re.exec(segmen);
		if (!m) continue;
		const sebelum = segmen.slice(0, m.index);
		const awalan = sebelum.match(/(KAB(?:UPATEN)?\.?|KOTA)\s*$/i)?.[1]?.toUpperCase() ?? '';
		hasil.push({
			city,
			awal: m.index,
			akhir: m.index + m[0].length,
			tegas: AWALAN_TEGAS.test(sebelum) || city.namaCocok.includes(' '),
			tipeCocok:
				(awalan.startsWith('KOTA') && city.tipe === 'kota') ||
				(awalan.startsWith('KAB') && city.tipe === 'kabupaten')
		});
	}
	// Buang kandidat yang tertutup kandidat lebih panjang ("Bone" di dalam "Bone Bolango").
	return hasil.filter(
		(a) =>
			!hasil.some(
				(b) => b !== a && b.awal <= a.awal && b.akhir >= a.akhir && b.akhir - b.awal > a.akhir - a.awal
			)
	);
}

/**
 * Cocokkan kab/kota dari lokasi. Segmen paling spesifik (paling kanan) diutamakan,
 * kandidat berawalan KAB./KOTA atau bernama majemuk dianggap tegas. Kandidat lemah
 * (satu kata, tanpa awalan) yang provinsinya bertentangan dengan provinsi sumber ditolak,
 * misalnya "Batang" di "Taman Nasional Batang Gadis" (Sumatera Utara).
 */
function matchCity(text, provinsiSumber) {
	const segmen = normalLokasi(text)
		.split('|')
		.map((s) => s.trim())
		.filter(Boolean)
		.reverse();
	for (const seg of segmen) {
		const kandidat = kandidatKota(seg).filter(
			(k) => k.tegas || provinsiSerasi(k.city.provinsi, provinsiSumber)
		);
		if (!kandidat.length) {
			// Provinsi eksplisit di segmen spesifik (mis. "RSUD PROVINSI PAPUA BARAT") menghentikan
			// pencarian kota di segmen induk.
			if (matchProvinceExact(seg)) return null;
			continue;
		}
		kandidat.sort(
			(a, b) =>
				Number(b.tegas) - Number(a.tegas) ||
				Number(b.tipeCocok) - Number(a.tipeCocok) ||
				Number(provinsiSerasi(b.city.provinsi, provinsiSumber)) -
					Number(provinsiSerasi(a.city.provinsi, provinsiSumber)) ||
				b.city.namaCocok.length - a.city.namaCocok.length
		);
		return kandidat[0].city;
	}
	return null;
}

function matchProvinceExact(text) {
	const upper = text.toUpperCase();
	for (const prov of provinceMatchers) {
		if (!upper.includes(prov.upper)) continue;
		if (prov.re.test(text)) return prov.name;
	}
	return null;
}

function matchProvince(text, fallbackName) {
	const upper = text.toUpperCase();
	for (const prov of provinceMatchers) {
		if (!upper.includes(prov.upper)) continue;
		if (prov.re.test(text)) return prov.name;
	}
	for (const [name, aliases] of provinceAlias) {
		if (fallbackName && fallbackName !== name) continue;
		for (const alias of aliases) {
			if (new RegExp(`(?<![A-Za-z])${boundary(alias)}(?![A-Za-z])`, 'i').test(text)) {
				return name;
			}
		}
	}
	return null;
}

// ---------------------------------------------------------------- baca data

// Agregat SKD lulus akhir 2024 per jabatan + jenis formasi.
// Dibangun oleh scripts/build-skd-jenis.mjs dari Detail_Final.csv.
const skdJenisRaw = readJson(join(root, 'data', 'skd-2024-per-jenis.json'));
const skdJenis = skdJenisRaw.data ?? {};
const skdInstansiRaw = readJson(join(root, 'data', 'skd-2024-per-instansi.json'));
const skdInstansi = skdInstansiRaw.data ?? {};
const JENIS_2024 = {
	'PUTRA/PUTRI PAPUA': 'PUTRA/PUTRI PAPUA DAN PAPUA BARAT'
};

/**
 * Acuan kasar untuk jabatan yang tidak punya data 2024: gabungan semua jabatan dalam
 * instansi yang sama (per jenis), lalu gabungan nasional per jenis. Min/max diambil
 * dari kelompok, median = rata-rata median berbobot n (pendekatan). Selalu diberi label
 * "acuan kasar" di UI.
 */
function gabung(daftar) {
	let n = 0;
	let min = Infinity;
	let max = -Infinity;
	let medN = 0;
	for (const g of daftar) {
		if (!g?.n) continue;
		n += g.n;
		min = Math.min(min, g.min);
		max = Math.max(max, g.max);
		medN += g.med * g.n;
	}
	return n ? { n, min, max, med: Math.round(medN / n) } : null;
}
const kasarInstansi = new Map();
const kasarNasionalKelompok = new Map();
for (const [inst, perJabatan] of Object.entries(skdInstansi)) {
	for (const perJenis of Object.values(perJabatan)) {
		for (const [jenis, g] of Object.entries(perJenis)) {
			const kunci = `${inst}|${jenis}`;
			if (!kasarInstansi.has(kunci)) kasarInstansi.set(kunci, []);
			kasarInstansi.get(kunci).push(g);
			if (!kasarNasionalKelompok.has(jenis)) kasarNasionalKelompok.set(jenis, []);
			kasarNasionalKelompok.get(jenis).push(g);
		}
	}
}
const kasarInstansiGabung = new Map([...kasarInstansi].map(([k, v]) => [k, gabung(v)]));
const kasarNasional = new Map([...kasarNasionalKelompok].map(([k, v]) => [k, gabung(v)]));
// Nama instansi 2026 hasil pemekaran → induk 2024.
const INDUK_INSTANSI_2024 = {
	'Kementerian Kehutanan': 'Kementerian Lingkungan Hidup dan Kehutanan',
	'Kementerian Hukum': 'Kementerian Hukum dan Hak Asasi Manusia',
	'Kementerian Hak Asasi Manusia': 'Kementerian Hukum dan Hak Asasi Manusia',
	'Kementerian Imigrasi dan Pemasyarakatan': 'Kementerian Hukum dan Hak Asasi Manusia',
	'Kementerian Pendidikan Dasar dan Menengah': 'Kementerian Pendidikan, Kebudayaan, Riset dan Teknologi',
	'Kementerian Pendidikan Tinggi, Sains, dan Teknologi': 'Kementerian Pendidikan, Kebudayaan, Riset dan Teknologi'
};
const skdTingkatStat = { instansi: 0, nasional: 0, 'kasar-instansi': 0, 'kasar-nasional': 0, kosong: 0 };

function skdLulus(jabatan, jenis, instansi) {
	const lokal = skdInstansi[instansi]?.[jabatan]?.[jenis];
	if (lokal && lokal.n >= 20) {
		return { min: lokal.min, med: lokal.med, max: lokal.max, n: lokal.n, tingkat: 'instansi' };
	}
	const nasional = skdJenis[jabatan]?.[jenis];
	if (nasional)
		return { min: nasional.min, med: nasional.med, max: nasional.max, n: nasional.n, tingkat: 'nasional' };
	for (const nama of [instansi, INDUK_INSTANSI_2024[instansi]].filter(Boolean)) {
		const g = kasarInstansiGabung.get(`${nama}|${jenis}`);
		if (g && g.n >= 20) return { ...g, tingkat: 'kasar-instansi' };
	}
	const g = kasarNasional.get(jenis);
	return g ? { ...g, tingkat: 'kasar-nasional' } : null;
}

const formasiRows = readCsv(join(cleanDir, 'formasi_2026_enriched.csv'));
// Nomor CSV hanya dipakai untuk join snapshot; URL dan pilihan tersimpan memakai registri UUID.
const registriPath = join(root, 'data', 'registri-id-2026.json');
const registri = readJson(registriPath);
const publikPerUuid = new Map(registri.map((uuid, i) => [uuid, i + 1]));
const uuidValid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
if (publikPerUuid.size !== registri.length || registri.some((uuid) => !uuidValid.test(uuid))) {
	throw new Error('Registri ID publik tidak valid');
}
const identitas = (r) => JSON.stringify([r.instansi, r.nama_jabatan, r.lokasi_penempatan, r.jenis_formasi, r.kualifikasi_pendidikan].map((v) => v.trim()));
const sumber = readCsv(join(casnDir, 'output', 'formasi_casn_nasional_2026.csv'),
	(r) => [Number(r.no), { uuid: r.id, identitas: identitas(r) }]);
const sumberPerNo = new Map(sumber);
const publikPerNo = new Map();
const uuidAktif = new Set();
for (const r of formasiRows) {
	const no = Number(r.no);
	const raw = sumberPerNo.get(no);
	if (!raw || !uuidValid.test(raw.uuid) || raw.identitas !== identitas(r) || uuidAktif.has(raw.uuid)) {
		throw new Error(`UUID atau join CSV tidak cocok untuk formasi ${no}`);
	}
	uuidAktif.add(raw.uuid);
	if (!publikPerUuid.has(raw.uuid)) publikPerUuid.set(raw.uuid, registri.push(raw.uuid));
	publikPerNo.set(no, publikPerUuid.get(raw.uuid));
}
const tingkatSkd = hitungTingkat(readCsv(join(cleanDir, 'formasi_x_jenis_2024.csv')));
const jurusanRows = readCsv(join(cleanDir, 'jurusan_x_formasi_2026.csv'), (r) => ({
	no: r.no,
	jurusan_2026: r.jurusan_2026,
	jenjang_2026: r.jenjang_2026,
	rumpun_2026: r.rumpun_2026
}));
const ringkasanRows = readCsv(join(cleanDir, 'ringkasan_instansi_2026.csv'));
const audit = readJson(join(cleanDir, 'audit_summary.json'));
const calibration = readJson(join(cleanDir, 'calibration_params.json'));

if (formasiRows.length === 0) throw new Error('formasi_2026_enriched.csv kosong');
if (jurusanRows.length === 0) throw new Error('jurusan_x_formasi_2026.csv kosong');

// ---------------------------------------------------------------- zona

function zonaFor(sinyal) {
	if (/Sangat Ramah|Menarik|Melonjak/i.test(sinyal)) return 'tinggi';
	if (/Waspada/i.test(sinyal)) return 'ketat';
	return 'sedang';
}

// ---------------------------------------------------------------- jurusan

const usedJurusanSlug = new Set();
const jurusanBySlug = new Map();
const jurusanIndex = [];
const jurusanMap = {};
const slugByJurusanName = new Map();

// Alias ejaan: nama yang hanya berbeda spasi/tanda baca digabung ke ejaan yang paling
// sering dipakai ("S-2 PENDIDIKAN OLAH RAGA" → "S-2 PENDIDIKAN OLAHRAGA"). Slug ejaan
// lain dicatat di jurusan-alias.json supaya URL lama tetap jalan.
const kunciEjaan = (nama) => nama.toLowerCase().replace(/[^a-z0-9]/g, '');
const hitungEjaan = new Map();
for (const row of jurusanRows) {
	const nama = row.jurusan_2026.trim();
	hitungEjaan.set(nama, (hitungEjaan.get(nama) ?? 0) + 1);
}
const kanonikPerKunci = new Map();
for (const [nama, n] of hitungEjaan) {
	const k = kunciEjaan(nama);
	const kini = kanonikPerKunci.get(k);
	if (!kini || n > hitungEjaan.get(kini) || (n === hitungEjaan.get(kini) && nama < kini))
		kanonikPerKunci.set(k, nama);
}
const ejaanDigabung = [...hitungEjaan.keys()].filter((nama) => kanonikPerKunci.get(kunciEjaan(nama)) !== nama);
const jurusanAlias = {};

for (const row of jurusanRows) {
	const namaAsli = row.jurusan_2026.trim();
	const nama = kanonikPerKunci.get(kunciEjaan(namaAsli));
	let slug = slugByJurusanName.get(nama);
	if (!slug) {
		slug = uniqueSlug(nama, usedJurusanSlug);
		slugByJurusanName.set(nama, slug);
		const entry = {
			s: slug,
			n: nama,
			j: row.jenjang_2026.trim(),
			r: row.rumpun_2026.trim(),
			c: 0
		};
		jurusanBySlug.set(slug, entry);
		jurusanIndex.push(entry);
		jurusanMap[slug] = [];
	}
	const id = Number(row.no);
	const list = jurusanMap[slug];
	if (list[list.length - 1] !== id) list.push(id);
	jurusanBySlug.get(slug).c++;
}
// Rapikan pemetaan: ejaan gabungan bisa menyisipkan id ganda/tak berurutan.
for (const [slug, ids] of Object.entries(jurusanMap)) {
	jurusanMap[slug] = [...new Set(ids)].sort((a, b) => a - b);
}
// Pasangan (ejaan asli, formasi) sebelum digabung = angka audit; selisihnya = pasangan ganda.
const pasanganAsli = new Set(jurusanRows.map((row) => `${row.jurusan_2026.trim()}|${row.no}`)).size;
const pemetaanGanda =
	pasanganAsli - Object.values(jurusanMap).reduce((acc, ids) => acc + ids.length, 0);
// Slug lama = slug yang dulu diberikan ke setiap ejaan asli (urutan baris sama).
const slugLama = new Map();
const slugLamaDipakai = new Set();
for (const row of jurusanRows) {
	const nama = row.jurusan_2026.trim();
	if (!slugLama.has(nama)) slugLama.set(nama, uniqueSlug(nama, slugLamaDipakai));
}
for (const k of Object.keys(jurusanAlias)) delete jurusanAlias[k];
for (const nama of hitungEjaan.keys()) {
	const lama = slugLama.get(nama);
	const baru = slugByJurusanName.get(kanonikPerKunci.get(kunciEjaan(nama)));
	if (lama !== baru && !jurusanBySlug.has(lama)) jurusanAlias[lama] = baru;
}

// ---------------------------------------------------------------- formasi

const COLS = [
	'id',
	'instansi',
	'jabatan',
	'jenis',
	'kuota',
	'lokasi',
	'provinsi',
	'jmlJurusan',
	'gajiMin',
	'gajiMax',
	'usia',
	'str',
	'zona',
	'estRasio',
	'estLow',
	'estBase',
	'estHigh',
	'keyakinan',
	'skdMin',
	'skdMed',
	'skdMax',
	'skdN',
	'skdTingkat',
	'lat',
	'lon',
	'geoSumber',
	'geoNama',
	'geoAkurasi',
	'fill24',
	'rasio24'
];

const rows = [];
const details = {};
const geoStats = { kota: 0, provinsi: 0, instansi: 0 };
const provinsiBerubah = { dariNasional: 0, koreksi: 0 };
const geoAkurasiStats = { kantor: 0, ibukota: 0, instansi: 0, centroid: 0 };
const instansiStats = new Map();

for (const r of formasiRows) {
	const id = Number(r.no);
	if (!Number.isFinite(id)) continue;
	const instansi = r.instansi.trim();
	const lokasi = r.lokasi_penempatan.trim();
	const provinsiSumber = r.provinsi_penempatan.trim();
	const sinyal = r.sinyal_peluang_2026.trim();
	const zona = zonaFor(sinyal);
	const kuota = num(r.jumlah_kebutuhan) ?? 0;
	const jenis = r.jenis_formasi.trim();
	const skd = skdLulus(
		r.nama_jabatan.trim().toUpperCase(),
		JENIS_2024[jenis] ?? jenis,
		instansi
	);

	let lat = null;
	let lon = null;
	let geoSumber = 'instansi';
	let geoNama = '';
	let geoAkurasi = 'instansi';

	const city = matchCity(lokasi, provinsiSumber);
	let provinceHit = null;
	if (city) {
		const kantor = kantorKota.get(city.kode);
		if (kantor) {
			lat = kantor.lat;
			lon = kantor.lon;
			geoNama = kantor.nama;
			geoAkurasi = kantor.akurasi;
		} else {
			lat = city.lat;
			lon = city.lon;
			geoNama = `${city.nama}, ${city.provinsi}`;
			geoAkurasi = 'centroid';
		}
		geoSumber = 'kota';
	} else {
		provinceHit = matchProvince(
			normalLokasi(lokasi),
			provinsiSumber === 'NASIONAL' ? null : provinsiSumber
		);
		if (!provinceHit && provinsiSumber !== 'NASIONAL')
			provinceHit = matchProvince(provinsiSumber, provinsiSumber);
		const kantor = provinceHit ? kantorProvinsi.get(provinceHit) : null;
		const centroid = provinceHit ? provinceCentroids.get(provinceHit) : null;
		if (kantor) {
			lat = kantor.lat;
			lon = kantor.lon;
			geoSumber = 'provinsi';
			geoNama = kantor.nama;
			geoAkurasi = kantor.akurasi;
		} else if (centroid) {
			lat = centroid.lat;
			lon = centroid.lon;
			geoSumber = 'provinsi';
			geoNama = `Provinsi ${provinceHit}`;
			geoAkurasi = 'centroid';
		} else {
			const geo = instansiGeo.get(instansi);
			lat = geo?.lat ?? -6.2;
			lon = geo?.lon ?? 106.8167;
			geoSumber = 'instansi';
			geoNama = geo ? `Kantor pusat ${instansi}` : 'Jakarta (perkiraan)';
			geoAkurasi = 'instansi';
		}
	}
	// Provinsi penempatan efektif: ikut kab/kota hasil geolokasi (memperbaiki label induk RS
	// dan provinsi lama sebelum pemekaran). NASIONAL hanya bila tidak ada lokasi yang terbaca.
	const provinsi = city?.provinsi || provinceHit || provinsiSumber;
	if (provinsi !== provinsiSumber) provinsiBerubah[provinsiSumber === 'NASIONAL' ? 'dariNasional' : 'koreksi']++;
	skdTingkatStat[skd?.tingkat ?? 'kosong']++;
	geoStats[geoSumber]++;
	geoAkurasiStats[geoAkurasi]++;

	const stat = instansiStats.get(instansi) ?? { formasi: 0, kuota: 0 };
	stat.formasi++;
	stat.kuota += kuota;
	instansiStats.set(instansi, stat);

	rows.push([
		id,
		instansi,
		r.nama_jabatan.trim(),
		r.jenis_formasi.trim(),
		kuota,
		lokasi,
		provinsi,
		num(r.jml_jurusan_syarat) ?? 0,
		num(r.penghasilan_min),
		num(r.penghasilan_max),
		r.rentang_usia.trim(),
		r.butuh_str === 'True',
		zona,
		num(r.est_rasio_2026),
		num(r.est_pendaftar_low),
		num(r.est_pendaftar_base),
		num(r.est_pendaftar_high),
		r.est_keyakinan.trim(),
		skd?.min ?? null,
		skd?.med ?? null,
		skd?.max ?? null,
		skd?.n ?? null,
		skd?.tingkat ?? null,
		round(lat, 5),
		round(lon, 5),
		geoSumber,
		geoNama,
		geoAkurasi,
		num(r.jab_fill_rate_2024),
		num(r.jab_rasio_nasional_2024)
	]);

	const detail = {
		provinsiSumber: provinsiSumber !== provinsi ? provinsiSumber : null,
		sinyal,
		kualifikasi: r.kualifikasi_pendidikan.trim(),
		catatan: r.catatan_hist_instansi.trim(),
		estMetode: r.est_metode.trim(),
		rasioRef: num(r.rasio_saingan_ref),
		rasioRefSumber: r.rasio_ref_sumber.trim(),
		skdSumber: skd
			? {
					instansi: 'BKN 2024 · lulus akhir · instansi',
					nasional: 'BKN 2024 · lulus akhir · nasional jabatan',
					'kasar-instansi': 'BKN 2024 · lulus akhir · acuan kasar (semua jabatan di instansi)',
					'kasar-nasional': 'BKN 2024 · lulus akhir · acuan kasar (semua jabatan nasional)'
				}[skd.tingkat]
			: '',
		suplaiNasional: num(r.suplai_lulusan_nasional_u35),
		suplaiLokal: num(r.suplai_lulusan_lokal_u35),
		kampusUtama: r.kampus_utama_daerah.trim(),
		faktorRegional: num(r.faktor_suplai_regional),
		instKuota21: num(r.inst_kuota_2021),
		instRasio21: num(r.inst_rasio_2021),
		instFill21: num(r.inst_fill_2021),
		instKuota24: num(r.inst_kuota_2024),
		instPelamar24: num(r.inst_pelamar_2024),
		instRasio24: num(r.inst_rasio_2024),
		instFill24: num(r.inst_fill_2024),
		instSisa24: num(r.inst_sisa_2024),
		kuotaVs2024: num(r.rasio_kuota_26_vs_24),
		jabKuota24: num(r.jab_kuota_nasional_2024),
		jabPelamar24: num(r.jab_pelamar_nasional_2024),
		jabRasio24: num(r.jab_rasio_nasional_2024),
		jabFill24: num(r.jab_fill_rate_2024),
		jabSkdMin24: num(r.jab_skd_min_lulus_2024),
		jabSkdMed24: num(r.jab_skd_med_lulus_2024)
	};
	details[id] = Object.fromEntries(
		Object.entries(detail).filter(([, value]) => value !== null && value !== '')
	);
}

// ---------------------------------------------------------------- instansi

const usedInstansiSlug = new Set();
const instansiList = ringkasanRows.map((r) => {
	const nama = r.instansi.trim();
	const geo = instansiGeo.get(nama);
	const stat = instansiStats.get(nama) ?? { formasi: 0, kuota: 0 };
	return {
		slug: uniqueSlug(nama, usedInstansiSlug),
		nama,
		kuota: stat.kuota,
		formasi: stat.formasi,
		kuotaResmi: num(r.kuota_2026),
		gajiMin: num(r.min_gaji_2026),
		gajiMax: num(r.max_gaji_2026),
		catatan: r.catatan_hist_instansi.trim(),
		sinyal: r.sinyal_peluang_2026.trim(),
		zona: zonaFor(r.sinyal_peluang_2026),
		kuota21: num(r.inst_kuota_2021),
		rasio21: num(r.inst_rasio_2021),
		fill21: num(r.inst_fill_2021),
		kuota24: num(r.inst_kuota_2024),
		pelamar24: num(r.inst_pelamar_2024),
		rasio24: num(r.inst_rasio_2024),
		fill24: num(r.inst_fill_2024),
		sisa24: num(r.inst_sisa_2024),
		estLow: num(r.est_pendaftar_low),
		estBase: num(r.est_pendaftar_base),
		estHigh: num(r.est_pendaftar_high),
		estRasio: num(r.est_rasio_2026),
		lat: geo?.lat ?? null,
		lon: geo?.lon ?? null,
		geoAkurasi: geo?.akurasi ?? 'tidak tersedia'
	};
});

// ---------------------------------------------------------------- tulis

const totalFormasi = rows.length;
const totalPemetaan = Object.values(jurusanMap).reduce((acc, ids) => acc + ids.length, 0);

const countRows = (file) => readCsv(join(cleanDir, file), () => true).length;
const datasetRows = {
	formasi_2026_enriched: totalFormasi,
	jurusan_x_formasi_2026: totalPemetaan,
	ringkasan_instansi_2026: instansiList.length,
	formasi_unik_2024: countRows('formasi_unik_2024.csv'),
	formasi_x_jenis_2024: countRows('formasi_x_jenis_2024.csv'),
	jurusan_x_formasi_2024: countRows('jurusan_x_formasi_2024.csv'),
	profil_jurusan_2024: countRows('profil_jurusan_2024.csv'),
	instansi_2021_2024: countRows('instansi_2021_2024.csv'),
	head_to_head_instansi_2021_2024: countRows('head_to_head_instansi_2021_2024.csv'),
	jabatan_2021_vs_2024: countRows('jabatan_2021_vs_2024.csv'),
	pddikti_lulusan_nasional_prodi: countRows('pddikti_lulusan_nasional_prodi.csv'),
	pddikti_lulusan_prov_prodi: countRows('pddikti_lulusan_prov_prodi.csv'),
	pddikti_top_kampus_prov_prodi: countRows('pddikti_top_kampus_prov_prodi.csv'),
	tukin_pusat_semua: countRows('tukin_pusat_semua.csv'),
	tpp_pemda_552: countRows('tpp_pemda_552.csv'),
	tukin_instansi_2026: countRows('tukin_instansi_2026.csv')
};

const referensiResmi = { ...(audit.referensi_resmi_2026 ?? {}) };
const belumTayang = referensiResmi.instansi_belum_tayang;
referensiResmi.instansi_belum_tayang = Array.isArray(belumTayang)
	? belumTayang
	: belumTayang
		? [belumTayang]
		: [];

const meta = {
	generatedAt: new Date().toISOString(),
	sumberGeneratedAt: audit.generated_at ?? null,
	kalibrasiGeneratedAt: calibration.generated_at ?? null,
	counts: audit.counts ?? {},
	referensiResmi,
	kalibrasi: calibration,
	skd: {
		sumber: skdJenisRaw.sumber,
		definisi: skdJenisRaw.definisi,
		populasi: skdJenisRaw.populasi_lulus,
		dipakai: skdJenisRaw.dipakai,
		kelompok: skdJenisRaw.jumlah_kelompok,
		generatedAt: skdJenisRaw.generated_at
	},
	eksplorer: {
		formasi: totalFormasi,
		jurusan: jurusanIndex.length,
		pemetaan: totalPemetaan,
		instansi: instansiList.length,
		geo: geoStats,
		geoAkurasi: geoAkurasiStats,
		geoPersenKota: round((geoStats.kota / totalFormasi) * 100, 1),
		provinsiBerubah,
		skdTingkat: skdTingkatStat,
		jurusanAlias: {
			digabung: ejaanDigabung.length,
			pemetaanGanda,
			contoh: ejaanDigabung.slice(0, 10)
		},
		datasets: datasetRows
	},
	atribusi: 'Data peta © OpenStreetMap contributors (ODbL)'
};

writeFileSync(registriPath + '.tmp', '[\n' + registri.map((id) => JSON.stringify(id)).join(',\n') + '\n]\n');
renameSync(registriPath + '.tmp', registriPath);
writeFileSync(join(outData, 'id-publik.json'), JSON.stringify(Object.fromEntries([...publikPerNo].filter(([no, id]) => no !== id))));
writeFileSync(join(outData, 'tingkat-skd.json'), JSON.stringify(tingkatSkd));
writeFileSync(join(outData, 'formasi.json'), JSON.stringify({ cols: COLS, rows }));
writeFileSync(join(outData, 'formasi-detail.json'), JSON.stringify(details));
writeFileSync(join(outData, 'jurusan-map.json'), JSON.stringify(jurusanMap));
writeFileSync(join(outData, 'jurusan-index.json'), JSON.stringify(jurusanIndex));
writeFileSync(join(outData, 'jurusan-alias.json'), JSON.stringify(jurusanAlias));
writeFileSync(join(outData, 'instansi.json'), JSON.stringify(instansiList));
writeFileSync(join(outData, 'meta.json'), JSON.stringify(meta, null, 1));

const wilayahClient = cities
	.map((c) => {
		const kantor = kantorKota.get(c.kode);
		return {
			k: c.kode,
			n: c.tipe === 'kota' ? c.namaLengkap : `Kabupaten ${c.nama}`,
			p: c.provinsi,
			lat: round(kantor?.lat ?? c.lat, 4),
			lon: round(kantor?.lon ?? c.lon, 4),
			akurasi: kantor?.akurasi ?? 'centroid',
			t: kantor?.nama ?? `Ibu kota ${c.nama}`
		};
	})
	.sort((a, b) => a.n.localeCompare(b.n, 'id'));

writeFileSync(join(outStatic, 'jurusan-index.json'), JSON.stringify(jurusanIndex));
writeFileSync(join(outStatic, 'wilayah.json'), JSON.stringify(wilayahClient));
writeFileSync(join(outData, 'wilayah.json'), JSON.stringify(wilayahClient));

console.log('Dataset eksplorer ditulis.');
console.log(
	`  formasi=${totalFormasi} jurusan=${jurusanIndex.length} pemetaan=${totalPemetaan} instansi=${instansiList.length}`
);
console.log(
	`  geolokasi: kota=${geoStats.kota} provinsi=${geoStats.provinsi} instansi=${geoStats.instansi} (${meta.eksplorer.geoPersenKota}% kota)`
);
if (kantorDitolak.length)
	console.log(`  titik kantor diabaikan (terlalu jauh dari kab/kota): ${kantorDitolak.length} — ${kantorDitolak.join('; ')}`);
console.log(
	`  provinsi efektif: ${provinsiBerubah.dariNasional} dari NASIONAL, ${provinsiBerubah.koreksi} dikoreksi ke provinsi kab/kota`
);
console.log(`  sumber: ${cleanDir}`);

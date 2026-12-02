#!/usr/bin/env node
/**
 * Bangun dataset eksplorer Radar Formasi dari hasil pipeline Scraping CASN.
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
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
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
	return {
		kode: c.id,
		nama: name,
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
const kantorKota = new Map(Object.entries(kantorData.kabupaten_kota));

// Pencocokan nama wilayah: spasi dibuat fleksibel (Tanjung Balai = Tanjungbalai).
const boundary = (text) =>
	text
		.split(/\s+/)
		.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
		.join('\\s*');

const cityMatchers = [...cities]
	.filter((c) => c.nama)
	.sort((a, b) => b.nama.length - a.nama.length)
	.map((c) => ({
		...c,
		upper: c.nama.toUpperCase(),
		re: new RegExp(`(?<![A-Za-z])${boundary(c.nama)}(?![A-Za-z])`, 'i')
	}));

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

function matchCity(text) {
	const upper = text.toUpperCase();
	for (const city of cityMatchers) {
		if (!upper.includes(city.upper)) continue;
		if (city.re.test(text)) return city;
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

// Rentang SKD lulus 2024 per jabatan + jenis formasi.
// Jangan dicampur antar jenis: nilai UMUM tidak boleh memakai peserta
// disabilitas/Papua/cum laude.
const jabatanByFormasiKey = new Map();
const skdByJabatanJenis = new Map();

function tambahSkd(jabatan, jenis, min, med, max) {
	if (!jabatan || !jenis) return;
	const key = `${jabatan}|${jenis}`;
	let agg = skdByJabatanJenis.get(key);
	if (!agg) {
		agg = { min: [], med: [], max: [] };
		skdByJabatanJenis.set(key, agg);
	}
	if (min != null) agg.min.push(min);
	if (med != null) agg.med.push(med);
	if (max != null) agg.max.push(max);
}

const formasiUnik2024 = readCsv(join(cleanDir, 'formasi_unik_2024.csv'), (r) => ({
	formasi_key: r.formasi_key,
	jabatan: (r.jabatan_norm ?? '').trim().toUpperCase(),
	jenis: (r.daftar_jenis_formasi ?? '').trim(),
	min: r.skor_skd_min_lulus,
	med: r.skor_skd_med_lulus,
	max: r.skor_skd_max_lulus
}));

for (const row of formasiUnik2024) {
	if (!row.formasi_key) continue;
	if (!jabatanByFormasiKey.has(row.formasi_key)) {
		jabatanByFormasiKey.set(row.formasi_key, row.jabatan);
	}
	// Hanya formasi bertipe tunggal yang bisa dipastikan jenisnya.
	if (!row.jenis || row.jenis.includes('|')) continue;
	tambahSkd(row.jabatan, row.jenis, num(row.min), num(row.med), num(row.max));
}

for (const row of readCsv(join(cleanDir, 'formasi_x_jenis_2024.csv'), (r) => ({
	formasi_key: r.formasi_key,
	jenis: (r.jenis_formasi ?? '').trim(),
	min: r.skor_skd_min_lulus_jenis
}))) {
	const jabatan = jabatanByFormasiKey.get(row.formasi_key);
	const min = num(row.min);
	if (min != null) tambahSkd(jabatan, row.jenis, min, null, null);
}

const median = (values) => {
	if (values.length === 0) return null;
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
};

const skdCache = new Map();

function skdLulus(jabatan, jenis) {
	const key = `${jabatan}|${jenis}`;
	if (skdCache.has(key)) return skdCache.get(key);
	const agg = skdByJabatanJenis.get(key);
	if (!agg || agg.min.length === 0) {
		skdCache.set(key, null);
		return null;
	}
	const result = {
		min: Math.min(...agg.min),
		med: median(agg.med),
		max: agg.max.length > 0 ? Math.max(...agg.max) : null
	};
	skdCache.set(key, result);
	return result;
}

const JENIS_2024 = {
	'PUTRA/PUTRI PAPUA': 'PUTRA/PUTRI PAPUA DAN PAPUA BARAT'
};
const formasiRows = readCsv(join(cleanDir, 'formasi_2026_enriched.csv'));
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

for (const row of jurusanRows) {
	const nama = row.jurusan_2026.trim();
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
	'lat',
	'lon',
	'geoSumber',
	'geoNama',
	'geoAkurasi'
];

const rows = [];
const details = {};
const geoStats = { kota: 0, provinsi: 0, instansi: 0 };
const geoAkurasiStats = { kantor: 0, ibukota: 0, instansi: 0, centroid: 0 };
const instansiStats = new Map();

for (const r of formasiRows) {
	const id = Number(r.no);
	if (!Number.isFinite(id)) continue;
	const instansi = r.instansi.trim();
	const lokasi = r.lokasi_penempatan.trim();
	const provinsi = r.provinsi_penempatan.trim();
	const sinyal = r.sinyal_peluang_2026.trim();
	const zona = zonaFor(sinyal);
	const kuota = num(r.jumlah_kebutuhan) ?? 0;
	const jenis = r.jenis_formasi.trim();
	const skd = skdLulus(r.nama_jabatan.trim().toUpperCase(), JENIS_2024[jenis] ?? jenis);

	let lat = null;
	let lon = null;
	let geoSumber = 'instansi';
	let geoNama = '';
	let geoAkurasi = 'instansi';

	const city = matchCity(lokasi);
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
		provinceHit = matchProvince(lokasi, provinsi === 'NASIONAL' ? null : provinsi);
		if (!provinceHit && provinsi !== 'NASIONAL') provinceHit = matchProvince(provinsi, provinsi);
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
		round(lat, 5),
		round(lon, 5),
		geoSumber,
		geoNama,
		geoAkurasi
	]);

	const detail = {
		sinyal,
		kualifikasi: r.kualifikasi_pendidikan.trim(),
		catatan: r.catatan_hist_instansi.trim(),
		estMetode: r.est_metode.trim(),
		rasioRef: num(r.rasio_saingan_ref),
		rasioRefSumber: r.rasio_ref_sumber.trim(),
		skdSumber: skd ? 'Rentang lulus 2024 per jenis formasi' : '',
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

const meta = {
	generatedAt: new Date().toISOString(),
	sumberGeneratedAt: audit.generated_at ?? null,
	kalibrasiGeneratedAt: calibration.generated_at ?? null,
	counts: audit.counts ?? {},
	referensiResmi: audit.referensi_resmi_2026 ?? {},
	kalibrasi: calibration,
	eksplorer: {
		formasi: totalFormasi,
		jurusan: jurusanIndex.length,
		pemetaan: totalPemetaan,
		instansi: instansiList.length,
		geo: geoStats,
		geoAkurasi: geoAkurasiStats,
		geoPersenKota: round((geoStats.kota / totalFormasi) * 100, 1),
		datasets: datasetRows
	},
	atribusi: 'Data peta © OpenStreetMap contributors (ODbL)'
};

writeFileSync(join(outData, 'formasi.json'), JSON.stringify({ cols: COLS, rows }));
writeFileSync(join(outData, 'formasi-detail.json'), JSON.stringify(details));
writeFileSync(join(outData, 'jurusan-map.json'), JSON.stringify(jurusanMap));
writeFileSync(join(outData, 'jurusan-index.json'), JSON.stringify(jurusanIndex));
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
console.log(`  sumber: ${cleanDir}`);

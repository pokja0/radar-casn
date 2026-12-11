import formasiRaw from '#lib/data/formasi.json';
import instansiRaw from '#lib/data/instansi.json';
import jurusanIndexRaw from '#lib/data/jurusan-index.json';
import jurusanMapRaw from '#lib/data/jurusan-map.json';
import metaRaw from '#lib/data/meta.json';
import wilayahRaw from '#lib/data/wilayah.json';
import type {
	Formasi,
	HasilFormasi,
	Instansi,
	Jurusan,
	QueryFormasi,
	SortKey,
	Wilayah,
	Zona
} from '#lib/types';

const cols = formasiRaw.cols as string[];

const FORMASI = new Map<number, Formasi>();
for (const row of formasiRaw.rows as unknown[][]) {
	const obj: Record<string, unknown> = {};
	for (let i = 0; i < cols.length; i++) obj[cols[i]] = row[i] ?? null;
	const formasi = obj as unknown as Formasi;
	FORMASI.set(formasi.id, formasi);
}

export const JURUSAN: Jurusan[] = jurusanIndexRaw as Jurusan[];
const JURUSAN_MAP = jurusanMapRaw as Record<string, number[]>;
const JURUSAN_BY_SLUG = new Map(JURUSAN.map((j) => [j.s, j]));

const WILAYAH: Wilayah[] = wilayahRaw as Wilayah[];
const WILAYAH_BY_KODE = new Map(WILAYAH.map((w) => [w.k, w]));

export const INSTANSI: Instansi[] = instansiRaw as Instansi[];
const INSTANSI_BY_SLUG = new Map(INSTANSI.map((i) => [i.slug, i]));
const INSTANSI_SLUG_BY_NAME = new Map(INSTANSI.map((i) => [i.nama, i.slug]));

export const META = metaRaw as {
	generatedAt: string;
	sumberGeneratedAt: string | null;
	kalibrasiGeneratedAt: string | null;
	counts: Record<string, number>;
	referensiResmi: {
		instansi_total?: number;
		kuota_total?: number;
		cakupan_kuota_persen?: number;
		instansi_belum_tayang?: string[];
	};
	kalibrasi: Record<string, unknown>;
	skd: {
		sumber: string;
		definisi: string;
		populasi: number;
		dipakai: number;
		kelompok: number;
		generatedAt: string;
	};
	eksplorer: {
		formasi: number;
		jurusan: number;
		pemetaan: number;
		instansi: number;
		geo: Record<string, number>;
		geoAkurasi: Record<string, number>;
		geoPersenKota: number;
		datasets: Record<string, number>;
	};
	atribusi: string;
	bayes?: Bayes;
};

export interface Bayes {
	metode: string;
	rilisTerakhir: string;
	sumberRilis: string;
	jumlahRilis: number;
	jadwal: { buka: string; tutup: string };
	tauTerakhir: number;
	pelamarTerakhir: number;
	submitTerakhir: number;
	kNasional: number;
	kNasionalSd: number;
	proyeksiTotal: number;
	proyeksiTotalLow: number;
	proyeksiTotalHigh: number;
	totalPriorPelamar: number;
	rasioSkdPerPelamar: number;
	ambang: { longgar: number; ketat: number };
	interval: number;
	zona: Record<Zona, number>;
	backtest: {
		keterangan: string;
		instansi: number;
		mdapeBayesPct: number;
		mdapePriorPct: number;
		cakupan80Pct: number;
	} | null;
	parameter: Record<string, unknown>;
	generatedAt: string;
}

// Indeks balik: formasi -> jurusan, jenjang, rumpun.
const FORMASI_JURUSAN = new Map<number, string[]>();
const FORMASI_JENJANG = new Map<number, Set<string>>();
const FORMASI_RUMPUN = new Map<number, Set<string>>();

for (const [slug, ids] of Object.entries(JURUSAN_MAP)) {
	const jurusan = JURUSAN_BY_SLUG.get(slug);
	if (!jurusan) continue;
	for (const id of ids) {
		let list = FORMASI_JURUSAN.get(id);
		if (!list) {
			list = [];
			FORMASI_JURUSAN.set(id, list);
		}
		list.push(slug);

		let jenjang = FORMASI_JENJANG.get(id);
		if (!jenjang) {
			jenjang = new Set();
			FORMASI_JENJANG.set(id, jenjang);
		}
		jenjang.add(jurusan.j);

		let rumpun = FORMASI_RUMPUN.get(id);
		if (!rumpun) {
			rumpun = new Set();
			FORMASI_RUMPUN.set(id, rumpun);
		}
		rumpun.add(jurusan.r);
	}
}

const PROVINSI = [...new Set([...FORMASI.values()].map((f) => f.provinsi))]
	.filter(Boolean)
	.sort((a, b) => (a === 'NASIONAL' ? 1 : b === 'NASIONAL' ? -1 : a.localeCompare(b, 'id')));

const JENIS = [...new Set([...FORMASI.values()].map((f) => f.jenis))].filter(Boolean).sort();

const normalJabatan = (nama: string) => nama.trim().toLowerCase().replace(/\s+/g, ' ');
const kataCari = (value?: string) =>
	value
		? value
				.trim()
				.toLowerCase()
				.split(/\s+/)
				.filter(Boolean)
		: [];
const cocokCari = (formasi: Formasi, kata: string[]) =>
	kata.length === 0 ||
	kata.every((k) => `${formasi.instansi} ${formasi.jabatan}`.toLowerCase().includes(k));
const NORM_BY_ID = new Map<number, string>();
const JABATAN_BY_NORM = new Map<string, string>();
const JABATAN_PER_INSTANSI = new Map<string, Set<string>>();
for (const formasi of FORMASI.values()) {
	const key = normalJabatan(formasi.jabatan);
	NORM_BY_ID.set(formasi.id, key);
	if (!JABATAN_BY_NORM.has(key)) JABATAN_BY_NORM.set(key, formasi.jabatan);
	let set = JABATAN_PER_INSTANSI.get(formasi.instansi);
	if (!set) {
		set = new Set();
		JABATAN_PER_INSTANSI.set(formasi.instansi, set);
	}
	set.add(formasi.jabatan);
}
const JABATAN = [...JABATAN_BY_NORM.values()].sort((a, b) => a.localeCompare(b, 'id'));
const JABATAN_BY_INSTANSI = new Map(
	INSTANSI.map((i) => [
		i.slug,
		[...(JABATAN_PER_INSTANSI.get(i.nama) ?? [])].sort((a, b) => a.localeCompare(b, 'id'))
	])
);

// Urutan tampil: S-1, S-2, S-3, diploma, lalu SMA/sederajat. Jenjang baru yang
// belum terdaftar di sini diletakkan setelah daftar, urut alfabetis.
const URUTAN_JENJANG = [
	'S-1',
	'S-2/Spesialis',
	'S-3',
	'D-III',
	'D-IV',
	'Profesi',
	'SLTA/SMA/SMK',
	'Lainnya'
];
const PERINGKAT_JENJANG = new Map(URUTAN_JENJANG.map((jenjang, i) => [jenjang, i]));
const JENJANG = [...new Set(JURUSAN.map((j) => j.j))]
	.filter(Boolean)
	.sort((a, b) => {
		const pa = PERINGKAT_JENJANG.get(a) ?? URUTAN_JENJANG.length;
		const pb = PERINGKAT_JENJANG.get(b) ?? URUTAN_JENJANG.length;
		return pa - pb || a.localeCompare(b, 'id');
	});
const RUMPUN = [...new Set(JURUSAN.map((j) => j.r))].filter(Boolean).sort();

export function getFilterOptions() {
	return {
		provinsi: PROVINSI,
		jenis: JENIS,
		instansi: INSTANSI.map((i) => ({ slug: i.slug, nama: i.nama })),
		jenjang: JENJANG,
		rumpun: RUMPUN
	};
}

export const getJurusan = (slug: string): Jurusan | undefined => JURUSAN_BY_SLUG.get(slug);

export const getWilayah = (kode: string): Wilayah | undefined => WILAYAH_BY_KODE.get(kode);

export const getInstansi = (slug: string): Instansi | undefined => INSTANSI_BY_SLUG.get(slug);

export const cariInstansiNama = (nama: string): Instansi | undefined =>
	INSTANSI.find((i) => i.nama === nama);

export function getFormasi(id: number): Formasi | undefined {
	return FORMASI.get(id);
}

export function getJurusanFormasi(id: number): Jurusan[] {
	const slugs = FORMASI_JURUSAN.get(id) ?? [];
	return slugs
		.map((slug) => JURUSAN_BY_SLUG.get(slug))
		.filter((j): j is Jurusan => Boolean(j))
		.sort((a, b) => a.n.localeCompare(b.n, 'id'));
}

const R = 6371;
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
	const toRad = (deg: number) => (deg * Math.PI) / 180;
	const dLat = toRad(lat2 - lat1);
	const dLon = toRad(lon2 - lon1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
	return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export interface AsalJarak {
	label: string;
	titik: string;
	lat: number;
	lon: number;
}

function asalJarak(params: QueryFormasi): AsalJarak | null {
	if (
		typeof params.lat === 'number' &&
		typeof params.lon === 'number' &&
		Number.isFinite(params.lat) &&
		Number.isFinite(params.lon)
	) {
		return { label: 'Lokasi perangkat', titik: 'Lokasi perangkat', lat: params.lat, lon: params.lon };
	}
	if (params.wilayah) {
		const wilayah = WILAYAH_BY_KODE.get(params.wilayah);
		if (wilayah)
			return {
				label: `${wilayah.n}, ${wilayah.p}`,
				titik: wilayah.t ?? wilayah.n,
				lat: wilayah.lat,
				lon: wilayah.lon
			};
	}
	return null;
}

export function sortDefault(params: QueryFormasi): SortKey {
	if (params.jurusan) return 'peluang';
	if (params.wilayah || params.lat != null) return 'jarak';
	return 'kuota';
}

export interface HasilPencarian {
	items: HasilFormasi[];
	total: number;
	page: number;
	pageSize: number;
	totalPages: number;
	hasMore: boolean;
	asal: AsalJarak | null;
	jurusan: Jurusan | null;
	facets: {
		provinsi: Record<string, number>;
		jenis: Record<string, number>;
	};
}

const CACHE_MAX = 64;
const cachePencarian = new Map<string, HasilPencarian>();
const cacheOpsi = new Map<string, OpsiCascading>();

function kunciParams(params: QueryFormasi): string {
	return JSON.stringify({
		...params,
		instansi: params.instansi ? [...params.instansi].sort() : undefined,
		jabatan: params.jabatan ? [...params.jabatan].sort() : undefined
	});
}

function bacaCache<T>(cache: Map<string, T>, key: string): T | undefined {
	const value = cache.get(key);
	if (value === undefined) return undefined;
	// Pindahkan ke ujung supaya entri yang jarang dipakai terbuang lebih dulu.
	cache.delete(key);
	cache.set(key, value);
	return value;
}

function tulisCache<T>(cache: Map<string, T>, key: string, value: T) {
	if (cache.size >= CACHE_MAX) {
		const tertua = cache.keys().next().value;
		if (tertua !== undefined) cache.delete(tertua);
	}
	cache.set(key, value);
}

export function cariFormasi(params: QueryFormasi, pageSize = 20): HasilPencarian {
	const kunci = `${pageSize}|${kunciParams(params)}`;
	const tersimpan = bacaCache(cachePencarian, kunci);
	if (tersimpan) return tersimpan;

	const jurusan = params.jurusan ? (JURUSAN_BY_SLUG.get(params.jurusan) ?? null) : null;
	const asal = asalJarak(params);

	const ids: Iterable<number> = jurusan ? (JURUSAN_MAP[jurusan.s] ?? []) : FORMASI.keys();
	const instansiNamaSet = new Set(
		(params.instansi ?? [])
			.map((slug) => INSTANSI_BY_SLUG.get(slug)?.nama)
			.filter((nama): nama is string => Boolean(nama))
	);
	const jabatanSet = new Set((params.jabatan ?? []).map(normalJabatan));
	const kata = kataCari(params.cari);

	const facetProvinsi: Record<string, number> = {};
	const facetJenis: Record<string, number> = {};
	const hasil: HasilFormasi[] = [];

	for (const id of ids) {
		const formasi = FORMASI.get(id);
		if (!formasi) continue;
		if (params.jenjang && !FORMASI_JENJANG.get(id)?.has(params.jenjang)) continue;
		if (params.rumpun && !FORMASI_RUMPUN.get(id)?.has(params.rumpun)) continue;
		if (params.provinsi && formasi.provinsi !== params.provinsi) continue;
		if (params.jenis && formasi.jenis !== params.jenis) continue;
		if (instansiNamaSet.size > 0 && !instansiNamaSet.has(formasi.instansi)) continue;
		if (jabatanSet.size > 0 && !jabatanSet.has(NORM_BY_ID.get(id) ?? normalJabatan(formasi.jabatan)))
			continue;
		if (!cocokCari(formasi, kata)) continue;

		facetProvinsi[formasi.provinsi] = (facetProvinsi[formasi.provinsi] ?? 0) + 1;
		facetJenis[formasi.jenis] = (facetJenis[formasi.jenis] ?? 0) + 1;

		const jarak = asal
			? Math.round(haversine(asal.lat, asal.lon, formasi.lat, formasi.lon) * 10) / 10
			: null;

		hasil.push({ ...formasi, jarak });
	}

	const sort = params.sort ?? sortDefault(params);
	const nilai = {
		peluang: (f: HasilFormasi) => f.estRasio ?? Number.POSITIVE_INFINITY,
		jarak: (f: HasilFormasi) => f.jarak ?? Number.POSITIVE_INFINITY,
		kuota: (f: HasilFormasi) => -f.kuota,
		skd: (f: HasilFormasi) => f.skdMin ?? Number.POSITIVE_INFINITY
	}[sort];

	hasil.sort((a, b) => {
		const va = nilai(a);
		const vb = nilai(b);
		// Bandingkan langsung supaya nilai kosong (Infinity) tetap di akhir.
		if (va !== vb) return va < vb ? -1 : 1;
		return b.kuota - a.kuota || a.jabatan.localeCompare(b.jabatan, 'id');
	});

	const total = hasil.length;
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const page = Math.min(Math.max(1, Math.floor(params.page ?? 1)), totalPages);
	const awal = (page - 1) * pageSize;

	const hasilPencarian: HasilPencarian = {
		items: hasil.slice(awal, awal + pageSize),
		total,
		page,
		pageSize,
		totalPages,
		hasMore: page < totalPages,
		asal,
		jurusan,
		facets: { provinsi: facetProvinsi, jenis: facetJenis },
	};
	tulisCache(cachePencarian, kunci, hasilPencarian);
	return hasilPencarian;
}

export interface OpsiCascading {
	instansi: { slug: string; nama: string; formasi: number }[];
	jabatan: string[];
	jurusan?: string[];
}

export function getOpsiCascading(
	params: QueryFormasi,
	opsi: { jurusan?: boolean } = {}
): OpsiCascading {
	const perluJurusan = opsi.jurusan !== false;
	const paramsOpsi = { ...params };
	delete paramsOpsi.page;
	delete paramsOpsi.sort;
	delete paramsOpsi.wilayah;
	delete paramsOpsi.lat;
	delete paramsOpsi.lon;
	const kunci = `${perluJurusan}|${kunciParams(paramsOpsi)}`;
	const tersimpan = bacaCache(cacheOpsi, kunci);
	if (tersimpan) return tersimpan;

	const instansiSet = new Set(params.instansi ?? []);
	const instansiNamaSet = new Set(
		[...instansiSet]
			.map((slug) => INSTANSI_BY_SLUG.get(slug)?.nama)
			.filter((nama): nama is string => Boolean(nama))
	);
	const jabatanSet = new Set((params.jabatan ?? []).map(normalJabatan));
	const kata = kataCari(params.cari);
	const jurusanSet = params.jurusan ? new Set(JURUSAN_MAP[params.jurusan] ?? []) : null;
	const instansiOpsi = new Map<string, number>();
	const jabatanOpsi = new Set<string>();
	const jurusanOpsi = new Set<string>();

	const cocok = (formasi: Formasi, id: number, skip: 'instansi' | 'jabatan' | 'jurusan') => {
		if (skip !== 'instansi' && instansiNamaSet.size > 0 && !instansiNamaSet.has(formasi.instansi))
			return false;
		if (
			skip !== 'jabatan' &&
			jabatanSet.size > 0 &&
			!jabatanSet.has(NORM_BY_ID.get(id) ?? normalJabatan(formasi.jabatan))
		)
			return false;
		if (skip !== 'jurusan' && jurusanSet && !jurusanSet.has(id)) return false;
		if (!cocokCari(formasi, kata)) return false;
		if (params.jenjang && !FORMASI_JENJANG.get(id)?.has(params.jenjang)) return false;
		if (params.rumpun && !FORMASI_RUMPUN.get(id)?.has(params.rumpun)) return false;
		if (params.provinsi && formasi.provinsi !== params.provinsi) return false;
		if (params.jenis && formasi.jenis !== params.jenis) return false;
		return true;
	};

	for (const [id, formasi] of FORMASI) {
		if (cocok(formasi, id, 'instansi')) {
			instansiOpsi.set(formasi.instansi, (instansiOpsi.get(formasi.instansi) ?? 0) + 1);
		}
		if (cocok(formasi, id, 'jabatan')) jabatanOpsi.add(formasi.jabatan);
		if (perluJurusan && cocok(formasi, id, 'jurusan')) {
			for (const slug of FORMASI_JURUSAN.get(id) ?? []) jurusanOpsi.add(slug);
		}
	}

	for (const nama of instansiNamaSet) {
		if (!instansiOpsi.has(nama)) instansiOpsi.set(nama, 0);
	}
	for (const nama of params.jabatan ?? []) {
		if (!jabatanOpsi.has(nama)) jabatanOpsi.add(nama);
	}

	const instansi = [...instansiOpsi.entries()]
		.map(([nama, formasi]) => {
			const found = INSTANSI.find((i) => i.nama === nama);
			return found ? { slug: found.slug, nama, formasi } : null;
		})
		.filter((x): x is { slug: string; nama: string; formasi: number } => x !== null)
		.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

	const hasil: OpsiCascading = {
		instansi,
		jabatan: [...jabatanOpsi].sort((a, b) => a.localeCompare(b, 'id')),
		jurusan: perluJurusan
			? [...jurusanOpsi].sort((a, b) =>
					(JURUSAN_BY_SLUG.get(a)?.n ?? a).localeCompare(JURUSAN_BY_SLUG.get(b)?.n ?? b, 'id')
				)
			: undefined
	};
	tulisCache(cacheOpsi, kunci, hasil);
	return hasil;
}

export function hitungZona(): Record<Zona, number> {
	const hasil: Record<Zona, number> = { tinggi: 0, sedang: 0, ketat: 0 };
	for (const formasi of FORMASI.values()) hasil[formasi.zona]++;
	return hasil;
}

export interface RingkasanJenis {
	jenis: string;
	formasi: number;
	kuota: number;
}

export function hitungJenis(): RingkasanJenis[] {
	const hasil = new Map<string, RingkasanJenis>();
	for (const formasi of FORMASI.values()) {
		let item = hasil.get(formasi.jenis);
		if (!item) {
			item = { jenis: formasi.jenis, formasi: 0, kuota: 0 };
			hasil.set(formasi.jenis, item);
		}
		item.formasi++;
		item.kuota += formasi.kuota;
	}
	return [...hasil.values()].sort((a, b) => b.formasi - a.formasi);
}

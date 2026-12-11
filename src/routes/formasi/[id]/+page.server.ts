import { error } from '@sveltejs/kit';
import {
	META,
	getWilayah,
	haversine,
	cariInstansiNama,
	jurusanUrutJenjang,
	slugJurusanAktif
} from '#lib/server/data';
import { getFormasiLengkap } from '#lib/server/detail';
import { umurHari } from '#lib/format';

export const load = ({ params, url }: { params: { id: string }; url: URL }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) error(404, 'Formasi tidak ditemukan');

	const lengkap = getFormasiLengkap(id);
	if (!lengkap) error(404, 'Formasi tidak ditemukan');

	const wilayahKode = url.searchParams.get('wilayah') ?? '';
	const lat = Number(url.searchParams.get('lat'));
	const lon = Number(url.searchParams.get('lon'));
	const wilayah = wilayahKode ? (getWilayah(wilayahKode) ?? null) : null;

	let asal: { label: string; titik: string; lat: number; lon: number } | null = null;
	if (Number.isFinite(lat) && Number.isFinite(lon) && url.searchParams.has('lat')) {
		asal = { label: 'lokasi perangkat', titik: 'Lokasi perangkat', lat, lon };
	} else if (wilayah) {
		asal = {
			label: `${wilayah.n}, ${wilayah.p}`,
			titik: wilayah.t ?? wilayah.n,
			lat: wilayah.lat,
			lon: wilayah.lon
		};
	}

	const jarak = asal
		? Math.round(haversine(asal.lat, asal.lon, lengkap.formasi.lat, lengkap.formasi.lon) * 10) / 10
		: null;

	const instansi = cariInstansiNama(lengkap.formasi.instansi) ?? null;

	// Jurusan terpilih dari daftar (?jurusan=): tampil pertama + badge bila diterima formasi ini.
	const slugJurusan = slugJurusanAktif(url.searchParams.get('jurusan'));
	const jurusanUtama = slugJurusan
		? (jurusanUrutJenjang(id).find((j) => j.s === slugJurusan) ?? null)
		: null;

	const kembali = new URLSearchParams();
	if (slugJurusan) kembali.set('jurusan', slugJurusan);
	if (instansi) kembali.set('instansi', instansi.slug);
	if (wilayah) kembali.set('wilayah', wilayah.k);

	return {
		...lengkap,
		instansi,
		jarak,
		asal,
		kembali: kembali.toString(),
		jurusanUtama: jurusanUtama ? { s: jurusanUtama.s, n: jurusanUtama.n } : null,
		skdInfo: META.skd,
		bayes: META.bayes ?? null,
		rekapHari: umurHari(META.bayes?.rilisTerakhir),
		wilayah: wilayah ? { k: wilayah.k, n: wilayah.n, p: wilayah.p } : null
	};
};

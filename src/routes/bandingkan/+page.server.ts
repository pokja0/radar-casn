import { cariInstansiNama, getJurusan, getWilayah, haversine, slugJurusanAktif } from '#lib/server/data';
import { getBanyakFormasi } from '#lib/server/detail';

export const load = ({ url }: { url: URL }) => {
	const ids = (url.searchParams.get('ids') ?? '')
		.split(',')
		.map((id) => Number(id.trim()))
		.filter((id, i, semua) => Number.isInteger(id) && id > 0 && semua.indexOf(id) === i)
		.slice(0, 4);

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

	const items = getBanyakFormasi(ids).map((item) => ({
		...item,
		jarak: asal
			? Math.round(haversine(asal.lat, asal.lon, item.formasi.lat, item.formasi.lon) * 10) / 10
			: null,
		instansi: cariInstansiNama(item.formasi.instansi) ?? null
	}));

	// Konteks jurusan dari /formasi (?jurusan=): jurusan itu tampil pertama + badge.
	const slugJurusan = slugJurusanAktif(url.searchParams.get('jurusan'));
	const jurusan = slugJurusan ? getJurusan(slugJurusan) : undefined;

	return {
		ids,
		jurusanUtama: jurusan ? { s: jurusan.s, n: jurusan.n } : null,
		items,
		asal,
		wilayah: wilayah ? { k: wilayah.k, n: wilayah.n, p: wilayah.p } : null
	};
};

import {
	JURUSAN,
	cariFormasi,
	getFilterOptions,
	getJurusan,
	getOpsiCascading,
	getWilayah
} from '#lib/server/data';
import type { QueryFormasi, SortKey } from '#lib/types';

const SORT: SortKey[] = ['peluang', 'jarak', 'kuota', 'skd'];

const teks = (value: string | null): string | undefined => {
	const trimmed = value?.trim();
	return trimmed ? trimmed : undefined;
};

export const load = ({ url }: { url: URL }) => {
	const qp = url.searchParams;
	const sortParam = qp.get('sort');
	const sort = SORT.includes(sortParam as SortKey) ? (sortParam as SortKey) : undefined;
	const latRaw = qp.get('lat');
	const lonRaw = qp.get('lon');
	const lat = latRaw == null ? Number.NaN : Number(latRaw);
	const lon = lonRaw == null ? Number.NaN : Number(lonRaw);

	const q: QueryFormasi = {
		jurusan: teks(qp.get('jurusan')),
		wilayah: teks(qp.get('wilayah')),
		lat: Number.isFinite(lat) && Math.abs(lat) <= 90 ? lat : undefined,
		lon: Number.isFinite(lon) && Math.abs(lon) <= 180 ? lon : undefined,
		jenjang: teks(qp.get('jenjang')),
		rumpun: teks(qp.get('rumpun')),
		provinsi: teks(qp.get('provinsi')),
		jenis: teks(qp.get('jenis')),
		jabatan: teks(qp.get('jabatan')),
		instansi: teks(qp.get('instansi')),
		sort,
		page: Number(qp.get('page') ?? 1)
	};

	const hasil = cariFormasi(q);

	const detail = new URLSearchParams();
	if (q.wilayah) detail.set('wilayah', q.wilayah);
	if (q.lat != null && q.lon != null) {
		detail.set('lat', q.lat.toFixed(4));
		detail.set('lon', q.lon.toFixed(4));
	}

	const populer = [...JURUSAN]
		.sort((a, b) => b.c - a.c)
		.slice(0, 6)
		.map((j) => ({ s: j.s, n: j.n }));

	return {
		hasil,
		populer,
		wajibJurusan: !hasil.jurusan,
		options: getFilterOptions(),
		opsi: getOpsiCascading(q),
		q,
		queryString: url.searchParams.toString(),
		detailQuery: detail.toString(),
		jurusanTerpilih: q.jurusan ? (getJurusan(q.jurusan) ?? null) : null,
		wilayahTerpilih: q.wilayah ? (getWilayah(q.wilayah) ?? null) : null
	};
};

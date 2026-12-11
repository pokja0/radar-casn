import { redirect } from '@sveltejs/kit';
import {
	META,
	aliasJurusan,
	cariFormasi,
	getFilterOptions,
	getJurusan,
	getOpsiCascading,
	getWilayah
} from '#lib/server/data';
import { umurHari } from '#lib/format';
import type { QueryFormasi, SortKey } from '#lib/types';

const SORT: SortKey[] = ['lolos', 'peluang', 'jarak', 'kuota', 'skd'];

const usiaParam = (value: string | null): number | undefined => {
	const n = Number(value);
	return Number.isInteger(n) && n >= 18 && n <= 60 ? n : undefined;
};

const teks = (value: string | null): string | undefined => {
	const trimmed = value?.trim();
	return trimmed ? trimmed : undefined;
};

export const load = ({ url }: { url: URL }) => {
	const qp = url.searchParams;
	// Ejaan jurusan yang digabung: arahkan URL lama ke slug aktif.
	const slugLama = qp.get('jurusan');
	const slugBaru = slugLama ? aliasJurusan(slugLama) : undefined;
	if (slugBaru) {
		const baru = new URL(url);
		baru.searchParams.set('jurusan', slugBaru);
		redirect(301, `${baru.pathname}${baru.search}`);
	}
	const sortParam = qp.get('sort');
	const sort = SORT.includes(sortParam as SortKey) ? (sortParam as SortKey) : undefined;
	const latRaw = qp.get('lat');
	const lonRaw = qp.get('lon');
	const lat = latRaw == null ? Number.NaN : Number(latRaw);
	const lon = lonRaw == null ? Number.NaN : Number(lonRaw);

	const daftar = (key: string) =>
		qp
			.getAll(key)
			.flatMap((value) => value.split(','))
			.map((value) => value.trim())
			.filter(Boolean);

	const q: QueryFormasi = {
		jurusan: teks(qp.get('jurusan')),
		cari: teks(qp.get('cari')),
		wilayah: teks(qp.get('wilayah')),
		lat: Number.isFinite(lat) && Math.abs(lat) <= 90 ? lat : undefined,
		lon: Number.isFinite(lon) && Math.abs(lon) <= 180 ? lon : undefined,
		jenjang: teks(qp.get('jenjang')),
		rumpun: teks(qp.get('rumpun')),
		provinsi: teks(qp.get('provinsi'))?.toUpperCase(),
		jenis: teks(qp.get('jenis')),
		instansi: daftar('instansi'),
		jabatan: daftar('jabatan'),
		usia: usiaParam(qp.get('usia')),
		str: qp.get('str') === 'wajib' ? 'wajib' : qp.get('str') === 'tidak' ? 'tidak' : undefined,
		sort,
		page: Number(qp.get('page') ?? 1)
	};

	const tampilan = qp.get('tampilan') === 'tabel' ? 'tabel' : 'kartu';
	const hasil = cariFormasi(q, tampilan === 'tabel' ? 100 : 20);
	const perluBatas = Boolean(
		q.instansi?.length ||
			q.jabatan?.length ||
			q.cari ||
			q.provinsi ||
			q.jenis ||
			q.jenjang ||
			q.rumpun ||
			q.usia ||
			q.str
	);
	const opsi = getOpsiCascading(q, { jurusan: perluBatas });

	const detail = new URLSearchParams();
	if (q.wilayah) detail.set('wilayah', q.wilayah);
	if (q.lat != null && q.lon != null) {
		detail.set('lat', q.lat.toFixed(4));
		detail.set('lon', q.lon.toFixed(4));
	}

	return {
		hasil,
		tampilan,
		options: getFilterOptions(),
		opsi: { instansi: opsi.instansi, jabatan: opsi.jabatan },
		batasJurusan: opsi.jurusan,
		q,
		queryString: url.searchParams.toString(),
		detailQuery: detail.toString(),
		rekap: META.bayes
			? { waktu: META.bayes.rilisTerakhir, hari: umurHari(META.bayes.rilisTerakhir) }
			: null,
		jurusanTerpilih: q.jurusan ? (getJurusan(q.jurusan) ?? null) : null,
		wilayahTerpilih: q.wilayah ? (getWilayah(q.wilayah) ?? null) : null
	};
};

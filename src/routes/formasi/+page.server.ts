import { redirect } from '@sveltejs/kit';
import {
	META,
	aliasJurusan,
	cariFormasi,
	getFilterOptions,
	getInstansi,
	getJurusan,
	getOpsiCascading,
	getWilayah,
	sortDefault
} from '#lib/server/data';
import { umurHari } from '#lib/format';
import type { QueryFormasi, SortKey } from '#lib/types';

const SORT: SortKey[] = ['lolos', 'jarak', 'kuota'];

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

	// Maksimal 4 per filter (sama dengan UI); nilai ganda dibuang.
	const daftar = (key: string) => [
		...new Set(
			qp
				.getAll(key)
				.flatMap((value) => value.split(','))
				.map((value) => value.trim())
				.filter(Boolean)
		)
	];
	// Nilai tak dikenal diabaikan supaya hasil, opsi filter, dan tampilan tetap selaras
	// (mis. `?jurusan=salah` dulu menampilkan semua formasi tapi mengosongkan opsi instansi).
	const opsiFilter = getFilterOptions();
	const jurusanParam = teks(qp.get('jurusan'));
	const provinsiParam = teks(qp.get('provinsi'))?.toUpperCase();
	const jenisParam = teks(qp.get('jenis'));

	const q: QueryFormasi = {
		jurusan: jurusanParam && getJurusan(jurusanParam) ? jurusanParam : undefined,
		cari: teks(qp.get('cari')),
		wilayah: teks(qp.get('wilayah')),
		lat: Number.isFinite(lat) && Math.abs(lat) <= 90 ? lat : undefined,
		lon: Number.isFinite(lon) && Math.abs(lon) <= 180 ? lon : undefined,
		provinsi: provinsiParam && opsiFilter.provinsi.includes(provinsiParam) ? provinsiParam : undefined,
		jenis: jenisParam && opsiFilter.jenis.includes(jenisParam) ? jenisParam : undefined,
		instansi: daftar('instansi')
			.filter((slug) => getInstansi(slug))
			.slice(0, 4),
		jabatan: daftar('jabatan').slice(0, 4),
		sort,
		page: Number(qp.get('page') ?? 1)
	};

	const hasil = cariFormasi(q, 20);
	const perluBatas = Boolean(
		q.instansi?.length ||
			q.jabatan?.length ||
			q.cari ||
			q.provinsi ||
			q.jenis
	);
	const opsi = getOpsiCascading(q, { jurusan: perluBatas });

	// Canonical: halaman landas per jurusan dan per instansi tunggal (sama dengan sitemap);
	// filter lain, urutan, dan halaman tidak membuat URL kanonik baru.
	const instansiTunggal = q.instansi?.length === 1 ? (getInstansi(q.instansi[0]) ?? null) : null;
	const kanonik = new URLSearchParams();
	if (instansiTunggal) kanonik.set('instansi', instansiTunggal.slug);
	if (q.jurusan) kanonik.set('jurusan', q.jurusan);

	const detail = new URLSearchParams();
	if (q.jurusan) detail.set('jurusan', q.jurusan);
	if (q.wilayah) detail.set('wilayah', q.wilayah);
	if (q.lat != null && q.lon != null) {
		detail.set('lat', q.lat.toFixed(4));
		detail.set('lon', q.lon.toFixed(4));
	}

	return {
		hasil,
		options: opsiFilter,
		sortAktif: q.sort ?? sortDefault(q),
		kanonik: `/formasi${kanonik.size ? `?${kanonik}` : ''}`,
		instansiTunggal: instansiTunggal?.nama ?? null,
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

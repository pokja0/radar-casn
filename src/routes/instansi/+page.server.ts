import { umurHari } from '#lib/format';
import { INSTANSI, META, cariFormasi, getFormasi, getInstansi } from '#lib/server/data';
import { historiPilihan, minSkor } from '#lib/server/histori';
import type { Instansi, Zona } from '#lib/types';

const MAKS_INSTANSI = 3;

type HasilRingkas = {
	total: number;
	items: {
		id: number;
		jabatan: string;
		lokasi: string;
		jenis: string;
		kuota: number;
		zona: Zona;
	}[];
};

export const load = ({ url }: { url: URL }) => {
	const instansi = [...INSTANSI].sort((a, b) => b.kuota - a.kuota);
	// `instansi` boleh diulang (maks. 3), sama seperti filter di /formasi.
	const slugs = [
		...new Set(
			url.searchParams
				.getAll('instansi')
				.flatMap((value) => value.split(','))
				.map((value) => value.trim())
				.filter(Boolean)
		)
	]
		.filter((slug) => getInstansi(slug))
		.slice(0, MAKS_INSTANSI);
	const aktif: Instansi[] = slugs
		.map((slug) => getInstansi(slug))
		.filter((item): item is Instansi => Boolean(item));
	const cari = url.searchParams.get('cari')?.trim() ?? '';

	const idParam = Number(url.searchParams.get('formasi'));
	const pilihanUrl = Number.isInteger(idParam) && idParam > 0 ? getFormasi(idParam) : undefined;

	const profiles = aktif.map((inst) => {
		let formasi = pilihanUrl?.instansi === inst.nama ? pilihanUrl : undefined;
		const hasilMentah = cari
			? cariFormasi({ instansi: [inst.slug], cari, sort: 'kuota' }, 6)
			: null;
		if (!formasi && hasilMentah?.total === 1 && hasilMentah.items[0]) {
			formasi = getFormasi(hasilMentah.items[0].id);
		}
		const hasil: HasilRingkas | null = hasilMentah
			? {
					total: hasilMentah.total,
					items: hasilMentah.items.map(({ id, jabatan, lokasi, jenis, kuota, zona }) => ({
						id,
						jabatan,
						lokasi,
						jenis,
						kuota,
						zona
					}))
				}
			: null;
		return {
			instansi: inst,
			formasi: formasi ?? null,
			histori: historiPilihan(inst, formasi),
			hasil
		};
	});

	return {
		instansi,
		slugs,
		profiles,
		cari,
		minSkor,
		totalKuota: INSTANSI.reduce((acc, i) => acc + i.kuota, 0),
		totalFormasi: INSTANSI.reduce((acc, i) => acc + i.formasi, 0),
		referensi: META.referensiResmi,
		bayes: META.bayes ? { rilisTerakhir: META.bayes.rilisTerakhir } : null,
		rekapHari: umurHari(META.bayes?.rilisTerakhir)
	};
};

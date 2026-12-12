import { umurHari } from '#lib/format';
import {
	INSTANSI,
	META,
	cariFormasi,
	getFormasi,
	getInstansi,
	getOpsiCascading
} from '#lib/server/data';
import { historiPilihan, minSkor } from '#lib/server/histori';

export const load = ({ url }: { url: URL }) => {
	const instansi = [...INSTANSI].sort((a, b) => b.kuota - a.kuota);
	const aktif = getInstansi(url.searchParams.get('instansi') ?? '') ?? null;
	const cari = url.searchParams.get('cari')?.trim() ?? '';
	const idParam = Number(url.searchParams.get('formasi'));
	const pilihanUrl = Number.isInteger(idParam) && idParam > 0 ? getFormasi(idParam) : undefined;
	let formasi = aktif && pilihanUrl?.instansi === aktif.nama ? pilihanUrl : undefined;

	const hasilMentah =
		aktif && cari ? cariFormasi({ instansi: [aktif.slug], cari, sort: 'kuota' }, 6) : null;
	if (!formasi && hasilMentah?.total === 1 && hasilMentah.items[0]) {
		formasi = getFormasi(hasilMentah.items[0].id);
	}

	const daftarJabatan = aktif
		? getOpsiCascading({ instansi: [aktif.slug] }, { jurusan: false }).jabatan
		: [];

	return {
		instansi,
		aktif,
		cari,
		formasi: formasi ?? null,
		daftarJabatan,
		histori: aktif ? historiPilihan(aktif, formasi) : [],
		minSkor,
		hasil: hasilMentah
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
			: null,
		totalKuota: INSTANSI.reduce((acc, i) => acc + i.kuota, 0),
		totalFormasi: INSTANSI.reduce((acc, i) => acc + i.formasi, 0),
		referensi: META.referensiResmi,
		bayes: META.bayes ? { rilisTerakhir: META.bayes.rilisTerakhir } : null,
		rekapHari: umurHari(META.bayes?.rilisTerakhir)
	};
};

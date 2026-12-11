import { umurHari } from '#lib/format';
import { INSTANSI, META } from '#lib/server/data';

export const load = () => {
	return {
		instansi: [...INSTANSI].sort((a, b) => b.kuota - a.kuota),
		totalKuota: INSTANSI.reduce((acc, i) => acc + i.kuota, 0),
		totalFormasi: INSTANSI.reduce((acc, i) => acc + i.formasi, 0),
		referensi: META.referensiResmi,
		generatedAt: META.sumberGeneratedAt,
		bayes: META.bayes ?? null,
		rekapHari: umurHari(META.bayes?.rilisTerakhir)
	};
};

import fakta from '#lib/data/fakta-formasi.json';
import { INSTANSI, META, getFormasi, idFormasi } from '#lib/server/data';
import { minSkor, semuaPeringkatArsip, type TahunArsip } from '#lib/server/histori';

const TOP_2026 = 5;

const pelamarInstansi = INSTANSI.filter((i) => i.pelamarKini != null)
	.sort((a, b) => b.pelamarKini! - a.pelamarKini!)
	.slice(0, TOP_2026)
	.map(({ nama, slug, kuota, pelamarKini }) => ({ nama, slug, kuota, pelamarKini }));

const proyeksiFormasi = idFormasi()
	.map((id) => getFormasi(id)!)
	.filter((f) => f.estBase != null)
	.sort((a, b) => b.estBase! - a.estBase! || a.id - b.id)
	.slice(0, TOP_2026)
	.map(({ id, jabatan, instansi, jenis, lokasi, kuota, estLow, estHigh }) => ({
		id,
		jabatan,
		instansi,
		jenis,
		lokasi,
		kuota,
		estLow,
		estHigh
	}));

export const load = ({ url }: { url: URL }) => {
	const tahun: TahunArsip = url.searchParams.get('tahun') === '2021' ? '2021' : '2024';
	return {
		fakta,
		tahun,
		semuaPeringkat: semuaPeringkatArsip(),
		minSkor,
		pelamarInstansi,
		proyeksiFormasi,
		rilis: META.bayes?.rilisTerakhir,
		jumlahRekap: INSTANSI.filter((i) => i.pelamarKini != null).length
	};
};

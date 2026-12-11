import { casnSnapshot } from '#lib/casn-snapshot';
import { umurHari } from '#lib/format';
import { INSTANSI, JURUSAN, META, hitungJenis, hitungZona } from '#lib/server/data';

export const load = () => {
	const zona = hitungZona();
	const instansi = [...INSTANSI]
		.sort((a, b) => b.kuota - a.kuota)
		.slice(0, 6)
		.map((i) => ({
			slug: i.slug,
			nama: i.nama,
			kuota: i.kuota,
			formasi: i.formasi,
			fill24: i.fill24,
			rasio24: i.rasio24,
			estRasio: i.estRasio,
			zona: i.zona
		}));

	const b = META.bayes;
	const pelamar = b
		? {
				waktu: b.rilisTerakhir,
				hari: umurHari(b.rilisTerakhir),
				rekapTipis: INSTANSI.filter((i) => i.rekapTipis && i.pelamarKini != null).map((i) => i.nama),
				total: b.pelamarTerakhir,
				submit: b.submitTerakhir,
				tutup: b.jadwal.tutup,
				proyeksi: b.proyeksiTotal,
				proyeksiLow: b.proyeksiTotalLow,
				proyeksiHigh: b.proyeksiTotalHigh,
				priorTotal: b.totalPriorPelamar,
				teramai: [...INSTANSI]
					.filter((i) => i.rasioKini != null)
					.sort((x, y) => (y.rasioKini ?? 0) - (x.rasioKini ?? 0))
					.slice(0, 5)
					.map((i) => ({ slug: i.slug, nama: i.nama, rasioKini: i.rasioKini, pelamarKini: i.pelamarKini, kuota: i.kuota })),
				tersepi: [...INSTANSI]
					.filter((i) => i.rasioKini != null)
					.sort((x, y) => (x.rasioKini ?? 0) - (y.rasioKini ?? 0))
					.slice(0, 5)
					.map((i) => ({ slug: i.slug, nama: i.nama, rasioKini: i.rasioKini, pelamarKini: i.pelamarKini, kuota: i.kuota }))
			}
		: null;

	const populer = [...JURUSAN]
		.sort((a, b) => b.c - a.c)
		.slice(0, 6)
		.map((j) => ({ s: j.s, n: j.n, c: j.c }));

	return {
		zona,
		jenis: hitungJenis(),
		instansi,
		populer,
		pelamar,
		ringkas: {
			formasi: casnSnapshot.live.formasi,
			jurusan: casnSnapshot.live.jurusanUnik,
			instansi: casnSnapshot.live.instansi,
			kuota: casnSnapshot.live.kuota,
			resmi: {
				kuota: casnSnapshot.resmi.kuota,
				cakupan: casnSnapshot.resmi.cakupanPersen,
				belumTayang: casnSnapshot.resmi.instansiBelumTayang
			},
			generatedAt: casnSnapshot.generatedAt
		}
	};
};

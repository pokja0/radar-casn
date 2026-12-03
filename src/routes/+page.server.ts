import { casnSnapshot } from '#lib/casn-snapshot';
import { INSTANSI, JURUSAN, hitungJenis, hitungZona } from '#lib/server/data';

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

	const populer = [...JURUSAN]
		.sort((a, b) => b.c - a.c)
		.slice(0, 6)
		.map((j) => ({ s: j.s, n: j.n, c: j.c }));

	return {
		zona,
		jenis: hitungJenis(),
		instansi,
		populer,
		ringkas: {
			formasi: casnSnapshot.live.formasi,
			jurusan: casnSnapshot.live.jurusanUnik,
			instansi: casnSnapshot.live.instansi,
			kuota: casnSnapshot.live.kuota,
			resmi: {
				kuota: casnSnapshot.resmi.kuota,
				cakupan: casnSnapshot.resmi.cakupanPersen,
				belumTayang: casnSnapshot.resmi.instansiBelumTayang.length
			},
			generatedAt: casnSnapshot.generatedAt
		}
	};
};

import { casnSnapshot } from '#lib/casn-snapshot';
import { JURUSAN } from '#lib/server/data';

export const load = () => {
	const populer = [...JURUSAN]
		.sort((a, b) => b.c - a.c)
		.slice(0, 6)
		.map((j) => ({ s: j.s, n: j.n, c: j.c }));

	return {
		populer,
		ringkas: {
			formasi: casnSnapshot.live.formasi,
			jurusan: casnSnapshot.live.jurusanUnik,
			instansi: casnSnapshot.live.instansi,
			kuota: casnSnapshot.live.kuota,
			resmi: {
				belumTayang: casnSnapshot.resmi.instansiBelumTayang
			},
			generatedAt: casnSnapshot.generatedAt
		}
	};
};

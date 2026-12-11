import { casnSnapshot } from '#lib/casn-snapshot';
import { META, TINGKAT_LOLOS_ACUAN, hitungZona } from '#lib/server/data';

interface Kalibrasi {
	generated_at?: string;
	beta_kuota_elasticity?: number;
	gamma_regional_supply?: number;
	alpha_jur_breadth_t2?: number;
	alpha_pool_size_t2?: number;
	validation_metrics?: Record<string, number>;
	path_multipliers?: Record<string, number>;
}

export const load = () => {
	const kalibrasi = META.kalibrasi as unknown as Kalibrasi;
	return {
		meta: META,
		snapshot: { source: casnSnapshot.source, generatedAt: casnSnapshot.generatedAt },
		kalibrasi,
		validasi: kalibrasi.validation_metrics ?? {},
		zonaFinal: hitungZona(),
		tingkatLolosAcuan: TINGKAT_LOLOS_ACUAN
	};
};

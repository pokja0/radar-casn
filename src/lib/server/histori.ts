import histori from '#lib/data/histori-skd.json';
import jabatan from '#lib/data/histori-jabatan.json';
import type { Formasi, Instansi } from '#lib/types';

export const tahunArsip = ['2024', '2021'] as const;
export type TahunArsip = (typeof tahunArsip)[number];

export interface RekapInstansiArsip {
	nama: string;
	peserta: number | null;
	kebutuhan: number | null;
	lulusPg: number | null;
	median: number | null;
	n: number;
}

export interface RekapJabatanArsip {
	peserta: number | null;
	lulusPg: number | null;
	n: number;
	median: number | null;
}

export interface EntriPeringkatArsip {
	nama: string;
	peserta: number | null;
	kebutuhan?: number | null;
	lulusPg?: number | null;
	n: number;
	median: number | null;
	instansi?: string;
	lokasi?: string;
	jenis?: string;
	kode?: string;
}

export interface PeringkatTahunArsip {
	pesertaInstansi: EntriPeringkatArsip[];
	medianInstansi: EntriPeringkatArsip[];
	pesertaFormasi: EntriPeringkatArsip[];
	medianFormasi: EntriPeringkatArsip[];
	jumlahInstansi: number;
	jumlahFormasi: number;
}

const arsip: Record<string, Partial<Record<TahunArsip, RekapInstansiArsip>>> = histori.instansi;
const kelompok = jabatan as Record<
	string,
	Partial<Record<TahunArsip, Record<string, (number | null)[]>>>
>;

const kodeInduk: Record<string, string> = {
	'kementerian-kehutanan': '3015',
	'kementerian-imigrasi-dan-pemasyarakatan': '3004',
	'kementerian-hukum': '3004',
	'kementerian-hak-asasi-manusia': '3004',
	'kementerian-pendidikan-dasar-dan-menengah': '3010',
	'kementerian-pendidikan-tinggi-sains-dan-teknologi': '3010',
	'kementerian-kependudukan-dan-pembangunan-keluarga-badan-kependudukan-dan-keluarg': '4020',
	'kementerian-koperasi': '2010',
	'kejaksaan-republik-indonesia': '4002'
};

const POLA_AWALAN =
	/^(?:PELAKSANA(?: PEMULA)?\/(PEMULA|TERAMPIL)|(AHLI (?:PERTAMA|MUDA|MADYA|UTAMA)|ASISTEN AHLI|LEKTOR|TERAMPIL|PEMULA|MAHIR|PENYELIA))\s*-\s*(.+)$/;

export function namaJabatanArsip(nama: string): string {
	const s = nama.toUpperCase().trim().replace(/\s+/g, ' ');
	const m = POLA_AWALAN.exec(s);
	if (!m) return s;
	return `${m[3]} ${m[1] ?? m[2]}`;
}

function kodeArsipInstansi(instansi: Instansi): string | undefined {
	return (
		kodeInduk[instansi.slug] ??
		Object.keys(arsip).find((k) =>
			Object.values(arsip[k]).some((r) => r?.nama.toLowerCase() === instansi.nama.toLowerCase())
		)
	);
}

export function historiPilihan(instansi: Instansi, formasi?: Pick<Formasi, 'jabatan' | 'jenis'>) {
	const kode = kodeArsipInstansi(instansi);
	return tahunArsip.map((tahun) => {
		const rekap = kode ? (arsip[kode]?.[tahun] ?? null) : null;
		let jab: RekapJabatanArsip | null = null;
		if (kode && formasi) {
			const kunci = `${namaJabatanArsip(formasi.jabatan)}|${formasi.jenis}`;
			const tuple = kelompok[kode]?.[tahun]?.[kunci];
			if (tuple) {
				const [peserta, lulusPg, n, median] = tuple;
				jab = { peserta, lulusPg, n: n ?? 0, median };
			}
		}
		return { tahun, rekap, jab };
	});
}

export const peringkatArsip = (tahun: TahunArsip): PeringkatTahunArsip => histori.peringkat[tahun];
export const semuaPeringkatArsip = (): Record<TahunArsip, PeringkatTahunArsip> => histori.peringkat;
export const minSkor = histori.minSkor;

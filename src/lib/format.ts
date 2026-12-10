import type { Zona } from './types';

const nf = new Intl.NumberFormat('id-ID');

export const angka = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : nf.format(value);

export const angka1 = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value)
		? '—'
		: new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value);

export const angka2 = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value)
		? '—'
		: new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);

export const persen = (value: number | null | undefined): string => {
	if (value == null || !Number.isFinite(value)) return '—';
	const absolut = Math.abs(value);
	return absolut > 0 && absolut < 1
		? `${angka1(value)}%`
		: `${nf.format(Math.round(value))}%`;
};

/** Pembulatan jumlah orang: tetap masuk akal dibaca, bukan angka desimal. */
function bulatOrang(value: number): number {
	const absolut = Math.abs(value);
	if (absolut < 100) return Math.round(value);
	if (absolut < 1_000) return Math.round(value / 10) * 10;
	if (absolut < 10_000) return Math.round(value / 100) * 100;
	return Math.round(value / 1_000) * 1_000;
}

export const angkaEstimasi = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : nf.format(bulatOrang(value));

export const estimasi = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : `≈ ${angkaEstimasi(value)}`;

export function rentangEstimasi(
	min: number | null | undefined,
	max: number | null | undefined
): string {
	if (min == null && max == null) return '—';
	if (min == null) return `≤ ${angkaEstimasi(max)}`;
	if (max == null) return `≥ ${angkaEstimasi(min)}`;
	return `≈ ${angkaEstimasi(min)}–${angkaEstimasi(max)}`;
}

/**
 * Rasio orang per kursi. Di bawah 1 ditulis “<1” (lebih sedikit pelamar daripada kursi),
 * bukan dibulatkan ke 1, karena itu sinyal penting.
 */
export const rasioAngka = (value: number | null | undefined): string => {
	if (value == null || !Number.isFinite(value)) return '—';
	if (value < 0.95) return '<1';
	return nf.format(Math.round(value));
};

export const rasio = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : `1 : ${rasioAngka(value)}`;

/** Label dasar data estimasi (pengganti “keyakinan”, yang terlalu percaya diri). */
export function dasarData(keyakinan: string | null | undefined): string {
	switch (keyakinan) {
		case 'Tinggi':
			return 'Kuat (histori instansi + jabatan)';
		case 'Sedang':
			return 'Sedang (histori jabatan/instansi)';
		case 'Indikatif':
			return 'Tipis (instansi baru, acuan jurusan)';
		default:
			return '—';
	}
}

/** Format tanggal-jam ISO ke teks WIB singkat, mis. “8 Des 2026, 09.30 WIB”. */
export function waktuWib(iso: string | null | undefined): string {
	if (!iso) return '—';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	const tgl = new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Asia/Jakarta'
	}).format(d);
	const jam = new Intl.DateTimeFormat('id-ID', {
		hour: '2-digit',
		minute: '2-digit',
		timeZone: 'Asia/Jakarta'
	}).format(d);
	return `${tgl}, ${jam} WIB`;
}

export const rupiah = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : `Rp ${nf.format(Math.round(value))}`;

export function rupiahRentang(min: number | null, max: number | null): string {
	if (min == null && max == null) return 'Tidak tersedia';
	if (min == null) return rupiah(max);
	if (max == null) return rupiah(min);
	if (min === max) return rupiah(min);
	return `${rupiah(min)} – ${rupiah(max)}`;
}

export const km = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : `${angka1(value)} km`;

export function rentangSkd(
	min: number | null | undefined,
	max: number | null | undefined
): string {
	if (min == null && max == null) return '—';
	if (min == null) return angka(max);
	if (max == null) return `≥ ${angka(min)}`;
	return `${angka(min)}–${angka(max)}`;
}

export function rupiahSingkat(value: number | null | undefined): string {
	if (value == null || !Number.isFinite(value)) return '—';
	if (value >= 1_000_000_000) return `Rp${angka1(value / 1_000_000_000)} M`;
	if (value >= 1_000_000) return `Rp${angka1(value / 1_000_000)} jt`;
	if (value >= 1_000) return `Rp${angka(value / 1_000)} rb`;
	return `Rp${angka(value)}`;
}

export const zonaMeta: Record<Zona, { label: string; singkat: string; kelas: string }> = {
	tinggi: {
		label: 'Persaingan longgar',
		singkat: 'Longgar',
		kelas: 'border-peluang-line bg-peluang-soft text-peluang'
	},
	sedang: {
		label: 'Persaingan sedang',
		singkat: 'Sedang',
		kelas: 'border-ochre-line bg-ochre-soft text-ochre'
	},
	ketat: {
		label: 'Persaingan ketat',
		singkat: 'Ketat',
		kelas: 'border-brick-line bg-brick-soft text-brick'
	}
};

/** Ambang zona dalam proyeksi pelamar per kursi; sinkron dengan scripts/build-estimasi-bayes.mjs. */
export const AMBANG_ZONA = { longgar: 10, ketat: 40 } as const;

export const zonaArti: Record<Zona, string> = {
	tinggi: `Proyeksi kurang dari ${AMBANG_ZONA.longgar} pelamar per kursi.`,
	sedang: `Proyeksi ${AMBANG_ZONA.longgar} sampai ${AMBANG_ZONA.ketat} pelamar per kursi.`,
	ketat: `Proyeksi ${AMBANG_ZONA.ketat} pelamar per kursi atau lebih.`
};

export interface AmbangBatas {
	label: string;
	total: number;
	tiu: number | null;
	rincian: string;
}

export function ambangBatas(jenis: string): AmbangBatas {
	if (jenis === 'LULUSAN TERBAIK') {
		return {
			label: 'Khusus cum laude',
			total: 311,
			tiu: 85,
			rincian: 'Nilai kumulatif SKD paling rendah 311 dan TIU paling rendah 85.'
		};
	}
	if (jenis === 'PENYANDANG DISABILITAS' || jenis === 'PUTRA/PUTRI PAPUA') {
		return {
			label: 'Khusus disabilitas/Papua',
			total: 286,
			tiu: 60,
			rincian: 'Nilai kumulatif SKD paling rendah 286 dan TIU paling rendah 60.'
		};
	}
	return {
		label: 'Kebutuhan umum',
		total: 311,
		tiu: 80,
		rincian: 'TWK 65 + TIU 80 + TKP 166 = 311.'
	};
}

export function labelJenis(jenis: string): string {
	switch (jenis) {
		case 'UMUM':
			return 'Umum';
		case 'PUTRA/PUTRI PAPUA':
			return 'Putra/Putri Papua';
		case 'PENYANDANG DISABILITAS':
			return 'Penyandang disabilitas';
		case 'LULUSAN TERBAIK':
			return 'Lulusan terbaik';
		default:
			return jenis;
	}
}

export function pecahLokasi(lokasi: string): string[] {
	return lokasi
		.split('|')
		.map((part) => part.trim())
		.filter(Boolean);
}

export function lokasiTanpaInstansi(lokasi: string, instansi: string): string[] {
	const bagian = pecahLokasi(lokasi);
	const target = instansi.trim().toLowerCase();
	return bagian.filter((part) => part.trim().toLowerCase() !== target);
}

export function singkatInstansi(nama: string, maks = 44): string {
	if (nama.length <= maks) return nama;
	const pengganti: Record<string, string> = {
		'Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional':
			'Kemendukbangga/BKKBN'
	};
	if (pengganti[nama]) return pengganti[nama];
	return `${nama.slice(0, maks - 1)}…`;
}

export function kodeWilayahDariUrl(value: string | null): string | undefined {
	return value && /^\d{2}\.\d{2}$/.test(value) ? value : undefined;
}

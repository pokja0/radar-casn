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

export const persen = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : `${angka1(value)}%`;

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
	if (max == null) return angka(min);
	return `${angka(min)}–${angka(max)}`;
}

export function rupiahSingkat(value: number | null | undefined): string {
	if (value == null || !Number.isFinite(value)) return '—';
	if (value >= 1_000_000_000) return `Rp${angka1(value / 1_000_000_000)} M`;
	if (value >= 1_000_000) return `Rp${angka1(value / 1_000_000)} jt`;
	if (value >= 1_000) return `Rp${angka(value / 1_000)} rb`;
	return `Rp${angka(value)}`;
}

export const zonaMeta: Record<Zona, { label: string; singkat: string; kelas: string; dot: string }> = {
	tinggi: {
		label: 'Peluang tinggi',
		singkat: 'Peluang tinggi',
		kelas: 'border-brand-line bg-brand-soft text-brand-deep',
		dot: 'bg-brand'
	},
	sedang: {
		label: 'Persaingan sedang',
		singkat: 'Sedang',
		kelas: 'border-ochre-line bg-ochre-soft text-ochre',
		dot: 'bg-ochre'
	},
	ketat: {
		label: 'Waspada kuota/lokasi',
		singkat: 'Waspada',
		kelas: 'border-brick-line bg-brick-soft text-brick',
		dot: 'bg-brick'
	}
};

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

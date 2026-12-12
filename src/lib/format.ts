import type { Zona } from './types';

const nf = new Intl.NumberFormat('id-ID');
const nf1 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

export const angka = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value) ? '—' : nf.format(value);

export const angka1 = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value)
		? '—'
		: nf1.format(value);

export const angka2 = (value: number | null | undefined): string =>
	value == null || !Number.isFinite(value)
		? '—'
		: nf2.format(value);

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
		label: 'Pesaing sedikit',
		singkat: 'Pesaing sedikit',
		kelas: 'border-peluang-line bg-peluang-soft text-peluang'
	},
	sedang: {
		label: 'Pesaing cukup banyak',
		singkat: 'Pesaing cukup banyak',
		kelas: 'border-ochre-line bg-ochre-soft text-ochre'
	},
	ketat: {
		label: 'Pesaing banyak',
		singkat: 'Pesaing banyak',
		kelas: 'border-brick-line bg-brick-soft text-brick'
	},
	belum: {
		label: 'Belum ada estimasi',
		singkat: 'Belum ada',
		kelas: 'border-line bg-surface-2 text-muted'
	}
};

/** Ambang zona dalam proyeksi pelamar per kursi; sinkron dengan scripts/build-estimasi-bayes.mjs. */
export const AMBANG_ZONA = { longgar: 10, ketat: 40 } as const;

export const zonaArti: Record<Zona, string> = {
	tinggi: `Proyeksi kurang dari ${AMBANG_ZONA.longgar} pelamar per kursi.`,
	sedang: `Proyeksi ${AMBANG_ZONA.longgar} sampai ${AMBANG_ZONA.ketat} pelamar per kursi.`,
	ketat: `Proyeksi ${AMBANG_ZONA.ketat} pelamar per kursi atau lebih.`,
	belum: 'Belum ada proyeksi pelamar karena data kualifikasi/riwayat formasi ini belum tersedia.'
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
	// Segmen angka murni (mis. "4725" di awal lokasi Kemdiktisaintek) adalah nomor
	// internal SSCASN, bukan kode kampus; disembunyikan di tampilan, data tetap utuh.
	return bagian.filter(
		(part, i) =>
			part.trim().toLowerCase() !== target &&
			!/^\d+$/.test(part.trim()) &&
			// Segmen yang sama berturut-turut (mis. “Bagian Umum | Bagian Umum”) cukup sekali.
			part.trim().toLowerCase() !== (bagian[i - 1] ?? '').trim().toLowerCase()
	);
}

const SINGKATAN_PROVINSI = new Set(['DKI', 'DI']);

const SINGKATAN_JABATAN = new Set([
	'SDM',
	'TI',
	'IT',
	'K3',
	'PBJ',
	'APBN',
	'BMN',
	'UPT',
	'TNI',
	'SAR',
	'RSUP',
	'RSUD',
	'RS',
	'RI',
	'DKI',
	'DI',
	'EBTKE',
	'BPKP',
	'BPK',
	'BKN',
	'KPK',
	'KPU',
	'HAM'
]);
const ROMAWI = /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X)$/;
const KATA_SAMBUNG = new Set(['dan', 'atau', 'di', 'ke', 'dari', 'pada', 'untuk', 'yang', 'serta']);

/**
 * Lokasi formasi arsip 2021/2024: buang pengulangan nama instansi, rapikan potongan
 * baris PDF (mis. "Sakit Umum..." -> "Rumah Sakit Umum...", akhiran "dan" gantung),
 * dan ubah huruf kapital semua ke Title Case.
 */
export function lokasiArsip(lokasi: string | null | undefined, instansi = ''): string {
	if (!lokasi || lokasi.trim() === '-') return '';
	const aliasInstansi = new Set([instansi.trim().toLowerCase()]);
	if (instansi.toLowerCase().startsWith('kejaksaan')) aliasInstansi.add('kejaksaan republik indonesia');
	if (instansi.toLowerCase().startsWith('mahkamah agung'))
		aliasInstansi.add('mahkamah agung republik indonesia');

	const mentah = lokasiTanpaInstansi(lokasi, instansi).filter(
		(s) => !aliasInstansi.has(s.trim().toLowerCase())
	);
	const bersih: string[] = [];
	for (let i = 0; i < mentah.length; i++) {
		let s = mentah[i]
			.replace(/^Sakit Umum\b/i, 'Rumah Sakit Umum')
			.replace(/^Jenderal\b/i, 'Direktorat Jenderal')
			.trim();
		if (/\s+(?:dan|atau|serta)$/i.test(s)) {
			if (bersih.length > 0) continue;
			s = s.replace(/\s+(?:dan|atau|serta)$/i, '').trim();
		}
		if (s) bersih.push(judulJabatan(s));
	}
	return bersih.join(', ');
}

/**
 * Nama jabatan yang ditulis kapital semua di SSCASN (mis. “PENELAAH TEKNIS KEBIJAKAN”)
 * ditampilkan Title Case supaya seragam dengan jabatan lain. Nama campuran dibiarkan.
 * Hanya untuk tampilan; nilai filter/URL tetap memakai teks asli.
 */
export function judulJabatan(nama: string): string {
	if (!nama || nama !== nama.toUpperCase() || !/[A-Z]/.test(nama)) return nama;
	let pertama = true;
	return nama.replace(/[A-Z0-9][A-Z0-9'’]*/g, (kata) => {
		const awal = pertama;
		pertama = false;
		if (ROMAWI.test(kata) || SINGKATAN_JABATAN.has(kata) || /\d/.test(kata)) return kata;
		const kecil = kata.toLowerCase();
		if (!awal && KATA_SAMBUNG.has(kecil)) return kecil;
		return kecil.charAt(0).toUpperCase() + kecil.slice(1);
	});
}

/** "SULAWESI SELATAN" → "Sulawesi Selatan"; singkatan DKI/DI tetap kapital. */
export function provinsiJudul(provinsi: string | null | undefined): string {
	return (provinsi ?? '')
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((kata) => (SINGKATAN_PROVINSI.has(kata.toUpperCase()) ? kata.toUpperCase() : kata.charAt(0).toUpperCase() + kata.slice(1).toLowerCase()))
		.join(' ');
}

/**
 * Provinsi efektif sebagai keterangan tambahan lokasi. Kosong bila NASIONAL/tidak ada,
 * atau bila namanya sudah tertulis di teks yang tampil (lokasi, instansi).
 */
export function provinsiTambahan(provinsi: string | null | undefined, ...sudahTampil: string[]): string {
	const p = (provinsi ?? '').trim();
	if (!p || p.toUpperCase() === 'NASIONAL') return '';
	const cari = p.toLowerCase();
	if (sudahTampil.some((teks) => teks.toLowerCase().includes(cari))) return '';
	return provinsiJudul(p);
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

/**
 * Rentang rasio pelamar per kursi dari rentang estimasi 80%, mis. “1 : 400–2.700”.
 * Dipakai untuk formasi 1 kursi atau rasio sangat tinggi, supaya angka tunggal tidak
 * terkesan presisi.
 */
export function rasioRentang(
	low: number | null | undefined,
	high: number | null | undefined,
	kuota: number | null | undefined
): string {
	if (low == null || high == null || !kuota) return '—';
	const a = rasioAngka(low / kuota);
	const b = rasioAngka(high / kuota);
	return a === b ? `1 : ${a}` : `1 : ${a}–${b}`;
}

/** Ambang rasio yang dianggap ekstrem; di atas ini rentang ditampilkan di samping rasio. */
export const RASIO_EKSTREM = 100;

/** Perlu tampilkan rentang? Formasi 1 kursi atau rasio ekstrem. */
export const perluRentang = (f: {
	kuota: number;
	estRasio: number | null;
	estLow: number | null;
	estHigh: number | null;
}): boolean =>
	f.estRasio != null && f.estLow != null && f.estHigh != null && (f.kuota === 1 || f.estRasio >= RASIO_EKSTREM);

export const rasioFormasi = (f: Parameters<typeof perluRentang>[0]): string =>
	perluRentang(f) ? rasioRentang(f.estLow, f.estHigh, f.kuota) : rasio(f.estRasio);

/** Kursi terisi 2024 di bawah ini → ambang SKD jadi tantangan utama, bukan jumlah pesaing. */
export const AMBANG_FILL_RENDAH = 60;

/**
 * Ambang SKD jadi tantangan utama bila kursi 2024 tidak terisi padahal pesertanya cukup.
 * Kalau peserta 2024 lebih sedikit dari kursi (rasio < 1), kursi kosong karena kurang
 * pelamar, bukan karena gagal SKD; maka ambangnya diskalakan dengan rasio.
 */
export function tantanganSkd(
	fill24: number | null | undefined,
	rasio24: number | null | undefined
): boolean {
	if (fill24 == null || !Number.isFinite(fill24) || fill24 >= AMBANG_FILL_RENDAH) return false;
	if (rasio24 == null || !Number.isFinite(rasio24)) return false;
	return fill24 < AMBANG_FILL_RENDAH * Math.min(rasio24, 1);
}

/** Batas usia maksimum dari teks seperti “18 – 35 tahun”. */
export function usiaMaks(usia: string | null | undefined): number | null {
	const angkaUsia = (usia ?? '').match(/\d+/g);
	if (!angkaUsia?.length) return null;
	return Number(angkaUsia[angkaUsia.length - 1]);
}

/** Rekap pelamar BKN dianggap basi setelah sekian hari. */
export const HARI_REKAP_BASI = 3;

/** Umur rekap dalam hari penuh (dibulatkan ke bawah). */
export function umurHari(iso: string | null | undefined, sekarang = Date.now()): number | null {
	if (!iso) return null;
	const t = Date.parse(iso);
	if (Number.isNaN(t)) return null;
	return Math.max(0, Math.floor((sekarang - t) / 86_400_000));
}

/** Pesaing yang diperkirakan lolos ambang per kursi, mis. “<1”, “2,4”, “15”. */
export function pesaingAngka(value: number | null | undefined): string {
	if (value == null || !Number.isFinite(value)) return '—';
	if (value < 0.95) return '<1';
	if (value < 10) return angka1(value);
	return nf.format(Math.round(value));
}

export const labelSkdTingkat = (tingkat: string | null | undefined): string =>
	tingkat === 'kasar-instansi' || tingkat === 'kasar-nasional' ? 'acuan kasar' : '';

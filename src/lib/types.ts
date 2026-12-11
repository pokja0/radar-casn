/** 'belum' = belum ada estimasi (mis. kualifikasi jurusan belum tersedia). */
export type Zona = 'tinggi' | 'sedang' | 'ketat' | 'belum';
export type GeoSumber = 'kota' | 'provinsi' | 'instansi';
export type GeoAkurasi = 'kantor' | 'ibukota' | 'instansi' | 'centroid';

export interface Jurusan {
	/** slug */
	s: string;
	/** nama */
	n: string;
	/** jenjang */
	j: string;
	/** rumpun */
	r: string;
	/** jumlah formasi */
	c: number;
}

export interface Wilayah {
	k: string;
	n: string;
	p: string;
	lat: number;
	lon: number;
	akurasi: GeoAkurasi;
	t?: string;
}

export interface Formasi {
	id: number;
	instansi: string;
	jabatan: string;
	jenis: string;
	kuota: number;
	lokasi: string;
	provinsi: string;
	jmlJurusan: number;
	gajiMin: number | null;
	gajiMax: number | null;
	usia: string;
	str: boolean;
	zona: Zona;
	estRasio: number | null;
	estLow: number | null;
	estBase: number | null;
	estHigh: number | null;
	keyakinan: string;
	skdMin: number | null;
	skdMed: number | null;
	skdMax: number | null;
	skdN: number | null;
	skdTingkat: 'instansi' | 'nasional' | 'kasar-instansi' | 'kasar-nasional' | null;
	/** Estimasi model historis sebelum diperbarui data pelamar BKN (skala peserta SKD). */
	priorLow: number | null;
	priorBase: number | null;
	priorHigh: number | null;
	/** Zona lama berbasis sinyal instansi (tidak lagi ditampilkan sebagai zona). */
	zonaSinyal: Zona;
	lat: number;
	lon: number;
	geoSumber: GeoSumber;
	geoNama: string;
	geoAkurasi: GeoAkurasi;
	/** Kursi terisi (%) jabatan ini secara nasional 2024. */
	fill24: number | null;
	/** Peserta SKD per kursi jabatan ini secara nasional 2024. */
	rasio24: number | null;
	/**
	 * Dihitung di server (bukan dari JSON): perkiraan porsi peserta yang lolos sampai akhir
	 * berdasarkan 2024, dan pesaing yang diperkirakan lolos ambang per kursi.
	 */
	tingkatLolos?: number | null;
	tingkatLolosSumber?: 'jabatan' | 'instansi' | 'nasional' | null;
	pesaingLolos?: number | null;
}

export interface FormasiDetail {
	/** Provinsi asli di data sumber bila berbeda dari provinsi efektif (kab/kota). */
	provinsiSumber?: string;
	sinyal?: string;
	kualifikasi?: string;
	catatan?: string;
	estMetode?: string;
	rasioRef?: number;
	rasioRefSumber?: string;
	skdSumber?: string;
	suplaiNasional?: number;
	suplaiLokal?: number;
	kampusUtama?: string;
	faktorRegional?: number;
	instKuota21?: number;
	instRasio21?: number;
	instFill21?: number;
	instKuota24?: number;
	instPelamar24?: number;
	instRasio24?: number;
	instFill24?: number;
	instSisa24?: number;
	kuotaVs2024?: number;
	jabKuota24?: number;
	jabPelamar24?: number;
	jabRasio24?: number;
	jabFill24?: number;
	jabSkdMin24?: number;
	jabSkdMed24?: number;
}

export interface HasilFormasi extends Formasi {
	jarak: number | null;
	/** Ringkasan jurusan yang diterima (maks. 2 nama) untuk membedakan kartu kembar. */
	jurusanRingkas?: string[];
}

export interface Instansi {
	slug: string;
	nama: string;
	kuota: number;
	formasi: number;
	kuotaResmi: number | null;
	gajiMin: number | null;
	gajiMax: number | null;
	catatan: string;
	sinyal: string;
	zona: Zona;
	kuota21: number | null;
	rasio21: number | null;
	fill21: number | null;
	kuota24: number | null;
	pelamar24: number | null;
	rasio24: number | null;
	fill24: number | null;
	sisa24: number | null;
	estLow: number | null;
	estBase: number | null;
	estHigh: number | null;
	estRasio: number | null;
	lat: number | null;
	lon: number | null;
	geoAkurasi: string;
	priorLow: number | null;
	priorBase: number | null;
	priorHigh: number | null;
	priorRasio: number | null;
	tren: { arah: 'naik' | 'turun' | 'stabil' | 'baru'; teks: string };
	pelamarKini: number | null;
	submitKini: number | null;
	rasioKini: number | null;
	riwayatPelamar: { waktu: string; pelamar: number }[];
	historiWarisan: string | null;
	estDiperbarui: boolean;
	bobotData?: number;
	/** Jumlah rilis rekap BKN yang memuat instansi ini. */
	nRilis?: number;
	/** true bila instansi baru muncul di < 2 rilis: estimasi masih rapuh. */
	rekapTipis?: boolean;
	bukaTelat?: boolean;
	bukaEfektif?: string | null;
	dibatasiLantai?: boolean;
}

export type SortKey = 'lolos' | 'peluang' | 'jarak' | 'kuota' | 'skd';

/** Benar bila pengguna belum menyempitkan daftar (tanpa jurusan/instansi/jabatan/cari/dll). */
export const tanpaPenyempit = (q: QueryFormasi): boolean =>
	!q.jurusan && !q.cari && !q.jenjang && !q.rumpun && !q.provinsi && !q.str &&
	!q.instansi?.length && !q.jabatan?.length;

export interface QueryFormasi {
	jurusan?: string;
	cari?: string;
	wilayah?: string;
	lat?: number;
	lon?: number;
	jenjang?: string;
	rumpun?: string;
	jabatan?: string[];
	provinsi?: string;
	jenis?: string;
	instansi?: string[];
	/** Batas usia maksimum (tahun) yang masih bisa kamu daftar, mis. 30 → formasi dengan batas usia ≥ 30. */
	usia?: number;
	/** 'wajib' | 'tidak' */
	str?: 'wajib' | 'tidak';
	sort?: SortKey;
	page?: number;
}

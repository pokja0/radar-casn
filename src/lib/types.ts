export type Zona = 'tinggi' | 'sedang' | 'ketat';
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
	skdTingkat: 'instansi' | 'nasional' | null;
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
}

export interface FormasiDetail {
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
}

export type SortKey = 'peluang' | 'jarak' | 'kuota' | 'skd';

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
	sort?: SortKey;
	page?: number;
}

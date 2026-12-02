// Berkas hasil generate: scripts/sync-snapshot.mjs
// Jangan edit manual. Jalankan `bun run sync:data` setelah pipeline Scraping CASN.

export interface CasnSnapshot {
	generatedAt: string;
	syncedAt: string;
	source: string;
	live: {
		instansi: number;
		formasi: number;
		kuota: number;
		jurusanUnik: number;
		pemetaanJurusanFormasi: number;
	};
	resmi: {
		instansi: number;
		kuota: number;
		cakupanPersen: number;
		instansiBelumTayang: string[];
	};
	historis: {
		formasiUnik2024: number;
		pelamarSkd2024: number;
		lulus2024: number;
	};
}

export const casnSnapshot = {
	"generatedAt": "2026-12-02 19:46:13 WITA",
	"syncedAt": "2026-12-02",
	"source": "Scraping CASN/produk_lynk_id/clean_data/audit_summary.json",
	"live": {
		"instansi": 22,
		"formasi": 21429,
		"kuota": 132498,
		"jurusanUnik": 3094,
		"pemetaanJurusanFormasi": 187517
	},
	"resmi": {
		"instansi": 24,
		"kuota": 154052,
		"cakupanPersen": 86,
		"instansiBelumTayang": [
			"Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
			"Kementerian Pemuda dan Olahraga"
		]
	},
	"historis": {
		"formasiUnik2024": 45154,
		"pelamarSkd2024": 1921627,
		"lulus2024": 123274
	}
} as const satisfies CasnSnapshot;

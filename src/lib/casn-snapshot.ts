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
	"generatedAt": "2026-12-11 06:05:30 WITA",
	"syncedAt": "2026-12-10",
	"source": "Portal SSCASN BKN & pengumuman resmi instansi",
	"live": {
		"instansi": 23,
		"formasi": 28683,
		"kuota": 142954,
		"jurusanUnik": 4464,
		"pemetaanJurusanFormasi": 205770
	},
	"resmi": {
		"instansi": 24,
		"kuota": 154052,
		"cakupanPersen": 92.8,
		"instansiBelumTayang": [
			"Kementerian Pemuda dan Olahraga"
		]
	},
	"historis": {
		"formasiUnik2024": 45154,
		"pelamarSkd2024": 1921627,
		"lulus2024": 123274
	}
} as const satisfies CasnSnapshot;

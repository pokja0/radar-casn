#!/usr/bin/env node
/**
 * Sinkronkan ringkasan angka CASN 2026 dari proyek Scraping CASN
 * ke src/lib/casn-snapshot.ts.
 *
 * Sumber: <CASN_DIR>/produk_lynk_id/clean_data/audit_summary.json
 * Default CASN_DIR: folder saudara "Scraping CASN".
 *
 * Pemakaian:
 *   bun run sync:data
 *   CASN_DIR="/path/Scraping CASN" bun run sync:data
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const casnDir = process.env.CASN_DIR ?? join(root, '..', 'Scraping CASN');
const auditPath = join(casnDir, 'produk_lynk_id', 'clean_data', 'audit_summary.json');
const outPath = join(root, 'src', 'lib', 'casn-snapshot.ts');

let audit;
try {
	audit = JSON.parse(readFileSync(auditPath, 'utf8'));
} catch (error) {
	console.error(`Gagal membaca ${auditPath}`);
	console.error(error instanceof Error ? error.message : error);
	console.error('Jalankan pipeline Scraping CASN lebih dulu, atau set CASN_DIR.');
	process.exit(1);
}

const c = audit.counts ?? {};
const ref = audit.referensi_resmi_2026 ?? {};
const belumTayang = ref.instansi_belum_tayang;
const need = (value, label) => {
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		throw new Error(`Field "${label}" tidak ada di audit_summary.json`);
	}
	return value;
};

const snapshot = {
	generatedAt: String(audit.generated_at ?? ''),
	syncedAt: new Date().toISOString().slice(0, 10),
	source: 'Portal SSCASN BKN & pengumuman resmi instansi',
	live: {
		instansi: need(c.instansi_2026_live, 'counts.instansi_2026_live'),
		formasi: need(c.formasi_2026_live, 'counts.formasi_2026_live'),
		kuota: need(c.kuota_2026_live, 'counts.kuota_2026_live'),
		jurusanUnik: need(c.jurusan_unik_2026, 'counts.jurusan_unik_2026'),
		pemetaanJurusanFormasi: need(
			c.jurusan_x_formasi_2026,
			'counts.jurusan_x_formasi_2026'
		)
	},
	resmi: {
		instansi: need(ref.instansi_total, 'referensi_resmi_2026.instansi_total'),
		kuota: need(ref.kuota_total, 'referensi_resmi_2026.kuota_total'),
		cakupanPersen: need(ref.cakupan_kuota_persen, 'referensi_resmi_2026.cakupan_kuota_persen'),
		instansiBelumTayang: [belumTayang]
			.flat()
			.filter((nama) => typeof nama === 'string' && nama.trim())
			.map((nama) => nama.trim())
	},
	historis: {
		formasiUnik2024: need(c.formasi_unik_2024, 'counts.formasi_unik_2024'),
		pelamarSkd2024: need(c.total_pelamar_skd_2024_clean, 'counts.total_pelamar_skd_2024_clean'),
		lulus2024: need(c.total_lulus_2024, 'counts.total_lulus_2024')
	}
};

const body = `// Berkas hasil generate: scripts/sync-snapshot.mjs
// Jangan edit manual. Jalankan \`bun run sync:data\` setelah pipeline Scraping CASN.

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

export const casnSnapshot = ${JSON.stringify(snapshot, null, '\t')} as const satisfies CasnSnapshot;
`;

writeFileSync(outPath, body);
console.log(`Snapshot CASN ditulis ke ${outPath}`);
console.log(
	`Live: ${snapshot.live.instansi} instansi, ${snapshot.live.formasi} formasi, ${snapshot.live.kuota} kursi`
);
console.log(`Sumber: ${snapshot.source} (generated_at ${snapshot.generatedAt})`);

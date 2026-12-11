#!/usr/bin/env node
/**
 * Pembaruan Bayesian estimasi pelamar CPNS 2026 dengan data pelamar nyata BKN.
 *
 * Ide dasarnya:
 *   1. Prior  = estimasi model historis (pipeline Scraping CASN), skala peserta SKD,
 *               dikonversi ke skala "pelamar" BKN dengan rasio r (peserta SKD / pelamar).
 *   2. Kurva  = pelamar pada waktu t mengikuti C(t) = N · tau^k, tau = porsi waktu
 *               pendaftaran yang sudah lewat. k nasional dipelajari dari rilis BKN 2026
 *               dengan prior dari pola 2024; k tiap instansi disusutkan ke k nasional.
 *   3. Data   = rilis rekap pelamar per instansi BKN (data/pelamar-bkn-2026.json).
 *   4. Posterior per instansi = regresi linear Bayesian (konjugat normal) pada
 *               log C = log N + k · log tau. log N adalah proyeksi pelamar akhir.
 *   5. Formasi mewarisi koreksi instansinya (pergeseran log), dengan ketidakpastian
 *               di dalam instansi tetap dipertahankan.
 *
 * Skrip ini idempoten: prior asli disimpan di kolom prior* pada formasi.json,
 * sehingga aman dijalankan ulang setiap ada rilis BKN baru.
 *
 * Pemakaian: node scripts/build-estimasi-bayes.mjs
 * (otomatis dipanggil oleh `bun run sync:data` setelah build-explorer-data.mjs)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'src', 'lib', 'data');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

// ------------------------------------------------------------- parameter
/** z untuk interval 70% (kalibrasi interval model lama). */
const Z70 = 1.0364;
/** z untuk interval 80% yang ditampilkan ke pengguna. */
const Z80 = 1.2816;
/** Peserta SKD per pelamar BKN. 2024: ±3,9 jt pelamar → 2,86 jt lolos administrasi (73%) → hadir SKD ±90%. */
const R_SKD = 0.65;
const SD_LOG_R = 0.15;
/** Prior bentuk kurva pendaftaran (2024: k ≈ 1,1–1,3). */
const K_PRIOR = { mean: 1.2, sd: 0.3 };
/** Deviasi kurva instansi dari kurva nasional, per satuan |log tau|. */
const SD_KURVA_INSTANSI = 0.35;
/** Galat pengamatan log rilis (salah ketik, beda jam rilis, dll.). */
const SD_OBS = 0.06;
/** Galat bentuk kurva saat ekstrapolasi ke hari penutupan (lonjakan akhir). */
const SD_EKSTRAPOLASI = 0.12;
/** Ketidakpastian alokasi pelamar antar-formasi dalam satu instansi (minimum). */
const SD_DALAM_INSTANSI_MIN = 0.3;
/**
 * Batas bawah proyeksi instansi yang baru muncul di satu rilis: tidak boleh turun di bawah
 * FLOOR_SATU_RILIS × prior. Satu titik di awal kurva terlalu lemah untuk memangkas prior
 * lebih jauh (kasus Kemdiktisaintek: formasi tayang belakangan, muncul pertama 8 Des).
 */
const FLOOR_SATU_RILIS = 0.5;
/** Jeda minimum (jam) antara buka efektif instansi telat dan rilis pertamanya. */
const JEDA_MIN_JAM = 6;
/** Ambang zona dalam pelamar per kursi (skala pelamar BKN). */
const AMBANG = { longgar: 10, ketat: 40 };

// ------------------------------------------------------------- aljabar 2x2
const inv2 = ([[a, b], [c, d]]) => {
	const det = a * d - b * c;
	return [
		[d / det, -b / det],
		[-c / det, a / det]
	];
};
const add2 = (A, B) => A.map((row, i) => row.map((v, j) => v + B[i][j]));
const mulMv = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];

/**
 * Regresi linear Bayesian dengan prior normal dan galat diketahui.
 * Parameter theta = [logN, k], baris X = [1, log tau].
 */
function posterior(prior, obs, sdObs) {
	const P0 = inv2([
		[prior.varA, 0],
		[0, prior.varK]
	]);
	let XtX = [
		[0, 0],
		[0, 0]
	];
	let Xty = [0, 0];
	for (const { x, y } of obs) {
		XtX = add2(XtX, [
			[1 / sdObs ** 2, x / sdObs ** 2],
			[x / sdObs ** 2, (x * x) / sdObs ** 2]
		]);
		Xty = [Xty[0] + y / sdObs ** 2, Xty[1] + (x * y) / sdObs ** 2];
	}
	const cov = inv2(add2(P0, XtX));
	const b0 = mulMv(P0, [prior.meanA, prior.meanK]);
	const mean = mulMv(cov, [b0[0] + Xty[0], b0[1] + Xty[1]]);
	return { meanA: mean[0], meanK: mean[1], varA: cov[0][0], varK: cov[1][1], covAK: cov[0][1] };
}


const median = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	const m = Math.floor(s.length / 2);
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const r1 = (n) => (n == null || !Number.isFinite(n) ? null : Math.round(n * 10) / 10);
const r0 = (n) => (n == null || !Number.isFinite(n) ? null : Math.round(n));

// ------------------------------------------------------------- baca
const pelamar = readJson(join(root, 'data', 'pelamar-bkn-2026.json'));
const formasiRaw = readJson(join(dataDir, 'formasi.json'));
const instansiList = readJson(join(dataDir, 'instansi.json'));
const meta = readJson(join(dataDir, 'meta.json'));

const buka = Date.parse(pelamar.jadwal.buka);
const tutup = Date.parse(pelamar.jadwal.tutup);
const tauOf = (waktu, bukaRef = buka) =>
	Math.min(1, Math.max(1e-3, (Date.parse(waktu) - bukaRef) / (tutup - bukaRef)));
const rilis = [...pelamar.rilis].sort((a, b) => Date.parse(a.waktu) - Date.parse(b.waktu));
const terakhir = rilis[rilis.length - 1];

// ------------------------------------------------------------- prior formasi
const cols = [...formasiRaw.cols];
const idx = Object.fromEntries(cols.map((c, i) => [c, i]));
for (const c of ['priorLow', 'priorBase', 'priorHigh', 'zonaSinyal']) {
	if (!(c in idx)) {
		idx[c] = cols.length;
		cols.push(c);
		for (const row of formasiRaw.rows) {
			const asal = { priorLow: 'estLow', priorBase: 'estBase', priorHigh: 'estHigh', zonaSinyal: 'zona' }[c];
			row[idx[c]] = row[idx[asal]];
		}
	}
}

// Prior instansi dari instansi.json (disimpan juga agar idempoten).
for (const inst of instansiList) {
	if (inst.priorBase === undefined) {
		inst.priorLow = inst.estLow;
		inst.priorBase = inst.estBase;
		inst.priorHigh = inst.estHigh;
		inst.priorRasio = inst.estRasio;
	}
}

const sdDariRentang = (low, high) =>
	low > 0 && high > 0 && high > low ? Math.log(high / low) / (2 * Z70) : 0.6;

// ------------------------------------------------------------- k nasional
const obsNasional = rilis.map((r) => ({ x: Math.log(tauOf(r.waktu)), y: Math.log(r.totalPelamar) }));
const totalPriorSkd = instansiList.reduce((s, i) => s + (i.priorBase ?? 0), 0);
const postNasional = posterior(
	{ meanA: Math.log(totalPriorSkd / R_SKD), varA: 1, meanK: K_PRIOR.mean, varK: K_PRIOR.sd ** 2 },
	obsNasional,
	SD_OBS
);
const sdNasionalAkhir = Math.sqrt(postNasional.varA + SD_EKSTRAPOLASI ** 2);

// ------------------------------------------------------------- per instansi
/**
 * Level log N per instansi: konjugat normal satu parameter.
 * Pengamatan = rilis terakhir yang memuat instansi itu, dikoreksi kurva nasional:
 *   y = log C - k·log tau.
 * Ragam pengamatan = galat rilis + ketidakpastian k nasional + deviasi kurva instansi
 * (instansi bisa buka telat atau ramai di akhir), yang makin besar bila tau masih kecil.
 * Rilis lebih awal tidak dipakai untuk level karena sangat dipengaruhi jam buka instansi.
 */
function hitungInstansi(inst, daftarRilis, kRef) {
	const base = inst.priorBase;
	if (!base) return null;
	const s0 = sdDariRentang(inst.priorLow, inst.priorHigh);
	const prior = { mean: Math.log(base / R_SKD), var: s0 ** 2 + SD_LOG_R ** 2 };
	const rilisInst = daftarRilis.filter((r) => r.instansi[inst.nama]?.pelamar > 0);
	if (!rilisInst.length) return { prior, post: prior, s0, nObs: 0, nRilis: 0 };
	const r = rilisInst[rilisInst.length - 1];
	const buka_ = bukaInstansi(inst.nama, daftarRilis);
	const lt = Math.log(tauOf(r.waktu, buka_.waktu));
	const y = Math.log(r.instansi[inst.nama].pelamar) - kRef.meanK * lt;
	// Instansi yang tayang belakangan: jam buka tidak diketahui pasti (seragam di antara
	// rilis terakhir tanpa instansi itu dan rilis pertamanya) → tambah ragam.
	let varBuka = 0;
	if (buka_.telat) {
		const ltAwal = Math.log(tauOf(r.waktu, buka_.paling_awal));
		const ltAkhir = Math.log(tauOf(r.waktu, buka_.paling_akhir));
		varBuka = (kRef.meanK * (ltAkhir - ltAwal)) ** 2 / 12;
	}
	const varObs = SD_OBS ** 2 + lt * lt * kRef.varK + (SD_KURVA_INSTANSI * lt) ** 2 + varBuka;
	const prec = 1 / prior.var + 1 / varObs;
	const post = { mean: (prior.mean / prior.var + y / varObs) / prec, var: 1 / prec };
	const nRilis = rilisInst.length;
	let dibatasi = false;
	if (nRilis < 2) {
		const lantai = prior.mean + Math.log(FLOOR_SATU_RILIS);
		if (post.mean < lantai) {
			post.mean = lantai;
			dibatasi = true;
		}
	}
	return {
		prior,
		post,
		s0,
		nObs: 1,
		nRilis,
		telat: buka_.telat,
		bukaEfektif: new Date(buka_.waktu).toISOString(),
		dibatasi,
		bobotData: r1(((1 / varObs) / prec) * 100)
	};
}

/**
 * Jam buka efektif instansi. Instansi yang sudah ada di rilis pertama dianggap buka bersama
 * jadwal nasional. Instansi yang absen di rilis lebih awal dianggap buka di tengah antara
 * rilis terakhir tanpa dirinya dan rilis pertamanya (minimal JEDA_MIN_JAM sebelum rilis itu).
 */
function bukaInstansi(nama, daftarRilis) {
	const iPertama = daftarRilis.findIndex((r) => r.instansi[nama]?.pelamar > 0);
	if (iPertama <= 0) return { waktu: buka, telat: false };
	const awal = Date.parse(daftarRilis[iPertama - 1].waktu);
	const akhir = Date.parse(daftarRilis[iPertama].waktu) - JEDA_MIN_JAM * 3600e3;
	return {
		waktu: (awal + akhir) / 2,
		paling_awal: awal,
		paling_akhir: Math.max(awal, akhir),
		telat: true
	};
}

/** Prediksi log pelamar pada log tau tertentu. */
function prediksiInstansi(h, kRef, lt) {
	return {
		mean: h.post.mean + kRef.meanK * lt,
		sd: Math.sqrt(h.post.var + lt * lt * kRef.varK + (SD_KURVA_INSTANSI * lt) ** 2)
	};
}

// Backtest jujur: pakai rilis sebelum yang terakhir untuk menebak rilis terakhir.
let backtest = null;
if (rilis.length >= 2) {
	const lama = rilis.slice(0, -1);
	const postNasLama = posterior(
		{ meanA: Math.log(totalPriorSkd / R_SKD), varA: 1, meanK: K_PRIOR.mean, varK: K_PRIOR.sd ** 2 },
		lama.map((r) => ({ x: Math.log(tauOf(r.waktu)), y: Math.log(r.totalPelamar) })),
		SD_OBS
	);
	const lt = Math.log(tauOf(terakhir.waktu));
	const galatBayes = [];
	const galatPrior = [];
	let dalam80 = 0;
	let n = 0;
	for (const inst of instansiList) {
		const aktual = terakhir.instansi[inst.nama]?.pelamar;
		if (!aktual) continue;
		const h = hitungInstansi(inst, lama, postNasLama);
		if (!h || h.nObs === 0) continue;
		const p = prediksiInstansi(h, postNasLama, Math.log(tauOf(terakhir.waktu, Date.parse(h.bukaEfektif))));
		const prPrior = Math.exp(h.prior.mean + K_PRIOR.mean * lt);
		galatBayes.push(Math.abs(Math.exp(p.mean) / aktual - 1) * 100);
		galatPrior.push(Math.abs(prPrior / aktual - 1) * 100);
		if (Math.abs(Math.log(aktual) - p.mean) <= Z80 * p.sd) dalam80++;
		n++;
	}
	backtest = {
		keterangan: `Rilis sebelum ${terakhir.waktu} dipakai untuk menebak jumlah pelamar per instansi pada rilis terakhir.`,
		instansi: n,
		mdapeBayesPct: r1(median(galatBayes)),
		mdapePriorPct: r1(median(galatPrior)),
		cakupan80Pct: n ? r1((dalam80 / n) * 100) : null
	};
}

const zonaDariRasio = (rasio) =>
	rasio == null ? 'belum' : rasio < AMBANG.longgar ? 'tinggi' : rasio >= AMBANG.ketat ? 'ketat' : 'sedang';

function trenKuota(inst) {
	if (!inst.kuota24) return { arah: 'baru', teks: 'Belum ada formasi 2024 untuk dibandingkan' };
	const x = inst.kuota / inst.kuota24;
	if (x >= 1.5) return { arah: 'naik', teks: `Kuota ${x >= 10 ? Math.round(x) : r1(x)}× dari 2024` };
	if (x <= 0.67) return { arah: 'turun', teks: `Kuota turun ${Math.round((1 - x) * 100)}% dari 2024` };
	return { arah: 'stabil', teks: 'Kuota mirip 2024' };
}

const geserInstansi = new Map();
for (const inst of instansiList) {
	const h = hitungInstansi(inst, rilis, postNasional);
	const live = terakhir.instansi[inst.nama];
	inst.tren = trenKuota(inst);
	inst.pelamarKini = live?.pelamar ?? null;
	inst.submitKini = live?.submit ?? null;
	inst.rasioKini = live && inst.kuota ? r1(live.pelamar / inst.kuota) : null;
	inst.riwayatPelamar = rilis
		.filter((r) => r.instansi[inst.nama])
		.map((r) => ({ waktu: r.waktu, pelamar: r.instansi[inst.nama].pelamar }));
	inst.historiWarisan =
		['Kementerian Hukum', 'Kementerian Hak Asasi Manusia', 'Kementerian Imigrasi dan Pemasyarakatan'].includes(
			inst.nama
		)
			? 'Kementerian Hukum dan HAM'
			: null;
	inst.nRilis = h?.nRilis ?? 0;
	inst.rekapTipis = inst.nRilis < 2;
	inst.bukaTelat = Boolean(h?.telat);
	inst.bukaEfektif = h?.telat ? h.bukaEfektif : null;
	inst.dibatasiLantai = Boolean(h?.dibatasi);
	if (!h) {
		inst.estDiperbarui = false;
		continue;
	}
	const sdAkhir = Math.sqrt(h.post.var + (h.nObs ? SD_EKSTRAPOLASI ** 2 : 0));
	const base = Math.exp(h.post.mean);
	inst.estBase = r0(base);
	inst.estLow = r0(base * Math.exp(-Z80 * sdAkhir));
	inst.estHigh = r0(base * Math.exp(Z80 * sdAkhir));
	inst.estRasio = inst.kuota ? r1(base / inst.kuota) : null;
	inst.estDiperbarui = h.nObs > 0;
	inst.bobotData = h.bobotData ?? 0;
	inst.zona = zonaDariRasio(inst.estRasio);
	geserInstansi.set(inst.nama, {
		delta: h.post.mean - h.prior.mean,
		s0: h.s0,
		sdAkhir,
		diperbarui: h.nObs > 0
	});
}

// ------------------------------------------------------------- per formasi
const hitungZona = { tinggi: 0, sedang: 0, ketat: 0, belum: 0 };
for (const row of formasiRaw.rows) {
	const g = geserInstansi.get(row[idx.instansi]);
	const base0 = row[idx.priorBase];
	const kuota = row[idx.kuota];
	if (!g || !base0) {
		// Tanpa prior (mis. guru Sekolah Nasional Terintegrasi tanpa kualifikasi jurusan):
		// jangan disamarkan sebagai "sedang".
		row[idx.estBase] = null;
		row[idx.estLow] = null;
		row[idx.estHigh] = null;
		row[idx.estRasio] = null;
		row[idx.zona] = 'belum';
		hitungZona.belum++;
		continue;
	}
	const sj = sdDariRentang(row[idx.priorLow], row[idx.priorHigh]);
	const dalam = Math.max(sj ** 2 - g.s0 ** 2, SD_DALAM_INSTANSI_MIN ** 2);
	const sd = Math.sqrt(dalam + g.sdAkhir ** 2);
	const base = (base0 / R_SKD) * Math.exp(g.delta);
	row[idx.estBase] = r0(base);
	row[idx.estLow] = r0(base * Math.exp(-Z80 * sd));
	row[idx.estHigh] = r0(base * Math.exp(Z80 * sd));
	row[idx.estRasio] = kuota ? r1(base / kuota) : null;
	row[idx.zona] = zonaDariRasio(row[idx.estRasio]);
	hitungZona[row[idx.zona]]++;
}

// ------------------------------------------------------------- meta
const proyeksiTotal = Math.exp(postNasional.meanA);
meta.bayes = {
	metode:
		'Kurva nasional log(pelamar) = log(N) + k·log(tau) (regresi Bayesian); level tiap instansi = update konjugat normal dari prior model historis dengan rilis BKN terakhir; tau dihitung dari jam buka efektif instansi; instansi dengan 1 rilis dibatasi minimal 0,5× prior',
	rilisTerakhir: terakhir.waktu,
	sumberRilis: terakhir.sumber,
	jumlahRilis: rilis.length,
	jadwal: pelamar.jadwal,
	tauTerakhir: r1(tauOf(terakhir.waktu) * 1000) / 1000,
	pelamarTerakhir: terakhir.totalPelamar,
	submitTerakhir: terakhir.totalSubmit,
	kNasional: Math.round(postNasional.meanK * 100) / 100,
	kNasionalSd: Math.round(Math.sqrt(postNasional.varK) * 100) / 100,
	proyeksiTotal: r0(proyeksiTotal),
	proyeksiTotalLow: r0(proyeksiTotal * Math.exp(-Z80 * sdNasionalAkhir)),
	proyeksiTotalHigh: r0(proyeksiTotal * Math.exp(Z80 * sdNasionalAkhir)),
	totalPriorPelamar: r0(totalPriorSkd / R_SKD),
	rasioSkdPerPelamar: R_SKD,
	ambang: AMBANG,
	interval: 80,
	zona: hitungZona,
	rekapTipis: instansiList.filter((i) => i.rekapTipis).map((i) => i.nama),
	floorSatuRilis: FLOOR_SATU_RILIS,
	backtest,
	parameter: {
		kPrior: K_PRIOR,
		sdKurvaInstansi: SD_KURVA_INSTANSI,
		sdObs: SD_OBS,
		sdEkstrapolasi: SD_EKSTRAPOLASI,
		sdLogR: SD_LOG_R,
		sdDalamInstansiMin: SD_DALAM_INSTANSI_MIN,
		floorSatuRilis: FLOOR_SATU_RILIS,
		jedaMinJam: JEDA_MIN_JAM
	},
	generatedAt: new Date().toISOString()
};

writeFileSync(join(dataDir, 'formasi.json'), JSON.stringify({ cols, rows: formasiRaw.rows }));
writeFileSync(join(dataDir, 'instansi.json'), JSON.stringify(instansiList));
writeFileSync(join(dataDir, 'meta.json'), JSON.stringify(meta, null, 1));

console.log('Estimasi Bayesian diperbarui.');
console.log(
	`  rilis terakhir ${terakhir.waktu} (tau=${meta.bayes.tauTerakhir}), k=${meta.bayes.kNasional}±${meta.bayes.kNasionalSd}`
);
console.log(
	`  proyeksi total pelamar ${meta.bayes.proyeksiTotal} (${meta.bayes.proyeksiTotalLow}–${meta.bayes.proyeksiTotalHigh}); prior ${meta.bayes.totalPriorPelamar}`
);
console.log(`  zona formasi`, hitungZona);
for (const inst of instansiList.filter((i) => i.rekapTipis || i.bukaTelat))
	console.log(
		`  rekap tipis: ${inst.nama} — ${inst.nRilis} rilis, buka efektif ${inst.bukaEfektif ?? '-'}, ` +
			`prior ${r0(inst.priorBase / R_SKD)} → ${inst.estBase}${inst.dibatasiLantai ? ' (lantai)' : ''}`
	);
if (backtest) console.log('  backtest', backtest);

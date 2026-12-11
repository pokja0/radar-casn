<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { AMBANG_ZONA, angka, angka1, angkaEstimasi, persen, waktuWib, zonaArti, zonaMeta } from '#lib/format';
	import { site } from '#lib/site';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const c = $derived(data.meta.counts);
	const geo = $derived(data.meta.eksplorer.geo ?? {});
	const geoAkurasi = $derived(data.meta.eksplorer.geoAkurasi ?? {});
	const ds = $derived(data.meta.eksplorer.datasets ?? {});

	const dataset = $derived([
		{ nama: 'formasi_2026_enriched.csv', baris: ds.formasi_2026_enriched ?? c.formasi_2026_live, isi: 'Formasi 2026 diperkaya estimasi, gaji, dan benchmark historis.' },
		{ nama: 'jurusan_x_formasi_2026.csv', baris: ds.jurusan_x_formasi_2026 ?? c.jurusan_x_formasi_2026, isi: 'Pemetaan jurusan ke formasi yang menerimanya.' },
		{ nama: 'ringkasan_instansi_2026.csv', baris: ds.ringkasan_instansi_2026 ?? c.instansi_2026_live, isi: 'Ringkasan kuota, gaji, dan histori per instansi.' },
		{ nama: 'formasi_unik_2024.csv', baris: ds.formasi_unik_2024 ?? c.formasi_unik_2024, isi: 'Formasi 2024 beserta pelamar, lulus, dan skor SKD.' },
		{ nama: 'formasi_x_jenis_2024.csv', baris: ds.formasi_x_jenis_2024 ?? c.formasi_jenis_2024, isi: 'Pecahan formasi 2024 per jenis formasi.' },
		{ nama: 'jurusan_x_formasi_2024.csv', baris: ds.jurusan_x_formasi_2024 ?? c.jurusan_x_formasi_2024, isi: 'Pemetaan jurusan historis 2024.' },
		{ nama: 'profil_jurusan_2024.csv', baris: ds.profil_jurusan_2024 ?? c.profil_jurusan_2024, isi: 'Performa jurusan: pelamar, lulus, median skor.' },
		{ nama: 'skd-2024-per-jenis.json', baris: data.meta.skd.kelompok, isi: 'Agregat SKD lulus akhir 2024 per jabatan × jenis formasi (Non-PII).' },
		{ nama: 'instansi_2021_2024.csv', baris: ds.instansi_2021_2024 ?? 0, isi: 'Rekap instansi 2021 dan 2024.' },
		{ nama: 'head_to_head_instansi_2021_2024.csv', baris: ds.head_to_head_instansi_2021_2024 ?? 0, isi: 'Perbandingan langsung instansi 2021 vs 2024.' },
		{ nama: 'jabatan_2021_vs_2024.csv', baris: ds.jabatan_2021_vs_2024 ?? 0, isi: 'Tren jabatan dan skor acuan SKD.' },
		{ nama: 'pddikti_lulusan_nasional_prodi.csv', baris: ds.pddikti_lulusan_nasional_prodi ?? 0, isi: 'Suplai lulusan nasional per prodi.' },
		{ nama: 'pddikti_lulusan_prov_prodi.csv', baris: ds.pddikti_lulusan_prov_prodi ?? 0, isi: 'Suplai lulusan per provinsi.' },
		{ nama: 'pddikti_top_kampus_prov_prodi.csv', baris: ds.pddikti_top_kampus_prov_prodi ?? 0, isi: 'Kampus penyumbang lulusan per provinsi.' },
		{ nama: 'tukin_pusat_semua.csv', baris: ds.tukin_pusat_semua ?? 0, isi: 'Tukin pusat per instansi/kelas jabatan.' },
		{ nama: 'tpp_pemda_552.csv', baris: ds.tpp_pemda_552 ?? 0, isi: 'TPP pemda per wilayah.' },
		{ nama: 'tukin_instansi_2026.csv', baris: ds.tukin_instansi_2026 ?? 0, isi: 'Tukin instansi 2026 per kelas jabatan.' }
	]);

	const sumber = [
		{
			label: 'Formasi CPNS 2026',
			asal: 'Portal SSCASN BKN & pengumuman resmi instansi',
			href: 'https://sscasn.bkn.go.id/daftar-formasi',
			ket: 'Data formasi live yang diambil sebagai snapshot 2026.'
		},
		{
			label: 'Formasi & pengumuman 2024',
			asal: 'Arsip SSCASN 2024',
			href: 'https://sscasn-2024.bkn.go.id/',
			ket: 'Pencarian formasi dan pengumuman seleksi 2024.'
		},
		{
			label: 'Pengumuman & formasi CPNS 2024',
			asal: 'Contoh PDF resmi BKN',
			href: 'https://www.bkn.go.id/storage/2024/08/00.-Pengumuman-Seleksi-CPNS-BKN-TA-2024.pdf',
			ket: 'Contoh dokumen bertanda tangan pimpinan instansi.'
		},
		{
			label: 'Hasil SKD & akhir CPNS 2024',
			asal: 'BKN',
			href: 'https://www.bkn.go.id/hasil-akhir-seleksi-cpns-bkn-ta-2024/',
			ket: 'Dasar agregat SKD dan kelulusan 2024.'
		},
		{
			label: 'Pengumuman & formasi CPNS 2021',
			asal: 'Contoh PDF resmi BKN',
			href: 'https://www.bkn.go.id/wp-content/uploads/2021/06/01.-Pengumuman-Seleksi-CPNS-BKN-T.A.-2021.pdf',
			ket: 'Contoh dokumen bertanda tangan pimpinan instansi.'
		},
		{
			label: 'Hasil SKD & akhir CPNS 2021',
			asal: 'BKN',
			href: 'https://www.bkn.go.id/hasil-akhir-seleksi-cpns-bkn-ta-2021/',
			ket: 'Dasar agregat SKD dan kelulusan 2021.'
		},
		{
			label: 'Arsip pengumuman BKN',
			asal: 'BKN',
			href: 'https://www.bkn.go.id/category/publikasi/pengumuman/',
			ket: 'Pintu masuk pengumuman resmi dari 2021 sampai 2024.'
		}
	];

	const zona = $derived(
		(['tinggi', 'sedang', 'ketat', 'belum'] as const).map((z) => ({
			label: zonaMeta[z].label,
			kelas: zonaMeta[z].kelas,
			arti: zonaArti[z],
			jumlah: data.zonaFinal[z] ?? 0
		}))
	);
	const bayes = $derived(data.meta.bayes ?? null);
</script>

<Seo
	title="Tentang data & metodologi — Radar CASN"
	description="Dari mana angka Radar CASN datang, gimana estimasinya, sumber pengumuman resmi, dan sejauh mana cakupannya."
	path="/tentang-data"
/>

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Tentang Data</span>
		</nav>

		<h1 class="page-title mt-5 font-heading font-black sm:text-5xl">Dari mana angka ini datang?</h1>
		<p class="page-intro mt-3 max-w-[56ch]">
			Data formasi 2026 diambil dari <strong class="text-ink">portal SSCASN BKN</strong>.
			Histori 2021 dan 2024 dihimpun dari <strong class="text-ink">PDF pengumuman resmi tiap
			instansi</strong> yang ditandatangani pimpinan instansi, lalu diperkaya dengan
			PDDikti dan Tukin/TPP. Jadi angka di sini bukan hasil ketik manual, dan nggak ada data
			pribadi pelamar.
		</p>

		<dl class="mt-6 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.65fr)]">
			<div class="min-w-0 bg-field p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Snapshot data</dt>
				<dd class="mt-1 text-base font-bold wrap-anywhere tabular-nums">{data.snapshot.generatedAt || data.meta.sumberGeneratedAt || '—'}</dd>
				<dd class="mt-1 text-sm wrap-anywhere text-muted">{data.snapshot.source}</dd>
			</div>
			<div class="min-w-0 bg-field p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Kalibrasi estimasi</dt>
				<dd class="mt-1 text-base font-bold wrap-anywhere tabular-nums">{data.kalibrasi.generated_at ?? '—'}</dd>
			</div>
			<div class="min-w-0 bg-field p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Cakupan kuota</dt>
				<dd class="mt-1 text-base font-bold tabular-nums">{data.meta.referensiResmi.cakupan_kuota_persen == null ? '—' : `${angka1(data.meta.referensiResmi.cakupan_kuota_persen)}%`}</dd>
			</div>
		</dl>
	</div>
</header>

<div class="container-page pt-8 sm:pt-10">
	<div class="max-w-4xl">
		<section id="sumber" class="scroll-mt-24">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Sumber pengumuman & formasi</h2>
			<p class="mt-3 max-w-[56ch] text-base leading-relaxed text-muted">
				Data formasi 2026 diambil dari portal SSCASN BKN. Untuk 2021 dan 2024, datanya
				dihimpun dari PDF pengumuman resmi tiap instansi yang memuat formasi, hasil SKD, dan
				hasil akhir. Tidak ada satu PDF nasional untuk semua instansi. Tautan BKN di bawah
				adalah contoh dokumen resmi sekaligus pintu masuk arsipnya.
			</p>
			<ul class="mt-5 divide-y divide-line border-y border-line">
				{#each sumber as item (item.href)}
					<li>
						<a
							href={item.href}
							target="_blank"
							rel="noopener noreferrer"
							class="group grid gap-1 px-1 py-3.5 transition-colors hover:bg-surface sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:items-baseline sm:gap-5 sm:px-3"
						>
							<span class="block min-w-0">
								<span class="text-base font-bold text-ink underline-offset-4 group-hover:text-brand-deep group-hover:underline">{item.label}</span>
								<span class="mt-0.5 block text-sm text-muted">{item.asal}</span>
							</span>
							<span class="block text-sm leading-relaxed text-muted">{item.ket}</span>
						</a>
					</li>
				{/each}
			</ul>
			<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">
				Kami hanya menampilkan agregat Non-PII. Dokumen mentah dan data pribadi pelamar tidak
				dipublikasikan.
			</p>
		</section>

		<section class="mt-10 sm:mt-12">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Dataset olahan</h2>
			<p class="mt-3 max-w-[56ch] text-base leading-relaxed text-muted">
				File di bawah adalah hasil olahan Non-PII, bukan PDF mentah.
			</p>
			<div class="mt-5 border-y border-line">
				<div aria-hidden="true" class="hidden grid-cols-[minmax(0,1fr)_5rem_minmax(0,1.1fr)] gap-4 border-b border-line bg-surface-2 px-3 py-3 text-sm font-bold text-ink sm:grid">
					<span>Dataset</span><span class="text-right">Baris</span><span>Isi</span>
				</div>
				<dl class="divide-y divide-line">
					{#each dataset as item (item.nama)}
						<div class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 px-1 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1.1fr)] sm:gap-x-4 sm:px-3">
							<dt class="min-w-0 font-semibold wrap-anywhere text-ink"><code>{item.nama}</code></dt>
							<dd class="text-right font-bold tabular-nums"><span class="sr-only">Baris </span>{angka(item.baris)}</dd>
							<dd class="col-span-2 leading-relaxed text-muted sm:col-span-1">{item.isi}</dd>
						</div>
					{/each}
				</dl>
			</div>
			<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">
				Angka baris mengikuti <code>audit_summary.json</code> dan divalidasi ulang setiap
				<code>bun run sync:data</code>.
			</p>
		</section>

		<section id="dasar-hukum" class="mt-10 scroll-mt-24 rounded-card bg-field p-5 sm:mt-12 sm:p-7">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Dasar hukumnya apa?</h2>
			<p class="mt-3 max-w-[56ch] text-base leading-relaxed text-ink">
				<strong>Keputusan Menteri PANRB Nomor 674 Tahun 2026</strong> tentang Mekanisme
				Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026, ditetapkan
				20 November 2026.
			</p>
			<ul class="mt-4 max-w-[56ch] list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
				<li>Ambang batas umum: TWK 65, TIU 80, TKP 166 (total 311).</li>
				<li>Cum laude dan diaspora: kumulatif minimal 311, TIU minimal 85.</li>
				<li>Disabilitas dan putra/putri Papua: kumulatif minimal 286, TIU minimal 60.</li>
				<li>SKD: 110 soal, 100 menit (130 menit untuk disabilitas sensorik netra), skor maksimum 550.</li>
				<li>Nilai SKD 2024 boleh dipakai bila NIK dan jenjang sama, lulus administrasi 2026, serta memenuhi ambang batas 2026.</li>
			</ul>
			<p class="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
				Baca salinan resmi <a href={site.legalBasis} target="_blank" rel="noopener noreferrer" class="font-semibold whitespace-nowrap text-brand-deep underline underline-offset-2 hover:text-ink">KepmenPANRB 674/2026 (PDF)</a>.
				Ini rangkuman, bukan salinan resmi. Selalu cek JDIH KemenPANRB untuk teks lengkap.
			</p>
		</section>

		<section id="estimasi" class="mt-10 scroll-mt-24 sm:mt-12">
			<span id="zona" class="block scroll-mt-24"></span>
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Gimana proyeksi ini bekerja?</h2>
			<div class="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] sm:gap-6">
				<div class="min-w-0 space-y-3 text-sm leading-relaxed text-muted">
					<p class="max-w-[60ch]">
						Proyeksi dibuat dalam beberapa lapis, memakai cara berpikir <strong class="text-ink">Bayesian</strong>:
						mulai dari tebakan awal, diperbarui dengan data nyata, lalu dikoreksi secara hati-hati di level formasi.
					</p>
					<ol class="max-w-[60ch] list-decimal space-y-2 ps-5">
						<li>
							<strong class="text-ink">Prior (tebakan awal).</strong> Model histori memperkirakan peserta tiap formasi
							dari rasio instansi dan jabatan 2021/2024, elastisitas kuota, lebar jurusan, dan lulusan PDDikti.
							Karena BKN merilis jumlah <em>pelamar</em> (bukan peserta SKD), prior dikonversi dengan asumsi
							sekitar {angka1((bayes?.rasioSkdPerPelamar ?? 0.65) * 100)}% pelamar akhirnya ikut SKD (pola 2024).
						</li>
						<li>
							<strong class="text-ink">Kurva pendaftaran.</strong> Jumlah pelamar naik mengikuti
							pelamar(t) = N × τ<sup>k</sup>, dengan τ porsi masa pendaftaran yang sudah lewat. Nilai k dipelajari
							dari rekap BKN 2026 dengan prior dari pola 2024{#if bayes}, sekarang k ≈ {angka1(bayes.kNasional)} ± {angka1(bayes.kNasionalSd)}{/if}.
						</li>
						<li>
							<strong class="text-ink">Posterior per instansi.</strong> Rekap BKN terakhir tiap instansi menggeser
							prior lewat pembaruan normal konjugat pada skala log. Bobot data makin besar saat pendaftaran makin
							dekat tutup, karena ekstrapolasinya makin pendek. Instansi yang formasinya tayang belakangan dihitung
							dari jam buka efektifnya sendiri, dan instansi yang baru muncul di satu rekap tidak boleh turun di bawah
							{angka1((bayes?.floorSatuRilis ?? 0.5) * 100)}% prior (ditandai “data rekap tipis”).
						</li>
						<li>
							<strong class="text-ink">Formasi.</strong> BKN belum merilis pelamar per formasi, jadi tiap formasi
							mewarisi koreksi instansinya. Pembagian antarformasi tetap mengikuti pola histori jabatan dan lokasi,
							dan ketidakpastiannya ikut dihitung.
						</li>
						<li>
							<strong class="text-ink">Koreksi formasi.</strong> Model GAM 2024 dipakai sebagai koreksi kecil
							(10%) untuk formasi non-special yang punya histori. Formasi 1 kursi, jalur khusus, prodi eksklusif,
							dan fallback tanpa histori tetap memakai prior, supaya formasi niche tidak bergeser ekstrem.
							Total pelamar per instansi tidak berubah.
						</li>
					</ol>
					<p class="max-w-[60ch]">
						Angka utama adalah median. Rentang yang ditampilkan adalah <strong class="text-ink">interval 80%</strong>:
						kira-kira 8 dari 10 hasil nyata diharapkan jatuh di dalamnya.
					</p>
					<h3 class="pt-2 text-lg font-bold text-ink">Peluang lolos (urutan default saat memilih jurusan)</h3>
					<p class="max-w-[60ch]">
						Rasio pelamar per kursi belum cerita soal ambang batas. Banyak pelamar di jabatan tertentu gugur di SKD,
						jadi kursi 2024 tidak terisi penuh. Karena itu Radar CASN juga menghitung <strong class="text-ink">estimasi
						pesaing yang lolos ambang per kursi</strong> = proyeksi pelamar per kursi × porsi pelamar yang ikut SKD
						(±65%) × tingkat lolos 2024. Tingkat lolos = kursi terisi ÷ peserta SKD per kursi jabatan itu; bila kursinya
						dulu penuh, angka itu cuma batas bawah sehingga dipakai acuan median (±{persen(data.tingkatLolosAcuan * 100)}).
						Tanpa data jabatan dipakai data instansi, lalu acuan nasional.
					</p>
					<p class="max-w-[60ch]">
						Urutan “peluang lolos” mengasumsikan kamu lolos ambang SKD. Persiapan SKD tetap kuncinya, ya. Ini estimasi,
						bukan angka resmi BKN, dan model zona di bawah tidak berubah.
					</p>
					<h3 class="pt-2 text-lg font-bold text-ink">Zona persaingan</h3>
					<p class="max-w-[60ch]">
						Zona dihitung <strong class="text-ink">per formasi</strong> dari proyeksi pelamar per kursi saat
						pendaftaran ditutup. Tren kuota instansi (naik/turun dibanding 2024) ditampilkan terpisah, karena
						kuota yang naik belum tentu berarti pesaingnya sedikit.
					</p>
					<ul class="divide-y divide-line border-y border-line">
						{#each zona as z (z.label)}
							<li class="grid justify-items-start gap-2 py-3">
								<span class="rounded-control border px-3 py-1 text-sm font-semibold {z.kelas}">{z.label}</span>
								<span class="text-sm leading-relaxed text-muted">{z.arti} Saat ini <strong class="text-ink tabular-nums">{angka(z.jumlah)}</strong> formasi.</span>
							</li>
						{/each}
					</ul>
					<p class="max-w-[60ch]">
						Sebagai gambaran, {AMBANG_ZONA.longgar} pelamar per kursi kira-kira setara 6 sampai 7 peserta SKD per kursi.
						Zona “pesaing sedikit” tetap menuntut kamu lolos ambang batas dan masuk peringkat 3× kuota. Karena sebagian besar
						formasi masuk zona “pesaing sedikit”, kartu formasi juga diberi tanda <strong class="text-ink">“Tantangan utama: ambang SKD”</strong>
						bila tahun 2024 jabatan itu hanya mengisi kurang dari 60% kursinya padahal pesertanya cukup. Formasi 1 kursi atau rasio ≥ 1 : 100 ditampilkan
						dengan kisarannya.
					</p>
				</div>
				<div class="min-w-0 self-start rounded-card bg-surface-2 p-4 sm:p-5">
					<h3 class="text-lg font-bold">Data pelamar nyata</h3>
					{#if bayes}
						<dl class="mt-3 divide-y divide-line border-y border-line text-sm tabular-nums">
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Rekap BKN terakhir</dt><dd class="text-right font-semibold">{waktuWib(bayes.rilisTerakhir)}</dd></div>
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Rekap dipakai</dt><dd class="font-semibold">{bayes.jumlahRilis}</dd></div>
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Pelamar saat itu</dt><dd class="font-semibold">{angka(bayes.pelamarTerakhir)}</dd></div>
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Proyeksi saat tutup</dt><dd class="font-semibold">≈ {angkaEstimasi(bayes.proyeksiTotal)}</dd></div>
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Interval 80%</dt><dd class="font-semibold">{angkaEstimasi(bayes.proyeksiTotalLow)}–{angkaEstimasi(bayes.proyeksiTotalHigh)}</dd></div>
							<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Prior model histori</dt><dd class="font-semibold">≈ {angkaEstimasi(bayes.totalPriorPelamar)}</dd></div>
						</dl>
						<p class="mt-3 text-sm leading-relaxed text-muted">
							Sumber: rekap pelamar per instansi yang dirilis BKN dan dikutip media
							(<a href={bayes.sumberRilis} target="_blank" rel="noopener noreferrer" class="font-semibold text-brand-deep underline underline-offset-2">rilis terakhir</a>).
							“Pelamar” = orang yang sudah memilih formasi, termasuk yang belum submit.
						</p>
					{:else}
						<p class="mt-2 text-sm text-muted">Belum ada rekap pelamar BKN.</p>
					{/if}
				</div>
			</div>

			<h3 class="mt-8 text-lg font-bold">Seberapa akurat?</h3>
			<p class="mt-1 max-w-[60ch] text-sm leading-relaxed text-muted">
				MdAPE = galat persentase median (makin kecil makin baik). Kami bandingkan ukuran yang setara saja.
			</p>
			<dl class="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
				{#each [
					{ label: 'Model histori, per formasi', nilai: data.validasi.cv_full_mdape_pct, satuan: '%', ket: 'validasi silang 2024' },
					{ label: 'Tebakan naif, per formasi', nilai: data.validasi.cv_naive_mdape_pct, satuan: '%', ket: 'pembanding, validasi silang 2024' },
					{ label: 'Bayesian, per instansi', nilai: bayes?.backtest?.mdapeBayesPct ?? null, satuan: '%', ket: 'tebak rekap BKN terakhir dari rekap sebelumnya' },
					{ label: 'Prior saja, per instansi', nilai: bayes?.backtest?.mdapePriorPct ?? null, satuan: '%', ket: 'uji yang sama tanpa data BKN' }
				] as m (m.label)}
					<div class="min-w-0 bg-surface p-4">
						<dt class="text-sm text-muted">{m.label}</dt>
						<dd class="mt-1 text-lg font-bold tabular-nums">{m.nilai == null ? '—' : `${angka1(m.nilai)}${m.satuan}`}</dd>
						<dd class="mt-1 text-[12px] leading-snug text-muted">{m.ket}</dd>
					</div>
				{/each}
			</dl>
			<p class="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
				Galat model histori per formasi masih besar (rentang 70% aslinya rata-rata selebar 5×), karena itu
				label lama “keyakinan tinggi” kami ganti menjadi <strong class="text-ink">dasar data</strong>: kuat, sedang,
				atau tipis. Uji Bayesian di atas masih jangka pendek (beberapa hari ke depan); proyeksi ke hari penutupan
				lebih tidak pasti, makanya intervalnya lebih lebar. Koreksi GAM di level formasi juga baru diuji pada data
				2024: ia membantu rata-rata, tetapi bisa salah besar untuk formasi niche, sehingga bobotnya kecil dan
				dibatasi guardrail. Parameter model histori: elastisitas kuota
				β = {data.kalibrasi.beta_kuota_elasticity ?? '—'}, suplai regional γ = {data.kalibrasi.gamma_regional_supply ?? '—'}.
			</p>

			<p class="mt-5 max-w-[56ch] text-sm leading-relaxed text-muted">
				<strong class="text-ink">Rentang SKD lulus akhir</strong> dihitung dari
				{angka(data.meta.skd.populasi)} peserta lulus akhir 2024
				({angka(data.meta.skd.dipakai)} dipakai), dikelompokkan per jabatan +
				<strong class="text-ink">jenis formasi</strong>. Kalau instansi punya minimal
				20 lulusan akhir untuk jabatan itu, dipakai acuan instansi. Kalau kurang, fallback
				ke nasional. Formasi umum tidak memakai nilai peserta disabilitas/Papua, begitu juga
				sebaliknya. Minimum, median, dan maksimum berasal dari peserta yang benar-benar lulus
				akhir, bukan sekadar lolos passing grade. Ini acuan, bukan jaminan lolos, ya.
			</p>
			<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">
				Kalau nilainya kosong, bukan berarti 0. Biasanya jabatan itu belum ada di 2024,
				namanya berubah, atau tidak ada lulusan akhir yang cocok dan fallback nasionalnya
				juga kosong. Kami tidak mencampur dengan jenis formasi lain.
			</p>
		</section>

		<section class="mt-10 border-t border-line pt-6 sm:mt-12 sm:pt-8">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Titik wilayah untuk urutan jarak</h2>
			<dl class="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-3">
				<div class="border-b border-line pb-2"><dt class="text-muted">Kota/kabupaten</dt><dd class="font-bold tabular-nums">{angka(geo.kota)} formasi</dd></div>
				<div class="border-b border-line pb-2"><dt class="text-muted">Provinsi</dt><dd class="font-bold tabular-nums">{angka(geo.provinsi)}</dd></div>
				<div class="border-b border-line pb-2"><dt class="text-muted">Kantor pusat instansi</dt><dd class="font-bold tabular-nums">{angka(geo.instansi)}</dd></div>
				<div class="border-b border-line pb-2"><dt class="text-muted">Kantor pemerintah</dt><dd class="font-bold tabular-nums">{angka(geoAkurasi.kantor)}</dd></div>
				<div class="border-b border-line pb-2"><dt class="text-muted">Ibu kota</dt><dd class="font-bold tabular-nums">{angka(geoAkurasi.ibukota)}</dd></div>
				<div class="border-b border-line pb-2"><dt class="text-muted">Perkiraan lain</dt><dd class="font-bold tabular-nums">{angka((geoAkurasi.instansi ?? 0) + (geoAkurasi.centroid ?? 0))}</dd></div>
			</dl>
			<p class="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
				Kami cocokkan nama kota/kabupaten dari teks <code>lokasi_penempatan</code>. Titik
				utamanya <strong class="text-ink">kantor bupati/walikota</strong>. Kalau kantornya
				belum terpetakan, dipakai <strong class="text-ink">ibu kota kabupaten/kota</strong>.
				Untuk penempatan provinsi, dipakai <strong class="text-ink">kantor gubernur</strong>,
				lalu ibu kota provinsi. Kalau semuanya nggak tersedia, dipakai kantor pusat instansi.
				Titik ini dipakai untuk <strong class="text-ink">sort jarak</strong>. Angka jaraknya
				tidak ditampilkan karena koordinat fasilitas spesifik seperti puskesmas belum lengkap.
				Kalau ditampilkan, formasi di kantor yang sama bisa terlihat “0 km” padahal lokasi
				aslinya belum tentu di sana.
			</p>
			<p class="mt-3 max-w-[56ch] text-sm leading-relaxed wrap-anywhere text-muted">
				{data.meta.atribusi}. Data ibukota: emsifa/api-wilayah-indonesia (BPS). Kantor
				gubernur/bupati/walikota: OpenStreetMap via Overpass API.
			</p>
		</section>

		<section class="mt-10 rounded-card bg-brick-soft p-5 sm:mt-12 sm:p-7">
			<h2 class="text-lg font-bold text-brick">Disclaimer</h2>
			<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-brick">
				Semua rasio, estimasi pendaftar, dan skor SKD adalah <strong>estimasi</strong> dari data
				historis (anggap aja rambu, bukan vonis). Formasi, syarat, dan lokasi bisa berubah. Selalu
				verifikasi di pengumuman resmi SSCASN BKN. Radar CASN tidak berafiliasi dengan BKN.
			</p>
		</section>

		<div class="mt-5 flex flex-wrap gap-3">
			<a href="https://sscasn.bkn.go.id/daftar-formasi" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
				Formasi SSCASN 2026
			</a>
			<a href="https://sscasn-2024.bkn.go.id/" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
				Arsip SSCASN 2024
			</a>
			<a href="https://www.bkn.go.id/category/publikasi/pengumuman/" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
				Pengumuman resmi BKN
			</a>
		</div>
	</div>
</div>

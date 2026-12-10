<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { angka, angka1 } from '#lib/format';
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

	const zona = [
		{
			label: 'Peluang tinggi',
			kelas: 'bg-peluang-soft text-peluang border-peluang-line',
			arti: 'Sinyal “Peluang Sangat Ramah”, “Peluang Menarik”, atau “Kuota Melonjak Drastis” dari histori 2021/2024.'
		},
		{
			label: 'Sedang',
			kelas: 'bg-ochre-soft text-ochre border-ochre-line',
			arti: 'Sinyal “Kompetitif” atau instansi baru tanpa histori; perlu cek jabatan dan lokasi.'
		},
		{
			label: 'Waspada kuota/lokasi',
			kelas: 'bg-brick-soft text-brick border-brick-line',
			arti: 'Sinyal “Waspada Kuota”: kuota turun tajam atau histori menunjukkan kursi kosong, meskipun estimasi rasio terlihat rendah.'
		}
	];
</script>

<Seo
	title="Tentang data & metodologi — Radar CASN"
	description="Dari mana angka Radar CASN datang, gimana estimasinya, sumber pengumuman resmi, dan sejauh mana cakupannya."
	path="/tentang-data"
/>

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="hover:text-ink hover:underline">Beranda</a>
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

		<section id="zona" class="mt-10 scroll-mt-24 sm:mt-12">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Gimana estimasi ini bekerja?</h2>
			<div class="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] sm:gap-6">
				<div class="min-w-0">
					<h3 class="text-lg font-bold">Sinyal peluang</h3>
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						Zona <strong class="text-ink">bukan</strong> estimasi rasio 2026. Labelnya berasal
						dari kombinasi histori instansi, rasio kuota 2026 vs 2024, dan kondisi kursi
						2024. Makanya formasi dengan estimasi 1 : 3 bisa “Waspada” kalau kuotanya turun
						tajam, sementara 1 : 4 bisa “Peluang tinggi” kalau kuota melonjak.
					</p>
					<ul class="mt-4 divide-y divide-line border-y border-line">
						{#each zona as z (z.label)}
							<li class="grid justify-items-start gap-2 py-3">
								<span class="rounded-control border px-3 py-1 text-sm font-semibold {z.kelas}">{z.label}</span>
								<span class="text-sm leading-relaxed text-muted">{z.arti}</span>
							</li>
						{/each}
					</ul>
				</div>
				<div class="min-w-0 self-start rounded-card bg-surface-2 p-4 sm:p-5">
					<h3 class="text-lg font-bold">Parameter model</h3>
					<dl class="mt-3 divide-y divide-line border-y border-line text-sm tabular-nums">
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Elastisitas kuota (β)</dt><dd class="font-semibold">{data.kalibrasi.beta_kuota_elasticity ?? '—'}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Suplai regional (γ)</dt><dd class="font-semibold">{data.kalibrasi.gamma_regional_supply ?? '—'}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Breadth jurusan (α₂)</dt><dd class="font-semibold">{data.kalibrasi.alpha_jur_breadth_t2 ?? '—'}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Ukuran kolam (α₂)</dt><dd class="font-semibold">{data.kalibrasi.alpha_pool_size_t2 ?? '—'}</dd></div>
					</dl>
					<p class="mt-3 text-sm leading-relaxed text-muted">
						Estimasi pendaftar memakai rentang low/base/high per tier. Angka SKD acuan diambil
						dari histori formasi/jabatan 2024, bukan prediksi.
					</p>
				</div>
			</div>

			<dl class="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
				{#each [{ label: 'Instansi berpasangan', nilai: data.validasi.paired_instansi_n, satuan: '' }, { label: 'MdAPE model', nilai: data.validasi.paired_instansi_mdape_pct, satuan: '%' }, { label: 'MdAPE baseline', nilai: data.validasi.cv_naive_mdape_pct, satuan: '%' }, { label: 'R² model regional', nilai: data.validasi.regional_model_adj_r2, satuan: '' }] as m (m.label)}
					<div class="min-w-0 bg-surface p-4">
						<dt class="text-sm text-muted">{m.label}</dt>
						<dd class="mt-1 text-lg font-bold tabular-nums">{angka1(m.nilai)}{m.satuan}</dd>
					</div>
				{/each}
			</dl>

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

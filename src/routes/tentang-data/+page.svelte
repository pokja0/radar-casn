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
			asal: 'Portal SSCASN BKN',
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
			asal: 'BKN · contoh PDF resmi',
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
			asal: 'BKN · contoh PDF resmi',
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
			ket: 'Pintu masuk pengumuman resmi 2021–2024.'
		}
	];

	const zona = [
		{
			label: 'Peluang tinggi',
			kelas: 'bg-brand-soft text-brand-deep border-brand-line',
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

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Tentang Data</span>
	</nav>

	<h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Dari mana angka ini datang?</h1>
	<p class="mt-1 max-w-3xl text-base leading-relaxed text-muted">
		Data formasi 2026 diambil dari <strong class="text-ink">portal SSCASN BKN</strong>.
		Histori 2021–2024 dihimpun dari <strong class="text-ink">PDF pengumuman resmi tiap
		instansi</strong>—masing-masing ditandatangani pimpinan instansi—lalu diperkaya dengan
		PDDikti dan Tukin/TPP. Jadi angka di sini bukan hasil ketik manual, dan nggak ada data
		pribadi pelamar.
	</p>

	<div class="mt-4 grid gap-2.5 sm:grid-cols-3">
		<div class="card-base px-4 py-3">
			<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Snapshot data</p>
			<p class="mt-1 text-base font-bold">{data.snapshot.generatedAt || data.meta.sumberGeneratedAt || '—'}</p>
			<p class="mt-1 text-[12px] text-muted">{data.snapshot.source}</p>
		</div>
		<div class="card-base px-4 py-3">
			<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Kalibrasi estimasi</p>
			<p class="mt-1 text-base font-bold">{data.kalibrasi.generated_at ?? '—'}</p>
		</div>
		<div class="card-base px-4 py-3">
			<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Cakupan kuota</p>
			<p class="mt-1 text-base font-bold">{data.meta.referensiResmi.cakupan_kuota_persen == null ? '—' : `${angka1(data.meta.referensiResmi.cakupan_kuota_persen)}%`}</p>
		</div>
	</div>

	<section id="sumber" class="mt-8 scroll-mt-24">
		<h2 class="text-xl font-extrabold tracking-tight">Sumber pengumuman & formasi</h2>
		<p class="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
			Data formasi 2026 diambil dari portal SSCASN BKN. Untuk 2021 dan 2024, datanya
			dihimpun dari PDF pengumuman resmi tiap instansi yang memuat formasi, hasil SKD, dan
			hasil akhir. Tidak ada satu PDF nasional untuk semua instansi; tautan BKN di bawah
			adalah contoh dokumen resmi sekaligus pintu masuk arsipnya.
		</p>
		<div class="mt-3 grid gap-2.5 sm:grid-cols-2">
			{#each sumber as item (item.href)}
				<a
					href={item.href}
					target="_blank"
					rel="noopener noreferrer"
					class="card-base group flex flex-col p-3.5 transition hover:border-brand-line hover:bg-brand-soft/30"
				>
					<span class="flex items-start justify-between gap-2">
						<span class="text-sm font-bold text-ink group-hover:text-brand-deep">{item.label}</span>
						<svg viewBox="0 0 24 24" class="mt-0.5 h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
							<path d="M7 17 17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</span>
					<span class="mt-0.5 text-[12px] font-semibold uppercase tracking-wide text-muted">{item.asal}</span>
					<span class="mt-1.5 text-[13px] leading-relaxed text-muted">{item.ket}</span>
				</a>
			{/each}
		</div>
		<p class="mt-2 text-[12px] leading-relaxed text-muted">
			Kami hanya menampilkan agregat Non-PII. Dokumen mentah dan data pribadi pelamar tidak
			dipublikasikan.
		</p>
	</section>

	<section class="mt-8">
		<h2 class="text-xl font-extrabold tracking-tight">Dataset olahan</h2>
		<p class="mt-1 text-sm text-muted">
			File di bawah adalah hasil olahan Non-PII, bukan PDF mentah.
		</p>
		<div class="mt-3 space-y-2 sm:hidden">
			{#each dataset as item (item.nama)}
				<div class="card-base p-3">
					<div class="flex items-start justify-between gap-2">
						<p class="min-w-0 break-all font-mono text-[13px] font-semibold text-ink">{item.nama}</p>
						<span class="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[12px] font-bold text-brand-deep">{angka(item.baris)}</span>
					</div>
					<p class="mt-1 text-[13px] leading-relaxed text-muted">{item.isi}</p>
				</div>
			{/each}
		</div>

		<div class="mt-3 hidden overflow-x-auto rounded-card border border-line bg-surface sm:block">
			<table class="w-full min-w-[620px] border-collapse text-left text-sm">
				<thead class="border-b border-line bg-paper">
					<tr>
						<th class="p-3 font-semibold">Dataset</th>
						<th class="p-3 text-right font-semibold">Baris</th>
						<th class="p-3 font-semibold">Isi</th>
					</tr>
				</thead>
				<tbody>
					{#each dataset as item (item.nama)}
						<tr class="border-b border-line last:border-0">
							<td class="p-3 font-mono text-[13px] text-ink">{item.nama}</td>
							<td class="p-3 text-right font-semibold">{angka(item.baris)}</td>
							<td class="p-3 text-muted">{item.isi}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="mt-2 text-[12px] text-muted">
			Angka baris mengikuti <code>audit_summary.json</code> dan divalidasi ulang setiap
			<code>bun run sync:data</code>.
		</p>
	</section>

	<section id="dasar-hukum" class="mt-8 scroll-mt-24">
		<h2 class="text-xl font-extrabold tracking-tight">Dasar hukumnya apa?</h2>
		<div class="card-base mt-3 p-4">
			<p class="text-sm leading-relaxed text-ink">
				<strong>Keputusan Menteri PANRB Nomor 674 Tahun 2026</strong> tentang Mekanisme
				Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026, ditetapkan
				20 November 2026.
			</p>
			<ul class="mt-3 space-y-1.5 text-[13px] leading-relaxed text-muted">
				<li>• Ambang batas umum: TWK 65, TIU 80, TKP 166—total 311.</li>
				<li>• Cum laude dan diaspora: kumulatif minimal 311, TIU minimal 85.</li>
				<li>• Disabilitas dan putra/putri Papua: kumulatif minimal 286, TIU minimal 60.</li>
				<li>• SKD: 110 soal, 100 menit (130 menit untuk disabilitas sensorik netra), skor maksimum 550.</li>
				<li>• Nilai SKD 2024 boleh dipakai bila NIK dan jenjang sama, lulus administrasi 2026, serta memenuhi ambang batas 2026.</li>
			</ul>
			<a
				href={site.legalBasis}
				target="_blank"
				rel="noopener noreferrer"
				class="mt-3 inline-block text-sm font-semibold text-brand-deep hover:underline"
			>
				Baca salinan resmi KepmenPANRB 674/2026 (PDF) ↗
			</a>
			<p class="mt-2 text-[12px] leading-relaxed text-muted">
				Ini rangkuman, bukan salinan resmi. Selalu cek JDIH KemenPANRB untuk teks lengkap.
			</p>
		</div>
	</section>

	<section id="zona" class="mt-8 scroll-mt-24">
		<h2 class="text-xl font-extrabold tracking-tight">Gimana estimasi ini bekerja?</h2>
		<div class="mt-3 grid gap-3 sm:grid-cols-2">
			<div class="card-base p-4">
				<h3 class="text-base font-bold">Sinyal peluang</h3>
				<p class="mt-1 text-sm leading-relaxed text-muted">
					Zona <strong class="text-ink">bukan</strong> estimasi rasio 2026. Pipeline kasih
					label dari kombinasi histori instansi, rasio kuota 2026 vs 2024, dan kondisi kursi
					2024. Makanya formasi dengan estimasi 1 : 3 bisa “Waspada” kalau kuotanya turun
					tajam, sementara 1 : 4 bisa “Peluang tinggi” kalau kuota melonjak.
				</p>
				<ul class="mt-3 space-y-2">
					{#each zona as z (z.label)}
						<li class="flex gap-2">
							<span class="mt-0.5 inline-flex h-fit rounded-full border px-2 py-0.5 text-[12px] font-bold {z.kelas}">{z.label}</span>
							<span class="text-[13px] leading-relaxed text-muted">{z.arti}</span>
						</li>
					{/each}
				</ul>
			</div>
			<div class="card-base p-4">
				<h3 class="text-base font-bold">Parameter model</h3>
				<dl class="mt-2 space-y-1.5 text-[13px]">
					<div class="flex justify-between gap-2"><dt class="text-muted">Elastisitas kuota (β)</dt><dd class="font-semibold">{data.kalibrasi.beta_kuota_elasticity ?? '—'}</dd></div>
					<div class="flex justify-between gap-2"><dt class="text-muted">Suplai regional (γ)</dt><dd class="font-semibold">{data.kalibrasi.gamma_regional_supply ?? '—'}</dd></div>
					<div class="flex justify-between gap-2"><dt class="text-muted">Breadth jurusan (α₂)</dt><dd class="font-semibold">{data.kalibrasi.alpha_jur_breadth_t2 ?? '—'}</dd></div>
					<div class="flex justify-between gap-2"><dt class="text-muted">Ukuran kolam (α₂)</dt><dd class="font-semibold">{data.kalibrasi.alpha_pool_size_t2 ?? '—'}</dd></div>
				</dl>
				<p class="mt-3 text-[12px] leading-relaxed text-muted">
					Estimasi pendaftar memakai rentang low/base/high per tier. Angka SKD acuan diambil
					dari histori formasi/jabatan 2024, bukan prediksi.
				</p>
			</div>
		</div>

		<div class="mt-3 grid gap-2.5 sm:grid-cols-4">
			{#each [{ label: 'Instansi berpasangan', nilai: data.validasi.paired_instansi_n, satuan: '' }, { label: 'MdAPE model', nilai: data.validasi.paired_instansi_mdape_pct, satuan: '%' }, { label: 'MdAPE baseline', nilai: data.validasi.cv_naive_mdape_pct, satuan: '%' }, { label: 'R² model regional', nilai: data.validasi.regional_model_adj_r2, satuan: '' }] as m (m.label)}
				<div class="card-base px-3 py-2.5">
					<p class="text-[12px] text-muted">{m.label}</p>
					<p class="text-base font-bold">{angka1(m.nilai)}{m.satuan}</p>
				</div>
			{/each}
		</div>

		<p class="mt-3 text-[12px] leading-relaxed text-muted">
			<strong class="text-ink">Rentang SKD lulus akhir</strong> dihitung dari
			{angka(data.meta.skd.populasi)} peserta lulus akhir 2024
			({angka(data.meta.skd.dipakai)} dipakai), dikelompokkan per jabatan +
			<strong class="text-ink">jenis formasi</strong>. Kalau instansi punya minimal
			20 lulusan akhir untuk jabatan itu, dipakai acuan instansi; kalau kurang, fallback
			ke nasional. Formasi umum tidak memakai nilai peserta disabilitas/Papua, begitu juga
			sebaliknya. Minimum, median, dan maksimum berasal dari peserta yang benar-benar lulus
			akhir—bukan sekadar lolos passing grade. Ini acuan, bukan jaminan lolos, ya.
		</p>
		<p class="mt-2 text-[12px] leading-relaxed text-muted">
			Kalau nilainya kosong, bukan berarti 0. Biasanya jabatan itu belum ada di 2024,
			namanya berubah, atau tidak ada lulusan akhir yang cocok—dan fallback nasionalnya
			juga kosong. Kami tidak mencampur dengan jenis formasi lain.
		</p>
	</section>

	<section class="mt-8">
		<h2 class="text-xl font-extrabold tracking-tight">Titik wilayah untuk urutan jarak</h2>
		<div class="card-base mt-3 p-4">
			<div class="flex flex-wrap gap-2">
				<span class="chip">Kota/kabupaten: {angka(geo.kota)} formasi</span>
				<span class="chip">Provinsi: {angka(geo.provinsi)}</span>
				<span class="chip">Kantor pusat instansi: {angka(geo.instansi)}</span>
			</div>
			<div class="mt-2 flex flex-wrap gap-2">
				<span class="chip chip-active">Kantor pemerintah: {angka(geoAkurasi.kantor)}</span>
				<span class="chip">Ibu kota: {angka(geoAkurasi.ibukota)}</span>
				<span class="chip">Perkiraan lain: {angka((geoAkurasi.instansi ?? 0) + (geoAkurasi.centroid ?? 0))}</span>
			</div>
			<p class="mt-3 text-sm leading-relaxed text-muted">
				Kami cocokkan nama kota/kabupaten dari teks <code>lokasi_penempatan</code>. Titik
				utamanya <strong class="text-ink">kantor bupati/walikota</strong>; kalau kantornya
				belum terpetakan, dipakai <strong class="text-ink">ibu kota kabupaten/kota</strong>.
				Untuk penempatan provinsi, dipakai <strong class="text-ink">kantor gubernur</strong>,
				lalu ibu kota provinsi. Kalau semuanya nggak tersedia, dipakai kantor pusat instansi.
				Titik ini dipakai untuk <strong class="text-ink">sort jarak</strong>, bukan ditampilkan
				sebagai angka—karena koordinat fasilitas spesifik seperti puskesmas belum lengkap.
				Kalau ditampilkan, formasi di kantor yang sama bisa terlihat “0 km” padahal lokasi
				aslinya belum tentu di sana.
			</p>
			<p class="mt-2 text-[12px] text-muted">
				{data.meta.atribusi}. Data ibukota: emsifa/api-wilayah-indonesia (BPS). Kantor
gubernur/bupati/walikota: OpenStreetMap via Overpass API.
			</p>
		</div>
	</section>

	<section class="mt-8 rounded-card border border-brand/20 bg-brick-soft p-4">
		<h2 class="text-base font-bold text-brick">Disclaimer</h2>
		<p class="mt-1 text-sm leading-relaxed text-brick">
			Semua rasio, estimasi pendaftar, dan skor SKD adalah <strong>estimasi</strong> dari data
			historis—anggap aja rambu, bukan vonis. Formasi, syarat, dan lokasi bisa berubah. Selalu
			verifikasi di pengumuman resmi SSCASN BKN. Radar CASN tidak berafiliasi dengan BKN.
		</p>
	</section>

	<section class="mt-6 flex flex-wrap gap-3">
		<a href="https://sscasn.bkn.go.id/daftar-formasi" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
			Formasi SSCASN 2026 ↗
		</a>
		<a href="https://sscasn-2024.bkn.go.id/" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
			Arsip SSCASN 2024 ↗
		</a>
		<a href="https://www.bkn.go.id/category/publikasi/pengumuman/" target="_blank" rel="noopener noreferrer" class="btn-secondary text-sm">
			Pengumuman resmi BKN ↗
		</a>
	</section>
</div>

<script lang="ts">
	import { goto } from '$app/navigation';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import { motionCount, motionDonut, motionGrow, motionHero, motionPress, motionReveal, motionStagger } from '#lib/motion';
	import { angka, angka1, labelJenis, persen } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface Pilihan {
		value: string;
		label: string;
	}

	let jurusan = $state<Pilihan | null>(null);
	let wilayah = $state<Pilihan | null>(null);
	let errorJurusan = $state('');

	function cari(event: SubmitEvent) {
		event.preventDefault();
		if (!jurusan) {
			errorJurusan = 'Pilih jurusan dulu, ya. Biar hasilnya nggak 21 ribu semuanya.';
			document.getElementById('cari-jurusan')?.focus();
			return;
		}
		errorJurusan = '';
		const params = new URLSearchParams();
		params.set('jurusan', jurusan.value);
		if (wilayah) params.set('wilayah', wilayah.value);
		goto(`/formasi?${params.toString()}`);
	}

	let langkah = $derived([
		{
			judul: 'Pilih jurusan',
			isi: `Ketik jurusanmu—${data.ringkas.jurusan.toLocaleString('id-ID')} jurusan sudah dipetakan ke formasi yang menerimanya. Nggak ketemu? Coba kata kunci yang lebih umum.`
		},
		{
			judul: 'Tambahin lokasi',
			isi: 'Pilih kota/kabupaten buat mengaktifkan urutan jarak. Boleh dilewati kalau belum fix.'
		},
		{
			judul: 'Adu 2–4 formasi',
			isi: 'Urutkan berdasarkan peluang, jarak, kuota, atau SKD. Simpan formasi favoritmu buat dibandingkan.'
		}
	]);

	const WARNA_JENIS: Record<string, string> = {
		UMUM: 'var(--color-brand)',
		'PUTRA/PUTRI PAPUA': 'var(--color-ochre)',
		'PENYANDANG DISABILITAS': 'var(--color-brick)',
		'LULUSAN TERBAIK': 'var(--color-ink)'
	};
	const KELILING_DONUT = 2 * Math.PI * 45;

	let totalJenis = $derived(data.jenis.reduce((acc, item) => acc + item.formasi, 0));
	let segmenJenis = $derived.by(() => {
		let mulai = 0;
		return data.jenis.map((item) => {
			const porsi = totalJenis > 0 ? item.formasi / totalJenis : 0;
			const segmen = { ...item, porsi, mulai };
			mulai += porsi;
			return segmen;
		});
	});
	let kuotaMaks = $derived(Math.max(...data.instansi.map((item) => item.kuota), 1));

	let zonaList = $derived.by(() => {
		const daftar = [
			{ label: 'Peluang tinggi', nilai: data.zona.tinggi, kelas: 'bg-brand', dot: 'bg-brand' },
			{ label: 'Sedang', nilai: data.zona.sedang, kelas: 'bg-ochre', dot: 'bg-ochre' },
			{ label: 'Waspada', nilai: data.zona.ketat, kelas: 'bg-brick', dot: 'bg-brick' }
		];
		const total = daftar.reduce((acc, item) => acc + item.nilai, 0);
		return daftar.map((item) => ({ ...item, porsi: total > 0 ? item.nilai / total : 0 }));
	});

	const statistik = $derived([
		{ label: 'Instansi', nilai: data.ringkas.instansi, ket: 'pusat & lembaga' },
		{ label: 'Formasi', nilai: data.ringkas.formasi, ket: 'live dari SSCASN' },
		{ label: 'Kursi', nilai: data.ringkas.kuota, ket: 'total kebutuhan' },
		{ label: 'Jurusan', nilai: data.ringkas.jurusan, ket: 'sudah dipetakan' }
	]);
</script>

<Seo
	title={`${data.ringkas.formasi.toLocaleString('id-ID')} formasi CPNS 2026 — Radar CASN`}
	description={`Jelajahi ${angka(data.ringkas.formasi)} formasi CPNS 2026 dari ${angka(data.ringkas.instansi)} instansi. Cek estimasi persaingan, SKD 2024, dan bandingkan formasi.`}
	path="/"
/>

<section class="hero-pitu relative border-b border-line" use:motionHero>
	<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
		<div class="hero-grain absolute inset-0"></div>
		<div class="absolute -right-30 -top-29 size-74 sm:-right-16 sm:-top-35 sm:size-108 lg:right-0">
			<div class="radar-sweep absolute inset-0 rounded-full" data-radar-sweep></div>
			<div class="absolute inset-0 rounded-full border border-brand/35" data-radar-ring></div>
			<div class="absolute inset-[16%] rounded-full border border-brand/45" data-radar-ring></div>
			<div class="absolute inset-[32%] rounded-full border border-brand/55" data-radar-ring></div>
			<div class="absolute top-[50%] left-[50%] size-2 -translate-1/2 rounded-full bg-brand" data-radar-dot></div>
			<div class="absolute top-[72%] left-[25%] size-2.5 rounded-full bg-brand/70" data-radar-dot></div>
			<div class="absolute top-[65%] left-[34%] size-1.5 rounded-full bg-brand-strong/70" data-radar-dot></div>
		</div>
	</div>

	<div class="container-page relative py-12 sm:py-16 lg:py-20">
		<p class="text-sm font-bold uppercase tracking-[0.16em] text-brand-strong" data-hero-copy>
			CPNS 2026 · Data SSCASN BKN
		</p>
		<h1 class="mt-3 max-w-3xl text-[34px] font-black leading-[1.12] tracking-tight text-balance sm:text-5xl lg:text-[3.65rem]" data-hero-copy>
			Cari formasi CPNS <em class="sorotan-judul">yang pas</em> buat jurusan dan lokasimu.
		</h1>
		<p class="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg" data-hero-copy>
			Kami bantu bandingin kuota, estimasi persaingan, dan skor SKD acuan—biar kamu nggak cuma ikut-ikutan. Datanya dari {angka(data.ringkas.formasi)} formasi live dan {angka(data.ringkas.kuota)} kursi.
		</p>

		<form onsubmit={cari} class="card-base mt-7 p-3 shadow-sm sm:p-4">
			<div class="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
				<div>
					<label for="cari-jurusan" class="field-label">Jurusan kamu</label>
					<Autocomplete
						id="cari-jurusan"
						tipe="jurusan"
						placeholder="Contoh: Akuntansi"
						onselect={(opsi) => {
							jurusan = opsi;
							errorJurusan = '';
						}}
					/>
				</div>
				<div>
					<label for="cari-wilayah" class="field-label">Lokasi kamu</label>
					<Autocomplete
						id="cari-wilayah"
						tipe="wilayah"
						placeholder="Contoh: Surabaya"
						onselect={(opsi) => (wilayah = opsi)}
					/>
				</div>
				<div class="flex items-end">
					<button type="submit" class="btn-primary h-[46px] w-full md:w-auto md:px-6" use:motionPress>
						Cari formasi
						<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
							<path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
				</div>
			</div>
			{#if errorJurusan}
				<p class="mt-2 px-1 text-[13px] font-semibold text-brick" role="alert">{errorJurusan}</p>
			{/if}
			<p class="mt-3 px-1 text-[13px] text-muted">
				Jurusan wajib dipilih di sini. Tambahin lokasi kalau mau urutkan dari yang terdekat.
				Nggak perlu bikin akun, kok.
				<a href="/formasi" class="font-semibold text-brand-deep hover:underline">
					Jelajahi semua formasi
				</a>
				atau
				<a href="/formasi?tampilan=tabel" class="font-semibold text-brand-deep hover:underline">
					lihat tabel lengkap →
				</a>
			</p>
		</form>

		<div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-muted">
			<span class="inline-flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-brand"></span> Data resmi SSCASN BKN
			</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-sand-strong"></span> Estimasi transparan
			</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="h-1.5 w-1.5 rounded-full bg-brand-strong"></span> Non-PII, tanpa data pelamar
			</span>
		</div>
	</div>
</section>

<section class="container-page mt-10">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="text-sm font-bold uppercase tracking-[0.14em] text-muted">Potret data</p>
			<h2 class="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">CPNS 2026 dalam angka</h2>
		</div>
		<a
			href="/formasi?tampilan=tabel"
			class="inline-flex min-h-6 items-center text-sm font-semibold text-brand-deep hover:underline"
		>
			Buka tabel lengkap →
		</a>
	</div>

	<div class="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4" use:motionStagger={{ selector: '[data-motion-item]', y: 10, step: 0.06, amount: 0.2 }}>
		{#each statistik as item (item.label)}
			<div class="card-base px-3.5 py-3" data-motion-item>
				<p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{item.label}</p>
				<p class="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">
					<span aria-hidden="true" use:motionCount={{ value: item.nilai }}>{angka(item.nilai)}</span>
					<span class="sr-only">{angka(item.nilai)}</span>
				</p>
				<p class="mt-0.5 text-[12px] text-muted">{item.ket}</p>
			</div>
		{/each}
	</div>

	<div class="mt-3 grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
		<div class="card-base min-w-0 p-4 sm:p-5" use:motionReveal>
			<div class="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h3 class="text-base font-bold">Kuota terbesar</h3>
					<p class="mt-0.5 text-[13px] text-muted">6 instansi dengan kursi terbanyak.</p>
				</div>
				<a
					href="/instansi"
					class="inline-flex min-h-6 items-center text-[13px] font-semibold text-brand-deep hover:underline"
				>
					Semua instansi →
				</a>
			</div>
			<div class="mt-4 space-y-3">
				{#each data.instansi as inst, i (inst.slug)}
					<a href={`/formasi?instansi=${inst.slug}`} class="group block">
						<div class="flex items-baseline justify-between gap-2">
							<span class="min-w-0 truncate text-[13px] font-semibold text-ink group-hover:text-brand-deep">
								{inst.nama}
							</span>
							<span class="shrink-0 text-[13px] font-bold tabular-nums">{angka(inst.kuota)}</span>
						</div>
						<div class="mt-1 h-2.5 overflow-hidden rounded-full bg-paper">
							<div
								class="bar-grow h-full rounded-full bg-gradient-to-r from-brand to-brand-strong"
								style="width: {Math.max(1.5, (inst.kuota / kuotaMaks) * 100)}%"
								use:motionGrow={{ delay: i * 0.04 }}
							></div>
						</div>
						<div class="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted">
							<span>{angka(inst.formasi)} formasi</span>
							<span>{persen((inst.kuota / data.ringkas.kuota) * 100)} dari kursi</span>
						</div>
					</a>
				{/each}
			</div>
		</div>

		<div class="space-y-3">
			<div class="card-base flex min-w-0 flex-col p-4 sm:p-5" use:motionReveal>
				<div>
					<h3 class="text-base font-bold">Komposisi jenis formasi</h3>
					<p class="mt-0.5 text-[13px] text-muted">Porsi dari jumlah formasi, bukan kursi.</p>
				</div>
			<div class="mt-4 flex flex-col items-center gap-4 sm:flex-row">
				<div class="relative h-44 w-44 shrink-0">
					<svg viewBox="0 0 120 120" class="h-full w-full -rotate-90" role="img" aria-labelledby="judul-donut" use:motionDonut={KELILING_DONUT}>
						<title id="judul-donut">Komposisi jenis formasi CPNS 2026</title>
						<circle cx="60" cy="60" r="45" fill="none" stroke="var(--color-sand)" stroke-width="13" />
						{#each segmenJenis as seg (seg.jenis)}
							<circle
								cx="60"
								cy="60"
								r="45"
								fill="none"
								stroke={WARNA_JENIS[seg.jenis] ?? 'var(--color-muted)'}
								stroke-width="13"
								stroke-dasharray={`${seg.porsi * KELILING_DONUT} ${KELILING_DONUT}`}
								stroke-dashoffset={-seg.mulai * KELILING_DONUT}
								data-donut-segmen
							/>
						{/each}
					</svg>
					<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
						<span class="text-2xl font-extrabold leading-none tabular-nums">
							<span aria-hidden="true" use:motionCount={{ value: totalJenis }}>{angka(totalJenis)}</span>
							<span class="sr-only">{angka(totalJenis)}</span>
						</span>
						<span class="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted">formasi</span>
					</div>
				</div>
				<ul class="w-full space-y-2">
					{#each segmenJenis as seg (seg.jenis)}
						<li class="flex items-center justify-between gap-3 text-[13px]">
							<span class="flex min-w-0 items-center gap-2">
								<span
									class="h-2.5 w-2.5 shrink-0 rounded-full"
								style="background: {WARNA_JENIS[seg.jenis] ?? 'var(--color-muted)'}"
								></span>
								<span class="truncate text-muted">{labelJenis(seg.jenis)}</span>
							</span>
							<span class="shrink-0 font-semibold tabular-nums">
								{angka(seg.formasi)}
								<span class="text-[11px] font-normal text-muted">{persen(seg.porsi * 100)}</span>
							</span>
						</li>
					{/each}
					</ul>
				</div>
			</div>

			<div class="card-base min-w-0 p-4 sm:p-5" use:motionReveal>
				<div class="flex items-center justify-between gap-3">
					<div>
						<h3 class="text-base font-bold">Cakupan data</h3>
						<p class="mt-0.5 text-[13px] text-muted">Kursi resmi yang sudah tayang di API.</p>
					</div>
					<span class="text-2xl font-extrabold text-brand-deep tabular-nums">
						{angka1(data.ringkas.resmi.cakupan)}%
					</span>
				</div>
				<div class="mt-3 h-2.5 overflow-hidden rounded-full bg-paper">
					<div
						class="bar-grow h-full rounded-full bg-brand"
						style="width: {data.ringkas.resmi.cakupan}%"
						use:motionGrow
					></div>
				</div>
				<p class="mt-2 text-sm leading-relaxed text-muted">
					{angka(data.ringkas.kuota)} dari {angka(data.ringkas.resmi.kuota)} kursi resmi.
				</p>
				{#if data.ringkas.resmi.belumTayang.length > 0}
					<p class="mt-2 rounded-lg border border-brand-line/50 bg-brand-soft/55 px-3 py-2 text-sm text-ink">
						<strong>{new Intl.ListFormat('id-ID').format(data.ringkas.resmi.belumTayang)}</strong>
						belum tayang di SSCASN.
					</p>
				{/if}
			</div>
		</div>
	</div>

	<div class="card-base mt-3 p-4 sm:p-5" use:motionReveal>
		<div class="flex flex-wrap items-start justify-between gap-2">
			<div>
				<h3 class="text-base font-bold">Zona peluang</h3>
				<p class="mt-0.5 text-[13px] text-muted">
					Sinyal dari histori dan perubahan kuota—bukan vonis.
				</p>
			</div>
			<a
				href="/tentang-data#zona"
				class="inline-flex min-h-6 items-center text-[13px] font-semibold text-brand-deep hover:underline"
			>
				Cara hitungnya →
			</a>
		</div>
		<div class="mt-3 flex h-4 overflow-hidden rounded-full bg-paper" aria-hidden="true">
			{#each zonaList as z (z.label)}
				<div class="h-full {z.kelas}" style="width: {z.porsi * 100}%" title={`${z.label}: ${angka(z.nilai)} formasi`}></div>
			{/each}
		</div>
		<div class="mt-3 space-y-1.5 sm:hidden">
			{#each zonaList as z (z.label)}
				<div class="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-1.5">
					<span class="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted">
						<span class="h-2 w-2 rounded-full {z.dot}"></span>{z.label}
					</span>
					<span class="text-[13px] font-bold tabular-nums">
						{angka(z.nilai)}
						<span class="text-[11px] font-normal text-muted">({persen(z.porsi * 100)})</span>
					</span>
				</div>
			{/each}
		</div>
		<div class="mt-3 hidden gap-2 sm:grid sm:grid-cols-3">
			{#each zonaList as z (z.label)}
				<div class="rounded-lg border border-line bg-surface px-3 py-2.5">
					<span class="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted">
						<span class="h-2 w-2 rounded-full {z.dot}"></span>{z.label}
					</span>
					<p class="mt-1 text-lg font-extrabold tabular-nums">
						{angka(z.nilai)}
						<span class="text-[12px] font-normal text-muted">({persen(z.porsi * 100)})</span>
					</p>
				</div>
			{/each}
		</div>
	</div>

	<p class="mt-3 text-[12px] leading-relaxed text-muted">
		Sumber: formasi dari SSCASN BKN; histori 2021/2024 dari pengumuman resmi instansi.
		<a href="/tentang-data#sumber" class="font-semibold text-brand-deep hover:underline">
			Lihat detail sumber →
		</a>
	</p>
</section>

<section class="container-page mt-12">
	<div class="flex items-end justify-between gap-4">
		<div>
			<p class="text-sm font-bold uppercase tracking-[0.14em] text-muted">Mulai dari sini</p>
			<h2 class="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Jurusan dengan formasi terbanyak</h2>
		</div>
		<a href="/formasi" class="hidden text-base font-semibold text-brand-deep hover:underline sm:block">
			Lihat semua
		</a>
	</div>
	<div class="mt-4 flex flex-wrap gap-2" use:motionStagger={{ selector: '[data-motion-item]', y: 8, step: 0.035, amount: 0.2 }}>
		{#each data.populer as j (j.s)}
			<a
				href="/formasi?jurusan={j.s}"
				data-motion-item
				class="chip transition hover:border-brand-line hover:bg-brand-soft hover:text-ink"
			>
				{j.n}
				<span class="text-[12px] text-muted">{angka(j.c)}</span>
			</a>
		{/each}
	</div>
</section>

<section class="container-page mt-10">
	<a
		href="/instansi"
		class="card-base lift flex flex-wrap items-center justify-between gap-3 p-5 transition hover:border-brand-line hover:shadow-sm sm:flex-nowrap"
		use:motionReveal
	>
		<div>
			<h2 class="text-base font-bold">Mau lihat per instansi?</h2>
			<p class="mt-1 text-sm text-muted">
				{data.ringkas.instansi} instansi, lengkap dengan kuota, kursi terisi, dan estimasi pendapatan.
			</p>
		</div>
		<span class="shrink-0 text-base font-semibold text-brand-deep">Kenalan →</span>
	</a>
</section>

<section class="container-page mt-10 mb-4">
	<div class="rounded-card border border-brand-line/40 bg-brand-soft/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
		<div>
			<h2 class="text-base font-bold">Angka ini estimasi, bukan ramalan</h2>
			<p class="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
				Rasio persaingan dan skor SKD dihitung dari histori 2021–2024. Anggap aja kompas,
				bukan vonis. Tetap cek pengumuman resmi SSCASN sebelum mendaftar.
			</p>
		</div>
		<a href="/tentang-data" class="btn-secondary mt-4 shrink-0 text-sm sm:mt-0">Baca metodologi</a>
	</div>
</section>

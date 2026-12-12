<script lang="ts">
	import { goto } from '$app/navigation';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { motionCount, motionHero, motionPress, motionReveal, motionStagger } from '#lib/motion';
	import { angka } from '#lib/format';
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
			errorJurusan = 'Pilih jurusan dari daftar, ya.';
			document.getElementById('cari-jurusan')?.focus();
			return;
		}
		errorJurusan = '';
		const params = new URLSearchParams();
		params.set('jurusan', jurusan.value);
		if (wilayah) params.set('wilayah', wilayah.value);
		goto(`/formasi?${params.toString()}`);
	}

	const statistik = $derived([
		{ label: 'Kursi', ikon: 'kursi', nilai: data.ringkas.kuota, ket: 'kursi menunggu diisi', tile: 'bg-sun text-ink' },
		{ label: 'Formasi', ikon: 'formasi', nilai: data.ringkas.formasi, ket: 'tayang di SSCASN', tile: 'bg-brand-soft text-brand-deep' },
		{ label: 'Instansi', ikon: 'instansi', nilai: data.ringkas.instansi, ket: 'pusat & lembaga', tile: 'bg-mint-soft text-mint-ink' },
		{ label: 'Jurusan', ikon: 'jurusan', nilai: data.ringkas.jurusan, ket: 'sudah dipetakan', tile: 'bg-brick-soft text-brick' }
	] as const);
</script>

<Seo
	title={`${data.ringkas.formasi.toLocaleString('id-ID')} formasi CPNS 2026 — Radar CASN`}
	description={`Jelajahi ${angka(data.ringkas.formasi)} formasi CPNS 2026 dari ${angka(data.ringkas.instansi)} instansi. Cek estimasi persaingan, SKD 2024, dan bandingkan formasi.`}
	path="/"
/>

<section class="home-hero relative isolate border-b border-line bg-paper" aria-labelledby="judul-beranda" use:motionHero>
	<div class="pointer-events-none absolute inset-0 overflow-clip" aria-hidden="true">
		<div class="home-wash absolute inset-y-0 right-0 w-4/5 bg-cream lg:w-3/5"></div>
		<svg viewBox="0 0 600 520" class="absolute -top-10 -right-40 w-[30rem] sm:-right-24 sm:w-[38rem] lg:-top-6 lg:right-[2%] lg:w-[46rem]" fill="none">
			<g data-hero-shape><circle cx="430" cy="150" r="118" fill="var(--color-sun)" /></g>
			<g data-hero-shape>
				<circle cx="430" cy="150" r="170" stroke="var(--color-brand-line)" stroke-width="2" stroke-dasharray="4 10" stroke-linecap="round" />
			</g>
			<g data-hero-shape class="max-sm:hidden"><path d="M118 360c34-62 112-70 150-22-46 50-112 66-150 22Z" fill="var(--color-mint)" opacity=".85" /></g>
			<g data-hero-shape class="max-sm:hidden"><circle cx="560" cy="380" r="22" fill="var(--color-coral)" /></g>
			<g data-hero-shape><rect x="250" y="40" width="34" height="34" rx="9" transform="rotate(18 267 57)" fill="var(--color-brand)" /></g>
		</svg>
	</div>
	<div class="container-page relative grid items-center gap-6 pt-8 pb-10 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:py-18">
		<div class="min-w-0">
			<h1 id="judul-beranda" class="font-heading text-hero leading-[1.06] font-black tracking-[-0.045em]">
				<span class="block overflow-clip pb-[0.06em]"><span class="block" data-hero-line>Temukan formasi</span></span>
				<span class="block overflow-clip pb-[0.06em]"><span class="block" data-hero-line><span class="stabilo" data-hero-stabilo>CPNS 2026</span></span></span>
				<span class="block overflow-clip pb-[0.06em]"><span class="block text-brand-strong" data-hero-line>yang pas buatmu</span></span>
			</h1>
			<p class="mt-4 max-w-[40ch] text-base leading-relaxed text-muted sm:mt-6 sm:text-lg" data-hero-fade>
				Mulai dari jurusanmu, lalu cek kuota, <a href="/tentang-data" class="font-semibold text-ink underline decoration-sun decoration-2 underline-offset-4 hover:text-brand-deep">estimasi persaingan</a>, dan skor SKD acuan.
			</p>
			<div class="mt-3 flex flex-wrap gap-x-4 gap-y-0.5 text-sm sm:mt-6 sm:gap-x-6" data-hero-fade>
				<a href="/formasi" class="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold whitespace-nowrap text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">
					<Icon nama="formasi" class="size-4 shrink-0" />
					Jelajahi semua formasi
				</a>
				<a href="/instansi" class="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold whitespace-nowrap text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">
					<Icon nama="instansi" class="size-4 shrink-0" />
					Cek persaingan instansi
				</a>
			</div>
		</div>

		<div class="relative min-w-0" data-hero-card>
			<form onsubmit={cari} class="home-search-panel relative min-w-0 rounded-card border border-line bg-surface p-4 sm:p-7" aria-labelledby="judul-pencarian">
				<div class="flex items-center gap-3 pb-3 sm:pb-4">
					<span class="grid size-11 shrink-0 place-items-center rounded-control bg-sun text-ink">
						<Icon nama="radar" class="size-6" />
					</span>
					<div class="min-w-0">
						<h2 id="judul-pencarian" class="text-lg font-extrabold sm:text-xl">Cari lewat jurusan</h2>
						<p class="text-sm text-muted">Dua langkah, langsung kelihatan peluangmu.</p>
					</div>
				</div>
				<div class="grid gap-3">
					<div class="min-w-0">
						<label for="cari-jurusan" class="field-label">Jurusan kamu</label>
						<Autocomplete
							id="cari-jurusan"
							tipe="jurusan"
							placeholder="Contoh: Akuntansi"
							onedit={() => (jurusan = null)}
							onselect={(opsi) => {
								jurusan = opsi;
								errorJurusan = '';
							}}
						/>
						{#if errorJurusan}
							<p class="mt-2 text-sm font-semibold text-brick" role="alert">{errorJurusan}</p>
						{/if}
					</div>
					<div class="min-w-0">
						<label for="cari-wilayah" class="field-label">
							Lokasi kamu <span class="font-normal text-muted">(opsional)</span>
						</label>
						<Autocomplete
							id="cari-wilayah"
							tipe="wilayah"
							placeholder="Contoh: Surabaya"
							onedit={() => (wilayah = null)}
							onselect={(opsi) => (wilayah = opsi)}
						/>
					</div>
					<button type="submit" class="btn-primary mt-1 min-h-12 w-full px-7 sm:w-auto sm:justify-self-start" use:motionPress>
						<Icon nama="cari" class="size-4 shrink-0" />
						Cari formasi
					</button>
				</div>
			</form>
		</div>
	</div>
</section>

<section class="container-page py-8 sm:py-12" aria-labelledby="judul-angka">
	<div class="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
		<h2 id="judul-angka" class="text-section font-extrabold tracking-tight">CPNS 2026 dalam angka</h2>
	</div>
	<dl class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" use:motionStagger>
		{#each statistik as item (item.label)}
			<div class="card-base min-w-0 px-4 py-4 sm:px-5 sm:py-5 {item.label === 'Kursi' ? 'border-sun-line bg-field' : ''}" data-motion-item>
				<dt class="flex items-center gap-2.5 text-sm font-semibold">
					<span class="grid size-9 shrink-0 place-items-center rounded-control {item.tile}">
						<Icon nama={item.ikon} class="size-5" />
					</span>
					{item.label}
				</dt>
				<dd class="mt-3 font-heading text-3xl leading-none font-black tracking-tight tabular-nums sm:text-4xl" use:motionCount={{ nilai: item.nilai }}>
					{angka(item.nilai)}
				</dd>
				<dd class="mt-2 text-sm text-muted">{item.ket}</dd>
			</div>
		{/each}
	</dl>
	<p class="mt-4 text-sm leading-relaxed text-muted">
		Data resmi SSCASN BKN{#if data.ringkas.resmi.belumTayang.length > 0} ({new Intl.ListFormat('id-ID').format(data.ringkas.resmi.belumTayang)} belum tayang){/if}. Estimasi mengikuti <a href="/tentang-data" class="font-semibold text-brand-deep hover:underline">metodologi terbuka</a>.
	</p>
</section>

<section class="border-y border-line bg-surface-2" aria-labelledby="judul-jurusan">
	<div class="container-page py-8 sm:py-12">
		<div class="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
			<h2 id="judul-jurusan" class="text-section font-extrabold tracking-tight">Jurusan dengan formasi terbanyak</h2>
			<a href="/formasi" class="inline-flex min-h-11 items-center text-sm font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">Lihat semua</a>
		</div>
		<ul class="mt-4 grid sm:grid-cols-2 sm:gap-x-8" use:motionStagger>
			{#each data.populer as j (j.s)}
				<li class="border-b border-line" data-motion-item>
					<a href="/formasi?jurusan={j.s}" class="flex min-h-11 items-center justify-between gap-x-4 py-2 text-sm font-semibold hover:text-brand-deep hover:underline">
						<span>{j.n}</span>
						<span class="shrink-0 rounded-full bg-surface px-2.5 py-0.5 text-brand-deep tabular-nums">{angka(j.c)}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="container-page mt-5 sm:mt-7">
	<div class="rounded-card border border-brand-line bg-surface-2 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6" use:motionReveal>
		<div>
			<h2 class="text-lg font-extrabold">Proyeksi, bukan ramalan</h2>
			<p class="mt-1 max-w-prose text-sm leading-relaxed text-muted">
				Proyeksi rasio memadukan histori 2021 sampai 2024 dengan rekap pelamar BKN yang terus
				diperbarui. Skor SKD acuan berasal dari peserta lulus akhir 2024. Anggap aja kompas, bukan vonis. Tetap cek pengumuman resmi SSCASN sebelum mendaftar.
			</p>
		</div>
		<a href="/tentang-data" class="btn-secondary mt-4 shrink-0 text-sm sm:mt-0">Baca metodologi</a>
	</div>
</section>

<style>
	.home-wash {
		clip-path: polygon(23% 0, 100% 0, 100% 100%, 0 100%);
	}

	.home-search-panel {
		box-shadow: var(--shadow-lift);
	}
</style>

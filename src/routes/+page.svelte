<script lang="ts">
	import { goto } from '$app/navigation';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import { angka, angka1, persen } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface Pilihan {
		value: string;
		label: string;
	}

	let jurusan = $state<Pilihan | null>(null);
	let wilayah = $state<Pilihan | null>(null);

	function cari(event: SubmitEvent) {
		event.preventDefault();
		const params = new URLSearchParams();
		if (jurusan) params.set('jurusan', jurusan.value);
		if (wilayah) params.set('wilayah', wilayah.value);
		goto(`/formasi${params.size ? `?${params}` : ''}`);
	}

	const langkah = [
		{
			judul: 'Pilih jurusan',
			isi: 'Ketik jurusanmu—3.094 jurusan sudah dipetakan ke formasi yang menerimanya. Nggak ketemu? Coba kata kunci yang lebih umum.'
		},
		{
			judul: 'Tambahin lokasi',
			isi: 'Pilih kota/kabupaten buat lihat perkiraan jarak ke lokasi penempatan. Boleh dilewati kalau belum fix.'
		},
		{
			judul: 'Adu 2–4 formasi',
			isi: 'Urutkan berdasarkan peluang, jarak, kuota, atau SKD. Simpan formasi favoritmu buat dibandingkan.'
		}
	];
</script>

<svelte:head>
	<title>{data.ringkas.formasi.toLocaleString('id-ID')} formasi CPNS 2026 — Radar Formasi</title>
</svelte:head>

<section class="relative overflow-hidden border-b border-line bg-gradient-to-b from-surface-2 via-surface to-paper">
	<div class="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-brand-line/30"></div>
	<div class="pointer-events-none absolute -right-10 top-10 h-64 w-64 rounded-full border border-brand-line/25"></div>
	<div class="pointer-events-none absolute right-24 top-32 h-24 w-24 rounded-full border border-brand/30"></div>

	<div class="container-page relative py-12 sm:py-16 lg:py-20">
		<p class="text-xs font-bold uppercase tracking-[0.16em] text-brand-deep">
			CPNS 2026 · Data SSCASN BKN
		</p>
		<h1 class="mt-3 max-w-3xl text-[32px] font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
			Cari formasi CPNS yang <span class="text-brand-deep">pas</span> buat jurusan dan lokasimu.
		</h1>
		<p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
			Kami bantu bandingin kuota, estimasi persaingan, skor SKD acuan, dan jarak—biar kamu nggak cuma ikut-ikutan. Datanya dari {angka(data.ringkas.formasi)} formasi live dan {angka(data.ringkas.kuota)} kursi.
		</p>

		<form onsubmit={cari} class="card-base mt-7 p-3 shadow-sm sm:p-4">
			<div class="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
				<div>
					<label for="cari-jurusan" class="field-label">Jurusan kamu</label>
					<Autocomplete
						id="cari-jurusan"
						tipe="jurusan"
						placeholder="Contoh: Akuntansi"
						onselect={(opsi) => (jurusan = opsi)}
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
					<button type="submit" class="btn-primary h-[46px] w-full md:w-auto md:px-6">
						Cari formasi
						<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
							<path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
				</div>
			</div>
			<p class="mt-3 px-1 text-[11px] text-muted">
				Isi jurusan aja dulu juga boleh. Tambahin lokasi kalau mau lihat jarak. Nggak perlu bikin akun, kok.
			</p>
		</form>

		<div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-muted">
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

<section class="container-page -mt-5">
	<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
		{#each [{ label: 'Formasi live', nilai: data.ringkas.formasi }, { label: 'Kursi tersedia', nilai: data.ringkas.kuota }, { label: 'Instansi', nilai: data.ringkas.instansi }, { label: 'Jurusan unik', nilai: data.ringkas.jurusan }] as stat (stat.label)}
			<div class="card-base px-4 py-3.5">
				<p class="text-[10px] font-semibold uppercase tracking-wide text-muted">{stat.label}</p>
				<p class="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">{angka(stat.nilai)}</p>
			</div>
		{/each}
	</div>
</section>

<section class="container-page mt-4 grid gap-3 sm:grid-cols-3">
	<div class="card-base flex items-center gap-3 px-4 py-3">
		<span class="rounded-lg bg-brand-soft px-2 py-1 text-xs font-bold text-brand-deep">
			{angka(data.zona.tinggi)}
		</span>
		<p class="text-xs text-muted"><strong class="text-ink">Peluang tinggi</strong> dari sinyal histori</p>
	</div>
	<div class="card-base flex items-center gap-3 px-4 py-3">
		<span class="rounded-lg bg-ochre-soft px-2 py-1 text-xs font-bold text-ochre">
			{angka(data.zona.sedang)}
		</span>
		<p class="text-xs text-muted"><strong class="text-ink">Persaingan sedang</strong> atau formasi baru</p>
	</div>
	<div class="card-base flex items-center gap-3 px-4 py-3">
		<span class="rounded-lg bg-brick-soft px-2 py-1 text-xs font-bold text-brick">
			{angka(data.zona.ketat)}
		</span>
		<p class="text-xs text-muted"><strong class="text-ink">Perlu waspada</strong> kuota/lokasi</p>
	</div>
</section>

<section class="container-page mt-12">
	<div class="flex items-end justify-between gap-4">
		<div>
			<p class="text-xs font-bold uppercase tracking-[0.14em] text-muted">Mulai dari sini</p>
			<h2 class="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Jurusan dengan formasi terbanyak</h2>
		</div>
		<a href="/formasi" class="hidden text-sm font-semibold text-brand-deep hover:underline sm:block">
			Lihat semua
		</a>
	</div>
	<div class="mt-4 flex flex-wrap gap-2">
		{#each data.populer as j (j.s)}
			<a
				href="/formasi?jurusan={j.s}"
				class="chip transition hover:border-brand-line hover:bg-brand-soft hover:text-ink"
			>
				{j.n}
				<span class="text-[10px] text-muted">{angka(j.c)}</span>
			</a>
		{/each}
	</div>
</section>

<section class="container-page mt-12">
	<div class="flex items-end justify-between gap-4">
		<div>
			<p class="text-xs font-bold uppercase tracking-[0.14em] text-muted">Instansi</p>
			<h2 class="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Instansi dengan kuota terbesar</h2>
		</div>
		<a href="/instansi" class="text-sm font-semibold text-brand-deep hover:underline">Semua instansi</a>
	</div>

	<div class="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.instansi as inst (inst.slug)}
			<a
				href="/formasi?instansi={inst.slug}"
				class="card-base group flex flex-col gap-3 p-4 transition hover:border-brand-line hover:shadow-sm"
			>
				<div class="flex items-start justify-between gap-2">
					<p class="text-sm font-bold leading-snug text-ink group-hover:text-brand-deep">
						{inst.nama}
					</p>
					<ZoneBadge zona={inst.zona} ringkas />
				</div>
				<div class="grid grid-cols-3 gap-2 text-center">
					<div>
						<p class="text-[10px] uppercase tracking-wide text-muted">Kursi</p>
						<p class="text-sm font-bold">{angka(inst.kuota)}</p>
					</div>
					<div>
						<p class="text-[10px] uppercase tracking-wide text-muted">Formasi</p>
						<p class="text-sm font-bold">{angka(inst.formasi)}</p>
					</div>
					<div>
						<p class="text-[10px] uppercase tracking-wide text-muted">Terisi 2024</p>
						<p class="text-sm font-bold">{persen(inst.fill24)}</p>
					</div>
				</div>
				<p class="text-[11px] text-muted">
					Rasio 2024{' '}<strong class="text-ink">1 : {angka1(inst.rasio24)}</strong> · estimasi 2026{' '}
					<strong class="text-ink">1 : {angka1(inst.estRasio)}</strong>
				</p>
			</a>
		{/each}
	</div>
</section>

<section class="container-page mt-12">
	<div class="card-base overflow-hidden">
		<div class="grid gap-0 sm:grid-cols-3">
			{#each langkah as item, i (item.judul)}
				<div class="border-b border-line p-5 last:border-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
					<span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-sm font-extrabold text-ink">
						{i + 1}
					</span>
					<h3 class="mt-3 text-sm font-bold">{item.judul}</h3>
					<p class="mt-1 text-xs leading-relaxed text-muted">{item.isi}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="container-page mt-10 mb-4">
	<div class="rounded-card border border-brand-line/40 bg-brand-soft/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
		<div>
			<h2 class="text-sm font-bold">Angka ini estimasi, bukan ramalan</h2>
			<p class="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
				Rasio persaingan dan skor SKD dihitung dari histori 2021–2024. Anggap aja kompas,
				bukan vonis. Tetap cek pengumuman resmi SSCASN sebelum mendaftar.
			</p>
		</div>
		<a href="/tentang-data" class="btn-secondary mt-4 shrink-0 text-xs sm:mt-0">Baca metodologi</a>
	</div>
</section>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import PersainganInstansi from '#lib/components/PersainganInstansi.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import MultiSelect from '#lib/components/MultiSelect.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { motionStagger } from '#lib/motion';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		HARI_REKAP_BASI,
		angka,
		angka1,
		rasio,
		rupiahSingkat,
		singkatInstansi,
		waktuWib
	} from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const profilTunggal = $derived(data.profiles.length === 1 ? data.profiles[0] : null);
	let judulSeo = $derived(
		profilTunggal
			? `Persaingan ${profilTunggal.instansi.nama} | Radar CASN`
			: data.profiles.length > 1
				? `Persaingan ${data.profiles.length} instansi CPNS 2026 | Radar CASN`
				: 'Persaingan instansi CPNS 2026 | Radar CASN'
	);
	let deskripsiSeo = $derived(
		profilTunggal
			? `Cek persaingan CPNS 2026 di ${profilTunggal.instansi.nama}: ${angka(profilTunggal.instansi.kuota)} kursi, rekap pelamar BKN terbaru, estimasi rasio, serta riwayat SKD 2024 dan 2021.`
			: data.profiles.length > 1
				? `Bandingkan persaingan CPNS 2026 di ${data.profiles.length} instansi pilihanmu: kursi, pelamar BKN terbaru, estimasi rasio, dan riwayat SKD 2024 serta 2021.`
				: `Cek persaingan ${data.instansi.length} instansi CPNS 2026: kursi, pelamar BKN terbaru, estimasi rasio, dan riwayat skor SKD 2024 serta 2021.`
	);
	let kanonik = $derived(
		profilTunggal ? `/instansi?instansi=${profilTunggal.instansi.slug}` : '/instansi'
	);

	// Kolom formasi mengikuti model /formasi: debounce 350 ms, tanpa tombol submit.
	// svelte-ignore state_referenced_locally
	let cariTeks = $state(data.cari);
	// svelte-ignore state_referenced_locally
	let kunciCari = $state(data.cari);
	let cariTimer: ReturnType<typeof setTimeout> | undefined;
	let adaPilihan = $derived(data.profiles.length > 0);

	$effect(() => {
		const dariUrl = data.cari;
		if (dariUrl !== kunciCari && !cariTimer) {
			kunciCari = dariUrl;
			cariTeks = dariUrl;
		}
	});

	onMount(() => () => {
		if (cariTimer) clearTimeout(cariTimer);
	});

	function terapkan(params: URLSearchParams) {
		const qs = params.toString();
		goto(`/instansi${qs ? `?${qs}` : ''}`, { reset: false });
	}

	function aturInstansi(values: string[]) {
		if (cariTimer) {
			clearTimeout(cariTimer);
			cariTimer = undefined;
		}
		if (values.length === 0) {
			goto('/instansi', { reset: false });
			return;
		}
		const params = new URLSearchParams();
		for (const slug of values) params.append('instansi', slug);
		const cari = cariTeks.trim();
		if (cari) params.set('cari', cari);
		terapkan(params);
	}

	function terapkanCari() {
		if (!data.slugs.length) return;
		const params = new URLSearchParams();
		for (const slug of data.slugs) params.append('instansi', slug);
		const nilai = cariTeks.trim();
		if (nilai) params.set('cari', nilai);
		terapkan(params);
	}

	function ubahCari(event: Event) {
		cariTeks = (event.currentTarget as HTMLInputElement).value;
		if (!adaPilihan) return;
		if (cariTimer) clearTimeout(cariTimer);
		cariTimer = setTimeout(() => {
			cariTimer = undefined;
			terapkanCari();
		}, 350);
	}

	function kirimCari() {
		if (cariTimer) clearTimeout(cariTimer);
		cariTimer = undefined;
		terapkanCari();
	}

	function hapusCari() {
		cariTeks = '';
		if (cariTimer) {
			clearTimeout(cariTimer);
			cariTimer = undefined;
		}
		if (!data.slugs.length) {
			goto('/instansi', { reset: false });
			return;
		}
		terapkanCari();
	}
</script>

<Seo title={judulSeo} description={deskripsiSeo} path={kanonik} />

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-8">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			{#if profilTunggal}
				<a href="/instansi" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Instansi</a>
				<span class="px-1.5" aria-hidden="true">/</span>
				<span class="text-ink" aria-current="page">{singkatInstansi(profilTunggal.instansi.nama, 36)}</span>
			{:else if data.profiles.length > 1}
				<a href="/instansi" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Instansi</a>
				<span class="px-1.5" aria-hidden="true">/</span>
				<span class="text-ink" aria-current="page">{data.profiles.length} instansi</span>
			{:else}
				<span class="text-ink" aria-current="page">Instansi</span>
			{/if}
		</nav>

		<div class="mt-5 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.72fr)]">
			<div class="min-w-0">
				<h1 class="page-title font-heading font-black sm:text-5xl">
					Bagaimana persaingan di <span class="stabilo">instansimu</span>?
				</h1>
				<p class="page-intro mt-3 max-w-[56ch]">
					Pilih satu sampai tiga instansi dan opsional ketik formasinya untuk melihat pelamar 2026,
					estimasi pesaing, serta riwayat SKD 2024 dan 2021.
				</p>
			</div>
			<dl class="hidden grid-cols-3 divide-x divide-line rounded-control border border-line bg-cream sm:grid">
				<div class="px-2 py-3 sm:px-4 sm:py-4">
					<dt class="text-sm text-muted">Instansi</dt>
					<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(data.instansi.length)}</dd>
				</div>
				<div class="px-2 py-3 sm:px-4 sm:py-4">
					<dt class="text-sm text-muted">Formasi</dt>
					<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(data.totalFormasi)}</dd>
				</div>
				<div class="px-2 py-3 sm:px-4 sm:py-4">
					<dt class="text-sm text-muted">Kursi</dt>
					<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(data.totalKuota)}</dd>
				</div>
			</dl>
		</div>
	</div>
</header>

<div class="container-page pt-6 sm:pt-8">
	<section
		class="rounded-card border border-line bg-cream p-3 sm:p-5"
		aria-label="Filter instansi dan formasi"
	>
		<div class="grid gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:items-start">
			<div class="min-w-0">
				<span class="field-label flex min-h-8 flex-wrap items-center gap-x-1">
					Instansi <span class="font-normal text-muted">(maks. 3)</span>
				</span>
				<MultiSelect
					options={data.instansi.map((inst) => ({
						value: inst.slug,
						label: inst.nama,
						detail: `${angka(inst.formasi)} formasi · ${angka(inst.kuota)} kursi`
					}))}
					values={data.slugs}
					max={3}
					placeholder="Semua instansi"
					searchLabel="Cari instansi…"
					onchange={aturInstansi}
				/>
			</div>

			<div class="min-w-0">
				<label for="cari-formasi-instansi" class="field-label flex min-h-8 items-center">
					Formasi <span class="font-normal text-muted">(opsional)</span>
				</label>
				<form
					onsubmit={(event) => {
						event.preventDefault();
						kirimCari();
					}}
					class="flex min-h-11 min-w-0 items-center gap-2 rounded-control border border-field-line bg-surface px-3 focus-within:border-brand-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-deep"
					role="search"
				>
					<Icon nama="cari" class="size-4 shrink-0 text-muted" />
					<input
						id="cari-formasi-instansi"
						type="search"
						value={cariTeks}
						oninput={ubahCari}
						placeholder={adaPilihan ? 'Ketik jabatan atau lokasi…' : 'Pilih instansi dulu'}
						autocomplete="off"
						spellcheck="false"
						enterkeyhint="search"
						disabled={!adaPilihan}
						class="min-w-0 flex-1 self-stretch bg-transparent py-2 text-base text-ink placeholder:text-muted focus:outline-none disabled:cursor-not-allowed"
					/>
					{#if cariTeks}
						<button
							type="button"
							onclick={hapusCari}
							class="-my-1 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
							aria-label="Hapus pencarian formasi"
						>
							<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
								<path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
							</svg>
						</button>
					{/if}
				</form>
				{#if !adaPilihan}
					<p class="mt-1 text-[12px] text-muted">Pilih instansi dulu buat mencari formasi.</p>
				{/if}
			</div>
		</div>
	</section>

	{#if data.profiles.length > 0}
		{#each data.profiles as profil (profil.instansi.slug)}
			<PersainganInstansi {data} {profil} />
		{/each}
	{:else}
		{#if data.referensi.instansi_belum_tayang && data.referensi.instansi_belum_tayang.length > 0}
			<div class="my-6 grid gap-2 rounded-card bg-field p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-baseline sm:gap-5 sm:px-5">
				<p class="flex items-center gap-2 text-sm font-bold text-ink">
					<Icon nama="data" class="size-5 shrink-0 text-brand-deep" />
					Cakupan belum 100%
				</p>
				<p class="max-w-[65ch] text-sm leading-relaxed text-muted">
					Total resmi {data.referensi.instansi_total} instansi dan
					{angka(data.referensi.kuota_total)} kursi. API SSCASN baru memuat
					{data.instansi.length} instansi ({angka1(data.referensi.cakupan_kuota_persen)}% kursi).
					{data.referensi.instansi_belum_tayang.join(' dan ')} belum tayang.
				</p>
			</div>
		{/if}

		<div class="mt-6 divide-y divide-line border-y border-line" use:motionStagger={{ amount: 0.02 }}>
			{#each data.instansi as inst (inst.slug)}
				<article
					data-motion-item
					class="grid grid-cols-2 gap-x-4 gap-y-4 py-5 sm:gap-x-6 sm:py-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(9.5rem,0.76fr)] lg:gap-x-7"
				>
					<div class="col-span-full min-w-0 lg:col-span-1">
						<a
							href="/instansi?instansi={inst.slug}"
							class="-my-2.5 inline-block rounded-xs py-2.5 underline-offset-4 hover:text-brand-deep hover:underline"
						>
							<h2 class="text-lg leading-snug font-bold sm:text-xl">{inst.nama}</h2>
						</a>
						<div class="mt-2 flex flex-wrap items-center gap-2">
							<ZoneBadge zona={inst.zona} ringkas />
						</div>
					</div>

					<dl class="min-w-0 space-y-2 text-sm tabular-nums">
						<div class="flex items-baseline justify-between gap-2">
							<dt class="text-muted">Kursi 2026</dt>
							<dd class="font-bold whitespace-nowrap">{angka(inst.kuota)}</dd>
						</div>
						<div class="flex items-baseline justify-between gap-2">
							<dt class="text-muted">Formasi</dt>
							<dd class="font-semibold whitespace-nowrap">{angka(inst.formasi)}</dd>
						</div>
						<div class="flex items-baseline justify-between gap-2">
							<dt class="text-muted">Pelamar saat ini</dt>
							<dd class="font-bold whitespace-nowrap">
								{#if inst.pelamarKini != null}{angka(inst.pelamarKini)} <span class="font-medium text-muted">({rasio(inst.rasioKini)})</span>{:else}Belum ada{/if}
							</dd>
						</div>
						<div class="flex items-baseline justify-between gap-2">
							<dt class="text-muted">Estimasi rasio</dt>
							<dd class="font-semibold whitespace-nowrap">{rasio(inst.estRasio)}</dd>
						</div>
					</dl>

					<div class="col-span-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-2 lg:col-span-1 lg:flex-col lg:items-end lg:justify-start lg:gap-2 lg:border-t-0 lg:pt-0 lg:text-right">
						<dl class="min-w-0 text-sm tabular-nums">
							<dt class="text-muted">Gaji</dt>
							<dd class="mt-0.5 font-semibold">{rupiahSingkat(inst.gajiMin)} hingga {rupiahSingkat(inst.gajiMax)}</dd>
						</dl>
						<div class="flex flex-wrap items-center gap-3">
							<a
								href="/instansi?instansi={inst.slug}"
								class="inline-flex min-h-11 items-center rounded-xs text-sm font-semibold whitespace-nowrap text-brand-deep hover:underline active:text-ink"
							>
								Cek persaingan
							</a>
							<a
								href="/formasi?instansi={inst.slug}"
								class="inline-flex min-h-11 items-center rounded-xs text-sm font-semibold whitespace-nowrap text-muted hover:text-ink hover:underline"
							>
								Lihat formasi
							</a>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<p class="mt-5 max-w-[65ch] text-sm leading-relaxed text-muted">
			{#if data.bayes}Pelamar saat ini dari rekap BKN per {waktuWib(data.bayes.rilisTerakhir)}.{/if}
			{#if data.rekapHari != null && data.rekapHari > HARI_REKAP_BASI}
				<span class="text-ochre">Rekap sudah {data.rekapHari} hari lalu; pelamar sebenarnya kemungkinan lebih banyak.</span>
			{/if}
			Estimasi rasio dihitung model Radar CASN, bukan angka resmi BKN.
			<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline underline-offset-2">Cara hitung</a>
		</p>
	{/if}
</div>

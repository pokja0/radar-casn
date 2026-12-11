<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { motionStagger } from '#lib/motion';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import { HARI_REKAP_BASI, angka, angka1, estimasi, persen, rasio, rentangEstimasi, rupiahSingkat, waktuWib } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title="Info instansi CPNS 2026 — Radar CASN"
	description={`Kuota, formasi, rasio, dan kursi terisi ${data.instansi.length} instansi CPNS 2026, plus estimasi pendaftar.`}
	path="/instansi"
/>

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-8">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Instansi</span>
		</nav>

		<div class="mt-5 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.72fr)]">
			<div class="min-w-0">
				<h1 class="page-title font-heading font-black sm:text-5xl">Kenalan sama instansinya</h1>
				<p class="page-intro mt-3 max-w-[55ch]">
					Bandingin kuota 2026 sama histori 2021/2024 biar kelihatan polanya.
					{#if data.bayes}
						Sekarang juga ada jumlah pelamar nyata dari BKN per {waktuWib(data.bayes.rilisTerakhir)}.
					{/if}
				</p>
			</div>
			<dl class="grid grid-cols-3 divide-x divide-line rounded-control border border-line bg-cream">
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
	{#if data.referensi.instansi_belum_tayang && data.referensi.instansi_belum_tayang.length > 0}
		<div class="mb-6 grid gap-2 rounded-card bg-field p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-baseline sm:gap-5 sm:px-5">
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

	<div class="divide-y divide-line border-y border-line" use:motionStagger={{ amount: 0.02 }}>
		{#each data.instansi as inst (inst.slug)}
			<article data-motion-item class="grid grid-cols-2 gap-x-4 gap-y-4 py-5 sm:gap-x-6 sm:py-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.92fr)_minmax(9.5rem,0.76fr)] lg:gap-x-7">
				<div class="col-span-full min-w-0 lg:col-span-1">
					<a href="/formasi?instansi={inst.slug}" class="inline-block rounded-xs underline-offset-4 hover:text-brand-deep hover:underline">
						<h2 class="text-lg leading-snug font-bold sm:text-xl">{inst.nama}</h2>
					</a>
					<div class="mt-2 flex flex-wrap items-center gap-2">
						<ZoneBadge zona={inst.zona} ringkas />
						<span class="text-[13px] font-medium text-muted">{inst.tren.teks}</span>
					</div>
					{#if inst.historiWarisan}
						<p class="mt-1.5 text-[12px] leading-relaxed text-ochre">Histori 2024 adalah data {inst.historiWarisan} sebelum dipecah.</p>
					{/if}
					{#if inst.rekapTipis && inst.pelamarKini != null}
						<p class="mt-1.5 text-[12px] leading-relaxed text-ochre">
							Data rekap tipis: baru muncul di {inst.nRilis} rilis BKN{#if inst.bukaTelat} (formasi tayang belakangan){/if}, proyeksi masih banyak bersandar pada model histori.
						</p>
					{/if}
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
							{#if inst.pelamarKini != null}{angka(inst.pelamarKini)} <span class="font-medium text-muted">({rasio(inst.rasioKini)})</span>{:else}—{/if}
						</dd>
					</div>
					<div class="flex items-baseline justify-between gap-2">
						<dt class="text-muted">Proyeksi saat tutup</dt>
						<dd class="font-semibold whitespace-nowrap" title="Kemungkinan besar (80%) {rentangEstimasi(inst.estLow, inst.estHigh)}">{estimasi(inst.estBase)}</dd>
					</div>
					<div class="flex items-baseline justify-between gap-2">
						<dt class="text-muted">Proyeksi rasio</dt>
						<dd class="font-semibold whitespace-nowrap">{rasio(inst.estRasio)}</dd>
					</div>
				</dl>

				<dl class="min-w-0 space-y-2 border-l border-line pl-4 text-sm tabular-nums sm:pl-5 lg:pl-6">
					<div class="flex items-baseline justify-between gap-2">
						<dt class="text-muted">Kuota 2024</dt>
						<dd class="font-semibold whitespace-nowrap">{angka(inst.kuota24)}</dd>
					</div>
					<div class="flex items-baseline justify-between gap-2">
						<dt class="text-muted">Kursi terisi 2024</dt>
						<dd class="font-semibold whitespace-nowrap">{persen(inst.fill24)}</dd>
					</div>
					<div class="flex items-baseline justify-between gap-2">
						<dt class="text-muted" title="Peserta SKD per kursi">Rasio 2024</dt>
						<dd class="font-semibold whitespace-nowrap">{rasio(inst.rasio24)}</dd>
					</div>
				</dl>

				<div class="col-span-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-2 lg:col-span-1 lg:flex-col lg:items-end lg:justify-start lg:gap-2 lg:border-t-0 lg:pt-0 lg:text-right">
					<dl class="min-w-0 text-sm tabular-nums">
						<dt class="text-muted">Gaji</dt>
						<dd class="mt-0.5 font-semibold">{rupiahSingkat(inst.gajiMin)} hingga {rupiahSingkat(inst.gajiMax)}</dd>
					</dl>
					<a href="/formasi?instansi={inst.slug}" class="inline-flex min-h-9 items-center rounded-xs text-sm font-semibold whitespace-nowrap text-brand-deep hover:underline active:text-ink">
						Lihat formasi
					</a>
				</div>
			</article>
		{/each}
	</div>

	<p class="mt-5 max-w-[65ch] text-sm leading-relaxed text-muted">
		Formasi per {data.generatedAt}.
		{#if data.bayes}
			Pelamar saat ini dari rekap BKN {waktuWib(data.bayes.rilisTerakhir)} (orang yang sudah memilih formasi, termasuk yang belum submit).
			{#if data.rekapHari != null && data.rekapHari > HARI_REKAP_BASI}
				<strong class="text-ochre">Rekap itu sudah {data.rekapHari} hari lalu, jadi pelamar sebenarnya kemungkinan sudah lebih banyak.</strong>
			{/if}
		{/if}
		<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline underline-offset-2">Proyeksi</a>
		menggabungkan histori dan data pelamar nyata, bukan angka resmi BKN. Angka dibulatkan supaya ramah baca.
		Rasio 2024 dihitung dari peserta SKD, jadi lebih kecil dari rasio pelamar.
	</p>
</div>

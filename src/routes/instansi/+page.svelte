<script lang="ts">
	import PersainganInstansi from '#lib/components/PersainganInstansi.svelte';
	import Icon from '#lib/components/Icon.svelte';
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

	let deskripsiSeo = $derived(
		data.aktif
			? `Cek persaingan CPNS 2026 di ${data.aktif.nama}: ${angka(data.aktif.kuota)} kursi, rekap pelamar BKN terbaru, estimasi rasio, serta riwayat SKD 2024 dan 2021.`
			: `Cek persaingan ${data.instansi.length} instansi CPNS 2026: kursi, pelamar BKN terbaru, estimasi rasio, dan riwayat skor SKD 2024 serta 2021.`
	);
</script>

<Seo
	title={data.aktif
		? `Persaingan ${data.aktif.nama} | Radar CASN`
		: 'Persaingan instansi CPNS 2026 | Radar CASN'}
	description={deskripsiSeo}
	path={data.aktif ? '/instansi?instansi=' + data.aktif.slug : '/instansi'}
/>

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-8">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			{#if data.aktif}
				<a href="/instansi" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Instansi</a>
				<span class="px-1.5" aria-hidden="true">/</span>
				<span class="text-ink" aria-current="page">{singkatInstansi(data.aktif.nama, 36)}</span>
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
					Pilih instansi dan opsional ketik formasinya untuk melihat pelamar 2026, estimasi pesaing,
					serta riwayat SKD 2024 dan 2021.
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
	<PersainganInstansi {data} />

	{#if !data.aktif}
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

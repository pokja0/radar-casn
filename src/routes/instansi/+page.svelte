<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import { angka, angka1, estimasi, persen, rasio, rupiahSingkat } from '#lib/format';
	import { motionStagger } from '#lib/motion';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title="Info instansi CPNS 2026 — Radar CASN"
	description={`Kuota, formasi, rasio, dan kursi terisi ${data.instansi.length} instansi CPNS 2026, plus estimasi pendaftar.`}
	path="/instansi"
/>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Instansi</span>
	</nav>

	<h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Kenalan sama instansinya</h1>
	<p class="mt-1 max-w-2xl text-base leading-relaxed text-muted">
		{angka(data.instansi.length)} instansi sudah tayang dengan {angka(data.totalFormasi)} formasi
		dan {angka(data.totalKuota)} kursi. Bandingin kuota 2026 sama histori 2021/2024 biar
		kelihatan polanya.
	</p>

	{#if data.referensi.instansi_belum_tayang && data.referensi.instansi_belum_tayang.length > 0}
		<div class="mt-4 rounded-card border border-ochre-line bg-ochre-soft p-4">
			<p class="text-sm font-bold text-ochre">Cakupan belum penuh</p>
			<p class="mt-1 text-[13px] leading-relaxed text-ochre">
				Total resmi {data.referensi.instansi_total} instansi /
				{angka(data.referensi.kuota_total)} kursi. API SSCASN baru memuat
				{data.instansi.length} instansi ({angka1(data.referensi.cakupan_kuota_persen)}%).
				Belum tayang:
				{data.referensi.instansi_belum_tayang.join(' dan ')}. Jadi angka di sini belum 100%, ya.
			</p>
		</div>
	{/if}

	<div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" use:motionStagger={{ selector: 'article:nth-child(-n+6)', amount: 0.02 }}>
		{#each data.instansi as inst (inst.slug)}
			<article class="card-base flex flex-col gap-3 p-4">
				<div class="flex items-start justify-between gap-2">
					<h2 class="text-base font-bold leading-snug">
						<a href="/formasi?instansi={inst.slug}" class="hover:text-brand-deep">{inst.nama}</a>
					</h2>
					<ZoneBadge zona={inst.zona} ringkas />
				</div>

				<div class="grid grid-cols-3 gap-2 rounded-lg bg-paper px-3 py-2.5 text-center">
					<div>
						<p class="text-[12px] uppercase tracking-wide text-muted">Kursi</p>
						<p class="text-base font-bold">{angka(inst.kuota)}</p>
					</div>
					<div>
						<p class="text-[12px] uppercase tracking-wide text-muted">Formasi</p>
						<p class="text-base font-bold">{angka(inst.formasi)}</p>
					</div>
					<div>
						<p class="text-[12px] uppercase tracking-wide text-muted">Est. rasio</p>
						<p class="text-base font-bold">{rasio(inst.estRasio)}</p>
					</div>
				</div>

				<dl class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[13px]">
					<div class="flex justify-between gap-1">
						<dt class="text-muted">Kuota 2024</dt>
						<dd class="font-semibold">{angka(inst.kuota24)}</dd>
					</div>
					<div class="flex justify-between gap-1">
						<dt class="text-muted">Terisi 2024</dt>
						<dd class="font-semibold">{persen(inst.fill24)}</dd>
					</div>
					<div class="flex justify-between gap-1">
						<dt class="text-muted">Rasio 2024</dt>
						<dd class="font-semibold">{rasio(inst.rasio24)}</dd>
					</div>
					<div class="flex justify-between gap-1">
						<dt class="text-muted">Est. pendaftar</dt>
						<dd class="font-semibold">{estimasi(inst.estBase)}</dd>
					</div>
				</dl>

				<div class="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-[13px] text-muted">
					<span>{rupiahSingkat(inst.gajiMin)} – {rupiahSingkat(inst.gajiMax)}</span>
					<a href="/formasi?instansi={inst.slug}" class="font-semibold text-brand-deep hover:underline">
						Lihat formasi →
					</a>
				</div>
			</article>
		{/each}
	</div>

	<p class="mt-5 text-[12px] text-muted">
		Data per {data.generatedAt}. Semua estimasi berasal dari data historis, bukan angka resmi BKN. Rasio dan estimasi pendaftar dibulatkan ke angka ramah baca.
	</p>
</div>

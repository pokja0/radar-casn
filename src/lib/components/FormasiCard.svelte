<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		angka1,
		km,
		labelJenis,
		lokasiTanpaInstansi,
		rentangSkd,
		rupiahSingkat
	} from '#lib/format';
	import type { HasilFormasi } from '#lib/types';

	let {
		item,
		query = '',
		asal = null
	}: {
		item: HasilFormasi;
		query?: string;
		asal?: { label: string; titik?: string } | null;
	} = $props();

	let lokasiBagian = $derived(lokasiTanpaInstansi(item.lokasi, item.instansi));
	let lokasiTeks = $derived(
		lokasiBagian.length > 0
			? lokasiBagian.join(' · ')
			: item.provinsi === 'NASIONAL'
				? 'Penempatan nasional'
				: item.provinsi
	);
	let href = $derived(`/formasi/${item.id}${query ? `?${query}` : ''}`);
	let perkiraan = $derived(item.geoAkurasi !== 'kantor');
	let titikLabel = $derived(
		item.geoAkurasi === 'kantor' ? item.geoNama : `${item.geoNama} (perkiraan)`
	);
</script>

<article class="card-base flex flex-col gap-3 p-4 transition hover:border-brand-line hover:shadow-sm">
	<div class="flex items-start justify-between gap-2">
		<div class="flex flex-wrap items-center gap-1.5">
			<ZoneBadge zona={item.zona} />
			{#if item.jenis !== 'UMUM'}
				<span class="chip">{labelJenis(item.jenis)}</span>
			{/if}
		</div>
		<CompareToggle id={item.id} ringkas />
	</div>

	<div>
		<h3 class="text-[17px] font-bold leading-snug text-ink">
			<a href={href} class="hover:text-brand-deep">{item.jabatan}</a>
		</h3>
		<p class="mt-0.5 text-sm font-medium text-muted">{item.instansi}</p>
		<p class="mt-1.5 break-words text-sm leading-relaxed text-muted">{lokasiTeks}</p>
	</div>

	<dl class="grid grid-cols-3 gap-2 rounded-lg bg-paper px-3 py-2.5">
		<div>
			<dt class="text-[12px] font-semibold uppercase tracking-wide text-muted">Kuota</dt>
			<dd class="text-base font-bold text-ink">{angka(item.kuota)}</dd>
		</div>
		<div>
			<dt class="text-[12px] font-semibold uppercase tracking-wide text-muted">Est. rasio</dt>
			<dd class="text-base font-bold text-ink">
				{item.estRasio == null ? '—' : `1 : ${angka1(item.estRasio)}`}
			</dd>
		</div>
		<div>
			<dt class="text-[12px] font-semibold uppercase tracking-wide text-muted" title="Rentang nilai SKD peserta yang lulus akhir 2024 pada jenis formasi ini">SKD lulus</dt>
			<dd class="text-base font-bold text-ink">{rentangSkd(item.skdMin, item.skdMax)}</dd>
		</div>
	</dl>

	<div class="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
		<span class="inline-flex items-center gap-1" title="Titik acuan: {titikLabel}">
			<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
				<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
				<circle cx="12" cy="10" r="2.5" />
			</svg>
			{#if item.jarak == null}
				Pilih lokasi buat lihat jarak
			{:else}
				≈ {km(item.jarak)}{perkiraan ? ' (perkiraan)' : ''}
				{#if asal}<span class="hidden sm:inline">dari {asal.titik ?? asal.label}</span>{/if}
			{/if}
		</span>
		<span>{rupiahSingkat(item.gajiMin)} – {rupiahSingkat(item.gajiMax)}</span>
	</div>
</article>

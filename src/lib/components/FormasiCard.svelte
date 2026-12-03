<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		angka1,
		labelJenis,
		lokasiTanpaInstansi,
		rentangSkd,
		rupiahSingkat
	} from '#lib/format';
	import type { HasilFormasi } from '#lib/types';

	let {
		item,
		query = ''
	}: {
		item: HasilFormasi;
		query?: string;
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

	<div class="flex items-center justify-end text-[13px] text-muted">
		<span>{rupiahSingkat(item.gajiMin)} – {rupiahSingkat(item.gajiMax)}</span>
	</div>
</article>

<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import JurusanRingkas from '#lib/components/JurusanRingkas.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		rasioFormasi,
		labelJenis,
		judulJabatan,
		lokasiTanpaInstansi,
		pesaingAngka,
		provinsiTambahan,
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
			? lokasiBagian.join(', ')
			: item.provinsi === 'NASIONAL'
				? 'Penempatan nasional'
				: item.provinsi
	);
	let provinsiLokasi = $derived(provinsiTambahan(item.provinsi, lokasiTeks, item.instansi));
	let href = $derived(`/formasi/${item.id}${query ? `?${query}` : ''}`);
</script>

<article class="card-base lift px-4 py-4 sm:px-5">
	<div class="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start xl:gap-5">
		<div class="min-w-0">
			<h3 class="min-w-0 wrap-break-word text-lg font-bold leading-snug text-ink">
				<a href={href} class="-my-2.5 block py-2.5 underline-offset-4 hover:text-brand-deep hover:underline">{judulJabatan(item.jabatan)}</a>
			</h3>
			<p class="mt-1 text-sm font-semibold text-muted">{item.instansi}</p>
			{#if item.jurusanRingkas?.length}
				<p class="mt-1 text-sm leading-relaxed wrap-break-word text-muted">
					<span class="font-semibold text-ink">Jurusan:</span>
					<JurusanRingkas id={item.id} awal={item.jurusanRingkas} total={item.jurusanTotal ?? item.jurusanRingkas.length} utama={item.jurusanUtama} />
				</p>
			{:else if item.jmlJurusan === 0}
				<p class="mt-1 text-sm text-muted">Kualifikasi jurusan belum tersedia</p>
			{/if}
			<p class="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-muted">
				<Icon nama="lokasi" class="mt-0.5 size-4 shrink-0 text-brand" />
				<span class="min-w-0 wrap-break-word">
					{lokasiTeks}{#if provinsiLokasi}<span class="text-ink/80">{` · ${provinsiLokasi}`}</span>{/if}
				</span>
			</p>
		</div>

		<dl class="grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.15fr)_minmax(0,1fr)] gap-2 rounded-control bg-cream p-2.5 text-sm tabular-nums sm:p-3">
			<div>
				<dt class="font-medium text-muted">Kuota</dt>
				<dd class="mt-1 text-base font-bold text-ink">{angka(item.kuota)}</dd>
			</div>
			<div>
				<dt class="font-medium text-muted">
					<span title="Proyeksi pelamar per kursi saat pendaftaran ditutup">Estimasi rasio</span>
				</dt>
				<dd class="mt-1 text-base font-bold text-ink">{rasioFormasi(item)}</dd>
				{#if item.pesaingLolos != null}
					<dd class="text-[12px] font-medium text-muted" title="Estimasi pesaing yang lolos ambang SKD per kursi">
						≈ {pesaingAngka(item.pesaingLolos)} lolos ambang
					</dd>
				{/if}
			</div>
			<div>
				<dt class="font-medium text-muted" title="Rentang nilai SKD peserta yang lulus akhir 2024 pada jenis formasi ini">SKD lulus</dt>
				<dd class="mt-1 text-base font-bold text-ink">
					{rentangSkd(item.skdMin, item.skdMax)}
				</dd>
			</div>
		</dl>
	</div>

	<div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3">
		<div class="flex min-w-0 items-center gap-x-2">
			<ZoneBadge zona={item.zona} />
			<span class="text-sm font-medium text-muted">{labelJenis(item.jenis)}</span>
		</div>
		<div class="flex min-w-0 flex-1 basis-[17rem] flex-wrap items-center justify-between gap-x-3 gap-y-2">
			<span class="text-sm text-muted tabular-nums">
				{#if item.gajiMin == null && item.gajiMax == null}
					Gaji belum tersedia
				{:else}
					{rupiahSingkat(item.gajiMin)} hingga {rupiahSingkat(item.gajiMax)}
				{/if}
			</span>
			<CompareToggle id={item.id} />
		</div>
	</div>
</article>

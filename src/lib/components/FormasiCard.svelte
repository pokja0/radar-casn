<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		rasio,
		labelJenis,
		lokasiTanpaInstansi,
		labelSkdTingkat,
		perluRentang,
		persen,
		pesaingAngka,
		rasioRentang,
		rentangSkd,
		rupiahSingkat,
		tantanganSkd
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
	let href = $derived(`/formasi/${item.id}${query ? `?${query}` : ''}`);
</script>

<article class="card-base lift px-4 py-4 sm:px-5">
	<div class="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start xl:gap-5">
		<div class="min-w-0">
			<h3 class="min-w-0 wrap-break-word text-lg font-bold leading-snug text-ink">
				<a href={href} class="underline-offset-4 hover:text-brand-deep hover:underline">{item.jabatan}</a>
			</h3>
			<p class="mt-1 text-sm font-semibold text-muted">{item.instansi}</p>
			{#if item.jurusanRingkas?.length}
				<p class="mt-1 text-sm leading-relaxed wrap-break-word text-muted">
					<span class="font-semibold text-ink">Jurusan:</span> {item.jurusanRingkas.join(', ')}
				</p>
			{:else if item.jmlJurusan === 0}
				<p class="mt-1 text-sm text-muted">Kualifikasi jurusan belum tersedia</p>
			{/if}
			<p class="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-muted">
				<Icon nama="lokasi" class="mt-0.5 size-4 shrink-0 text-brand" />
				<span class="min-w-0 wrap-break-word">
					{lokasiTeks}
					{#if item.jarak != null && item.geoSumber === 'instansi'}
						<span class="text-[12px] font-medium whitespace-nowrap text-ochre" title="Lokasi penempatan tidak terbaca, jadi urutan jarak memakai kantor pusat instansi.">· titik perkiraan</span>
					{/if}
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
					<a href="/tentang-data#estimasi" class="underline decoration-brand-line underline-offset-4 hover:text-brand-deep" title="Proyeksi pelamar per kursi saat pendaftaran ditutup, diperbarui dengan data pelamar BKN">Proyeksi rasio</a>
				</dt>
				<dd class="mt-1 text-base font-bold text-ink">{rasio(item.estRasio)}</dd>
				{#if item.estRasio != null && item.estRasio < 0.95}
					<dd class="text-[12px] font-medium text-ochre" title="Proyeksi pelamar lebih sedikit dari kursi. Penentunya ambang SKD, bukan jumlah pesaing.">
						pelamar &lt; kursi
					</dd>
				{:else if perluRentang(item)}
					<dd class="text-[12px] font-medium text-muted" title="Rentang 80%. Formasi 1 kursi atau rasio ekstrem sangat peka, jadi lihat kisarannya.">
						kisaran {rasioRentang(item.estLow, item.estHigh, item.kuota).replace('1 : ', '')}
					</dd>
				{/if}
				{#if item.pesaingLolos != null}
					<dd class="text-[12px] font-medium text-muted" title="Estimasi pesaing yang lolos ambang per kursi: proyeksi pelamar × tingkat lolos 2024 ({item.tingkatLolosSumber === 'jabatan' ? 'jabatan ini' : item.tingkatLolosSumber === 'instansi' ? 'instansi' : 'acuan nasional'}).">
						≈ {pesaingAngka(item.pesaingLolos)} lolos ambang
					</dd>
				{/if}
			</div>
			<div>
				<dt class="font-medium text-muted" title="Rentang nilai SKD peserta yang lulus akhir 2024 pada jenis formasi ini">SKD lulus</dt>
				<dd class="mt-1 text-base font-bold text-ink">
					{rentangSkd(item.skdMin, item.skdMax)}{#if item.skdN != null && item.skdN < 5}<span class="ms-0.5 text-[12px] font-semibold text-ochre" title="Data tipis: hanya {item.skdN} peserta lulus akhir 2024 sebagai acuan">*</span>{/if}
				</dd>
				{#if labelSkdTingkat(item.skdTingkat)}
					<dd class="text-[12px] font-medium text-ochre" title="Jabatan ini tidak punya data 2024; acuan diambil dari gabungan jabatan {item.skdTingkat === 'kasar-instansi' ? 'di instansi yang sama' : 'nasional'}.">acuan kasar</dd>
				{/if}
			</div>
		</dl>
	</div>

	<div class="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3">
		<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
			<ZoneBadge zona={item.zona} />
			{#if item.kuota === 1 && item.zona !== 'belum'}
				<span
					class="inline-flex items-center rounded-control border border-line bg-surface-2 px-2 py-0.5 text-[12px] font-semibold text-ink"
					title="Cuma 1 kursi: selisih satu-dua pelamar kuat saja sudah menentukan, jadi “pesaing sedikit” pun tetap rawan."
				>
					Rawan: 1 kursi
				</span>
			{/if}
			{#if tantanganSkd(item.fill24, item.rasio24)}
				<span
					class="inline-flex items-center rounded-control border border-ochre-line bg-ochre-soft px-2 py-0.5 text-[12px] font-semibold text-ochre"
					title="Tahun 2024 jabatan ini secara nasional hanya {persen(item.fill24)} kursi terisi: banyak pelamar gagal ambang batas SKD."
				>
					Tantangan utama: ambang SKD
				</span>
			{/if}
			{#if item.jenis !== 'UMUM'}
				<span class="text-sm font-medium text-muted">{labelJenis(item.jenis)}</span>
			{/if}
			<span class="text-sm text-muted tabular-nums">
				{#if item.gajiMin == null && item.gajiMax == null}
					Gaji belum tersedia
				{:else}
					{rupiahSingkat(item.gajiMin)} hingga {rupiahSingkat(item.gajiMax)}
				{/if}
			</span>
		</div>
		<CompareToggle id={item.id} />
	</div>
</article>

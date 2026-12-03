<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import FilterPanel from '#lib/components/FilterPanel.svelte';
	import FormasiCard from '#lib/components/FormasiCard.svelte';
	import { angka } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let geoStatus = $state<'idle' | 'memuat' | 'gagal'>('idle');

	let sortAktif = $derived(
		data.q.sort ?? (data.q.jurusan ? 'peluang' : data.q.wilayah ? 'jarak' : 'kuota')
	);
	let butuhLokasi = $derived(sortAktif === 'jarak' && !data.hasil.asal);
	let jabatanTersedia = $derived(data.opsi.jabatan);

	function atur(nama: string, nilai: string | null | undefined) {
		const params = new URLSearchParams(page.url.search);
		if (nilai) params.set(nama, nilai);
		else params.delete(nama);
		if (nama !== 'page') params.delete('page');
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`);
	}

	function aturInstansi(nilai: string) {
		const params = new URLSearchParams(page.url.search);
		if (nilai) params.set('instansi', nilai);
		else params.delete('instansi');
		params.delete('jabatan');
		params.delete('page');
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`);
	}

	function aturJabatan(nilai: string) {
		const params = new URLSearchParams(page.url.search);
		if (nilai) params.set('jabatan', nilai);
		else params.delete('jabatan');
		params.delete('page');
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`);
	}

	function aturWilayah(opsi: { value: string; label: string } | null) {
		const params = new URLSearchParams(page.url.search);
		params.delete('lat');
		params.delete('lon');
		params.delete('page');
		if (opsi) params.set('wilayah', opsi.value);
		else params.delete('wilayah');
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`);
	}

	function pakaiLokasi() {
		if (!navigator.geolocation) {
			geoStatus = 'gagal';
			return;
		}
		geoStatus = 'memuat';
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				const params = new URLSearchParams(page.url.search);
				params.delete('wilayah');
				params.delete('page');
				params.set('lat', pos.coords.latitude.toFixed(4));
				params.set('lon', pos.coords.longitude.toFixed(4));
				geoStatus = 'idle';
				goto(`/formasi?${params.toString()}`);
			},
			() => {
				geoStatus = 'gagal';
			},
			{ enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
		);
	}

	function resetFilter() {
		const params = new URLSearchParams(page.url.search);
		for (const key of ['provinsi', 'jenis', 'instansi', 'jabatan', 'jenjang', 'rumpun', 'page']) {
			params.delete(key);
		}
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`);
	}

	function halaman(n: number) {
		atur('page', String(n));
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<svelte:head>
	<title>Cari formasi CPNS 2026 — Radar Formasi</title>
	<meta
		name="description"
		content="Cari formasi CPNS 2026 sesuai jurusan, jenjang, provinsi, dan instansi. Lihat estimasi persaingan, SKD acuan, dan jarak."
	/>
</svelte:head>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Formasi</span>
	</nav>

	<div class="mt-2 flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Cari formasi yang pas</h1>
			<p class="mt-1 text-base text-muted">
				{#if data.wajibJurusan}
					Pilih jurusan dulu buat mulai
				{:else}
					{angka(data.hasil.total)} formasi
					{#if data.jurusanTerpilih}
						buat jurusan <strong class="text-ink">{data.jurusanTerpilih.n}</strong>
					{/if}
				{/if}
			</p>
		</div>
		{#if !data.wajibJurusan}
			<div class="flex items-center gap-2">
				<label for="sort" class="text-[13px] font-semibold uppercase tracking-wide text-muted">Urutkan</label>
				<select
					id="sort"
					class="select-field w-auto py-2 text-sm"
					value={sortAktif}
					onchange={(event) => atur('sort', event.currentTarget.value)}
				>
					<option value="peluang">Peluang terbaik</option>
					<option value="jarak">Jarak terdekat</option>
					<option value="kuota">Kuota terbesar</option>
					<option value="skd">SKD terendah</option>
				</select>
			</div>
		{/if}
	</div>

	<div class="card-base mt-4 p-3 sm:p-4">
		<div class="grid gap-3 md:grid-cols-2">
			<div>
				<label for="cari-jurusan" class="field-label">Jurusan kamu</label>
				<Autocomplete
					id="cari-jurusan"
					tipe="jurusan"
					placeholder="Ketik jurusan…"
					value={data.jurusanTerpilih?.s ?? ''}
					label={data.jurusanTerpilih?.n ?? ''}
					batas={data.opsi.jurusan}
					onselect={(opsi) => atur('jurusan', opsi?.value)}
				/>
			</div>
			<div>
				<div class="flex items-center justify-between">
					<label for="cari-wilayah" class="field-label">Lokasi kamu</label>
					<button
						type="button"
						onclick={pakaiLokasi}
						class="mb-1 inline-flex items-center gap-1 text-[12px] font-semibold text-brand-deep hover:underline disabled:opacity-50"
						disabled={geoStatus === 'memuat'}
					>
						<svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
							<circle cx="12" cy="12" r="3" />
							<path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke-linecap="round" />
						</svg>
						{geoStatus === 'memuat' ? 'Mencari…' : 'Pakai lokasi kamu'}
					</button>
				</div>
				<Autocomplete
					id="cari-wilayah"
					tipe="wilayah"
					placeholder="Ketik kota/kabupaten…"
					value={data.wilayahTerpilih?.k ?? ''}
					label={data.wilayahTerpilih?.n ?? ''}
					onselect={aturWilayah}
				/>
				{#if geoStatus === 'gagal'}
					<p class="mt-1 text-[12px] text-brand-deep">
						Lokasi nggak bisa diambil. Pilih kota/kabupaten manual, ya.
					</p>
				{/if}
			</div>
		</div>

		<div class="mt-3 grid gap-3 border-t border-line pt-3 md:grid-cols-2">
			<div>
				<label for="filter-instansi" class="field-label">Instansi</label>
				<select
					id="filter-instansi"
					class="select-field"
					value={data.q.instansi ?? ''}
					onchange={(event) => aturInstansi(event.currentTarget.value)}
				>
					<option value="">Semua instansi</option>
					{#each data.opsi.instansi as inst (inst.slug)}
						<option value={inst.slug}>{inst.nama}</option>
					{/each}
				</select>
			</div>
			<div>
				<label for="filter-jabatan" class="field-label">Jabatan</label>
				<select
					id="filter-jabatan"
					class="select-field"
					value={data.q.jabatan ?? ''}
					onchange={(event) => aturJabatan(event.currentTarget.value)}
				>
					<option value="">Semua jabatan</option>
					{#each jabatanTersedia as jabatan (jabatan)}
						<option value={jabatan}>{jabatan}</option>
					{/each}
				</select>
			</div>
		</div>

		{#if data.jurusanTerpilih || data.wilayahTerpilih}
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#if data.jurusanTerpilih}
					<span class="chip chip-active">
						{data.jurusanTerpilih.n}
						<button type="button" onclick={() => atur('jurusan', null)} aria-label="Hapus jurusan" class="text-muted hover:text-ink">×</button>
					</span>
				{/if}
				{#if data.wilayahTerpilih}
					<span class="chip chip-active">
						{data.wilayahTerpilih.n}
						<button type="button" onclick={() => aturWilayah(null)} aria-label="Hapus lokasi" class="text-muted hover:text-ink">×</button>
					</span>
				{/if}
			</div>
		{/if}
	</div>

		{#if data.wajibJurusan}
		<div class="card-base mt-4 p-6 text-center sm:p-8">
			<p class="text-base font-bold">Pilih jurusan dulu, ya</p>
			<p class="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted">
				Kami saring formasi yang benar-benar menerima jurusanmu. Kalau tanpa jurusan,
				daftarnya bisa 21 ribu dan malah bikin bingung.
			</p>
			{#if data.q.instansi || data.q.provinsi || data.q.jenis || data.q.jenjang || data.q.rumpun}
				<p class="mt-2 text-[13px] text-muted">
					Filter yang sudah kamu pilih tetap aktif setelah jurusan dipilih.
				</p>
			{/if}
			<p class="mt-4 text-[12px] font-semibold uppercase tracking-wide text-muted">
				Mulai dari jurusan populer
			</p>
			<div class="mt-2 flex flex-wrap justify-center gap-1.5">
				{#each data.populer as j (j.s)}
					<a
						href="/formasi?jurusan={j.s}"
						class="chip transition hover:border-brand-line hover:bg-brand-soft hover:text-ink"
					>
						{j.n}
					</a>
				{/each}
			</div>
		</div>
	{:else}
	{#if butuhLokasi && !data.wajibJurusan}
		<div
			class="mt-3 flex flex-wrap items-start gap-3 rounded-card border border-ochre-line bg-ochre-soft px-4 py-3"
			role="alert"
		>
			<svg
				viewBox="0 0 24 24"
				class="mt-0.5 h-5 w-5 shrink-0 text-ochre"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				aria-hidden="true"
			>
				<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
				<circle cx="12" cy="10" r="2.5" />
			</svg>
			<div class="min-w-0 flex-1">
				<p class="text-sm font-bold text-ochre">Urutan jarak butuh lokasi awal</p>
				<p class="mt-0.5 text-[13px] leading-relaxed text-ochre">
					Pilih kota/kabupaten atau pakai lokasi kamu dulu. Tanpa lokasi, semua jarak kosong
					dan urutan “terdekat” belum bisa dipakai.
				</p>
			</div>
			<button
				type="button"
				class="btn-secondary shrink-0 px-3 py-2 text-[13px]"
				onclick={() => {
					const el = document.getElementById('cari-wilayah');
					el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
					el?.focus();
				}}
			>
				Isi lokasi
			</button>
		</div>
	{/if}

	<div class="mt-4 lg:grid lg:grid-cols-[250px_1fr] lg:items-start lg:gap-6">
		<aside class="hidden lg:sticky lg:top-20 lg:block">
			<div class="card-base p-4">
				<FilterPanel idPrefix="desktop" options={data.options} q={data.q} onchange={atur} onreset={resetFilter} />
			</div>
		</aside>

		<div class="mt-4 lg:mt-0">
			<details class="card-base p-3 lg:hidden">
				<summary class="cursor-pointer text-base font-bold">Filter tambahan</summary>
				<div class="mt-4 border-t border-line pt-4">
					<FilterPanel idPrefix="mobile" options={data.options} q={data.q} onchange={atur} onreset={resetFilter} />
				</div>
			</details>

			<div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
				<p>
					Nampilin
					<strong class="text-ink">{data.hasil.items.length}</strong> dari
					<strong class="text-ink">{angka(data.hasil.total)}</strong> formasi
					{#if data.hasil.totalPages > 1}
						· halaman {data.hasil.page}/{data.hasil.totalPages}
					{/if}
				</p>
				{#if data.hasil.asal}
					<p>
						Jarak dari <strong class="text-ink">{data.hasil.asal.titik}</strong>
						<span class="hidden sm:inline">(perkiraan)</span>
					</p>
				{:else}
					<p>Tambahin lokasi buat lihat jarak</p>
				{/if}
			</div>

			<p class="mt-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-[12px] leading-relaxed text-muted">
				<strong class="text-ink">Zona peluang</strong> itu bukan nilai rapor persaingan, lho.
				Dia sinyal dari histori dan perubahan kuota. <a href="/tentang-data" class="font-semibold text-brand-deep hover:underline">Cek cara hitungnya →</a>
			</p>

			{#if data.hasil.items.length === 0}
				<div class="card-base mt-3 p-8 text-center">
					<p class="text-base font-bold">Belum ada yang cocok, nih</p>
					<p class="mt-1 text-sm text-muted">
						Coba longgarin filter atau ganti jurusan/lokasi.
					</p>
					<a href="/formasi" class="btn-secondary mt-4 text-sm">Ulangi dari awal</a>
				</div>
			{:else}
				<h2 class="sr-only">Hasil formasi</h2>
				<div class="mt-3 space-y-2.5 pb-4">
					{#each data.hasil.items as item (item.id)}
						<FormasiCard {item} query={data.detailQuery} asal={data.hasil.asal} />
					{/each}
				</div>

				{#if data.hasil.totalPages > 1}
					<nav class="flex items-center justify-between gap-3 border-t border-line pt-4" aria-label="Navigasi halaman">
						<button
							type="button"
							class="btn-secondary text-sm"
							disabled={data.hasil.page <= 1}
							onclick={() => halaman(data.hasil.page - 1)}
						>
							← Sebelumnya
						</button>
						<span class="text-[13px] text-muted">
							Halaman {data.hasil.page} / {data.hasil.totalPages}
						</span>
						<button
							type="button"
							class="btn-secondary text-sm"
							disabled={!data.hasil.hasMore}
							onclick={() => halaman(data.hasil.page + 1)}
						>
							Berikutnya →
						</button>
					</nav>
				{/if}
			{/if}
		</div>
	</div>
	{/if}
</div>

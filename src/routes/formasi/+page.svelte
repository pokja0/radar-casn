<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { onMount } from 'svelte';
	import { tanpaPenyempit } from '#lib/types';
	import { motionPress, motionReveal, motionStagger } from '#lib/motion';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import FilterPanel from '#lib/components/FilterPanel.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import MultiSelect from '#lib/components/MultiSelect.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import FormasiCard from '#lib/components/FormasiCard.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		labelJenis,
		lokasiTanpaInstansi,
		HARI_REKAP_BASI,
		perluRentang,
		pesaingAngka,
		rasioRentang,
		rentangSkd,
		rasio,
		rupiahSingkat,
		waktuWib
	} from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let geoStatus = $state<'idle' | 'memuat' | 'gagal'>('idle');
	let sedangMemuat = $derived(navigating.to !== null);

	// svelte-ignore state_referenced_locally
	let cariTeks = $state(data.q.cari ?? '');
	// svelte-ignore state_referenced_locally
	let kunciCari = $state(data.q.cari ?? '');
	let cariTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		const dariUrl = data.q.cari ?? '';
		if (dariUrl !== kunciCari && !cariTimer) {
			kunciCari = dariUrl;
			cariTeks = dariUrl;
		}
	});

	onMount(() => () => {
		if (cariTimer) clearTimeout(cariTimer);
	});

	let sortAktif = $derived(
		data.q.sort ?? (data.q.jurusan ? 'lolos' : data.q.wilayah ? 'jarak' : 'kuota')
	);
	let butuhLokasi = $derived(sortAktif === 'jarak' && !data.hasil.asal);
	let adaFilter = $derived(
		Boolean(
			data.q.jurusan ||
				data.q.wilayah ||
				data.q.lat != null ||
				data.q.instansi?.length ||
				data.q.jabatan?.length ||
				data.q.provinsi ||
				data.q.jenis ||
				data.q.jenjang ||
				data.q.rumpun ||
				data.q.usia ||
				data.q.str
		)
	);

	function terapkan(params: URLSearchParams) {
		const qs = params.toString();
		goto(`/formasi${qs ? `?${qs}` : ''}`, { reset: false });
	}

	function atur(nama: string, nilai: string | null | undefined) {
		const params = new URLSearchParams(page.url.search);
		if (nilai) params.set(nama, nilai);
		else params.delete(nama);
		if (nama !== 'page') params.delete('page');
		terapkan(params);
	}

	function aturBanyak(nama: 'instansi' | 'jabatan', values: string[]) {
		const params = new URLSearchParams(page.url.search);
		params.delete(nama);
		for (const value of values) params.append(nama, value);
		params.delete('page');
		terapkan(params);
	}

	function aturWilayah(opsi: { value: string; label: string } | null) {
		const params = new URLSearchParams(page.url.search);
		params.delete('lat');
		params.delete('lon');
		params.delete('page');
		if (opsi) params.set('wilayah', opsi.value);
		else params.delete('wilayah');
		terapkan(params);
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
				terapkan(params);
			},
			() => {
				geoStatus = 'gagal';
			},
			{ enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
		);
	}

	function resetFilter() {
		const params = new URLSearchParams(page.url.search);
		for (const key of ['provinsi', 'jenis', 'instansi', 'jabatan', 'jenjang', 'rumpun', 'usia', 'str', 'page']) {
			params.delete(key);
		}
		terapkan(params);
	}

	function resetSemua() {
		const params = new URLSearchParams(page.url.search);
		for (const key of [
			'jurusan',
			'cari',
			'wilayah',
			'lat',
			'lon',
			'provinsi',
			'jenis',
			'instansi',
			'jabatan',
			'jenjang',
			'rumpun',
			'usia',
			'str',
			'page'
		]) {
			params.delete(key);
		}
		terapkan(params);
	}

	function ubahCari(event: Event) {
		cariTeks = (event.currentTarget as HTMLInputElement).value;
		if (cariTimer) clearTimeout(cariTimer);
		cariTimer = setTimeout(() => {
			cariTimer = undefined;
			terapkanCari();
		}, 350);
	}

	function terapkanCari() {
		const params = new URLSearchParams(page.url.search);
		const nilai = cariTeks.trim();
		if (nilai) params.set('cari', nilai);
		else params.delete('cari');
		params.delete('page');
		terapkan(params);
	}

	function hapusCari() {
		cariTeks = '';
		if (cariTimer) {
			clearTimeout(cariTimer);
			cariTimer = undefined;
		}
		terapkanCari();
	}

	function lompatHalaman(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		const field = form.elements.namedItem('ke') as HTMLInputElement | null;
		const nomor = Number(field?.value);
		if (!Number.isFinite(nomor)) return;
		halaman(Math.min(Math.max(1, Math.trunc(nomor)), data.hasil.totalPages));
	}

	function halaman(n: number) {
		atur('page', String(n));
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
	}

	function daftarHalaman(total: number, aktif: number): (number | '…')[] {
		const nomor = new Set([1, total]);
		for (let n = aktif - 1; n <= aktif + 1; n++) {
			if (n >= 1 && n <= total) nomor.add(n);
		}
		const urut = [...nomor].sort((a, b) => a - b);
		const hasil: (number | '…')[] = [];
		for (let i = 0; i < urut.length; i++) {
			if (i > 0 && urut[i] - urut[i - 1] > 1) hasil.push('…');
			hasil.push(urut[i]);
		}
		return hasil;
	}

	function urlTampilan(mode: 'kartu' | 'tabel'): string {
		const params = new URLSearchParams(page.url.search);
		if (mode === 'tabel') params.set('tampilan', 'tabel');
		else params.delete('tampilan');
		params.delete('page');
		const qs = params.toString();
		return `/formasi${qs ? `?${qs}` : ''}`;
	}

	function hrefDetail(id: number): string {
		return `/formasi/${id}${data.detailQuery ? `?${data.detailQuery}` : ''}`;
	}

	function lokasiTabel(lokasi: string, instansi: string, provinsi: string): string {
		const bagian = lokasiTanpaInstansi(lokasi, instansi);
		if (bagian.length > 0) return bagian.join(', ');
		return provinsi === 'NASIONAL' ? 'Penempatan nasional' : provinsi;
	}
</script>

<Seo
	title={`${data.tampilan === 'tabel' ? 'Tabel' : 'Cari'} formasi CPNS 2026 — Radar CASN`}
	description={`Jelajahi ${angka(data.hasil.total)} formasi CPNS 2026. Filter instansi, jabatan, jurusan, dan lokasi; lihat estimasi persaingan dan SKD 2024.`}
/>

<div class="container-page pb-8 pt-5 sm:pt-7">
	<nav class="text-sm text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Formasi</span>
	</nav>

	<header class="mt-4 flex flex-wrap items-end justify-between gap-3">
		<div class="min-w-0">
			<h1 class="page-title">Cari formasi yang pas</h1>
			<p class="page-intro mt-2 max-w-[65ch]">
				{#if data.tampilan === 'tabel'}
					Tabel {angka(data.hasil.total)} formasi, dengan {data.hasil.pageSize} baris per halaman.
				{:else if data.jurusanTerpilih}
					{angka(data.hasil.total)} formasi buat jurusan <strong class="text-ink">{data.jurusanTerpilih.n}</strong>.
				{:else}
					{angka(data.hasil.total)} formasi.
					{#if !(data.q.instansi?.length ?? 0) && !(data.q.jabatan?.length ?? 0)}
						Pilih jurusan, instansi, atau jabatan buat mempersempit hasil.
					{/if}
				{/if}
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
			<div class="inline-flex min-h-11 rounded-control border border-line bg-surface p-0.5" role="group" aria-label="Tampilan hasil">
				<a
					href={urlTampilan('kartu')}
					aria-current={data.tampilan === 'kartu' ? 'page' : undefined}
					class="inline-flex items-center rounded-md px-2.5 text-sm sm:px-3 font-semibold transition-colors {data.tampilan === 'kartu'
						? 'bg-brand-soft text-brand-deep'
						: 'text-muted hover:bg-paper hover:text-ink'}"
				>
					Kartu
				</a>
				<a
					href={urlTampilan('tabel')}
					aria-current={data.tampilan === 'tabel' ? 'page' : undefined}
					class="inline-flex items-center rounded-md px-2.5 text-sm sm:px-3 font-semibold transition-colors {data.tampilan === 'tabel'
						? 'bg-brand-soft text-brand-deep'
						: 'text-muted hover:bg-paper hover:text-ink'}"
				>
					Tabel
				</a>
			</div>
			<label for="sort" class="sr-only">Urutkan</label>
			<select
				id="sort"
				class="select-field min-h-11 w-auto max-w-full appearance-auto px-2.5 py-2 text-sm"
				value={sortAktif}
				onchange={(event) => atur('sort', event.currentTarget.value)}
			>
				<option value="lolos">Peluang lolos tertinggi</option>
				<option value="peluang">Persaingan terlonggar</option>
				<option value="jarak">Jarak terdekat</option>
				<option value="kuota">Kuota terbesar</option>
				<option value="skd">SKD terendah</option>
			</select>
			<ShareButton
				title="Formasi CPNS 2026 — Radar CASN"
				text={`Jelajahi ${angka(data.hasil.total)} formasi CPNS 2026 di Radar CASN.`}
				kompak
			/>
		</div>
	</header>

	<section class="mt-5 rounded-card border border-line bg-cream p-3 sm:p-5" aria-label="Jurusan, lokasi, instansi, dan jabatan">
		<div class="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 xl:grid-cols-4">
			<div class="col-span-2 min-w-0 sm:col-span-1">
				<label for="cari-jurusan" class="field-label flex min-h-8 items-center">Jurusan kamu</label>
				<Autocomplete
					id="cari-jurusan"
					tipe="jurusan"
					placeholder="Ketik jurusan…"
					value={data.jurusanTerpilih?.s ?? ''}
					label={data.jurusanTerpilih?.n ?? ''}
					batas={data.batasJurusan}
					onselect={(opsi) => atur('jurusan', opsi?.value)}
				/>
			</div>
			<div class="col-span-2 min-w-0 sm:col-span-1">
				<div class="flex items-center justify-between gap-2">
					<label for="cari-wilayah" class="field-label flex min-h-8 items-center">Lokasi kamu</label>
					<button
						type="button"
						onclick={pakaiLokasi}
						class="mb-1 inline-flex min-h-8 shrink-0 items-center gap-1 whitespace-nowrap text-[12px] font-semibold text-brand-deep underline-offset-4 hover:underline disabled:opacity-50"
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
			<div class="min-w-0">
				<span class="field-label flex min-h-8 flex-wrap items-center gap-x-1">Instansi <span class="font-normal text-muted">(maks. 4)</span></span>
				<MultiSelect
					options={data.opsi.instansi.map((inst) => ({
						value: inst.slug,
						label: inst.nama,
						detail: `${angka(inst.formasi)} formasi`
					}))}
					values={data.q.instansi ?? []}
					placeholder="Semua instansi"
					searchLabel="Cari instansi…"
					onchange={(values) => aturBanyak('instansi', values)}
				/>
			</div>
			<div class="select-end min-w-0">
				<span class="field-label flex min-h-8 flex-wrap items-center gap-x-1">Jabatan <span class="font-normal text-muted">(maks. 4)</span></span>
				<MultiSelect
					options={data.opsi.jabatan.map((jabatan) => ({ value: jabatan, label: jabatan }))}
					values={data.q.jabatan ?? []}
					placeholder="Semua jabatan"
					searchLabel="Cari jabatan…"
					onchange={(values) => aturBanyak('jabatan', values)}
				/>
			</div>
		</div>

		{#if data.jurusanTerpilih || data.wilayahTerpilih}
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#if data.jurusanTerpilih}
					<span class="chip chip-active max-w-full wrap-anywhere">
						{data.jurusanTerpilih.n}
						<button type="button" onclick={() => atur('jurusan', null)} aria-label="Hapus jurusan" class="text-muted hover:text-ink">×</button>
					</span>
				{/if}
				{#if data.wilayahTerpilih}
					<span class="chip chip-active max-w-full wrap-anywhere">
						{data.wilayahTerpilih.n}
						<button type="button" onclick={() => aturWilayah(null)} aria-label="Hapus lokasi" class="text-muted hover:text-ink">×</button>
					</span>
				{/if}
			</div>
		{/if}
	</section>

	{#if butuhLokasi}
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
					Pilih kota/kabupaten atau pakai lokasi kamu dulu. Tanpa lokasi, urutan “terdekat”
					belum bisa dipakai.
				</p>
			</div>
			<button
				type="button"
				class="btn-secondary shrink-0 px-3 py-2 text-[13px]"
				onclick={() => {
					const el = document.getElementById('cari-wilayah');
					el?.scrollIntoView({ block: 'center' });
					el?.focus();
				}}
			>
				Isi lokasi
			</button>
		</div>
	{/if}

	<div class="mt-6 grid min-w-0 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
		<aside class="hidden rounded-card bg-surface-2 p-4 lg:sticky lg:top-20 lg:block">
			<FilterPanel idPrefix="desktop" options={data.options} q={data.q} onchange={atur} onreset={resetFilter} />
		</aside>

		<div class="min-w-0">
			<details class="mb-4 rounded-card bg-surface-2 p-3 lg:hidden">
				<summary class="cursor-pointer rounded-sm px-1 py-1 text-base font-bold">
					<span class="inline-flex items-center gap-2 align-middle">
						<Icon nama="filter" class="size-4 shrink-0 text-brand-deep" />
						Filter tambahan
					</span>
				</summary>
				<div class="mt-3 border-t border-line pt-3">
					<FilterPanel idPrefix="mobile" options={data.options} q={data.q} onchange={atur} onreset={resetFilter} />
				</div>
			</details>

			<h2 class="mb-3 text-xl font-extrabold leading-snug">Hasil formasi</h2>
			<div class="grid gap-2 sm:flex sm:flex-wrap sm:items-center">
				<form
					onsubmit={(event) => {
						event.preventDefault();
						if (cariTimer) clearTimeout(cariTimer);
						cariTimer = undefined;
						terapkanCari();
					}}
					class="flex min-h-11 min-w-0 grow items-center sm:min-w-60 gap-2 rounded-control border border-field-line bg-surface px-3 focus-within:border-brand-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-deep"
					role="search"
				>
					<label for="cari-formasi" class="sr-only">Cari instansi, jabatan, atau lokasi</label>
					<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
						<circle cx="11" cy="11" r="7" />
						<path d="m16.5 16.5 4 4" stroke-linecap="round" />
					</svg>
					<input
						id="cari-formasi"
						type="search"
						value={cariTeks}
						oninput={ubahCari}
						placeholder="Cari instansi, jabatan, atau lokasi…"
						autocomplete="off"
						spellcheck="false"
						enterkeyhint="search"
						class="min-w-0 flex-1 bg-transparent py-2 text-base text-ink placeholder:text-muted focus:outline-none"
					/>
					{#if cariTeks}
						<button
							type="button"
							onclick={hapusCari}
							class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
							aria-label="Hapus pencarian"
						>
							×
						</button>
					{/if}
				</form>
			</div>

			<div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-sm text-muted">
				<p>
					Nampilin
					<strong class="text-ink">{data.hasil.items.length}</strong> dari
					<strong class="text-ink">{angka(data.hasil.total)}</strong> formasi.
					{#if data.hasil.totalPages > 1}
						Halaman {angka(data.hasil.page)} dari {angka(data.hasil.totalPages)}.
					{/if}
					{#if sedangMemuat}
						<span class="ml-1 font-semibold text-brand-deep" role="status">
							Memuat…
						</span>
					{/if}
					{#if adaFilter}
						<button
							type="button"
							onclick={resetSemua}
							use:motionPress
							class="ml-1 inline-flex min-h-6 items-center font-semibold text-brand-deep hover:underline"
						>
							Reset filter
						</button>
					{/if}
				</p>
				{#if data.hasil.asal}
					<p>Urutan jarak memakai titik kantor pemerintah/ibu kota</p>
				{:else}
					<p>Pilih lokasi buat mengaktifkan urutan jarak</p>
				{/if}
			</div>

			<p class="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">
				<strong class="text-ink">Zona</strong> dihitung dari proyeksi pelamar per kursi tiap formasi
				{#if data.rekap}(memakai data pelamar BKN per <strong class="text-ink">{waktuWib(data.rekap.waktu)}</strong>){/if}.
				Longgar bukan berarti pasti lulus, ya: ambang batas SKD tetap berlaku.
				{#if data.rekap?.hari != null && data.rekap.hari > HARI_REKAP_BASI}
					<span class="mt-1 block text-ochre">Rekap BKN terakhir sudah {data.rekap.hari} hari lalu; jumlah pelamar sebenarnya kemungkinan sudah lebih tinggi.</span>
				{/if}
				{#if data.q.provinsi}
					<span class="mt-1 block">Provinsi mengikuti lokasi penempatan (kab/kota), bukan label induk di data sumber. Formasi kantor pusat masuk “Nasional (kantor pusat)”.</span>
				{/if}
				{#if sortAktif === 'lolos' && tanpaPenyempit(data.q)}
					<span class="mt-1 block rounded-control border border-ochre-line bg-ochre-soft px-2 py-1 text-ink">
						Saran: pilih jurusan atau instansi supaya urutan ini lebih relevan buat kamu. Selama belum ada filter,
						formasi yang wajib STR (tenaga kesehatan) ditaruh di belakang.
					</span>
				{/if}
				{#if sortAktif === 'lolos'}
					<span class="mt-1 block"><strong class="text-ink">Peluang lolos</strong> = estimasi pesaing yang lolos ambang per kursi (proyeksi pelamar × tingkat lolos 2024 jabatan itu). Anggap ini rambu, bukan jaminan.</span>
				{/if}
				{#if (sortAktif === 'peluang' || sortAktif === 'lolos') && !data.q.jenis}
					<span class="mt-1 block">Jalur khusus (disabilitas, Papua, cum laude) diurutkan di belakang. Pilih <strong class="text-ink">Jenis formasi</strong> di filter buat melihatnya lebih dulu.</span>
				{/if}
				<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">Cek cara hitungnya</a>
			</p>

			{#if data.hasil.items.length === 0}
				<div class="mt-5 rounded-card bg-surface-2 p-6 sm:p-8">
					<p class="text-base font-bold">Belum ada yang cocok, nih</p>
					<p class="mt-1 text-sm text-muted">
						Coba longgarin filter atau ganti jurusan/lokasi.
					</p>
					<a href="/formasi" class="btn-secondary mt-4 text-sm">Ulangi dari awal</a>
				</div>
			{:else}
				{#if data.tampilan === 'tabel'}
					<div class="card-base mt-4 overflow-clip" use:motionReveal={{ y: 6, duration: 0.22 }}>
						<p class="flex items-center gap-2 border-b border-line bg-surface-2 px-3 py-2 text-[12px] text-muted xl:hidden">
							<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
								<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
							Geser tabel ke samping buat lihat kuota, SKD, dan gaji.
						</p>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Area gulir tabel dapat difokuskan dengan keyboard.) -->
						<div class="overflow-x-auto focus-visible:outline-offset-[-2px]" role="region" aria-label="Tabel hasil formasi" tabindex="0">
							<table class="w-full min-w-[820px] border-separate border-spacing-0 text-left text-sm tabular-nums">
								<caption class="sr-only">
									Tabel formasi CPNS 2026, {data.hasil.pageSize} baris per halaman
								</caption>
								<thead class="bg-surface-2 text-sm text-muted">
										<tr>
											<th scope="col" class="sticky left-0 z-20 w-44 border-r border-line bg-surface-2 px-3 py-2.5 font-semibold sm:w-64">Formasi</th>
											<th scope="col" class="px-3 py-2.5 font-semibold">Jenis</th>
											<th scope="col" class="px-3 py-2.5 text-right font-semibold">Kuota</th>
											<th scope="col" class="px-3 py-2.5 text-right font-semibold">
													<a href="/tentang-data#estimasi" class="whitespace-nowrap underline decoration-brand-line underline-offset-4 hover:decoration-current">Proyeksi rasio</a>
												</th>
											<th scope="col" class="px-3 py-2.5 text-right font-semibold">SKD lulus</th>
											<th scope="col" class="px-3 py-2.5 text-right font-semibold">Gaji</th>
											<th scope="col" class="px-3 py-2.5 font-semibold">Zona</th>
										</tr>
								</thead>
								<tbody>
									{#each data.hasil.items as item (item.id)}
											<tr class="group align-top even:bg-paper hover:bg-surface-2">
												<th
													scope="row"
													class="sticky left-0 z-10 border-r border-line bg-surface px-3 py-3 text-left font-normal group-even:bg-paper group-hover:bg-surface-2"
												>
													<a
														href={hrefDetail(item.id)}
														class="block wrap-break-word font-bold leading-snug text-ink underline-offset-4 hover:text-brand-deep hover:underline"
													>
														{item.jabatan}
													</a>
													<span class="mt-1 block wrap-break-word text-[12px] font-semibold text-muted">
														{item.instansi}
													</span>
													<span class="mt-0.5 block wrap-break-word text-[12px] text-muted">
														{lokasiTabel(item.lokasi, item.instansi, item.provinsi)}
													</span>
													<div class="mt-2">
														<CompareToggle id={item.id} />
													</div>
												</th>
												<td class="px-3 py-3 text-[13px] text-muted">{labelJenis(item.jenis)}</td>
												<td class="px-3 py-3 text-right font-semibold">{angka(item.kuota)}</td>
												<td class="px-3 py-3 whitespace-nowrap text-right">
													{rasio(item.estRasio)}
													{#if item.pesaingLolos != null}
														<span class="block text-[12px] text-muted" title="Estimasi pesaing yang lolos ambang per kursi">≈ {pesaingAngka(item.pesaingLolos)} lolos ambang</span>
													{/if}
													{#if perluRentang(item)}
														<span class="block text-[12px] text-muted" title="Rentang 80%: formasi 1 kursi/rasio ekstrem, angka tunggal kurang bisa dipegang">kisaran {rasioRentang(item.estLow, item.estHigh, item.kuota).replace('1 : ', '')}</span>
													{/if}
												</td>
												<td class="px-3 py-3 whitespace-nowrap text-right">
													{rentangSkd(item.skdMin, item.skdMax)}
												</td>
												<td class="px-3 py-3 whitespace-nowrap text-right">
													{#if item.gajiMin == null && item.gajiMax == null}
														Belum tersedia
													{:else}
														{rupiahSingkat(item.gajiMin)} hingga {rupiahSingkat(item.gajiMax)}
													{/if}
												</td>
												<td class="px-3 py-3">
													<ZoneBadge zona={item.zona} ringkas />
												</td>
											</tr>
									{/each}
								</tbody>
							</table>
						</div>
						<p class="border-t border-line bg-surface-2 px-3 py-2 text-[12px] leading-relaxed text-muted">
							Klik nama jabatan buat buka detail. Tiap halaman memuat {data.hasil.pageSize} baris.
						</p>
					</div>
				{:else}
					{#key `${data.queryString}|${data.hasil.page}`}
						<div
							class="mt-4 space-y-3 pb-4"
							use:motionStagger={{ selector: '[data-motion-item]', y: 10, step: 0.04, duration: 0.32, amount: 0.02 }}
						>
							{#each data.hasil.items as item (item.id)}
								<div data-motion-item>
									<FormasiCard {item} query={data.detailQuery} />
								</div>
							{/each}
						</div>
					{/key}
				{/if}

				{#if data.hasil.totalPages > 1}
					<nav class="mt-4 border-t border-line pt-4" aria-label="Navigasi halaman">
						<div class="flex items-center justify-between gap-2">
							<button
								type="button"
								class="inline-flex min-h-10 items-center whitespace-nowrap rounded-control border border-line bg-surface px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
								disabled={data.hasil.page <= 1}
								onclick={() => halaman(data.hasil.page - 1)}
							>
								Sebelumnya
							</button>
							<span class="whitespace-nowrap text-[12px] text-muted sm:text-[13px]">
								Hal. {data.hasil.page} / {data.hasil.totalPages}
							</span>
							<button
								type="button"
								class="inline-flex min-h-10 items-center whitespace-nowrap rounded-control border border-line bg-surface px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
								disabled={!data.hasil.hasMore}
								onclick={() => halaman(data.hasil.page + 1)}
							>
								Berikutnya
							</button>
						</div>
						<div class="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
							<div class="flex items-center justify-center gap-1">
							{#each daftarHalaman(data.hasil.totalPages, data.hasil.page) as nomor, i (i)}
								{#if nomor === '…'}
									<span class="px-1 text-[13px] text-muted" aria-hidden="true">…</span>
								{:else}
									<button
										type="button"
										aria-current={nomor === data.hasil.page ? 'page' : undefined}
										class="min-h-10 min-w-8 rounded-control px-1.5 text-sm font-semibold tabular-nums transition-colors {nomor ===
										data.hasil.page
											? 'bg-brand-strong text-accent-ink'
											: 'text-muted hover:bg-paper hover:text-ink'}"
										onclick={() => halaman(nomor)}
									>
										{nomor}
									</button>
								{/if}
							{/each}
							</div>
							<form onsubmit={lompatHalaman} class="flex items-center gap-1.5">
								<label for="ke-halaman" class="text-[12px] text-muted">Ke</label>
								<input
									id="ke-halaman"
									name="ke"
									type="number"
									min="1"
									max={data.hasil.totalPages}
									value={data.hasil.page}
									inputmode="numeric"
									class="h-10 w-16 rounded-control border border-field-line bg-surface px-2 text-center text-sm text-ink focus:border-brand-strong"
								/>
								<button
									type="submit"
									class="inline-flex min-h-10 items-center whitespace-nowrap rounded-control border border-line bg-surface px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft"
								>
									Buka
								</button>
							</form>
						</div>
					</nav>
				{/if}
			{/if}
		</div>
	</div>
</div>

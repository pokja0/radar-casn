<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { onMount } from 'svelte';
	import { tanpaPenyempit } from '#lib/types';
	import { motionPress, motionReveal, motionStagger } from '#lib/motion';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import MultiSelect from '#lib/components/MultiSelect.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import FormasiCard from '#lib/components/FormasiCard.svelte';
	import {
		angka,
		judulJabatan,
		labelJenis,
		lokasiTanpaInstansi,
		HARI_REKAP_BASI,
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

	// Urutan efektif dari server (termasuk default `jarak` saat memakai lokasi perangkat).
	let sortAktif = $derived(data.sortAktif);
	let judulSeo = $derived.by(() => {
		const jurusan = data.jurusanTerpilih?.n;
		const instansi = data.instansiTunggal;
		if (jurusan) return `Formasi CPNS 2026 untuk ${jurusan}${instansi ? ` di ${instansi}` : ''} — Radar CASN`;
		if (instansi) return `Formasi CPNS 2026 ${instansi} — Radar CASN`;
		return 'Cari formasi CPNS 2026 — Radar CASN';
	});
	let deskripsiSeo = $derived(
		`Jelajahi ${angka(data.hasil.total)} formasi CPNS 2026${data.jurusanTerpilih ? ` untuk ${data.jurusanTerpilih.n}` : ''}${data.instansiTunggal ? ` di ${data.instansiTunggal}` : ''}. Filter instansi, jabatan, jurusan, dan lokasi; lihat estimasi persaingan dan SKD 2024.`
	);
	// HP: filter instansi/jabatan/provinsi/jenis dilipat supaya hasil cepat terlihat.
	let filterLainBuka = $state(false);
	let jumlahFilterLain = $derived(
		(data.q.instansi?.length ? 1 : 0) +
			(data.q.jabatan?.length ? 1 : 0) +
			(data.q.provinsi ? 1 : 0) +
			(data.q.jenis ? 1 : 0)
	);
	let kelasFilterLain = $derived(filterLainBuka || jumlahFilterLain > 0 ? '' : 'max-sm:hidden');
	let butuhLokasi = $derived(sortAktif === 'jarak' && !data.hasil.asal);
	let adaFilter = $derived(
		Boolean(
			data.q.jurusan ||
				data.q.wilayah ||
				data.q.lat != null ||
				data.q.instansi?.length ||
				data.q.jabatan?.length ||
				data.q.provinsi ||
				data.q.jenis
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

</script>

<Seo title={judulSeo} description={deskripsiSeo} path={data.kanonik} />

<div class="container-page pb-8 pt-5 sm:pt-7">
	<nav class="text-sm text-muted" aria-label="Breadcrumb">
		<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Formasi</span>
	</nav>

	<header class="mt-4 flex flex-wrap items-end justify-between gap-3">
		<div class="min-w-0">
			<h1 class="page-title">Cari formasi yang pas</h1>
			<p class="page-intro mt-2 max-w-[65ch]">
				{#if data.jurusanTerpilih}
					{angka(data.hasil.total)} formasi buat jurusan <strong class="text-ink">{data.jurusanTerpilih.n}</strong>.
				{:else}
					{angka(data.hasil.total)} formasi.
				{/if}
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
			<label for="sort" class="sr-only">Urutkan</label>
			<select
				id="sort"
				class="select-field min-h-11 w-auto max-w-full appearance-auto px-2.5 py-2 text-sm"
				value={sortAktif}
				onchange={(event) => atur('sort', event.currentTarget.value)}
			>
				<option value="lolos">Peluang lolos tertinggi</option>
				<option value="kuota">Kuota terbesar</option>
				<option value="jarak">Jarak terdekat</option>
			</select>
			<ShareButton
				title="Formasi CPNS 2026 — Radar CASN"
				text={`Jelajahi ${angka(data.hasil.total)} formasi CPNS 2026 di Radar CASN.`}
				kompak
			/>
		</div>
	</header>

	<section class="mt-5 rounded-card border border-line bg-cream p-3 sm:p-5" aria-label="Jurusan, lokasi, instansi, dan jabatan">
		<div class="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 xl:grid-cols-3">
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
						class="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-[12px] font-semibold text-brand-deep underline-offset-4 hover:underline disabled:opacity-50"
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
			{#if jumlahFilterLain === 0}
				<button
					type="button"
					class="col-span-2 inline-flex min-h-11 items-center justify-between rounded-control border border-field-line bg-surface px-3 text-sm font-semibold text-ink sm:hidden"
					aria-expanded={filterLainBuka}
					onclick={() => (filterLainBuka = !filterLainBuka)}
				>
					Filter instansi, jabatan, provinsi
					<span aria-hidden="true">{filterLainBuka ? '−' : '+'}</span>
				</button>
			{/if}
			<div class="min-w-0 {kelasFilterLain}">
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
			<div class="select-end min-w-0 {kelasFilterLain}">
				<span class="field-label flex min-h-8 flex-wrap items-center gap-x-1">Jabatan <span class="font-normal text-muted">(maks. 4)</span></span>
				<MultiSelect
					options={data.opsi.jabatan.map((jabatan) => ({ value: jabatan, label: judulJabatan(jabatan) }))}
					values={data.q.jabatan ?? []}
					placeholder="Semua jabatan"
					searchLabel="Cari jabatan…"
					onchange={(values) => aturBanyak('jabatan', values)}
				/>
			</div>
			<div class="min-w-0 {kelasFilterLain}">
				<label for="filter-provinsi" class="field-label flex min-h-8 items-center">Provinsi</label>
				<select
					id="filter-provinsi"
					class="select-field appearance-auto text-sm"
					value={data.q.provinsi ?? ''}
					onchange={(event) => atur('provinsi', event.currentTarget.value)}
				>
					<option value="">Semua provinsi</option>
					{#each data.options.provinsi as provinsi (provinsi)}
						<option value={provinsi}>{provinsi === 'NASIONAL' ? 'Nasional (kantor pusat)' : provinsi}</option>
					{/each}
				</select>
			</div>
			<div class="min-w-0 {kelasFilterLain}">
				<label for="filter-jenis" class="field-label flex min-h-8 items-center">Jenis formasi</label>
				<select
					id="filter-jenis"
					class="select-field appearance-auto text-sm"
					value={data.q.jenis ?? ''}
					onchange={(event) => atur('jenis', event.currentTarget.value)}
				>
					<option value="">Semua jenis</option>
					{#each data.options.jenis as jenis (jenis)}
						<option value={jenis}>{labelJenis(jenis)}</option>
					{/each}
				</select>
			</div>
		</div>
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

	<div class="mt-6 min-w-0">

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
						class="min-w-0 flex-1 self-stretch bg-transparent py-2 text-base text-ink placeholder:text-muted focus:outline-none"
					/>
					{#if cariTeks}
						<button
							type="button"
							onclick={hapusCari}
							class="-my-1 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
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
							class="ml-1 inline-flex min-h-11 items-center font-semibold text-brand-deep hover:underline"
						>
							Reset filter
						</button>
					{/if}
				</p>
			</div>

			<p class="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">
				Zona &amp; peluang lolos adalah estimasi{data.rekap ? ` (data pelamar BKN per ${waktuWib(data.rekap.waktu)})` : ''}, bukan jaminan.
				<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">Cara hitung</a>
				{#if data.rekap?.hari != null && data.rekap.hari > HARI_REKAP_BASI}
					<span class="mt-1 block text-ochre">Rekap BKN sudah {data.rekap.hari} hari lalu; pelamar sebenarnya kemungkinan lebih banyak.</span>
				{/if}
				{#if sortAktif === 'lolos' && tanpaPenyempit(data.q)}
					<span class="mt-1 block">Tip: pilih jurusan atau instansi biar urutannya lebih pas.</span>
				{/if}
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

				{#if data.hasil.totalPages > 1}
					<nav class="mt-4 border-t border-line pt-4" aria-label="Navigasi halaman">
						<div class="flex items-center justify-between gap-2">
							<button
								type="button"
								class="inline-flex min-h-11 items-center whitespace-nowrap rounded-control border border-line bg-surface px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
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
								class="inline-flex min-h-11 items-center whitespace-nowrap rounded-control border border-line bg-surface px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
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
										class="min-h-11 min-w-11 rounded-control px-1.5 text-sm font-semibold tabular-nums transition-colors {nomor ===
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
						</div>
					</nav>
				{/if}
			{/if}
	</div>
</div>

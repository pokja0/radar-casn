<script lang="ts">
	import { goto } from '$app/navigation';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { motionCount, motionGrow, motionHero, motionLift, motionPress, motionReveal, motionStagger, motionWave } from '#lib/motion';
	import { AMBANG_ZONA, HARI_REKAP_BASI, angka, angka1, angkaEstimasi, labelJenis, persen, rasio, waktuWib } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface Pilihan {
		value: string;
		label: string;
	}

	let jurusan = $state<Pilihan | null>(null);
	let wilayah = $state<Pilihan | null>(null);
	let errorJurusan = $state('');

	function cari(event: SubmitEvent) {
		event.preventDefault();
		if (!jurusan) {
			errorJurusan = 'Pilih jurusan dari daftar, ya.';
			document.getElementById('cari-jurusan')?.focus();
			return;
		}
		errorJurusan = '';
		const params = new URLSearchParams();
		params.set('jurusan', jurusan.value);
		if (wilayah) params.set('wilayah', wilayah.value);
		goto(`/formasi?${params.toString()}`);
	}

	const WARNA_JENIS: Record<string, string> = {
		UMUM: 'var(--color-brand)',
		'PUTRA/PUTRI PAPUA': 'var(--color-sun-strong)',
		'PENYANDANG DISABILITAS': 'var(--color-lilac)',
		'LULUSAN TERBAIK': 'var(--color-mint)'
	};
	let totalJenis = $derived(data.jenis.reduce((total, item) => total + item.formasi, 0));

	let zonaList = $derived.by(() => {
		const daftar = [
			{ label: `Pesaing sedikit (<${AMBANG_ZONA.longgar} per kursi)`, nilai: data.zona.tinggi, kelas: 'bg-mint' },
			{ label: `Pesaing cukup banyak (${AMBANG_ZONA.longgar}–${AMBANG_ZONA.ketat})`, nilai: data.zona.sedang, kelas: 'bg-sun-strong' },
			{ label: `Pesaing banyak (≥${AMBANG_ZONA.ketat} per kursi)`, nilai: data.zona.ketat, kelas: 'bg-coral' },
			{ label: 'Belum ada estimasi', nilai: data.zona.belum ?? 0, kelas: 'bg-sand-strong' }
		].filter((item) => item.nilai > 0);
		const total = daftar.reduce((acc, item) => acc + item.nilai, 0);
		return daftar.map((item) => ({ ...item, porsi: total > 0 ? item.nilai / total : 0 }));
	});

	const statistik = $derived([
		{ label: 'Kursi', ikon: 'kursi', nilai: data.ringkas.kuota, ket: 'kursi menunggu diisi', tile: 'bg-sun text-ink' },
		{ label: 'Formasi', ikon: 'formasi', nilai: data.ringkas.formasi, ket: 'tayang di SSCASN', tile: 'bg-brand-soft text-brand-deep' },
		{ label: 'Instansi', ikon: 'instansi', nilai: data.ringkas.instansi, ket: 'pusat & lembaga', tile: 'bg-mint-soft text-mint-ink' },
		{ label: 'Jurusan', ikon: 'jurusan', nilai: data.ringkas.jurusan, ket: 'sudah dipetakan', tile: 'bg-brick-soft text-brick' }
	] as const);
</script>

<Seo
	title={`${data.ringkas.formasi.toLocaleString('id-ID')} formasi CPNS 2026 — Radar CASN`}
	description={`Jelajahi ${angka(data.ringkas.formasi)} formasi CPNS 2026 dari ${angka(data.ringkas.instansi)} instansi. Cek estimasi persaingan, SKD 2024, dan bandingkan formasi.`}
	path="/"
/>

<section class="home-hero relative isolate border-b border-line bg-paper" aria-labelledby="judul-beranda" use:motionHero>
	<div class="pointer-events-none absolute inset-0 overflow-clip" aria-hidden="true">
		<div class="home-wash absolute inset-y-0 right-0 w-4/5 bg-cream lg:w-3/5"></div>
		<svg viewBox="0 0 600 520" class="absolute -top-10 -right-40 w-[30rem] sm:-right-24 sm:w-[38rem] lg:-top-6 lg:right-[2%] lg:w-[46rem]" fill="none">
			<g data-hero-shape><circle cx="430" cy="150" r="118" fill="var(--color-sun)" /></g>
			<g data-hero-shape>
				<circle cx="430" cy="150" r="170" stroke="var(--color-brand-line)" stroke-width="2" stroke-dasharray="4 10" stroke-linecap="round" />
			</g>
			<g data-hero-shape class="max-sm:hidden"><path d="M118 360c34-62 112-70 150-22-46 50-112 66-150 22Z" fill="var(--color-mint)" opacity=".85" /></g>
			<g data-hero-shape class="max-sm:hidden"><circle cx="560" cy="380" r="22" fill="var(--color-coral)" /></g>
			<g data-hero-shape><rect x="250" y="40" width="34" height="34" rx="9" transform="rotate(18 267 57)" fill="var(--color-brand)" /></g>
		</svg>
	</div>
	<div class="container-page relative grid items-center gap-6 pt-8 pb-10 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:py-18">
		<div class="min-w-0">
			<h1 id="judul-beranda" class="font-heading text-hero leading-[1.06] font-black tracking-[-0.045em]">
				<span class="block overflow-clip pb-[0.06em]"><span class="block" data-hero-line>Temukan formasi</span></span>
				<span class="block overflow-clip pb-[0.06em]"><span class="block" data-hero-line><span class="stabilo" data-hero-stabilo>CPNS 2026</span></span></span>
				<span class="block overflow-clip pb-[0.06em]"><span class="block text-brand-strong" data-hero-line>yang pas buatmu</span></span>
			</h1>
			<p class="mt-4 max-w-[40ch] text-base leading-relaxed text-muted sm:mt-6 sm:text-lg" data-hero-fade>
				Mulai dari jurusanmu, lalu cek kuota, <a href="/tentang-data" class="font-semibold text-ink underline decoration-sun decoration-2 underline-offset-4 hover:text-brand-deep">estimasi persaingan</a>, dan skor SKD acuan.
			</p>
			<div class="mt-3 flex flex-wrap gap-x-4 gap-y-0.5 text-sm sm:mt-6 sm:gap-x-6" data-hero-fade>
				<a href="/formasi" class="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-semibold text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">
					<Icon nama="formasi" class="size-4 shrink-0" />
					Jelajahi semua formasi
				</a>
				<a href="/formasi?tampilan=tabel" class="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-semibold text-brand-deep underline decoration-brand-line underline-offset-4 hover:decoration-current">
					<Icon nama="tabel" class="size-4 shrink-0" />
					Lihat tabel lengkap
				</a>
			</div>
		</div>

		<div class="relative min-w-0" data-hero-card>
			<form onsubmit={cari} class="home-search-panel relative min-w-0 rounded-card border border-line bg-surface p-4 sm:p-7" aria-labelledby="judul-pencarian">
				<div class="flex items-center gap-3 pb-3 sm:pb-4">
					<span class="grid size-11 shrink-0 place-items-center rounded-control bg-sun text-ink">
						<Icon nama="radar" class="size-6" />
					</span>
					<div class="min-w-0">
						<h2 id="judul-pencarian" class="text-lg font-extrabold sm:text-xl">Cari lewat jurusan</h2>
						<p class="text-sm text-muted">Dua langkah, langsung kelihatan peluangmu.</p>
					</div>
				</div>
				<div class="grid gap-3">
					<div class="min-w-0">
						<label for="cari-jurusan" class="field-label">Jurusan kamu</label>
						<Autocomplete
							id="cari-jurusan"
							tipe="jurusan"
							placeholder="Contoh: Akuntansi"
							onselect={(opsi) => {
								jurusan = opsi;
								errorJurusan = '';
							}}
						/>
						{#if errorJurusan}
							<p class="mt-2 text-sm font-semibold text-brick" role="alert">{errorJurusan}</p>
						{/if}
					</div>
					<div class="min-w-0">
						<label for="cari-wilayah" class="field-label">
							Lokasi kamu <span class="font-normal text-muted">(opsional)</span>
						</label>
						<Autocomplete
							id="cari-wilayah"
							tipe="wilayah"
							placeholder="Contoh: Surabaya"
							onselect={(opsi) => (wilayah = opsi)}
						/>
					</div>
					<button type="submit" class="btn-primary mt-1 min-h-12 w-full px-7 sm:w-auto sm:justify-self-start" use:motionPress>
						<Icon nama="cari" class="size-4 shrink-0" />
						Cari formasi
					</button>
				</div>
				<p class="mt-3 text-sm leading-relaxed text-muted">
					Pilih jurusan dari saran yang muncul. Tambahin lokasi kalau mau urutkan dari yang terdekat.
				</p>
			</form>
		</div>
	</div>
</section>

<section class="container-page py-8 sm:py-12" aria-labelledby="judul-angka">
	<div class="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
		<h2 id="judul-angka" class="text-section font-extrabold tracking-tight">CPNS 2026 dalam angka</h2>
		<a href="/formasi?tampilan=tabel" class="text-sm font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">
			Buka tabel lengkap
		</a>
	</div>
	<dl class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" use:motionStagger>
		{#each statistik as item (item.label)}
			<div class="card-base min-w-0 px-4 py-4 sm:px-5 sm:py-5 {item.label === 'Kursi' ? 'border-sun-line bg-field' : ''}" data-motion-item>
				<dt class="flex items-center gap-2.5 text-sm font-semibold">
					<span class="grid size-9 shrink-0 place-items-center rounded-control {item.tile}">
						<Icon nama={item.ikon} class="size-5" />
					</span>
					{item.label}
				</dt>
				<dd class="mt-3 font-heading text-3xl leading-none font-black tracking-tight tabular-nums sm:text-4xl" use:motionCount={{ nilai: item.nilai }}>
					{angka(item.nilai)}
				</dd>
				<dd class="mt-2 text-sm text-muted">{item.ket}</dd>
			</div>
		{/each}
	</dl>
	<p class="mt-4 text-sm leading-relaxed text-muted">
		Data resmi SSCASN BKN. Estimasi mengikuti <a href="/tentang-data" class="font-semibold text-brand-deep hover:underline">metodologi terbuka</a>. Data Non-PII, tanpa data pelamar.
	</p>
</section>

<section class="border-y border-line bg-surface" aria-labelledby="judul-kuota">
	<div class="container-page grid min-w-0 gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
		<div class="min-w-0">
			<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<h2 id="judul-kuota" class="text-section font-extrabold tracking-tight">Kuota terbesar</h2>
				<a href="/instansi" class="text-sm font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">Semua instansi</a>
			</div>
			<p class="mt-1 text-sm text-muted">6 instansi dengan kursi terbanyak.</p>
			<ul class="mt-4 border-t border-line" use:motionStagger>
				{#each data.instansi as inst, i (inst.slug)}
					{@const bagianKursi = inst.kuota / data.ringkas.kuota * 100}
					<li class="border-b border-line" data-motion-item>
						<a href={`/formasi?instansi=${inst.slug}`} class="group block py-3">
							<div class="flex items-baseline justify-between gap-3">
								<span class="min-w-0 text-sm font-semibold group-hover:text-brand-deep group-hover:underline">{inst.nama}</span>
								<span class="shrink-0 text-base font-extrabold tabular-nums">{angka(inst.kuota)}</span>
							</div>
							<div class="mt-2 h-2 overflow-clip rounded-full bg-surface-2" aria-hidden="true">
								<div class="bar-grow h-full rounded-full {i === 0 ? 'bg-sun-strong' : 'bg-brand'}" style:width={`${bagianKursi}%`} use:motionGrow={{ delay: i * 0.035 }}></div>
							</div>
							<div class="mt-1 flex items-center justify-between gap-2 text-[12px] text-muted tabular-nums">
								<span>{angka(inst.formasi)} formasi</span>
								<span>{persen(bagianKursi)} dari kursi</span>
							</div>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		<div class="min-w-0 border-t border-line pt-7 lg:border-t-0 lg:border-s lg:ps-8 lg:pt-0">
			<section aria-labelledby="judul-jenis">
				<h2 id="judul-jenis" class="text-xl font-extrabold sm:text-2xl">Komposisi jenis formasi</h2>
				<p class="mt-1 text-sm text-muted">Porsi dari {angka(totalJenis)} formasi.</p>
				<div class="bar-grow mt-4 flex h-3 gap-0.5 overflow-clip rounded-full bg-surface-2" aria-hidden="true" use:motionGrow>
					{#each data.jenis as item (item.jenis)}
						<div
							style:flex-grow={item.formasi}
							style:background={WARNA_JENIS[item.jenis] ?? 'var(--color-muted)'}
						></div>
					{/each}
				</div>
				<dl class="mt-2">
					{#each data.jenis as item (item.jenis)}
						<div class="flex items-baseline justify-between gap-2 border-b border-line py-2.5 text-sm">
							<dt class="flex min-w-0 items-center gap-2">
								<span class="size-3 shrink-0 rounded-full" style:background={WARNA_JENIS[item.jenis] ?? 'var(--color-muted)'} aria-hidden="true"></span>
								{labelJenis(item.jenis)}
							</dt>
							<dd class="shrink-0 font-semibold tabular-nums">
								{angka(item.formasi)} <span class="ms-1 text-[12px] font-medium text-muted">{persen(totalJenis ? item.formasi / totalJenis * 100 : 0)}</span>
							</dd>
						</div>
					{/each}
				</dl>
			</section>

			<section class="mt-6 rounded-card border border-mint-line bg-mint-soft p-4 sm:p-5" aria-labelledby="judul-cakupan" use:motionReveal>
				<h2 id="judul-cakupan" class="flex items-center gap-2 text-lg font-extrabold">
					<Icon nama="data" class="size-5 shrink-0 text-mint-ink" />
					Cakupan data
				</h2>
				<p class="mt-1 text-sm text-muted">Kursi resmi yang sudah tayang di API.</p>
				<p class="mt-2 font-heading text-3xl font-black tracking-tight text-mint-ink tabular-nums"><span use:motionCount={{ nilai: data.ringkas.resmi.cakupan, desimal: 1 }}>{angka1(data.ringkas.resmi.cakupan)}</span>%</p>
				<p class="mt-1 text-sm text-muted">
					{angka(data.ringkas.kuota)} dari {angka(data.ringkas.resmi.kuota)} kursi resmi.
				</p>
				{#if data.ringkas.resmi.belumTayang.length > 0}
					<p class="mt-3 border-t border-mint-line pt-3 text-sm leading-relaxed text-muted">
						<strong class="text-ink">{new Intl.ListFormat('id-ID').format(data.ringkas.resmi.belumTayang)}</strong>
						belum tayang di SSCASN.
					</p>
				{/if}
			</section>
		</div>
	</div>
</section>

{#if data.pelamar}
	{@const p = data.pelamar}
	<section class="container-page pt-8 sm:pt-12" aria-labelledby="judul-pelamar">
		<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
			<h2 id="judul-pelamar" class="text-section font-extrabold tracking-tight">Radar pelamar</h2>
			<span class="text-sm text-muted">Rekap BKN {waktuWib(p.waktu)}</span>
		</div>
		<p class="mt-1 max-w-[65ch] text-sm leading-relaxed text-muted">
			Bukan tebakan lagi: ini jumlah orang yang sudah memilih formasi menurut BKN. Pendaftaran ditutup {waktuWib(p.tutup)}.
		</p>
		{#if p.hari != null && p.hari > HARI_REKAP_BASI}
			<p class="mt-2 max-w-[65ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
				<strong>Data pelamar per {waktuWib(p.waktu)}</strong> ({p.hari} hari lalu). BKN belum merilis rekap yang lebih baru,
				jadi jumlah pelamar sebenarnya kemungkinan sudah lebih tinggi. Proyeksi saat ditutup sudah memperhitungkan sisa waktu.
			</p>
		{/if}
		{#if p.rekapTipis.length > 0}
			<p class="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">
				<strong class="text-ink">Data rekap tipis:</strong> {new Intl.ListFormat('id-ID').format(p.rekapTipis)} baru
				muncul di satu rilis BKN, jadi proyeksinya masih banyak bersandar pada model histori.
			</p>
		{/if}
		<dl class="mt-4 grid gap-px overflow-clip rounded-card border border-line bg-line sm:grid-cols-3">
			<div class="bg-cream p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Pelamar saat ini</dt>
				<dd class="mt-1 text-2xl font-black tabular-nums">{angka(p.total)}</dd>
				<dd class="mt-1 text-sm text-muted">{angka(p.submit)} sudah submit ({persen(p.total ? (p.submit / p.total) * 100 : 0)})</dd>
			</div>
			<div class="bg-field p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Proyeksi saat ditutup</dt>
				<dd class="mt-1 text-2xl font-black tabular-nums">≈ {angkaEstimasi(p.proyeksi)}</dd>
				<dd class="mt-1 text-sm text-muted">Kemungkinan besar {angkaEstimasi(p.proyeksiLow)}–{angkaEstimasi(p.proyeksiHigh)}</dd>
			</div>
			<div class="bg-cream p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Tebakan sebelum ada data</dt>
				<dd class="mt-1 text-2xl font-black tabular-nums text-muted">≈ {angkaEstimasi(p.priorTotal)}</dd>
				<dd class="mt-1 text-sm text-muted">Model histori saja. Data nyata menggeser semua proyeksi.</dd>
			</div>
		</dl>
		<div class="mt-5 grid gap-6 sm:grid-cols-2">
			{#each [{ judul: 'Paling ramai sekarang', daftar: p.teramai }, { judul: 'Paling sepi sekarang', daftar: p.tersepi }] as kolom (kolom.judul)}
				<div class="min-w-0">
					<h3 class="text-base font-extrabold">{kolom.judul}</h3>
					<ul class="mt-2 border-t border-line">
						{#each kolom.daftar as inst (inst.slug)}
							<li class="border-b border-line">
								<a href={`/formasi?instansi=${inst.slug}`} class="flex items-baseline justify-between gap-3 py-2.5 text-sm hover:text-brand-deep">
									<span class="min-w-0 font-semibold hover:underline">{inst.nama}</span>
									<span class="shrink-0 font-bold tabular-nums">{rasio(inst.rasioKini)}</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
		<p class="mt-3 text-sm text-muted">
			Rasio = pelamar per kursi saat ini dan masih akan naik sampai pendaftaran ditutup.
			<a href="/instansi" class="font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">Lihat semua instansi</a>
		</p>
	</section>
{/if}

<section class="container-page py-8 sm:py-12" aria-labelledby="judul-zona">
	<div class="grid gap-5 rounded-card border border-sun-line bg-field p-4 sm:p-7 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12" use:motionReveal>
		<div>
			<h2 id="judul-zona" class="flex items-center gap-2.5 text-section font-extrabold tracking-tight">
				<span class="grid size-11 shrink-0 place-items-center rounded-control bg-sun text-ink sm:size-13" use:motionWave><Icon nama="radar" class="size-6 sm:size-7" /></span>
				Zona persaingan
			</h2>
			<p class="mt-1 text-base text-muted">Dari proyeksi pelamar per kursi tiap formasi, sudah memakai data pelamar BKN.</p>
			<a href="/tentang-data#estimasi" class="mt-2 inline-block text-sm font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">Cara hitungnya</a>
		</div>
		<div class="min-w-0">
			<div class="bar-grow flex h-4 gap-0.5 overflow-clip rounded-full bg-surface" aria-hidden="true" use:motionGrow>
				{#each zonaList as z (z.label)}
					<div class="{z.kelas}" style:width={`${z.porsi * 100}%`}></div>
				{/each}
			</div>
			<dl class="mt-2 divide-y divide-sun-line">
				{#each zonaList as z (z.label)}
					<div class="flex items-baseline justify-between gap-3 py-2.5 text-sm">
						<dt class="flex items-center gap-2 font-semibold">
							<span class="size-3 shrink-0 rounded-full {z.kelas}" aria-hidden="true"></span>{z.label}
						</dt>
						<dd class="font-bold tabular-nums">
							{angka(z.nilai)} <span class="ms-1 text-[12px] font-medium text-muted">({persen(z.porsi * 100)})</span>
						</dd>
					</div>
				{/each}
			</dl>
		</div>
	</div>
	<p class="mt-5 border-t border-line pt-3 text-sm leading-relaxed text-muted">
		Formasi bersumber dari SSCASN BKN. Histori 2021/2024 bersumber dari pengumuman resmi instansi.
		<a href="/tentang-data#sumber" class="font-semibold text-brand-deep hover:underline">Lihat detail sumber</a>
	</p>
</section>

<section class="border-y border-line bg-surface-2" aria-labelledby="judul-jurusan">
	<div class="container-page py-8 sm:py-12">
		<div class="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
			<h2 id="judul-jurusan" class="text-section font-extrabold tracking-tight">Jurusan dengan formasi terbanyak</h2>
			<a href="/formasi" class="text-sm font-semibold text-brand-deep underline underline-offset-4 hover:text-ink">Lihat semua</a>
		</div>
		<ul class="mt-4 grid sm:grid-cols-2 sm:gap-x-8" use:motionStagger>
			{#each data.populer as j (j.s)}
				<li class="border-b border-line" data-motion-item>
					<a href="/formasi?jurusan={j.s}" class="flex min-h-11 items-center justify-between gap-x-4 py-2 text-sm font-semibold hover:text-brand-deep hover:underline">
						<span>{j.n}</span>
						<span class="shrink-0 rounded-full bg-surface px-2.5 py-0.5 text-brand-deep tabular-nums">{angka(j.c)}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="container-page pt-8 sm:pt-12" aria-labelledby="judul-langkah">
	<h2 id="judul-langkah" class="text-section font-extrabold tracking-tight">Susun pilihanmu</h2>
	<div class="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4" use:motionStagger>
		<a href="/instansi" class="lift grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-card border border-line bg-surface p-4 shadow-soft sm:p-6" data-motion-item use:motionLift>
			<span class="grid size-11 place-items-center rounded-control bg-mint-soft text-mint-ink"><Icon nama="instansi" class="size-6" /></span>
			<span>
				<span class="block text-base font-extrabold sm:text-lg">Lihat per instansi</span>
				<span class="mt-1 block text-sm leading-relaxed text-muted">Telusuri kuota, kursi terisi, dan estimasi pendapatan di {data.ringkas.instansi} instansi.</span>
			</span>
		</a>
		<a href="/bandingkan" class="lift grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-card border border-brand-line bg-brand-soft p-4 shadow-soft sm:p-6" data-motion-item use:motionLift>
			<span class="grid size-11 place-items-center rounded-control bg-brand-strong text-accent-ink"><Icon nama="bandingkan" class="size-6" /></span>
			<span>
				<span class="block text-base font-extrabold sm:text-lg">Bandingkan 2 sampai 4 formasi</span>
				<span class="mt-1 block text-sm leading-relaxed text-muted">Tandai pilihanmu di daftar formasi, lalu lihat kuota dan SKD acuan berdampingan.</span>
			</span>
		</a>
	</div>
</section>

<section class="container-page mt-5 sm:mt-7">
	<div class="rounded-card border border-brand-line bg-surface-2 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6" use:motionReveal>
		<div>
			<h2 class="text-lg font-extrabold">Proyeksi, bukan ramalan</h2>
			<p class="mt-1 max-w-prose text-sm leading-relaxed text-muted">
				Proyeksi rasio memadukan histori 2021 sampai 2024 dengan rekap pelamar BKN yang terus
				diperbarui. Skor SKD acuan berasal dari peserta lulus akhir 2024. Anggap aja kompas, bukan vonis. Tetap cek pengumuman resmi SSCASN sebelum mendaftar.
			</p>
		</div>
		<a href="/tentang-data" class="btn-secondary mt-4 shrink-0 text-sm sm:mt-0">Baca metodologi</a>
	</div>
</section>

<style>
	.home-wash {
		clip-path: polygon(23% 0, 100% 0, 100% 100%, 0 100%);
	}

	.home-search-panel {
		box-shadow: var(--shadow-lift);
	}
</style>

<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import { motionGrow } from '#lib/motion';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		ambangBatas,
		angka,
		angka1,
		judulJabatan,
		labelJenis,
		lokasiTanpaInstansi,
		persen,
		estimasi,
		rasio,
		rentangEstimasi,
		rentangSkd,
		rupiahRentang,
		HARI_REKAP_BASI,
		perluRentang,
		pesaingAngka,
		rasioRentang,
		tantanganSkd,
		waktuWib,
		zonaArti
	} from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const jabatan = $derived(judulJabatan(data.formasi.jabatan));

	const f = $derived(data.formasi);
	const d = $derived(data.detail);
	const bagianLokasi = $derived(lokasiTanpaInstansi(f.lokasi, f.instansi));
	const lokasiTampil = $derived(
		bagianLokasi.length > 0
			? bagianLokasi
			: [f.provinsi === 'NASIONAL' ? 'Penempatan nasional' : f.provinsi]
	);
	const normalJurusan = (nama: string) => nama.toUpperCase().replace(/[^A-Z0-9]+/g, '');
	const kualifikasiAsli = $derived(
		(d.kualifikasi ?? '')
			.split('|')
			.map((item) => item.trim())
			.filter(Boolean)
	);
	/** Teks kualifikasi yang cocok dengan jurusan terpilih (?jurusan=), untuk badge. */
	const jurusanUtama = $derived.by(() => {
		const utama = data.jurusanUtama;
		if (!utama || kualifikasiAsli.length === 0) return null;
		const kunci = normalJurusan(utama.n);
		return kualifikasiAsli.find((k) => normalJurusan(k) === kunci) ?? utama.n;
	});
	// Jurusan terpilih selalu di depan; sisanya urutan asli SSCASN.
	const kualifikasi = $derived(
		jurusanUtama ? [jurusanUtama, ...kualifikasiAsli.filter((k) => k !== jurusanUtama)] : kualifikasiAsli
	);

	const pg = $derived(ambangBatas(f.jenis));

	let gajiStat = $derived(
		f.gajiMin == null
			? 'Belum tersedia'
			: `Rp${angka1(f.gajiMin / 1e6)}–${angka1((f.gajiMax ?? f.gajiMin) / 1e6)} jt`
	);

	let bar = $derived([
		{ label: 'SKD minimum lulus akhir', nilai: f.skdMin, warna: 'bg-sand-strong' },
		{ label: 'Median lulus akhir', nilai: f.skdMed, warna: 'bg-brand-strong' },
		{ label: 'SKD maksimum lulus akhir', nilai: f.skdMax, warna: 'bg-brand' },
		{ label: 'Ambang batas total', nilai: pg.total, warna: 'bg-ink' }
	]);

	const skala = 550;
	const inst = $derived(data.instansi);
	const skdTipis = $derived(f.skdN != null && f.skdN < 5);
	const pakaiRentang = $derived(perluRentang(f));
	const fillJabatan = $derived(d.jabFill24 ?? f.fill24);
	const skdJadiTantangan = $derived(tantanganSkd(fillJabatan, d.jabRasio24 ?? f.rasio24));
	const rekapBasi = $derived(data.rekapHari != null && data.rekapHari > HARI_REKAP_BASI);
</script>

<Seo
	title={`${jabatan} — ${f.instansi} | Radar CASN`}
	description={`${jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, ${f.zona === 'belum' ? 'belum ada estimasi pelamar' : `estimasi rasio ${rasio(f.estRasio)}`}${f.skdMin != null ? `, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}` : ''}.`}
	path={`/formasi/${f.id}`}
/>

<div class="border-b border-line bg-surface">
	<div class="container-page pt-5 pb-7 sm:pt-7 sm:pb-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Formasi</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Detail</span>
		</nav>

		{#if data.tautanLama.length}
			<details class="mt-3 rounded-control bg-ochre-soft px-3 text-sm">
				<summary class="min-h-11 cursor-pointer py-3 font-semibold">Membuka tautan dari sebelum 7 Desember? Cek formasi asalnya</summary>
				<ul class="divide-y divide-line pb-2">{#each data.tautanLama as lama (lama.id)}
					<li>
						<a class="block min-h-11 py-2.5 hover:underline" href={'/formasi/' + lama.id + (data.kembali ? '?' + data.kembali : '')}>
							<strong class="block text-brand-deep">{judulJabatan(lama.jabatan)} ({labelJenis(lama.jenis)})</strong>
							<span class="block text-muted">{lama.instansi}, {lokasiTanpaInstansi(lama.lokasi, lama.instansi).join(', ') || 'Penempatan instansi'}</span>
						</a>
					</li>
				{/each}</ul>
			</details>
		{/if}

		<div class="mt-5 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
			<div class="min-w-0">
				<h1 class="page-title max-w-4xl text-3xl font-black leading-tight wrap-break-word sm:text-5xl">
					{jabatan}
				</h1>
				<p class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-muted">
					{#if data.instansi}
						<a href="/instansi?instansi={data.instansi.slug}&formasi={f.id}" class="-my-2.5 inline-block py-2.5 font-semibold text-ink underline decoration-line underline-offset-4 hover:text-brand-deep">
							{f.instansi}
						</a>
					{:else}
						<span class="font-semibold text-ink">{f.instansi}</span>
					{/if}
					<span class="inline-flex items-center gap-1.5">
						<Icon nama="lokasi" class="size-4 shrink-0 text-brand" />
						{f.provinsi === 'NASIONAL' ? 'Penempatan nasional' : f.provinsi}
					</span>
				</p>
				<div class="mt-4 flex flex-wrap items-center gap-2">
					<ZoneBadge zona={f.zona} />
					<span class="chip">{labelJenis(f.jenis)}</span>
					{#if f.str}<span class="chip">Butuh STR</span>{/if}
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<CompareToggle id={f.id} />
				<ShareButton
					title={`${jabatan} — ${f.instansi} | Radar CASN`}
					text={`Cek formasi ${jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}.`}
				/>
			</div>
		</div>
	</div>
</div>

<div class="container-page pt-6 sm:pt-8">
	<dl class="grid grid-cols-2 gap-px overflow-clip rounded-card border border-line bg-line lg:grid-cols-5" aria-label="Ringkasan cepat">
		{#each [
			{ label: 'Kuota', nilai: angka(f.kuota) },
			{
				label: 'Estimasi rasio',
				nilai: f.zona === 'belum' ? 'Belum ada' : pakaiRentang ? rasioRentang(f.estLow, f.estHigh, f.kuota) : rasio(f.estRasio)
			},
			{ label: 'Pesaing lolos ambang/kursi', nilai: f.pesaingLolos == null ? 'Belum ada' : `≈ ${pesaingAngka(f.pesaingLolos)}` },
			{ label: 'SKD lulus akhir', nilai: rentangSkd(f.skdMin, f.skdMax) },
			{ label: 'Gaji', nilai: gajiStat }
		] as stat (stat.label)}
			<div class="min-w-0 bg-cream p-4 first:bg-field last:col-span-full sm:px-5 sm:py-5 lg:last:col-span-1">
				<dt class="text-sm font-semibold text-muted">{stat.label}</dt>
				<dd class="mt-1 text-xl font-bold wrap-break-word tabular-nums sm:text-2xl">{stat.nilai}</dd>
			</div>
		{/each}
	</dl>

	<div class="mt-7 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.43fr)] lg:items-start">
		<div class="min-w-0 divide-y divide-line">
			<section class="pt-2 pb-6 sm:pb-8">
				<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Siapa yang boleh daftar?</h2>
				{#if kualifikasi.length === 0}
					<p class="mt-4 max-w-[56ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
						<strong>Kualifikasi belum tersedia.</strong> Data SSCASN untuk formasi ini belum memuat daftar jurusan,
						jadi formasi ini tidak muncul saat kamu mencari lewat jurusan. Cek langsung syaratnya di SSCASN BKN.
					</p>
				{:else}
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted sm:text-base">
						Ada {angka(f.jmlJurusan)} jurusan yang diterima. Cek daftar di bawah, siapa tahu jurusanmu masuk.
					</p>
					<ul class="mt-4 flex flex-wrap gap-2">
						{#each kualifikasi.slice(0, 10) as syarat, i (i)}
							{#if syarat === jurusanUtama}
								<li class="min-w-0 rounded-lg border border-peluang-line bg-peluang-soft px-3 py-2 text-sm font-semibold wrap-break-word text-ink">
									{syarat}
									<span class="sr-only"> (jurusan pilihanmu)</span>
								</li>
							{:else}
								<li class="min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium wrap-break-word text-muted">
									{syarat}
								</li>
							{/if}
						{/each}
					</ul>
					{#if kualifikasi.length > 10}
						<details class="mt-3">
							<summary class="inline-flex min-h-11 w-fit cursor-pointer items-center text-sm font-semibold text-brand-deep hover:underline active:text-ink">
								lainnya (+{kualifikasi.length - 10})
							</summary>
							<ul class="mt-2 flex flex-wrap gap-2">
								{#each kualifikasi.slice(10) as syarat, i (i)}
									<li class="min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm wrap-break-word text-muted">
										{syarat}
									</li>
								{/each}
							</ul>
						</details>
					{/if}
				{/if}
			</section>

			<section class="py-6 sm:py-8">
				<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Nanti ditempatkan di mana?</h2>
				<ul class="mt-4 divide-y divide-line border-y border-line">
					{#each lokasiTampil as lokasi, i (i)}
						<li class="py-2.5 text-sm leading-relaxed wrap-break-word text-ink sm:text-base">{lokasi}</li>
					{/each}
				</ul>
			</section>

			<section class="py-6 sm:py-8">
				<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
					<h2 class="text-xl font-bold tracking-tight sm:text-2xl">SKD-nya harus seberapa tinggi?</h2>
					<span class="text-sm font-semibold text-muted">Acuan 2024</span>
				</div>
				<dl class="mt-5 grid gap-4 rounded-card bg-surface-2 p-4 sm:p-5">
					{#each bar as item (item.label)}
						<div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5">
							<dt class="text-sm text-muted">{item.label}</dt>
							<dd class="text-right text-sm font-bold text-ink tabular-nums">{item.nilai == null ? '—' : angka(item.nilai)}</dd>
							<dd class="col-span-2 h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
								<div
									class="h-full rounded-full {item.warna}"
									style="width: {item.nilai == null ? 0 : Math.min(100, (item.nilai / skala) * 100)}%"
									use:motionGrow
								></div>
							</dd>
						</div>
					{/each}
				</dl>
				{#if f.skdMin != null}
					<p class="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
						Rentang peserta yang lulus akhir 2024 (jenis {labelJenis(f.jenis)}):
						<strong class="text-ink">{rentangSkd(f.skdMin, f.skdMax)}</strong>, median
						<strong class="text-ink">{angka(f.skdMed)}</strong>.
						{#if f.skdMax == null}Maksimum belum tersedia.{/if}
					</p>
					{#if f.skdTingkat}
						<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
							{#if f.skdTingkat === 'kasar-instansi' || f.skdTingkat === 'kasar-nasional'}
								<strong class="text-ochre">Acuan kasar.</strong> Jabatan ini tidak punya data lulus akhir 2024, jadi
								rentangnya digabung dari semua jabatan {f.skdTingkat === 'kasar-instansi' ? `di ${f.instansi} (atau induknya)` : 'nasional'}
								dengan jenis formasi sama ({angka(f.skdN)} peserta lulus akhir, Non-PII). Anggap gambaran umum saja.
							{:else}
								Acuan {f.skdTingkat === 'instansi' ? f.instansi : 'nasional jabatan'} 2024
								dengan {angka(f.skdN)} peserta lulus akhir (Non-PII).
							{/if}
						</p>
						{#if skdTipis}
							<p class="mt-2 max-w-[56ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
								<strong>Data tipis.</strong> Acuan ini hanya dari {angka(f.skdN)} orang, jadi rentangnya
								bisa jauh berbeda tahun ini. Pakai ambang batas dan median sebagai patokan utama.
							</p>
						{/if}
					{/if}
				{/if}
				<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
					Ambang batas {pg.label.toLowerCase()}: {pg.rincian} Skor maksimum SKD 550.
				</p>
			</section>

			<section class="py-6 sm:py-8">
				<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
					<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Seberapa ramai pesaingnya?</h2>
					<ZoneBadge zona={f.zona} />
				</div>
				{#if f.zona === 'belum'}
					<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink sm:text-base">
						{zonaArti.belum} Jadi kami nggak menebak zonanya. Pakai jumlah kursi dan acuan SKD di atas sebagai
						pegangan dulu.
					</p>
				{:else}
					<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink sm:text-base">
						Proyeksi <strong>{rasio(f.estRasio)}</strong> saat pendaftaran ditutup{#if pakaiRentang}, dengan kisaran
							<strong>{rasioRentang(f.estLow, f.estHigh, f.kuota)}</strong>{/if}. {zonaArti[f.zona]}
					</p>
				{/if}
				{#if f.pesaingLolos != null}
					<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink">
						Estimasi sekitar <strong>{pesaingAngka(f.pesaingLolos)}</strong> pesaing
						lolos ambang SKD per kursi.
					</p>
				{/if}
				{#if f.kuota === 1 && !skdJadiTantangan}
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						<strong class="text-ink">1 kursi: siapkan skor SKD terbaikmu.</strong> Data 2021 dan 2024 menunjukkan pesaingnya
						tidak lebih banyak, tapi hanya 3 skor SKD tertinggi yang lanjut ke SKB, jadi batas masuknya lebih tinggi.
						<a href="/fakta#kebutuhan" class="font-semibold text-brand-deep underline underline-offset-2">Lihat datanya</a>
					</p>
				{/if}
				{#if skdJadiTantangan}
					<p class="mt-3 max-w-[56ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
						<strong>Tantangan utama: ambang SKD.</strong> Tahun 2024 hanya {persen(fillJabatan)} kursi jabatan ini
						terisi. Siapkan skor SKD terbaikmu.
					</p>
				{/if}
				<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
					Estimasi, bukan jaminan: kamu tetap harus lolos ambang SKD dan masuk 3× kuota untuk ikut SKB.
				</p>
				<a href="/tentang-data#estimasi" class="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-brand-deep hover:underline">
					Pelajari metodologi
				</a>
			</section>

		</div>

		<aside class="min-w-0 space-y-5">
			<section class="rounded-card bg-surface-2 p-5 sm:p-6">
				<h2 class="text-xl font-bold tracking-tight">Estimasi & syarat umum</h2>
				<dl class="mt-4 divide-y divide-line border-y border-line">
					<div class="py-3">
						<dt class="text-sm font-semibold text-muted">Proyeksi pelamar saat ditutup</dt>
						<dd class="mt-1 text-xl font-bold tabular-nums">{estimasi(f.estBase)}</dd>
						<dd class="mt-1 text-sm leading-relaxed text-muted">
							Kemungkinan besar (80%) {rentangEstimasi(f.estLow, f.estHigh)}
							{#if inst?.estDiperbarui}<br />Data pelamar per {waktuWib(data.bayes?.rilisTerakhir)}{/if}
							{#if rekapBasi}<br /><span class="text-ochre">Rekap BKN sudah {data.rekapHari} hari lalu; pelamar sebenarnya kemungkinan sudah lebih banyak.</span>{/if}
						</dd>
					</div>
					<div class="py-3">
						<dt class="text-sm font-semibold text-muted">Gaji & usia</dt>
						<dd class="mt-1 font-bold wrap-break-word tabular-nums">{rupiahRentang(f.gajiMin, f.gajiMax)}</dd>
						<dd class="mt-1 text-sm leading-relaxed wrap-break-word text-muted">
							Usia {f.usia || '—'}<br />
							{f.str ? 'Wajib STR' : 'Tidak wajib STR'}
						</dd>
					</div>
				</dl>
				<p class="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
					Estimasi Radar CASN, bukan angka resmi BKN. <a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline underline-offset-2">Cara hitung</a>
				</p>
			</section>

			<div class="border-y border-line py-4">
				<p class="text-sm font-bold">Cek tetap pengumuman resmi, ya</p>
				<p class="mt-1 max-w-[56ch] text-sm leading-relaxed text-muted">
					Syarat, lokasi, dan kuota bisa berubah. Verifikasi di SSCASN BKN sebelum mendaftar.
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-3 lg:flex-col lg:items-stretch">
				<a href="/bandingkan" class="btn-secondary text-sm whitespace-nowrap">Lihat perbandingan</a>
				<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="inline-flex min-h-11 items-center justify-center text-sm font-semibold whitespace-nowrap text-muted hover:text-ink hover:underline">
					Kembali ke daftar
				</a>
			</div>
		</aside>
	</div>
</div>

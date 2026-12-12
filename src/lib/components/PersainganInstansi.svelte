<script lang="ts">
	import { goto } from '$app/navigation';
	import type { PageData } from '../../routes/instansi/$types';
	import Icon from '#lib/components/Icon.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		HARI_REKAP_BASI,
		angka,
		angka1,
		judulJabatan,
		labelJenis,
		lokasiTanpaInstansi,
		persen,
		pesaingAngka,
		rasio,
		rasioFormasi,
		rentangEstimasi,
		rentangSkd,
		waktuWib
	} from '#lib/format';

	let { data }: { data: PageData } = $props();
	const inst = $derived(data.aktif);
	const f = $derived(data.formasi);
	const rekapBasi = $derived(data.rekapHari != null && data.rekapHari > HARI_REKAP_BASI);

	function gantiInstansi(slug: string) {
		if (!slug) return;
		const params = new URLSearchParams();
		params.set('instansi', slug);
		if (data.cari) params.set('cari', data.cari);
		goto(`/instansi?${params.toString()}`, { reset: false });
	}
</script>

<form
	method="GET"
	action="/instansi"
	class="grid gap-3 rounded-card border border-line bg-cream p-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] sm:items-end sm:p-5"
	aria-label="Cek persaingan instansi dan formasi"
>
	<label class="min-w-0">
		<span class="field-label">Instansi</span>
		<select
			required
			name="instansi"
			class="select-field w-full min-w-0 appearance-auto"
			value={inst?.slug ?? ''}
			onchange={(event) => gantiInstansi(event.currentTarget.value)}
		>
			<option value="" disabled>Pilih instansi…</option>
			{#each data.instansi as i (i.slug)}
				<option value={i.slug}>{i.nama}</option>
			{/each}
		</select>
	</label>

	<label class="min-w-0">
		<span class="field-label">
			Formasi <span class="font-normal text-muted">(opsional)</span>
		</span>
		<input
			class="select-field w-full"
			type="search"
			name="cari"
			list={data.daftarJabatan.length > 0 ? 'opsi-jabatan-instansi' : undefined}
			placeholder="Ketik jabatan atau lokasi…"
			value={data.cari}
			autocomplete="off"
		/>
		{#if data.daftarJabatan.length > 0}
			<datalist id="opsi-jabatan-instansi">
				{#each data.daftarJabatan as jab, idx (idx)}
					<option value={judulJabatan(jab)}></option>
				{/each}
			</datalist>
		{/if}
	</label>

	<button class="btn-primary min-h-11 whitespace-nowrap" type="submit">
		<Icon nama="cari" class="size-4 shrink-0" />
		Cek persaingan
	</button>
</form>

{#if inst}
	<section class="mt-7 max-w-4xl" aria-labelledby="judul-profil">
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div class="min-w-0">
				<h2 id="judul-profil" class="text-2xl font-extrabold wrap-break-word sm:text-3xl">
					{inst.nama}
				</h2>
				<div class="mt-2.5 flex flex-wrap items-center gap-2">
					<ZoneBadge zona={inst.zona} />
					<span class="text-sm text-muted">
						{angka(inst.formasi)} formasi dibuka tahun 2026
					</span>
				</div>
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<ShareButton
					title={`Persaingan ${inst.nama} — Radar CASN`}
					text={`Cek persaingan CPNS 2026 di ${inst.nama}: ${angka(inst.kuota)} kursi, estimasi rasio ${rasio(inst.estRasio)}, dan riwayat SKD 2024 serta 2021.`}
				/>
				<a href="/instansi" class="btn-secondary px-4 py-2 text-sm whitespace-nowrap">
					Semua instansi
				</a>
			</div>
		</div>

		<dl
			class="mt-5 grid grid-cols-2 gap-px overflow-clip rounded-card border border-line bg-line sm:grid-cols-3"
			aria-label="Ringkasan persaingan 2026"
		>
			<div class="min-w-0 bg-field p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Kursi 2026</dt>
				<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(inst.kuota)}</dd>
				<dd class="mt-1 text-[12px] text-muted">di {angka(inst.formasi)} formasi</dd>
			</div>

			<div class="min-w-0 bg-cream p-4 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Pelamar BKN saat ini</dt>
				<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">
					{inst.pelamarKini != null ? angka(inst.pelamarKini) : 'Belum ada'}
				</dd>
				<dd class="mt-1 text-[12px] text-muted">
					{#if inst.pelamarKini != null && data.bayes}
						Rasio kini {rasio(inst.rasioKini)}, per {waktuWib(data.bayes.rilisTerakhir)}
					{:else}
						Rekap pelamar belum tersedia
					{/if}
				</dd>
			</div>

			<div class="col-span-2 min-w-0 bg-cream p-4 sm:col-span-1 sm:p-5">
				<dt class="text-sm font-semibold text-muted">Estimasi rasio saat tutup</dt>
				<dd class="mt-1 text-xl font-bold text-brand-deep tabular-nums sm:text-2xl">
					{rasio(inst.estRasio)}
				</dd>
				<dd class="mt-1 text-[12px] text-muted">
					{#if inst.estLow != null && inst.estHigh != null}
						Kisaran {rentangEstimasi(inst.estLow, inst.estHigh)} pelamar
					{:else}
						Belum ada estimasi
					{/if}
				</dd>
			</div>
		</dl>

		<p class="mt-3 text-sm leading-relaxed text-muted">
			{#if rekapBasi}
				<span class="text-ochre">
					Rekap BKN terakhir {data.rekapHari} hari lalu; jumlah pelamar sekarang kemungkinan sudah bertambah.
				</span>
			{/if}
			Estimasi pelamar memadukan histori 2021 dan 2024 dengan rekap BKN terbaru.
			<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline underline-offset-2">Cara hitung</a>
		</p>

		{#if data.hasil && !f}
			<div class="mt-7 rounded-card border border-line bg-surface p-4 sm:p-5">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Formasi yang cocok dengan “{data.cari}”</h3>
					<a
						href="/instansi?instansi={inst.slug}"
						class="inline-flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-muted hover:text-ink hover:underline"
					>
						Hapus kata kunci
					</a>
				</div>
				{#if data.hasil.total > 0}
					<p class="mt-1 text-sm text-muted">
						Pilih satu formasi buat lihat estimasi pesaing dan riwayat SKD jabatannya. Nampilin {data.hasil.items.length} dari {angka(data.hasil.total)} formasi.
					</p>
					<ul class="mt-3 divide-y divide-line border-y border-line">
						{#each data.hasil.items as item (item.id)}
							<li>
								<a
									class="flex min-h-11 flex-wrap items-center justify-between gap-2 py-3 hover:bg-paper"
									href={'/instansi?' +
										new URLSearchParams({
											instansi: inst.slug,
											...(data.cari ? { cari: data.cari } : {}),
											formasi: String(item.id)
										}).toString() +
										'#formasi-pilihan'}
								>
									<span class="min-w-0 flex-1">
										<strong class="block wrap-break-word text-brand-deep">
											{judulJabatan(item.jabatan)}
										</strong>
										<span class="mt-0.5 block text-sm wrap-break-word text-muted">
											{labelJenis(item.jenis)}, {angka(item.kuota)} kursi, {lokasiTanpaInstansi(item.lokasi, inst.nama).map(judulJabatan).join(', ') || 'Penempatan instansi'}
										</span>
									</span>
									<ZoneBadge zona={item.zona} ringkas />
								</a>
							</li>
						{/each}
					</ul>
					{#if data.hasil.total > data.hasil.items.length}
						<a
							class="mt-2 inline-flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-brand-deep underline underline-offset-2"
							href={'/formasi?' + new URLSearchParams({ instansi: inst.slug, cari: data.cari }).toString()}
						>
							Lihat semua {angka(data.hasil.total)} formasi
						</a>
					{/if}
				{:else}
					<p class="mt-2 text-sm text-muted">
						Belum ada formasi yang cocok dengan kata kunci itu di {inst.nama}. Coba nama jabatan lain atau kosongkan kolom formasi.
					</p>
				{/if}
			</div>
		{/if}

		{#if f}
			<section
				id="formasi-pilihan"
				class="mt-7 scroll-mt-24 rounded-card border border-sun-line bg-field p-4 sm:p-5"
				aria-labelledby="judul-formasi-pilihan"
			>
				<div class="flex flex-wrap items-start justify-between gap-2">
					<div class="min-w-0">
						<p class="text-sm font-semibold text-muted">Formasi pilihan</p>
						<h3 id="judul-formasi-pilihan" class="mt-0.5 text-lg font-extrabold wrap-break-word sm:text-xl">
							{judulJabatan(f.jabatan)}
						</h3>
						<p class="mt-1 text-sm wrap-break-word text-muted">
							{labelJenis(f.jenis)}, {lokasiTanpaInstansi(f.lokasi, inst.nama).map(judulJabatan).join(', ') || inst.nama}
						</p>
					</div>
					<div class="flex flex-wrap items-center gap-2">
						<ZoneBadge zona={f.zona} />
						<a
							href={'/instansi?' +
								new URLSearchParams({
									instansi: inst.slug,
									...(data.cari && (data.hasil?.total ?? 0) > 1 ? { cari: data.cari } : {})
								}).toString()}
							class="inline-flex min-h-11 items-center px-2 text-sm font-semibold whitespace-nowrap text-muted hover:text-ink hover:underline"
						>
							{data.cari && (data.hasil?.total ?? 0) > 1 ? 'Pilih formasi lain' : 'Tutup formasi'}
						</a>
					</div>
				</div>

				<dl class="mt-4 grid grid-cols-2 gap-3 rounded-control border border-line bg-surface p-3.5 text-sm tabular-nums sm:grid-cols-4 sm:p-4">
					<div>
						<dt class="text-muted">Kuota</dt>
						<dd class="mt-1 text-base font-bold">{angka(f.kuota)} kursi</dd>
					</div>
					<div>
						<dt class="text-muted">Estimasi rasio</dt>
						<dd class="mt-1 text-base font-bold">
							{f.zona === 'belum' ? 'Belum ada' : rasioFormasi(f)}
						</dd>
					</div>
					<div>
						<dt class="text-muted">Lolos ambang/kursi</dt>
						<dd class="mt-1 text-base font-bold">
							{f.pesaingLolos != null ? `≈ ${pesaingAngka(f.pesaingLolos)}` : 'Belum ada'}
						</dd>
					</div>
					<div>
						<dt class="text-muted">SKD lulus akhir 2024</dt>
						<dd class="mt-1 text-base font-bold">{rentangSkd(f.skdMin, f.skdMax)}</dd>
						{#if f.skdTingkat?.startsWith('kasar')}
							<dd class="text-[12px] text-ochre">acuan kasar</dd>
						{:else if f.skdMed != null}
							<dd class="text-[12px] text-muted">median {angka(f.skdMed)}</dd>
						{/if}
					</div>
				</dl>

				<div class="mt-3 flex flex-wrap items-center gap-4">
					<a
						class="inline-flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-brand-deep underline underline-offset-2"
						href={'/formasi/' + f.id + '?instansi=' + inst.slug}
					>
						Buka detail &amp; syarat jurusan
					</a>
				</div>
			</section>
		{/if}

		<div class="mt-8">
			<h3 class="text-xl font-extrabold">
				Riwayat SKD {f ? 'jabatan ini di instansi asal' : 'instansi'} (2024 &amp; 2021)
			</h3>
			<p class="mt-1 text-sm leading-relaxed text-muted">
				{#if f}
					Gabungan seluruh peserta tahap SKD pada jabatan <strong>{judulJabatan(f.jabatan)}</strong> ({labelJenis(f.jenis)}) di instansi asal, dari semua unit penempatan.
				{:else}
					Seluruh peserta yang terdaftar di tahap SKD instansi ini. Median dihitung dari skor peserta hadir yang valid (minimal {data.minSkor} skor).
				{/if}
			</p>

			<dl class="mt-4 grid gap-3 sm:grid-cols-2">
				{#each data.histori as h (h.tahun)}
					{@const r = f ? h.jab : h.rekap}
					<div class="rounded-card border border-line bg-surface p-4 sm:p-5">
						<dt class="text-base font-extrabold text-brand-deep">Seleksi {h.tahun}</dt>
						<dd class="mt-2 space-y-1.5 text-sm leading-relaxed">
							{#if r && r.peserta != null}
								<p class="text-base">
									<strong class="font-bold text-ink tabular-nums">{angka(r.peserta)}</strong> peserta SKD
								</p>
								{#if !f && h.rekap?.kebutuhan && h.rekap.kebutuhan > 0}
									<p class="text-muted tabular-nums">
										<strong class="font-semibold text-ink">{angka1(r.peserta / h.rekap.kebutuhan)}</strong> peserta per kursi (dari {angka(h.rekap.kebutuhan)} kursi)
									</p>
								{/if}
								{#if r.lulusPg != null && r.peserta > 0}
									<p class="text-muted tabular-nums">
										<strong class="font-semibold text-ink">{angka(r.lulusPg)}</strong> lolos ambang SKD ({persen((r.lulusPg / r.peserta) * 100)})
									</p>
								{/if}
								<p class="text-muted tabular-nums">
									{#if r.median != null}
										Median skor SKD <strong class="font-bold text-ink">{angka1(r.median)}</strong> (dari {angka(r.n)} skor hadir)
									{:else if r.n > 0}
										Median belum dihitung ({angka(r.n)} skor hadir, minimal {data.minSkor})
									{:else}
										Rincian skor SKD per peserta tidak dipublikasikan
									{/if}
								</p>
							{:else if !f && h.rekap?.kebutuhan}
								<p class="text-muted">
									Membuka <strong class="font-semibold text-ink">{angka(h.rekap.kebutuhan)} kursi</strong>, namun rekap total peserta dan rincian skor SKD tidak tercantum di arsip.
								</p>
							{:else}
								<p class="text-muted">
									{f
										? `Belum ada riwayat jabatan dan jalur ini di arsip ${h.tahun} instansi asal.`
										: `Instansi ini belum membuka formasi CPNS umum atau belum tercatat di arsip ${h.tahun}.`}
								</p>
							{/if}

							{#if h.rekap && h.rekap.nama.toLowerCase() !== inst.nama.toLowerCase()}
								<p class="pt-1 text-[12px] text-muted">
									Arsip {h.tahun} tercatat atas nama {h.rekap.nama}.
								</p>
							{/if}
						</dd>
					</div>
				{/each}
			</dl>
		</div>

		<div class="mt-6 flex flex-wrap items-center gap-3">
			<a href="/formasi?instansi={inst.slug}" class="btn-secondary whitespace-nowrap">
				Jelajahi {angka(inst.formasi)} formasi
			</a>
			<a
				href="/fakta#peringkat"
				class="inline-flex min-h-11 items-center px-2 text-sm font-semibold whitespace-nowrap text-brand-deep hover:underline"
			>
				Lihat peringkat SKD nasional
			</a>
		</div>
	</section>
{/if}

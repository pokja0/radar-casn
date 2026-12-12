<script lang="ts">
	import type { PageData } from '../../routes/fakta/$types';
	import type { EntriPeringkatArsip, TahunArsip } from '#lib/server/histori';
	import {
		angka,
		angka1,
		judulJabatan,
		labelJenis,
		lokasiArsip,
		lokasiTanpaInstansi,
		rentangEstimasi,
		waktuWib
	} from '#lib/format';

	let { data }: { data: PageData } = $props();

	// svelte-ignore state_referenced_locally
	let tahunAktif = $state<TahunArsip>(data.tahun);
	$effect(() => {
		tahunAktif = data.tahun;
	});

	const peringkat = $derived(data.semuaPeringkat[tahunAktif]);

	type Daftar = { judul: string; baris: EntriPeringkatArsip[]; skor?: boolean };
	const daftar = $derived<Daftar[]>([
		{ judul: 'Instansi dengan peserta SKD terbanyak', baris: peringkat.pesertaInstansi },
		{ judul: 'Formasi dengan peserta SKD terbanyak', baris: peringkat.pesertaFormasi },
		{ judul: 'Instansi dengan median SKD tertinggi', baris: peringkat.medianInstansi, skor: true },
		{ judul: 'Formasi dengan median SKD tertinggi', baris: peringkat.medianFormasi, skor: true }
	]);

	function pilihTahun(event: MouseEvent, tahun: TahunArsip) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
			return;
		}
		event.preventDefault();
		tahunAktif = tahun;
	}
</script>

<section id="peringkat" class="mt-12 scroll-mt-24 border-t border-line pt-8 sm:mt-14">
	<p class="text-sm font-bold text-brand-deep">Peringkat tertinggi</p>
	<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
		Instansi dan formasi dengan pelamar serta skor SKD tertinggi
	</h2>
	<p class="mt-3 text-base leading-relaxed text-muted">
		Siapa yang paling banyak diserbu, dan di mana skor peserta SKD-nya paling tinggi? Berikut
		catatannya dari pendaftaran 2026 yang sedang berjalan serta arsip hasil SKD 2024 dan 2021.
	</p>

	<div class="mt-6 rounded-card border border-line bg-surface p-4 sm:p-5">
		<h3 class="text-lg font-bold">Pelamar tertinggi di CPNS 2026</h3>
		<p class="mt-1 text-sm leading-relaxed text-muted">
			Rekap BKN per {waktuWib(data.rilis)} mencatat pelamar di {angka(data.jumlahRekap)} instansi.
			Karena BKN belum merilis pelamar per formasi, daftar formasi memakai estimasi saat pendaftaran
			ditutup.
		</p>

		<div class="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
			<div class="min-w-0">
				<h4 class="border-b-2 border-sun pb-2 text-sm font-bold text-ink">
					Instansi dengan pelamar tercatat terbanyak
				</h4>
				<ol class="divide-y divide-line">
					{#each data.pelamarInstansi as i, idx (i.slug)}
						<li>
							<a
								class="flex min-h-11 items-baseline gap-2.5 py-2.5 text-sm hover:bg-paper"
								href="/instansi?instansi={i.slug}"
							>
								<span class="w-4 shrink-0 font-bold text-muted tabular-nums">{idx + 1}.</span>
								<span class="min-w-0 flex-1">
									<span class="block font-semibold wrap-break-word text-ink hover:underline">
										{i.nama}
									</span>
									<span class="mt-0.5 block text-[12px] text-muted tabular-nums">
										Kebutuhan {angka(i.kuota)} orang
									</span>
									<strong class="mt-0.5 block text-brand-deep tabular-nums">
										{angka(i.pelamarKini)} pelamar
									</strong>
								</span>
							</a>
						</li>
					{/each}
				</ol>
			</div>

			<div class="min-w-0">
				<h4 class="border-b-2 border-sun pb-2 text-sm font-bold text-ink">
					Formasi dengan estimasi pelamar tertinggi
				</h4>
				<ol class="divide-y divide-line">
					{#each data.proyeksiFormasi as f, idx (f.id)}
						{@const lok = lokasiTanpaInstansi(f.lokasi, f.instansi).join(', ')}
						<li>
							<a
								class="flex min-h-11 items-baseline gap-2.5 py-2.5 text-sm hover:bg-paper"
								href="/formasi/{f.id}"
							>
								<span class="w-4 shrink-0 font-bold text-muted tabular-nums">{idx + 1}.</span>
								<span class="min-w-0 flex-1">
									<span class="block font-semibold wrap-break-word text-ink hover:underline">
										{judulJabatan(f.jabatan)} ({labelJenis(f.jenis)})
									</span>
									<span class="mt-0.5 block text-[12px] wrap-break-word text-muted">
										{f.instansi}{lok ? `, ${lok}` : ''}, kebutuhan {angka(f.kuota)}
									</span>
									<strong class="mt-0.5 block text-brand-deep tabular-nums">
										{rentangEstimasi(f.estLow, f.estHigh)} pelamar (estimasi)
									</strong>
								</span>
							</a>
						</li>
					{/each}
				</ol>
				<a
					class="mt-1 inline-flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-brand-deep underline underline-offset-2"
					href="/tentang-data#estimasi"
				>
					Cara hitung estimasi
				</a>
			</div>
		</div>
	</div>

	<div class="mt-7">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h3 class="text-xl font-bold">Arsip peserta dan median SKD tertinggi</h3>
			<nav
				aria-label="Pilih tahun arsip SKD"
				class="inline-flex rounded-control border border-line bg-cream p-1"
			>
				{#each ['2024', '2021'] as const as tahun (tahun)}
					<a
						href="/fakta?tahun={tahun}#peringkat"
						onclick={(event) => pilihTahun(event, tahun)}
						aria-current={tahun === tahunAktif ? 'true' : undefined}
						class="inline-flex min-h-11 items-center rounded-control px-4 text-sm font-bold whitespace-nowrap transition-colors {tahun ===
						tahunAktif
							? 'bg-brand-strong text-accent-ink'
							: 'text-brand-deep hover:bg-surface'}"
					>
						{tahun}
					</a>
				{/each}
			</nav>
		</div>

		<p class="mt-2 text-sm leading-relaxed text-muted">
			Data resmi seleksi {tahunAktif} mencakup {angka(peringkat.jumlahInstansi)} instansi (pusat dan
			daerah) serta {angka(peringkat.jumlahFormasi)} kelompok formasi. Peserta menghitung pendaftar
			yang masuk tahap SKD; median dihitung dari minimal {data.minSkor} skor peserta hadir yang valid
			(Non-PII).
		</p>

		<div class="mt-5 grid gap-x-6 gap-y-6 sm:grid-cols-2">
			{#each daftar as d (d.judul)}
				<div class="min-w-0 rounded-card border border-line bg-surface p-4">
					<h4 class="border-b-2 border-sun pb-2 text-base font-bold">{d.judul}</h4>
					<ol class="divide-y divide-line">
						{#each d.baris as r, idx (idx)}
							{@const lok = r.instansi ? lokasiArsip(r.lokasi, r.instansi) : ''}
							<li class="flex items-baseline gap-2.5 py-2.5 text-sm leading-relaxed">
								<span class="w-4 shrink-0 font-bold text-muted tabular-nums">{idx + 1}.</span>
								<div class="min-w-0 flex-1">
									<span class="block font-semibold wrap-break-word text-ink">
										{r.instansi ? judulJabatan(r.nama) : r.nama}
									</span>
									{#if r.instansi}
										<span class="mt-0.5 block text-[12px] wrap-break-word text-muted">
											{r.instansi}{lok ? `, ${lok}` : ''}{r.jenis ? ` (${labelJenis(r.jenis)})` : ''}
										</span>
									{:else if r.kebutuhan}
										<span class="mt-0.5 block text-[12px] text-muted tabular-nums">
											Kebutuhan {angka(r.kebutuhan)} orang
										</span>
									{/if}

									{#if d.skor}
										<strong class="mt-0.5 block text-brand-deep tabular-nums">
											Median {angka1(r.median)} poin
										</strong>
										<span class="block text-[12px] text-muted tabular-nums">
											Dari {angka(r.n)} skor peserta hadir
										</span>
									{:else}
										<strong class="mt-0.5 block text-brand-deep tabular-nums">
											{angka(r.peserta)} peserta SKD
										</strong>
										{#if r.median != null}
											<span class="block text-[12px] text-muted tabular-nums">
												Median SKD {angka1(r.median)} poin
											</span>
										{/if}
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				</div>
			{/each}
		</div>
	</div>
</section>

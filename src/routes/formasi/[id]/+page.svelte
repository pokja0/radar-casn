<script lang="ts">
	import CompareToggle from '#lib/components/CompareToggle.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import { motionGrow, motionReveal, motionStagger } from '#lib/motion';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		ambangBatas,
		angka,
		angka1,
		angka2,
		labelJenis,
		lokasiTanpaInstansi,
		persen,
		estimasi,
		rasio,
		rentangEstimasi,
		rentangSkd,
		rupiah,
		rupiahRentang
	} from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const f = $derived(data.formasi);
	const d = $derived(data.detail);
	const bagianLokasi = $derived(lokasiTanpaInstansi(f.lokasi, f.instansi));
	const lokasiTampil = $derived(
		bagianLokasi.length > 0
			? bagianLokasi
			: [f.provinsi === 'NASIONAL' ? 'Penempatan nasional' : f.provinsi]
	);
	const kualifikasi = $derived(
		(d.kualifikasi ?? '')
			.split('|')
			.map((item) => item.trim())
			.filter(Boolean)
	);

	const pg = $derived(ambangBatas(f.jenis));

	let gajiStat = $derived(
		f.gajiMin == null
			? '—'
			: `Rp${angka1(f.gajiMin / 1e6)}–${angka1((f.gajiMax ?? f.gajiMin) / 1e6)} jt`
	);

	let bar = $derived([
		{ label: 'SKD minimum lulus akhir', nilai: f.skdMin, warna: 'bg-brand-strong' },
		{ label: 'Median lulus akhir', nilai: f.skdMed, warna: 'bg-ink' },
		{ label: 'SKD maksimum lulus akhir', nilai: f.skdMax, warna: 'bg-ochre' },
		{ label: 'Ambang batas total', nilai: pg.total, warna: 'bg-brick' }
	]);

	const skala = 550;
</script>

<Seo
	title={`${f.jabatan} — ${f.instansi} | Radar CASN`}
	description={`${f.jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, estimasi rasio ${rasio(f.estRasio)}, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}.`}
	path={`/formasi/${f.id}`}
/>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="hover:text-ink">Formasi</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Detail</span>
	</nav>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<ZoneBadge zona={f.zona} />
		<span class="chip">{labelJenis(f.jenis)}</span>
		{#if f.str}<span class="chip">Butuh STR</span>{/if}
	</div>

	<h1 class="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
		{f.jabatan}
	</h1>
	<p class="mt-1.5 text-base text-muted">
		{#if data.instansi}
			<a href="/formasi?instansi={data.instansi.slug}" class="font-semibold text-ink hover:text-brand-deep">
				{f.instansi}
			</a>
		{:else}
			<span class="font-semibold text-ink">{f.instansi}</span>
		{/if}
		<span class="px-1.5">·</span>
		{f.provinsi === 'NASIONAL' ? 'Penempatan nasional' : f.provinsi}
	</p>

	<div class="mt-4 flex flex-wrap items-center gap-2">
		<CompareToggle id={f.id} />
		<ShareButton
			title={`${f.jabatan} — ${f.instansi} | Radar CASN`}
			text={`Cek formasi ${f.jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}.`}
		/>
	</div>

	<div class="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5" use:motionStagger={{ selector: '[data-motion-item]', y: 10, step: 0.05, amount: 0.1 }}>
		{#each [{ label: 'Kuota', nilai: angka(f.kuota) }, { label: 'Est. rasio', nilai: rasio(f.estRasio) }, { label: 'Est. pendaftar', nilai: estimasi(f.estBase) }, { label: 'SKD lulus akhir', nilai: rentangSkd(f.skdMin, f.skdMax) }, { label: 'Gaji', nilai: gajiStat }] as stat (stat.label)}
			<div class="card-base px-3.5 py-3" data-motion-item>
				<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">{stat.label}</p>
				<p class="mt-0.5 text-lg font-extrabold tracking-tight">{stat.nilai}</p>
			</div>
		{/each}
	</div>

	<div class="mt-6 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
		<div class="space-y-4">
			<section class="card-base p-5" use:motionReveal>
				<h2 class="text-base font-bold">Siapa yang boleh daftar?</h2>
				<p class="mt-1 text-sm text-muted">
					Ada {f.jmlJurusan} jurusan yang diterima. Cek daftar di bawah—siapa tahu jurusanmu masuk.
				</p>
				{#if kualifikasi.length === 0}
					<p class="mt-3 text-sm text-muted">Rincian jurusannya belum tersedia di snapshot ini.</p>
				{:else}
					<ul class="mt-3 flex flex-wrap gap-1.5">
						{#each kualifikasi.slice(0, 10) as syarat (syarat)}
							<li class="rounded-lg border border-line bg-paper px-2.5 py-1 text-[13px] font-medium text-muted">
								{syarat}
							</li>
						{/each}
					</ul>
					{#if kualifikasi.length > 10}
						<details class="mt-3">
							<summary class="cursor-pointer text-sm font-semibold text-brand-deep">
								Lihat {kualifikasi.length - 10} jurusan lainnya
							</summary>
							<ul class="mt-3 flex flex-wrap gap-1.5">
								{#each kualifikasi.slice(10) as syarat (syarat)}
									<li class="rounded-lg border border-line bg-paper px-2.5 py-1 text-[13px] text-muted">
										{syarat}
									</li>
								{/each}
							</ul>
						</details>
					{/if}
				{/if}
			</section>

			<section class="card-base p-5">
				<h2 class="text-base font-bold">Nanti ditempatkan di mana?</h2>
				<ul class="mt-3 space-y-2">
					{#each lokasiTampil as lokasi (lokasi)}
						<li class="flex gap-2 text-sm leading-relaxed text-muted">
							<span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sand-strong"></span>
							<span>{lokasi}</span>
						</li>
					{/each}
				</ul>
				<p class="mt-3 text-[13px] leading-relaxed text-muted">
					Jarak tidak ditampilkan karena koordinat fasilitas spesifik (mis. puskesmas) belum
					tersedia. Urutan “jarak terdekat” di daftar memakai titik kantor pemerintah/ibu kota.
				</p>
			</section>

			<section class="card-base p-5" use:motionReveal>
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-base font-bold">SKD-nya harus seberapa tinggi?</h2>
					<span class="chip">Acuan 2024</span>
				</div>
				<div class="mt-4 space-y-3">
					{#each bar as item (item.label)}
						<div>
							<div class="flex items-center justify-between text-[13px]">
								<span class="text-muted">{item.label}</span>
								<span class="font-bold text-ink">{item.nilai == null ? '—' : angka(item.nilai)}</span>
							</div>
							<div class="mt-1 h-2.5 overflow-hidden rounded-full bg-paper">
								<div
									class="h-full rounded-full {item.warna}"
									style="width: {item.nilai == null ? 0 : Math.min(100, (item.nilai / skala) * 100)}%"
									use:motionGrow
								></div>
							</div>
						</div>
					{/each}
				</div>
				{#if f.skdMin == null}
					<p class="mt-3 text-sm leading-relaxed text-muted">
						Data SKD per jenis formasi ini belum tersedia di snapshot 2024.
					</p>
					<p class="mt-2 text-[12px] leading-relaxed text-muted">
						Kenapa kosong? Bisa jadi jabatan ini belum dibuka pada 2024, namanya berubah,
						atau tidak ada peserta lulus akhir dengan jenis formasi yang sama. Kalau data
						instansi kurang dari 20 lulusan, sistem mencoba acuan nasional; kalau keduanya
						kosong, nilainya tidak ditampilkan—bukan dianggap nol.
					</p>
				{:else}
					<p class="mt-3 text-sm leading-relaxed text-muted">
						Rentang peserta yang lulus akhir 2024 (jenis {labelJenis(f.jenis)}):
						<strong class="text-ink">{rentangSkd(f.skdMin, f.skdMax)}</strong>, median
						<strong class="text-ink">{angka(f.skdMed)}</strong>.
						{#if f.skdMax == null}Maksimum belum tersedia.{/if}
					</p>
					{#if f.skdTingkat}
						<p class="mt-1 text-[12px] leading-relaxed text-muted">
							Acuan: {f.skdTingkat === 'instansi' ? f.instansi : 'nasional jabatan'} 2024 ·
							{angka(f.skdN)} peserta lulus akhir · Non-PII.
						</p>
					{/if}
				{/if}
				<p class="mt-2 text-[12px] leading-relaxed text-muted">
					Ambang batas {pg.label.toLowerCase()}: {pg.rincian} Skor maksimum SKD 550. Bar ini
					bukan distribusi nilai pelamar, ya—cuma pembanding.
				</p>
			</section>

			<section class="card-base p-5">
				<div class="flex items-start justify-between gap-3">
					<h2 class="text-base font-bold">Kenapa zona ini?</h2>
					<ZoneBadge zona={f.zona} />
				</div>
				<p class="mt-2 text-sm leading-relaxed text-ink">
					{d.sinyal ?? 'Sinyal histori tidak tersedia untuk formasi ini.'}
				</p>
				<p class="mt-2 text-[13px] leading-relaxed text-muted">
					Zona berasal dari sinyal histori pengumuman resmi 2021/2024, bukan dari estimasi rasio
					{rasio(f.estRasio)}.
					{#if d.kuotaVs2024 != null}
						Kuota 2026 sekitar <strong class="text-ink">{angka2(d.kuotaVs2024)}×</strong> kuota 2024.
					{/if}
					{#if data.instansi?.fill24 != null}
						Kursi terisi instansi 2024 <strong class="text-ink">{persen(data.instansi.fill24)}</strong>.
					{/if}
				</p>
				<a href="/tentang-data" class="mt-2 inline-block text-[13px] font-semibold text-brand-deep hover:underline">
					Pelajari metodologi →
				</a>
			</section>

			<section class="grid gap-3 sm:grid-cols-2">
				<div class="card-base p-5">
					<h2 class="text-base font-bold">Rekap 2024</h2>
					<dl class="mt-3 space-y-2 text-sm">
						<div class="flex justify-between gap-2"><dt class="text-muted">Kuota instansi</dt><dd class="font-semibold">{angka(d.instKuota24)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Pelamar SKD</dt><dd class="font-semibold">{angka(d.instPelamar24)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Rasio</dt><dd class="font-semibold">{rasio(d.instRasio24)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Kursi terisi</dt><dd class="font-semibold">{persen(d.instFill24)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Sisa kursi</dt><dd class="font-semibold">{angka(data.instansi?.sisa24)}</dd></div>
					</dl>
				</div>
				<div class="card-base p-5">
					<h2 class="text-base font-bold">Rekap 2021</h2>
					<dl class="mt-3 space-y-2 text-sm">
						<div class="flex justify-between gap-2"><dt class="text-muted">Kuota instansi</dt><dd class="font-semibold">{angka(d.instKuota21)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Rasio</dt><dd class="font-semibold">{rasio(d.instRasio21)}</dd></div>
						<div class="flex justify-between gap-2"><dt class="text-muted">Kursi terisi</dt><dd class="font-semibold">{persen(d.instFill21)}</dd></div>
					</dl>
					<p class="mt-3 text-[12px] text-muted">
						Jabatan ini secara nasional 2024: {angka(d.jabKuota24)} kuota,
						{angka(d.jabPelamar24)} pelamar, rasio {rasio(d.jabRasio24)}.
					</p>
				</div>
			</section>

			<section class="card-base p-5">
				<h2 class="text-base font-bold">Estimasi & syarat umum</h2>
				<div class="mt-3 grid gap-3 sm:grid-cols-2">
					<div class="rounded-lg bg-paper p-3">
						<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Estimasi pendaftar 2026</p>
						<p class="mt-1 text-base font-bold">{estimasi(f.estBase)}</p>
						<p class="text-[12px] text-muted">Rentang {rentangEstimasi(f.estLow, f.estHigh)} · keyakinan {f.keyakinan || '—'}</p>
						<p class="mt-2 text-[12px] leading-relaxed text-muted">
							Angka estimasi dan rasio dibulatkan supaya lebih mudah dibaca.
						</p>
					</div>
					<div class="rounded-lg bg-paper p-3">
						<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Gaji & usia</p>
						<p class="mt-1 text-base font-bold">{rupiah(f.gajiMin)} – {rupiah(f.gajiMax)}</p>
						<p class="text-[12px] text-muted">Usia {f.usia || '—'} · {f.str ? 'Wajib STR' : 'Tidak wajib STR'}</p>
					</div>
				</div>
				<p class="mt-3 text-[13px] leading-relaxed text-muted">
					Metode: {d.estMetode ?? 'estimasi Radar CASN'}.
					{#if d.catatan}<span class="block">{d.catatan}</span>{/if}
				</p>
				<p class="mt-2 text-[12px] text-muted">
					Angka ini estimasi Radar CASN dari data historis, bukan angka resmi BKN. Tenang, anggap aja rambu—bukan vonis.
				</p>
			</section>
		</div>

		<aside class="space-y-3 lg:sticky lg:top-20">
			<div class="card-base p-5" use:motionReveal>
				<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Ringkasan cepat</p>
				<dl class="mt-3 space-y-2 text-sm">
					<div class="flex justify-between gap-2"><dt class="text-muted">Kuota</dt><dd class="font-bold">{angka(f.kuota)}</dd></div>
					<div class="flex justify-between gap-2"><dt class="text-muted">Estimasi rasio</dt><dd class="font-bold">{rasio(f.estRasio)}</dd></div>
					<div class="flex justify-between gap-2"><dt class="text-muted">SKD lulus akhir</dt><dd class="font-bold">{rentangSkd(f.skdMin, f.skdMax)}</dd></div>
					
					<div class="flex justify-between gap-2"><dt class="text-muted">Gaji</dt><dd class="text-right font-bold">{rupiahRentang(f.gajiMin, f.gajiMax)}</dd></div>
				</dl>
				<div class="mt-4 flex flex-col gap-2">
					<a href="/bandingkan" class="btn-secondary text-sm">Lihat perbandingan</a>
					<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="text-center text-sm font-semibold text-muted hover:text-ink">
						← Kembali ke daftar
					</a>
				</div>
			</div>

			<div class="rounded-card border border-brand-line/40 bg-brand-soft/60 p-4">
				<p class="text-sm font-bold">Cek tetap pengumuman resmi, ya</p>
				<p class="mt-1 text-[13px] leading-relaxed text-muted">
					Syarat, lokasi, dan kuota bisa berubah. Verifikasi di SSCASN BKN sebelum mendaftar.
				</p>
			</div>
		</aside>
	</div>
</div>

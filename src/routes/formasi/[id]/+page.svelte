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
		angka2,
		dasarData,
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
	title={`${f.jabatan} — ${f.instansi} | Radar CASN`}
	description={`${f.jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, ${f.zona === 'belum' ? 'belum ada estimasi pelamar' : `estimasi rasio ${rasio(f.estRasio)}`}${f.skdMin != null ? `, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}` : ''}.`}
	path={`/formasi/${f.id}`}
/>

<div class="border-b border-line bg-surface">
	<div class="container-page pt-5 pb-7 sm:pt-7 sm:pb-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="hover:text-ink hover:underline">Formasi</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Detail</span>
		</nav>

		<div class="mt-5 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
			<div class="min-w-0">
				<h1 class="page-title max-w-4xl text-3xl font-black leading-tight wrap-break-word sm:text-5xl">
					{f.jabatan}
				</h1>
				<p class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-muted">
					{#if data.instansi}
						<a href="/formasi?instansi={data.instansi.slug}" class="font-semibold text-ink underline decoration-line underline-offset-4 hover:text-brand-deep">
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
				{#if d.provinsiSumber}
					<p class="mt-1 text-[12px] leading-relaxed text-muted">
						Di data sumber tertulis {d.provinsiSumber === 'NASIONAL' ? 'Nasional' : d.provinsiSumber}; kami pakai provinsi lokasi
						penempatannya ({f.geoNama}).
					</p>
				{/if}
				<div class="mt-4 flex flex-wrap items-center gap-2">
					<ZoneBadge zona={f.zona} />
					<span class="chip">{labelJenis(f.jenis)}</span>
					{#if f.str}<span class="chip">Butuh STR</span>{/if}
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<CompareToggle id={f.id} />
				<ShareButton
					title={`${f.jabatan} — ${f.instansi} | Radar CASN`}
					text={`Cek formasi ${f.jabatan} di ${f.instansi}. Kuota ${angka(f.kuota)}, SKD acuan ${rentangSkd(f.skdMin, f.skdMax)}.`}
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
				label: 'Proyeksi rasio',
				nilai: f.zona === 'belum' ? 'Belum ada' : pakaiRentang ? rasioRentang(f.estLow, f.estHigh, f.kuota) : rasio(f.estRasio)
			},
			{ label: 'Proyeksi pelamar', nilai: estimasi(f.estBase) },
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
						{#each kualifikasi.slice(0, 10) as syarat (syarat)}
							<li class="min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium wrap-break-word text-muted">
								{syarat}
							</li>
						{/each}
					</ul>
					{#if kualifikasi.length > 10}
						<details class="mt-3">
							<summary class="w-fit cursor-pointer py-2 text-sm font-semibold text-brand-deep hover:underline active:text-ink">
								Lihat {kualifikasi.length - 10} jurusan lainnya
							</summary>
							<ul class="mt-2 flex flex-wrap gap-2">
								{#each kualifikasi.slice(10) as syarat (syarat)}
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
					{#each lokasiTampil as lokasi (lokasi)}
						<li class="py-2.5 text-sm leading-relaxed wrap-break-word text-ink sm:text-base">{lokasi}</li>
					{/each}
				</ul>
				<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">
					Jarak tidak ditampilkan karena koordinat fasilitas spesifik (mis. puskesmas) belum
					tersedia. Urutan “jarak terdekat” di daftar memakai titik kantor pemerintah/ibu kota.
					{#if f.geoSumber === 'instansi'}
						<strong class="text-ink">Untuk formasi ini lokasinya tidak terbaca, jadi titiknya memakai {f.geoNama}.</strong>
					{/if}
				</p>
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
				{#if f.skdMin == null}
					<p class="mt-4 max-w-[56ch] text-sm leading-relaxed text-muted">
						Data SKD per jenis formasi ini belum tersedia di snapshot 2024.
					</p>
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						Kenapa kosong? Bisa jadi jabatan ini belum dibuka pada 2024, namanya berubah,
						atau tidak ada peserta lulus akhir dengan jenis formasi yang sama. Kalau data
						instansi kurang dari 20 lulusan, sistem mencoba acuan nasional; kalau keduanya
						kosong, nilainya tidak ditampilkan (bukan dianggap nol).
					</p>
				{:else}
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
					Ambang batas {pg.label.toLowerCase()}: {pg.rincian} Skor maksimum SKD 550. Bar ini
					bukan distribusi nilai pelamar, ya (cuma pembanding).
				</p>
				<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
					Ingat, kelulusan akhir memakai gabungan nilai SKD dan SKB. Peserta dengan SKD pas-pasan
					bisa tetap lulus kalau SKB-nya tinggi, dan sebaliknya.
				</p>
			</section>

			<section class="py-6 sm:py-8">
				<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
					<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Kenapa zona ini?</h2>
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
					{#if pakaiRentang}
						<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
							{f.kuota === 1 ? 'Formasi ini cuma 1 kursi' : 'Rasionya sangat tinggi'}, jadi selisih beberapa pelamar saja
							sudah menggeser angkanya jauh. Lihat kisarannya, jangan angka tunggalnya.
						</p>
					{/if}
				{/if}
				{#if f.pesaingLolos != null}
					<p class="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink">
						<strong>Peluang lolos (estimasi):</strong> sekitar <strong>{pesaingAngka(f.pesaingLolos)}</strong> pesaing
						yang diperkirakan lolos ambang per kursi. Angka ini = proyeksi pelamar × porsi yang ikut SKD × tingkat lolos
						2024 ({persen((f.tingkatLolos ?? 0) * 100)}, acuan {f.tingkatLolosSumber === 'jabatan'
							? 'jabatan ini'
							: f.tingkatLolosSumber === 'instansi'
								? 'instansi'
								: 'nasional'}).
						{#if f.estRasio != null && f.estRasio < 0.95}
							Pelamarnya diproyeksikan lebih sedikit dari kursi, jadi penentunya ambang SKD, bukan jumlah pesaing.
						{:else if f.pesaingLolos < 1}Artinya kalau kamu lolos ambang SKD, peluangmu besar.{/if}
					</p>
				{/if}
				{#if f.kuota === 1 && f.zona !== 'belum'}
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						<strong class="text-ink">Rawan: 1 kursi.</strong> Satu-dua pelamar kuat saja sudah cukup menutup peluang,
						jadi “pesaing sedikit” pun belum tentu aman.
					</p>
				{/if}
				{#if skdJadiTantangan}
					<p class="mt-3 max-w-[56ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
						<strong>Tantangan utama: ambang SKD.</strong> Tahun 2024 jabatan ini secara nasional hanya
						{persen(fillJabatan)} kursi terisi, karena banyak pelamar tidak lolos ambang batas. Jadi yang
						menentukan bukan cuma jumlah pesaing, tapi juga persiapan SKD kamu.
					</p>
				{/if}
				{#if inst?.rekapTipis && inst.pelamarKini != null}
					<p class="mt-3 max-w-[56ch] rounded-control border border-ochre-line bg-ochre-soft px-3 py-2 text-sm leading-relaxed text-ink">
						<strong>Data rekap tipis.</strong> {inst.nama} baru muncul di {angka(inst.nRilis ?? 1)} rilis rekap BKN
						{#if inst.bukaTelat}(formasinya tayang belakangan){/if}, jadi proyeksi masih bersandar pada model histori.
						Angkanya bisa bergeser cukup jauh di rilis berikutnya.
					</p>
				{/if}
				{#if inst?.pelamarKini != null}
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						Data nyata BKN per {waktuWib(data.bayes?.rilisTerakhir)}: {inst.nama} sudah dilamar
						<strong class="text-ink">{angka(inst.pelamarKini)}</strong> orang untuk {angka(inst.kuota)} kursi
						(<strong class="text-ink">{rasio(inst.rasioKini)}</strong> saat ini). BKN belum merilis angka per formasi,
						jadi proyeksi formasi ini adalah bagian dari proyeksi instansinya, dibagi sesuai pola histori jabatan dan lokasi.
					</p>
				{/if}
				{#if inst?.tren}
					<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
						<strong class="text-ink">Tren instansi:</strong> {inst.tren.teks}.
						{#if d.sinyal}Catatan histori: {d.sinyal.replace(/Relatif Longgar/g, "Pesaing Relatif Sedikit").replace(/Histori Longgar/g, "Histori Pesaing Sedikit").replace(/Berpotensi Melonggar/g, "Berpotensi Berkurang")}.{/if}
						{#if inst.fill24 != null}
							Kursi terisi instansi 2024 <strong class="text-ink">{persen(inst.fill24)}</strong>.
						{/if}
					</p>
				{/if}
				<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
					Pesaing sedikit bukan jaminan lulus. Kamu tetap harus lolos ambang batas SKD dan masuk peringkat
					3× kuota untuk ikut SKB.
				</p>
				<a href="/tentang-data#estimasi" class="mt-3 inline-flex min-h-8 items-center text-sm font-semibold text-brand-deep hover:underline">
					Pelajari metodologi
				</a>
			</section>

			<div class="grid gap-6 py-6 sm:grid-cols-2 sm:py-8">
				<section class="min-w-0">
					<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Rekap 2024</h2>
					{#if inst?.historiWarisan}
						<p class="mt-1 text-sm leading-relaxed text-ochre">
							Ini data {inst.historiWarisan} sebelum dipecah, jadi gabungan beberapa kementerian.
						</p>
					{/if}
					<dl class="mt-3 divide-y divide-line border-y border-line text-sm tabular-nums">
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Kuota instansi</dt><dd class="font-semibold">{angka(d.instKuota24)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Peserta SKD</dt><dd class="font-semibold">{angka(d.instPelamar24)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Rasio</dt><dd class="font-semibold">{rasio(d.instRasio24)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Kursi terisi</dt><dd class="font-semibold">{persen(d.instFill24)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Sisa kursi</dt><dd class="font-semibold">{angka(data.instansi?.sisa24)}</dd></div>
					</dl>
				</section>
				<section class="min-w-0">
					<h2 class="text-xl font-bold tracking-tight sm:text-2xl">Rekap 2021</h2>
					<dl class="mt-3 divide-y divide-line border-y border-line text-sm tabular-nums">
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Kuota instansi</dt><dd class="font-semibold">{angka(d.instKuota21)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Rasio</dt><dd class="font-semibold">{rasio(d.instRasio21)}</dd></div>
						<div class="flex justify-between gap-2 py-2"><dt class="text-muted">Kursi terisi</dt><dd class="font-semibold">{persen(d.instFill21)}</dd></div>
					</dl>
					<p class="mt-3 text-sm leading-relaxed text-muted">
						Jabatan ini secara nasional 2024: {angka(d.jabKuota24)} kuota,
						{angka(d.jabPelamar24)} peserta SKD, rasio {rasio(d.jabRasio24)}.
					</p>
				</section>
			</div>
		</div>

		<aside class="min-w-0 space-y-5">
			<section class="rounded-card bg-surface-2 p-5 sm:p-6">
				<h2 class="text-xl font-bold tracking-tight">Estimasi & syarat umum</h2>
				<dl class="mt-4 divide-y divide-line border-y border-line">
					<div class="py-3">
						<dt class="text-sm font-semibold text-muted">Proyeksi pelamar saat ditutup</dt>
						<dd class="mt-1 text-xl font-bold tabular-nums">{estimasi(f.estBase)}</dd>
						<dd class="mt-1 text-sm leading-relaxed text-muted">
							Kemungkinan besar (80%) {rentangEstimasi(f.estLow, f.estHigh)}<br />
							Dasar data: {dasarData(f.keyakinan)}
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
					Angka estimasi dan rasio dibulatkan supaya lebih mudah dibaca.
					<a href="/tentang-data#estimasi" class="font-semibold text-brand-deep underline underline-offset-2">Metode</a>: prior {d.estMetode ?? 'model historis'}, lalu diperbarui secara Bayesian dengan rekap pelamar BKN.
					{#if d.catatan}<span class="block">{d.catatan}</span>{/if}
				</p>
				<p class="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
					Angka ini estimasi Radar CASN dari data historis, bukan angka resmi BKN. Tenang, anggap aja rambu (bukan vonis).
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
				<a href="/formasi{data.kembali ? `?${data.kembali}` : ''}" class="inline-flex min-h-9 items-center justify-center text-sm font-semibold whitespace-nowrap text-muted hover:text-ink hover:underline">
					Kembali ke daftar
				</a>
			</div>
		</aside>
	</div>
</div>

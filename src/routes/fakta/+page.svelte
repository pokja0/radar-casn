<script lang="ts">
	import BarFakta, { type BarBaris } from '#lib/components/BarFakta.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { angka, angka1 } from '#lib/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const f = $derived(data.fakta);

	const satu = (v: number) => angka1(v);
	const bulat = (v: number) => angka(v);
	const pct = (v: number) => `${angka1(v)}%`;
	const juta = (v: number) => `${angka1(v / 1_000_000)} juta`;

	const k24 = $derived(f.kuota2024);
	const k1 = $derived(k24.find((r) => r.bin === '1')!);
	const kBesar = $derived(k24.find((r) => r.bin === '50+')!);

	const rasio24 = $derived<BarBaris[]>(
		k24.map((r) => ({ label: `${r.bin} kursi`, nilai: r.medRasio, ket: `${angka(r.formasi)} formasi`, sorot: r.bin === '1' ? 'baik' : r.bin === '50+' ? 'waspada' : 'netral' }))
	);
	const rasio21 = $derived<BarBaris[]>(
		f.kuota2021.map((r) => ({ label: `${r.bin} kursi`, nilai: r.medRasio, ket: `${angka(r.formasi)} formasi`, sorot: r.bin === '1' ? 'baik' : 'netral' }))
	);
	const maksRasio = $derived(Math.max(...k24.map((r) => r.medRasio ?? 0), ...f.kuota2021.map((r) => r.medRasio ?? 0)));
	const peluang = $derived<BarBaris[]>(
		k24.map((r) => ({ label: `${r.bin} kursi`, nilai: r.peluang, sorot: r.bin === '1' ? 'baik' : r.bin === '50+' ? 'waspada' : 'netral' }))
	);
	const pelamar = $derived<BarBaris[]>(
		k24.map((r) => ({ label: `${r.bin} kursi`, nilai: r.medPelamar, ket: `10% teramai: ${angka(r.p90Pelamar)}+`, sorot: r.bin === '50+' ? 'waspada' : 'netral' }))
	);
	const prodi = $derived<BarBaris[]>(
		f.prodi.map((r) => ({ label: `${r.bin} prodi`, nilai: r.medRasio, ket: `${angka(r.formasi)} formasi`, sorot: r.bin === '1' ? 'baik' : r.bin === '>25' ? 'waspada' : 'netral' }))
	);
	const prodi1 = $derived(f.prodi1Kursi);
	const lokasi = $derived<BarBaris[]>(
		f.lokasi.map((r) => ({ label: r.bin === '1 (tidak dipecah)' ? 'Tidak dipecah' : `${r.bin} lokasi`, nilai: r.medRasio, ket: `${angka(r.formasi)} formasi`, sorot: r.bin.startsWith('1 ') ? 'waspada' : r.bin === '10+' ? 'baik' : 'netral' }))
	);
	const instansi = $derived<BarBaris[]>([
		...f.instansi.map((r) => ({ label: r.nama, nilai: r['2024'], sorot: ((r['2024'] ?? 0) > f.nasional['2024'] ? 'waspada' : 'baik') as BarBaris['sorot'] })),
		{ label: 'Rata-rata nasional', nilai: f.nasional['2024'], sorot: 'netral' }
	]);
	const jabatan = $derived<BarBaris[]>([
		...f.jabatan.map((r) => ({ label: r.nama, nilai: r.medRasio, ket: `${angka(r.formasi)} formasi`, sorot: ((r.medRasio ?? 0) > f.jabatanSemua * 2 ? 'waspada' : (r.medRasio ?? 0) < f.jabatanSemua ? 'baik' : 'netral') as BarBaris['sorot'] })),
		{ label: 'Semua jabatan', nilai: f.jabatanSemua, sorot: 'netral' }
	]);
	const tpt24 = $derived<BarBaris[]>(
		f.pengangguran['2024'].kelompok.map((r) => ({ label: `TPT ${r.bin}`, nilai: r.medRasio, ket: `${r.pemda} pemda` }))
	);
	const tpt21 = $derived<BarBaris[]>(
		f.pengangguran['2021'].kelompok.map((r) => ({ label: `TPT ${r.bin}`, nilai: r.medRasio, ket: `${r.pemda} pemda` }))
	);

	const s24 = $derived(f.sejenis['2024']);
	const s21 = $derived(f.sejenis['2021']);
	const skd = $derived(f.sejenis.skdMinSkb2024);

	const isi = [
		{ id: 'kuota-1', judul: 'Formasi 1 kursi: sepi, tapi harus jadi juara' },
		{ id: 'prodi', judul: 'Jumlah prodi: faktor paling kuat' },
		{ id: 'kuota-besar', judul: 'Kuota besar: jumlah pelamarnya melonjak' },
		{ id: 'dipecah', judul: 'Jabatan yang tidak dipecah jadi rebutan' },
		{ id: 'favorit', judul: 'Instansi dan jabatan favorit' },
		{ id: 'kurang', judul: 'Yang ternyata nggak terlalu ngaruh' },
		{ id: 'pesaing', judul: 'Pesaing aslimu lebih sedikit' },
		{ id: 'cara-pakai', judul: 'Cara pakai temuan ini' }
	];

	const literatur = [
		{ ref: 'Krueger, A. B. (1988). The Determinants of Queues for Federal Jobs. ILR Review 41(4).', href: 'https://ideas.repec.org/a/sae/ilrrev/v41y1988i4p567-581.html', ket: 'Antrean pelamar kerja pemerintah membesar saat gajinya relatif lebih tinggi dari swasta.' },
		{ ref: 'Dal Bó, Finan & Rossi (2013). Strengthening State Capabilities. Quarterly Journal of Economics 128(3).', href: 'https://econpapers.repec.org/RePEc:oup:qjecon:v:128:y:2013:i:3:p:1169-1218', ket: 'Eksperimen di Meksiko: gaji lebih tinggi menarik pelamar lebih banyak dan lebih cakap; lokasi jauh dan daerah kurang berkembang menurunkan minat.' },
		{ ref: 'Kuipers, N. (2023). Failing the Test. American Political Science Review 117(3).', href: 'https://doi.org/10.1017/S0003055422001149', ket: 'Data 3,6 juta pelamar CPNS 2018–2019: PNS menikmati premi upah sekitar 28% dibanding pekerjaan alternatif.' },
		{ ref: 'Kuipers, N. (2025). Explaining the Heightened Demand for Government Jobs. Dalam States against Nations, Cambridge University Press.', href: 'https://doi.org/10.1017/9781009589208.004', ket: 'Minat jadi PNS kurang peka pada gaji (elastisitas ±0,37); status dan prestise jadi alasan utama.' },
		{ ref: 'Fitria, R. (2018). Wage Premium of the Public Sector in Indonesia. Jurnal Wacana Kinerja 21(2).', href: 'https://jwk.lan.go.id/index.php/jwk/article/view/96', ket: 'Data IFLS 5: premi upah sektor publik lebih besar untuk lulusan perguruan tinggi.' },
		{ ref: 'Minza, W. M. (2015). Aspiring to Become a Civil Servant. Inside Indonesia / PSKK UGM.', href: 'https://cpps.ugm.ac.id/aspiring-to-become-a-civil-servant-by-wenty-marina-minza/', ket: 'Di kota yang minim industri, PNS dikejar karena stabil dan bergengsi.' },
		{ ref: 'BPS. Tingkat Pengangguran Terbuka menurut Provinsi, Agustus 2021 & 2024 (via SIMREG Bappenas).', href: 'https://simreg.bappenas.go.id/home/pemantauan/tpt', ket: 'Dipakai untuk menguji hubungan pengangguran daerah dengan persaingan formasi pemda.' }
	];
</script>

<Seo
	title="Fakta formasi CPNS dari data 2021 & 2024 — Radar CASN"
	description="Formasi 1 kursi, jumlah prodi, kuota besar, instansi favorit: apa kata data hasil SKD 2021 dan 2024 sebelum kamu memilih formasi CPNS 2026."
	path="/fakta"
/>

<header class="border-b border-line bg-surface">
	<div class="container-page py-6 sm:py-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Fakta Data</span>
		</nav>

		<h1 class="page-title mt-5 font-heading font-black sm:text-5xl">Apa kata data <span class="stabilo">2021 & 2024</span>?</h1>
		<p class="page-intro mt-3 max-w-[58ch]">
			Banyak tips memilih formasi beredar. Di sini kita cek satu per satu ke hasil SKD resmi dua
			seleksi terakhir, supaya pilihanmu di 2026 berangkat dari fakta, bukan firasat. Agak panjang,
			tapi worth it.
		</p>

		<dl class="mt-6 grid grid-cols-3 divide-x divide-line rounded-control border border-line bg-cream">
			<div class="px-2 py-3 sm:px-4 sm:py-4">
				<dt class="text-sm text-muted">Formasi 2024</dt>
				<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(f.cakupan['2024'].formasi)}</dd>
			</div>
			<div class="px-2 py-3 sm:px-4 sm:py-4">
				<dt class="text-sm text-muted">Formasi 2021</dt>
				<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{angka(f.cakupan['2021'].formasi)}</dd>
			</div>
			<div class="px-2 py-3 sm:px-4 sm:py-4">
				<dt class="text-sm text-muted">Peserta SKD</dt>
				<dd class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{juta(f.cakupan['2024'].pelamar + f.cakupan['2021'].pelamar)}</dd>
			</div>
		</dl>
	</div>
</header>

<div class="container-page pt-8 sm:pt-10">
	<div class="max-w-3xl">
		<nav aria-label="Daftar isi" class="rounded-card bg-surface-2 p-4 sm:p-5">
			<p class="text-sm font-bold text-ink">Isi halaman</p>
			<ol class="mt-2 grid gap-x-6 sm:grid-cols-2">
				{#each isi as item, i (item.id)}
					<li>
						<a href="#{item.id}" class="flex min-h-11 items-center gap-2 text-sm text-brand-deep hover:underline">
							<span class="w-5 shrink-0 font-bold tabular-nums text-muted">{i + 1}.</span>{item.judul}
						</a>
					</li>
				{/each}
			</ol>
		</nav>

		<p class="mt-6 text-sm leading-relaxed text-muted">
			Cara baca: <strong class="text-ink">pelamar per kursi</strong> = peserta SKD dibagi kuota. Kami
			pakai <strong class="text-ink">median</strong> (nilai tengah) supaya beberapa formasi super ramai
			nggak menyesatkan rata-rata. Batang <span class="font-semibold text-mint-ink">hijau</span> = lebih
			longgar, <span class="font-semibold text-brick">koral</span> = lebih ramai.
		</p>

		<!-- 1 -->
		<section id="kuota-1" class="mt-10 scroll-mt-24 sm:mt-12">
			<p class="text-sm font-bold text-brand-deep">Temuan 1</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Formasi 1 kursi: sepi, tapi harus jadi juara</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Banyak yang menghindari formasi 1 kursi karena terasa “rawan”. Datanya bilang lain: per kursi,
				formasi 1 kursi <strong class="text-ink">sama sepi atau lebih sepi</strong> dibanding formasi besar.
			</p>
			<div class="mt-6 grid gap-8 sm:grid-cols-2">
				<BarFakta judul="Seleksi 2024" satuan="pelamar per kursi (median)" baris={rasio24} format={satu} maks={maksRasio} />
				<BarFakta judul="Seleksi 2021" satuan="pelamar per kursi (median)" baris={rasio21} format={satu} maks={maksRasio} />
			</div>

			<div class="mt-8 grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-start">
				<BarFakta judul="Peluang rata-rata pelamar lolos akhir" satuan="lulus akhir ÷ peserta SKD, 2024 (median)" baris={peluang} format={pct} />
				<div class="rounded-card bg-mint-soft p-4 sm:p-5">
					<p class="text-sm font-bold text-mint-ink">Bandingkan yang setara</p>
					<p class="mt-2 text-sm leading-relaxed text-ink">
						Untuk <strong>jabatan yang sama di instansi yang sama</strong>, formasi 1 kursi lebih sepi
						daripada formasi 2–9 kursi di <strong>{pct(s24['1_vs_2-9'].persenLebihSepi)}</strong> kasus
						(2024, {angka(s24['1_vs_2-9'].grup)} pasangan) dan
						<strong>{pct(s21['1_vs_2-9'].persenLebihSepi)}</strong> kasus (2021).
					</p>
					<p class="mt-2 text-sm leading-relaxed text-ink">
						Skor SKD tipikal yang lolos akhir juga hampir sama di semua ukuran kuota:
						{angka(Math.min(...k24.map((r) => r.skdMedLulus ?? 999)))}–{angka(Math.max(...k24.map((r) => r.skdMedLulus ?? 0)))}.
					</p>
				</div>
			</div>

			<div class="mt-6 rounded-card border border-sun-line bg-sun-soft p-4 sm:p-5">
				<p class="flex items-center gap-2 text-sm font-bold text-sun-ink">
					<Icon nama="waspada" class="size-5 shrink-0" />Tapi ada harganya
				</p>
				<p class="mt-2 text-sm leading-relaxed text-ink">
					Di formasi 1 kursi, cuma 3 skor SKD terbaik yang lanjut ke SKB. Jadi batasnya ditentukan segelintir
					orang. Pada jabatan dan instansi yang sama, skor minimal masuk SKB di formasi 1 kursi
					(median {angka1(skd['1_vs_10+'].medA)}) sekitar <strong>{angka1(skd['1_vs_10+'].medA - skd['1_vs_10+'].medB)} poin lebih tinggi</strong>
					dibanding formasi 10+ kursi ({angka1(skd['1_vs_10+'].medB)}).
				</p>
				<p class="mt-2 text-sm leading-relaxed text-ink">
					<strong>Kesimpulannya:</strong> 1 kursi bukan berarti pesaingnya banyak. Risikonya adalah kamu
					harus jadi yang terbaik. Kalau skor try out SKD-mu kuat, ini peluang emas. Kalau masih pas-pasan,
					formasi dengan beberapa kursi memberi ruang napas.
				</p>
			</div>
		</section>

		<!-- 2 -->
		<section id="prodi" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 2</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Jumlah prodi: faktor paling kuat</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Makin banyak jurusan yang boleh mendaftar, makin banyak orang yang bisa ikut rebutan. Dari semua
				faktor yang kami uji, inilah yang paling jelas bedanya.
			</p>
			<div class="mt-6">
				<BarFakta judul="Jumlah prodi yang boleh mendaftar, 2024" satuan="pelamar per kursi (median)" baris={prodi} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Di formasi 1 kursi efeknya lebih tajam: yang terbuka untuk 1 prodi mediannya
				<strong class="text-ink">{angka1(prodi1[0].medRasio)} pelamar</strong>, sedangkan yang terbuka untuk
				lebih dari 25 prodi mediannya <strong class="text-ink">{angka(prodi1[prodi1.length - 1].medRasio)} pelamar</strong>
				({prodi1[prodi1.length - 1].formasi} formasi).
			</p>
			<div class="mt-5 rounded-card bg-surface-2 p-4 sm:p-5">
				<p class="text-sm font-bold text-ink">Prodi langka juga menarik pelamar</p>
				<p class="mt-2 text-sm leading-relaxed text-muted">
					Formasi yang menerima prodi “eksklusif” (prodi yang hanya diterima di satu formasi itu) mediannya
					<strong class="text-ink">{angka1(f.eksklusif.ya.medRasio)}</strong> pelamar per kursi, dibanding
					<strong class="text-ink">{angka1(f.eksklusif.tidak.medRasio)}</strong> untuk yang lain. Lulusan prodi langka
					berbondong ke satu-satunya pintu yang terbuka.
				</p>
			</div>
		</section>

		<!-- 3 -->
		<section id="kuota-besar" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 3</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Kuota besar: jumlah pelamarnya melonjak</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Semua orang berpikir “kuota banyak, peluang besar”, jadi semua orang datang ke sana. Jumlah pelamarnya
				naik jauh lebih cepat daripada jumlah kursinya.
			</p>
			<div class="mt-6">
				<BarFakta judul="Jumlah pelamar per formasi, 2024" satuan="orang (median)" baris={pelamar} format={bulat} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Per kursi, formasi 50+ kursi mediannya <strong class="text-ink">{angka1(kBesar.medRasio)}</strong>, kira-kira
				{angka1((kBesar.medRasio ?? 0) / (k1.medRasio ?? 1))}× formasi 1 kursi. Klaim yang sering beredar
				(“di atas 19 kursi pelamarnya ribuan”) agak berlebihan: median formasi 20–49 kursi sekitar
				{angka(k24[4].medPelamar)} orang. Angka ribuan baru umum di formasi 50 kursi ke atas.
			</p>
		</section>

		<!-- 4 -->
		<section id="dipecah" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 4</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Jabatan yang tidak dipecah jadi rebutan</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Kebanyakan instansi memecah satu jabatan ke beberapa lokasi formasi, jadi pelamarnya menyebar. Kalau
				satu jabatan cuma punya satu pintu, semua orang menumpuk di situ.
			</p>
			<div class="mt-6">
				<BarFakta judul="Jabatan yang sama dipecah ke berapa formasi, 2024" satuan="pelamar per kursi (median)" baris={lokasi} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Catatan: secara keseluruhan, instansi yang dikenal jarang memecah formasi seperti Kejaksaan Agung dan
				Mahkamah Agung justru tergolong sepi di 2024 (sekitar 5 per kursi) karena kuotanya sangat besar.
				Cek per jabatan, bukan per instansi.
			</p>
		</section>

		<!-- 5 -->
		<section id="favorit" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 5</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Instansi dan jabatan favorit</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Gengsi itu nyata. Riset tentang pelamar CPNS menemukan status dan prestise jadi alasan utama orang
				ingin jadi PNS, bahkan lebih dari gaji. Hasilnya terlihat di data.
			</p>
			<div class="mt-6 grid gap-8 sm:grid-cols-2">
				<BarFakta judul="Instansi, 2024" satuan="pelamar per kursi (seluruh instansi)" baris={instansi} format={satu} />
				<BarFakta judul="Jabatan, 2024" satuan="pelamar per kursi (median formasi)" baris={jabatan} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Auditor, Pengadaan Barang/Jasa, dan Analis Kebijakan jauh di atas median. Sebaliknya, jabatan teknis
				yang prodinya spesifik seperti Dokter, Pranata Komputer, dan Arsiparis relatif longgar. Tidak semua
				instansi “besar” ramai: Kementerian ESDM turun dari {angka1(f.instansi.find((r) => r.nama === 'Kementerian ESDM')?.['2021'])}
				(2021) ke {angka1(f.instansi.find((r) => r.nama === 'Kementerian ESDM')?.['2024'])} (2024) per kursi.
			</p>
		</section>

		<!-- 6 -->
		<section id="kurang" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 6</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Yang ternyata nggak terlalu ngaruh</h2>
			<ul class="mt-4 divide-y divide-line border-y border-line">
				<li class="py-4">
					<p class="text-base font-bold text-ink">Pengangguran di provinsi</p>
					<p class="mt-1 text-sm leading-relaxed text-muted">
						Logikanya, daerah dengan pengangguran tinggi harusnya ramai. Ternyata korelasinya hampir nol
						(r = {angka1(f.pengangguran['2021'].rho)} di 2021, {angka1(f.pengangguran['2024'].rho)} di 2024, keduanya
						tidak signifikan). Pelamar bebas mendaftar ke provinsi mana pun, jadi pengangguran menaikkan
						jumlah pelamar <em>nasional</em>, bukan menentukan formasi mana yang ramai.
					</p>
					<div class="mt-4 grid gap-6 sm:grid-cols-2">
						<BarFakta judul="Pemda 2024" satuan="pelamar per kursi (median instansi)" baris={tpt24} format={satu} />
						<BarFakta judul="Pemda 2021" satuan="pelamar per kursi (median instansi)" baris={tpt21} format={satu} />
					</div>
				</li>
				<li class="py-4">
					<p class="text-base font-bold text-ink">Fungsional vs pelaksana</p>
					<p class="mt-1 text-sm leading-relaxed text-muted">
						Bedanya tipis: median {angka1(f.kelas.fungsional.medRasio)} vs {angka1(f.kelas.pelaksana.medRasio)} pelamar per
						kursi. Jabatan pelaksana jadi ramai terutama kalau kuotanya jumbo.
					</p>
				</li>
				<li class="py-4">
					<p class="text-base font-bold text-ink">Penempatan di kantor daerah instansi pusat</p>
					<p class="mt-1 text-sm leading-relaxed text-muted">
						Untuk jabatan yang sama, formasi di kantor daerah dan kantor pusat tidak berbeda jelas.
					</p>
				</li>
				<li class="py-4">
					<p class="text-base font-bold text-ink">Urutan teratas di dropdown SSCASN</p>
					<p class="mt-1 text-sm leading-relaxed text-muted">
						Masuk akal, tapi belum bisa kami uji karena urutan dropdown tahun lalu tidak terekam.
					</p>
				</li>
			</ul>
		</section>

		<!-- 7 -->
		<section id="pesaing" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 7</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Pesaing aslimu lebih sedikit</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Angka pelamar terlihat menakutkan, tapi tidak semua bisa melewati ambang batas SKD.
			</p>
			<dl class="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line">
				<div class="bg-field p-4 sm:p-5">
					<dt class="text-sm text-muted">Peserta lolos ambang 2024</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{pct(f.saringan['2024'].persenLulusAmbang)}</dd>
					<dd class="text-[12px] text-muted">2021: {pct(f.saringan['2021'].persenLulusAmbang)}</dd>
				</div>
				<div class="bg-field p-4 sm:p-5">
					<dt class="text-sm text-muted">Lolos ambang per kursi</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{angka1(k1.pgKursi)}</dd>
					<dd class="text-[12px] text-muted">median formasi 1 kursi, 2024</dd>
				</div>
			</dl>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Artinya, kalau kamu konsisten tembus ambang batas di try out, saingan riilmu di formasi tipikal cuma
				segelintir orang. Fokus pertama tetap: lolos ambang SKD.
			</p>
		</section>

		<!-- 8 -->
		<section id="cara-pakai" class="mt-12 scroll-mt-24 rounded-card bg-field p-5 sm:mt-14 sm:p-7">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Cara pakai temuan ini</h2>
			<ol class="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-ink">
				<li><strong>Pilih jabatan yang SKB-nya kamu kuasai.</strong> Jabatan ditentukan pendidikanmu, dan jabatan menentukan materi SKB.</li>
				<li><strong>Utamakan formasi dengan sedikit prodi.</strong> Ini pembeda paling besar di data.</li>
				<li><strong>Jangan takut 1 kursi kalau SKD-mu kuat.</strong> Pesaingnya sedikit, tapi kamu harus jadi yang terbaik.</li>
				<li><strong>Hati-hati dengan kuota jumbo dan jabatan yang tidak dipecah.</strong> Pelamarnya menumpuk.</li>
				<li><strong>Waspadai instansi dan jabatan favorit</strong> seperti BPK, BPKP, Kemenkeu, Auditor, dan PBJ.</li>
				<li><strong>Cek prodi langka.</strong> Kalau formasi menerima prodi yang jarang ada formasinya, siap-siap ramai.</li>
			</ol>
			<a href="/formasi" class="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-strong px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-brand-deep">
				<Icon nama="cari" class="size-4" />Cari formasi 2026
			</a>
		</section>

		<!-- Metode -->
		<section id="metode" class="mt-12 scroll-mt-24 sm:mt-14">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Cara hitung & batasan</h2>
			<ul class="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
				<li>
					Sumber: pengumuman hasil SKD dan hasil akhir resmi tiap instansi. Kami hanya memakai instansi yang total
					peserta per formasinya cocok (±10%) dengan rekap instansi: {f.cakupan['2024'].instansi} instansi di 2024
					dan {f.cakupan['2021'].instansi} instansi di 2021, jalur umum saja.
				</li>
				<li>Pelamar = peserta SKD, bukan seluruh pendaftar administrasi. Angka pendaftar sebenarnya lebih besar.</li>
				<li>Formasi yang sama sekali tanpa peserta tidak tercatat di pengumuman, jadi tidak ikut dihitung. Ini membuat formasi sepi terlihat sedikit lebih ramai dari aslinya.</li>
				<li>Jumlah prodi, prodi eksklusif, dan jumlah lokasi dihitung dari daftar formasi 2024.</li>
				<li>Ini pola historis, bukan ramalan. Formasi 2026 bisa berbeda, dan hubungan di atas bukan klaim sebab-akibat.</li>
				<li>Sebagian faktor diuji dari rangkuman 9 faktor pemilihan formasi yang beredar di media sosial (Vindikasi).</li>
			</ul>

			<h3 class="mt-8 text-lg font-bold">Literatur</h3>
			<ul class="mt-3 divide-y divide-line border-y border-line">
				{#each literatur as item (item.href)}
					<li class="py-3">
						<a href={item.href} target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-brand-deep underline-offset-4 hover:underline">{item.ref}</a>
						<p class="mt-1 text-sm leading-relaxed text-muted">{item.ket}</p>
					</li>
				{/each}
			</ul>
			<p class="mt-3 text-sm text-muted">
				Penjelasan estimasi 2026 ada di <a href="/tentang-data" class="font-semibold text-brand-deep underline underline-offset-2">Tentang Data</a>.
			</p>
		</section>
	</div>
</div>

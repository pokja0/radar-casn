<script lang="ts">
	import PeringkatFakta from '#lib/components/PeringkatFakta.svelte';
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
	const keb = (bin: string) => `Kebutuhan ${bin}`;

	const k24 = $derived(f.kuota2024);
	const k1 = $derived(k24.find((r) => r.bin === '1')!);
	const kBesar = $derived(k24.find((r) => r.bin === '50+')!);

	const maksRasio = $derived(Math.max(...k24.map((r) => r.medRasio ?? 0), ...f.kuota2021.map((r) => r.medRasio ?? 0)));
	const rasio24 = $derived<BarBaris[]>(k24.map((r) => ({ label: keb(r.bin), nilai: r.medRasio, ket: `${angka(r.formasi)} formasi` })));
	const rasio21 = $derived<BarBaris[]>(f.kuota2021.map((r) => ({ label: keb(r.bin), nilai: r.medRasio, ket: `${angka(r.formasi)} formasi` })));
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
	const rumpun = $derived<BarBaris[]>(
		f.rumpun.map((r) => ({ label: r.nama, nilai: r.medSkd, ket: `lolos ambang ${pct(r.lolosAmbang)}` }))
	);
	const pesaing = $derived<BarBaris[]>(
		f.pesaing.rasioSetara.map((r, i, a) => ({ label: r.bin, nilai: r.skdMinSkb, ket: `${angka(r.formasi)} formasi`, sorot: i === 0 ? 'baik' : i === a.length - 1 ? 'waspada' : 'netral' }))
	);
	const pesaingRendah = $derived(f.pesaing.rasioSetara[0]);
	const pesaingTinggi = $derived(f.pesaing.rasioSetara[f.pesaing.rasioSetara.length - 1]);
	const jenjang = $derived<BarBaris[]>(
		f.jenjang.map((r) => ({ label: r.nama, nilai: r.winRate, ket: `${angka(r.pelamar)} peserta`, sorot: r.nama === 'SMA/SMK' ? 'waspada' : 'netral' }))
	);
	const histJab = $derived<BarBaris[]>(
		f.histori.jabatan.kelompok.map((r, i) => ({ label: r.bin, nilai: r.med2024, ket: `${r.n} jabatan`, sorot: i === 0 ? 'baik' : i === 2 ? 'waspada' : 'netral' }))
	);
	const histIns = $derived<BarBaris[]>(
		f.histori.instansi.kelompok.map((r) => ({ label: r.bin, nilai: r.med2024, ket: `${r.n} instansi` }))
	);
	const maksHist = $derived(Math.max(...f.histori.jabatan.kelompok.map((r) => r.med2024 ?? 0), ...f.histori.instansi.kelompok.map((r) => r.med2024 ?? 0)));
	const tpt24 = $derived<BarBaris[]>(f.pengangguran['2024'].kelompok.map((r) => ({ label: `TPT ${r.bin}`, nilai: r.medRasio, ket: `${r.pemda} pemda` })));
	const tpt21 = $derived<BarBaris[]>(f.pengangguran['2021'].kelompok.map((r) => ({ label: `TPT ${r.bin}`, nilai: r.medRasio, ket: `${r.pemda} pemda` })));

	const s24 = $derived(f.sejenis['2024']);
	const s21 = $derived(f.sejenis['2021']);
	const skd = $derived(f.sejenis.skdMinSkb2024);

	const isi = [
		{ id: 'kebutuhan', judul: 'Kebutuhan 1 orang: tidak lebih ramai, tapi skor harus tertinggi' },
		{ id: 'prodi', judul: 'Jumlah prodi: faktor paling kuat' },
		{ id: 'dipecah', judul: 'Jabatan yang tidak dipecah jadi rebutan' },
		{ id: 'favorit', judul: 'Instansi dan jabatan favorit' },
		{ id: 'siapa', judul: 'Sepi belum tentu mudah: lihat siapa pesaingnya' },
		{ id: 'jenjang', judul: 'Peluang tiap jenjang dan jurusan timpang' },
		{ id: 'histori', judul: 'Riwayat jabatan lebih bisa dipegang' },
		{ id: 'kurang', judul: 'Yang ternyata nggak terlalu ngaruh' },
		{ id: 'pesaing', judul: 'Pesaing aslimu lebih sedikit' },
		{ id: 'peringkat', judul: 'Instansi dan formasi dengan pelamar dan skor tertinggi' },
		{ id: 'riset', judul: 'Apa kata riset' },
		{ id: 'cara-pakai', judul: 'Cara pakai temuan ini' }
	];

	// Hanya riset/data tentang Indonesia (keputusan pemilik, 12 Des 2026).
	const riset = [
		{ angka: '±28%', label: 'premi upah PNS', ket: 'PNS digaji sekitar 28% lebih tinggi dari pekerjaan alternatif pelamar yang nyaris lolos.', sumber: 'Kuipers 2023, 3,6 juta pelamar CPNS 2018–2019' },
		{ angka: '25%', label: 'premi upah PNS lulusan perguruan tinggi', ket: 'Dibanding pegawai swasta yang setara. Untuk semua pegawai 21%, lulusan SMA 11%. Makin tinggi pendidikan, makin besar daya tarik PNS.', sumber: 'Fitria 2018, data IFLS 5 (2014)' },
		{ angka: '69,4%', label: 'memilih kerja pemerintah', ket: 'Diberi dua tawaran kerja yang sama persis, 69,4% responden memilih yang di pemerintah. Kalau premi gaji PNS turun 10%, peminatnya hanya turun 3,4%; status ikut menjelaskan.', sumber: 'Kuipers 2022, survei di Indonesia' },
		{ angka: '45,9%', label: 'formasi CPNS 2024 terisi di NTT', ket: 'Bali 83,2%, NTB 83,9%. Hampir semua formasi kosong itu sebenarnya punya pelamar; pelamarnya tidak lolos ambang SKD.', sumber: 'BKN Kanreg X, Majalah X-Media 2025' }
	];

	const literatur = [
		{ ref: 'Kuipers, N. (2023). Failing the Test. American Political Science Review 117(3).', href: 'https://doi.org/10.1017/S0003055422001149', ket: 'Data administrasi 3,6 juta pelamar CPNS 2018–2019; premi upah sektor publik sekitar 28%.' },
		{ ref: 'Kuipers, N. P. (2022). Meritocracy Reconsidered: The Politics of Civil Service Recruitment. Disertasi PhD, University of California, Berkeley.', href: 'https://escholarship.org/content/qt8j72r9m3/qt8j72r9m3.pdf', ket: 'Survei di Indonesia: 69,4% responden memilih kerja pemerintah dibanding kerja swasta yang identik; premi gaji turun 10% hanya menurunkan peminat 3,4%; status ikut menjelaskan. Versi bukunya terbit 2025 di States against Nations (Cambridge University Press).' },
		{ ref: 'Fitria, R. (2018). Wage Premium of the Public Sector in Indonesia. Jurnal Wacana Kinerja 21(2).', href: 'https://jwk.lan.go.id/index.php/jwk/article/view/96', ket: 'Data IFLS 5 (2014–2015), regresi OLS: premi upah PNS 21%, lulusan SMA 11%, lulusan perguruan tinggi 25% (dengan koreksi Heckman 20%, 13%, 26%).' },
		{ ref: 'Buana, I. K. (2025). Membaca Ulang Keterisian Formasi CPNS 2024. Majalah X-Media BKN Kantor Regional X, edisi XXII.', href: 'https://denpasar.bkn.go.id/xmedia/2025-xxii-html/18-keterisian-formasi.html', ket: 'Keterisian formasi CPNS 2024 di Bali, NTB, dan NTT: 10.594 dari 20.710 formasi terisi; penyebab utamanya gagal ambang SKD, bukan sepi pelamar.' },
		{ ref: 'Minza, W. M. (2015). Aspiring to Become a Civil Servant. Inside Indonesia / PSKK UGM.', href: 'https://cpps.ugm.ac.id/aspiring-to-become-a-civil-servant-by-wenty-marina-minza/', ket: 'Di kota yang minim industri, PNS dikejar karena stabil dan bergengsi.' },
		{ ref: 'BPS. Tingkat Pengangguran Terbuka menurut Provinsi, Agustus 2021 & 2024 (via SIMREG Bappenas).', href: 'https://simreg.bappenas.go.id/home/pemantauan/tpt', ket: 'Dipakai untuk menguji hubungan pengangguran daerah dengan persaingan formasi pemda.' }
	];
</script>

<Seo
	title="Fakta formasi CPNS dari data 2021 & 2024 — Radar CASN"
	description="Jumlah kebutuhan, jumlah prodi, instansi favorit, kekuatan pesaing: apa kata data hasil SKD 2021 dan 2024 sebelum kamu memilih formasi CPNS 2026."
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
	<div class="max-w-3xl [&_p]:max-w-[65ch]">
		<nav aria-label="Daftar isi" class="rounded-card bg-surface-2 p-4 sm:p-5">
			<p class="text-sm font-bold text-ink">Isi halaman</p>
			<ol class="mt-2 grid gap-x-6 sm:grid-cols-2">
				{#each isi as item, i (item.id)}
					<li>
						<a href="#{item.id}" class="flex min-h-11 items-center gap-2 text-sm text-brand-deep hover:underline">
							<span class="w-6 shrink-0 font-bold tabular-nums text-muted">{i + 1}.</span>{item.judul}
						</a>
					</li>
				{/each}
			</ol>
		</nav>

		<p class="mt-6 text-sm leading-relaxed text-muted">
			Cara baca: <strong class="text-ink">kebutuhan</strong> = jumlah orang yang dibutuhkan satu formasi,
			sama seperti “Jumlah Kebutuhan” di SSCASN. <strong class="text-ink">Pelamar per kebutuhan</strong> =
			peserta SKD dibagi jumlah kebutuhan. Kami pakai <strong class="text-ink">median</strong> (nilai tengah)
			supaya beberapa formasi super ramai nggak menyesatkan rata-rata. Batang
			<span class="font-semibold text-mint-ink">hijau</span> = lebih longgar,
			<span class="font-semibold text-brick">koral</span> = lebih ramai atau lebih berat.
		</p>

		<!-- 1 -->
		<section id="kebutuhan" class="mt-10 scroll-mt-24 sm:mt-12">
			<p class="text-sm font-bold text-brand-deep">Temuan 1</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Kebutuhan 1 orang tidak lebih ramai, tapi menuntut skor tertinggi</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Kita bandingkan <strong class="text-ink">jabatan yang sama di instansi yang sama</strong>, yang beda hanya
				jumlah kebutuhannya. Hasilnya, formasi kebutuhan 1 orang justru sedikit lebih sepi per orang yang dibutuhkan,
				di 2021 maupun 2024.
			</p>
			<dl class="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-mint-line bg-mint-line">
				<div class="bg-mint-soft p-4 sm:p-5">
					<dt class="text-sm text-mint-ink">Kebutuhan 1 lebih sepi dari kebutuhan 2 sampai 9</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{pct(s24['1_vs_2-9'].persenLebihSepi)}</dd>
					<dd class="text-[12px] text-muted">kasus di 2024, median {angka1(s24['1_vs_2-9'].medA)} vs {angka1(s24['1_vs_2-9'].medB)}</dd>
					<dd class="mt-2 text-xl font-bold tabular-nums">{pct(s21['1_vs_2-9'].persenLebihSepi)}</dd>
					<dd class="text-[12px] text-muted">kasus di 2021, median {angka1(s21['1_vs_2-9'].medA)} vs {angka1(s21['1_vs_2-9'].medB)}</dd>
				</div>
				<div class="bg-mint-soft p-4 sm:p-5">
					<dt class="text-sm text-mint-ink">Kebutuhan 1 lebih sepi dari kebutuhan 10+</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{pct(s24['1_vs_10+'].persenLebihSepi)}</dd>
					<dd class="text-[12px] text-muted">kasus di 2024, median {angka1(s24['1_vs_10+'].medA)} vs {angka1(s24['1_vs_10+'].medB)}</dd>
					<dd class="mt-2 text-xl font-bold tabular-nums">{pct(s21['1_vs_10+'].persenLebihSepi)}</dd>
					<dd class="text-[12px] text-muted">kasus di 2021, median {angka1(s21['1_vs_10+'].medA)} vs {angka1(s21['1_vs_10+'].medB)}</dd>
				</div>
			</dl>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Yang benar-benar ramai adalah formasi jumbo: kebutuhan 50+ mediannya {angka1(kBesar.medRasio)} pelamar per
				kebutuhan, kira-kira {angka1((kBesar.medRasio ?? 0) / (k1.medRasio ?? 1))}× formasi kebutuhan 1. Banyak orang
				mengira “kebutuhan banyak = peluang besar”, jadi semua datang ke sana.
			</p>

			<div class="mt-6 rounded-card border border-sun-line bg-sun-soft p-4 sm:p-5">
				<p class="flex items-center gap-2 text-sm font-bold text-sun-ink">
					<Icon nama="waspada" class="size-5 shrink-0" />Tapi ada harganya
				</p>
				<p class="mt-2 text-sm leading-relaxed text-ink">
					Di formasi kebutuhan 1 orang, cuma 3 skor SKD terbaik yang lanjut ke SKB. Skor minimal masuk SKB-nya
					(median {angka1(skd['1_vs_10+'].medA)}) sekitar <strong>{angka1(skd['1_vs_10+'].medA - skd['1_vs_10+'].medB)} poin lebih tinggi</strong>
					dibanding formasi kebutuhan 10+ ({angka1(skd['1_vs_10+'].medB)}). Kalau try out SKD-mu kuat, ini peluang bagus.
					Kalau masih pas-pasan, formasi dengan beberapa kebutuhan memberi ruang napas.
				</p>
			</div>

			<details class="mt-6 rounded-card border border-line bg-surface px-4 py-1.5 sm:px-5">
				<summary class="cursor-pointer py-2.5 text-sm font-bold text-ink">Kenapa grafik mentah 2021 dan 2024 kelihatan bertolak belakang?</summary>
				<div class="pb-3">
					<p class="mt-2 text-sm leading-relaxed text-muted">
						Grafik di bawah mencampur semua instansi dan jabatan. Di 2021, formasi kebutuhan 1 orang terlihat paling
						ramai, di 2024 justru termasuk paling sepi. Penyebabnya campuran instansi tiap tahun berbeda, bukan jumlah
						kebutuhannya. Formasi kebutuhan 50+ di 2021 juga hanya {f.kuota2021[f.kuota2021.length - 1].formasi}, terlalu sedikit untuk
						disimpulkan. Karena itu perbandingan setara di atas lebih bisa dipegang.
					</p>
					<div class="mt-5 grid gap-8 sm:grid-cols-2">
						<BarFakta judul="Seleksi 2024 (mentah)" satuan="pelamar per kebutuhan (median)" baris={rasio24} format={satu} maks={maksRasio} />
						<BarFakta judul="Seleksi 2021 (mentah)" satuan="pelamar per kebutuhan (median)" baris={rasio21} format={satu} maks={maksRasio} />
					</div>
				</div>
			</details>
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
				<BarFakta judul="Jumlah prodi yang boleh mendaftar, 2024" satuan="pelamar per kebutuhan (median)" baris={prodi} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Di formasi kebutuhan 1 orang efeknya lebih tajam: yang terbuka untuk 1 prodi mediannya
				<strong class="text-ink">{angka1(prodi1[0].medRasio)} pelamar</strong>, sedangkan yang terbuka untuk
				lebih dari 25 prodi mediannya <strong class="text-ink">{angka(prodi1[prodi1.length - 1].medRasio)} pelamar</strong>
				({prodi1[prodi1.length - 1].formasi} formasi).
			</p>
			<div class="mt-5 rounded-card bg-surface-2 p-4 sm:p-5">
				<p class="text-sm font-bold text-ink">Prodi langka juga menarik pelamar</p>
				<p class="mt-2 text-sm leading-relaxed text-muted">
					Formasi yang menerima prodi “eksklusif” (prodi yang hanya diterima di satu formasi itu) mediannya
					<strong class="text-ink">{angka1(f.eksklusif.ya.medRasio)}</strong> pelamar per kebutuhan, dibanding
					<strong class="text-ink">{angka1(f.eksklusif.tidak.medRasio)}</strong> untuk yang lain. Lulusan prodi langka
					berbondong ke satu-satunya pintu yang terbuka.
				</p>
			</div>
		</section>

		<!-- 3 -->
		<section id="dipecah" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 3</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Jabatan yang tidak dipecah jadi rebutan</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Kebanyakan instansi memecah satu jabatan ke beberapa lokasi formasi, jadi pelamarnya menyebar. Kalau
				satu jabatan cuma punya satu pintu, semua orang menumpuk di situ.
			</p>
			<div class="mt-6">
				<BarFakta judul="Jabatan yang sama dipecah ke berapa formasi, 2024" satuan="pelamar per kebutuhan (median)" baris={lokasi} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Catatan: secara keseluruhan, instansi yang dikenal jarang memecah formasi seperti Kejaksaan Agung dan
				Mahkamah Agung justru tergolong sepi di 2024 (sekitar 5 per kebutuhan) karena kebutuhannya sangat besar.
				Cek per jabatan, bukan per instansi.
			</p>
		</section>

		<!-- 4 -->
		<section id="favorit" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 4</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Instansi dan jabatan favorit</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Gengsi itu nyata (lihat <a href="#riset" class="font-semibold text-brand-deep underline underline-offset-2">Apa kata riset</a>),
				dan hasilnya terlihat di data.
			</p>
			<div class="mt-6 grid gap-8 sm:grid-cols-2">
				<BarFakta judul="Instansi, 2024" satuan="pelamar per kebutuhan (seluruh instansi)" baris={instansi} format={satu} />
				<BarFakta judul="Jabatan, 2024" satuan="pelamar per kebutuhan (median formasi)" baris={jabatan} format={satu} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Auditor, Pengadaan Barang/Jasa, dan Analis Kebijakan jauh di atas median. Sebaliknya, jabatan teknis
				yang prodinya spesifik seperti Dokter, Pranata Komputer, dan Arsiparis relatif longgar. Tidak semua
				instansi “besar” ramai: Kementerian ESDM turun dari {angka1(f.instansi.find((r) => r.nama === 'Kementerian ESDM')?.['2021'])}
				(2021) ke {angka1(f.instansi.find((r) => r.nama === 'Kementerian ESDM')?.['2024'])} (2024) per kebutuhan.
			</p>
		</section>

		<!-- 5 -->
		<section id="siapa" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 5</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Sepi belum tentu mudah: lihat siapa pesaingnya</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Kemampuan SKD rata-rata lulusan tiap rumpun ilmu ternyata cukup beda. Lulusan MIPA dan teknik cenderung
				mencetak skor lebih tinggi.
			</p>
			<div class="mt-6">
				<BarFakta judul="Skor SKD peserta per rumpun ilmu, 2024" satuan="median skor SKD (maks. 550)" baris={rumpun} format={bulat} maks={400} />
			</div>
			<p class="mt-6 text-base leading-relaxed text-muted">
				Efeknya terasa di formasi. Kami mengelompokkan formasi berdasarkan prodi pelamarnya, lalu membandingkan
				formasi dengan tingkat keramaian yang sama (6–12 pelamar per kebutuhan).
			</p>
			<div class="mt-5">
				<BarFakta judul="Skor SKD minimal untuk masuk SKB, 2024" satuan="median, menurut kekuatan prodi pesaing (6–12 pelamar per kebutuhan)" baris={pesaing} format={bulat} maks={400} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Dengan keramaian yang sama, batas masuk SKB di formasi yang pesaingnya dari prodi “kuat” sekitar
				<strong class="text-ink">{angka(pesaingTinggi.skdMinSkb - pesaingRendah.skdMinSkb)} poin lebih tinggi</strong>
				({angka(pesaingTinggi.skdMinSkb)} vs {angka(pesaingRendah.skdMinSkb)}). Jadi sebelum senang karena formasi
				terlihat sepi, cek dulu prodi apa saja yang boleh mendaftar.
			</p>
		</section>

		<!-- 6 -->
		<section id="jenjang" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 6</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Peluang tiap jenjang dan jurusan timpang</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				“Win rate” di sini = peserta yang lulus akhir dibagi seluruh peserta SKD dari jenjang atau jurusan itu.
			</p>
			<div class="mt-6">
				<BarFakta judul="Win rate per jenjang pendidikan, 2024" satuan="% peserta SKD yang lulus akhir" baris={jenjang} format={pct} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Lulusan SMA/SMK paling berat: ratusan ribu peserta berebut sedikit formasi. Menariknya, D-III justru lebih
				sering lolos daripada S-1, karena formasi D-III lebih sedikit peminatnya.
			</p>
			<p class="mt-3 text-sm leading-relaxed text-muted">
				Pola 2021 sama: SMA/SMK 1,4%, S-1 3,0%, D-III 9,4%, profesi 13,1%, dan S-2 15,5%. Data 2021 hanya memuat
				kode pendidikan BKN, jadi jenjangnya kami tebak dari kode itu dan nama jabatan; jurusannya belum bisa
				dirinci.
			</p>
			<div class="mt-5 grid gap-4 sm:grid-cols-2">
				<div class="rounded-card bg-mint-soft p-4">
					<p class="text-sm font-bold text-mint-ink">Win rate tertinggi</p>
					<ul class="mt-2 space-y-1.5 text-sm">
						{#each f.prodiWin.atas as p (p.nama)}
							<li class="flex justify-between gap-3"><span class="min-w-0">{p.nama}</span><span class="font-bold tabular-nums">{pct(p.winRate)}</span></li>
						{/each}
					</ul>
				</div>
				<div class="rounded-card bg-brick-soft p-4">
					<p class="text-sm font-bold text-brick">Win rate terendah</p>
					<ul class="mt-2 space-y-1.5 text-sm">
						{#each f.prodiWin.bawah as p (p.nama)}
							<li class="flex justify-between gap-3"><span class="min-w-0">{p.nama}</span><span class="font-bold tabular-nums">{pct(p.winRate)}</span></li>
						{/each}
					</ul>
				</div>
			</div>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Hanya jurusan dengan minimal {angka(f.prodiWin.minPelamar)} peserta. Win rate rendah di prodi kependidikan
				kemungkinan karena formasi guru di 2024 lebih banyak dibuka lewat PPPK, bukan karena lulusannya lemah.
				Gunakan ini sebagai gambaran seberapa sesak jalurmu, bukan untuk menilai jurusan.
			</p>
		</section>

		<!-- 7 -->
		<section id="histori" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 7</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Riwayat jabatan lebih bisa dipegang</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Apakah yang ramai tahun lalu akan ramai lagi? Untuk <strong class="text-ink">jabatan</strong>, iya. Untuk
				<strong class="text-ink">instansi</strong>, tidak terlalu.
			</p>
			<div class="mt-6 grid gap-8 sm:grid-cols-2">
				<BarFakta judul="Per jabatan" satuan="pelamar per kebutuhan di 2024 (median)" baris={histJab} format={satu} maks={maksHist} />
				<BarFakta judul="Per instansi" satuan="pelamar per kebutuhan di 2024 (median)" baris={histIns} format={satu} maks={maksHist} />
			</div>
			<p class="mt-5 text-sm leading-relaxed text-muted">
				Korelasi peringkat 2021→2024: <strong class="text-ink">{angka1(f.histori.jabatan.rho)}</strong> untuk jabatan
				({f.histori.jabatan.n} jabatan dengan kebutuhan ≥10 di kedua tahun), tapi hanya
				<strong class="text-ink">{angka1(f.histori.instansi.rho)}</strong> untuk instansi (tidak signifikan). Jumlah kebutuhan
				per instansi berubah drastis tiap tahun, sedangkan minat pada suatu jabatan cenderung stabil.
			</p>
		</section>

		<!-- 8 -->
		<section id="kurang" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 8</p>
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
						<BarFakta judul="Pemda 2024" satuan="pelamar per kebutuhan (median instansi)" baris={tpt24} format={satu} />
						<BarFakta judul="Pemda 2021" satuan="pelamar per kebutuhan (median instansi)" baris={tpt21} format={satu} />
					</div>
				</li>
				<li class="py-4">
					<p class="text-base font-bold text-ink">Fungsional vs pelaksana</p>
					<p class="mt-1 text-sm leading-relaxed text-muted">
						Bedanya tipis: median {angka1(f.kelas.fungsional.medRasio)} vs {angka1(f.kelas.pelaksana.medRasio)} pelamar per
						kebutuhan. Jabatan pelaksana jadi ramai terutama kalau kebutuhannya jumbo.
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

		<!-- 9 -->
		<section id="pesaing" class="mt-12 scroll-mt-24 sm:mt-14">
			<p class="text-sm font-bold text-brand-deep">Temuan 9</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Pesaing aslimu lebih sedikit</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Angka pelamar terlihat menakutkan, tapi tidak semua bisa melewati ambang batas SKD.
			</p>
			<dl class="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
				<div class="bg-field p-4 sm:p-5">
					<dt class="text-sm text-muted">Peserta lolos ambang 2024</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{pct(f.saringan['2024'].persenLulusAmbang)}</dd>
					<dd class="text-[12px] text-muted">2021: {pct(f.saringan['2021'].persenLulusAmbang)}</dd>
				</div>
				<div class="bg-field p-4 sm:p-5">
					<dt class="text-sm text-muted">Lolos ambang per kebutuhan</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{angka1(k1.pgKursi)}</dd>
					<dd class="text-[12px] text-muted">median formasi kebutuhan 1, 2024</dd>
				</div>
				<div class="col-span-2 bg-field p-4 sm:col-span-1 sm:p-5">
					<dt class="text-sm text-muted">Kebutuhan yang tak terisi 2024</dt>
					<dd class="mt-1 text-2xl font-bold tabular-nums">{pct(f.kebutuhanKosong.persen)}</dd>
					<dd class="text-[12px] text-muted">{angka(f.kebutuhanKosong.kosong)} dari {angka(f.kebutuhanKosong.total)} orang</dd>
				</div>
			</dl>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Artinya, kalau kamu konsisten tembus ambang batas di try out, saingan riilmu di formasi tipikal cuma
				segelintir orang. Fokus pertama tetap: lolos ambang SKD.
			</p>
		</section>

		<!-- Riset -->
		<PeringkatFakta {data} />

		<section id="riset" class="mt-12 scroll-mt-24 sm:mt-14">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Apa kata riset</h2>
			<p class="mt-3 text-base leading-relaxed text-muted">
				Kenapa orang tetap berbondong-bondong ke formasi tertentu? Beberapa penelitian memberi petunjuk.
			</p>
			<dl class="mt-5 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
				{#each riset as r (r.label)}
					<div class="bg-surface p-4 sm:p-5">
						<dt class="text-sm text-muted">{r.label}</dt>
						<dd class="mt-1 text-2xl font-bold tabular-nums">{r.angka}</dd>
						<dd class="mt-1 text-sm leading-relaxed text-ink">{r.ket}</dd>
						<dd class="mt-1 text-[12px] text-muted">{r.sumber}</dd>
					</div>
				{/each}
			</dl>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Riset di Indonesia sepakat: PNS dibayar lebih dan dianggap bergengsi, terutama bagi lulusan perguruan tinggi.
				Itu sebabnya instansi dan jabatan favorit di Temuan 4 selalu penuh. Data BKN juga mengingatkan bahwa formasi
				kosong biasanya bukan karena tanpa pelamar, tapi karena tidak ada yang lolos ambang SKD. Soal pengangguran
				daerah, uji kami di Temuan 8 tidak menemukan pengaruh pada ramai-sepinya formasi.
			</p>
		</section>

		<!-- Cara pakai -->
		<section id="cara-pakai" class="mt-12 scroll-mt-24 rounded-card bg-field p-5 sm:mt-14 sm:p-7">
			<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">Cara pakai temuan ini</h2>
			<ol class="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-ink">
				<li><strong>Pilih jabatan yang SKB-nya kamu kuasai.</strong> Jabatan ditentukan pendidikanmu, dan jabatan menentukan materi SKB.</li>
				<li><strong>Utamakan formasi dengan sedikit prodi.</strong> Ini pembeda paling besar di data.</li>
				<li><strong>Jangan takut kebutuhan 1 orang kalau SKD-mu kuat.</strong> Pesaingnya tidak lebih banyak, tapi kamu harus jadi yang terbaik.</li>
				<li><strong>Cek siapa pesaingmu.</strong> Formasi yang terbuka untuk prodi MIPA/teknik biasanya butuh skor SKD lebih tinggi.</li>
				<li><strong>Hati-hati dengan kebutuhan jumbo dan jabatan yang tidak dipecah.</strong> Pelamarnya menumpuk.</li>
				<li><strong>Waspadai instansi dan jabatan favorit</strong> seperti BPK, BPKP, Kemenkeu, Auditor, dan PBJ.</li>
				<li><strong>Pakai riwayat jabatan, bukan instansi.</strong> Jabatan yang ramai di tahun lalu cenderung ramai lagi.</li>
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
				<li>“Kekuatan prodi pesaing” = rata-rata median skor SKD nasional dari prodi para pelamar formasi itu, dibagi ke empat kelompok sama besar. Hanya formasi yang pelamarnya minimal 3× kebutuhan (ada seleksi nyata).</li>
				<li>Win rate jenjang dan jurusan dari rekap peserta 2024 per pendidikan; bergantung pada berapa banyak formasi yang dibuka untuk jurusan itu.</li>
				<li>Ini pola historis, bukan ramalan. Formasi 2026 bisa berbeda, dan hubungan di atas bukan klaim sebab-akibat.</li>
				<li>Sebagian faktor diuji dari rangkuman 9 faktor pemilihan formasi yang beredar di media sosial (Vindikasi).</li>
			</ul>

			<h3 class="mt-8 text-lg font-bold">Literatur</h3>
			<ul class="mt-3 divide-y divide-line border-y border-line">
				{#each literatur as item (item.href)}
					<li class="py-3">
						<a href={item.href} target="_blank" rel="noopener noreferrer" class="-mt-3 block pt-3 text-sm font-semibold text-brand-deep underline-offset-4 hover:underline">{item.ref}</a>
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

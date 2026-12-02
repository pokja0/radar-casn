<script lang="ts">
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import { site, socialsConfigured } from '#lib/site';
</script>

<svelte:head>
	<title>Tentang Radar Formasi</title>
	<meta name="description" content="Tentang Radar Formasi, proyek pemetaan peluang formasi CPNS 2026." />
</svelte:head>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[11px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Tentang</span>
	</nav>

	<div class="mt-2 flex flex-wrap items-center gap-4">
		<img
			src="/pitulabs-logo.png"
			alt="Pitu Labs"
			width="868"
			height="782"
			class="h-20 w-auto"
		/>
		<div class="hidden h-12 w-px bg-line sm:block"></div>
		<div>
			<h1 class="text-2xl font-extrabold tracking-tight sm:text-3xl">{site.name}</h1>
			<p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
				Produk Pitu Labs · CPNS 2026
			</p>
		</div>
	</div>

	<div class="mt-6 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
		<div class="space-y-4">
			<section class="card-base p-5">
				<h2 class="text-sm font-bold">Kenapa dibuat</h2>
				<p class="mt-2 text-xs leading-relaxed text-muted">
					Memilih formasi CPNS sering dilakukan dengan menebak. Radar Formasi mencoba
					membuat keputusan itu lebih terukur: berapa kursi, seberapa ketat persaingan
					menurut histori, skor SKD acuan, dan seberapa jauh lokasi penempatan dari rumah.
				</p>
				<p class="mt-2 text-xs leading-relaxed text-muted">
					Situs ini adalah lapisan publik dari proyek <strong class="text-ink">Scraping CASN</strong>
					yang dikembangkan <strong class="text-ink">Pitu Labs</strong>. Data mentah tidak pernah
					memuat identitas pelamar; seluruh produk bersifat Non-PII.
				</p>
			</section>

			<section class="card-base p-5">
				<h2 class="text-sm font-bold">Prinsip</h2>
				<ul class="mt-2 space-y-2 text-xs text-muted">
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Tunjukkan angka apa adanya, termasuk cakupan data yang belum 100%.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Setiap estimasi diberi label dan dijelaskan metodenya.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Tidak ada data pribadi, tidak ada pendaftaran akun, tidak ada iklan.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Selalu arahkan pengguna ke pengumuman resmi SSCASN BKN.</li>
				</ul>
			</section>

			<section class="card-base p-5">
				<h2 class="text-sm font-bold">Ikuti Pitu Labs</h2>
				{#if socialsConfigured}
					<p class="mt-2 text-xs text-muted">Konten singkat, pembaruan data, dan tips memilih formasi.</p>
					<div class="mt-3"><SocialLinks /></div>
				{:else}
					<p class="mt-2 text-xs leading-relaxed text-muted">
						Tautan Instagram dan YouTube belum diatur. Isi
						<code class="rounded bg-paper px-1 py-0.5">src/lib/site.ts</code> untuk
						menampilkannya di header, footer, dan halaman ini.
					</p>
				{/if}
			</section>
		</div>

		<aside class="space-y-3">
			<div class="card-base p-4">
				<p class="text-[10px] font-semibold uppercase tracking-wide text-muted">Tautan</p>
				<ul class="mt-2 space-y-2 text-xs">
					<li><a class="text-ink hover:text-brand-deep" href="/tentang-data">Sumber & metodologi data</a></li>
					<li><a class="text-ink hover:text-brand-deep" href="/formasi">Jelajah formasi</a></li>
					<li><a class="text-ink hover:text-brand-deep" href="/instansi">Ringkasan instansi</a></li>
					<li>
						<a class="text-ink hover:text-brand-deep" href={site.repo} target="_blank" rel="noopener noreferrer">
							Repo GitHub ↗
						</a>
					</li>
				</ul>
			</div>

			<div class="rounded-card border border-brand-line/40 bg-brand-soft/60 p-4">
				<p class="text-xs font-bold">Bukan situs resmi</p>
				<p class="mt-1 text-[11px] leading-relaxed text-muted">
					Radar Formasi tidak berafiliasi dengan BKN atau instansi mana pun. Informasi resmi
					ada di sscasn.bkn.go.id.
				</p>
			</div>
		</aside>
	</div>
</div>

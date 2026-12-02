<script lang="ts">
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import { site, socialsConfigured } from '#lib/site';
</script>

<svelte:head>
	<title>Tentang Radar Formasi</title>
	<meta name="description" content="Kenalan sama Radar Formasi, produk Pitu Labs untuk cari formasi CPNS 2026." />
</svelte:head>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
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
			class="aspect-[868/782] h-20 w-auto"
		/>
		<div class="hidden h-12 w-px bg-line sm:block"></div>
		<div>
			<h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">{site.name}</h1>
			<p class="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
				Produk Pitu Labs · CPNS 2026
			</p>
		</div>
	</div>

	<div class="mt-6 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
		<div class="space-y-4">
			<section class="card-base p-5">
				<h2 class="text-base font-bold">Kenapa kami bikin ini?</h2>
				<p class="mt-2 text-sm leading-relaxed text-muted">
					Milih formasi CPNS tuh seringnya cuma nebak. Radar Formasi bikin keputusan itu
					lebih terukur: berapa kursinya, seberapa ketat menurut histori, skor SKD acuannya,
					dan seberapa jauh lokasi penempatan dari rumah.
				</p>
				<p class="mt-2 text-sm leading-relaxed text-muted">
					Ini lapisan publik dari proyek <strong class="text-ink">Scraping CASN</strong> yang
					dikembangkan <strong class="text-ink">Pitu Labs</strong>. Data mentahnya nggak pernah
					memuat identitas pelamar; semua produk Non-PII.
				</p>
			</section>

			<section class="card-base p-5">
				<h2 class="text-base font-bold">Prinsip</h2>
				<ul class="mt-2 space-y-2 text-sm text-muted">
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Tunjukkan angka apa adanya, termasuk kalau cakupannya belum 100%.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Setiap estimasi dikasih label dan dijelasin metodenya.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Nggak ada data pribadi, nggak ada akun, nggak ada iklan.</li>
					<li class="flex gap-2"><span class="text-brand-deep">•</span> Selalu arahin ke pengumuman resmi SSCASN BKN.</li>
				</ul>
			</section>

			<section class="card-base p-5">
				<h2 class="text-base font-bold">Ikuti Pitu Labs</h2>
				{#if socialsConfigured}
					<p class="mt-2 text-sm text-muted">Konten singkat, update data, dan tips milih formasi.</p>
					<div class="mt-3"><SocialLinks /></div>
				{:else}
					<p class="mt-2 text-sm leading-relaxed text-muted">
						Tautan Instagram dan YouTube belum diatur. Isi
						<code class="rounded bg-paper px-1 py-0.5">src/lib/site.ts</code> untuk
						menampilkannya di header, footer, dan halaman ini.
					</p>
				{/if}
			</section>
		</div>

		<aside class="space-y-3">
			<div class="card-base p-4">
				<p class="text-[12px] font-semibold uppercase tracking-wide text-muted">Tautan</p>
				<ul class="mt-2 space-y-2 text-sm">
					<li><a class="text-ink hover:text-brand-deep" href="/tentang-data">Sumber & metodologi data</a></li>
					<li><a class="text-ink hover:text-brand-deep" href="/formasi">Cari formasi</a></li>
					<li><a class="text-ink hover:text-brand-deep" href="/instansi">Kenalan sama instansi</a></li>
					<li>
						<a class="text-ink hover:text-brand-deep" href={site.repo} target="_blank" rel="noopener noreferrer">
							Repo GitHub ↗
						</a>
					</li>
				</ul>
			</div>

			<div class="rounded-card border border-brand-line/40 bg-brand-soft/60 p-4">
				<p class="text-sm font-bold">Bukan situs resmi</p>
				<p class="mt-1 text-[13px] leading-relaxed text-muted">
					Radar Formasi nggak berafiliasi dengan BKN atau instansi mana pun. Info resmi
					ada di sscasn.bkn.go.id.
				</p>
			</div>
		</aside>
	</div>
</div>

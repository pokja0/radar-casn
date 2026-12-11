<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import { site, socialsConfigured } from '#lib/site';
</script>

<Seo
	title="Tentang Radar CASN"
	description="Kenalan sama Radar CASN, produk Pitu Labs untuk cari formasi CPNS 2026."
	path="/tentang"
/>

<div class="container-page py-6 sm:py-10">
	<header class="border-b border-line pb-6 sm:pb-9">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="-my-3 inline-block py-3 hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Tentang</span>
		</nav>
		<div class="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:mt-7">
			<div class="min-w-0">
				<h1 class="font-heading text-4xl leading-tight font-black tracking-tight [overflow-wrap:break-word] sm:text-6xl">
					{site.name}
				</h1>
				<p class="page-intro mt-2">Produk Pitu Labs untuk formasi CPNS 2026.</p>
			</div>
			<img
				src="/pitulabs-logo.png"
				alt="Pitu Labs"
				width="1600"
				height="431"
				class="col-start-2 h-auto w-24 object-contain sm:w-36"
			/>
		</div>
	</header>

	<div class="grid gap-8 pt-7 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,0.45fr)] lg:gap-12 lg:pt-9">
		<article class="min-w-0">
			<section>
				<h2 class="text-xl font-extrabold tracking-tight sm:text-2xl">Kenapa kami bikin ini?</h2>
				<p class="mt-3 max-w-[65ch] text-base leading-relaxed text-muted">
					Milih formasi CPNS tuh seringnya cuma nebak. Radar CASN bantu kamu membandingkan
					kuota, <a href="/tentang-data" class="font-semibold text-brand-deep underline underline-offset-2">estimasi persaingan</a>
					berdasarkan histori, dan skor SKD acuan. Kamu juga bisa mengurutkan formasi dari
					lokasi penempatan terdekat.
				</p>
				<p class="mt-3 max-w-[65ch] text-base leading-relaxed text-muted">
					Radar CASN dikembangkan <strong class="text-ink">Pitu Labs</strong> dari data
					formasi SSCASN BKN dan pengumuman resmi instansi. Data yang kami tampilkan tidak
					memuat identitas pelamar. Semuanya agregat Non-PII.
				</p>
			</section>

			<section class="mt-7 border-t border-line pt-6">
				<h2 class="text-xl font-extrabold tracking-tight sm:text-2xl">Prinsip</h2>
				<ul class="mt-3 max-w-[65ch] list-disc space-y-2 ps-5 text-base leading-relaxed text-muted marker:text-brand">
					<li>Tunjukkan angka apa adanya, termasuk kalau cakupannya belum 100%.</li>
					<li>Setiap estimasi dikasih label dan dijelasin metodenya.</li>
					<li>Nggak ada data pribadi, nggak ada akun, nggak ada iklan.</li>
					<li>Selalu arahin ke pengumuman resmi SSCASN BKN.</li>
				</ul>
			</section>

			<section class="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
				<div>
					<h2 class="text-xl font-extrabold tracking-tight sm:text-2xl">Ikuti Pitu Labs</h2>
					{#if socialsConfigured}
						<p class="mt-2 text-base leading-relaxed text-muted">Konten singkat, update data, dan tips milih formasi.</p>
					{:else}
						<p class="mt-2 text-base leading-relaxed text-muted">Tautan Instagram dan YouTube belum diatur.</p>
					{/if}
				</div>
				{#if socialsConfigured}<SocialLinks />{/if}
			</section>
		</article>

		<aside class="min-w-0 lg:border-s lg:border-line lg:ps-7">
			<nav aria-labelledby="tautan-tentang">
				<h2 id="tautan-tentang" class="text-base font-bold">Tautan</h2>
				<ul class="mt-2 divide-y divide-line border-y border-line text-base">
					<li><a class="block py-3 text-ink hover:text-brand-deep hover:underline" href="/tentang-data">Sumber & metodologi data</a></li>
					<li><a class="block py-3 text-ink hover:text-brand-deep hover:underline" href="/formasi">Cari formasi</a></li>
					<li><a class="block py-3 text-ink hover:text-brand-deep hover:underline" href="/instansi">Kenalan sama instansi</a></li>
					<li><a class="block py-3 text-ink hover:text-brand-deep hover:underline" href="/tentang-data#sumber">Sumber pengumuman resmi</a></li>
				</ul>
			</nav>

			<section class="mt-5 rounded-card bg-surface-2 p-4">
				<h2 class="text-base font-bold">Bukan situs resmi</h2>
				<p class="mt-1 text-sm leading-relaxed text-muted">
					Radar CASN nggak berafiliasi dengan BKN atau instansi mana pun. Info resmi
					ada di sscasn.bkn.go.id.
				</p>
			</section>
		</aside>
	</div>
</div>

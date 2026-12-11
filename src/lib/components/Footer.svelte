<script lang="ts">
	import { site } from '#lib/site';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';

	const tahun = new Date().getFullYear();
</script>

<footer class="mt-12 border-t-4 border-sun bg-surface-2 sm:mt-16">
	<div class="container-page grid gap-7 py-8 sm:grid-cols-2 sm:py-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1.1fr)]">
		<div class="sm:col-span-2 lg:col-span-1">
			<a href="/" class="inline-flex min-h-11 items-center">
				<img
					src="/pitulabs-logo.png"
					alt="Pitu Labs"
					width="1600"
					loading="lazy"
					height="431"
					class="h-8 w-auto"
				/>
			</a>
			<p class="mt-2 text-base font-extrabold tracking-tight">{site.name}</p>
			<p class="text-sm text-muted">
				Produk Pitu Labs
			</p>
			<p class="mt-3 max-w-xs text-base leading-relaxed text-muted">{site.description}</p>
			<div class="mt-4">
				<SocialLinks />
			</div>
		</div>

		<div>
			<h2 class="text-base font-extrabold">Jelajahi</h2>
			<ul class="mt-2 text-sm leading-relaxed">
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/formasi">Cari formasi</a></li>
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/instansi">Kenalan sama instansi</a></li>
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/bandingkan">Adu formasi</a></li>
			</ul>
		</div>

		<div>
			<h2 class="text-base font-extrabold">Data</h2>
			<ul class="mt-2 text-sm leading-relaxed">
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/fakta">Fakta data 2021 & 2024</a></li>
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/tentang-data">Sumber & metodologi</a></li>
				<li><a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/tentang-data#dasar-hukum">Dasar hukum</a></li>
				<li>
					<a class="inline-flex min-h-11 items-center text-ink hover:text-brand-deep" href="/tentang-data#sumber">
						Sumber pengumuman resmi
					</a>
				</li>
			</ul>
		</div>

		<div>
			<h2 class="text-base font-extrabold">Catatan</h2>
			<p class="mt-3 text-sm leading-relaxed text-muted">
				Angka persaingan dan SKD itu <strong class="text-ink">estimasi</strong>, bukan angka resmi
				BKN. Anggap rambu, bukan vonis. Tetap cek pengumuman resmi SSCASN, ya.
			</p>
		</div>
	</div>

	<div class="border-t border-brand-line">
		<div
			class="container-page flex flex-col gap-3 py-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"
		>
			<p>© {tahun} {site.name}. Data Non-PII.</p>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				<p>Peta © OpenStreetMap contributors (ODbL). Data dari SSCASN BKN dan pengumuman instansi.</p>
				<ShareButton
					title={`${site.name} — ${site.tagline}`}
					text={site.description}
					url={site.url}
					label="Bagikan situs"
				/>
			</div>
		</div>
	</div>
</footer>

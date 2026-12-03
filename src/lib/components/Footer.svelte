<script lang="ts">
	import { site } from '#lib/site';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';

	const tahun = new Date().getFullYear();
</script>

<footer class="mt-16 border-t border-line bg-surface">
	<div class="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
		<div class="sm:col-span-2 lg:col-span-1">
			<a href="/" class="inline-flex">
				<img
					src="/pitulabs-logo.png"
					alt="Pitu Labs"
					width="868"
					height="782"
					class="aspect-[868/782] h-16 w-auto"
				/>
			</a>
			<p class="mt-2 text-base font-extrabold tracking-tight">{site.name}</p>
			<p class="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
				Produk Pitu Labs
			</p>
			<p class="mt-3 max-w-xs text-base leading-relaxed text-muted">{site.description}</p>
			<div class="mt-4">
				<SocialLinks />
			</div>
		</div>

		<div>
			<h2 class="text-sm font-bold uppercase tracking-[0.12em] text-muted">Jelajahi</h2>
			<ul class="mt-3 space-y-2 text-base">
				<li><a class="text-ink hover:text-brand-deep" href="/formasi">Cari formasi</a></li>
				<li>
					<a class="text-ink hover:text-brand-deep" href="/formasi?tampilan=tabel">
						Tabel lengkap
					</a>
				</li>
				<li><a class="text-ink hover:text-brand-deep" href="/instansi">Kenalan sama instansi</a></li>
				<li><a class="text-ink hover:text-brand-deep" href="/bandingkan">Adu formasi</a></li>
			</ul>
		</div>

		<div>
			<h2 class="text-sm font-bold uppercase tracking-[0.12em] text-muted">Data</h2>
			<ul class="mt-3 space-y-2 text-base">
				<li><a class="text-ink hover:text-brand-deep" href="/tentang-data">Sumber & metodologi</a></li>
				<li><a class="text-ink hover:text-brand-deep" href="/tentang-data#dasar-hukum">Dasar hukum</a></li>
				<li>
					<a class="text-ink hover:text-brand-deep" href="/tentang-data#sumber">
						Sumber pengumuman resmi
					</a>
				</li>
			</ul>
		</div>

		<div>
			<h2 class="text-sm font-bold uppercase tracking-[0.12em] text-muted">Catatan</h2>
			<p class="mt-3 text-sm leading-relaxed text-muted">
				Angka persaingan dan SKD itu <strong class="text-ink">estimasi</strong>, bukan angka resmi
				BKN. Anggap rambu, bukan vonis. Tetap cek pengumuman resmi SSCASN, ya.
			</p>
		</div>
	</div>

	<div class="border-t border-line">
		<div
			class="container-page flex flex-col gap-3 py-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"
		>
			<p>© {tahun} {site.name}. Data Non-PII.</p>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				<p>Peta: © OpenStreetMap contributors (ODbL) · Angka: SSCASN BKN & pengumuman instansi</p>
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

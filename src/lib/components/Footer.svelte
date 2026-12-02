<script lang="ts">
	import { site } from '#lib/site';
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
					class="h-16 w-auto"
				/>
			</a>
			<p class="mt-2 text-sm font-extrabold tracking-tight">{site.name}</p>
			<p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
				Produk Pitu Labs
			</p>
			<p class="mt-3 max-w-xs text-sm leading-relaxed text-muted">{site.description}</p>
			<div class="mt-4">
				<SocialLinks />
			</div>
		</div>

		<div>
			<h2 class="text-xs font-bold uppercase tracking-[0.12em] text-muted">Jelajahi</h2>
			<ul class="mt-3 space-y-2 text-sm">
				<li><a class="text-ink hover:text-brand-deep" href="/formasi">Cari formasi</a></li>
				<li><a class="text-ink hover:text-brand-deep" href="/instansi">Ringkasan instansi</a></li>
				<li><a class="text-ink hover:text-brand-deep" href="/bandingkan">Bandingkan formasi</a></li>
				<li><a class="text-ink hover:text-brand-deep" href="/formasi?sort=jarak">Formasi terdekat</a></li>
			</ul>
		</div>

		<div>
			<h2 class="text-xs font-bold uppercase tracking-[0.12em] text-muted">Data</h2>
			<ul class="mt-3 space-y-2 text-sm">
				<li><a class="text-ink hover:text-brand-deep" href="/tentang-data">Sumber & metodologi</a></li>
				<li>
					<a
						class="text-ink hover:text-brand-deep"
						href={site.panduasnData}
						target="_blank"
						rel="noopener noreferrer">Referensi transparansi data</a
					>
				</li>
				<li>
					<a
						class="text-ink hover:text-brand-deep"
						href={site.repo}
						target="_blank"
						rel="noopener noreferrer">Repo GitHub</a
					>
				</li>
			</ul>
		</div>

		<div>
			<h2 class="text-xs font-bold uppercase tracking-[0.12em] text-muted">Catatan</h2>
			<p class="mt-3 text-xs leading-relaxed text-muted">
				Angka persaingan dan skor SKD adalah <strong class="text-ink">estimasi</strong>, bukan
				angka resmi BKN. Selalu cek pengumuman resmi SSCASN sebelum memutuskan.
			</p>
		</div>
	</div>

	<div class="border-t border-line">
		<div
			class="container-page flex flex-col gap-2 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
		>
			<p>© {tahun} {site.name}. Data Non-PII.</p>
			<p>
				Peta: © OpenStreetMap contributors (ODbL) · Angka: pipeline Scraping CASN
			</p>
		</div>
	</div>
</footer>

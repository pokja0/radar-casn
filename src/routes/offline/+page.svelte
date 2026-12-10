<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { site } from '#lib/site';
</script>

<Seo
	title="Offline — Radar CASN"
	description="Radar CASN lagi offline. Coba sambungkan internet dan buka lagi."
	path="/offline"
/>
<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="container-page py-8 sm:py-14">
	<section class="grid items-start gap-4 rounded-card bg-surface-2 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-7 sm:p-8" aria-labelledby="judul-offline">
		<img
			src="/pitulabs-icon.png"
			alt="Pitu Labs"
			width="64"
			height="64"
			class="size-14 object-contain sm:col-start-2 sm:row-start-1 sm:size-16"
		/>
		<div class="min-w-0 sm:col-start-1 sm:row-start-1">
			<h1 id="judul-offline" class="page-title [overflow-wrap:break-word]">Lagi offline, nih</h1>
			<p class="page-intro mt-2 max-w-[55ch]">
				Halaman ini tersimpan di perangkatmu, tapi data formasi butuh koneksi. Sambungkan lagi
				lalu muat ulang, ya.
			</p>
			<a href="/" class="btn-primary mt-5">Coba lagi</a>
			<p class="mt-4 text-sm text-muted">{site.name} untuk CPNS 2026</p>
		</div>
	</section>
</div>

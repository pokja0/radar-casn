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

<div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
	<img
		src="/pitulabs-icon.png"
		alt="Pitu Labs"
		width="64"
		height="64"
		class="h-16 w-16 rounded-2xl bg-surface-2 object-contain p-2"
	/>
	<h1 class="mt-5 text-3xl font-extrabold tracking-tight">Lagi offline, nih</h1>
	<p class="mt-2 max-w-sm text-base leading-relaxed text-muted">
		Halaman ini tersimpan di perangkatmu, tapi data formasi butuh koneksi. Sambungkan lagi
		lalu muat ulang, ya.
	</p>
	<a href="/" class="btn-primary mt-5 text-sm">Coba lagi</a>
	<p class="mt-6 text-[12px] text-muted">{site.name} · CPNS 2026</p>
</div>

<script lang="ts">
	import { site } from '#lib/site';
</script>

<svelte:head>
	<title>Offline — Radar Formasi</title>
</svelte:head>

<div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
	<img
		src="/pitulabs-icon.png"
		alt="Pitu Labs"
		width="64"
		height="64"
		class="h-16 w-16 rounded-2xl bg-surface-2 object-contain p-2"
	/>
	<h1 class="mt-5 text-2xl font-extrabold tracking-tight">Sedang offline</h1>
	<p class="mt-2 max-w-sm text-sm leading-relaxed text-muted">
		Halaman ini tersimpan di perangkatmu, tetapi data formasi butuh koneksi. Coba sambungkan
		kembali lalu muat ulang.
	</p>
	<a href="/" class="btn-primary mt-5 text-xs">Coba lagi</a>
	<p class="mt-6 text-[10px] text-muted">{site.name} · CPNS 2026</p>
</div>

<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#lib/components/Seo.svelte';

	let judul = $derived(page.status === 404 ? 'Halaman nggak ketemu' : 'Ada yang error');
	let pesan = $derived(
		page.status === 404
			? 'Mungkin tautannya berubah atau formasinya sudah dihapus dari data.'
			: 'Coba muat ulang sebentar lagi. Kalau masih error, balik ke daftar formasi dulu.'
	);
</script>

<Seo title={`${judul} — Radar CASN`} description={pesan} path={page.url.pathname} />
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
	<p class="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-muted">
		{page.status || 500}
	</p>
	<h1 class="mt-1 text-3xl font-extrabold tracking-tight">{judul}</h1>
	<p class="mt-2 max-w-sm text-base leading-relaxed text-muted">{pesan}</p>
	<div class="mt-6 flex flex-wrap justify-center gap-2">
		<a href="/formasi" class="btn-primary text-sm">Cari formasi</a>
		<a href="/" class="btn-secondary text-sm">Kembali ke beranda</a>
	</div>
</div>

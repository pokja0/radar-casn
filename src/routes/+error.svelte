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

<div class="container-page py-8 sm:py-14">
	<section class="grid items-start gap-4 rounded-card bg-surface-2 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-7 sm:p-8" aria-labelledby="judul-error">
		<img
			src="/pitulabs-icon.png"
			alt="Pitu Labs"
			width="64"
			height="64"
			class="size-14 object-contain sm:col-start-2 sm:row-start-1 sm:size-16"
		/>
		<div class="min-w-0 sm:col-start-1 sm:row-start-1">
			<h1 id="judul-error" class="page-title [overflow-wrap:break-word]">{judul}</h1>
			<p class="page-intro mt-2 max-w-[55ch]">{pesan}</p>
			<div class="mt-5 flex flex-wrap gap-2">
				<a href="/formasi" class="btn-primary">Cari formasi</a>
				<a href="/" class="btn-secondary">Kembali ke beranda</a>
			</div>
			<p class="mt-4 text-sm text-muted">Kode {page.status || 500}</p>
		</div>
	</section>
</div>

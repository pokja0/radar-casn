<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/site';

	let {
		title,
		description,
		path
	}: {
		title: string;
		description: string;
		/** Path canonical (boleh dengan query). Default: path halaman tanpa query. */
		path?: string;
	} = $props();

	// Canonical = `path` dari halaman (mis. /formasi menyertakan jurusan/instansi tunggal yang
	// valid, detail tanpa ?jurusan=); tanpa `path`, pakai path tanpa query (filter, ids, dll.).
	let tautan = $derived(new URL(path ?? page.url.pathname, site.url).href);
	let gambar = $derived(new URL('/og-radar-casn.png', site.url).href);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={tautan} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={tautan} />
	<meta property="og:image" content={gambar} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Radar CASN — peta peluang formasi CPNS 2026" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={gambar} />
</svelte:head>

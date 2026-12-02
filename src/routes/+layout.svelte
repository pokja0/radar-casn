<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../lib/styles/app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#0b8f6a" />
	<meta
		name="description"
		content="Radar Formasi: peta peluang formasi CPNS 2026 dari data resmi SSCASN BKN."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Radar Formasi — peta peluang CPNS 2026" />
	<meta
		property="og:description"
		content="Ringkasan formasi CPNS 2026 dari data resmi SSCASN BKN, disinkronkan dari pipeline Scraping CASN."
	/>
	<meta name="twitter:card" content="summary" />
</svelte:head>

{@render children()}

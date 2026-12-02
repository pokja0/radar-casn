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
</svelte:head>

{@render children()}

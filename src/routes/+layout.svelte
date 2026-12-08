<script lang="ts">
	import '../app.css';
	import fontLatin from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { animate } from 'motion';
	import CompareBar from '#lib/components/CompareBar.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import LoadingBar from '#lib/components/LoadingBar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let konten: HTMLElement | null = null;

	afterNavigate(({ from, to }) => {
		if (!from || !to || from.url.pathname === to.url.pathname || !konten) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		animate(
			konten,
			{ opacity: [0.94, 1], transform: ['translateY(4px)', 'translateY(0)'] },
			{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }
		);
	});

	onMount(() => {
		if (import.meta.env.PROD && 'serviceWorker' in navigator) {
			navigator.serviceWorker.register('/sw.js').catch(() => undefined);
		}
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.png" type="image/png" />
	<link rel="preload" href={fontLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#EFEAD2" />
</svelte:head>

<a
	href="#konten"
	class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-base focus:text-white"
>
	Lompat ke konten
</a>

<LoadingBar />
<Header />

<main id="konten" class="min-h-[60vh]" bind:this={konten}>
	{@render children()}
</main>

<Footer />
<CompareBar />

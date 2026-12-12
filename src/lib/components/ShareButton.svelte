<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { motionPress } from '#lib/motion';

	let {
		title,
		text,
		url,
		label = 'Bagikan',
		kompak = false
	}: {
		title: string;
		text: string;
		/** Default: URL halaman saat ini, termasuk query filter. */
		url?: string;
		label?: string;
		/** Sembunyikan teks di layar kecil, sisakan ikon. */
		kompak?: boolean;
	} = $props();

	let pesan = $state('');
	let sedang = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMount(() => () => {
		if (timer) clearTimeout(timer);
	});

	let tautan = $derived.by(() => {
		const bagi = new URL(url ?? page.url.href, page.url.href);
		if (bagi.searchParams.has('lat') || bagi.searchParams.has('lon')) {
			bagi.searchParams.delete('lat');
			bagi.searchParams.delete('lon');
			if (!bagi.searchParams.has('wilayah') && bagi.searchParams.get('sort') === 'jarak') bagi.searchParams.delete('sort');
		}
		return bagi.href;
	});

	function kabari(teks: string) {
		pesan = teks;
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			pesan = '';
			timer = undefined;
		}, 2400);
	}

	async function bagikan() {
		if (sedang) return;
		sedang = true;
		try {
			if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
				await navigator.share({ title, text, url: tautan });
				return;
			}

			await navigator.clipboard.writeText(tautan);
			kabari('Tersalin');
		} catch (error) {
			if (error instanceof DOMException && error.name === 'AbortError') return;

			try {
				await navigator.clipboard.writeText(tautan);
				kabari('Tersalin');
			} catch {
				window.prompt('Salin tautan ini:', tautan);
			}
		} finally {
			sedang = false;
		}
	}
</script>

<button
	type="button"
	onclick={bagikan}
	use:motionPress
	aria-busy={sedang}
	class="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control border border-field-line bg-surface px-3 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-ochre-soft disabled:cursor-wait disabled:opacity-60 {kompak
		? 'px-2.5'
		: ''}"
	aria-label={pesan || label}
	disabled={sedang}
>
	{#if pesan}
		<svg viewBox="0 0 24 24" class="h-4 w-4 text-brand-deep" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
			<path d="m5 12 4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	{:else}
		<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
			<circle cx="18" cy="5" r="2.5" />
			<circle cx="6" cy="12" r="2.5" />
			<circle cx="18" cy="19" r="2.5" />
			<path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" stroke-linecap="round" />
		</svg>
	{/if}
	<span class={kompak ? 'sr-only sm:not-sr-only' : ''}>{pesan || label}</span>
</button>
<span class="sr-only" role="status" aria-live="polite">{pesan}</span>

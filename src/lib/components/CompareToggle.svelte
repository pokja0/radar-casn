<script lang="ts">
	import { onMount } from 'svelte';
	import { compare, MAKS_BANDING } from '#lib/stores/compare.svelte';
	import { motionPress } from '#lib/motion';

	let {
		id,
		ringkas = false
	}: {
		id: number;
		ringkas?: boolean;
	} = $props();

	onMount(() => compare.muat());

	let aktif = $derived(compare.ids.includes(id));
	let penuh = $derived(!aktif && compare.ids.length >= MAKS_BANDING);

	function klik() {
		compare.toggle(id);
	}
</script>

<button
	type="button"
	onclick={klik}
	use:motionPress
	aria-pressed={aktif}
	aria-label={penuh ? `Bandingkan, maksimal ${MAKS_BANDING} formasi` : aktif ? 'Dipilih, hapus dari perbandingan' : 'Bandingkan formasi ini'}
	disabled={penuh}
	title={penuh ? `Maksimal ${MAKS_BANDING} formasi, ya` : aktif ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
	class="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors {aktif
		? 'border-mint-line bg-mint-soft text-mint-ink'
		: 'border-field-line bg-surface text-ink hover:bg-ochre-soft'} disabled:cursor-not-allowed disabled:opacity-40"
>
	{#if aktif}
		<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
			<path d="m5 12 4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	{:else}
		<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
			<path d="M12 5v14M5 12h14" stroke-linecap="round" />
		</svg>
	{/if}
	<span class:hidden={ringkas} class="sm:inline">{aktif ? 'Dipilih' : 'Bandingkan'}</span>
</button>

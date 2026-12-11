<script lang="ts">
	import { zonaArti, zonaMeta } from '#lib/format';
	import Icon from '#lib/components/Icon.svelte';
	import type { Zona } from '#lib/types';

	let { zona, ringkas = false }: { zona: Zona; ringkas?: boolean } = $props();
	const ikon = { tinggi: 'naik', sedang: 'sedang', ketat: 'waspada', belum: 'data' } as const;
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-control border px-2 py-0.5 text-[13px] font-semibold {zonaMeta[
		zona
	].kelas}"
	title={`${zonaMeta[zona].label}: ${zonaArti[zona]}`}
>
	{#if !ringkas}<Icon nama={ikon[zona]} class="size-3.5 shrink-0" />{/if}
	{ringkas ? zonaMeta[zona].singkat : zonaMeta[zona].label}
</span>

<script lang="ts">
	import { site } from '#lib/site';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<a href="/" class="flex items-center gap-2.5">
	<img
		src="/pitulabs-icon.png"
		alt="Pitu Labs"
		width="36"
		height="36"
		class="h-9 w-9 rounded-[10px] bg-surface-2 object-contain p-1"
	/>
	<span class="flex flex-col leading-tight">
		<span class="text-[17px] font-extrabold tracking-tight text-ink">{site.name}</span>
		{#if !compact}
			<span class="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
				by Pitu Labs
			</span>
		{/if}
	</span>
</a>

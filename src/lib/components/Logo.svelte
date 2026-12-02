<script lang="ts">
	import { site } from '#lib/site';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<a href="/" class="flex items-center gap-2.5">
	<img src="/logo.svg" alt="" width="38" height="38" class="h-9 w-9 rounded-[10px]" />
	<span class="flex flex-col leading-tight">
		<span class="text-[15px] font-extrabold tracking-tight text-ink">{site.name}</span>
		{#if !compact}
			<span class="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
				CPNS 2026
			</span>
		{/if}
	</span>
</a>

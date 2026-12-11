<script lang="ts">
	import { site } from '#lib/site';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<a href="/" class="flex min-h-11 items-center gap-2.5">
	<img
		src="/pitulabs-icon.png"
		alt="Pitu Labs"
		width="36"
		height="36"
		class="size-9 shrink-0 object-contain"
	/>
	<span class="flex flex-col leading-tight">
		<span class="text-[17px] font-extrabold tracking-tight text-ink">{site.name}</span>
		{#if !compact}
			<span class="text-[12px] font-medium text-muted">
				by Pitu Labs
			</span>
		{/if}
	</span>
</a>

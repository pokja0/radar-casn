<script lang="ts">
	import { navigating } from '$app/state';

	let aktif = $derived(navigating.to !== null);
</script>

{#if aktif}
	<div class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1" aria-hidden="true">
		<div class="loading-bar h-full rounded-r-full bg-brand-strong"></div>
	</div>
	<p class="sr-only" role="status" aria-live="polite">Memuat halaman…</p>
{/if}

<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { compare } from '#lib/stores/compare.svelte';

	onMount(() => compare.muat());

	let tampil = $derived(compare.ids.length > 0 && !page.url.pathname.startsWith('/bandingkan'));
	let href = $derived.by(() => {
		const params = new URLSearchParams();
		params.set('ids', compare.ids.join(','));
		const wilayah = page.url.searchParams.get('wilayah');
		const lat = page.url.searchParams.get('lat');
		const lon = page.url.searchParams.get('lon');
		if (wilayah) params.set('wilayah', wilayah);
		if (lat && lon) {
			params.set('lat', lat);
			params.set('lon', lon);
		}
		return `/bandingkan?${params.toString()}`;
	});
</script>

{#if tampil}
	<div
		class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
	>
		<div class="container-page flex items-center justify-between gap-3 py-2.5">
			<div class="min-w-0">
				<p class="text-xs font-semibold text-ink">
					{compare.ids.length} formasi dipilih
				</p>
				<p class="truncate text-[11px] text-muted">Maksimal 4 formasi</p>
			</div>
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => compare.bersihkan()}
					class="rounded-lg px-2.5 py-2 text-xs font-semibold text-muted hover:text-ink"
				>
					Bersihkan
				</button>
				<a href={href} class="btn-primary px-3 py-2 text-xs">Lihat perbandingan</a>
			</div>
		</div>
	</div>
{/if}

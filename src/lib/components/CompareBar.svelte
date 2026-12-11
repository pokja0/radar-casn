<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { compare } from '#lib/stores/compare.svelte';

	onMount(() => compare.muat());

	let tampil = $derived(compare.ids.length > 0 && !page.url.pathname.startsWith('/bandingkan'));
	let href = $derived.by(() => {
		const params = new URLSearchParams();
		params.set('ids', compare.ids.join(','));
		const jurusan = page.url.searchParams.get('jurusan');
		if (jurusan) params.set('jurusan', jurusan);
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
	<div class="h-[calc(5rem+env(safe-area-inset-bottom))]" aria-hidden="true"></div>
	<div
		class="bar-slide-up fixed inset-x-0 bottom-0 z-40 border-t-2 border-sun bg-field pb-[env(safe-area-inset-bottom)]"
	>
		<div class="container-page flex items-center justify-between gap-2 py-2.5">
			<div class="min-w-0">
				<p class="text-sm font-semibold text-ink">
					{compare.ids.length} formasi dipilih
				</p>
				<p class="text-[12px] text-muted">Maksimal 4, ya</p>
			</div>
			<div class="flex shrink-0 items-center gap-1.5">
				<button
					type="button"
					onclick={() => compare.bersihkan()}
					class="min-h-11 rounded-control px-2 py-2 text-[13px] font-semibold whitespace-nowrap text-ink hover:bg-surface"
				>
					Kosongkan
				</button>
				<a href={href} class="btn-primary whitespace-nowrap px-3 py-2 text-[13px]">
					<span class="sm:hidden">Bandingkan</span>
					<span class="hidden sm:inline">Lihat perbandingan</span>
				</a>
			</div>
		</div>
	</div>
{/if}

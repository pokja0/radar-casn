<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import { site } from '#lib/site';
	import { compare } from '#lib/stores/compare.svelte';

	const nav = [
		{ href: '/formasi', label: 'Formasi', ikon: 'formasi' },
		{ href: '/instansi', label: 'Instansi', ikon: 'instansi' },
		{ href: '/bandingkan', label: 'Bandingkan', ikon: 'bandingkan' },
		{ href: '/fakta', label: 'Fakta Data', ikon: 'grafik' },
		{ href: '/tentang-data', label: 'Tentang Data', ikon: 'data' }
	] as const;

	let buka = $state(false);
	let jumlah = $derived(compare.ids.length);

	onMount(() => compare.muat());

	$effect(() => {
		page.url.pathname;
		buka = false;
	});

	function aktif(href: string): boolean {
		const path = page.url.pathname;
		return path === href || (href !== '/' && path.startsWith(`${href}/`));
	}
</script>

<header class="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
	<div class="container-page flex h-16 items-center justify-between gap-3">
		<Logo />

		<nav class="hidden h-full items-stretch gap-5 lg:flex" aria-label="Navigasi utama">
			{#each nav.filter((item) => item.href !== '/bandingkan') as item (item.href)}
				<a
					href={item.href}
					aria-current={aktif(item.href) ? 'page' : undefined}
					class="flex items-center gap-2 border-b-2 px-1 text-sm font-semibold whitespace-nowrap transition-colors {aktif(item.href)
						? 'border-sun-strong text-brand-deep'
						: 'border-transparent text-muted hover:text-ink'}"
				>
					<Icon nama={item.ikon} class="size-4 shrink-0 text-brand" />
					{item.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-2">
			<a
				href="/bandingkan"
				class="hidden min-h-11 items-center gap-2 rounded-full border border-brand-line bg-brand-soft px-4 py-2 text-sm font-semibold whitespace-nowrap text-brand-deep transition-colors hover:border-brand-deep sm:flex"
				aria-current={aktif('/bandingkan') ? 'page' : undefined}
			>
				<Icon nama="bandingkan" class="size-4 shrink-0" />
				<span class="hidden sm:inline">Bandingkan</span>
				{#if jumlah > 0}
					<span class="rounded-full bg-sun px-1.5 py-0.5 text-[12px] font-bold text-ink">
						{jumlah}
					</span>
				{/if}
			</a>

			<div class="hidden xl:block">
				<SocialLinks />
			</div>

			<button
				type="button"
				class="flex size-11 items-center justify-center rounded-control border border-field-line text-ink hover:bg-ochre-soft lg:hidden"
				aria-expanded={buka}
				aria-controls="menu-mobile"
				aria-label={buka ? 'Tutup menu' : 'Buka menu'}
				onclick={() => (buka = !buka)}
			>
				{#if buka}
					<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path d="m6 6 12 12M18 6 6 18" stroke-linecap="round" />
					</svg>
				{:else}
					<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
					</svg>
				{/if}
			</button>
		</div>
	</div>

	{#if buka}
		<div id="menu-mobile" class="border-t border-line bg-surface lg:hidden">
			<nav class="container-page flex flex-col py-2" aria-label="Navigasi seluler">
				{#each nav as item (item.href)}
					<a
						href={item.href}
						aria-current={aktif(item.href) ? 'page' : undefined}
						class="flex items-center justify-between rounded-control px-3 py-3 text-base font-semibold {aktif(
							item.href
						)
							? 'bg-brand-soft text-brand-deep'
							: 'text-muted'}"
					>
						<span class="flex items-center gap-2.5">
							<Icon nama={item.ikon} class="size-5 shrink-0 text-brand" />
							{item.label}
						</span>
						{#if item.href === '/bandingkan' && jumlah > 0}
							<span class="rounded-full bg-brand-strong px-2 py-0.5 text-[12px] font-bold text-accent-ink">
								{jumlah}
							</span>
						{/if}
					</a>
				{/each}
				{#if site.socials.instagram || site.socials.youtube}
					<div class="mt-2 flex items-center justify-between border-t border-line px-3 py-3">
						<span class="text-sm text-muted">Ikuti Radar CASN</span>
						<SocialLinks />
					</div>
				{/if}
			</nav>
		</div>
	{/if}
</header>

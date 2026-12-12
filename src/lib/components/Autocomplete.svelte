<script lang="ts">
	import type Fuse from 'fuse.js';
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { peringkatJenjang } from '#lib/jenjang';
	import type { Jurusan, Wilayah } from '#lib/types';

	interface Opsi {
		value: string;
		label: string;
		sub?: string;
		lat?: number;
		lon?: number;
	}

	let {
		tipe = 'jurusan',
		value = '',
		label = '',
		placeholder,
		id = 'autocomplete',
		batas,
		onedit,
		onselect
	}: {
		tipe?: 'jurusan' | 'wilayah';
		value?: string;
		label?: string;
		placeholder?: string;
		id?: string;
		batas?: string[];
		onedit?: () => void;
		onselect: (opsi: Opsi | null) => void;
	} = $props();

	let inputEl = $state<HTMLInputElement | null>(null);
	// Nilai awal dari server; sinkronisasi berikutnya lewat $effect di bawah.
	// svelte-ignore state_referenced_locally
	let teks = $state(label);
	// svelte-ignore state_referenced_locally
	let labelTerakhir = label;
	let buka = $state(false);
	let aktif = $state(-1);
	let semua = $state.raw<Opsi[]>([]);
	let fuse = $state<Fuse<Opsi> | null>(null);
	let memuat = $state(false);
	let siap = $state(false);
	let gagal = $state(false);
	let batasSet = $derived(batas ? new Set(batas) : null);

	$effect(() => {
		if (label !== labelTerakhir) {
			labelTerakhir = label;
			teks = label;
			if (inputEl) inputEl.value = label;
		}
	});

	onMount(() => {
		// Jangan buang teks yang sempat diketik sebelum hidrasi selesai.
		if (inputEl && inputEl.value !== teks) teks = inputEl.value;
		if (inputEl && document.activeElement === inputEl) {
			pastikanData();
			buka = true;
		}
	});

	async function pastikanData() {
		if (siap || memuat) return;
		memuat = true;
		gagal = false;
		try {
			const url = tipe === 'jurusan' ? '/data/jurusan-index.json' : '/data/wilayah.json';
			const [res, { default: Fuse }] = await Promise.all([fetch(url), import('fuse.js')]);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const raw = (await res.json()) as unknown;
			if (tipe === 'jurusan') {
				// Saat kolom masih kosong, S-1 tampil lebih dulu daripada diploma.
				// Urutan di dalam jenjang tetap alfabetis seperti data sumber.
				semua = (raw as Jurusan[])
					.map((j) => ({ value: j.s, label: j.n, sub: j.j }))
					.sort((a, b) => peringkatJenjang(a.sub) - peringkatJenjang(b.sub));
			} else {
				semua = (raw as Wilayah[]).map((w) => ({
					value: w.k,
					label: w.n,
					sub: w.p,
					lat: w.lat,
					lon: w.lon
				}));
			}
			fuse = new Fuse(semua, {
				keys: [
					{ name: 'label', weight: 0.8 },
					{ name: 'sub', weight: 0.2 }
				],
				threshold: 0.34,
				ignoreLocation: true,
				minMatchCharLength: 2
			});
			siap = true;
		} catch {
			gagal = true;
		} finally {
			memuat = false;
		}
	}

	let hasil = $derived.by(() => {
		const q = teks === label ? '' : teks.trim();
		if (!fuse) return [];
		const daftar = batasSet ? semua.filter((o) => batasSet.has(o.value)) : semua;
		if (q === '') return daftar.slice(0, 8);
		return fuse
			.search(q)
			.map((r) => r.item)
			.filter((o) => !batasSet || batasSet.has(o.value))
			.slice(0, 8);
	});

	function pilih(opsi: Opsi) {
		teks = opsi.label;
		if (inputEl) inputEl.value = opsi.label;
		buka = false;
		aktif = -1;
		onselect(opsi);
	}

	function bersihkan() {
		teks = '';
		if (inputEl) inputEl.value = '';
		buka = false;
		aktif = -1;
		onselect(null);
	}

	function oninput(event: Event) {
		teks = (event.currentTarget as HTMLInputElement).value;
		onedit?.();
		buka = true;
		aktif = -1;
		pastikanData();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			aktif = -1;
			buka = false;
			return;
		}
		if (!buka) {
			if (event.key === 'ArrowDown') {
				buka = true;
				pastikanData();
			}
			return;
		}
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			aktif = hasil.length === 0 ? -1 : (aktif + 1) % hasil.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			aktif = hasil.length === 0 ? -1 : aktif <= 0 ? hasil.length - 1 : aktif - 1;
		} else if (event.key === 'Enter' && aktif >= 0 && hasil[aktif]) {
			event.preventDefault();
			pilih(hasil[aktif]);
		}
	}
</script>

<div class="relative">
	<div class="relative">
		<Icon
			nama={tipe === 'jurusan' ? 'jurusan' : 'lokasi'}
			class="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-brand"
		/>
		<input
			{id}
			type="text"
			role="combobox"
			aria-expanded={buka}
			aria-controls="{id}-list"
			aria-autocomplete="list"
			aria-activedescendant={buka && aktif >= 0 ? `${id}-opsi-${aktif}` : undefined}
			autocomplete="off"
			autocapitalize="none"
			autocorrect="off"
			spellcheck="false"
			inputmode="search"
			enterkeyhint="search"
			class="w-full rounded-control border border-field-line bg-surface py-3 pl-10 pr-12 text-base text-ink placeholder:text-muted focus:border-brand-deep"
			placeholder={placeholder ?? (tipe === 'jurusan' ? 'Ketik jurusan…' : 'Ketik kota/kabupaten…')}
			bind:this={inputEl}
			defaultValue={label}
			oninput={oninput}
			onkeydown={onkeydown}
			onfocus={(event) => {
				pastikanData();
				buka = true;
				const akhir = event.currentTarget.value.length;
				event.currentTarget.setSelectionRange(akhir, akhir);
			}}
			onblur={() => {
				setTimeout(() => {
					buka = false;
					aktif = -1;
				}, 150);
			}}
		/>
		{#if teks}
			<button
				type="button"
				onclick={bersihkan}
				class="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
				aria-label="Hapus pilihan"
			>
				<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
					<path d="m6 6 12 12M18 6 6 18" stroke-linecap="round" />
				</svg>
			</button>
		{/if}
	</div>

	{#if buka}
		<div
			id="{id}-list"
			role="listbox"
			class="absolute z-40 mt-1.5 max-h-[min(22rem,60vh)] w-full overflow-auto overscroll-contain rounded-control border border-field-line bg-surface py-1"
		>
			{#if memuat}
				<p class="px-3 py-2 text-sm text-muted">Sebentar, lagi dimuat…</p>
			{:else if gagal}
				<p class="px-3 py-2 text-sm text-brand-deep">Gagal memuat. Coba lagi, ya.</p>
			{:else if hasil.length === 0}
				<p class="px-3 py-2 text-sm text-muted">Nggak ketemu. Coba kata kunci lain, ya.</p>
			{:else}
				{#each hasil as opsi, i (opsi.value)}
					<button
						type="button"
						id="{id}-opsi-{i}"
						role="option"
						aria-selected={i === aktif}
						onmousedown={(event) => event.preventDefault()}
						onpointerdown={(event) => event.preventDefault()}
						onclick={() => pilih(opsi)}
						class="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-base transition-colors {i === aktif
							? 'bg-brand-soft'
							: 'hover:bg-paper'}"
					>
						<span class="min-w-0">
							<span class="block truncate font-medium text-ink">{opsi.label}</span>
							{#if opsi.sub}
								<span class="block truncate text-[13px] text-muted">{opsi.sub}</span>
							{/if}
						</span>
						{#if value === opsi.value}
							<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-brand-deep" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
								<path d="m5 12 4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
						{/if}
					</button>
				{/each}
			{/if}
		</div>
	{/if}
</div>

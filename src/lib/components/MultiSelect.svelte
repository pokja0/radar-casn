<script lang="ts">
	interface Opsi {
		value: string;
		label: string;
		detail?: string;
	}

	let {
		options,
		values,
		max = 4,
		placeholder = 'Pilih…',
		searchLabel = 'Cari pilihan…',
		onchange
	}: {
		options: Opsi[];
		values: string[];
		max?: number;
		placeholder?: string;
		searchLabel?: string;
		onchange: (values: string[]) => void;
	} = $props();

	let query = $state('');
	let peringatan = $state('');
	let panel = $state<HTMLDetailsElement | null>(null);

	$effect(() => {
		if (!panel) return;

		const tutupJikaLuar = (event: PointerEvent) => {
			if (!panel?.open) return;
			const target = event.target;
			if (target instanceof Node && !panel.contains(target)) {
				panel.open = false;
			}
		};

		const tutupDenganEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || !panel?.open) return;
			panel.open = false;
			panel.querySelector('summary')?.focus();
		};

		document.addEventListener('pointerdown', tutupJikaLuar, true);
		document.addEventListener('keydown', tutupDenganEscape);
		return () => {
			document.removeEventListener('pointerdown', tutupJikaLuar, true);
			document.removeEventListener('keydown', tutupDenganEscape);
		};
	});

	let labelByValue = $derived(new Map(options.map((o) => [o.value, o.label])));
	let daftar = $derived(
		query.trim()
			? options.filter((o) => `${o.label} ${o.detail ?? ''}`.toLowerCase().includes(query.toLowerCase()))
			: options
	);

	function toggle(value: string) {
		if (values.includes(value)) {
			peringatan = '';
			onchange(values.filter((v) => v !== value));
			return;
		}
		if (values.length >= max) {
			peringatan = `Maksimal ${max} pilihan, ya.`;
			return;
		}
		peringatan = '';
		onchange([...values, value]);
	}

	function hapus(value: string) {
		peringatan = '';
		onchange(values.filter((v) => v !== value));
	}
</script>

<div>
	<details bind:this={panel} class="relative">
		<summary
			class="select-field flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden"
		>
			<span class={values.length ? 'font-semibold text-ink' : 'text-muted'}>
				{values.length ? `${values.length} dipilih` : placeholder}
			</span>
			<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
				<path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</summary>

		<div class="absolute z-50 mt-1 w-full rounded-xl border border-line bg-surface p-2 shadow-xl">
			<input
				type="search"
				class="mb-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand-strong focus:outline-none"
				placeholder={searchLabel}
				bind:value={query}
			/>
			<div class="max-h-60 overflow-auto">
				{#each daftar as opsi (opsi.value)}
					<button
						type="button"
						role="checkbox"
						aria-checked={values.includes(opsi.value)}
						onclick={() => toggle(opsi.value)}
						class="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-paper"
					>
						<span
							class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border {values.includes(
								opsi.value
							)
								? 'border-brand-strong bg-brand-strong text-white'
								: 'border-line bg-surface'}"
						>
							{#if values.includes(opsi.value)}
								<svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
									<path d="m5 12 4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
							{/if}
						</span>
						<span class="min-w-0">
							<span class="block leading-snug text-ink">{opsi.label}</span>
							{#if opsi.detail}
								<span class="block text-[12px] text-muted">{opsi.detail}</span>
							{/if}
						</span>
					</button>
				{:else}
					<p class="px-2 py-2 text-sm text-muted">Nggak ada pilihan yang cocok.</p>
				{/each}
			</div>

			{#if peringatan}
				<p class="mt-1.5 rounded-lg bg-ochre-soft px-2 py-1.5 text-[12px] font-semibold text-ochre" role="alert">
					{peringatan}
				</p>
			{/if}

			<div class="mt-1.5 flex items-center justify-between border-t border-line pt-1.5">
				{#if values.length > 0}
					<button type="button" onclick={() => onchange([])} class="px-2 py-1 text-[12px] font-semibold text-muted hover:text-ink">
						Bersihkan
					</button>
				{:else}
					<span></span>
				{/if}
				<button
					type="button"
					onclick={() => {
						if (panel) panel.open = false;
					}}
					class="px-2 py-1 text-[12px] font-semibold text-brand-deep hover:underline"
				>
					Selesai
				</button>
			</div>
		</div>
	</details>

	{#if values.length > 0}
		<div class="mt-1.5 flex flex-wrap gap-1.5">
			{#each values as value (value)}
				<span class="chip chip-active">
					{labelByValue.get(value) ?? value}
					<button
						type="button"
						onclick={() => hapus(value)}
						class="text-muted hover:text-ink"
						aria-label="Hapus {labelByValue.get(value) ?? value}"
					>
						×
					</button>
				</span>
			{/each}
		</div>
	{/if}
</div>

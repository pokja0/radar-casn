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
	let terbuka = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let batasTunggu: ReturnType<typeof setTimeout> | undefined;
	let kunciDikirim = $state<string | null>(null);

	// Pilihan lokal supaya checkbox langsung merespons, lalu navigasi di-debounce.
	// svelte-ignore state_referenced_locally
	let pilihan = $state<string[]>([...values]);
	// svelte-ignore state_referenced_locally
	let kunciTerakhir = $state(values.join('\u0000'));
	let kunciValues = $derived(values.join('\u0000'));

	$effect(() => {
		// Jangan timpa pilihan lokal saat masih ada klik yang menunggu dikirim.
		if (timer) return;
		if (kunciDikirim !== null) {
			if (kunciValues === kunciDikirim) {
				kunciDikirim = null;
				kunciTerakhir = kunciValues;
				pilihan = [...values];
				if (batasTunggu) clearTimeout(batasTunggu);
			}
			return;
		}
		if (kunciValues !== kunciTerakhir) {
			kunciTerakhir = kunciValues;
			pilihan = [...values];
		}
	});

	$effect(() => {
		if (!panel) return;

		const tutupJikaLuar = (event: PointerEvent) => {
			if (!panel?.open) return;
			const target = event.target;
			if (target instanceof Node && !panel.contains(target)) {
				kirimSekarang();
				panel.open = false;
			}
		};

		const tutupDenganEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || !panel?.open) return;
			kirimSekarang();
			panel.open = false;
			panel.querySelector('summary')?.focus();
		};

		document.addEventListener('pointerdown', tutupJikaLuar, true);
		document.addEventListener('keydown', tutupDenganEscape);
		return () => {
			document.removeEventListener('pointerdown', tutupJikaLuar, true);
			document.removeEventListener('keydown', tutupDenganEscape);
			if (timer) clearTimeout(timer);
			if (batasTunggu) clearTimeout(batasTunggu);
		};
	});

	let labelByValue = $derived(new Map(options.map((o) => [o.value, o.label])));
	let daftar = $derived(
		query.trim()
			? options.filter((o) => `${o.label} ${o.detail ?? ''}`.toLowerCase().includes(query.toLowerCase()))
			: options
	);

	function kirim(next: string[]) {
		const kunci = next.join('\u0000');
		if (kunci === kunciValues && kunciDikirim === null) {
			return;
		}
		kunciDikirim = kunci;
		onchange([...next]);
		if (batasTunggu) clearTimeout(batasTunggu);
		// Kalau navigasi tidak jadi berjalan, jangan kunci sinkronisasi selamanya.
		batasTunggu = setTimeout(() => {
			kunciDikirim = null;
		}, 4000);
	}

	function jadwalkan(next: string[]) {
		pilihan = next;
		peringatan = '';
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			timer = undefined;
			kirim([...pilihan]);
		}, 180);
	}

	function kirimSekarang() {
		if (!timer) return;
		clearTimeout(timer);
		timer = undefined;
		kirim([...pilihan]);
	}

	function toggle(value: string) {
		if (pilihan.includes(value)) {
			jadwalkan(pilihan.filter((v) => v !== value));
			return;
		}
		if (pilihan.length >= max) {
			peringatan = `Maksimal ${max} pilihan, ya.`;
			return;
		}
		jadwalkan([...pilihan, value]);
	}

	function hapus(value: string) {
		jadwalkan(pilihan.filter((v) => v !== value));
	}

	function selesai() {
		kirimSekarang();
		if (panel) panel.open = false;
	}
</script>

<div>
	<details
		bind:this={panel}
		class="relative"
		ontoggle={(event) => {
			terbuka = event.currentTarget.open;
			if (!terbuka) kirimSekarang();
		}}
	>
		<summary
			class="select-field flex min-h-12 cursor-pointer list-none items-center justify-between gap-1.5 px-2 text-sm sm:px-3 sm:text-base [&::-webkit-details-marker]:hidden"
		>
			<span class="min-w-0 truncate {pilihan.length ? 'font-semibold text-ink' : 'text-muted'}">
				{pilihan.length ? `${pilihan.length} dipilih` : placeholder}
			</span>
			<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
				<path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</summary>

		{#if terbuka}
		<div class="panel-pop absolute z-50 mt-1 w-max max-w-64 min-w-full rounded-card border border-line bg-surface p-2 shadow-md max-sm:in-[.select-end]:right-0">
			<input
				type="search"
				class="mb-1.5 min-h-10 w-full rounded-control border border-field-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand-deep"
				placeholder={searchLabel}
				bind:value={query}
			/>
			<div class="max-h-60 overflow-auto">
				{#each daftar as opsi (opsi.value)}
					<button
						type="button"
						role="checkbox"
						aria-checked={pilihan.includes(opsi.value)}
						onclick={() => toggle(opsi.value)}
						class="flex min-h-10 w-full items-start gap-2 rounded-control px-2 py-2 text-left text-sm transition-colors hover:bg-paper"
					>
						<span
							class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border {pilihan.includes(
								opsi.value
							)
								? 'border-brand-strong bg-brand-strong text-accent-ink'
								: 'border-field-line bg-surface'}"
						>
							{#if pilihan.includes(opsi.value)}
								<svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
									<path d="m5 12 4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
							{/if}
						</span>
						<span class="min-w-0">
							<span class="block wrap-break-word leading-snug text-ink">{opsi.label}</span>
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
				{#if pilihan.length > 0}
					<button type="button" onclick={() => jadwalkan([])} class="min-h-8 px-2 py-1 text-sm font-semibold text-muted hover:text-ink">
						Bersihkan
					</button>
				{:else}
					<span></span>
				{/if}
				<button
					type="button"
					onclick={selesai}
					class="min-h-8 px-2 py-1 text-sm font-semibold text-brand-deep hover:underline"
				>
					Selesai
				</button>
			</div>
		</div>
		{/if}
	</details>

	{#if pilihan.length > 0}
		<div class="mt-1.5 flex flex-wrap gap-1.5">
			{#each pilihan as value, i (i)}
				<span class="chip chip-active max-w-full wrap-anywhere">
					{labelByValue.get(value) ?? value}
					<button
						type="button"
						onclick={() => hapus(value)}
						class="relative px-1 text-muted after:absolute after:-inset-3 after:content-[''] hover:text-ink"
						aria-label="Hapus {labelByValue.get(value) ?? value}"
					>
						×
					</button>
				</span>
			{/each}
		</div>
	{/if}
</div>

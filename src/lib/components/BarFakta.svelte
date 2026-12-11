<script lang="ts" module>
	export interface BarBaris {
		label: string;
		nilai: number | null;
		/** Teks kecil di bawah label, mis. jumlah formasi. */
		ket?: string;
		sorot?: 'baik' | 'waspada' | 'netral';
	}
</script>

<script lang="ts">
	import { motionGrow } from '#lib/motion';

	let {
		baris,
		format = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 1 }),
		judul,
		satuan,
		maks
	}: {
		baris: BarBaris[];
		format?: (v: number) => string;
		judul: string;
		/** Arti angka, mis. "pelamar per kursi (median)". */
		satuan: string;
		maks?: number;
	} = $props();

	const puncak = $derived(maks ?? Math.max(...baris.map((b) => b.nilai ?? 0), 1));
	const warna = { baik: 'bg-mint', waspada: 'bg-coral', netral: 'bg-brand' } as const;
</script>

<figure class="min-w-0">
	<figcaption class="text-sm font-bold text-ink">
		{judul}
		<span class="block font-normal text-muted">{satuan}</span>
	</figcaption>
	<dl class="mt-3 space-y-2.5">
		{#each baris as b, i (b.label)}
			<div
				class="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)]"
				title={b.nilai == null ? `${b.label}: —` : `${b.label}: ${format(b.nilai)} ${satuan}${b.ket ? ` · ${b.ket}` : ''}`}
			>
				<dt class="min-w-0 text-sm leading-tight text-ink">
					{b.label}
					{#if b.ket}<span class="block text-[12px] text-muted">{b.ket}</span>{/if}
				</dt>
				<dd class="flex min-w-0 items-center gap-2">
					<span class="relative h-3 min-w-0 flex-1 rounded-full bg-surface-2">
						{#if b.nilai != null}
							<span
								use:motionGrow={{ delay: i * 0.05 }}
								class="absolute inset-y-0 left-0 origin-left rounded-full {warna[b.sorot ?? 'netral']}"
								style="width: {Math.max(2, Math.min(100, (b.nilai / puncak) * 100))}%"
							></span>
						{/if}
					</span>
					<span class="w-12 shrink-0 text-right text-sm font-bold tabular-nums">{b.nilai == null ? '—' : format(b.nilai)}</span>
				</dd>
			</div>
		{/each}
	</dl>
</figure>

<script lang="ts">
	/**
	 * Dua jurusan pertama + tombol "lainnya (+N)". Daftar sisanya baru dirender
	 * (dan bila perlu diambil dari server) saat tombol dibuka.
	 */
	let {
		id,
		awal,
		total,
		semua = null
	}: {
		id: number;
		awal: string[];
		total: number;
		semua?: string[] | null;
	} = $props();

	let buka = $state(false);
	let daftar = $state<string[] | null>(null);
	let memuat = $state(false);
	let gagal = $state(false);

	let sisa = $derived(Math.max(0, total - awal.length));
	let lainnya = $derived((semua ?? daftar ?? []).slice(awal.length));

	async function toggle() {
		buka = !buka;
		if (!buka || semua || daftar) return;
		gagal = false;
		memuat = true;
		gagal = false;
		try {
			const res = await fetch(`/formasi/${id}/jurusan`);
			if (!res.ok) throw new Error(String(res.status));
			daftar = (await res.json()) as string[];
		} catch {
			gagal = true;
		} finally {
			memuat = false;
		}
	}
</script>

{awal.join(', ')}{#if sisa > 0}{#if buka}<span role="status" aria-live="polite"
			>{#if memuat}, memuat…{:else if gagal}, (gagal memuat, coba lagi){:else}, {lainnya.join(', ')}{/if}</span
		>{/if}{buka ? ' · ' : ', '}<button
		type="button"
		class="relative font-semibold whitespace-nowrap text-brand-deep underline underline-offset-2 after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:text-ink"
		aria-expanded={buka}
		onclick={toggle}
	>
		{buka ? 'tutup' : `lainnya (+${sisa})`}
	</button>
{/if}

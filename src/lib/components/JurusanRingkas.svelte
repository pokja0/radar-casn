<script lang="ts">
	/**
	 * Dua jurusan pertama + tombol "lainnya (+N)". Daftar sisanya baru dirender
	 * (dan bila perlu diambil dari server) saat tombol dibuka. `utama` = nama jurusan
	 * terpilih pengguna; bila ada di `awal`, ia disorot (tanpa teks badge, keputusan pemilik).
	 */
	let {
		id,
		awal,
		total,
		semua = null,
		utama = null
	}: {
		id: number;
		awal: string[];
		total: number;
		semua?: string[] | null;
		utama?: string | null;
	} = $props();

	let buka = $state(false);
	let daftar = $state<string[] | null>(null);
	let memuat = $state(false);
	let gagal = $state(false);

	let sisa = $derived(Math.max(0, total - awal.length));
	// Saring nama yang sudah tampil (bukan slice) supaya urutan `awal` boleh berbeda
	// dari urutan daftar lengkap, mis. saat jurusan terpilih dipindah ke depan.
	let lainnya = $derived((semua ?? daftar ?? []).filter((nama) => !awal.includes(nama)));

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

{#each awal as nama, i (i)}{i > 0 ? ', ' : ''}{#if utama && nama === utama}<mark class="rounded-sm bg-peluang-soft px-0.5 font-semibold text-ink [box-decoration-break:clone]"
			>{nama}<span class="sr-only"> (jurusan pilihanmu)</span></mark
		>{:else}{nama}{/if}{/each}{#if sisa > 0}{#if buka}<span role="status" aria-live="polite"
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

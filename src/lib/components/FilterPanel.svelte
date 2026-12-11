<script lang="ts">
	import { OPSI_USIA } from '#lib/format';
	import type { QueryFormasi } from '#lib/types';

	let {
		options,
		q,
		idPrefix = 'filter',
		onchange,
		onreset
	}: {
		options: {
			provinsi: string[];
			jenis: string[];
			instansi: { slug: string; nama: string }[];
			jenjang: string[];
			rumpun: string[];
		};
		q: QueryFormasi;
		idPrefix?: string;
		onchange: (
			nama: 'provinsi' | 'jenis' | 'instansi' | 'jenjang' | 'rumpun' | 'usia' | 'str',
			nilai: string
		) => void;
		onreset: () => void;
	} = $props();

	let jumlahAktif = $derived(
		[q.provinsi, q.jenis, q.jenjang, q.rumpun, q.usia, q.str].filter(Boolean).length
	);

	const labelJenis: Record<string, string> = {
		UMUM: 'Umum',
		'PUTRA/PUTRI PAPUA': 'Putra/Putri Papua',
		'PENYANDANG DISABILITAS': 'Penyandang disabilitas',
		'LULUSAN TERBAIK': 'Lulusan terbaik'
	};
</script>

<div class="space-y-3">
	<div class="flex flex-wrap items-center justify-between gap-1 border-b border-line pb-3">
		<h2 class="text-base font-bold">
			Filter
			{#if jumlahAktif > 0}
				<span class="ml-1 rounded-full bg-brand-soft px-2 py-0.5 text-[12px] font-bold text-ink">
					{jumlahAktif}
				</span>
			{/if}
		</h2>
		{#if jumlahAktif > 0}
			<button type="button" onclick={onreset} class="inline-flex min-h-8 items-center text-sm font-semibold text-brand-deep underline-offset-4 hover:underline">
				Bersihin filter
			</button>
		{/if}
	</div>

	<div>
		<label for={`${idPrefix}-provinsi`} class="field-label">Provinsi penempatan</label>
		<select
			id={`${idPrefix}-provinsi`}
			class="select-field appearance-auto text-sm"
			value={q.provinsi ?? ''}
			onchange={(event) => onchange('provinsi', event.currentTarget.value)}
		>
			<option value="">Semua provinsi</option>
			{#each options.provinsi as provinsi (provinsi)}
				<option value={provinsi}>{provinsi === 'NASIONAL' ? 'Nasional (kantor pusat)' : provinsi}</option>
			{/each}
		</select>
	</div>

	<div>
		<label for={`${idPrefix}-jenis`} class="field-label">Jenis formasi</label>
		<select
			id={`${idPrefix}-jenis`}
			class="select-field appearance-auto text-sm"
			value={q.jenis ?? ''}
			onchange={(event) => onchange('jenis', event.currentTarget.value)}
		>
			<option value="">Semua jenis</option>
			{#each options.jenis as jenis (jenis)}
				<option value={jenis}>{labelJenis[jenis] ?? jenis}</option>
			{/each}
		</select>
		{#if !q.jenis}
			<p class="mt-1 text-sm leading-relaxed text-muted">
				Saat diurutkan “persaingan terlonggar”, jalur khusus (disabilitas, Papua, cum laude) ditaruh di belakang.
			</p>
		{/if}
	</div>

	<div>
		<label for={`${idPrefix}-usia`} class="field-label">Usia kamu saat daftar</label>
		<select
			id={`${idPrefix}-usia`}
			class="select-field appearance-auto text-sm"
			value={q.usia ? String(q.usia) : ''}
			onchange={(event) => onchange('usia', event.currentTarget.value)}
		>
			<option value="">Semua batas usia</option>
			{#each OPSI_USIA as opsi (opsi.nilai)}
				<option value={String(opsi.nilai)}>{opsi.label}</option>
			{/each}
		</select>
		<p class="mt-1 text-sm leading-relaxed text-muted">Hanya formasi yang batas usia maksimumnya masih cukup buat kamu.</p>
	</div>

	<div>
		<label for={`${idPrefix}-str`} class="field-label">STR (surat tanda registrasi)</label>
		<select
			id={`${idPrefix}-str`}
			class="select-field appearance-auto text-sm"
			value={q.str ?? ''}
			onchange={(event) => onchange('str', event.currentTarget.value)}
		>
			<option value="">Semua</option>
			<option value="tidak">Tidak wajib STR</option>
			<option value="wajib">Wajib STR</option>
		</select>
	</div>

	<div>
		<label for={`${idPrefix}-jenjang`} class="field-label">Jenjang jurusan</label>
		<select
			id={`${idPrefix}-jenjang`}
			class="select-field appearance-auto text-sm"
			value={q.jenjang ?? ''}
			onchange={(event) => onchange('jenjang', event.currentTarget.value)}
		>
			<option value="">Semua jenjang</option>
			{#each options.jenjang as jenjang (jenjang)}
				<option value={jenjang}>{jenjang}</option>
			{/each}
		</select>
		<p class="mt-1 text-sm leading-relaxed text-muted">Berlaku buat formasi yang menerima minimal satu jurusan di jenjang ini.</p>
	</div>

	<div>
		<label for={`${idPrefix}-rumpun`} class="field-label">Rumpun jurusan</label>
		<select
			id={`${idPrefix}-rumpun`}
			class="select-field appearance-auto text-sm"
			value={q.rumpun ?? ''}
			onchange={(event) => onchange('rumpun', event.currentTarget.value)}
		>
			<option value="">Semua rumpun</option>
			{#each options.rumpun as rumpun (rumpun)}
				<option value={rumpun}>{rumpun}</option>
			{/each}
		</select>
	</div>
</div>

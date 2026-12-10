<script lang="ts" module>
	const paths = {
		cari: 'M16 16l4 4 M18 11a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
		jurusan: 'M2 9l10-5 10 5-10 5-10-5 M6 11v5c3.7 2.7 8.3 2.7 12 0v-5 M22 9v6',
		lokasi: 'M20 10c0 5-8 10.5-8 10.5S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
		instansi: 'M3 9h18L12 3 3 9z M6 9v9m6-9v9m6-9v9 M3 21h18 M4 18h16',
		formasi: 'M3 8h18v12H3z M8 8V4h8v4 M3 13c6 3 12 3 18 0 M12 13v3',
		kursi: 'M6 4h12v10H6z M4 14h16v4H4z M6 18v3m12-3v3',
		tabel: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
		bandingkan: 'M12 4v16 M3 6h6v12H3z M15 6h6v12h-6z',
		data: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8m-8 4h8',
		grafik: 'M3 3v18h18 M8 17v-4m5 4V9m5 8V5',
		radar: 'M19.8 7.4a9 9 0 1 1-3.2-3.2 M16.9 10a5.3 5.3 0 1 1-2.9-2.9 M12 12l7-7 M12 12h.01',
		filter: 'M4 6h16 M4 12h16 M4 18h16 M8 4v4m8 2v4m-6 2v4',
		naik: 'M4 17l5-5 4 3 6-8 M14 7h5v5',
		sedang: 'M4 12h16',
		waspada: 'M12 3l9 17H3z M12 9v4m0 3h.01'
	} as const;

	export type Ikon = keyof typeof paths;
</script>

<script lang="ts">
	let { nama, class: kelas = 'size-5' }: { nama: Ikon; class?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	class={kelas}
	fill="none"
	stroke="currentColor"
	stroke-width="1.7"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	<path d={paths[nama]} />
</svg>

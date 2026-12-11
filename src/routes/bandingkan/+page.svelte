<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		dasarData,
		labelJenis,
		lokasiTanpaInstansi,
		persen,
		pesaingAngka,
		estimasi,
		rasio,
		rasioAngka,
		rentangEstimasi,
		rentangSkd,
		rupiahRentang
	} from '#lib/format';
	import { compare } from '#lib/stores/compare.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	type Item = PageData['items'][number];

	const tandaDataKosong = '—';
	// Sama dengan token "Pagi Cerah" di src/lib/identitas.css (jsPDF butuh hex).
	const warnaPdf = {
		latar: '#FFF6E0',
		bidang: '#FFFCF5',
		arang: '#1C2433',
		teksPendamping: '#4F596B',
		aksen: '#1F5BE0',
		teksAksen: '#FFFFFF',
		garis: '#E7E0D0',
		label: '#EEF4FF',
		sorotan: '#FFF1C4'
	};

	onMount(() => {
		compare.muat();
		if (data.items.length === 0 && compare.ids.length > 0) {
			goto(`/bandingkan?ids=${compare.ids.join(',')}`, { replaceState: true });
		}
	});

	let menuUnduh = $state<HTMLDetailsElement | null>(null);
	let sibukUnduh = $state<'pdf' | 'csv' | null>(null);
	let pesanUnduh = $state('');
	let timerUnduh: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		if (!menuUnduh) return;
		const tutup = (event: PointerEvent) => {
			if (menuUnduh?.open && event.target instanceof Node && !menuUnduh.contains(event.target)) {
				menuUnduh.open = false;
			}
		};
		document.addEventListener('pointerdown', tutup, true);
		return () => {
			document.removeEventListener('pointerdown', tutup, true);
			if (timerUnduh) clearTimeout(timerUnduh);
		};
	});

	function kabariUnduh(teks: string) {
		pesanUnduh = teks;
		if (timerUnduh) clearTimeout(timerUnduh);
		timerUnduh = setTimeout(() => {
			pesanUnduh = '';
			timerUnduh = undefined;
		}, 2600);
	}

	function selCsv(value: string): string {
		return `"${value.replaceAll('"', '""')}"`;
	}

	function unduhCsv() {
		sibukUnduh = 'csv';
		try {
			const kepala = ['Formasi', ...baris.map((row) => row.label)];
			const isi = data.items.map((item) => [
				item.formasi.jabatan,
				...baris.map((row) => {
					const nilai = row.nilai(item);
					const rincian = row.rincian?.(item);
					return rincian ? `${nilai} (${rincian})` : nilai;
				})
			]);
			const csv = [kepala, ...isi].map((row) => row.map(selCsv).join(',')).join('\r\n');
			const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' });
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = `radar-casn-adu-formasi-${new Date().toISOString().slice(0, 10)}.csv`;
			link.click();
			URL.revokeObjectURL(url);
			kabariUnduh('CSV terunduh');
		} catch {
			kabariUnduh('Gagal membuat CSV');
		} finally {
			sibukUnduh = null;
			if (menuUnduh) menuUnduh.open = false;
		}
	}

	async function unduhPdf() {
		sibukUnduh = 'pdf';
		try {
			const [{ jsPDF }, { default: autoTable }] = await Promise.all([
				import('jspdf'),
				import('jspdf-autotable')
			]);
			const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
			const lebar = doc.internal.pageSize.getWidth();
			const tinggi = doc.internal.pageSize.getHeight();
			const bersih = (teks: string) =>
				teks
					.replaceAll('≈', '~')
					.replaceAll('≤', '<=')
					.replaceAll('–', '-')
					.replaceAll('—', '-')
					.replaceAll('…', '...');
			const tanggal = new Intl.DateTimeFormat('id-ID', {
				day: 'numeric',
				month: 'long',
				year: 'numeric'
			}).format(new Date());

			doc.setProperties({
				title: 'Radar CASN — Adu Formasi CPNS 2026',
				author: 'Pitu Labs',
				subject: 'Perbandingan formasi CPNS 2026'
			});
			doc.setFillColor(warnaPdf.latar);
			doc.rect(0, 0, lebar, tinggi, 'F');
			doc.setTextColor(warnaPdf.arang);
			doc.setFont('helvetica', 'bold');
			doc.setFontSize(18);
			doc.text('Radar CASN', 14, 16);
			doc.setFont('helvetica', 'normal');
			doc.setFontSize(8);
			doc.setTextColor(warnaPdf.teksPendamping);
			doc.text('Peta peluang formasi CPNS 2026 dari Pitu Labs', 14, 21);
			doc.setFont('helvetica', 'bold');
			doc.setFontSize(13);
			doc.setTextColor(warnaPdf.aksen);
			doc.text('Adu Formasi CPNS 2026', 14, 31);
			doc.setFont('helvetica', 'normal');
			doc.setFontSize(8);
			doc.setTextColor(warnaPdf.teksPendamping);
			doc.text(`${data.items.length} formasi, dibuat ${tanggal}`, lebar - 14, 15, { align: 'right' });
			doc.text('radar-casn.vercel.app', lebar - 14, 21, { align: 'right' });

			const kepala = [
				'Formasi',
				...data.items.map((item) => `${bersih(item.formasi.jabatan)}\n${bersih(item.formasi.instansi)}`)
			];
			const isi = baris.map((row) => [
				bersih(row.label),
				...data.items.map((item) => bersih(row.nilai(item)))
			]);

			autoTable(doc, {
				startY: 38,
				head: [kepala],
				body: isi,
				theme: 'grid',
				margin: { left: 14, right: 14 },
				tableWidth: 'auto',
				styles: {
					font: 'helvetica',
					fontSize: 6.7,
					cellPadding: 1.5,
					textColor: warnaPdf.arang,
					lineColor: warnaPdf.garis,
					lineWidth: 0.2,
					overflow: 'linebreak'
				},
				headStyles: {
					fillColor: warnaPdf.aksen,
					textColor: warnaPdf.teksAksen,
					fontSize: 7,
					fontStyle: 'bold',
					valign: 'middle'
				},
				bodyStyles: { valign: 'top', fillColor: warnaPdf.bidang },
				columnStyles: {
					0: {
						cellWidth: 27,
						fontStyle: 'bold',
						fillColor: warnaPdf.label
					}
				},
				didParseCell: (hook) => {
					if (hook.section === 'body' && hook.column.index > 0) {
						const row = baris[hook.row.index];
						const item = data.items[hook.column.index - 1];
						if (row && item && unggul(row, item)) {
							hook.cell.styles.fillColor = warnaPdf.sorotan;
							hook.cell.styles.textColor = warnaPdf.arang;
						}
					}
				}
			});

			const totalHalaman = doc.getNumberOfPages();
			for (let halaman = 1; halaman <= totalHalaman; halaman++) {
				doc.setPage(halaman);
				doc.setFont('helvetica', 'normal');
				doc.setFontSize(7);
				doc.setTextColor(warnaPdf.teksPendamping);
				doc.text(
					'Radar CASN by Pitu Labs. Sumber formasi SSCASN BKN. Estimasi, bukan angka resmi BKN.',
					14,
					tinggi - 7
				);
				doc.text(`${halaman}/${totalHalaman}`, lebar - 14, tinggi - 7, { align: 'right' });
			}

			doc.save(`radar-casn-adu-formasi-${new Date().toISOString().slice(0, 10)}.pdf`);
			kabariUnduh('PDF terunduh');
		} catch {
			kabariUnduh('Gagal membuat PDF');
		} finally {
			sibukUnduh = null;
			if (menuUnduh) menuUnduh.open = false;
		}
	}

	function hapus(id: number) {
		compare.hapus(id);
		const sisa = data.items.filter((item) => item.formasi.id !== id).map((item) => item.formasi.id);
		goto(sisa.length > 0 ? `/bandingkan?ids=${sisa.join(',')}` : '/bandingkan', {
			replaceState: true
		});
	}

	function bersihkan() {
		compare.bersihkan();
		goto('/bandingkan', { replaceState: true });
	}

	interface Baris {
		label: string;
		nilai: (item: Item) => string;
		rincian?: (item: Item) => string;
		skor?: (item: Item) => number | null;
		arah?: 'tinggi' | 'rendah';
	}

	function ringkasKampus(teks: string | undefined): string {
		if (!teks) return tandaDataKosong;
		return teks.length > 70 ? `${teks.slice(0, 69)}…` : teks;
	}

	function skenarioRasio(item: Item): string {
		const q = item.formasi.kuota;
		if (item.formasi.estLow == null || item.formasi.estHigh == null || q <= 0) return '';
		return `80%: ${rasioAngka(item.formasi.estLow / q)}–${rasioAngka(item.formasi.estHigh / q)} / kursi`;
	}

	function usiaMaks(usia: string): number | null {
		const angka = [...usia.matchAll(/\d+/g)].map((m) => Number(m[0]));
		return angka.length > 0 ? Math.max(...angka) : null;
	}

	const baris: Baris[] = [
		{ label: 'Instansi', nilai: (item) => item.formasi.instansi },
		{ label: 'Lokasi', nilai: (item) => {
			const bagian = lokasiTanpaInstansi(item.formasi.lokasi, item.formasi.instansi);
			return bagian.length > 0
				? bagian.join(', ')
				: item.formasi.provinsi === 'NASIONAL'
					? 'Penempatan nasional'
					: item.formasi.provinsi;
		} },
		{ label: 'Kuota', nilai: (item) => angka(item.formasi.kuota), skor: (item) => item.formasi.kuota, arah: 'tinggi' },
		{ label: 'Proyeksi rasio', nilai: (item) => rasio(item.formasi.estRasio), rincian: skenarioRasio, skor: (item) => item.formasi.estRasio, arah: 'rendah' },
		{ label: 'Pesaing lolos ambang/kursi', nilai: (item) => (item.formasi.pesaingLolos == null ? '—' : `≈ ${pesaingAngka(item.formasi.pesaingLolos)}`), rincian: () => 'estimasi: pelamar × tingkat lolos 2024', skor: (item) => item.formasi.pesaingLolos ?? null, arah: 'rendah' },
		{ label: 'Proyeksi pelamar', nilai: (item) => estimasi(item.formasi.estBase), rincian: (item) => `80%: ${rentangEstimasi(item.formasi.estLow, item.formasi.estHigh)}`, skor: (item) => item.formasi.estBase, arah: 'rendah' },
		{ label: 'Dasar data histori', nilai: (item) => dasarData(item.formasi.keyakinan) },
		{ label: 'Lulusan lokal ≤35 thn', nilai: (item) => angka(item.detail.suplaiLokal) },
		{ label: 'Kampus utama daerah', nilai: (item) => ringkasKampus(item.detail.kampusUtama) },
		{ label: 'SKD lulus akhir 2024', nilai: (item) => rentangSkd(item.formasi.skdMin, item.formasi.skdMax), skor: (item) => item.formasi.skdMin, arah: 'rendah' },
		{ label: 'Median SKD 2024', nilai: (item) => angka(item.formasi.skdMed), skor: (item) => item.formasi.skdMed, arah: 'rendah' },
		{ label: 'Gaji', nilai: (item) => rupiahRentang(item.formasi.gajiMin, item.formasi.gajiMax), skor: (item) => item.formasi.gajiMax, arah: 'tinggi' },
		{ label: 'Usia', nilai: (item) => item.formasi.usia || '—', skor: (item) => usiaMaks(item.formasi.usia), arah: 'tinggi' },
		{ label: 'Provinsi', nilai: (item) => (item.formasi.provinsi === 'NASIONAL' ? 'Nasional' : item.formasi.provinsi) },
		{ label: 'Jenis', nilai: (item) => labelJenis(item.formasi.jenis) },
		{ label: 'Acuan SKD', nilai: (item) => ({ instansi: 'Instansi', nasional: 'Nasional', 'kasar-instansi': 'Acuan kasar (instansi)', 'kasar-nasional': 'Acuan kasar (nasional)' } as Record<string, string>)[item.formasi.skdTingkat ?? ''] ?? '—' },
		{ label: 'Kursi terisi 2024', nilai: (item) => persen(item.instansi?.fill24), skor: (item) => item.instansi?.fill24 ?? null, arah: 'rendah' }
	];

	function skorBaris(row: Baris, item: Item): number | null {
		const nilai = row.skor?.(item);
		return typeof nilai === 'number' && Number.isFinite(nilai) ? nilai : null;
	}

	function nilaiTerbaik(row: Baris): number | null {
		if (!row.skor) return null;
		const nilai = data.items.map((item) => skorBaris(row, item)).filter((v): v is number => v != null);
		if (nilai.length < 2) return null;
		if (nilai.every((v) => v === nilai[0])) return null;
		return row.arah === 'tinggi' ? Math.max(...nilai) : Math.min(...nilai);
	}

	let terbaik = $derived(new Map(baris.map((row) => [row.label, nilaiTerbaik(row)])));

	function unggul(row: Baris, item: Item): boolean {
		const nilai = skorBaris(row, item);
		const best = terbaik.get(row.label);
		return nilai != null && best != null && Math.abs(nilai - best) < 0.0001;
	}

	let detailSuffix = $derived(
		data.wilayah ? `?wilayah=${data.wilayah.k}` : ''
	);
</script>

<Seo
	title="Bandingkan formasi CPNS 2026 — Radar CASN"
	description="Bandingkan 2–4 formasi CPNS 2026 side-by-side: kuota, proyeksi rasio, SKD 2024, gaji, dan zona persaingan."
/>

<div class="container-page py-6 sm:py-9">
	<header class="border-b border-line pb-5 sm:pb-6">
		<nav class="text-sm text-muted" aria-label="Breadcrumb">
			<a href="/" class="hover:text-ink hover:underline">Beranda</a>
			<span class="px-1.5" aria-hidden="true">/</span>
			<span class="text-ink" aria-current="page">Bandingkan</span>
		</nav>
		<h1 class="page-title mt-3 flex items-center gap-3">
			<span class="grid size-10 shrink-0 place-items-center rounded-control bg-brand-soft text-brand-deep">
				<Icon nama="bandingkan" class="size-6" />
			</span>
			Adu formasi
		</h1>
		<p class="page-intro mt-2">
			{#if data.items.length > 0}
				{data.items.length} formasi dipilih
			{:else}
				Pilih 2–4 formasi untuk melihat perbedaannya.
			{/if}
		</p>
	</header>

	{#if data.items.length === 0}
		<section class="mt-6 grid items-center gap-5 rounded-card bg-surface-2 p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-8" aria-labelledby="judul-kosong">
			<div>
				<h2 id="judul-kosong" class="text-xl font-bold">Belum ada formasi yang dipilih</h2>
				<p class="mt-2 max-w-[58ch] text-base leading-relaxed text-muted">
					Buka daftar formasi dan tekan “Bandingkan” pada formasi yang menarik.
					Pilihanmu disimpan di perangkat ini.
				</p>
			</div>
			<a href="/formasi" class="btn-primary justify-self-start">Cari formasi</a>
		</section>
	{:else}
		<div class="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4" role="group" aria-label="Tindakan perbandingan">
			<a href="/formasi" class="btn-secondary">Tambah formasi lagi</a>
			<div class="flex flex-wrap items-center gap-2 sm:gap-3">
				<details bind:this={menuUnduh} class="relative" aria-busy={sibukUnduh !== null}>
					<summary class="btn-secondary min-h-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
						<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
							<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
						{sibukUnduh ? 'Menyiapkan…' : 'Unduh'}
					</summary>
					<div class="absolute left-0 z-50 mt-1 w-44 rounded-card border border-line bg-surface p-1.5 shadow-md sm:right-0 sm:left-auto">
						<button
							type="button"
							onclick={unduhPdf}
							disabled={sibukUnduh !== null}
							class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-semibold text-ink hover:bg-surface-2 active:bg-brand-soft disabled:opacity-50"
						>
							PDF
						</button>
						<button
							type="button"
							onclick={unduhCsv}
							disabled={sibukUnduh !== null}
							class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-semibold text-ink hover:bg-surface-2 active:bg-brand-soft disabled:opacity-50"
						>
							Tabel CSV
						</button>
					</div>
				</details>
				<ShareButton
					title="Adu formasi CPNS 2026 — Radar CASN"
					text={`Bandingkan ${data.items.length} formasi CPNS 2026 di Radar CASN.`}
				/>
				<button type="button" onclick={bersihkan} class="min-h-11 px-1 text-sm font-semibold whitespace-nowrap text-brand-deep hover:underline">
					Hapus semua
				</button>
			</div>
		</div>
		{#if pesanUnduh}
			<p class="pb-2 text-sm font-semibold text-brand-deep sm:text-right" role="status">{pesanUnduh}</p>
		{/if}

		<div class="space-y-2 pb-3 text-sm text-muted" id="petunjuk-bandingkan">
			{#if data.items.length < 2}
				<p>Tambahkan satu formasi lagi untuk mulai membandingkan.</p>
			{:else}
				<p class="flex items-baseline gap-2">
					<span class="inline-block size-3 shrink-0 border border-line bg-field" aria-hidden="true"></span>
					Sorotan kuning menandai angka paling menguntungkan di tiap baris.
				</p>
			{/if}
			<p class="lg:hidden">Geser tabel ke samping untuk melihat semua kolom.</p>
		</div>

		<!-- svelte-ignore a11y_no_noninteractive_tabindex (area tabel harus fokus agar bisa digeser dengan papan ketik) -->
		<div
			id="tabel-bandingkan"
			class="comparison-scroll rounded-card border border-line bg-surface"
			role="region"
			aria-labelledby="judul-tabel-bandingkan"
			aria-describedby="petunjuk-bandingkan"
			tabindex="0"
		>
			<table class="comparison-table w-full table-fixed border-separate border-spacing-0 text-left" style:--jumlah-formasi={data.items.length}>
				<caption id="judul-tabel-bandingkan" class="sr-only">Tabel perbandingan formasi CPNS 2026</caption>
				<colgroup>
					<col class="comparison-label" />
					{#each data.items as item (item.formasi.id)}<col />{/each}
				</colgroup>
				<thead class="bg-cream">
					<tr>
						<th scope="col" class="comparison-label-cell border-b border-line bg-cream p-3 text-sm font-bold align-top sm:p-4">
							Formasi
						</th>
						{#each data.items as item (item.formasi.id)}
							<th scope="col" class="min-w-0 border-b border-l border-line p-3 align-top sm:p-4">
								<div class="flex items-start justify-between gap-1.5">
									<div class="min-w-0">
										<a href="/formasi/{item.formasi.id}{detailSuffix}" class="text-base leading-snug font-bold text-ink [overflow-wrap:break-word] hover:text-brand-deep hover:underline">
											{item.formasi.jabatan}
										</a>
										<p class="mt-1 text-sm leading-snug font-medium text-muted">{item.formasi.instansi}</p>
									</div>
									<button
										type="button"
										onclick={() => hapus(item.formasi.id)}
										class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface hover:text-brand-deep active:bg-brand-soft"
										aria-label="Hapus {item.formasi.jabatan} dari perbandingan"
									>
										<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
											<path d="m6 6 12 12M18 6 6 18" stroke-linecap="round" />
										</svg>
									</button>
								</div>
								<div class="mt-2"><ZoneBadge zona={item.formasi.zona} ringkas /></div>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each baris as row (row.label)}
						<tr class="group">
							<th
								scope="row"
								class="comparison-label-cell border-b border-line bg-paper p-3 text-sm leading-snug font-semibold text-ink group-last:border-b-0 sm:p-4"
								title={row.label === 'Lulusan lokal ≤35 thn' ? 'Jumlah lulusan PDDikti TA 2024 berusia maksimal 35 tahun di provinsi penempatan, dari prodi yang diterima formasi. Bukan jumlah pelamar.' : undefined}
							>
								{row.label}
							</th>
							{#each data.items as item (item.formasi.id)}
								{@const disorot = unggul(row, item)}
								<td
									class="border-b border-l border-line p-3 text-sm leading-relaxed text-ink tabular-nums [overflow-wrap:break-word] group-last:border-b-0 sm:p-4 {disorot ? 'bg-field font-semibold' : ''}"
								>
									{row.nilai(item)}
									{#if row.rincian}
										<span class="mt-0.5 block text-[12px] leading-relaxed font-normal text-muted">{row.rincian(item)}</span>
									{/if}
									{#if disorot}<span class="sr-only"> (nilai paling menguntungkan)</span>{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-5 text-sm leading-relaxed text-muted md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
			<p>
				<strong class="text-ink">Lulusan lokal ≤35 thn</strong> adalah jumlah lulusan PDDikti TA 2024
				yang berusia maksimal 35 tahun di provinsi penempatan, dari program studi yang diterima
				formasi. Ini <strong class="text-ink">bukan jumlah pelamar</strong> atau kuota.
			</p>
			<p>
				Jarak tidak ditampilkan karena koordinat fasilitas spesifik belum tersedia. Proyeksi rasio
				dan pelamar memadukan histori dengan rekap pelamar BKN, bukan angka resmi. Tanda “{tandaDataKosong}” pada SKD berarti belum ada
				acuan 2024 yang cocok, bukan nilai nol. Rasio dan estimasi pendaftar dibulatkan
				ke angka ramah baca.
				<a href="/tentang-data" class="font-semibold text-brand-deep underline underline-offset-2">Baca metodologi</a>
			</p>
		</div>
	{/if}
</div>

<style>
	.comparison-scroll {
		position: relative;
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}

	.comparison-scroll:focus-visible {
		outline-offset: 3px;
	}

	.comparison-table {
		--lebar-label: 7.5rem;
		min-width: calc(var(--lebar-label) + 13rem * var(--jumlah-formasi));
	}

	.comparison-label {
		width: var(--lebar-label);
	}

	.comparison-label-cell {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
	}

	@media (min-width: 40rem) {
		.comparison-table {
			--lebar-label: 8.25rem;
		}
	}
</style>

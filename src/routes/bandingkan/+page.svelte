<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ShareButton from '#lib/components/ShareButton.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import ZoneBadge from '#lib/components/ZoneBadge.svelte';
	import {
		angka,
		labelJenis,
		lokasiTanpaInstansi,
		persen,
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
			doc.setFillColor(239, 234, 210);
			doc.rect(0, 0, lebar, tinggi, 'F');
			doc.setTextColor(43, 27, 19);
			doc.setFont('helvetica', 'bold');
			doc.setFontSize(18);
			doc.text('Radar CASN', 14, 16);
			doc.setFont('helvetica', 'normal');
			doc.setFontSize(8);
			doc.setTextColor(107, 87, 72);
			doc.text('by Pitu Labs · Peta peluang formasi CPNS 2026', 14, 21);
			doc.setFont('helvetica', 'bold');
			doc.setFontSize(13);
			doc.setTextColor(30, 107, 45);
			doc.text('Adu Formasi CPNS 2026', 14, 31);
			doc.setFont('helvetica', 'normal');
			doc.setFontSize(8);
			doc.setTextColor(107, 87, 72);
			doc.text(`Dibuat ${tanggal} · ${data.items.length} formasi`, lebar - 14, 15, { align: 'right' });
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
					textColor: [43, 27, 19],
					lineColor: [219, 209, 180],
					lineWidth: 0.2,
					overflow: 'linebreak'
				},
				headStyles: {
					fillColor: [35, 124, 54],
					textColor: [255, 255, 255],
					fontSize: 7,
					fontStyle: 'bold',
					valign: 'middle'
				},
				bodyStyles: { valign: 'top' },
				columnStyles: {
					0: {
						cellWidth: 27,
						fontStyle: 'bold',
						fillColor: [244, 238, 219]
					}
				},
				didParseCell: (hook) => {
					if (hook.section === 'body' && hook.column.index > 0) {
						const row = baris[hook.row.index];
						const item = data.items[hook.column.index - 1];
						if (row && item && unggul(row, item)) {
							hook.cell.styles.fillColor = [225, 240, 223];
							hook.cell.styles.textColor = [30, 107, 45];
						}
					}
				}
			});

			const totalHalaman = doc.getNumberOfPages();
			for (let halaman = 1; halaman <= totalHalaman; halaman++) {
				doc.setPage(halaman);
				doc.setFont('helvetica', 'normal');
				doc.setFontSize(7);
				doc.setTextColor(107, 87, 72);
				doc.text(
					'Radar CASN by Pitu Labs · Data formasi: SSCASN BKN · Estimasi, bukan angka resmi BKN.',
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
		if (!teks) return '—';
		return teks.length > 70 ? `${teks.slice(0, 69)}…` : teks;
	}

	function skenarioRasio(item: Item): string {
		const q = item.formasi.kuota;
		if (item.formasi.estLow == null || item.formasi.estHigh == null || q <= 0) return '';
		return `skenario ${rasioAngka(item.formasi.estLow / q)}–${rasioAngka(item.formasi.estHigh / q)} / kursi`;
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
				? bagian.join(' · ')
				: item.formasi.provinsi === 'NASIONAL'
					? 'Penempatan nasional'
					: item.formasi.provinsi;
		} },
		{ label: 'Kuota', nilai: (item) => angka(item.formasi.kuota), skor: (item) => item.formasi.kuota, arah: 'tinggi' },
		{ label: 'Est. rasio', nilai: (item) => rasio(item.formasi.estRasio), rincian: skenarioRasio, skor: (item) => item.formasi.estRasio, arah: 'rendah' },
		{ label: 'Est. pendaftar', nilai: (item) => estimasi(item.formasi.estBase), rincian: (item) => `skenario ${rentangEstimasi(item.formasi.estLow, item.formasi.estHigh)}`, skor: (item) => item.formasi.estBase, arah: 'rendah' },
		{ label: 'Keyakinan estimasi', nilai: (item) => item.formasi.keyakinan || '—' },
		{ label: 'Lulusan lokal ≤35 thn', nilai: (item) => angka(item.detail.suplaiLokal) },
		{ label: 'Kampus utama daerah', nilai: (item) => ringkasKampus(item.detail.kampusUtama) },
		{ label: 'SKD lulus akhir 2024', nilai: (item) => rentangSkd(item.formasi.skdMin, item.formasi.skdMax), skor: (item) => item.formasi.skdMin, arah: 'rendah' },
		{ label: 'Median SKD 2024', nilai: (item) => angka(item.formasi.skdMed), skor: (item) => item.formasi.skdMed, arah: 'rendah' },
		{ label: 'Gaji', nilai: (item) => rupiahRentang(item.formasi.gajiMin, item.formasi.gajiMax), skor: (item) => item.formasi.gajiMax, arah: 'tinggi' },
		{ label: 'Usia', nilai: (item) => item.formasi.usia || '—', skor: (item) => usiaMaks(item.formasi.usia), arah: 'tinggi' },
		{ label: 'Provinsi', nilai: (item) => (item.formasi.provinsi === 'NASIONAL' ? 'Nasional' : item.formasi.provinsi) },
		{ label: 'Jenis', nilai: (item) => labelJenis(item.formasi.jenis) },
		{ label: 'Acuan SKD', nilai: (item) => (item.formasi.skdTingkat === 'instansi' ? 'Instansi' : item.formasi.skdTingkat === 'nasional' ? 'Nasional' : '—') },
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
	description="Bandingkan 2–4 formasi CPNS 2026 side-by-side: kuota, estimasi rasio, SKD 2024, gaji, dan zona peluang."
/>

<div class="container-page py-5 sm:py-7">
	<nav class="text-[13px] text-muted" aria-label="Breadcrumb">
		<a href="/" class="hover:text-ink">Beranda</a>
		<span class="px-1.5">/</span>
		<span class="text-ink">Bandingkan</span>
	</nav>

	<div class="mt-2 flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Adu formasi</h1>
			<p class="mt-1 text-base text-muted">
				{#if data.items.length > 0}
					{data.items.length} formasi dipilih

				{:else}
					Pilih 2–4 formasi, lalu bandingin apple-to-apple.
				{/if}
			</p>
		</div>
		{#if data.items.length > 0}
			<div class="flex flex-wrap items-center gap-3">
				<details bind:this={menuUnduh} class="relative">
					<summary
						class="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink transition hover:border-brand-line hover:bg-brand-soft [&::-webkit-details-marker]:hidden"
					>
						<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
							<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
						{sibukUnduh ? 'Menyiapkan…' : 'Unduh'}
					</summary>
					<div class="absolute right-0 z-50 mt-1 w-48 rounded-xl border border-line bg-surface p-1.5 shadow-xl">
						<button
							type="button"
							onclick={unduhPdf}
							disabled={sibukUnduh !== null}
							class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-ink hover:bg-paper disabled:opacity-50"
						>
							PDF
						</button>
						<button
							type="button"
							onclick={unduhCsv}
							disabled={sibukUnduh !== null}
							class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-ink hover:bg-paper disabled:opacity-50"
						>
							Tabel CSV
						</button>
					</div>
				</details>
				<ShareButton
					title="Adu formasi CPNS 2026 — Radar CASN"
					text={`Bandingkan ${data.items.length} formasi CPNS 2026 di Radar CASN.`}
				/>
				<button type="button" onclick={bersihkan} class="text-sm font-semibold text-brand-deep hover:underline">
					Hapus semua
				</button>
				{#if pesanUnduh}
					<span class="text-[12px] font-semibold text-brand-deep" role="status">{pesanUnduh}</span>
				{/if}
			</div>
		{/if}
	</div>

	{#if data.items.length === 0}
		<div class="card-base mt-5 p-8 text-center">
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
				<svg viewBox="0 0 24 24" class="h-6 w-6 text-ink" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
					<path d="M4 7h16M4 12h10M4 17h7" stroke-linecap="round" />
				</svg>
			</div>
			<p class="mt-3 text-base font-bold">Masih kosong, nih</p>
			<p class="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted">
				Buka daftar formasi, lalu tekan tombol “Bandingkan” di kartu yang menarik.
				Pilihanmu disimpan di perangkat ini, kok.
			</p>
			<a href="/formasi" class="btn-primary mt-4 text-sm">Cari formasi</a>
		</div>
	{:else}
		<p class="mt-4 text-[13px] text-muted sm:hidden">Geser tabel ke samping untuk melihat formasi lain →</p>
		<p class="mt-3 flex items-center gap-2 text-[12px] text-muted">
			<span class="inline-block h-3 w-3 rounded-sm border border-brand-line bg-brand-soft"></span>
			Hijau = angka paling menguntungkan untuk pelamar di baris itu.
		</p>

		<div id="tabel-bandingkan" class="mt-2 overflow-x-auto rounded-card border border-line bg-surface sm:mt-5">
			<table class="w-full min-w-[760px] border-collapse text-left">
				<thead>
					<tr class="border-b border-line">
						<th scope="col" class="sticky left-0 z-10 w-36 bg-surface p-3 text-[12px] font-semibold uppercase tracking-wide text-muted">
							Formasi
						</th>
						{#each data.items as item (item.formasi.id)}
							<th scope="col" class="min-w-[170px] border-l border-line p-3 align-top">
								<div class="flex items-start justify-between gap-2">
									<div>
										<a href="/formasi/{item.formasi.id}{detailSuffix}" class="text-sm font-bold leading-snug text-ink hover:text-brand-deep">
											{item.formasi.jabatan}
										</a>
										<p class="mt-1 text-[12px] font-medium text-muted">{item.formasi.instansi}</p>
									</div>
									<button
										type="button"
										onclick={() => hapus(item.formasi.id)}
										class="rounded-full p-1 text-muted hover:bg-paper hover:text-brand-deep"
										aria-label="Hapus {item.formasi.jabatan} dari perbandingan"
									>
										<svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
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
						<tr class="border-b border-line last:border-0">
							<th
								scope="row"
								class="sticky left-0 z-10 bg-surface p-3 text-[13px] font-semibold text-muted"
								title={row.label === 'Lulusan lokal ≤35 thn' ? 'Jumlah lulusan PDDikti TA 2024 berusia maksimal 35 tahun di provinsi penempatan, dari prodi yang diterima formasi. Bukan jumlah pelamar.' : undefined}
							>
								{row.label}
							</th>
							{#each data.items as item (item.formasi.id)}
								<td
									class="border-l border-line p-3 text-[13px] leading-relaxed text-ink {unggul(
										row,
										item
									)
										? 'bg-brand-soft font-semibold'
										: ''}"
								>
									{row.nilai(item)}
									{#if row.rincian}
										<span class="mt-0.5 block text-[11px] font-normal text-muted">{row.rincian(item)}</span>
									{/if}
									{#if unggul(row, item)}<span class="sr-only"> (nilai paling menguntungkan)</span>{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="mt-3 flex items-start gap-2.5 rounded-lg border border-line bg-surface-2 p-3 text-[12px] leading-relaxed text-muted">
			<span class="mt-0.5 shrink-0 rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 font-bold text-brand-deep">≤35 th</span>
			<p>
				<strong class="text-ink">Lulusan lokal ≤35 thn</strong> adalah jumlah lulusan PDDikti TA 2024
				yang berusia maksimal 35 tahun di provinsi penempatan, dari program studi yang diterima
				formasi. Ini <strong class="text-ink">bukan jumlah pelamar</strong> atau kuota.
			</p>
		</div>

		<p class="mt-3 text-[12px] leading-relaxed text-muted">
			Jarak tidak ditampilkan karena koordinat fasilitas spesifik belum tersedia. Angka rasio,
			pendaftar, dan SKD juga estimasi—bukan angka resmi. Tanda “—” pada SKD berarti belum ada
			acuan 2024 yang cocok, bukan nilai nol. Rasio dan estimasi pendaftar dibulatkan
			ke angka ramah baca.
		</p>

		<div class="mt-4 flex flex-wrap gap-2">
			<a href="/formasi" class="btn-secondary text-sm">Tambah formasi lagi</a>
			{#if data.items.length < 2}
				<span class="chip">Isi minimal 2 formasi biar bisa dibandingin</span>
			{/if}
		</div>
	{/if}
</div>

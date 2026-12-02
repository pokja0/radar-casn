<script lang="ts">
	import { casnSnapshot } from '#lib/casn-snapshot';

	const nf = new Intl.NumberFormat('id-ID');

	const stats = [
		{
			label: 'Instansi tayang',
			value: casnSnapshot.live.instansi,
			note: `dari ${casnSnapshot.resmi.instansi} instansi resmi`
		},
		{
			label: 'Formasi live',
			value: casnSnapshot.live.formasi,
			note: 'hasil scrape SSCASN BKN'
		},
		{
			label: 'Kursi tersedia',
			value: casnSnapshot.live.kuota,
			note: `cakupan ${casnSnapshot.resmi.cakupanPersen}% kuota nasional`
		},
		{
			label: 'Jurusan unik',
			value: casnSnapshot.live.jurusanUnik,
			note: `${nf.format(casnSnapshot.live.pemetaanJurusanFormasi)} pemetaan jurusan × formasi`
		}
	];

	const status = [
		{ state: 'selesai', title: 'Kerangka SvelteKit + Bun', detail: 'Halaman hello world, TypeScript, adapter Vercel.' },
		{ state: 'selesai', title: 'Sinkronisasi angka CASN', detail: 'bun run sync:data menarik audit_summary.json dari Scraping CASN.' },
		{ state: 'berjalan', title: 'Repo GitHub + deploy Vercel', detail: 'Push pertama dan import proyek di dashboard Vercel.' },
		{ state: 'berikutnya', title: 'Explorer formasi 2026', detail: 'Filter instansi, jabatan, jurusan, dan lokasi penempatan.' },
		{ state: 'nanti', title: 'Estimasi peluang & ekspor', detail: 'Rasio pendaftar, skor historis, dan unduhan Excel.' }
	];
</script>

<svelte:head>
	<title>Radar Formasi — Hello World</title>
</svelte:head>

<header class="topbar">
	<div class="wrap topbar__inner">
		<div class="brand">
			<span class="brand__dot" aria-hidden="true"></span>
			<span>Radar Formasi</span>
		</div>
		<div class="topbar__tags">
			<span class="tag">v0.1 · hello world</span>
			<span class="tag tag--live">SvelteKit + Bun</span>
		</div>
	</div>
</header>

<main class="wrap">
	<section class="hero">
		<p class="eyebrow">CASN 2026 · purwarupa</p>
		<h1>Halo, dunia.<br /><span class="hero__accent">Ini Radar Formasi.</span></h1>
		<p class="hero__lead">
			Kerangka awal situs untuk membaca peluang formasi CPNS 2026 dari data resmi
			SSCASN BKN. Halaman ini sengaja masih sederhana: fokusnya menyiapkan fondasi
			SvelteKit, Bun, GitHub, dan Vercel.
		</p>

		<div class="hero__actions">
			<a class="btn btn--primary" href="https://github.com/pokja0/radar-formasi">Repo GitHub</a>
			<a class="btn" href="https://svelte.dev/docs/kit">Dokumentasi SvelteKit</a>
		</div>

		<dl class="meta">
			<div>
				<dt>Sumber data</dt>
				<dd>{casnSnapshot.source}</dd>
			</div>
			<div>
				<dt>Snapshot</dt>
				<dd>{casnSnapshot.generatedAt}</dd>
			</div>
		</dl>
	</section>

	<section class="stats" aria-label="Ringkasan data CASN 2026">
		{#each stats as stat (stat.label)}
			<article class="card stat">
				<p class="stat__label">{stat.label}</p>
				<p class="stat__value">{nf.format(stat.value)}</p>
				<p class="stat__note">{stat.note}</p>
			</article>
		{/each}
	</section>

	<section class="grid">
		<article class="card panel">
			<h2>Cakupan data</h2>
			<p>
				Total resmi <strong>{casnSnapshot.resmi.instansi} instansi</strong> dengan
				<strong>{nf.format(casnSnapshot.resmi.kuota)} kursi</strong>. API SSCASN
				baru memuat {casnSnapshot.live.instansi} instansi
				({casnSnapshot.resmi.cakupanPersen}% kuota), jadi angka di situs ini belum
				boleh diklaim 100%.
			</p>
			<ul class="list">
				{#each casnSnapshot.resmi.instansiBelumTayang as instansi (instansi)}
					<li><span class="tag tag--warn">belum tayang</span> {instansi}</li>
				{/each}
			</ul>
			<p class="fine">
				Histori 2024 sebagai pembanding: {nf.format(casnSnapshot.historis.formasiUnik2024)}
				formasi, {nf.format(casnSnapshot.historis.pelamarSkd2024)} pelamar SKD,
				{nf.format(casnSnapshot.historis.lulus2024)} lulus.
			</p>
		</article>

		<article class="card panel">
			<h2>Status pembangunan</h2>
			<ol class="steps">
				{#each status as item, i (item.title)}
					<li class="step step--{item.state}">
						<span class="step__index">{i + 1}</span>
						<span>
							<strong>{item.title}</strong>
							<span class="step__detail">{item.detail}</span>
						</span>
					</li>
				{/each}
			</ol>
		</article>
	</section>

	<section class="card panel note">
		<h2>Cara data mengalir</h2>
		<pre class="flow">SSCASN BKN → Scraping CASN → clean_data/ → src/lib/casn-snapshot.ts → halaman ini</pre>
		<p class="fine">
			Halaman tidak pernah membaca data pribadi pelamar. Semua angka berasal dari
			agregat Non-PII di proyek Scraping CASN dan diperbarui lewat
			<code>bun run sync:data</code>, bukan diketik manual.
		</p>
	</section>
</main>

<footer class="footer">
	<div class="wrap footer__inner">
		<p>Radar Formasi · Svelte 5 + SvelteKit 3 + Bun</p>
		<p class="muted">Snapshot data {casnSnapshot.syncedAt} · Non-PII</p>
	</div>
</footer>

<style>
	.topbar {
		border-bottom: 1px solid var(--line);
		background: color-mix(in oklab, var(--surface) 75%, transparent);
		backdrop-filter: blur(10px);
		position: sticky;
		top: 0;
		z-index: 10;
	}

	.topbar__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.9rem;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.brand__dot {
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 999px;
		background: var(--accent);
		box-shadow: 0 0 0 5px color-mix(in oklab, var(--accent) 18%, transparent);
	}

	.topbar__tags {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
		justify-content: flex-end;
	}

	.hero {
		padding-block: clamp(2.5rem, 6vw, 4.5rem) 2rem;
	}

	h1 {
		margin: 0;
		font-size: clamp(2.3rem, 6vw, 4rem);
		line-height: 1.05;
		letter-spacing: -0.035em;
	}

	.hero__accent {
		color: var(--accent);
	}

	.hero__lead {
		max-width: 60ch;
		margin: 1.25rem 0 0;
		font-size: 1.05rem;
		color: var(--muted);
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 1.5rem;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		padding: 0.6rem 1.05rem;
		border-radius: 10px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--text);
		font-weight: 600;
		font-size: 0.92rem;
		text-decoration: none;
		transition:
			transform 0.15s ease,
			border-color 0.15s ease;
	}

	.btn:hover {
		transform: translateY(-1px);
		border-color: var(--accent);
	}

	.btn--primary {
		background: var(--accent);
		border-color: var(--accent);
		color: #04140f;
	}

	.meta {
		display: grid;
		gap: 0.9rem;
		margin: 2rem 0 0;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	}

	.meta div {
		border-left: 2px solid var(--line);
		padding-left: 0.8rem;
	}

	.meta dt {
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--muted);
		font-weight: 700;
	}

	.meta dd {
		margin: 0.15rem 0 0;
		font-size: 0.9rem;
		overflow-wrap: anywhere;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.9rem;
	}

	.stat {
		padding: 1.1rem 1.15rem;
	}

	.stat__label {
		margin: 0;
		font-size: 0.8rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
	}

	.stat__value {
		margin: 0.45rem 0 0.2rem;
		font-size: clamp(1.6rem, 3vw, 2.1rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
	}

	.stat__note {
		margin: 0;
		font-size: 0.82rem;
		color: var(--muted);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 0.9rem;
		margin-top: 0.9rem;
	}

	.panel {
		padding: 1.35rem 1.4rem;
	}

	.panel h2 {
		margin: 0 0 0.7rem;
		font-size: 1.05rem;
		letter-spacing: -0.01em;
	}

	.panel p {
		margin: 0 0 0.75rem;
	}

	.list {
		list-style: none;
		margin: 0 0 0.75rem;
		padding: 0;
		display: grid;
		gap: 0.45rem;
		font-size: 0.9rem;
	}

	.list li {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
	}

	.list .tag {
		flex: none;
		margin-top: 0.1rem;
	}

	.fine {
		font-size: 0.84rem;
		color: var(--muted);
		margin: 0;
	}

	.steps {
		list-style: none;
		counter-reset: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}

	.step {
		display: flex;
		gap: 0.7rem;
		font-size: 0.92rem;
	}

	.step__index {
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		display: grid;
		place-items: center;
		border-radius: 999px;
		border: 1px solid var(--line);
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--muted);
	}

	.step--selesai .step__index {
		background: var(--accent-soft);
		border-color: color-mix(in oklab, var(--accent) 40%, var(--line));
		color: var(--accent);
	}

	.step--berjalan .step__index {
		background: var(--warn-soft);
		border-color: color-mix(in oklab, var(--warn) 40%, var(--line));
		color: var(--warn);
	}

	.step__detail {
		display: block;
		color: var(--muted);
		font-size: 0.84rem;
	}

	.note {
		margin-top: 0.9rem;
		margin-bottom: 3rem;
	}

	.flow {
		margin: 0 0 0.75rem;
		padding: 0.8rem 0.9rem;
		background: var(--surface-2);
		border-radius: 10px;
		border: 1px solid var(--line);
		font-size: 0.82rem;
		overflow-x: auto;
		white-space: pre;
	}

	code {
		font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
		font-size: 0.88em;
		background: var(--surface-2);
		padding: 0.1rem 0.35rem;
		border-radius: 6px;
	}

	.footer {
		border-top: 1px solid var(--line);
		padding-block: 1.2rem;
	}

	.footer__inner {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		justify-content: space-between;
		font-size: 0.84rem;
	}

	.footer p {
		margin: 0;
	}

	@media (max-width: 560px) {
		.topbar__tags .tag:not(.tag--live) {
			display: none;
		}
	}
</style>

import { site } from '#lib/site';
import { INSTANSI, idFormasi } from '#lib/server/data';

/**
 * Sitemap statis per deploy: halaman utama, daftar per instansi, dan semua detail formasi
 * (±28 ribu URL, di bawah batas 50 ribu per berkas).
 */
export const GET = () => {
	const base = site.url.replace(/\/$/, '');
	const urls = [
		'/',
		'/formasi',
		'/instansi',
		'/bandingkan',
		'/fakta',
		'/tentang-data',
		'/tentang',
		...INSTANSI.map((i) => `/formasi?instansi=${encodeURIComponent(i.slug)}`),
		...INSTANSI.map((i) => `/instansi?instansi=${encodeURIComponent(i.slug)}`),
		...idFormasi().map((id) => `/formasi/${id}`)
	];
	const isi = urls
		.map((path) => `<url><loc>${base}${path.replace(/&/g, '&amp;')}</loc></url>`)
		.join('');
	const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${isi}</urlset>`;
	return new Response(xml, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};

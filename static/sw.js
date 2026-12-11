// Service worker sederhana: shell + aset statis, fallback offline.
const VERSION = 'radar-casn-v7';
const SHELL = [
	'/',
	'/offline',
	'/pitulabs-icon.png',
	'/favicon.png',
	'/manifest.webmanifest',
	'/data/jurusan-index.json',
	'/data/wilayah.json'
];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(VERSION)
			.then((cache) => cache.addAll(SHELL))
			.catch(() => undefined)
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const request = event.request;
	if (request.method !== 'GET') return;
	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;

	if (request.mode === 'navigate') {
		event.respondWith(
			fetch(request)
				.then((response) => {
					const copy = response.clone();
					caches.open(VERSION).then((cache) => cache.put(request, copy));
					return response;
				})
				.catch(() => caches.match(request).then((cached) => cached || caches.match('/offline')))
		);
		return;
	}

	// JSON autocomplete bisa berubah setelah sinkron data: pakai cache dulu, perbarui di belakang.
	if (url.pathname.startsWith('/data/')) {
		event.respondWith(
			caches.open(VERSION).then((cache) =>
				cache.match(request).then((cached) => {
					const segar = fetch(request)
						.then((response) => {
							if (response.ok) cache.put(request, response.clone());
							return response;
						})
						.catch(() => cached);
					return cached || segar;
				})
			)
		);
		return;
	}

	if (url.pathname.startsWith('/_app/immutable/')) {
		event.respondWith(
			caches.match(request).then(
				(cached) =>
					cached ||
					fetch(request).then((response) => {
						const copy = response.clone();
						caches.open(VERSION).then((cache) => cache.put(request, copy));
						return response;
					})
			)
		);
	}
});

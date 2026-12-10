#!/usr/bin/env node
// Hasilkan favicon + ikon PWA dari logo Pitu Labs.
// Jalankan: bun run build:icons
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ikon = join(root, 'static', 'pitulabs-icon.png');
const keluar = join(root, 'static', 'icons');
mkdirSync(keluar, { recursive: true });

const LATAR = '#FFF4E2';

async function petak({ size, file, rasio = 0.72, radius = 0.22 }) {
	const dalam = Math.round(size * rasio);
	const mark = await sharp(ikon)
		.resize(dalam, dalam, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
		.png()
		.toBuffer();
	const r = Math.round(size * radius);
	const latar = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="${LATAR}"/></svg>`
	);
	await sharp(latar).composite([{ input: mark, gravity: 'center' }]).png().toFile(file);
}

await petak({ size: 64, file: join(root, 'static', 'favicon.png'), rasio: 0.82, radius: 0.22 });
await petak({ size: 192, file: join(keluar, 'icon-192.png') });
await petak({ size: 512, file: join(keluar, 'icon-512.png') });
await petak({ size: 180, file: join(root, 'static', 'apple-touch-icon.png'), radius: 0 });
await petak({
	size: 512,
	file: join(keluar, 'icon-maskable-512.png'),
	rasio: 0.56,
	radius: 0
});

console.log('Favicon dan ikon PWA Pitu Labs ditulis.');

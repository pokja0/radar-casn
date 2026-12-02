#!/usr/bin/env node
// Hasilkan ikon PWA dari static/logo.svg. Jalankan: bun run build:icons
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sumber = join(root, 'static', 'logo.svg');
const keluar = join(root, 'static', 'icons');
mkdirSync(keluar, { recursive: true });

await sharp(sumber).resize(192, 192).png().toFile(join(keluar, 'icon-192.png'));
await sharp(sumber).resize(512, 512).png().toFile(join(keluar, 'icon-512.png'));
await sharp(sumber).resize(180, 180).png().toFile(join(root, 'static', 'apple-touch-icon.png'));

// Maskable: logo diperkecil agar aman di dalam safe zone 80%.
const latar = await sharp({
	create: { width: 512, height: 512, channels: 4, background: '#c2e1f6' }
})
	.png()
	.toBuffer();
const isi = await sharp(sumber).resize(360, 360).png().toBuffer();
await sharp(latar)
	.composite([{ input: isi, gravity: 'center' }])
	.png()
	.toFile(join(keluar, 'icon-maskable-512.png'));

console.log('Ikon PWA ditulis ke static/icons/.');

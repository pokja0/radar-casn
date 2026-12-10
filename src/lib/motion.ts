import { gsap } from 'gsap';
import type { Action } from 'svelte/action';

const IZINKAN_GERAK = '(prefers-reduced-motion: no-preference)';
const EASE = 'power3.out';

function saatTerlihat(
	node: Element,
	jalankan: () => void | (() => void),
	threshold = 0.1
) {
	if (!('IntersectionObserver' in window)) return { destroy() {} };

	const media = gsap.matchMedia();

	media.add(IZINKAN_GERAK, (context) => {
		const mulai = context.add('mulai', jalankan);
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				mulai();
			},
			{ threshold }
		);
		observer.observe(node);
		return () => observer.disconnect();
	});

	return { destroy: () => media.revert() };
}

interface MotionRevealParams {
	y?: number;
	duration?: number;
	amount?: number;
}

export const motionReveal: Action<HTMLElement, MotionRevealParams | undefined> = (
	node,
	{ y = 22, duration = 0.6, amount = 0.1 } = {}
) =>
	saatTerlihat(
		node,
		() => {
			gsap.from(node, { y, opacity: 0, duration, ease: EASE, clearProps: 'transform,opacity' });
		},
		amount
	);

interface MotionStaggerParams extends MotionRevealParams {
	selector?: string;
	step?: number;
}

export const motionStagger: Action<HTMLElement, MotionStaggerParams | undefined> = (
	node,
	{
		selector = '[data-motion-item]',
		y = 18,
		duration = 0.5,
		step = 0.06,
		amount = 0.12
	} = {}
) => {
	const items = [...node.querySelectorAll<HTMLElement>(selector)];
	if (!items.length) return;

	return saatTerlihat(
		node,
		() => {
			gsap.from(items, {
				y,
				opacity: 0,
				duration,
				stagger: Math.min(step, 0.42 / Math.max(items.length - 1, 1)),
				ease: EASE,
				clearProps: 'transform,opacity'
			});
		},
		amount
	);
};

export const motionPress: Action<HTMLElement, { scale?: number } | undefined> = (
	node,
	{ scale = 0.97 } = {}
) => {
	const media = gsap.matchMedia();
	media.add(IZINKAN_GERAK, (context) => {
		const turun = context.add('turun', () => {
			gsap.to(node, { scale, duration: 0.12, ease: EASE, overwrite: 'auto' });
		}) as EventListener;
		const naik = context.add('naik', () => {
			gsap.to(node, {
				scale: 1,
				duration: 0.2,
				ease: EASE,
				overwrite: 'auto',
				clearProps: 'transform'
			});
		}) as EventListener;

		node.addEventListener('pointerdown', turun);
		node.addEventListener('pointerup', naik);
		node.addEventListener('pointercancel', naik);
		node.addEventListener('pointerleave', naik);
		return () => {
			node.removeEventListener('pointerdown', turun);
			node.removeEventListener('pointerup', naik);
			node.removeEventListener('pointercancel', naik);
			node.removeEventListener('pointerleave', naik);
		};
	});

	return { destroy: () => media.revert() };
};

export const motionGrow: Action<HTMLElement, { delay?: number; duration?: number } | undefined> = (
	node,
	{ delay = 0, duration = 0.68 } = {}
) =>
	saatTerlihat(node, () => {
		gsap.from(node, { scaleX: 0, duration, delay, ease: EASE, clearProps: 'transform' });
	});

export const motionRadar: Action<SVGGElement, string> = (node, origin) =>
	saatTerlihat(node.ownerSVGElement ?? node, () => {
		gsap.from(node, {
			rotation: -75,
			svgOrigin: origin,
			duration: 0.75,
			ease: EASE,
			clearProps: 'transform,transformOrigin'
		});
	});

export function motionPage(node: HTMLElement) {
	if (!window.matchMedia(IZINKAN_GERAK).matches) return;

	gsap.fromTo(node, { y: 5, opacity: 0.93 }, {
		y: 0,
		opacity: 1,
		duration: 0.24,
		ease: EASE,
		overwrite: 'auto',
		clearProps: 'transform,opacity'
	});
}

const EASE_CERIA = 'back.out(1.7)';

/**
 * Animasi pembuka hero beranda. Elemen ditandai dengan:
 * - `data-hero-line`   baris judul, naik bergantian
 * - `data-hero-stabilo` stabilo kuning yang tergores dari kiri
 * - `data-hero-fade`   teks/tautan pendamping
 * - `data-hero-card`   panel pencarian, muncul memantul pelan
 * - `data-hero-shape`  bentuk dekoratif: muncul, lalu melayang pelan
 * Tanpa JavaScript atau dengan reduced motion, semua tetap tampil apa adanya.
 */
export const motionHero: Action<HTMLElement> = (node) => {
	const media = gsap.matchMedia();

	media.add(IZINKAN_GERAK, () => {
		const q = gsap.utils.selector(node);
		const tl = gsap.timeline({ defaults: { ease: EASE } });

		tl.from(q('[data-hero-line]'), { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.12 })
			.fromTo(
				q('[data-hero-stabilo]'),
				{ '--stabilo': 0 },
				{ '--stabilo': 1, duration: 0.55, ease: 'power2.inOut' },
				'-=0.25'
			)
			.from(q('[data-hero-fade]'), { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.35')
			.from(
				q('[data-hero-card]'),
				{ y: 28, opacity: 0, rotation: 1.2, duration: 0.6, ease: EASE_CERIA, clearProps: 'transform' },
				0.05
			)
			.from(
				q('[data-hero-shape]'),
				{ scale: 0, opacity: 0, duration: 0.7, stagger: 0.08, ease: EASE_CERIA, transformOrigin: '50% 50%' },
				0.1
			);

		q('[data-hero-shape]').forEach((el, i) => {
			gsap.to(el, {
				y: i % 2 ? 10 : -12,
				x: i % 3 ? 6 : -6,
				rotation: i % 2 ? 6 : -6,
				duration: 3.2 + i * 0.4,
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1,
				delay: 0.9 + i * 0.15
			});
		});
	});

	return { destroy: () => media.revert() };
};

interface MotionCountParams {
	nilai: number;
	desimal?: number;
	duration?: number;
}

/**
 * Angka menghitung naik saat terlihat. Teks server-render (nilai akhir) tetap
 * dipakai bila JS mati atau reduced motion; setelah selesai, teks asli dipulihkan.
 */
export const motionCount: Action<HTMLElement, MotionCountParams> = (
	node,
	{ nilai, desimal = 0, duration = 1.3 }
) => {
	const asli = node.textContent ?? '';
	const fmt = new Intl.NumberFormat('id-ID', {
		minimumFractionDigits: desimal,
		maximumFractionDigits: desimal
	});

	return saatTerlihat(
		node,
		() => {
			const obj = { v: 0 };
			gsap.to(obj, {
				v: nilai,
				duration,
				ease: 'power2.out',
				onUpdate: () => {
					node.textContent = fmt.format(obj.v);
				},
				onComplete: () => {
					node.textContent = asli;
				}
			});
			return () => {
				node.textContent = asli;
			};
		},
		0.4
	);
};

/** Kartu sedikit terangkat saat disorot (hanya perangkat ber-hover). */
export const motionLift: Action<HTMLElement, { y?: number } | undefined> = (
	node,
	{ y = -4 } = {}
) => {
	const media = gsap.matchMedia();
	media.add(`${IZINKAN_GERAK} and (hover: hover)`, (context) => {
		const masuk = context.add('masuk', () => {
			gsap.to(node, { y, duration: 0.25, ease: EASE, overwrite: 'auto' });
		}) as EventListener;
		const keluar = context.add('keluar', () => {
			gsap.to(node, { y: 0, duration: 0.3, ease: EASE, overwrite: 'auto', clearProps: 'transform' });
		}) as EventListener;
		node.addEventListener('pointerenter', masuk);
		node.addEventListener('pointerleave', keluar);
		return () => {
			node.removeEventListener('pointerenter', masuk);
			node.removeEventListener('pointerleave', keluar);
		};
	});
	return { destroy: () => media.revert() };
};

/** Ikon kecil bergoyang ramah sekali saat terlihat. */
export const motionWave: Action<HTMLElement> = (node) =>
	saatTerlihat(node, () => {
		gsap.fromTo(
			node,
			{ rotation: 0, scale: 0.6, opacity: 0 },
			{
				keyframes: [
					{ scale: 1.1, opacity: 1, rotation: -12, duration: 0.25 },
					{ rotation: 10, duration: 0.18 },
					{ rotation: -6, duration: 0.16 },
					{ rotation: 0, scale: 1, duration: 0.2 }
				],
				ease: 'sine.out',
				clearProps: 'transform,opacity'
			}
		);
	});

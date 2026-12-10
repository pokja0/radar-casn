import { gsap } from 'gsap';
import type { Action } from 'svelte/action';
import { angka } from './format';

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
	{ y = 12, duration = 0.36, amount = 0.1 } = {}
) =>
	saatTerlihat(
		node,
		() => {
			gsap.from(node, { y, opacity: 0.72, duration, ease: EASE, clearProps: 'transform,opacity' });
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
		y = 10,
		duration = 0.34,
		step = 0.05,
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
				opacity: 0.72,
				duration,
				stagger: Math.min(step, 0.24 / Math.max(items.length - 1, 1)),
				ease: EASE,
				clearProps: 'transform,opacity'
			});
		},
		amount
	);
};

export const motionHero: Action<HTMLElement> = (node) =>
	saatTerlihat(
		node,
		() => {
			const timeline = gsap.timeline({ defaults: { ease: EASE } });
			timeline
				.from(node.querySelectorAll('[data-hero-copy]'), {
					y: 16,
					opacity: 0.4,
					duration: 0.52,
					stagger: 0.09,
					clearProps: 'transform,opacity'
				})
				.from(node.querySelectorAll('[data-radar-ring]'), {
					scale: 0.86,
					opacity: 0,
					duration: 0.72,
					stagger: 0.08
				}, 0)
				.fromTo(node.querySelectorAll('[data-radar-sweep]'),
					{ rotation: -55, opacity: 0.15 },
					{ rotation: 115, opacity: 0.45, duration: 1.95, ease: 'sine.inOut' },
					0
				)
				.from(node.querySelectorAll('[data-radar-dot]'), {
					scale: 0.45,
					opacity: 0,
					duration: 0.45,
					stagger: 0.13,
					ease: 'back.out(1.55)'
				}, 0.48);
		},
		0
	);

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

export const motionDonut: Action<SVGSVGElement, number> = (node, keliling) =>
	saatTerlihat(node, () => {
		gsap.from(node.querySelectorAll('[data-donut-segmen]'), {
			attr: { 'stroke-dasharray': `0 ${keliling}` },
			duration: 0.8,
			stagger: 0.065,
			ease: EASE
		});
	});

export const motionCount: Action<HTMLElement, { value: number }> = (node, { value }) => {
	let tween: gsap.core.Tween | undefined;
	const gerak = saatTerlihat(
		node,
		() => {
			const hitung = { nilai: 0 };
			tween = gsap.to(hitung, {
				nilai: value,
				duration: 0.65,
				ease: EASE,
				onUpdate: () => { node.textContent = angka(Math.round(hitung.nilai)); }
			});
			return () => { node.textContent = angka(value); };
		},
		0.5
	);

	return {
		update(next) {
			if (next.value === value) return;
			value = next.value;
			tween?.kill();
			node.textContent = angka(value);
		},
		destroy: gerak.destroy
	};
};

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

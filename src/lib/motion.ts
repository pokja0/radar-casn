import { animate, inView, stagger } from 'motion';
import type { Action } from 'svelte/action';

const EASE = [0.22, 1, 0.36, 1] as const;

function kurangiGerak(): boolean {
	return (
		typeof window === 'undefined' ||
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

export interface MotionRevealParams {
	y?: number;
	delay?: number;
	duration?: number;
	amount?: number;
	once?: boolean;
}

/** Munculkan elemen saat masuk viewport. */
export const motionReveal: Action<HTMLElement, MotionRevealParams | undefined> = (
	node,
	params = {}
) => {
	if (kurangiGerak()) return;

	const { y = 16, delay = 0, duration = 0.42, amount = 0.18, once = true } = params;
	let stop: (() => void) | undefined;
	let sudah = false;

	stop = inView(
		node,
		() => {
			if (sudah) return;
			sudah = true;
			animate(
				node,
				{
					opacity: [0, 1],
					transform: [`translate3d(0, ${y}px, 0)`, 'translate3d(0, 0, 0)']
				},
				{ duration, delay, ease: EASE }
			);
			if (once) stop?.();
		},
		{ amount }
	);

	return {
		destroy() {
			stop?.();
		}
	};
};

export interface MotionStaggerParams extends MotionRevealParams {
	selector?: string;
	step?: number;
}

/** Animasi berurutan untuk anak-anak elemen. */
export const motionStagger: Action<HTMLElement, MotionStaggerParams | undefined> = (
	node,
	params = {}
) => {
	if (kurangiGerak()) return;

	const {
		selector = '[data-motion-item]',
		y = 14,
		delay = 0,
		duration = 0.4,
		step = 0.06,
		amount = 0.12,
		once = true
	} = params;
	const items = Array.from(node.querySelectorAll<HTMLElement>(selector));
	if (items.length === 0) return;

	let stop: (() => void) | undefined;
	let sudah = false;

	stop = inView(
		node,
		() => {
			if (sudah) return;
			sudah = true;
			animate(
				items,
				{
					opacity: [0, 1],
					transform: [`translate3d(0, ${y}px, 0)`, 'translate3d(0, 0, 0)']
				},
				{ duration, delay: stagger(step), ease: EASE }
			);
			if (once) stop?.();
		},
		{ amount }
	);

	return {
		destroy() {
			stop?.();
		}
	};
};

/** Tekan-tahan yang lembut untuk tombol/kartu aksi. */
export const motionPress: Action<HTMLElement, { scale?: number } | undefined> = (
	node,
	params = {}
) => {
	if (kurangiGerak()) return;

	const scale = params.scale ?? 0.98;
	const turun = () => animate(node, { scale }, { duration: 0.12, ease: 'easeOut' });
	const naik = () => animate(node, { scale: 1 }, { duration: 0.2, ease: EASE });

	node.addEventListener('pointerdown', turun);
	node.addEventListener('pointerup', naik);
	node.addEventListener('pointercancel', naik);
	node.addEventListener('pointerleave', naik);

	return {
		destroy() {
			node.removeEventListener('pointerdown', turun);
			node.removeEventListener('pointerup', naik);
			node.removeEventListener('pointercancel', naik);
			node.removeEventListener('pointerleave', naik);
		}
	};
};

/** Bar chart tumbuh dari kiri. */
export const motionGrow: Action<HTMLElement, { delay?: number; duration?: number } | undefined> = (
	node,
	params = {}
) => {
	if (kurangiGerak()) return;

	const { delay = 0, duration = 0.7 } = params;
	node.style.transformOrigin = 'left';
	let stop: (() => void) | undefined;
	let sudah = false;

	stop = inView(
		node,
		() => {
			if (sudah) return;
			sudah = true;
			animate(node, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration, delay, ease: EASE });
			stop?.();
		},
		{ amount: 0.1 }
	);

	return {
		destroy() {
			stop?.();
		}
	};
};

/** Angka naik dari 0 ke nilai target. */
export const motionCount: Action<HTMLElement, { value: number; duration?: number }> = (
	node,
	params
) => {
	if (kurangiGerak()) return;

	let opsi = params;
	let stop: (() => void) | undefined;
	let animasi: { stop: () => void } | undefined;
	const format = new Intl.NumberFormat('id-ID');

	stop = inView(
		node,
		() => {
			animasi = animate(0, opsi.value, {
				duration: opsi.duration ?? 0.75,
				ease: EASE,
				onUpdate: (value) => {
					node.textContent = format.format(Math.round(value));
				}
			});
			stop?.();
		},
		{ amount: 0.6 }
	);

	return {
		update(next) {
			opsi = next;
		},
		destroy() {
			stop?.();
			animasi?.stop();
		}
	};
};

/** Sapuan radar pelan; hanya desktop dan berhenti saat tab tidak aktif. */
export const motionRadar: Action<HTMLElement> = (node) => {
	if (kurangiGerak() || !window.matchMedia('(min-width: 1280px)').matches) return;

	const controls = animate(
		node,
		{ rotate: 360 },
		{ duration: 18, repeat: Infinity, ease: 'linear' }
	);
	const saatSembunyi = () => {
		if (document.hidden) controls.pause();
		else controls.play();
	};
	document.addEventListener('visibilitychange', saatSembunyi);

	return {
		destroy() {
			document.removeEventListener('visibilitychange', saatSembunyi);
			controls.stop();
		}
	};
};

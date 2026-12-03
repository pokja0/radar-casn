import { browser } from '$app/env';

const KEY = 'radar-casn:banding';
const LEGACY_KEY = 'radar-formasi:banding';
export const MAKS_BANDING = 4;

class CompareStore {
	ids = $state<number[]>([]);
	siap = $state(false);

	muat() {
		if (!browser || this.siap) return;
		try {
			const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
			const parsed = raw ? (JSON.parse(raw) as unknown) : [];
			if (Array.isArray(parsed)) {
				this.ids = parsed
					.filter((id): id is number => Number.isInteger(id) && (id as number) > 0)
					.slice(0, MAKS_BANDING);
			}
		} catch {
			this.ids = [];
		}
		this.siap = true;
	}

	private simpan() {
		if (!browser) return;
		try {
			localStorage.setItem(KEY, JSON.stringify(this.ids));
		} catch {
			// Penyimpanan penuh atau mode privat: abaikan.
		}
	}

	punya(id: number): boolean {
		return this.ids.includes(id);
	}

	tambah(id: number): boolean {
		if (this.ids.includes(id) || this.ids.length >= MAKS_BANDING) return false;
		this.ids = [...this.ids, id];
		this.simpan();
		return true;
	}

	hapus(id: number) {
		this.ids = this.ids.filter((x) => x !== id);
		this.simpan();
	}

	toggle(id: number) {
		if (this.ids.includes(id)) this.hapus(id);
		else this.tambah(id);
	}

	bersihkan() {
		this.ids = [];
		this.simpan();
	}

	get penuh(): boolean {
		return this.ids.length >= MAKS_BANDING;
	}
}

export const compare = new CompareStore();

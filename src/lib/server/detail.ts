import detailRaw from '#lib/data/formasi-detail.json';
import type { Formasi, FormasiDetail } from '#lib/types';
import { getFormasi, getJurusanFormasi } from './data';

const DETAIL = detailRaw as Record<string, FormasiDetail>;

export interface FormasiLengkap {
	formasi: Formasi;
	detail: FormasiDetail;
	jurusan: ReturnType<typeof getJurusanFormasi>;
}

export function getFormasiLengkap(id: number): FormasiLengkap | null {
	const formasi = getFormasi(id);
	if (!formasi) return null;
	return {
		formasi,
		detail: DETAIL[String(id)] ?? {},
		jurusan: getJurusanFormasi(id)
	};
}

export function getBanyakFormasi(ids: number[]): FormasiLengkap[] {
	return ids
		.map((id) => getFormasiLengkap(id))
		.filter((item): item is FormasiLengkap => item !== null);
}

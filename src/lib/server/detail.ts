import detailRaw from '#lib/data/formasi-detail.json';
import type { Formasi, FormasiDetail } from '#lib/types';
import { getFormasi, getJurusanFormasi, nomorSumber } from './data';

import lamaRaw from '../../../data/tautan-sebelum-7-des.json';

const lama = lamaRaw as Record<string, number[]>;
export function tujuanTautanLama(id: number) {
	return (lama[id] ?? []).flatMap((i) => {
		const f = getFormasi(i);
		return f ? [{ id: i, jabatan: f.jabatan, instansi: f.instansi, lokasi: f.lokasi, jenis: f.jenis }] : [];
	});
}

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
		detail: DETAIL[String(nomorSumber(id))] ?? {},
		jurusan: getJurusanFormasi(id)
	};
}

export function getBanyakFormasi(ids: number[]): FormasiLengkap[] {
	return ids
		.map((id) => getFormasiLengkap(id))
		.filter((item): item is FormasiLengkap => item !== null);
}

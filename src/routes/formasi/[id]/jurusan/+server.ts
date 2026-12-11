import { error, json } from '@sveltejs/kit';
import { getFormasi, jurusanUrutJenjang } from '#lib/server/data';

/** Daftar lengkap nama jurusan satu formasi (urut jenjang), untuk tombol "lainnya (+N)". */
export const GET = ({ params }: { params: { id: string } }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || !getFormasi(id)) error(404, 'Formasi tidak ditemukan');
	return json(
		jurusanUrutJenjang(id).map((j) => j.n),
		{ headers: { 'cache-control': 'public, max-age=3600' } }
	);
};

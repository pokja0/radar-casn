// Tingkat lolos ambang menggunakan pembilang dan penyebut dari kelompok yang sama.
export function hitungTingkat(rows) {
	const jabatan = new Map(), instansi = new Map(), jenis = new Map();
	function tambah(map, key, peserta, lulus) {
		const total = map.get(key) ?? { peserta: 0, lulus: 0 };
		total.peserta += peserta;
		total.lulus += lulus;
		map.set(key, total);
	}
	for (const row of rows) {
		const peserta = Number(row.pelamar_skd_jenis);
		const lulus = Number(row.lulus_pg_jenis);
		if (!row.lulus_pg_jenis.trim() || !(peserta > 0) || !(lulus >= 0 && lulus <= peserta)) continue;
		const jalur = row.jenis_formasi.replace('PUTRA/PUTRI PAPUA DAN PAPUA BARAT', 'PUTRA/PUTRI PAPUA');
		tambah(jenis, jalur, peserta, lulus);
		tambah(instansi, jalur + '|' + row.instansi_nama, peserta, lulus);
		tambah(jabatan, jalur + '|' + row.jabatan.trim().toUpperCase(), peserta, lulus);
	}
	function rasio(map) {
		return Object.fromEntries([...map].filter(([, t]) => t.peserta >= 20)
			.map(([key, t]) => [key, t.lulus / t.peserta]));
	}
	return { jabatan: rasio(jabatan), instansi: rasio(instansi), jenis: rasio(jenis) };
}

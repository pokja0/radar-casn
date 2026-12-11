// Urutan jenjang untuk opsi filter dan saran jurusan: S-1, S-2, S-3, diploma,
// lalu SMA/sederajat. Jenjang baru yang belum terdaftar diletakkan di akhir.
export const URUTAN_JENJANG = [
	'S-1',
	'S-2/Spesialis',
	'S-3',
	'D-III',
	'D-IV',
	'Profesi',
	'SLTA/SMA/SMK',
	'Lainnya'
];

const PERINGKAT_JENJANG = new Map(URUTAN_JENJANG.map((jenjang, i) => [jenjang, i]));

export function peringkatJenjang(jenjang?: string): number {
	return jenjang ? (PERINGKAT_JENJANG.get(jenjang) ?? URUTAN_JENJANG.length) : URUTAN_JENJANG.length;
}

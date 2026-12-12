const filter = new Set(['jurusan', 'wilayah', 'lat', 'lon', 'cari', 'jenis', 'provinsi', 'instansi', 'jabatan', 'sort', 'page']);

export function konteksDaftar(params: URLSearchParams) {
	return new URLSearchParams([...params].filter(([k]) => filter.has(k)));
}

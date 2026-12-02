export const site = {
	name: 'Radar Formasi',
	tagline: 'Peta peluang formasi CPNS 2026',
	description:
		'Cari formasi CPNS 2026 yang pas buat jurusan dan lokasimu. Bandingin kuota, estimasi persaingan, SKD acuan, dan jarak—tanpa ribet.',
	repo: 'https://github.com/pokja0/radar-formasi',
	panduasnData: 'https://panduasn.com/sumber-data',
	legalBasis:
		'https://casn.pertanian.go.id/berkas/01a217a8-9b51-7758-9154-2bc118959bc9/2026kepmenpanrb674.pdf',
	// Isi dengan URL akun resmi. Kosongkan untuk menyembunyikan tautan.
	socials: {
		instagram: 'https://instagram.com/pitulabs',
		youtube: ''
	}
};

export const socialsConfigured = Boolean(site.socials.instagram || site.socials.youtube);

import adapter from '@sveltejs/adapter-vercel';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Bundle GSAP agar fungsi SSR tidak bergantung pada deteksi format modul Node.
	ssr: { noExternal: ['gsap'] },
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Deploy target: Vercel (fungsi Node.js). Untuk hosting statis murni,
			// ganti ke @sveltejs/adapter-static.
			adapter: adapter()
		})
	]
});

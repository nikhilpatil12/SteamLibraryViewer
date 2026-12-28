import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: [vitePreprocess()],

	kit: {
		// Vercel sets VERCEL during its builds; anywhere else, build a standalone Node server.
		adapter: process.env.VERCEL ? vercelAdapter() : nodeAdapter()
	}
};

export default config;

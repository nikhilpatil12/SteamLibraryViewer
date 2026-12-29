import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: [vitePreprocess()],
			// Vercel sets VERCEL during its builds; anywhere else, build a standalone Node server.
			adapter: process.env.VERCEL ? vercelAdapter() : nodeAdapter()
		})
	]
});

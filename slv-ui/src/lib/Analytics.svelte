<script>
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page as currentPage } from '$app/state';
	import { PUBLIC_GA_ID } from '$app/env/public';
	import { consent, setConsent } from '#lib/consent.js';

	const id = PUBLIC_GA_ID;
	let previousPage = '';
	let mounted = false;
	onMount(() => (mounted = true));

	/** @param {...any} _args */
	function gtag(..._args) {
		// Google's script needs the arguments object itself, not an array.
		window.dataLayer.push(arguments);
	}

	function sendPageView() {
		// Nothing is loaded from Google until the visitor accepts.
		if (!id || $consent !== 'granted') return;
		const firstPage = !window.dataLayer;
		window.dataLayer ??= [];

		// Page addresses contain Steam IDs, so report the route pattern instead.
		// It comes from the page state because SvelteKit's navigation event has no
		// route on the first load of a server-rendered page.
		const page = location.origin + (currentPage.route.id ?? '/not-found');
		const cameFromHere = document.referrer.startsWith(location.origin);
		const referrer = previousPage || (cameFromHere ? '' : document.referrer);
		// Google's script also sets this ID up by itself and ignores send_page_view in
		// 'config', so turn its automatic page view off here or first loads count twice.
		gtag('set', { page_location: page, page_referrer: referrer, send_page_view: false });

		if (firstPage) {
			gtag('js', new Date());
			gtag('config', id);
			const script = document.createElement('script');
			script.async = true;
			script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
			document.head.appendChild(script);
		}
		gtag('event', 'page_view');
		previousPage = page;
	}

	afterNavigate(sendPageView);

	function accept() {
		/** @type {any} */ (window)[`ga-disable-${id}`] = false;
		setConsent('granted');
		sendPageView();
	}

	function decline() {
		setConsent('denied');
		if (!window.dataLayer) return;
		// They had accepted on this page: stop Google's script and remove its cookies.
		/** @type {any} */ (window)[`ga-disable-${id}`] = true;
		const parts = location.hostname.split('.');
		for (const name of ['_ga', `_ga_${id?.replace('G-', '')}`]) {
			document.cookie = `${name}=; path=/; max-age=0`;
			// Google sets them on the widest domain it can, such as nikpatil.com.
			for (let i = 0; i < parts.length - 1; i++) {
				document.cookie = `${name}=; path=/; max-age=0; domain=${parts.slice(i).join('.')}`;
			}
		}
	}

	const button =
		'flex-1 rounded-lg border border-gray-500 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 dark:text-white dark:hover:bg-gray-700';
</script>

{#if id && mounted && !$consent}
	<section
		aria-label="Cookie consent"
		class="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-lg border border-gray-400 bg-white p-4 shadow-lg dark:bg-gray-800"
	>
		<p class="text-sm text-gray-900 dark:text-white">
			Can we use Google Analytics cookies to see which pages people use? Steam IDs are never
			included.
		</p>
		<div class="mt-3 flex gap-3">
			<button type="button" class={button} on:click={decline}>Decline</button>
			<button type="button" class={button} on:click={accept}>Accept</button>
		</div>
	</section>
{/if}

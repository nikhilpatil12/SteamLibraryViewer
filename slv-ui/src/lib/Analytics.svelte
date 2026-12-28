<script>
	import { afterNavigate } from '$app/navigation';
	import { page as currentPage } from '$app/stores';
	import { env } from '$env/dynamic/public';

	const id = env.PUBLIC_GA_ID;
	let previousPage = '';

	/** @param {...any} _args */
	function gtag(..._args) {
		// Google's script needs the arguments object itself, not an array.
		window.dataLayer.push(arguments);
	}

	afterNavigate(() => {
		if (!id) return;
		const firstPage = !window.dataLayer;
		window.dataLayer ??= [];

		// Page addresses contain Steam IDs, so report the route pattern instead.
		// It comes from the page store because SvelteKit's navigation event has no
		// route on the first load of a server-rendered page.
		const page = location.origin + ($currentPage.route.id ?? '/not-found');
		const cameFromHere = document.referrer.startsWith(location.origin);
		const referrer = previousPage || (cameFromHere ? '' : document.referrer);
		gtag('set', { page_location: page, page_referrer: referrer });

		if (firstPage) {
			gtag('js', new Date());
			gtag('config', id, { send_page_view: false });
			const script = document.createElement('script');
			script.async = true;
			script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
			document.head.appendChild(script);
		}
		gtag('event', 'page_view');
		previousPage = page;
	});
</script>

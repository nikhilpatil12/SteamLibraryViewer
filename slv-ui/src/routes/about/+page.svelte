<script>
	import { PUBLIC_GA_ID } from '$app/env/public';
	import { ChartMixedOutline, GridOutline, SearchOutline } from 'flowbite-svelte-icons';
	import { setConsent } from '#lib/consent.js';

	export let appName = 'Steam Library Viewer';
	export let appVersion = '1.0.3';
	export let description = 'See the games and playtimes in any public Steam library.';
	export let author = 'Nikhil Patil';

	const features = [
		{
			icon: GridOutline,
			title: 'Game library',
			text: 'Every game in the library, with total playtime and the last played date.'
		},
		{
			icon: SearchOutline,
			title: 'Search and sort',
			text: 'Find a game by name, or sort by name, playtime or last played.'
		},
		{
			icon: ChartMixedOutline,
			title: 'Game stats',
			text: 'Playtime on Windows, macOS and Linux, when Steam shares it.'
		}
	];
</script>

<section class="w-full self-start">
	<div class="bg-primary-700 px-4 py-16 text-center text-white">
		<h1 class="mb-4 text-4xl font-extrabold">{appName}</h1>
		<p class="mb-6 text-lg">{description}</p>
		<p>Version {appVersion} by {author}</p>
		{#if PUBLIC_GA_ID}
			<button
				type="button"
				class="mt-2 px-3 py-3 text-sm underline"
				on:click={() => setConsent('')}
			>
				Cookie settings
			</button>
		{/if}
	</div>

	<div class="container mx-auto px-4 py-12">
		<h2 class="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">What you can do</h2>
		<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
			{#each features as { icon, title, text }}
				<div class="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
					<svelte:component
						this={icon}
						class="h-8 w-8 text-primary-700 dark:text-primary-400"
						aria-hidden="true"
					/>
					<h3 class="mb-2 mt-3 text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
					<p class="text-gray-700 dark:text-gray-200">{text}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

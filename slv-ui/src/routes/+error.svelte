<script>
	import { page } from '$app/stores';
	import { Card } from 'flowbite-svelte';
	import Button from '$lib/Button.svelte';
</script>

<section class="flex w-full justify-center px-4">
	<Card class="rounded-lg p-8 shadow-lg dark:bg-gray-800">
		<h1 class="text-center text-2xl font-extrabold text-lime-800 dark:text-lime-400">
			{$page.status === 404 ? 'Page not found' : 'Something went wrong'}
		</h1>
		<p class="mt-2 text-center text-gray-700 dark:text-gray-200">
			{$page.status === 404
				? 'This address doesn’t match any page here.'
				: 'The page couldn’t load. Please try again in a moment.'}
		</p>
		<Button href="/" class="mt-6">Back to Home</Button>
	</Card>
</section>

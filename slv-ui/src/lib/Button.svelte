<script>
	import { Button } from 'flowbite-svelte';

	/** @type {import('svelte').ComponentProps<Button>['color']} */
	export let color = 'primary';
	export let outline = false;

	// Flowbite's dark green is too light for white text (3.1:1), so use the light theme's shade.
	$: contrast =
		color === 'primary' && !outline ? 'dark:bg-primary-700 dark:hover:bg-primary-800' : '';
</script>

<Button {...$$restProps} {color} {outline} class="{contrast} {$$props.class ?? ''}" on:click>
	<slot />
</Button>

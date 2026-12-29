<script>
	import { dev } from '$app/environment';
	import { Card, P, Heading, Helper, Input, Label, Hr } from 'flowbite-svelte';
	import Button from '$lib/Button.svelte';
	import { onMount } from 'svelte';
	let userId = '';
	let userIdError = '';

	const getGamesWithoutLogin = () => {
		// Accept the ID itself or a pasted steamcommunity.com/profiles/<id> link
		const steamId = userId.trim().match(/(?:^|\/profiles\/)(\d{17})\/?$/)?.[1];
		if (steamId) {
			window.location.href = `/gameList/${steamId}`;
			return;
		}
		userIdError = userId.trim()
			? 'A Steam ID is a 17-digit number. Please check it and try again.'
			: 'Enter a Steam ID first.';
		document.getElementById('userId')?.focus();
	};
	const loginToSteam = () => {
		// Redirect to the Steam login route on the Express server
		window.location.href = !dev
			? 'https://steamapi.nikpatil.com/auth/steam'
			: 'http://localhost:3000/auth/steam';
	};

	let isUserLoggedIn = false;
	/**
	 * @type {{ displayName: any; id: any; photos: any, _json:any }}
	 */
	let userDetails;
	onMount(() => {
		fetch(!dev ? 'https://steamapi.nikpatil.com/profile' : 'http://localhost:3000/profile', {
			method: 'GET',
			credentials: 'include'
		})
			.then((response) => response.json())
			.then((data) => {
				if (data.code == 200) {
					isUserLoggedIn = true;
					userDetails = JSON.parse(data.user.profile);
				}
			});
	});
</script>

<section class="flex w-full justify-center px-4">
	<Card class="p-6 sm:p-8 rounded-lg shadow-md">
		<Heading tag="h1" class="mb-4 break-words text-3xl sm:text-5xl">Steam Library Viewer</Heading>

		<P size="sm" weight="light">
			Welcome to the Steam Library Viewer. Enter a Steam ID below to get detailed stats for a Steam
			user's profile.
		</P>
		<div class="mt-2 text-sm text-red-700 dark:text-red-400">
			Note: Your Steam library must be public in order to browse it here.
		</div>
		<Hr />
		<form on:submit|preventDefault={getGamesWithoutLogin} class="mb-4">
			<div class="mb-4">
				<Label for="userId" class="mb-2">Steam ID</Label>
				<Input
					type="text"
					id="userId"
					bind:value={userId}
					on:input={() => (userIdError = '')}
					name="userId"
					autocomplete="off"
					color={userIdError ? 'red' : 'base'}
					aria-invalid={userIdError ? 'true' : undefined}
					aria-describedby={userIdError ? 'userId-error userId-hint' : 'userId-hint'}
					class="w-full px-3 py-2 border rounded-md"
					placeholder="Enter Steam ID"
				/>
				{#if userIdError}
					<Helper id="userId-error" role="alert" class="mt-2 text-red-700 dark:text-red-400">
						{userIdError}
					</Helper>
				{/if}
				<Helper id="userId-hint" class="mt-2 text-gray-600 dark:text-gray-300">
					It’s a 17-digit number. In Steam, open Account details to find it under your name.
				</Helper>
			</div>
			<Button shadow class="hover:scale-95 duration-300" type="submit">Get Stats</Button>
		</form>

		<div class="text-gray-600">
			<P size="sm" weight="thin">
				Once you've entered the information, we'll retrieve the user's profile stats and display
				them here.
			</P>
		</div>
		<Hr />
		{#if !isUserLoggedIn}
			<div class="text-gray-600">
				<P size="sm" weight="thin">You can sign in instead to see your library</P>
				<Button class="p-0 hover:scale-95 duration-300" shadow on:click={loginToSteam}>
					<img
						src="https://steamcdn-a.akamaihd.net/steamcommunity/public/images/steamworks_docs/english/sits_small.png"
						alt="Login with Steam"
					/>
				</Button>
			</div>
		{:else}
			<div class="text-gray-600">
				<P size="sm" weight="thin">You are already logged in to your steam account</P>
				<Button class="hover:scale-95 duration-300" shadow href="/profile">Go to Profile</Button>
				<Button
					color="light"
					class="hover:scale-95 duration-300"
					shadow
					href="/gameList/{userDetails.id}">View Steam Library</Button
				>
			</div>
		{/if}
	</Card>
</section>

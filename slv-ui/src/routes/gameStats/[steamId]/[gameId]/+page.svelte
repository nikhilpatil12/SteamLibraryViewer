<script>
	export let data;
	export let gameStats = data.data;
	export let gameStatus = data.status;
	export let gameId = data.gameid;
	export let steamId = data.steamid;
	import { Card } from 'flowbite-svelte';
	import { LinkOutline } from 'flowbite-svelte-icons';
	import Button from '#lib/Button.svelte';
	import { formatDate, formatPlaytime } from '#lib/format.js';

	// Steam leaves these out for some accounts
	const playtimes = [
		['Playtime on Linux', gameStats.playtime_linux_forever],
		['Playtime on MacOS', gameStats.playtime_mac_forever],
		['Playtime on Windows', gameStats.playtime_windows_forever],
		['Playtime Offline', gameStats.playtime_disconnected]
	].filter(([, minutes]) => minutes != null);

	let imageurl = `https://steamcdn-a.akamaihd.net/steam/apps/${gameId}/hero_capsule.jpg`;

	function handleImageError() {
		console.error('Image failed to load');
		imageurl = `https://steamcdn-a.akamaihd.net/steam/apps/${gameId}/library_600x900.jpg`;
	}
</script>

<section class="flex w-full justify-center px-4">
	{#if gameStatus != 404}
		<div
			class="dark:bg-gray-800 bg-gray-300 rounded-xl grid w-full max-w-md grid-cols-1 md:max-w-4xl md:grid-cols-2"
		>
			<div class="min-w-0 p-4 sm:p-8">
				<div>
					<img
						class="w-full rounded-t-lg"
						src={imageurl}
						alt="{gameStats.name} cover art"
						on:error={handleImageError}
					/>
				</div>
				<div class="py-2">
					<div>
						<h1
							class="break-words text-xl font-semibold tracking-tight text-gray-900 dark:text-white py-2"
						>
							{gameStats.name}
						</h1>
					</div>
					<div class="flex flex-wrap items-center justify-between gap-2">
						<!-- <span class="text-3xl font-bold text-gray-900 dark:text-white">$599</span> -->
						<Button
							shadow
							class="hover:scale-95 duration-300"
							href={'https://store.steampowered.com/app/' + gameId}>View on Steam</Button
						>
						<Button
							color="light"
							shadow
							class="hover:scale-95 duration-300"
							href={`/gameList/${steamId}`}
						>
							Go to Library
						</Button>
					</div>
				</div>
			</div>
			<div class="min-w-0 p-4 sm:p-8">
				<h2 class="text-3xl font-semibold tracking-tight text-lime-800 dark:text-lime-400 py-2">
					Game Stats
				</h2>
				<p class="text tracking-tight text-gray-900 dark:text-white pt-2">Total Playtime:</p>
				<p class="text-xl tracking-tight text-lime-800 dark:text-lime-500 pb-2">
					{formatPlaytime(gameStats.playtime_forever)}
				</p>
				<p class="text tracking-tight text-gray-900 dark:text-white pt-2">Last Played:</p>
				<p class="text-xl tracking-tight text-lime-800 dark:text-lime-500 pb-2">
					{#if gameStats.rtime_last_played == null}
						<!-- Steam doesn't share this date for every account -->
						Unknown
					{:else if gameStats.rtime_last_played == 0}
						Never
					{:else}
						{formatDate(gameStats.rtime_last_played, { dateStyle: 'medium', timeStyle: 'short' })}
					{/if}
				</p>
				{#each playtimes as [label, minutes]}
					<p class="text tracking-tight text-gray-900 dark:text-white pt-2">{label}:</p>
					<p class="text-xl tracking-tight text-lime-800 dark:text-lime-500 pb-2">
						{formatPlaytime(minutes)}
					</p>
				{/each}
				<p class="text-xl tracking-tight text-gray-900 dark:text-white py-2">
					{#if gameStats.has_community_visible_stats}
						<Button
							shadow
							class="hover:scale-95 duration-300"
							href="http://steamcommunity.com/profiles/{steamId}/stats/{gameId}"
						>
							<LinkOutline class="w-3.5 h-3.5 mr-2" />View Community Stats on Steam
						</Button>
					{/if}
				</p>
			</div>
		</div>
	{:else}
		<Card class="rounded-lg shadow-lg p-8 dark:bg-gray-800">
			<h1 class="text-2xl text-lime-800 dark:text-lime-400 font-extrabold text-center">
				No stats available
			</h1>
			<p class="text-gray-700 dark:text-gray-200 mt-2 text-center">
				The library may be private or not include this game, or Steam may not be responding.
			</p>
			<Button href="/" class="mt-6">Back to Home</Button>
		</Card>
	{/if}
</section>

<script>
	import { Card, P, Input, Dropdown, DropdownItem } from 'flowbite-svelte';
	import {
		ArrowLeftOutline,
		SearchOutline,
		ChevronDownOutline,
		SortOutline
	} from 'flowbite-svelte-icons';

	import Button from '#lib/Button.svelte';
	import { formatDate, formatPlaytime } from '#lib/format.js';

	/**
	 * @type {{
	 * allData: any
	 * }}
	 */
	export let data;
	/**
	 * @type {any[]}
	 */
	export let gameList;
	export let userId = data.allData.user;

	export let errorMessage = 'Something Went wrong';
	export let statusCode = 200;
	export let isAscending = true;

	if (data.allData.status != 200) {
		errorMessage = data.allData.data.response.message;
		statusCode = data.allData.status;
	} else {
		gameList = data.allData.data.response.games;
	}
	var oldGameList = gameList;
	var searchText = '';
	const searchGames = () => {
		gameList = oldGameList;
		gameList = gameList.filter((/** @type {{ name: string; }} */ obj) =>
			obj.name.toLowerCase().includes(searchText.toLowerCase())
		);
		applySorting();
	};
	const clearSearch = () => {
		searchText = '';
		searchGames();
	};
	var activeSorting = 0;
	const sortByName = () => {
		activeSorting = 1;
		if (isAscending) gameList = [...gameList].sort((a, b) => (a.name > b.name ? 1 : -1));
		else gameList = [...gameList].sort((a, b) => (a.name > b.name ? -1 : 1));
	};
	const sortByPlaytime = () => {
		activeSorting = 2;
		if (isAscending)
			gameList = [...gameList].sort((a, b) => (a.playtime_forever > b.playtime_forever ? 1 : -1));
		else
			gameList = [...gameList].sort((a, b) => (a.playtime_forever > b.playtime_forever ? -1 : 1));
	};
	const sortByLastPlayed = () => {
		activeSorting = 3;
		if (isAscending)
			gameList = [...gameList].sort((a, b) => (a.rtime_last_played > b.rtime_last_played ? 1 : -1));
		else
			gameList = [...gameList].sort((a, b) => (a.rtime_last_played > b.rtime_last_played ? -1 : 1));
	};
	const applySorting = () => {
		switch (activeSorting) {
			case 1:
				sortByName();
				break;
			case 2:
				sortByPlaytime();
				break;
			case 3:
				sortByLastPlayed();
				break;
		}
	};
	const toggleAscending = () => {
		isAscending = !isAscending;
		if (activeSorting == 0) {
			isAscending = true;
			activeSorting = 1;
		}
		applySorting();
	};
</script>

{#if statusCode == 200}
	<section>
		<div class="mb-5 flex flex-wrap gap-y-2">
			<div class="relative min-w-0 grow basis-40">
				<div
					class="flex absolute inset-y-0 left-0 pt-3 pl-3 pointer-events-none text-black dark:text-white"
				>
					<SearchOutline class="w-4 h-4" />
				</div>
				<Input
					bind:value={searchText}
					on:input={searchGames}
					id="search-navbar"
					class="pl-10 inset-y-0 items-center"
					placeholder="Search games"
					aria-label="Search games"
				/>
			</div>
			<div class="pl-2 sm:pl-6">
				<Button
					pill={true}
					on:click={toggleAscending}
					outline={!isAscending}
					class="!p-2"
					size="xl"
					aria-label={isAscending ? 'Sort descending' : 'Sort ascending'}
				>
					<SortOutline />
				</Button>
			</div>
			<div class="pl-2 right-0">
				<Button class="whitespace-nowrap">
					Sort by
					<ChevronDownOutline class="w-3 h-3 ml-2 text-white dark:text-white" />
				</Button>
				<Dropdown>
					<DropdownItem on:click={sortByName}>Name</DropdownItem>
					<DropdownItem on:click={sortByPlaytime}>Total Playtime</DropdownItem>
					<DropdownItem on:click={sortByLastPlayed}>Last Played</DropdownItem>
				</Dropdown>
			</div>
		</div>
		<div class="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
			{#each gameList as d}
				<Card class="hover:scale-95 duration-75" href="/gameStats/{userId}/{d.appid}">
					<P size="lg">{d.name}</P>
					<P size="sm" weight="thin">Total Playtime: {formatPlaytime(d.playtime_forever)}</P>
					{#if d.playtime_forever != 0 && d.rtime_last_played}
						<P size="sm" weight="thin">
							Last played: {formatDate(d.rtime_last_played)}
						</P>
					{/if}
					<div class="inset-x-0 w-full h-full flex flex-col items-end pt-4">
						<img
							class="rounded-lg w-full"
							alt=""
							loading="lazy"
							width="231"
							height="87"
							src="https://steamcdn-a.akamaihd.net/steam/apps/{d.appid}/capsule_231x87.jpg"
						/>
					</div>
				</Card>
			{/each}
		</div>
		{#if gameList.length === 0}
			<div class="py-16 text-center" role="status">
				<p class="text-lg text-gray-900 dark:text-white">No games match “{searchText}”.</p>
				<Button class="mt-4" on:click={clearSearch}>Clear search</Button>
			</div>
		{/if}
	</section>
{:else}
	<section class="flex min-h-[60vh] items-center justify-center">
		<div>
			<Card class="rounded-lg shadow-lg p-8 dark:bg-gray-800">
				<div class="text-center">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="w-24 h-24 text-red-600 mx-auto"
						fill="none"
						viewBox="0 0 24 24"
						aria-hidden="true"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
					<h1 class="text-2xl text-lime-800 dark:text-lime-400 font-extrabold mt-4">
						{errorMessage}
					</h1>
					<p class="mt-2 text-gray-700 dark:text-gray-200">
						Check that the Steam ID is right. If it’s your library, open Steam’s Privacy Settings
						and set Game details to Public.
					</p>
				</div>
				<Button
					href="/"
					class="mt-6 hover:scale-95 font-semibold transition duration-200 ease-in-out"
				>
					<ArrowLeftOutline class="m-2 w-3.5 h-3.5 ml-2 text-white" /> Back to Home
				</Button>
			</Card>
		</div>
	</section>
{/if}

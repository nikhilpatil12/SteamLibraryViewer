import { API_KEY } from '$env/static/private';
export const ssr = false;
export async function load({ params }) {
	let gameid = params.gameId;
	let steamid = params.steamId;
	const res = await fetch(
		'https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=' +
			API_KEY +
			'&steamid=' +
			steamid +
			'&format=json&include_appinfo=1&include_played_free_games=1',
		{
			method: 'GET'
		}
	);

	// Private libraries come back without a games list
	const data = res.ok ? await res.json() : {};
	const game = data.response?.games?.find(
		(/** @type {{ appid: any; }} */ g) => g.appid == gameid
	);
	if (!game) {
		return {
			gameid: gameid,
			steamid: steamid,
			data: 'No Player Stats',
			status: 404
		};
	}
	return {
		gameid: gameid,
		steamid: steamid,
		data: game,
		status: 200
	};
}

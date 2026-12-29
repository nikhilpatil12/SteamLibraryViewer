/**
 * Steam counts playtime in minutes; hours are easier to read.
 * @param {number} minutes
 */
export function formatPlaytime(minutes) {
	if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
	const hours = minutes / 60;
	const rounded = Number(hours.toFixed(hours < 10 ? 1 : 0));
	return `${rounded.toLocaleString()} ${rounded === 1 ? 'hour' : 'hours'}`;
}

/**
 * @param {number} seconds Unix time, as Steam sends it
 * @param {Intl.DateTimeFormatOptions} [options]
 */
export function formatDate(seconds, options = { dateStyle: 'medium' }) {
	return new Date(seconds * 1000).toLocaleString(undefined, options);
}

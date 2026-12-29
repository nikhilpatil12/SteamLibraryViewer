import { browser } from '$app/environment';
import { writable } from 'svelte/store';

const KEY = 'analytics-consent';

function read() {
	try {
		return localStorage.getItem(KEY) ?? '';
	} catch {
		return ''; // storage can be blocked; the choice then lasts until the page is closed
	}
}

/** The visitor's answer about analytics cookies: 'granted', 'denied', or '' if not asked yet. */
export const consent = writable(browser ? read() : '');

/** @param {'granted' | 'denied' | ''} answer */
export function setConsent(answer) {
	try {
		localStorage.setItem(KEY, answer);
	} catch {
		// see read()
	}
	consent.set(answer);
}

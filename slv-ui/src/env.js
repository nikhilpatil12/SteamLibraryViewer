import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_KEY: {},
	PUBLIC_GA_ID: {
		public: true,
		// Optional: analytics stays off without it
		schema: (value) => value ?? ''
	}
});

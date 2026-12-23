import { defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'my-pi',
		compatibilityDate: '2026-05-19',
		compatibilityFlags: ['nodejs_als'],
		workersDev: true,
		previewUrls: true,
	},
});

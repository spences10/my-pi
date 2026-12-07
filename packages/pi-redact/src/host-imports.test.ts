import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const src = import.meta.dirname;

describe('host package imports', () => {
	it('imports Pi host packages statically so the extension loader can map them', async () => {
		// Pi supplies `@earendil-works/*` only to imports its loader processes. A dynamic
		// `import()` resolves from this package's node_modules, where Pi is not installed,
		// and fails at runtime (issue #711).
		const files = (await readdir(src)).filter(
			(name) => name.endsWith('.ts') && !name.endsWith('.test.ts'),
		);

		const dynamic: string[] = [];

		for (const name of files) {
			const text = await readFile(join(src, name), 'utf8');

			if (/import\(\s*['"]@earendil-works\//.test(text))
				dynamic.push(name);
		}

		expect(files.length).toBeGreaterThan(0);
		expect(dynamic).toEqual([]);
	});
});

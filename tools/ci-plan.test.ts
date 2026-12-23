import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ci_plan, read_packages } from './ci-plan.ts';

const packages = read_packages();
const all_names = packages.map(({ name }) => name).sort();

const tested = (plan: ReturnType<typeof ci_plan>) =>
	plan.verify
		.flatMap((task) => task.packages.split(' ').filter(Boolean))
		.sort();

const mutated = (plan: ReturnType<typeof ci_plan>) =>
	plan.mutation.map((target) => target.package);

const task_names = (plan: ReturnType<typeof ci_plan>) =>
	plan.verify.map(({ name }) => name);

const all_targets = [
	'pi-coding-preferences',
	'pi-harness',
	'pi-tool-guidance',
];

for (const files of [
	[],
	['pnpm-lock.yaml'],
	['.github/workflows/ci.yml'],
	['tools/test-sdk.js', 'packages/pi-redact/src/index.ts'],
	['packages/removed/src/index.ts'],
	['README.md'],
])
	void test(`shared or unknown impact runs everything: ${files.join(', ')}`, () => {
		const plan = ci_plan(files, packages, false);
		assert.deepEqual(task_names(plan), [
			'checks',
			'tests 1/2',
			'tests 2/2',
		]);
		assert.deepEqual(tested(plan), all_names);
		assert.deepEqual(mutated(plan), all_targets);
	});

void test('a package change tests that package and its dependents', () => {
	const files = [
		'packages/pi-redact/src/redaction.ts',
		'.changeset/redact.md',
	];

	const plan = ci_plan(files, packages, false);
	assert.deepEqual(tested(plan), [
		'@spences10/pi-context',
		'@spences10/pi-redact',
		'@spences10/pi-workers',
		'my-pi',
	]);
	assert.deepEqual(mutated(plan), []);
});

void test('before a merge every test runs, but only affected mutation', () => {
	const plan = ci_plan(
		['packages/pi-settings/src/index.ts'],
		packages,
		true,
	);

	assert.deepEqual(tested(plan), all_names);
	assert.deepEqual(mutated(plan), ['pi-coding-preferences']);
});

void test('standalone docs only need the docs checks', () => {
	const plan = ci_plan(
		['docs/releases.md', '.changeset/redact.md', 'AGENTS.md'],
		packages,
		true,
	);

	assert.deepEqual(task_names(plan), ['docs']);
	assert.deepEqual(plan.mutation, []);
});

void test('website changes with the lockfile are left to the web workflow', () => {
	assert.deepEqual(
		ci_plan(
			['apps/web/package.json', 'pnpm-lock.yaml'],
			packages,
			true,
		),
		{ verify: [], mutation: [] },
	);
});

void test('website changes do not hide package changes', () => {
	const plan = ci_plan(
		['apps/web/src/app.html', 'packages/pi-harness/src/index.ts'],
		packages,
		false,
	);

	assert.deepEqual(tested(plan), ['@spences10/pi-harness', 'my-pi']);
	assert.deepEqual(mutated(plan), ['pi-harness']);
});

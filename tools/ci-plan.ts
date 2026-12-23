/// <reference types="node" />

import { execFileSync } from 'node:child_process';
import {
	appendFileSync,
	existsSync,
	readFileSync,
	readdirSync,
} from 'node:fs';

export interface WorkspacePackage {
	dir: string;
	name: string;
	dependencies: string[];
}

/** Scores are measured baselines; see docs/mutation-testing.md. */
const mutation_targets = [
	{
		package: 'pi-coding-preferences',
		source: 'packages/pi-coding-preferences/src/index.ts',
		minimum: 75,
	},
	{
		package: 'pi-harness',
		source: 'packages/pi-harness/src/enforcement/policy.ts',
		minimum: 78,
	},
	{
		package: 'pi-tool-guidance',
		source: 'packages/pi-tool-guidance/src/index.ts',
		minimum: 79,
	},
];

/**
 * Approximate CI seconds per test suite, used only to balance shards. A
 * stale or missing entry makes a shard slower, never skips a test.
 */
const test_seconds = new Map([
	['pi-workers', 13],
	['pi-context', 11],
	['pi-harness', 10],
	['pi-lsp', 8],
	['my-pi', 7],
	['pi-team-mode', 7],
	['pi-observability', 6],
	['pi-confirm-destructive', 5],
	['pi-footer', 4],
	['pi-telemetry', 3],
]);

const default_test_seconds = 1.5;

/** Below this, a second runner costs more in setup than it saves. */
const one_shard_seconds = 30;

interface Manifest {
	name: string;
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	optionalDependencies?: Record<string, string>;
}

export function read_packages(root = 'packages'): WorkspacePackage[] {
	return readdirSync(root)
		.filter((dir) => existsSync(`${root}/${dir}/package.json`))
		.sort()
		.map((dir) => {
			// Built-ins only: CI runs this before installing dependencies.
			const manifest: Manifest = JSON.parse(
				readFileSync(`${root}/${dir}/package.json`, 'utf8'),
			);

			return {
				dir,
				name: manifest.name,
				dependencies: Object.keys({
					...manifest.dependencies,
					...manifest.devDependencies,
					...manifest.peerDependencies,
					...manifest.optionalDependencies,
				}),
			};
		});
}

/** An empty list means "unknown", which selects every task. */
function changed_files(base: string | undefined): string[] {
	if (!base) return [];

	try {
		// Without rename detection, a move also lists its old path.
		return execFileSync(
			'git',
			[
				'diff',
				'--name-only',
				'--no-renames',
				'-z',
				base,
				'HEAD',
				'--',
			],
			{ encoding: 'utf8' },
		)
			.split('\0')
			.filter(Boolean);
	} catch {
		console.warn('Cannot compare revisions; running full CI.');

		return [];
	}
}

function with_dependents(
	changed: ReadonlySet<string>,
	packages: readonly WorkspacePackage[],
): Set<string> {
	const affected = new Set(changed);
	let size = -1;

	while (size !== affected.size) {
		size = affected.size;

		for (const { name, dependencies } of packages)
			if (dependencies.some((dependency) => affected.has(dependency)))
				affected.add(name);
	}

	return affected;
}

function test_shards(packages: readonly WorkspacePackage[]) {
	const weighted = packages
		.map(({ dir, name }) => ({
			name,
			seconds: test_seconds.get(dir) ?? default_test_seconds,
		}))
		.sort((left, right) => right.seconds - left.seconds);

	const total = weighted.reduce(
		(sum, { seconds }) => sum + seconds,
		0,
	);

	const count = total > one_shard_seconds ? 2 : 1;

	const shards = Array.from({ length: count }, () => ({
		seconds: 0,
		names: new Array<string>(),
	}));

	for (const { name, seconds } of weighted) {
		const lightest = shards.reduce((best, shard) =>
			shard.seconds < best.seconds ? shard : best,
		);

		lightest.names.push(name);
		lightest.seconds += seconds;
	}

	return shards.map(({ names }, index) => ({
		name: `tests ${index + 1}/${count}`,
		packages: names.join(' '),
	}));
}

const standalone_docs =
	/^(?:docs\/.*\.md|\.agents\/.*\.md|\.changeset\/[^/]+\.md|AGENTS\.md)$/;

/**
 * Checks always cover the whole repository. Tests cover it before a merge
 * and otherwise only affected packages. Mutation scores depend on a single
 * package and its dependencies, so unrelated changes never rerun them.
 */
export function ci_plan(
	files: readonly string[],
	packages: readonly WorkspacePackage[],
	pre_merge: boolean,
) {
	const web = files.some((file) => file.startsWith('apps/web/'));

	// The web workflow covers these; the lockfile changes alongside them.
	const root_files = files.filter(
		(file) =>
			!file.startsWith('apps/web/') &&
			!(web && file === 'pnpm-lock.yaml'),
	);

	if (web && !root_files.length) return { verify: [], mutation: [] };

	const changes = root_files.filter(
		(file) => !standalone_docs.test(file),
	);

	if (root_files.length && !changes.length)
		return {
			verify: [{ name: 'docs', packages: '' }],
			mutation: [],
		};

	const by_dir = new Map(packages.map((entry) => [entry.dir, entry]));
	const changed = new Set<string>();
	let shared = !changes.length;

	for (const file of changes) {
		const owner = by_dir.get(
			/^packages\/([^/]+)\//.exec(file)?.[1] ?? '',
		);

		if (owner) changed.add(owner.name);
		else shared = true;
	}

	const affected = with_dependents(changed, packages);

	const is_affected = (name: string | undefined) =>
		shared || (name !== undefined && affected.has(name));

	return {
		verify: [
			{ name: 'checks', packages: '' },
			...test_shards(
				packages.filter(({ name }) => pre_merge || is_affected(name)),
			),
		],
		mutation: mutation_targets.filter((target) =>
			is_affected(by_dir.get(target.package)?.name),
		),
	};
}

if (import.meta.main) {
	const plan = ci_plan(
		changed_files(process.env.BASE),
		read_packages(),
		process.env.PRE_MERGE === 'true',
	);

	console.log(JSON.stringify(plan, null, 2));

	if (process.env.GITHUB_OUTPUT)
		appendFileSync(
			process.env.GITHUB_OUTPUT,
			`plan=${JSON.stringify(plan)}\n`,
		);
}

import { getAgentDir } from '@earendil-works/pi-coding-agent';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { make_api } from '../../../tools/test-sdk.js';
import { FakeSocket, setup_dictation } from '../test/helpers.js';
import talk, {
	read_talk_secrets,
	write_talk_secrets,
} from './index.js';

vi.mock(
	'@earendil-works/pi-coding-agent',
	async (import_original) => ({
		...(await import_original<
			typeof import('@earendil-works/pi-coding-agent')
		>()),
		getAgentDir: vi.fn(),
	}),
);

vi.mock('node:child_process', async (import_original) => ({
	...(await import_original<typeof import('node:child_process')>()),
	spawn: vi.fn(),
}));

const temporary_dirs: string[] = [];

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
	vi.clearAllMocks();

	for (const dir of temporary_dirs.splice(0))
		rmSync(dir, { recursive: true, force: true });
});

function setup_extension(enabled = true) {
	const state = setup_dictation();
	const dir = mkdtempSync(join(tmpdir(), 'pi-talk-integration-'));
	temporary_dirs.push(dir);
	vi.mocked(getAgentDir).mockReturnValue(dir);
	vi.stubEnv('DEEPGRAM_API_KEY', 'test-key');
	vi.stubEnv('DEEPGRAM', '');
	vi.stubEnv('DEEPGRAM_LANGUAGE', '');
	write_talk_secrets({ enabled });
	const on = vi.fn();
	const registerCommand = vi.fn();
	const registerShortcut = vi.fn();
	talk(
		make_api({
			on,
			registerCommand,
			registerShortcut,
		}),
	);
	on.mock.calls.find(([event]) => event === 'session_start')?.[1](
		{},
		state.ctx,
	);
	const input = state.ui.onTerminalInput.mock.calls[0]?.[0];

	return {
		...state,
		command: (action: string) =>
			registerCommand.mock.calls[0][1].handler(action, state.ctx),
		registerShortcut,
		input,
		start_hold: () => {
			for (const delay of [0, 500, 30]) {
				vi.advanceTimersByTime(delay);

				if (!input?.(' ')?.consume) state.editor.handleInput(' ');
			}
		},
		shutdown: () =>
			on.mock.calls.find(
				([event]) => event === 'session_shutdown',
			)?.[1](),
	};
}

describe('Talk integration', () => {
	it('keeps fast typing intact through the registered terminal listener', () => {
		vi.useFakeTimers();
		const { input, editor, ui, shutdown } = setup_extension();

		for (const key of 'hello world next ') {
			if (!input?.(key)?.consume) editor.handleInput(key);
			vi.advanceTimersByTime(30);
		}

		expect(editor.getText()).toBe('hello world next ');
		expect(ui.setEditorText).not.toHaveBeenCalled();
		expect(spawn).not.toHaveBeenCalled();
		shutdown();
	});

	it('records with raw Space, preserving edits while transcribing', () => {
		vi.useFakeTimers();

		const { start_hold, editor, registerShortcut, shutdown } =
			setup_extension();

		editor.setText('hello');
		start_hold();
		const socket = FakeSocket.instances[0];
		socket.open();
		vi.advanceTimersByTime(180);
		expect(socket.send).toHaveBeenCalledWith(
			JSON.stringify({ type: 'CloseStream' }),
		);
		editor.setText('hello typed');
		socket.finish('spoken words');
		expect(editor.getText()).toBe('hello typed spoken words');
		expect(registerShortcut).not.toHaveBeenCalled();
		shutdown();
	});

	it('does not intercept input while disabled', () => {
		const { ui, shutdown } = setup_extension(false);
		expect(spawn).not.toHaveBeenCalled();
		expect(ui.onTerminalInput).not.toHaveBeenCalled();
		shutdown();
	});

	it('disabling Talk cancels recording and ignores a late transcript', async () => {
		vi.useFakeTimers();

		const { start_hold, command, editor, recorder, ui, shutdown } =
			setup_extension();

		start_hold();
		const socket = FakeSocket.instances[0];
		await command('off');
		editor.setText('keep this');
		socket.finish('late words');
		expect(editor.getText()).toBe('keep this');
		expect(recorder.kill).toHaveBeenCalledWith('SIGINT');
		expect(
			ui.onTerminalInput.mock.results[0].value,
		).toHaveBeenCalledOnce();
		shutdown();
	});

	it('shows status, including the language, for a bare /talk', async () => {
		const { command, ui, shutdown } = setup_extension();
		await command('');
		expect(ui.notify).toHaveBeenLastCalledWith(
			expect.stringMatching(
				/^Talk\nState: ready\n[^]*Language: en \(default\)/,
			),
			'info',
		);
		shutdown();
	});

	it('dictates in the saved language, which survives /talk off and on', async () => {
		vi.useFakeTimers();
		const { command, start_hold, shutdown } = setup_extension();
		await command('lang pt-BR');
		await command('off');
		await command('on');
		start_hold();
		const url = new URL(FakeSocket.instances[0].url);
		expect(url.searchParams.get('language')).toBe('pt-BR');
		expect(url.searchParams.get('model')).toBe('nova-3');
		shutdown();
	});

	it('leaves the language to Deepgram by default and after a reset', async () => {
		vi.useFakeTimers();
		const { command, start_hold, shutdown } = setup_extension();
		await command('lang es');
		await command('lang default');
		start_hold();
		expect(
			new URL(FakeSocket.instances[0].url).searchParams.has(
				'language',
			),
		).toBe(false);
		shutdown();
	});

	it('says when DEEPGRAM_LANGUAGE overrides the saved language', async () => {
		vi.useFakeTimers();
		const { command, start_hold, ui, shutdown } = setup_extension();
		vi.stubEnv('DEEPGRAM_LANGUAGE', 'fr');
		await command('lang es');
		expect(ui.notify).toHaveBeenLastCalledWith(
			'Saved es, but DEEPGRAM_LANGUAGE is set, so Talk still uses fr.',
			'warning',
		);
		expect(read_talk_secrets().language).toBe('es');
		start_hold();
		expect(
			new URL(FakeSocket.instances[0].url).searchParams.get(
				'language',
			),
		).toBe('fr');
		shutdown();
	});

	it('rejects something that is not a language code', async () => {
		const { command, ui, shutdown } = setup_extension();
		await command('lang es&model=x');
		expect(ui.notify).toHaveBeenLastCalledWith(
			expect.stringContaining('Use a language code'),
			'warning',
		);
		expect(read_talk_secrets().language).toBeUndefined();
		shutdown();
	});
});

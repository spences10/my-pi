import {
	CURSOR_MARKER,
	type Component,
} from '@earendil-works/pi-tui';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { make_tui } from '../../../tools/test-terminal.js';
import { build_deepgram_url } from './dictation.js';
import { FakeSocket, setup_dictation } from '../test/helpers.js';

vi.mock('node:child_process', async (import_original) => ({
	...(await import_original<typeof import('node:child_process')>()),
	spawn: vi.fn(),
}));

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

describe('Dictation', () => {
	it.each(['hello typed while waiting', 'revised', '', 'hello '])(
		'preserves the latest editor contents: %j',
		(currentText) => {
			const { dictation, editor } = setup_dictation();
			editor.setText('original');
			dictation.start();
			const socket = FakeSocket.instances[0];
			socket.open();
			dictation.stop();
			editor.setText(currentText);
			socket.finish('spoken words');
			expect(editor.getText()).toBe(
				currentText === ''
					? 'spoken words'
					: `${currentText.trimEnd()} spoken words`,
			);
		},
	);

	it('revises live words in place and commits each segment once', () => {
		const { dictation, editor } = setup_dictation();
		editor.setText('Draft:');
		dictation.start();
		const socket = FakeSocket.instances[0];
		socket.result('right');
		expect(editor.getText()).toBe('Draft: right');
		socket.result('write this');
		expect(editor.getText()).toBe('Draft: write this');
		socket.result('Write this.', true);
		socket.result('next');
		editor.setText(editor.getText() + ' (note)');
		dictation.stop();
		socket.finish('Next sentence.');
		expect(editor.getText()).toBe(
			'Draft: Write this. Next sentence. (note)',
		);
	});

	it.each(['my correction', ''])(
		'keeps manual edits to a live phrase: %j',
		(edit) => {
			const { dictation, editor } = setup_dictation();
			dictation.start();
			const socket = FakeSocket.instances[0];
			socket.result('partial');
			editor.setText(edit);
			socket.result('partial phrase');
			socket.result('Partial phrase.', true);
			expect(editor.getText()).toBe(edit);
			socket.finish('More.');
			expect(editor.getText()).toBe(
				[edit, 'More.'].filter(Boolean).join(' '),
			);
		},
	);

	it('clears only unconfirmed words when cancelled', () => {
		const { dictation, editor } = setup_dictation();
		dictation.start();
		const socket = FakeSocket.instances[0];
		socket.result('Confirmed.', true);
		socket.result('partial');
		dictation.cancel();
		expect(editor.getText()).toBe('Confirmed.');
	});

	it('shows the loudest chunk each frame and restores the cursor on stop', () => {
		vi.useFakeTimers();

		const { dictation, recorder, ctx, ui, editor } =
			setup_dictation();

		const { tui, request_render } = make_tui();
		tui.addChild(editor);
		editor.focused = true;
		editor.setText('hello');
		let widget: (Component & { dispose?(): void }) | undefined;
		ctx.ui.setWidget = (_key, content) => {
			widget?.dispose?.();

			if (content && !Array.isArray(content))
				widget = content(tui, ctx.ui.theme);
		};

		const normal = editor.render(40);
		expect(normal.join('')).toContain(CURSOR_MARKER);
		dictation.start();
		expect(ui.setStatus).toHaveBeenLastCalledWith(
			'talk',
			'talk: listening',
		);
		expect(editor.render(40).join('')).toContain(
			'hello' + ctx.ui.theme.fg('dim', '▁'),
		);
		recorder.stdout.emit('data', Buffer.alloc(2));
		vi.advanceTimersByTime(10);
		recorder.stdout.emit('data', Buffer.from([255, 127]));
		recorder.stdout.emit('data', Buffer.alloc(2));
		expect(request_render).not.toHaveBeenCalled();
		vi.advanceTimersByTime(20);
		expect(request_render).toHaveBeenCalledTimes(1);
		expect(editor.render(40).join('')).toContain(
			'hello' + ctx.ui.theme.fg('warning', '█'),
		);
		recorder.stdout.emit('data', Buffer.alloc(2));
		vi.advanceTimersByTime(30);
		expect(editor.render(40).join('')).toContain(
			'hello' + ctx.ui.theme.fg('dim', '▁'),
		);
		expect(editor.getText()).toBe('hello');
		dictation.stop();
		expect(vi.getTimerCount()).toBe(0);
		expect(editor.render(40)).toEqual(normal);
	});

	it('leaves text untouched when there is no transcript', () => {
		const { dictation, editor, ui } = setup_dictation();
		dictation.start();
		editor.setText('keep this');
		FakeSocket.instances[0].finish('');
		expect(editor.getText()).toBe('keep this');
		expect(ui.setEditorText).not.toHaveBeenCalled();
	});

	it('flushes buffered audio when stopped before the connection opens', () => {
		const { dictation, recorder, editor } = setup_dictation();
		dictation.start();
		const socket = FakeSocket.instances[0];
		recorder.stdout.emit('data', Buffer.from([1, 2]));
		dictation.stop();
		dictation.stop();
		expect(recorder.kill).toHaveBeenCalledOnce();
		expect(socket.close).not.toHaveBeenCalled();
		socket.open();
		expect(socket.send.mock.calls).toEqual([
			[new Uint8Array([1, 2])],
			[JSON.stringify({ type: 'CloseStream' })],
		]);
		socket.finish('short recording');
		expect(editor.getText()).toBe('short recording');
	});

	it('ignores late callbacks from a cancelled recording', () => {
		const { dictation, editor, ui } = setup_dictation();
		dictation.start();
		const oldSocket = FakeSocket.instances[0];
		dictation.cancel();
		dictation.start();
		oldSocket.open();
		oldSocket.onerror?.();
		oldSocket.finish('stale words');
		expect(dictation.active).toBe(true);
		expect(ui.notify).not.toHaveBeenCalled();
		expect(oldSocket.send).not.toHaveBeenCalled();
		FakeSocket.instances[1].finish('current words');
		expect(editor.getText()).toBe('current words');
	});

	it('builds the Deepgram URL with an optional language parameter', () => {
		expect(build_deepgram_url()).not.toContain('language=');
		expect(build_deepgram_url('multi')).toContain('language=multi');
		expect(build_deepgram_url('es')).toContain('language=es');
	});
});

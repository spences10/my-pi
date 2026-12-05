import { afterEach, expect, it, vi } from 'vite-plus/test';
import { make_api } from '../../../tools/test-sdk.js';
import tab_title from './tab-title.js';

function fixture(mode = 'tui', name?: string) {
	vi.useFakeTimers();
	const handlers = new Map<string, Function>();
	const set_title = vi.fn();
	tab_title(
		make_api({
			getSessionName: () => name,
			on: (event: string, handler: Function) => {
				handlers.set(event, handler);

				return () => handlers.delete(event);
			},
		}),
	);

	return {
		set_title,
		emit: (event: string, data = {}) =>
			handlers.get(event)?.(data, {
				mode,
				cwd: '/projects/my-pi',
				ui: { setTitle: set_title },
			}),
	};
}

afterEach(() => vi.useRealTimers());

it('keeps the name and project while switching between idle and working', () => {
	const f = fixture();
	f.emit('session_start');
	expect(f.set_title).toHaveBeenLastCalledWith('○ - my-pi');
	f.set_title('π - my-pi'); // Pi finishes binding the session.
	vi.advanceTimersByTime(1000);
	expect(f.set_title).toHaveBeenLastCalledWith('○ - my-pi');
	f.emit('agent_start');
	expect(f.set_title).toHaveBeenLastCalledWith('◔ - my-pi');
	f.emit('agent_end'); // A retry or queued message can still follow.
	vi.advanceTimersByTime(1000);
	f.emit('session_info_changed', { name: 'Docs' });
	expect(f.set_title).toHaveBeenLastCalledWith('◑ - Docs - my-pi');
	vi.advanceTimersByTime(1000);
	expect(f.set_title).toHaveBeenLastCalledWith('◕ - Docs - my-pi');
	vi.advanceTimersByTime(1000);
	expect(f.set_title).toHaveBeenLastCalledWith('◔ - Docs - my-pi');
	f.emit('agent_settled', { aborted: true });
	expect(f.set_title).toHaveBeenLastCalledWith('○ - Docs - my-pi');
	expect(vi.getTimerCount()).toBe(0);
});

it('picks up a resumed name and stops writing on shutdown', () => {
	const f = fixture('tui', 'Docs');
	f.emit('session_start');
	expect(f.set_title).toHaveBeenLastCalledWith('○ - Docs - my-pi');
	f.emit('agent_start');
	f.emit('session_shutdown');
	expect(vi.getTimerCount()).toBe(0);
});

it.each(['rpc', 'json', 'print'])(
	'leaves %s output alone',
	(mode) => {
		const f = fixture(mode);

		for (const event of [
			'session_start',
			'agent_start',
			'session_info_changed',
			'agent_settled',
			'session_shutdown',
		]) {
			f.emit(event);
		}

		expect(f.set_title).not.toHaveBeenCalled();
		expect(vi.getTimerCount()).toBe(0);
	},
);

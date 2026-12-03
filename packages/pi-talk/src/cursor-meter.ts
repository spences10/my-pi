import type { ExtensionContext } from '@earendil-works/pi-coding-agent';
import * as tui_api from '@earendil-works/pi-tui';
import {
	CURSOR_MARKER,
	visibleWidth,
	type Component,
} from '@earendil-works/pi-tui';

// Older Pi editors and Starfield's empty editor draw the reverse-video cell
// directly. Current Pi wraps it with renderFakeCursor before TUI composition.
const cursor_wrappers = [['\x1b[7m', '\x1b[27m']];

if (tui_api.renderFakeCursor) {
	cursor_wrappers.push(tui_api.renderFakeCursor('\0').split('\0'));
}

function paint_cursor(line: string, bar: string): string {
	const index = line.indexOf(CURSOR_MARKER);

	if (index < 0) return line;
	const cell = line.slice(index + CURSOR_MARKER.length);

	for (const [open, close] of cursor_wrappers) {
		if (!cell.startsWith(open)) continue;
		const end = cell.indexOf(close, open.length);

		if (end < 0) continue;
		const width = visibleWidth(cell.slice(open.length, end));

		if (width < 1) return line;

		// Omit the position marker for this frame so a hardware block won't
		// cover the meter. The editor's actual text and cursor never change.
		return (
			line.slice(0, index) +
			bar +
			' '.repeat(width - 1) +
			cell.slice(end + close.length)
		);
	}

	return line;
}

function focused_editor(
	children: readonly Component[],
): Component | undefined {
	for (let i = children.length - 1; i >= 0; i--) {
		const child = children[i];

		if (
			'focused' in child &&
			child.focused &&
			'getText' in child &&
			'setText' in child
		)
			return child;

		if ('children' in child && Array.isArray(child.children)) {
			const found = focused_editor(child.children);

			if (found) return found;
		}
	}

	return undefined;
}

export function start_cursor_meter(ui: ExtensionContext['ui']) {
	let bar = ui.theme.fg('dim', '▁');
	let refresh: (() => void) | undefined;
	// A zero-row widget gives access to the mounted TUI. Decorate the
	// existing editor rather than replacing it and losing history or focus.
	ui.setWidget('talk-cursor', (tui) => {
		const editor = focused_editor(tui.children);
		const empty = { render: () => [], invalidate() {} };

		if (!editor) return empty;

		const descriptor = Object.getOwnPropertyDescriptor(
			editor,
			'render',
		);

		const original = editor.render.bind(editor);

		const render = (width: number) =>
			original(width).map((line) => paint_cursor(line, bar));

		editor.render = render;
		refresh = () => tui.requestRender();

		return {
			...empty,
			dispose() {
				if (editor.render === render) {
					if (descriptor)
						Object.defineProperty(editor, 'render', descriptor);
					else Reflect.deleteProperty(editor, 'render');
				}

				refresh = undefined;
				tui.requestRender();
			},
		};
	});

	let peak: number | undefined;
	let displayed = 0;

	// Keep the loudest chunk in each frame so short syllables aren't lost.
	const timer = setInterval(() => {
		const level = peak;
		peak = undefined;

		if (level === undefined || level === displayed) return;

		displayed = level;
		let color: 'dim' | 'accent' | 'warning' = 'dim';

		if (level >= 6) color = 'warning';
		else if (level >= 2) color = 'accent';
		bar = ui.theme.fg(color, '▁▂▃▄▅▆▇█'.charAt(level));
		refresh?.();
	}, 30);

	return {
		update(level: number) {
			peak = Math.max(peak ?? 0, level);
		},
		stop() {
			clearInterval(timer);
			ui.setWidget('talk-cursor', undefined);
		},
	};
}

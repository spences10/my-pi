import type { ExtensionContext } from '@earendil-works/pi-coding-agent';

/** Only the current, unconfirmed Deepgram segment may be revised. */
export class LiveTranscript {
	private preview?: { before: string; words: string; after: string };
	private edited = false;

	constructor(private readonly ui: ExtensionContext['ui']) {}

	update(text: string, final: boolean): void {
		const current = this.ui.getEditorText();
		let before = current;
		let after = '';

		if (this.preview) {
			const p = this.preview;

			if (current.startsWith(p.before + p.words)) {
				before = p.before;
				after = current.slice(before.length + p.words.length);
			} else if (current.endsWith(p.words + p.after)) {
				before = current.slice(0, -(p.words.length + p.after.length));
				after = p.after;
			} else {
				// The user changed or deleted the preview. Their edit wins.
				this.edited = true;
			}
		}

		this.preview = undefined;

		if (!this.edited) {
			const space = text && before && !/\s$/u.test(before) ? ' ' : '';
			const words = space + text;
			const next = before + words + after;

			if (next !== current) this.ui.setEditorText(next);

			if (!final && words) this.preview = { before, words, after };
		}

		if (final) this.edited = false;
	}

	clear(): void {
		if (this.preview) this.update('', true);
	}
}

import type { ExtensionContext } from '@earendil-works/pi-coding-agent';
import { spawn } from 'node:child_process';
import * as v from 'valibot';
import { start_cursor_meter } from './cursor-meter.js';
import { LiveTranscript } from './live-transcript.js';

const deepgram_message_schema = v.pipe(
	v.string(),
	v.parseJson(),
	v.object({
		type: v.fallback(v.optional(v.string()), undefined),
		is_final: v.fallback(v.optional(v.boolean()), undefined),
		channel: v.fallback(
			v.optional(
				v.object({
					alternatives: v.fallback(
						v.optional(
							v.array(
								v.object({
									transcript: v.fallback(
										v.optional(v.string()),
										undefined,
									),
								}),
							),
						),
						undefined,
					),
				}),
			),
			undefined,
		),
	}),
);

const DEEPGRAM_URL =
	'wss://api.deepgram.com/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000&channels=1&smart_format=true&interim_results=true';

// Map mono s16 PCM to eight bar heights over a useful speech range.
function mic_level(chunk: Buffer): number {
	const samples = Math.floor(chunk.length / 2);
	let energy = 0;

	for (let i = 0; i < samples; i++) {
		energy += (chunk.readInt16LE(i * 2) / 32768) ** 2;
	}

	const db = 10 * Math.log10(energy / (samples || 1));

	return Math.max(0, Math.min(7, Math.round((db + 54) / 7)));
}

export class Dictation {
	private socket: WebSocket | undefined;
	private recorder: ReturnType<typeof spawn> | undefined;
	private transcript?: LiveTranscript;
	private meter?: ReturnType<typeof start_cursor_meter>;
	private pendingAudio: Uint8Array<ArrayBuffer>[] = [];
	private finishing = false;

	constructor(
		private readonly ctx: ExtensionContext,
		private readonly get_api_key: () => string | undefined,
	) {}

	get active(): boolean {
		return this.socket !== undefined;
	}

	start(): void {
		if (this.active) return;
		const apiKey = this.get_api_key();

		if (!apiKey) {
			this.ctx.ui.notify(
				'DEEPGRAM_API_KEY or DEEPGRAM is not set.',
				'error',
			);

			return;
		}

		this.transcript = new LiveTranscript(this.ctx.ui);
		this.pendingAudio = [];
		this.finishing = false;
		let next_meter_update = 0;
		let last_level = 0;

		const socket = new WebSocket(DEEPGRAM_URL, ['token', apiKey]);
		this.socket = socket;
		this.meter = start_cursor_meter(this.ctx.ui);
		this.ctx.ui.setStatus('talk', 'talk: listening');

		const recorder = spawn(
			'pw-record',
			[
				'--raw',
				'--rate',
				'16000',
				'--channels',
				'1',
				'--format',
				's16',
				'-',
			],
			{ stdio: ['ignore', 'pipe', 'pipe'] },
		);

		this.recorder = recorder;
		recorder.stderr?.resume();
		recorder.stdout?.on('data', (chunk: Buffer) => {
			if (this.socket !== socket || this.finishing) return;
			const now = performance.now();

			if (now >= next_meter_update) {
				next_meter_update = now + 80;
				const level = mic_level(chunk);

				if (level !== last_level) this.meter?.update(level);
				last_level = level;
			}

			const audio = new Uint8Array(chunk.byteLength);
			audio.set(chunk);

			if (socket.readyState === WebSocket.OPEN) socket.send(audio);
			else this.pendingAudio.push(audio);
		});
		recorder.once('error', (error) => {
			if (this.socket === socket) this.fail(error.message);
		});

		socket.onopen = () => {
			if (this.socket !== socket) return;

			for (const audio of this.pendingAudio) socket.send(audio);
			this.pendingAudio = [];

			if (this.finishing) {
				socket.send(JSON.stringify({ type: 'CloseStream' }));
			}
		};

		socket.onmessage = (event) => {
			if (this.socket !== socket) return;

			// Binary frames and non-transcript messages fail the decode and are ignored.
			const parsed = v.safeParse(deepgram_message_schema, event.data);

			if (!parsed.success) return;
			const message = parsed.output;

			if (message.type === 'Error') {
				this.fail('Deepgram rejected the audio stream.');

				return;
			}

			const text =
				message.channel?.alternatives?.[0]?.transcript?.trim();

			if (message.is_final !== undefined && text !== undefined) {
				this.transcript?.update(text, message.is_final);
			}
		};

		socket.onerror = () => {
			if (this.socket === socket)
				this.fail('Deepgram connection failed.');
		};

		socket.onclose = () => {
			if (this.socket !== socket) return;
			this.cleanup();
			this.ctx.ui.setStatus('talk', 'talk: ready');
		};
	}

	stop(): void {
		if (!this.socket || this.finishing) return;
		this.finishing = true;
		this.clear_meter();
		this.ctx.ui.setStatus('talk', 'talk: transcribing');
		this.recorder?.kill('SIGINT');
		this.recorder = undefined;

		if (this.socket.readyState === WebSocket.OPEN) {
			this.socket.send(JSON.stringify({ type: 'CloseStream' }));
		}
	}

	cancel(): void {
		this.cleanup();
	}

	private fail(message: string): void {
		this.cleanup();
		this.ctx.ui.setStatus('talk', 'talk: error');
		this.ctx.ui.notify(message, 'error');
	}

	private clear_meter(): void {
		this.meter?.stop();
		this.meter = undefined;
	}

	private cleanup(): void {
		this.clear_meter();
		this.transcript?.clear();
		this.transcript = undefined;
		const socket = this.socket;
		this.socket = undefined;
		socket?.close();
		this.recorder?.kill('SIGINT');
		this.recorder = undefined;
		this.finishing = false;
		this.pendingAudio = [];
	}
}

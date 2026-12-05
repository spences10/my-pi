import type {
	ExtensionAPI,
	ExtensionContext,
} from '@earendil-works/pi-coding-agent';
import { basename } from 'node:path';

const frames = '◔◑◕';

export default function tab_title(pi: ExtensionAPI): void {
	let timer: ReturnType<typeof setInterval> | undefined;
	let frame = -1;
	let name: string | undefined;

	function render(ctx: ExtensionContext): void {
		const project = basename(ctx.cwd);
		const prefix = frame < 0 ? '○' : frames[frame];
		ctx.ui.setTitle(
			name
				? `${prefix} - ${name} - ${project}`
				: `${prefix} - ${project}`,
		);
	}

	function stop(): void {
		clearInterval(timer);
		timer = undefined;
		frame = -1;
	}

	pi.on('session_start', (_event, ctx) => {
		if (ctx.mode !== 'tui') return;
		stop();
		name = pi.getSessionName();
		render(ctx);
		// Pi writes its default title after async extension startup.
		// Reassert idle until the first run takes ownership of the title.
		timer = setInterval(() => render(ctx), 1000);
	});

	pi.on('session_info_changed', (event, ctx) => {
		if (ctx.mode !== 'tui') return;
		name = event.name;
		render(ctx);
	});

	pi.on('agent_start', (_event, ctx) => {
		if (ctx.mode !== 'tui' || frame >= 0) return;
		stop();
		frame = 0;
		render(ctx);
		timer = setInterval(() => {
			frame = (frame + 1) % frames.length;
			render(ctx);
		}, 1000);
	});

	pi.on('agent_settled', (_event, ctx) => {
		if (ctx.mode !== 'tui') return;
		stop();
		render(ctx);
	});

	pi.on('session_shutdown', stop);
}

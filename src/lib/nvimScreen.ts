// A tiny fake Neovim window drawn on a 2D canvas. It is used as the monitor texture in the
// 3D diorama: the code gets "typed" character by character, then holds, clears and repeats.

export interface ScreenColors {
	bg: string;
	panel: string;
	fg: string;
	muted: string;
	accent: string;
	str: string;
	fn: string;
	onAccent: string;
}

export interface NvimScreen {
	canvas: HTMLCanvasElement;
	/** True while characters are actively being typed (used to sync the hands and keys). */
	readonly typing: boolean;
	setColors: (colors: ScreenColors) => void;
	/** Advance the animation. Returns true when the canvas was redrawn. */
	update: (dt: number, animate: boolean) => boolean;
}

type Tok = 'kw' | 'id' | 'str' | 'fn' | 'pn';

const CODE: [string, Tok][][] = [
	[
		['const', 'kw'],
		[' dev ', 'id'],
		['=', 'pn'],
		[' {', 'pn']
	],
	[
		['  name', 'id'],
		[': ', 'pn'],
		["'Priyo'", 'str'],
		[',', 'pn']
	],
	[
		['  role', 'id'],
		[': ', 'pn'],
		["'Fullstack'", 'str'],
		[',', 'pn']
	],
	[
		['  stack', 'id'],
		[': [', 'pn'],
		["'Svelte'", 'str'],
		[', ', 'pn'],
		["'Bun'", 'str'],
		['],', 'pn']
	],
	[
		['  coffee', 'id'],
		[': ', 'pn'],
		['true', 'kw'],
		[',', 'pn']
	],
	[['};', 'pn']],
	[],
	[
		['dev', 'id'],
		['.', 'pn'],
		['ship', 'fn'],
		['(', 'pn'],
		["'portfolio'", 'str'],
		[');', 'pn']
	]
];

const lineLength = (line: [string, Tok][]) => line.reduce((n, [t]) => n + t.length, 0);
const TOTAL = CODE.reduce((n, l) => n + lineLength(l) + 1, 0);

const W = 960;
const H = 480;
const MONO =
	'ui-monospace, "JetBrains Mono", "Fira Code", Menlo, Consolas, "DejaVu Sans Mono", monospace';

const TREE: [string, 'accent' | 'fg' | 'muted'][] = [
	['▾ src/', 'accent'],
	['  ▾ lib/', 'fg'],
	['    main.ts', 'accent'],
	['    utils.ts', 'muted'],
	['  ▸ routes/', 'fg'],
	['▸ static/', 'fg'],
	['  package.json', 'muted'],
	['  README.md', 'muted']
];

export function createNvimScreen(): NvimScreen {
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d');

	let colors: ScreenColors | null = null;
	let typed = 0;
	let phase: 'idle' | 'typing' | 'hold' = 'idle';
	let timer = 0.8;
	let stall = 0;
	let blinkT = 0;
	let typing = false;
	let dirty = true;
	let lastTyped = -1;
	let lastCursor = true;

	function draw(cursorOn: boolean) {
		if (!ctx || !colors) return;
		const c = colors;
		ctx.fillStyle = c.bg;
		ctx.fillRect(0, 0, W, H);
		ctx.textBaseline = 'middle';

		// tabline
		ctx.fillStyle = c.panel;
		ctx.fillRect(0, 0, W, 34);
		ctx.fillStyle = c.bg;
		ctx.fillRect(0, 0, 170, 34);
		ctx.fillStyle = c.accent;
		ctx.fillRect(0, 32, 170, 2);
		ctx.font = `20px ${MONO}`;
		ctx.fillStyle = c.fg;
		ctx.fillText(' main.ts', 8, 18);
		ctx.fillStyle = c.muted;
		ctx.fillText(' utils.ts', 182, 18);

		// file tree
		ctx.fillStyle = c.panel;
		ctx.fillRect(0, 34, 200, H - 68);
		ctx.font = `19px ${MONO}`;
		TREE.forEach(([text, tone], i) => {
			ctx.fillStyle = c[tone];
			ctx.fillText(text, 10, 62 + i * 32);
		});

		// editor
		ctx.font = `30px ${MONO}`;
		const cw = ctx.measureText('M').width;
		const lineH = 46;
		const top = 34 + 30;
		const codeX = 276;
		let remaining = Math.floor(typed);
		let curLine = 0;
		let curCol = 0;
		let done = false;
		CODE.forEach((line, i) => {
			const y = top + i * lineH;
			ctx.font = `22px ${MONO}`;
			ctx.fillStyle = c.muted;
			ctx.textAlign = 'right';
			ctx.fillText(String(i + 1), 252, y);
			ctx.textAlign = 'left';
			ctx.font = `30px ${MONO}`;
			if (done) return;
			let x = codeX;
			let col = 0;
			for (const [text, tok] of line) {
				if (remaining <= 0) break;
				const shown = text.slice(0, remaining);
				ctx.fillStyle =
					tok === 'kw'
						? c.accent
						: tok === 'str'
							? c.str
							: tok === 'fn'
								? c.fn
								: tok === 'pn'
									? c.muted
									: c.fg;
				ctx.fillText(shown, x, y);
				x += shown.length * cw;
				col += shown.length;
				remaining -= shown.length;
			}
			curLine = i;
			curCol = col;
			if (remaining <= 0) {
				done = true;
			} else {
				remaining -= 1; // the newline
			}
		});
		if (cursorOn) {
			ctx.fillStyle = c.accent;
			ctx.globalAlpha = 0.85;
			ctx.fillRect(codeX + curCol * cw, top + curLine * lineH - 19, cw, 38);
			ctx.globalAlpha = 1;
		}

		// statusline
		const insert = phase === 'typing';
		ctx.fillStyle = c.panel;
		ctx.fillRect(0, H - 34, W, 34);
		ctx.fillStyle = c.accent;
		ctx.fillRect(0, H - 34, 128, 34);
		ctx.font = `bold 20px ${MONO}`;
		ctx.fillStyle = c.onAccent;
		ctx.fillText(insert ? ' INSERT' : ' NORMAL', 8, H - 16);
		ctx.font = `20px ${MONO}`;
		ctx.fillStyle = c.fg;
		ctx.fillText('  main', 140, H - 16);
		ctx.fillText('main.ts', 260, H - 16);
		ctx.fillStyle = c.muted;
		ctx.textAlign = 'right';
		ctx.fillText(`Ln ${curLine + 1}, Col ${curCol + 1}   utf-8   ts`, W - 14, H - 16);
		ctx.textAlign = 'left';
	}

	return {
		canvas,
		get typing() {
			return typing;
		},
		setColors(next) {
			colors = next;
			dirty = true;
		},
		update(dt, animate) {
			if (!animate) {
				if (typed !== TOTAL || phase !== 'hold') {
					typed = TOTAL;
					phase = 'hold';
					typing = false;
					dirty = true;
				}
			} else {
				blinkT += dt;
				if (phase === 'idle') {
					typing = false;
					timer -= dt;
					if (timer <= 0) {
						phase = 'typing';
						typed = 0;
					}
				} else if (phase === 'typing') {
					if (stall > 0) {
						stall -= dt;
						typing = false;
					} else {
						typing = true;
						typed += dt * 11;
						if (Math.random() < dt * 1.4) stall = 0.15 + Math.random() * 0.35;
					}
					if (typed >= TOTAL) {
						typed = TOTAL;
						phase = 'hold';
						timer = 3.2;
						typing = false;
					}
				} else {
					typing = false;
					timer -= dt;
					if (timer <= 0) {
						typed = 0;
						phase = 'idle';
						timer = 0.9;
					}
				}
			}
			const cursorOn = !animate || phase === 'typing' ? true : Math.floor(blinkT * 2) % 2 === 0;
			const t = Math.floor(typed);
			if (!dirty && t === lastTyped && cursorOn === lastCursor) return false;
			dirty = false;
			lastTyped = t;
			lastCursor = cursorOn;
			draw(cursorOn);
			return true;
		}
	};
}

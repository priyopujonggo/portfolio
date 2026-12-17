<script lang="ts">
	import { onMount } from 'svelte';

	// Menggambar teks ASCII bergaya "ANSI Shadow" (font figlet, seperti header LazyVim) sebagai
	// SVG, supaya tampil mulus dan sama di semua font dan browser.
	// Setiap sel digambar terpisah agar bisa dianimasikan: muncul bergiliran saat dimuat,
	// naik mengikuti kursor, dan disapu kilau berkala. Klik untuk memutar ulang animasi masuk.
	let { lines, class: className = '' }: { lines: string[]; class?: string } = $props();

	const W = 6;
	const H = 12;

	// Setiap bentuk berupa daftar persegi panjang [x1, y1, x2, y2] di dalam satu sel (W x H).
	const shapes: Record<string, number[][]> = {
		'█': [[0, 0, 6, 12]],
		'═': [[0, 4, 6, 8]],
		'║': [[1.5, 0, 4.5, 12]],
		'╗': [
			[0, 4, 4.5, 8],
			[1.5, 4, 4.5, 12]
		],
		'╔': [
			[1.5, 4, 6, 8],
			[1.5, 4, 4.5, 12]
		],
		'╚': [
			[1.5, 0, 4.5, 8],
			[1.5, 4, 6, 8]
		],
		'╝': [
			[1.5, 0, 4.5, 8],
			[0, 4, 4.5, 8]
		]
	};

	function rect([x1, y1, x2, y2]: number[]) {
		return `M${x1} ${y1}H${x2}V${y2}H${x1}z`;
	}

	const cells = $derived(
		lines.flatMap((line, row) =>
			[...line].flatMap((ch, col) => {
				const parts = shapes[ch];
				if (!parts) return [];
				return [{ col, row, solid: ch === '█', d: parts.map(rect).join('') }];
			})
		)
	);

	const width = $derived(Math.max(...lines.map((l) => [...l].length)) * W);
	const height = $derived(lines.length * H);

	let hot = $state<number | null>(null); // kolom di bawah kursor
	let sweep = $state<number | null>(null); // kolom kilau yang sedang lewat
	let replay = $state(0);
	let reduced = false;

	// Seberapa kuat sel di kolom ini terpengaruh (0..1) oleh titik fokus.
	function reach(col: number, center: number | null, radius: number) {
		return center === null ? 0 : Math.max(0, 1 - Math.abs(col - center) / radius);
	}

	// Stroke tipis berwarna sama menutup celah antisipasi antar sel yang bersebelahan.
	// Bayangan memakai warna buram (campuran dengan latar), bukan transparansi, supaya tumpang
	// tindih antar sel tidak terlihat sebagai garis gelap.
	function tint(glow: number, solid: boolean) {
		const c = `color-mix(in oklab, currentColor ${100 - glow * 70}%, var(--fg) ${glow * 70}%)`;
		return solid ? c : `color-mix(in oklab, ${c} 38%, var(--surface))`;
	}

	function onpointermove(e: PointerEvent) {
		if (reduced) return;
		const box = (e.currentTarget as SVGElement).getBoundingClientRect();
		hot = ((e.clientX - box.left) / box.width) * (width / W) - 0.5;
	}

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) return;

		let raf = 0;
		let timer: ReturnType<typeof setTimeout>;
		const cols = width / W;

		function run() {
			const start = performance.now();
			const span = 1400;
			const tick = (now: number) => {
				const t = (now - start) / span;
				sweep = -4 + t * (cols + 8);
				if (t < 1) raf = requestAnimationFrame(tick);
				else {
					sweep = null;
					timer = setTimeout(run, 6000);
				}
			};
			raf = requestAnimationFrame(tick);
		}

		// Kilau pertama muncul setelah animasi masuk selesai.
		timer = setTimeout(run, 2400);
		return () => {
			cancelAnimationFrame(raf);
			clearTimeout(timer);
		};
	});
</script>

{#key replay}
	<svg
		viewBox="0 0 {width} {height}"
		aria-hidden="true"
		class="cursor-pointer {className}"
		{onpointermove}
		onpointerleave={() => (hot = null)}
		onclick={() => replay++}
	>
		{#each cells as cell (cell.row * 1000 + cell.col)}
			{@const lift = reach(cell.col, hot, 4)}
			{@const glow = Math.max(lift, reach(cell.col, sweep, 3))}
			<g transform="translate({cell.col * W} {cell.row * H})">
				<path
					class="cell"
					d={cell.d}
					fill="currentColor"
					stroke-width="0.5"
					style:--d="{cell.col * 35 + cell.row * 25}ms"
					style:transform="translateY({-lift * 1.6}px)"
					style:fill={tint(glow, cell.solid)}
					style:stroke={tint(glow, cell.solid)}
				/>
			</g>
		{/each}
	</svg>
{/key}

<style>
	.cell {
		transform-box: fill-box;
		transition:
			transform 0.18s ease-out,
			fill 0.12s linear;
		animation: cell-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
		animation-delay: var(--d);
	}

	@keyframes cell-in {
		from {
			opacity: 0;
			transform: translateY(45%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cell {
			animation: none;
			transition: none;
		}
	}
</style>

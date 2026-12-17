<script lang="ts">
	import { onMount } from 'svelte';

	// Logo piksel yang digambar piksel demi piksel (bingkai searah jarum jam, lalu huruf P),
	// lalu terus dilewati gelombang cahaya. Kursor membesarkan piksel di dekatnya,
	// klik memutar ulang animasi masuk. Pola harus sama dengan Logo.svelte.
	let { class: className = '' }: { class?: string } = $props();

	const pattern = [
		'###########',
		'#.........#',
		'#.#####...#',
		'#.#...##..#',
		'#.#....#..#',
		'#.#...##..#',
		'#.#####...#',
		'#.#.......#',
		'#.#.......#',
		'#.........#',
		'###########'
	];
	const N = pattern.length;
	const last = N - 1;

	const isFrame = (x: number, y: number) => x === 0 || y === 0 || x === last || y === last;

	// Urutan sepanjang keliling bingkai, dimulai dari pojok kiri atas searah jarum jam.
	function perimeterIndex(x: number, y: number) {
		if (y === 0) return x;
		if (x === last) return last + y;
		if (y === last) return 2 * last + (last - x);
		return 3 * last + (last - y);
	}

	const perimeter = 4 * last;

	const pixels = pattern.flatMap((row, y) =>
		[...row].flatMap((c, x) => {
			if (c !== '#') return [];
			// Bingkai tampil lebih dulu; huruf P menyusul dari atas ke bawah.
			const order = isFrame(x, y) ? perimeterIndex(x, y) : perimeter + y * 2 + x;
			return [{ x, y, order }];
		})
	);
	const total = perimeter + 2 * N + N;

	let hot = $state<{ x: number; y: number } | null>(null);
	let replay = $state(0);
	let reduced = $state(false);

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	function onpointermove(e: PointerEvent) {
		if (reduced) return;
		const box = (e.currentTarget as SVGElement).getBoundingClientRect();
		hot = {
			x: ((e.clientX - box.left) / box.width) * N - 0.5,
			y: ((e.clientY - box.top) / box.height) * N - 0.5
		};
	}

	// Stroke tipis berwarna sama menutup celah halus antar piksel.
	function tint(r: number) {
		return `color-mix(in oklab, currentColor ${100 - r * 60}%, var(--fg) ${r * 60}%)`;
	}

	function reach(x: number, y: number) {
		if (!hot) return 0;
		return Math.max(0, 1 - Math.hypot(x - hot.x, y - hot.y) / 3);
	}
</script>

{#key replay}
	<svg
		viewBox="0 0 {N} {N}"
		shape-rendering="crispEdges"
		aria-hidden="true"
		class="cursor-pointer {className}"
		{onpointermove}
		onpointerleave={() => (hot = null)}
		onclick={() => replay++}
	>
		{#each pixels as p (p.y * N + p.x)}
			{@const r = reach(p.x, p.y)}
			<rect
				class="px"
				x={p.x}
				y={p.y}
				width="1"
				height="1"
				style:--in="{p.order * 22}ms"
				style:--wave="{(p.order / total) * 3.6}s"
				style:transform="scale({1 + r * 0.35})"
				style:fill={tint(r)}
				style:stroke={tint(r)}
				stroke-width="0.04"
			/>
		{/each}
	</svg>
{/key}

<style>
	.px {
		fill: currentColor;
		transform-box: fill-box;
		transform-origin: center;
		transition:
			transform 0.15s ease-out,
			fill 0.12s linear;
		/* Animasi masuk satu kali, lalu gelombang cahaya berulang. */
		animation:
			px-in 0.35s ease-out backwards var(--in),
			px-wave 3.6s ease-in-out infinite calc(var(--in) + 1.6s + var(--wave));
	}

	@keyframes px-in {
		from {
			opacity: 0;
			transform: scale(0);
		}
	}

	@keyframes px-wave {
		0%,
		16%,
		100% {
			opacity: 1;
		}
		8% {
			opacity: 0.35;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.px {
			animation: none;
			transition: none;
		}
	}
</style>

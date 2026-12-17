<script module lang="ts">
	// Logo piksel: '#' = terisi, '.' = kosong. Ubah pola ini untuk mengganti logo.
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

	const d = pattern
		.flatMap((row, y) =>
			[...row].flatMap((cell, x) => (cell === '#' ? [`M${x} ${y}h1v1h-1z`] : []))
		)
		.join('');
</script>

<script lang="ts">
	let { class: className = '', style }: { class?: string; style?: string } = $props();
</script>

<svg
	viewBox="0 0 11 11"
	fill="currentColor"
	shape-rendering="crispEdges"
	aria-hidden="true"
	class={className}
	{style}
>
	<path {d} />
</svg>

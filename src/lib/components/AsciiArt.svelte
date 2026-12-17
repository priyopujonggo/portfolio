<script lang="ts">
	// Menggambar teks ASCII bergaya "ANSI Shadow" (font figlet, seperti header LazyVim) sebagai
	// SVG, supaya tampil mulus dan sama di semua font dan browser.
	// Karakter yang didukung: █ ═ ║ ╗ ╔ ╚ ╝ dan spasi.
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

	function rect(ox: number, oy: number, [x1, y1, x2, y2]: number[]) {
		return `M${ox + x1} ${oy + y1}H${ox + x2}V${oy + y2}H${ox + x1}z`;
	}

	const paths = $derived.by(() => {
		let solid = '';
		let outline = '';
		lines.forEach((line, row) => {
			[...line].forEach((ch, col) => {
				const parts = shapes[ch];
				if (!parts) return;
				const d = parts.map((s) => rect(col * W, row * H, s)).join('');
				if (ch === '█') solid += d;
				else outline += d;
			});
		});
		return { solid, outline };
	});

	const width = $derived(Math.max(...lines.map((l) => [...l].length)) * W);
	const height = $derived(lines.length * H);
</script>

<svg viewBox="0 0 {width} {height}" fill="currentColor" aria-hidden="true" class={className}>
	<path d={paths.solid} />
	<path d={paths.outline} fill-opacity="0.35" />
</svg>

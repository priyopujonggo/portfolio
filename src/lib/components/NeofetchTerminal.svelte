<script lang="ts">
	import { onMount } from 'svelte';
	import AsciiArt from '#lib/components/AsciiArt.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { profile } from '#lib/data/profile.js';
	import { projects } from '#lib/data/projects.js';
	import { allSkills } from '#lib/data/stack.js';
	import { theme, themes } from '#lib/theme.svelte.js';

	// Terminal bergaya neofetch: logo piksel di kiri, info sistem (diisi dari data situs) di kanan.
	// Dijalankan sekali saat dimuat; klik panel untuk menjalankan ulang.
	const command = 'neofetch';

	const themeName = $derived(themes.find((t) => t.id === theme.current)?.name ?? '');

	const info = $derived([
		{ label: 'OS', value: 'SvelteKit on Bun' },
		{ label: 'Host', value: profile.name },
		{ label: 'Role', value: profile.role },
		{ label: 'Uptime', value: profile.years },
		{ label: 'Location', value: profile.location },
		{ label: 'Projects', value: String(projects.length) },
		{ label: 'Packages', value: `${allSkills.length} (stack)` },
		{ label: 'Shell', value: 'TypeScript' },
		{ label: 'Theme', value: themeName }
	]);

	// ANSI Shadow (figlet) banner, stacked in two words.
	const banner = [
		'██████╗ ██████╗ ██╗██╗   ██╗ ██████╗',
		'██╔══██╗██╔══██╗██║╚██╗ ██╔╝██╔═══██╗',
		'██████╔╝██████╔╝██║ ╚████╔╝ ██║   ██║',
		'██╔═══╝ ██╔══██╗██║  ╚██╔╝  ██║   ██║',
		'██║     ██║  ██║██║   ██║   ╚██████╔╝',
		'╚═╝     ╚═╝  ╚═╝╚═╝   ╚═╝    ╚═════╝',
		'',
		'██████╗ ██╗   ██╗     ██╗ ██████╗ ███╗   ██╗ ██████╗  ██████╗  ██████╗',
		'██╔══██╗██║   ██║     ██║██╔═══██╗████╗  ██║██╔════╝ ██╔════╝ ██╔═══██╗',
		'██████╔╝██║   ██║     ██║██║   ██║██╔██╗ ██║██║  ███╗██║  ███╗██║   ██║',
		'██╔═══╝ ██║   ██║██   ██║██║   ██║██║╚██╗██║██║   ██║██║   ██║██║   ██║',
		'██║     ╚██████╔╝╚█████╔╝╚██████╔╝██║ ╚████║╚██████╔╝╚██████╔╝╚██████╔╝',
		'╚═╝      ╚═════╝  ╚════╝  ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝  ╚═════╝  ╚═════╝'
	];

	const swatches = ['bg-accent', 'bg-fg', 'bg-muted', 'bg-border', 'bg-surface', 'bg-bg'];

	// Baris 0 = judul "user@host" + garis; sisanya info. Logo punya 11 baris.
	const rowCount = 11;

	let typed = $state('');
	let rows = $state(0); // berapa baris neofetch yang sudah tercetak
	let swatchesShown = $state(false);
	let lastLogin = $state('');
	let timers: ReturnType<typeof setTimeout>[] = [];

	function later(fn: () => void, ms: number) {
		timers.push(setTimeout(fn, ms));
	}

	function run() {
		timers.forEach(clearTimeout);
		timers = [];
		typed = '';
		rows = 0;
		swatchesShown = false;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			typed = command;
			rows = rowCount;
			swatchesShown = true;
			return;
		}

		let t = 500;
		for (let i = 1; i <= command.length; i++) {
			t += 60 + Math.random() * 50;
			later(() => (typed = command.slice(0, i)), t);
		}
		t += 350;
		for (let r = 1; r <= rowCount; r++) {
			t += 90;
			later(() => (rows = r), t);
		}
		later(() => (swatchesShown = true), t + 150);
	}

	onMount(() => {
		lastLogin =
			new Date().toLocaleString('en-US', {
				weekday: 'short',
				month: 'short',
				day: 'numeric',
				hour: '2-digit',
				minute: '2-digit',
				hour12: false
			}) + ' on tty1';
		run();
		return () => timers.forEach(clearTimeout);
	});

	const done = $derived(rows >= rowCount && swatchesShown);
</script>

<div
	class="min-h-72 cursor-pointer overflow-x-auto border border-border bg-bg/60 p-3 text-sm leading-snug"
	aria-hidden="true"
	onclick={run}
>
	<p class="text-muted">Last login: {lastLogin || '…'}</p>
	<p class="mt-1 text-fg">
		<span class="text-accent">visitor@portfolio</span>:<span class="text-muted">~</span>$ {typed}{#if rows === 0}<span
				class="cursor"
			></span>{/if}
	</p>

	{#if rows > 0}
		<AsciiArt lines={banner} class="mt-4 w-full text-accent" />
		<div class="mt-5 flex gap-6">
			<Logo
				class="hidden size-[13.25em] shrink-0 text-accent transition-[clip-path] duration-100 sm:block"
				style="clip-path: inset(0 0 {100 - (rows / rowCount) * 100}% 0)"
			/>
			<div class="min-w-0">
				{#if rows >= 1}
					<p class="line-in">
						<span class="font-bold text-accent">prio</span>@<span class="font-bold text-accent">
							portfolio
						</span>
					</p>
					<p class="line-in text-muted">{'-'.repeat(14)}</p>
				{/if}
				{#each info.slice(0, Math.max(0, rows - 2)) as row (row.label)}
					<p class="line-in whitespace-nowrap">
						<span class="font-bold text-accent">{row.label}</span><span class="text-muted">:</span>
						{row.value}
					</p>
				{/each}
				{#if swatchesShown}
					<div class="line-in mt-3 flex">
						{#each swatches as s (s)}
							<span class="h-4 w-6 border border-border/50 {s}"></span>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}

	{#if done}
		<p class="mt-3 text-fg">
			<span class="text-accent">visitor@portfolio</span>:<span class="text-muted">~</span>$
			<span class="cursor"></span>
		</p>
	{/if}
</div>

<style>
	.cursor {
		display: inline-block;
		width: 0.55em;
		height: 1.05em;
		vertical-align: text-bottom;
		background: var(--accent);
		animation: blink 1s steps(1) infinite;
	}

	.line-in {
		animation: line-in 0.2s ease-out;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	@keyframes line-in {
		from {
			opacity: 0;
			transform: translateX(-6px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cursor,
		.line-in {
			animation: none;
		}
	}
</style>

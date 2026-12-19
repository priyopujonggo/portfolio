<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import CalendarPopover from '#lib/components/CalendarPopover.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import WorldClockPopover from '#lib/components/WorldClockPopover.svelte';
	import { theme, themes } from '#lib/theme.svelte.js';
	import { ui } from '#lib/ui.svelte.js';
	import { workspaces } from '#lib/workspaces.js';

	const currentName = $derived(themes.find((t) => t.id === theme.current)?.name);

	// Jam diisi setelah mount supaya hasil render server dan klien tidak berbeda.
	let now = $state<Date>();
	let popover = $state<'calendar' | 'world' | null>(null);
	let clockArea = $state<HTMLElement>();

	onMount(() => {
		const update = () => {
			now = new Date();
		};
		update();
		const id = setInterval(update, 1000);
		return () => clearInterval(id);
	});

	const dateText = $derived(
		now?.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' })
	);
	const timeText = $derived(
		now?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
	);

	function toggle(which: 'calendar' | 'world') {
		popover = popover === which ? null : which;
	}

	// Klik di luar area jam menutup popover.
	function onpointerdown(event: PointerEvent) {
		if (popover && clockArea && !clockArea.contains(event.target as Node)) popover = null;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') popover = null;
	}
</script>

<svelte:window {onkeydown} {onpointerdown} />

<header
	class="relative z-40 grid h-8 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-border bg-bg/90 px-2 text-sm backdrop-blur"
>
	<div class="flex items-center gap-2 justify-self-start">
		<button
			type="button"
			onclick={() => {
				popover = null;
				ui.menu = !ui.menu;
			}}
			aria-label="Open menu"
			aria-haspopup="dialog"
			aria-expanded={ui.menu}
			class="text-accent hover:text-fg"
		>
			<Logo class="size-5.5" />
		</button>
		<nav class="flex gap-1">
			{#each workspaces as ws (ws.n)}
				{@const href = resolve(ws.route)}
				<a
					{href}
					class="px-2 {page.url.pathname === href
						? 'bg-accent text-bg'
						: 'text-muted hover:text-fg'}"
				>
					{ws.n}
				</a>
			{/each}
		</nav>
	</div>

	<div bind:this={clockArea} class="relative flex items-center justify-center gap-1">
		<button
			type="button"
			onclick={() => toggle('calendar')}
			class="flex items-center gap-1.5 tabular-nums hover:text-accent {popover === 'calendar'
				? 'text-accent'
				: 'text-fg'}"
			aria-label="Open calendar"
			aria-expanded={popover === 'calendar'}
		>
			<Icon name="calendar" decorative class="hidden size-3.5 sm:block" />
			<time datetime={now?.toISOString()}>
				<span class="hidden md:inline">{dateText}&nbsp;&nbsp;</span>{timeText}
			</time>
		</button>

		<button
			type="button"
			onclick={() => toggle('world')}
			class="flex size-6 items-center justify-center hover:text-accent {popover === 'world'
				? 'text-accent'
				: 'text-muted'}"
			aria-label="Open world clock"
			aria-expanded={popover === 'world'}
		>
			<Icon name="globe" decorative class="size-4" />
		</button>

		{#if popover === 'calendar'}
			<div class="absolute top-9 left-1/2 z-50 -translate-x-1/2">
				<CalendarPopover {now} />
			</div>
		{:else if popover === 'world'}
			<div class="absolute top-9 left-1/2 z-50 -translate-x-1/2">
				<WorldClockPopover {now} />
			</div>
		{/if}
	</div>

	<button
		onclick={() => (theme.open = true)}
		class="hidden items-center gap-2 justify-self-end text-muted hover:text-accent sm:flex"
		aria-label="Choose theme (current: {currentName})"
	>
		<span class="whitespace-nowrap">{currentName}</span>
		<kbd class="hidden border border-border px-1 text-xs sm:inline">t</kbd>
	</button>
</header>

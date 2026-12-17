<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';
	import { theme, themes } from '#lib/theme.svelte.js';
	import { workspaces } from '#lib/workspaces.js';
	import Icon from '#lib/components/Icon.svelte';

	const currentName = $derived(themes.find((t) => t.id === theme.current)?.name);

	// Jam diisi setelah mount supaya hasil render server dan klien tidak berbeda.
	let now = $state<Date>();
	let popover = $state<'calendar' | 'world' | null>(null);
	let viewDate = $state(new Date());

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

	function getCalendarDays(date: Date) {
		const year = date.getFullYear();
		const month = date.getMonth();
		const firstDay = new Date(year, month, 1);
		const startOffset = (firstDay.getDay() + 6) % 7;
		const start = new Date(year, month, 1 - startOffset);

		return Array.from({ length: 42 }, (_, i) => {
			const day = new Date(start);
			day.setDate(start.getDate() + i);
			return {
				date: day,
				currentMonth: day.getMonth() === month
			};
		});
	}

	function moveMonth(delta: number) {
		viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
	}

	function isToday(date: Date) {
		return (
			now !== undefined &&
			date.getFullYear() === now.getFullYear() &&
			date.getMonth() === now.getMonth() &&
			date.getDate() === now.getDate()
		);
	}

	function cityTime(timeZone: string) {
		if (!now) return '--:--';
		return now.toLocaleTimeString('en-GB', {
			timeZone,
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
	}

	function cityDate(timeZone: string) {
		if (!now) return '';
		return now.toLocaleDateString('en-GB', {
			timeZone,
			weekday: 'short',
			day: 'numeric',
			month: 'short'
		});
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') popover = null;
	}
</script>

<svelte:window {onkeydown} />

<header
	class="relative z-50 grid h-8 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-border bg-bg/90 px-2 text-sm backdrop-blur"
>
	<div class="flex items-center gap-2 justify-self-start">
		<a href={resolve('/')} aria-label="Home" class="text-accent">
			<Logo class="size-5.5" />
		</a>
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

	<div class="relative flex items-center justify-center gap-1">
		<button
			type="button"
			onclick={(event) => {
				event.stopPropagation();
				popover = popover === 'calendar' ? null : 'calendar';
				if (now) viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
			}}
			class="flex items-center gap-1.5 text-fg tabular-nums hover:text-accent"
			aria-label="Open calendar"
		>
			<Icon name="calendar" decorative class="hidden size-3.5 sm:block" />
			<time datetime={now?.toISOString()}>
				<span class="hidden md:inline">{dateText}&nbsp;&nbsp;</span>{timeText}
			</time>
		</button>

		<button
			type="button"
			onclick={(event) => {
				event.stopPropagation();
				popover = popover === 'world' ? null : 'world';
			}}
			class="flex size-6 items-center justify-center text-muted hover:text-accent"
			aria-label="Open world clock"
		>
			<Icon name="globe" decorative class="size-4" />
		</button>

		{#if popover === 'calendar'}
			<div
				role="dialog"
				tabindex="-1"
				aria-label="Calendar"
				class="absolute top-9 left-1/2 z-50 w-80 -translate-x-1/2 border-2 border-accent bg-bg shadow-2xl"
			>
				<div class="flex h-10 items-center justify-between border-b border-border px-3">
					<button
						type="button"
						onclick={() => moveMonth(-1)}
						class="size-7 text-muted hover:text-accent"
						aria-label="Previous month"
					>
						‹
					</button>
					<div class="text-base text-fg">
						{viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
					</div>
					<button
						type="button"
						onclick={() => moveMonth(1)}
						class="size-7 text-muted hover:text-accent"
						aria-label="Next month"
					>
						›
					</button>
				</div>

				<div class="grid grid-cols-7 px-2 pt-2 text-center text-[10px] text-muted">
					{#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as day}
						<span>{day}</span>
					{/each}
				</div>

				<div class="grid grid-cols-7 gap-y-1 p-2 text-center text-xs tabular-nums">
					{#each getCalendarDays(viewDate) as day}
						<span
							class="mx-auto flex size-8 items-center justify-center
							{day.currentMonth ? 'text-fg' : 'text-muted/40'}
							{isToday(day.date) ? 'bg-accent text-bg' : ''}"
						>
							{day.date.getDate()}
						</span>
					{/each}
				</div>
			</div>
		{:else if popover === 'world'}
			<div
				role="dialog"
				tabindex="-1"
				aria-label="World clock"
				class="absolute top-9 left-1/2 z-50 w-72 -translate-x-1/2 border-2 border-accent bg-bg shadow-2xl"
			>
				<div class="border-b border-border px-3 py-1 text-xs text-muted">world clock</div>
				<div class="divide-y divide-border">
					{#each [{ name: 'Jakarta', zone: 'Asia/Jakarta' }, { name: 'London', zone: 'Europe/London' }, { name: 'New York', zone: 'America/New_York' }, { name: 'Tokyo', zone: 'Asia/Tokyo' }] as city}
						<div class="flex items-center justify-between px-3 py-2">
							<div>
								<div class="text-sm text-fg">{city.name}</div>
								<div class="text-xs text-muted">{cityDate(city.zone)}</div>
							</div>
							<div class="text-lg text-accent tabular-nums">{cityTime(city.zone)}</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>

	<button
		onclick={() => (theme.open = true)}
		class="flex items-center gap-2 justify-self-end text-muted hover:text-accent"
	>
		{currentName}
		<kbd class="hidden border border-border px-1 text-xs sm:inline">t</kbd>
	</button>
</header>

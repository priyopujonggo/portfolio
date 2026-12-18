<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/components/Icon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { profile } from '#lib/data/profile.js';
	import { theme } from '#lib/theme.svelte.js';
	import { ui } from '#lib/ui.svelte.js';
	import { workspaces } from '#lib/workspaces.js';

	const itemClass =
		'group relative flex size-9 items-center justify-center text-fg/80 drop-shadow-[0_1px_3px_var(--bg)] transition-transform duration-150 ease-out hover:-translate-y-1.5 hover:scale-125 hover:text-accent focus-visible:-translate-y-1.5 focus-visible:scale-125 focus-visible:text-accent motion-reduce:transition-none motion-reduce:hover:transform-none sm:size-10';
	const tipClass =
		'pointer-events-none absolute bottom-full left-1/2 mb-3 hidden -translate-x-1/2 items-center gap-1.5 border border-border bg-bg px-2 py-1 text-xs whitespace-nowrap text-fg group-hover:flex group-focus-visible:flex';
</script>

{#snippet tip(label: string, hint?: string)}
	<span role="tooltip" class={tipClass}>
		{label}
		{#if hint}<kbd class="border border-border px-1 text-muted">{hint}</kbd>{/if}
	</span>
{/snippet}

<footer class="relative z-40 flex shrink-0 flex-col items-center gap-1 px-2 pt-1 pb-1.5">
	<nav aria-label="Dock" class="flex items-center gap-0.5 px-2 py-1">
		<button
			type="button"
			onclick={() => (ui.menu = !ui.menu)}
			aria-label="Open menu"
			aria-haspopup="dialog"
			class="{itemClass} text-accent"
		>
			<Logo class="size-5" />
			{@render tip('Menu', 'm')}
		</button>

		<span class="mx-1 h-6 w-px bg-border" aria-hidden="true"></span>

		{#each workspaces as ws (ws.n)}
			{@const href = resolve(ws.route)}
			{@const active = page.url.pathname === href}
			<a
				{href}
				aria-label={ws.label}
				aria-current={active ? 'page' : undefined}
				class="{itemClass} {active ? 'text-accent' : ''}"
			>
				<Icon name={ws.icon} decorative class="size-5" />
				{#if active}
					<span class="absolute -bottom-0.5 size-1 bg-accent" aria-hidden="true"></span>
				{/if}
				{@render tip(ws.label, String(ws.n))}
			</a>
		{/each}

		<span class="mx-1 h-6 w-px bg-border" aria-hidden="true"></span>

		<button
			type="button"
			onclick={() => (theme.open = true)}
			aria-label="Choose theme"
			class={itemClass}
		>
			<Icon name="palette" decorative class="size-5" />
			{@render tip('Theme', 't')}
		</button>

		<span class="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true"></span>

		{#each profile.links as link (link.label)}
			<a
				href={link.href}
				target="_blank"
				rel="external noopener noreferrer"
				aria-label={link.label}
				class="{itemClass} hidden sm:flex"
			>
				<Icon name={link.icon} decorative class="size-5" />
				{@render tip(link.label)}
			</a>
		{/each}
	</nav>
	<p class="text-[10px] tracking-wide text-muted drop-shadow-[0_1px_2px_var(--bg)]">
		<span class="text-accent">©</span> 2026 Priyo Pujonggo · All rights reserved.
	</p>
</footer>

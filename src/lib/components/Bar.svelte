<script lang="ts">
	import { page } from '$app/state';
	import { theme, themes } from '#lib/theme.svelte.js';

	const workspaces = [
		{ n: 1, href: '/' },
		{ n: 2, href: '/about' },
		{ n: 3, href: '/projects' },
		{ n: 4, href: '/contact' }
	];

	const currentName = $derived(themes.find((t) => t.id === theme.current)?.name);
</script>

<header class="flex h-8 shrink-0 items-center justify-between border-b border-border px-2 text-sm">
	<nav class="flex gap-1">
		{#each workspaces as ws (ws.n)}
			<a
				href={ws.href}
				class="px-2 {page.url.pathname === ws.href ? 'bg-accent text-bg' : 'text-muted hover:text-fg'}"
			>
				{ws.n}
			</a>
		{/each}
	</nav>

	<span class="text-muted">prio@portfolio</span>

	<button onclick={() => theme.next()} class="text-muted hover:text-accent">
		{currentName}
	</button>
</header>
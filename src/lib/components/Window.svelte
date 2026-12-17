<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		class: className = '',
		children
	}: { title: string; class?: string; children: Snippet } = $props();
</script>

<section
	class="win-in flex min-h-0 flex-col border-2 border-border bg-surface/80 backdrop-blur-sm transition-colors focus-within:border-accent hover:border-accent {className}"
>
	<header class="border-b border-border px-3 py-1 text-xs text-muted">{title}</header>
	<div class="min-h-0 flex-1 overflow-auto p-4">
		{@render children()}
	</div>
</section>

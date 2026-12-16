<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import Bar from '#lib/components/Bar.svelte';
	import { theme } from '#lib/theme.svelte.js';

	let { children } = $props();

	onMount(() => theme.init());
</script>

<div class="flex h-dvh flex-col bg-bg font-mono text-fg">
	<Bar />
	<main class="min-h-0 flex-1 overflow-auto p-2">
		{@render children()}
	</main>
</div>
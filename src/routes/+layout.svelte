<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import Bar from '#lib/components/Bar.svelte';
	import Shortcuts from '#lib/components/Shortcuts.svelte';
	import ThemePicker from '#lib/components/ThemePicker.svelte';
	import { theme } from '#lib/theme.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => theme.init());
</script>

<svelte:head>
	<link rel="icon" type="image/x-icon" href="/favicon.ico" />
</svelte:head>

<div class="wallpaper flex h-dvh flex-col font-mono text-fg">
	<Bar />
	<ThemePicker />
	<Shortcuts />
	<main class="min-h-0 flex-1 overflow-auto p-2">
		{@render children()}
	</main>
</div>

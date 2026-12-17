<script lang="ts">
	import './layout.css';
	import { onNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import Bar from '#lib/components/Bar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import Shortcuts from '#lib/components/Shortcuts.svelte';
	import ThemePicker from '#lib/components/ThemePicker.svelte';
	import { theme } from '#lib/theme.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => theme.init());

	// Transisi halus antarhalaman lewat View Transitions API (dilewati jika browser tidak mendukung).
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" type="image/x-icon" href="/favicon.ico" />
</svelte:head>

<div class="wallpaper flex h-dvh flex-col font-mono text-fg">
	<Bar />
	<Menu />
	<ThemePicker />
	<Shortcuts />
	<main class="min-h-0 flex-1 overflow-auto p-2">
		{@render children()}
	</main>
	<footer
		class="flex h-7 shrink-0 items-center justify-center border-t border-border/60 bg-bg/80 px-3 text-[10px] tracking-wide text-muted backdrop-blur"
	>
		<span class="border-r border-border/60 pr-2 text-accent">©</span>
		<span class="pl-2">2026 Priyo Pujonggo · All rights reserved.</span>
	</footer>
</div>

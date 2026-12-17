<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { theme } from '#lib/theme.svelte.js';
	import { ui } from '#lib/ui.svelte.js';
	import { workspaces } from '#lib/workspaces.js';

	function isTyping(target: EventTarget | null) {
		return (
			target instanceof HTMLElement &&
			(target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
		);
	}

	function onkeydown(e: KeyboardEvent) {
		// Jangan ganggu shortcut browser (Ctrl/Alt/Meta + tombol), input teks, atau menu tema.
		if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
		if (theme.open || ui.menu || isTyping(e.target)) return;

		if (e.key === 'm') {
			ui.menu = true;
		} else if (e.key === 't') {
			theme.open = true;
		} else if (e.key === 'T') {
			theme.next();
		} else {
			const ws = workspaces.find((w) => String(w.n) === e.key);
			if (ws) void goto(resolve(ws.route));
		}
	}
</script>

<svelte:window {onkeydown} />

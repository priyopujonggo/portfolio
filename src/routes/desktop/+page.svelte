<script lang="ts">
	import Cava from '#lib/components/Cava.svelte';
	import Prompt from '#lib/components/Prompt.svelte';
	import TypingTerminal from '#lib/components/TypingTerminal.svelte';
	import Window from '#lib/components/Window.svelte';
	import { profile } from '#lib/data/profile.js';
	import { projects } from '#lib/data/projects.js';

	const script = [
		{ cmd: 'uptime', out: [`up ${profile.years}, building things for the web`] },
		{ cmd: 'ls ~/projects', out: projects.map((p) => p.title) },
		{ cmd: 'echo "press m for the menu"', out: ['press m for the menu'] }
	];
</script>

<svelte:head>
	<title>Desktop — {profile.name}</title>
</svelte:head>

<!-- Workspace hampir kosong: hanya dua jendela kecil yang hidup, supaya desktop terasa dipakai. -->
<div class="flex h-full flex-wrap items-center justify-center gap-4">
	<Window title="~/desktop/terminal" class="w-full max-w-md">
		<Prompt path="~/desktop" cmd="bash" />
		<TypingTerminal {script} path="~/desktop" class="mt-4" />
	</Window>
	<Window title="cava" class="w-full max-w-xs">
		<Cava />
	</Window>
</div>

<script lang="ts">
	import Window from '#lib/components/Window.svelte';
</script>

<svelte:head>
	<title>Prio — Fullstack Developer</title>
</svelte:head>

<div class="grid h-full gap-2 md:grid-cols-2 md:grid-rows-2">
	<Window title="~/whoami" class="md:row-span-2">
		<p class="text-muted">$ whoami</p>
		<h1 class="mt-2 text-4xl font-bold text-accent">Prio</h1>
		<p class="mt-4">Fullstack developer. SvelteKit, FastAPI, Python.</p>
	</Window>

	<Window title="~/stack">
		<ul class="space-y-1">
			<li>SvelteKit</li>
			<li>FastAPI</li>
			<li>PostgreSQL</li>
		</ul>
	</Window>

	<Window title="~/links">
		<ul class="space-y-1">
			<li><a href="https://github.com" class="text-accent hover:underline">github</a></li>
		</ul>
	</Window>
</div>
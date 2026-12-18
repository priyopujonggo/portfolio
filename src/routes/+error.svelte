<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Prompt from '#lib/components/Prompt.svelte';
	import Window from '#lib/components/Window.svelte';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{page.status} — Priyo Pujonggo</title>
</svelte:head>

<div class="mx-auto max-w-2xl">
	<Window title="~/error">
		<Prompt
			path="~/error"
			cmd={notFound ? `cd ${page.url.pathname}` : 'systemctl status site'}
			right={String(page.status)}
		/>

		<p class="mt-5 text-sm text-fg/70" role="alert">
			bash: cd: {page.url.pathname}: No such file or directory
		</p>
		<h1 class="mt-3 text-6xl font-bold text-accent">{page.status}</h1>
		<p class="mt-2 text-xl">{notFound ? 'Page not found' : 'Something went wrong'}</p>
		<p class="mt-2 text-fg/80">
			{notFound
				? 'This path does not exist on this machine. It may have moved, or the link is mistyped.'
				: (page.error?.message ?? 'Unexpected error.')}
		</p>

		<div class="mt-6 flex flex-wrap gap-3 text-sm">
			<a href={resolve('/')} class="bg-accent px-3 py-1.5 font-bold text-bg hover:opacity-90">
				cd ~
			</a>
			<a
				href={resolve('/projects')}
				class="border border-border px-3 py-1.5 hover:border-accent hover:text-accent"
			>
				ls ~/projects
			</a>
			<span class="self-center text-xs text-muted">
				or press <kbd class="border border-border px-1">m</kbd> for the menu
			</span>
		</div>
	</Window>
</div>

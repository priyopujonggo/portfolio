<script lang="ts">
	import Prompt from '#lib/components/Prompt.svelte';
	import Window from '#lib/components/Window.svelte';
	import { profile } from '#lib/data/profile.js';
	import { projects } from '#lib/data/projects.js';

	const tags = ['all', ...new Set(projects.flatMap((p) => p.tags))];

	let active = $state('all');

	const visible = $derived(
		active === 'all' ? projects : projects.filter((p) => p.tags.includes(active))
	);
</script>

<svelte:head>
	<title>Projects — {profile.name}</title>
</svelte:head>

<div class="space-y-2">
	<Window title="~/projects">
		<Prompt path="~/projects" cmd="ls --tag={active}" right="{visible.length}/{projects.length}" />
		<div class="mt-3 flex flex-wrap gap-1" role="group" aria-label="Filter projects by tag">
			{#each tags as tag (tag)}
				<button
					type="button"
					onclick={() => (active = tag)}
					aria-pressed={active === tag}
					class="border px-2 py-0.5 text-sm {active === tag
						? 'border-accent bg-accent text-bg'
						: 'border-border text-muted hover:border-accent hover:text-fg'}"
				>
					{tag}
				</button>
			{/each}
		</div>
	</Window>

	<div class="grid gap-2 md:grid-cols-2">
		{#each visible as project (project.slug)}
			<Window title="~/projects/{project.slug}">
				<Prompt path="~/projects/{project.slug}" cmd="cat README.md" />
				<h2 class="mt-4 text-lg font-bold text-accent">{project.title}</h2>
				<p class="text-xs text-muted">{project.client}</p>

				<p class="mt-3 text-sm">{project.summary}</p>

				<ul class="mt-3 flex flex-wrap gap-x-2 text-xs text-muted">
					{#each project.tags as tag (tag)}
						<li>#{tag}</li>
					{/each}
				</ul>

				{#if project.href}
					<p class="mt-3 text-sm">
						<a
							href={project.href}
							target="_blank"
							rel="external noopener noreferrer"
							class="text-accent hover:underline"
						>
							visit site ↗
						</a>
					</p>
				{/if}
			</Window>
		{/each}
	</div>
</div>

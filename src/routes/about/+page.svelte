<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Prompt from '#lib/components/Prompt.svelte';
	import AnimatedLogo from '#lib/components/AnimatedLogo.svelte';
	import { profile } from '#lib/data/profile.js';
	import { stack, type Level } from '#lib/data/stack.js';
	import { theme, themes } from '#lib/theme.svelte.js';

	const rows = [
		{ label: 'Name', value: profile.name },
		{ label: 'Role', value: profile.role },
		{ label: 'Location', value: profile.location },
		{ label: 'Experience', value: profile.years },
		{ label: 'Education', value: profile.education },
		{ label: 'Status', value: profile.status }
	];

	const currentName = $derived(themes.find((t) => t.id === theme.current)?.name);

	const chipStyle: Record<Level, string> = {
		proficient: 'border-accent/70 text-fg',
		familiar: 'border-border text-fg',
		exploring: 'border-dashed border-border text-muted'
	};
</script>

<svelte:head>
	<title>About — {profile.name}</title>
</svelte:head>

<div class="flex min-h-full items-center justify-center">
	<section
		class="w-full max-w-4xl border-2 border-accent bg-bg/90 p-5 shadow-2xl backdrop-blur-sm md:p-8"
	>
		<h1 class="sr-only">About {profile.name}</h1>
		<div class="mb-5"><Prompt path="~" cmd="fastfetch" /></div>

		<div class="flex flex-col gap-8 md:flex-row md:items-start">
			<AnimatedLogo class="size-28 shrink-0 self-center text-accent md:size-44" />

			<div class="min-w-0 flex-1 space-y-4">
				<fieldset class="border border-border px-4 pt-1 pb-3">
					<legend class="mx-auto px-2 text-xs text-muted">Profile</legend>
					<dl class="grid grid-cols-[6.5rem_1fr] gap-y-0.5 text-sm">
						{#each rows as row (row.label)}
							<dt class="text-accent">{row.label}</dt>
							<dd>{row.value}</dd>
						{/each}
						<dt class="text-accent">Theme</dt>
						<dd class="flex items-center gap-2">
							{currentName}
							<span class="flex gap-0.5" aria-hidden="true">
								<span class="size-2.5 rounded-full bg-accent"></span>
								<span class="size-2.5 rounded-full bg-fg"></span>
								<span class="size-2.5 rounded-full bg-muted"></span>
								<span class="size-2.5 rounded-full bg-border"></span>
							</span>
						</dd>
					</dl>
				</fieldset>

				<fieldset class="border border-border px-4 pt-1 pb-3">
					<legend class="mx-auto px-2 text-xs text-muted">About</legend>
					<div class="space-y-2 text-sm">
						{#each profile.about as paragraph (paragraph)}
							<p>{paragraph}</p>
						{/each}
					</div>
				</fieldset>
			</div>
		</div>

		<div class="mt-6 space-y-4">
			<fieldset class="border border-border px-4 pt-1 pb-3">
				<legend class="mx-auto px-2 text-xs text-muted">Experience</legend>
				<ul class="space-y-3 text-sm">
					{#each profile.experience as job (job.company + job.period)}
						<li>
							<div class="flex flex-wrap justify-between gap-x-4">
								<span class="text-accent">{job.company}</span>
								<span class="text-muted">{job.period}</span>
							</div>
							<p class="text-muted">{job.note}</p>
						</li>
					{/each}
				</ul>
			</fieldset>

			<fieldset class="border border-border px-4 pt-1 pb-3">
				<legend class="mx-auto px-2 text-xs text-muted">Stack</legend>
				<dl class="space-y-2 text-sm">
					{#each stack as group (group.group)}
						<div class="grid gap-1 sm:grid-cols-[6.5rem_1fr]">
							<dt class="text-accent">{group.group}</dt>
							<dd class="flex flex-wrap gap-1.5">
								{#each group.items as skill (skill.name)}
									<span
										class="inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs {chipStyle[
											skill.level
										]}"
									>
										<Icon name={skill.icon} decorative class="size-3.5" />
										{skill.name}
									</span>
								{/each}
							</dd>
						</div>
					{/each}
				</dl>
				<p class="mt-3 text-xs text-muted">
					solid = proficient · outline = familiar · dashed = exploring
				</p>
			</fieldset>
		</div>
	</section>
</div>

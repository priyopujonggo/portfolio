<script lang="ts">
	import NeofetchTerminal from '#lib/components/NeofetchTerminal.svelte';
	import AsciiArt from '#lib/components/AsciiArt.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Prompt from '#lib/components/Prompt.svelte';
	import Window from '#lib/components/Window.svelte';
	import { profile } from '#lib/data/profile.js';
	import { allSkills } from '#lib/data/stack.js';

	// Gaya "ANSI Shadow" (figlet), seperti header dashboard LazyVim. Dua kata disusun bertumpuk.
	const banner = [
		'██████╗ ██████╗ ██╗██╗   ██╗ ██████╗',
		'██╔══██╗██╔══██╗██║╚██╗ ██╔╝██╔═══██╗',
		'██████╔╝██████╔╝██║ ╚████╔╝ ██║   ██║',
		'██╔═══╝ ██╔══██╗██║  ╚██╔╝  ██║   ██║',
		'██║     ██║  ██║██║   ██║   ╚██████╔╝',
		'╚═╝     ╚═╝  ╚═╝╚═╝   ╚═╝    ╚═════╝',
		'',
		'██████╗ ██╗   ██╗     ██╗ ██████╗ ███╗   ██╗ ██████╗  ██████╗  ██████╗',
		'██╔══██╗██║   ██║     ██║██╔═══██╗████╗  ██║██╔════╝ ██╔════╝ ██╔═══██╗',
		'██████╔╝██║   ██║     ██║██║   ██║██╔██╗ ██║██║  ███╗██║  ███╗██║   ██║',
		'██╔═══╝ ██║   ██║██   ██║██║   ██║██║╚██╗██║██║   ██║██║   ██║██║   ██║',
		'██║     ╚██████╔╝╚█████╔╝╚██████╔╝██║ ╚████║╚██████╔╝╚██████╔╝╚██████╔╝',
		'╚═╝      ╚═════╝  ╚════╝  ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝  ╚═════╝  ╚═════╝'
	];
</script>

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
</svelte:head>

<div class="grid gap-4 lg:grid-cols-2">
	<Window title="~/whoami" class="lg:col-span-2">
		<Prompt path="~" cmd="whoami" right={profile.years} />
		<div class="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,44rem)_1fr]">
			<div>
				<h1 class="sr-only">{profile.name}</h1>
				<AsciiArt lines={banner} class="w-full text-accent" />
				<p class="mt-6 text-lg">{profile.role} · {profile.years}</p>
			</div>
			<NeofetchTerminal />
		</div>
	</Window>

	<Window title="~/stack">
		<Prompt path="~/stack" cmd="ls" right="{allSkills.length} items" />
		<ul class="mt-4 flex flex-wrap gap-1.5">
			{#each allSkills as skill (skill.name)}
				<li
					title="{skill.name} · {skill.level}"
					class="flex size-9 items-center justify-center border border-border text-fg hover:border-accent hover:text-accent {skill.level ===
					'exploring'
						? 'opacity-50'
						: ''}"
				>
					<Icon name={skill.icon} class="size-4.5" />
				</li>
			{/each}
		</ul>
	</Window>

	<Window title="~/links">
		<Prompt path="~/links" cmd="cat links.txt" />
		<ul class="mt-4 space-y-2">
			<li class="flex items-center gap-3">
				<Icon name="mail" class="size-4.5 text-accent" decorative />
				<span class="w-20 text-muted">email</span>
				<a href="mailto:{profile.email}" class="truncate hover:text-accent hover:underline">
					{profile.email}
				</a>
			</li>
			{#each profile.links as link (link.href)}
				<li class="flex items-center gap-3">
					<Icon name={link.icon} class="size-4.5 text-accent" decorative />
					<span class="w-20 text-muted">{link.label}</span>
					<a
						href={link.href}
						rel="external noopener noreferrer"
						target="_blank"
						class="truncate hover:text-accent hover:underline"
					>
						{link.handle}
					</a>
				</li>
			{/each}
		</ul>
	</Window>
</div>

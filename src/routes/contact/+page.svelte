<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Prompt from '#lib/components/Prompt.svelte';
	import Window from '#lib/components/Window.svelte';
	import { profile } from '#lib/data/profile.js';

	let copied = $state(false);

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(profile.email);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// Clipboard bisa ditolak browser, abaikan.
		}
	}
</script>

<svelte:head>
	<title>Contact — {profile.name}</title>
</svelte:head>

<div class="mx-auto max-w-2xl">
	<Window title="~/contact">
		<Prompt path="~/contact" cmd="cat contact.txt" />

		<h1 class="mt-5 text-3xl font-bold text-accent">Let's talk</h1>
		<p class="mt-2">
			{profile.status}. Also open to freelance projects and conversations about the web.
		</p>

		<dl class="mt-6 space-y-3">
			<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
				<dt class="flex w-28 items-center gap-2 text-muted">
					<Icon name="mail" decorative class="size-4 text-accent" />email
				</dt>
				<dd class="flex items-center gap-3">
					<a href="mailto:{profile.email}" class="text-accent hover:underline">{profile.email}</a>
					<button
						type="button"
						onclick={copyEmail}
						class="border border-border px-2 text-xs text-muted hover:border-accent hover:text-fg"
					>
						{copied ? 'copied' : 'copy'}
					</button>
				</dd>
			</div>

			{#each profile.links as link (link.label)}
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
					<dt class="flex w-28 items-center gap-2 text-muted">
						<Icon name={link.icon} decorative class="size-4 text-accent" />{link.label}
					</dt>
					<dd>
						<a
							href={link.href}
							target="_blank"
							rel="external noopener noreferrer"
							class="text-accent hover:underline"
						>
							{link.handle}
						</a>
					</dd>
				</div>
			{/each}
		</dl>
	</Window>
</div>

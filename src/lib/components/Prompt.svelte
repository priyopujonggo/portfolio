<script lang="ts">
	// Prompt dua baris bergaya Oh My Posh "takuya": segmen powerline di baris atas, ╰─❯ di bawah.
	// Panah dibuat dengan CSS (clip-path), jadi tidak butuh Nerd Font.
	let {
		path,
		cmd,
		branch = 'main',
		right
	}: { path: string; cmd: string; branch?: string; right?: string } = $props();

	const arrow = 'polygon(0 0, calc(100% - 0.6rem) 0, 100% 50%, calc(100% - 0.6rem) 100%, 0 100%)';
</script>

<div class="font-mono text-sm leading-none select-text">
	<div class="flex flex-wrap items-center gap-y-1">
		<span class="text-accent" aria-hidden="true">╭─</span>
		<span
			class="relative z-30 -mr-2 bg-accent py-1.5 pr-5 pl-2 font-bold text-bg"
			style:clip-path={arrow}
		>
			prio
		</span>
		<span class="relative z-20 -mr-2 bg-border py-1.5 pr-5 pl-4 text-fg" style:clip-path={arrow}>
			{path}
		</span>
		<span class="relative z-10 bg-fg/80 py-1.5 pr-5 pl-4 text-bg" style:clip-path={arrow}>
			⎇ {branch}
		</span>
		{#if right}
			<span
				class="ml-auto rounded-full bg-surface px-3 py-1.5 text-xs text-muted ring-1 ring-border"
			>
				{right}
			</span>
		{/if}
	</div>
	<p class="mt-2">
		<span class="text-accent" aria-hidden="true">╰─</span><span class="ml-1 text-fg">❯</span>
		<span class="ml-2 text-fg">{cmd}</span>
	</p>
</div>

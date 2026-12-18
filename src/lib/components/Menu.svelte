<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import { profile } from '#lib/data/profile.js';
	import type { IconName } from '#lib/data/icons.js';
	import { theme } from '#lib/theme.svelte.js';
	import { ui } from '#lib/ui.svelte.js';
	import { workspaces } from '#lib/workspaces.js';

	type Item = {
		label: string;
		icon: IconName;
		hint?: string;
		arrow?: boolean;
		run: () => void;
	};

	const items: Item[] = [
		...workspaces.map((ws) => ({
			label: ws.label,
			icon: ws.icon,
			hint: String(ws.n),
			run: () => void goto(resolve(ws.route))
		})),
		{
			label: 'Theme',
			icon: 'palette',
			hint: 't',
			arrow: true,
			run: () => {
				// Menu ditutup dulu, baru pemilih tema dibuka.
				ui.menu = false;
				theme.open = true;
			}
		},
		...profile.links.map((link) => ({
			label: link.label,
			icon: link.icon,
			arrow: true,
			run: () => window.open(link.href, '_blank', 'noopener,noreferrer')
		}))
	];

	let query = $state('');
	let index = $state(0);
	let input = $state<HTMLInputElement>();

	const visible = $derived(
		items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()))
	);

	$effect(() => {
		if (ui.menu) {
			query = '';
			index = 0;
			input?.focus();
		}
	});

	// Posisi terpilih tidak boleh keluar dari daftar saat hasil filter menyusut.
	$effect(() => {
		if (index >= visible.length) index = Math.max(0, visible.length - 1);
	});

	function choose(item: Item | undefined) {
		if (!item) return;
		const isTheme = item.label === 'Theme';
		item.run();
		if (!isTheme) ui.menu = false;
	}

	function onkeydown(e: KeyboardEvent) {
		if (!ui.menu) return;
		if (e.key === 'Escape') ui.menu = false;
		else if (e.key === 'ArrowDown' || (e.ctrlKey && e.key === 'n'))
			index = (index + 1) % Math.max(visible.length, 1);
		else if (e.key === 'ArrowUp' || (e.ctrlKey && e.key === 'p'))
			index = (index - 1 + visible.length) % Math.max(visible.length, 1);
		else if (e.key === 'Enter') choose(visible[index]);
		else return;
		e.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

{#if ui.menu}
	<div
		class="fixed inset-0 z-50 flex items-start justify-center pt-24"
		role="dialog"
		aria-modal="true"
		aria-label="Navigation menu"
	>
		<button
			type="button"
			class="absolute inset-0 cursor-default bg-black/60"
			aria-label="Close menu"
			tabindex="-1"
			onclick={() => (ui.menu = false)}
		></button>

		<div class="relative w-72 border-2 border-accent bg-bg p-2 shadow-2xl">
			<input
				bind:this={input}
				bind:value={query}
				oninput={() => (index = 0)}
				placeholder="Go…"
				aria-label="Filter menu"
				class="w-full bg-transparent px-2 py-2 text-sm text-fg placeholder:text-muted focus:outline-none"
			/>
			<ul role="listbox" class="mt-1">
				{#each visible as item, i (item.label)}
					<li role="option" aria-selected={i === index}>
						<button
							type="button"
							onclick={() => choose(item)}
							onmouseenter={() => (index = i)}
							class="flex w-full items-center gap-3 px-2 py-2 text-left text-sm {i === index
								? 'bg-surface text-accent'
								: 'text-fg'}"
						>
							<Icon name={item.icon} decorative class="size-4" />
							<span class="flex-1">{item.label}</span>
							{#if item.arrow}
								<span class="text-muted" aria-hidden="true">›</span>
							{:else if item.hint}
								<kbd class="border border-border px-1 text-xs text-muted">{item.hint}</kbd>
							{/if}
						</button>
					</li>
				{:else}
					<li class="px-2 py-2 text-sm text-muted">No matches</li>
				{/each}
			</ul>
			<p class="mt-1 border-t border-border px-2 pt-2 text-[10px] text-muted">
				<span class="text-accent">©</span> 2026 Priyo Pujonggo · All rights reserved.
			</p>
		</div>
	</div>
{/if}

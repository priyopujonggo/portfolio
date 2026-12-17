<script lang="ts">
	import { theme, themes } from '#lib/theme.svelte.js';

	let index = $state(0);

	$effect(() => {
		if (theme.open) index = themes.findIndex((t) => t.id === theme.current);
	});

	function move(delta: number) {
		index = (index + delta + themes.length) % themes.length;
		theme.preview(themes[index].id);
	}

	function choose(i: number) {
		theme.set(themes[i].id);
		theme.open = false;
	}

	function cancel() {
		theme.restore();
		theme.open = false;
	}

	function onkeydown(e: KeyboardEvent) {
		if (!theme.open) return;

		switch (e.key) {
			case 'ArrowDown':
			case 'j':
				move(1);
				break;
			case 'ArrowUp':
			case 'k':
				move(-1);
				break;
			case 'Enter':
				choose(index);
				break;
			case 'Escape':
				cancel();
				break;
			default:
				return;
		}
		e.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

{#if theme.open}
	<div
		class="fixed inset-0 z-50 flex items-start justify-center pt-24"
		role="dialog"
		aria-modal="true"
		aria-label="Choose theme"
	>
		<button
			type="button"
			class="absolute inset-0 cursor-default bg-black/50"
			aria-label="Close theme menu"
			tabindex="-1"
			onclick={cancel}
		></button>

		<div class="relative w-80 border-2 border-accent bg-bg shadow-2xl">
			<div class="border-b border-border px-3 py-1 text-xs text-muted">~/theme</div>

			<ul>
				{#each themes as t, i (t.id)}
					<li>
						<button
							type="button"
							onclick={() => choose(i)}
							onmouseenter={() => {
								index = i;
								theme.preview(t.id);
							}}
							class="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm {i ===
							index
								? 'bg-accent text-bg'
								: 'text-fg'}"
						>
							<span>{t.id === theme.current ? '● ' : '  '}{t.name}</span>

							<span data-theme={t.id} class="flex border border-border">
								<span class="size-3 bg-bg"></span>
								<span class="size-3 bg-surface"></span>
								<span class="size-3 bg-accent"></span>
								<span class="size-3 bg-fg"></span>
							</span>
						</button>
					</li>
				{/each}
			</ul>

			<div class="border-t border-border px-3 py-1 text-xs text-muted">
				j/k select · Enter apply · Esc cancel
			</div>
		</div>
	</div>
{/if}

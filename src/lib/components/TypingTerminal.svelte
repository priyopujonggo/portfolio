<script lang="ts">
	import { untrack } from 'svelte';

	// Terminal mini yang mengetik perintah, mencetak hasilnya, lalu mengulang dari awal.
	// Dengan prefers-reduced-motion, seluruh isi ditampilkan sekaligus tanpa animasi.
	type Step = { cmd: string; out: string[] };
	type Line = { kind: 'cmd' | 'out'; text: string };

	let {
		script,
		path = '~',
		class: className = ''
	}: { script: Step[]; path?: string; class?: string } = $props();

	let lines = $state<Line[]>([]);
	let typing = $state(false);

	const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

	$effect(() => {
		const steps = script;
		let alive = true;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			lines = steps.flatMap((s) => [
				{ kind: 'cmd' as const, text: s.cmd },
				...s.out.map((text) => ({ kind: 'out' as const, text }))
			]);
			return;
		}

		// untrack: bagian sinkron loop membaca dan menulis `lines`, jangan jadi dependensi effect.
		untrack(
			() =>
				void (async () => {
					while (alive) {
						lines = [];
						for (const step of steps) {
							if (!alive) return;
							lines.push({ kind: 'cmd', text: '' });
							const at = lines.length - 1;
							typing = true;
							for (const ch of step.cmd) {
								if (!alive) return;
								lines[at].text += ch;
								await sleep(35 + Math.random() * 45);
							}
							typing = false;
							await sleep(280);
							for (const text of step.out) {
								if (!alive) return;
								lines.push({ kind: 'out', text });
								await sleep(110);
							}
							await sleep(1300);
						}
						await sleep(2200);
					}
				})()
		);

		return () => {
			alive = false;
		};
	});
</script>

<div
	class="min-h-44 border border-border bg-bg/60 p-3 text-sm leading-relaxed {className}"
	aria-hidden="true"
>
	<p class="mb-2 text-xs text-muted">{path}</p>
	{#each lines as line, i (i)}
		{#if line.kind === 'cmd'}
			<p class="text-fg">
				<span class="text-accent">❯</span>
				{line.text}{#if typing && i === lines.length - 1}<span class="cursor"></span>{/if}
			</p>
		{:else}
			<p class="line-in text-muted">{line.text}</p>
		{/if}
	{/each}
	{#if !typing}
		<p class="text-fg"><span class="text-accent">❯</span> <span class="cursor"></span></p>
	{/if}
</div>

<style>
	.cursor {
		display: inline-block;
		width: 0.55em;
		height: 1.05em;
		vertical-align: text-bottom;
		background: var(--accent);
		animation: blink 1s steps(1) infinite;
	}

	.line-in {
		animation: line-in 0.2s ease-out;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	@keyframes line-in {
		from {
			opacity: 0;
			transform: translateX(-6px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cursor,
		.line-in {
			animation: none;
		}
	}
</style>

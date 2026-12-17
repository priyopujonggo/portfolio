<script lang="ts">
	// Equalizer ala "cava": batang yang naik turun dengan durasi acak. Murni CSS, tanpa JS per frame.
	let { bars = 28, class: className = '' }: { bars?: number; class?: string } = $props();

	// Durasi dan jeda dibuat deterministik supaya render server dan klien sama.
	const seeds = $derived(
		Array.from({ length: bars }, (_, i) => ({
			dur: 0.7 + ((i * 37) % 11) / 10,
			delay: -(((i * 53) % 17) / 10)
		}))
	);
</script>

<div class="flex h-24 items-end gap-1 {className}" aria-hidden="true">
	{#each seeds as s, i (i)}
		<span class="bar" style:animation-duration="{s.dur}s" style:animation-delay="{s.delay}s"></span>
	{/each}
</div>

<style>
	.bar {
		flex: 1;
		height: 100%;
		background: linear-gradient(to top, var(--accent), var(--fg));
		transform-origin: bottom;
		transform: scaleY(0.15);
		animation: bounce ease-in-out infinite alternate;
	}

	@keyframes bounce {
		to {
			transform: scaleY(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bar {
			animation: none;
			transform: scaleY(0.4);
		}
	}
</style>

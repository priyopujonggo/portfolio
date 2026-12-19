<script lang="ts">
	import { onMount } from 'svelte';
	import { mountDiorama, type DioramaHandle } from '#lib/diorama3d.js';

	// Interactive Three.js voxel diorama. Drag to rotate. It re-tints itself with the active theme.
	let { active = true, class: className = '' }: { active?: boolean; class?: string } = $props();

	let host: HTMLDivElement | undefined = $state();
	let handle: DioramaHandle | undefined;

	onMount(() => {
		let disposed = false;
		if (host) {
			mountDiorama(host, () => active)
				.then((h) => {
					if (disposed) h.destroy();
					else handle = h;
				})
				.catch(() => undefined); // 3D is a progressive enhancement; ignore load failures.
		}
		return () => {
			disposed = true;
			handle?.destroy();
			handle = undefined;
		};
	});

	$effect(() => {
		void active;
		handle?.refresh();
	});
</script>

<div
	bind:this={host}
	class={className}
	role="img"
	aria-label="Interactive 3D voxel diorama: a developer on a sofa typing on a mechanical keyboard, with a monitor showing Neovim. Drag to rotate."
></div>

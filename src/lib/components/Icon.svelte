<script lang="ts">
	import { icons, type IconName } from '#lib/data/icons.js';

	let {
		name,
		class: className = '',
		decorative = false
	}: { name: IconName; class?: string; decorative?: boolean } = $props();

	const icon = $derived(icons[name]);
</script>

<svg
	viewBox="0 0 24 24"
	fill="currentColor"
	class={className}
	role={decorative ? undefined : 'img'}
	aria-hidden={decorative ? 'true' : undefined}
	aria-label={decorative ? undefined : icon.title}
>
	<path d={icon.path} />
</svg>

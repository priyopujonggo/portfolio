<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';

	let { now }: { now: Date | undefined } = $props();

	type City = { name: string; tz: string };

	const defaults: City[] = [
		{ name: 'Los Angeles', tz: 'America/Los_Angeles' },
		{ name: 'Paris', tz: 'Europe/Paris' },
		{ name: 'Tokyo', tz: 'Asia/Tokyo' }
	];

	let cities = $state<City[]>(defaults);
	let adding = $state(false);
	let draft = $state('');
	let error = $state('');

	onMount(() => {
		try {
			const saved = localStorage.getItem('world-clock');
			if (saved) cities = JSON.parse(saved) as City[];
		} catch {
			// Data tersimpan rusak atau localStorage diblokir, pakai daftar bawaan.
		}
	});

	function save() {
		try {
			localStorage.setItem('world-clock', JSON.stringify(cities));
		} catch {
			// localStorage bisa diblokir (mode privat), abaikan.
		}
	}

	const zones = (() => {
		try {
			return Intl.supportedValuesOf('timeZone');
		} catch {
			return [] as string[];
		}
	})();

	const t = $derived(now ?? new Date());

	// Offset zona waktu terhadap UTC dalam menit, dihitung dari bagian tanggal yang diformat.
	function offsetMin(tz: string) {
		const p = Object.fromEntries(
			new Intl.DateTimeFormat('en-US', {
				timeZone: tz,
				hourCycle: 'h23',
				year: 'numeric',
				month: 'numeric',
				day: 'numeric',
				hour: 'numeric',
				minute: 'numeric'
			})
				.formatToParts(t)
				.map((x) => [x.type, x.value])
		);
		const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
		return Math.round((asUtc - Math.floor(t.getTime() / 60000) * 60000) / 60000);
	}

	const localOffset = $derived(offsetMin(Intl.DateTimeFormat().resolvedOptions().timeZone));

	function info(tz: string) {
		const parts = new Intl.DateTimeFormat('en-US', {
			timeZone: tz,
			hour: 'numeric',
			minute: '2-digit',
			hour12: true
		}).formatToParts(t);
		const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
		const abbr =
			new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
				.formatToParts(t)
				.find((p) => p.type === 'timeZoneName')?.value ?? '';
		const off = offsetMin(tz);
		const diff = (off - localOffset) / 60;
		const dayShift = Math.round((Date.UTC(...ymd(tz)) - Date.UTC(...ymd(undefined))) / 86400000);
		const hours = ((t.getUTCHours() * 60 + t.getUTCMinutes() + off) / 60 + 24) % 24;
		return {
			time: `${get('hour')}:${get('minute')}`,
			ampm: get('dayPeriod'),
			abbr,
			diff:
				diff === 0
					? 'same time'
					: `${diff > 0 ? '+' : ''}${Number.isInteger(diff) ? diff : diff.toFixed(1)}h`,
			date: t.toLocaleDateString('en-US', {
				timeZone: tz,
				weekday: 'short',
				month: 'short',
				day: 'numeric'
			}),
			rel: dayShift === 0 ? 'Today' : dayShift < 0 ? 'Yesterday' : 'Tomorrow',
			hours
		};
	}

	function ymd(tz: string | undefined): [number, number, number] {
		const p = new Intl.DateTimeFormat('en-US', {
			timeZone: tz,
			year: 'numeric',
			month: 'numeric',
			day: 'numeric'
		}).formatToParts(t);
		const g = (type: string) => +(p.find((x) => x.type === type)?.value ?? 0);
		return [g('year'), g('month') - 1, g('day')];
	}

	function add() {
		const tz = draft.trim();
		try {
			new Intl.DateTimeFormat('en-US', { timeZone: tz });
		} catch {
			error = 'Unknown time zone';
			return;
		}
		if (cities.some((c) => c.tz === tz)) {
			error = 'Already added';
			return;
		}
		const name = (tz.split('/').pop() ?? tz).replaceAll('_', ' ');
		cities = [...cities, { name, tz }];
		save();
		draft = '';
		error = '';
		adding = false;
	}

	function remove(tz: string) {
		cities = cities.filter((c) => c.tz !== tz);
		save();
	}
</script>

<div
	class="w-80 border-2 border-accent bg-bg p-3 shadow-2xl"
	role="dialog"
	aria-label="World clock"
>
	<p class="text-center text-[10px] text-muted">
		It's {t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} here
	</p>
	<div class="mt-1 flex items-center justify-center gap-2 text-sm font-bold text-fg">
		World <Icon name="globe" decorative class="size-5" /> Clock
	</div>

	<ul class="mt-3 space-y-2">
		{#each cities as city (city.tz)}
			{@const c = info(city.tz)}
			<li class="group relative bg-surface px-3 py-2">
				<div class="flex items-start justify-between">
					<div>
						<div class="text-sm font-bold text-fg">{city.name}</div>
						<div class="text-[10px] text-muted">{c.date} · {c.rel}</div>
					</div>
					<div class="text-right">
						<div class="text-lg leading-none text-fg tabular-nums">
							{c.time}<span class="ml-0.5 text-[9px] text-muted">{c.ampm}</span>
						</div>
						<div class="mt-1 text-[10px] text-muted">{c.abbr} {c.diff}</div>
					</div>
				</div>
				<div class="relative mt-2 h-px bg-border">
					<span
						class="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full {c.hours >=
							6 && c.hours < 18
							? 'bg-accent'
							: 'bg-muted'}"
						style:left="{(c.hours / 24) * 100}%"
					></span>
				</div>
				<button
					type="button"
					onclick={() => remove(city.tz)}
					aria-label="Remove {city.name}"
					class="absolute top-0.5 left-0.5 hidden size-4 text-[10px] leading-none text-muted group-hover:block hover:text-accent"
				>
					×
				</button>
			</li>
		{/each}
	</ul>

	{#if adding}
		<form
			class="mt-3 flex gap-1"
			onsubmit={(e) => {
				e.preventDefault();
				add();
			}}
		>
			<input
				bind:value={draft}
				list="tz-list"
				placeholder="Asia/Seoul"
				aria-label="Time zone"
				class="min-w-0 flex-1 border border-border bg-transparent px-2 py-1 text-xs text-fg focus:border-accent focus:outline-none"
			/>
			<datalist id="tz-list">
				{#each zones as z (z)}<option value={z}></option>{/each}
			</datalist>
			<button
				type="submit"
				class="border border-accent px-2 text-xs text-accent hover:bg-accent hover:text-bg"
			>
				add
			</button>
		</form>
		{#if error}<p class="mt-1 text-[10px] text-muted">{error}</p>{/if}
	{:else}
		<button
			type="button"
			onclick={() => (adding = true)}
			class="mt-3 w-full border border-border py-1.5 text-xs text-muted hover:border-accent hover:text-fg"
		>
			+ Add a city
		</button>
	{/if}
</div>

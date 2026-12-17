<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';

	let { now }: { now: Date | undefined } = $props();

	// Komponen dibuat ulang tiap dibuka, jadi tampilan awal selalu bulan ini.
	let viewYear = $state(new Date().getFullYear());
	let viewMonth = $state(new Date().getMonth());

	const today = $derived(now ?? new Date());

	// Nomor minggu ISO: minggu yang memuat hari Kamis menentukan tahunnya.
	function isoWeek(d: Date) {
		const day = d.getDay() || 7;
		const thursday = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + 4 - day);
		const yearStart = Date.UTC(new Date(thursday).getUTCFullYear(), 0, 1);
		return Math.ceil(((thursday - yearStart) / 86400000 + 1) / 7);
	}

	// Grid 6 minggu, mulai hari Minggu seperti kalender Omarchy.
	const weeks = $derived.by(() => {
		const offset = new Date(viewYear, viewMonth, 1).getDay();
		return Array.from({ length: 6 }, (_, w) => {
			const days = Array.from({ length: 7 }, (_, d) => {
				const date = new Date(viewYear, viewMonth, 1 - offset + w * 7 + d);
				return { date, inMonth: date.getMonth() === viewMonth };
			});
			// Nomor minggu diambil dari hari Kamis, sesuai standar ISO.
			return { week: isoWeek(days[4].date), days };
		});
	});

	const yearProgress = $derived.by(() => {
		const y = today.getFullYear();
		const start = new Date(y, 0, 1).getTime();
		const end = new Date(y + 1, 0, 1).getTime();
		return Math.floor(((today.getTime() - start) / (end - start)) * 100);
	});

	function same(a: Date, b: Date) {
		return a.toDateString() === b.toDateString();
	}

	function move(delta: number) {
		const d = new Date(viewYear, viewMonth + delta, 1);
		viewYear = d.getFullYear();
		viewMonth = d.getMonth();
	}
</script>

<div
	class="w-84 border-2 border-accent bg-bg p-4 shadow-2xl"
	role="dialog"
	aria-label="Calendar"
>
	<div class="flex items-center justify-center gap-3 text-2xl font-bold text-fg">
		<Icon name="calendar" decorative class="size-6" />
		{today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
	</div>

	<div class="mt-3 flex items-center gap-2 text-[10px] text-muted">
		<span>{today.getFullYear()}</span>
		<div
			class="h-1 flex-1 bg-border"
			role="progressbar"
			aria-valuenow={yearProgress}
			aria-valuemin="0"
			aria-valuemax="100"
			aria-label="Year progress"
		>
			<div class="h-full bg-fg" style:width="{yearProgress}%"></div>
		</div>
		<span>{yearProgress}%</span>
	</div>

	<table class="mt-4 w-full text-center text-xs tabular-nums">
		<thead>
			<tr class="text-[10px] text-muted">
				<th class="w-8 font-normal">W</th>
				{#each ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as d (d)}
					<th class="py-1 font-normal">{d}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each weeks as row (row.days[0].date.getTime())}
				<tr>
					<td class="border-r border-border py-1.5 text-[10px] text-muted/60">{row.week}</td>
					{#each row.days as day (day.date.getTime())}
						<td class="py-0.5">
							<span
								class="mx-auto flex size-7 items-center justify-center {day.inMonth
									? 'text-fg'
									: 'text-muted/40'} {same(day.date, today) ? 'border border-fg' : ''}"
							>
								{day.date.getDate()}
							</span>
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>

	<div class="mt-3 flex items-center justify-between text-[11px] text-muted">
		<button
			type="button"
			onclick={() => move(-1)}
			class="size-6 hover:text-accent"
			aria-label="Previous month"
		>
			‹
		</button>
		<span class="tracking-wider uppercase">
			{new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
				month: 'long',
				year: 'numeric'
			})}
		</span>
		<button
			type="button"
			onclick={() => move(1)}
			class="size-6 hover:text-accent"
			aria-label="Next month"
		>
			›
		</button>
	</div>
</div>

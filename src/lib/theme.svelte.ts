export const themes = [
	{ id: 'tokyo-night', name: 'Tokyo Night' },
	{ id: 'catppuccin', name: 'Catppuccin' },
	{ id: 'gruvbox', name: 'Gruvbox' },
	{ id: 'nord', name: 'Nord' },
	{ id: 'rose-pine', name: 'Rosé Pine' },
	{ id: 'everforest', name: 'Everforest' },
	{ id: 'synthwave', name: "Synthwave '84" },
	{ id: 'vesper', name: 'Vesper' },
	{ id: 'flexoki-light', name: 'Flexoki Light' }
] as const;

export type ThemeId = (typeof themes)[number]['id'];

class ThemeState {
	current = $state<ThemeId>('tokyo-night');
	open = $state(false);

	init() {
		try {
			const saved = localStorage.getItem('theme');
			if (themes.some((t) => t.id === saved)) this.set(saved as ThemeId);
		} catch {
			// localStorage bisa diblokir (mode privat), abaikan.
		}
	}

	set(id: ThemeId) {
		this.current = id;
		document.documentElement.dataset.theme = id;
		try {
			localStorage.setItem('theme', id);
		} catch {
			// localStorage bisa diblokir (mode privat), abaikan.
		}
	}

	preview(id: ThemeId) {
		document.documentElement.dataset.theme = id;
	}

	restore() {
		document.documentElement.dataset.theme = this.current;
	}

	next() {
		const i = themes.findIndex((t) => t.id === this.current);
		this.set(themes[(i + 1) % themes.length].id);
	}
}

export const theme = new ThemeState();

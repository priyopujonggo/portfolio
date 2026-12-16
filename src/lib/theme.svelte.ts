export const themes = [
  { id: "tokyo-night", name: "Tokyo Night" },
  { id: "catppuccin", name: "Catppuccin" },
  { id: "gruvbox", name: "Gruvbox" },
  { id: "nord", name: "Nord" },
  { id: "rose-pine", name: "Rose Pine" },
  { id: "everforest", name: "Everforest" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

class ThemeState {
  current = $state<ThemeId>("tokyo-night");

  init() {
    try {
      const saved = localStorage.getItem("theme");
      if (themes.some((t) => t.id === saved)) this.current = saved as ThemeId;
    } catch {}
  }

  set(id: ThemeId) {
    this.current = id;
    document.documentElement.dataset.theme = id;
    try {
      localStorage.setItem("theme", id);
    } catch {}
  }

  next() {
    const i = themes.findIndex((t) => t.id === this.current);
    this.set(themes[(i + 1) % themes.length].id);
  }
}

export const theme = new ThemeState();

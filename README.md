# Priyo Pujonggo — Portfolio

A personal portfolio styled like an [Omarchy](https://omarchy.org) desktop: a top bar with workspaces, terminal-style tiled windows, a bottom dock, and a theme picker.

**Live:** https://priyo.pujonggo.workers.dev/

## Tech stack

SvelteKit (Svelte 5) · Bun · Tailwind CSS v4 · `adapter-static` · Cloudflare Workers (static assets)

## Screenshots

### Pages

| Home                               | About                                |
| ---------------------------------- | ------------------------------------ |
| ![Home](docs/screenshots/home.png) | ![About](docs/screenshots/about.png) |

| Projects                                   | Contact                                  |
| ------------------------------------------ | ---------------------------------------- |
| ![Projects](docs/screenshots/projects.png) | ![Contact](docs/screenshots/contact.png) |

| Desktop (empty workspace)                | 404                              |
| ---------------------------------------- | -------------------------------- |
| ![Desktop](docs/screenshots/desktop.png) | ![404](docs/screenshots/404.png) |

### Menus and popovers

| Navigation menu (`m`)              | Theme picker (`t`)                                 |
| ---------------------------------- | -------------------------------------------------- |
| ![Menu](docs/screenshots/menu.png) | ![Theme picker](docs/screenshots/theme-picker.png) |

| Calendar                                   | World clock                                      |
| ------------------------------------------ | ------------------------------------------------ |
| ![Calendar](docs/screenshots/calendar.png) | ![World clock](docs/screenshots/world-clock.png) |

### Themes

| Tokyo Night                                            | Catppuccin                                           |
| ------------------------------------------------------ | ---------------------------------------------------- |
| ![Tokyo Night](docs/screenshots/theme-tokyo-night.png) | ![Catppuccin](docs/screenshots/theme-catppuccin.png) |

| Gruvbox                                        | Nord                                     |
| ---------------------------------------------- | ---------------------------------------- |
| ![Gruvbox](docs/screenshots/theme-gruvbox.png) | ![Nord](docs/screenshots/theme-nord.png) |

| Rosé Pine (light)                                  | Everforest                                           |
| -------------------------------------------------- | ---------------------------------------------------- |
| ![Rose Pine](docs/screenshots/theme-rose-pine.png) | ![Everforest](docs/screenshots/theme-everforest.png) |

| Synthwave '84                                          | Vesper                                       |
| ------------------------------------------------------ | -------------------------------------------- |
| ![Synthwave '84](docs/screenshots/theme-synthwave.png) | ![Vesper](docs/screenshots/theme-vesper.png) |

| Flexoki Light                                              |     |
| ---------------------------------------------------------- | --- |
| ![Flexoki Light](docs/screenshots/theme-flexoki-light.png) |     |

### Mobile

<img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="280" />

## Keyboard shortcuts

| Key           | Action                                                     |
| ------------- | ---------------------------------------------------------- |
| `1`–`5`       | Switch workspace (Home, About, Projects, Contact, Desktop) |
| `m`           | Open the navigation menu                                   |
| `t`           | Open the theme picker                                      |
| `Shift` + `T` | Next theme                                                 |

## Local development

```sh
bun install
bun run dev        # http://localhost:5173
bun run check      # type check
bun run lint       # prettier + eslint
bun run build      # static output in ./build
```

## Adding a theme

1. Add an entry to the `themes` array in `src/lib/theme.svelte.ts`.
2. Add a `[data-theme='id']` block in `src/routes/layout.css` (`--bg --surface --fg --muted --accent --border`, optional `--wallpaper`).
3. Put the wallpaper at `static/wallpapers/<id>.jpeg`.

## Deployment

Built and deployed with Cloudflare Workers Builds from GitHub (build command `bun run build`, output directory `build`). Every push to the main branch triggers a new deploy.

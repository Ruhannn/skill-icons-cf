# Contributing to Skill Icons

Fork [Ruhannn/skill-icons-cf](https://github.com/Ruhannn/skill-icons-cf), create a branch from `main`, and open a pull request against this fork. Please follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Run locally

Install [Bun](https://bun.sh/) and [Node.js 24](https://nodejs.org/). From the repository root:

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the local Worker](http://localhost:8787/api/icons?i=js,ts,py&perline=2&titles=true). No production credentials are needed. Restart `bun run dev` after adding or renaming assets to rebuild the catalog.

## Add an icon

1. Choose a unique lowercase alphanumeric ID. Check the [catalog](../README.md#icons-list) and [aliases](../src/aliases.ts) first.
2. Start with the [dark](./placeholder-dark.svg) or [light](./placeholder-light.svg) template. Keep the 256 × 256 viewBox and rounded background. Convert strokes and lettering to paths. Use self-contained SVGs without scripts, external resources, or embedded bitmap images. Prefix internal IDs with the icon name to avoid collisions in grids.
3. Add `assets/name.svg` for a single version. For a themed icon, add `name-light.svg` and `name-dark.svg` under `assets/` instead.
4. Run `bun run readme` to refresh the icon table. Commit the SVGs and README, not the generated Worker catalog.
5. Preview the icon alone and next to other icons. Check `theme=light` and `theme=dark` and confirm that omitting `theme` selects dark.

## Change the API

The Hono route lives in `src/index.ts`, SVG layout in `src/svg.ts`, and short names in `src/aliases.ts`. Keep existing embed URLs working. For a bug fix, include the failing query, expected rendering, and a regression test in `test/icons.test.ts`.

## Before opening a pull request

```sh
bun run check
bun run readme --check
bun run build
```

The last command bundles the Worker without publishing it. Include a sample request and screenshots for visual changes. Link the source and usage terms for new artwork. Maintainers handle Cloudflare deployments.

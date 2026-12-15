# Repoverse: architecture notes

Vue 3 (Composition API) + Vite + Tailwind v4. Static site, no backend. Deployed by Cloudflare Workers Builds from `main`.

## Layout

```text
src/
  data/
    catalog/*.js     # tool entries, one file per area; index.js merges them and defines categories + groups
    managers.js      # the 14 package managers: label, platform, icon, how a tool resolves to a package name
    presets.js       # curated tool sets
    repos.js         # vendor repo setup lines per tool id and manager
  lib/generator.js   # pure functions: selection → script / export formats
  store.js           # app state (refs + computed), persisted to localStorage "repoverse-state"
  components/
    layout/          # AppHeader (nav, theme), AppFooter
    os/              # OsSelector (Linux / macOS / Windows groups)
    tools/           # ToolsSection (grid, search, filters), ToolDetail modal, CustomPackages
    terminal/        # TerminalSection (format tabs, options, copy/download/share)
    presets/         # PresetStrip, PresetsView
    catalog/         # CatalogView (support matrix)
    about/           # AboutView (stats, FAQ)
tests/               # vitest: catalog integrity, generator output, mounted app
scripts/verify/      # package-name verifier used by CI, script dump for shellcheck
scripts/legacy/      # old Python helpers for the former single tools.js (not used any more)
```

## Rules

- Tool ids are stable: share links and saved state use them. Don't rename an id; `tests/legacy-ids.json` guards the old ones.
- The generator stays pure (no DOM, no store) so it can be tested and run from Node.
- Generated shell is POSIX `sh` and must pass shellcheck (`node scripts/verify/dump-scripts.mjs out && shellcheck -s sh out/*.sh`).
- Repo setup lines use `$SUDO`, never bare `sudo`.
- Views use hash routing: `#/`, `#/presets`, `#/catalog`, `#/about`.

# Repoverse

Set up a new machine with one command. Pick your OS and package manager, tick the tools you want, and Repoverse writes the install script for you.

**Live:** https://repoverse.yasinkaratoprak.com

## What it does

- **1,000+ tools** in 40 categories: browsers, messaging, media, office, dev tools, languages, containers, databases, modern CLI, and a large security set (recon, web, exploitation, AD, wireless, reversing, forensics, OSINT, blue team, local AI, science).
- **14 package managers:** `apt`, Kali `apt`, `dnf`, `pacman`, `yay` (AUR), `zypper`, `apk`, `nix`, `flatpak`, `snap`, Homebrew, `winget`, Scoop, Chocolatey.
- **Real scripts, not just a package list.** POSIX `sh`, shellcheck clean. They add vendor repos (Chrome, VS Code, Docker, Brave, Spotify…) before installing, bootstrap the manager when it's missing (yay, Homebrew, Scoop, Chocolatey, Flathub, nix), use `sudo` only when you aren't root, and can keep going when one package fails.
- **Export formats:** script, one-liner, plain list, Brewfile, `winget import` JSON, Chocolatey `packages.config`, NixOS `configuration.nix` snippet, Dockerfile, Ansible playbook.
- **20 presets:** Essentials, Privacy, Creator, Gamer, Student, Web dev, DevOps, Data science, Modern CLI, Local AI, Electronics & maker, Pentest, Bug bounty, AD red team, Reverse engineering, DFIR, OSINT, Wireless, Blue team, SOC & detection.
- **Custom packages:** anything that isn't in the catalog can be added by name per manager.
- **Catalog view:** a support matrix that shows which tool is available in which manager.
- **Share links:** `?os=pacman&tools=nmap,ffuf,burpsuite` restores the same selection.
- Dark and light theme, keyboard search (`/`), state saved in the browser. Everything runs client side.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # vitest: catalog, generator and UI tests
npm run build
```

## Adding a tool

Tools live in `src/data/catalog/<category>.js`. Each entry looks like this:

```js
{
  id: 'ripgrep', name: 'ripgrep', desc: 'Fast recursive grep',
  url: 'https://github.com/BurntSushi/ripgrep', tags: ['search', 'cli'],
  pkg: {
    apt: 'ripgrep', dnf: 'ripgrep', pacman: 'ripgrep', zypper: 'ripgrep', apk: 'ripgrep',
    nix: 'ripgrep', brew: 'ripgrep', winget: 'BurntSushi.ripgrep.MSVC',
    scoop: 'ripgrep', choco: 'ripgrep',
  },
}
```

- Leave a manager out when the tool isn't packaged there.
- `kali` is only needed when the Kali name differs from `apt` (Kali falls back to `apt`). `aur` is only needed when yay should install something that isn't in the official Arch repos.
- Formats: `brew: 'cask:firefox'` for casks, `brew: 'user/tap/formula'` for taps, `scoop: 'extras/vscode'` for buckets, `snap: 'code --classic'` for classic snaps.
- If a package needs a vendor repo, add the setup lines to `src/data/repos.js` under the tool's id.

Run `npm test` before opening a PR. The tests check ids, name formats, presets and every manager × format combination.

## Package name checks

`.github/workflows/verify-packages.yml` checks every package name against the real repositories (Ubuntu, Kali, Fedora, Arch, AUR, openSUSE, Alpine, nixpkgs, Homebrew, winget, Scoop, Chocolatey, Flathub, Snap Store). It runs when the catalog changes and once a week. Names that can't be found show up as an annotation on the run.

```bash
node scripts/verify/verify.mjs names brew       # names that would be checked
node scripts/verify/verify.mjs check brew       # check via the public API
```

## Deploy

Cloudflare Workers Builds deploys `main` automatically (`npm run build` then `wrangler deploy`). There's no server code; the site is static.

## Contact

Yasin Karatoprak · [contact@yasinkaratoprak.com](mailto:contact@yasinkaratoprak.com)

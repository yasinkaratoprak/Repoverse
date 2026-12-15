<script setup>
import { tools, managers, presets, categories, go } from '../../store.js'
import ManagerIcon from '../ui/ManagerIcon.vue'

const faq = [
  {
    q: 'Is it safe to run the generated script?',
    a: 'Read it first, it is plain text. Repoverse runs entirely in your browser, sends nothing to a server and only uses your distro\'s official package manager plus the vendor repositories it lists (Google, Microsoft, Brave, Spotify…). Custom package names are validated so a shared link cannot inject shell commands.',
  },
  {
    q: 'Why is a tool greyed out?',
    a: 'Your selected package manager does not carry it. Turn on "Show unavailable" to see where else it lives, or open its info panel for every package name. Selections are kept when you switch managers, and the script lists what it skipped.',
  },
  {
    q: 'What does "Keep going on errors" do?',
    a: 'Instead of one big install command that stops on the first unknown package, the script installs packages one by one and prints a list of the ones that failed at the end.',
  },
  {
    q: 'Kali vs. Ubuntu/Debian?',
    a: 'Both use apt, but Kali ships hundreds of security tools that are not in Ubuntu or Debian. Choose Kali to get those; everything else falls back to its Debian name.',
  },
  {
    q: 'pacman or yay?',
    a: 'pacman only uses the official Arch repositories. yay also builds from the AUR, so more tools become available. The script can install yay for you if it is missing.',
  },
  {
    q: 'Can I use this for Docker images, Ansible or NixOS?',
    a: 'Yes. Switch the output tab above the terminal: Dockerfile and Ansible are available for the Linux managers, plus Brewfile for Homebrew, a winget import JSON, Chocolatey packages.config and a NixOS configuration snippet.',
  },
  {
    q: 'Are package names verified?',
    a: 'Every name in the catalog is checked against the real package indexes (Ubuntu, Kali, Fedora, Arch, AUR, openSUSE, Alpine, nixpkgs, Homebrew, winget, Scoop, Chocolatey, Flathub and Snap) by an automated job in the repository. Repositories change, so if something breaks please report it.',
  },
  {
    q: 'A tool is missing.',
    a: 'Add it as a custom package below the tool grid, or open an issue / pull request. The catalog is a set of small JS files in src/data/catalog.',
  },
]
</script>

<template>
  <section class="mx-auto max-w-4xl">
    <div class="mb-10">
      <h2 class="text-3xl font-extrabold text-ui-text">One script for every machine.</h2>
      <p class="mt-3 text-sm leading-relaxed text-ui-text-muted">
        Repoverse turns a list of apps into a ready-to-run install script for your package manager.
        Pick an OS, tick your tools or start from a bundle, then copy, download or share the result.
        It is a static site: no accounts, no tracking, nothing leaves your browser.
      </p>
      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="s in [
          { n: tools.length, l: 'tools' },
          { n: managers.length, l: 'package managers' },
          { n: categories.length, l: 'categories' },
          { n: presets.length, l: 'bundles' },
        ]" :key="s.l" class="rounded-xl border border-ui-border bg-ui-card px-4 py-3">
          <div class="font-mono text-2xl font-bold text-ui-primary">{{ s.n }}</div>
          <div class="text-xs text-ui-text-muted">{{ s.l }}</div>
        </div>
      </div>
      <button @click="go('generator')" class="mt-6 cursor-pointer rounded-lg border border-ui-primary/50 bg-ui-primary/10 px-4 py-2 text-sm font-medium text-ui-primary transition hover:bg-ui-primary/20">
        Open the generator →
      </button>
    </div>

    <h3 class="mb-3 text-sm font-semibold uppercase tracking-widest text-ui-text-muted">Supported package managers</h3>
    <ul class="mb-10 grid gap-2 sm:grid-cols-2">
      <li v-for="m in managers" :key="m.id" class="flex items-start gap-3 rounded-xl border border-ui-border bg-ui-surface p-3">
        <ManagerIcon :manager="m" size="h-6 w-6 shrink-0" />
        <div>
          <p class="text-sm font-semibold text-ui-text">{{ m.label }} <span class="font-mono text-[11px] font-normal text-ui-text-muted">{{ m.short }}</span></p>
          <p class="text-xs text-ui-text-muted">{{ m.distros }}</p>
        </div>
      </li>
    </ul>

    <h3 class="mb-3 text-sm font-semibold uppercase tracking-widest text-ui-text-muted">FAQ</h3>
    <div class="divide-y divide-ui-border overflow-hidden rounded-xl border border-ui-border">
      <details v-for="item in faq" :key="item.q" class="group bg-ui-card">
        <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-ui-text">
          {{ item.q }}
          <span class="text-ui-text-muted transition group-open:rotate-45">+</span>
        </summary>
        <p class="px-4 pb-4 text-sm leading-relaxed text-ui-text-muted">{{ item.a }}</p>
      </details>
    </div>
  </section>
</template>

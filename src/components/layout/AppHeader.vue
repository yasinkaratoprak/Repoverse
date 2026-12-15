<script setup>
import { view, go, theme, toggleTheme, selectedTools } from '../../store.js'

const nav = [
  { id: 'generator', label: 'Generator' },
  { id: 'presets', label: 'Bundles' },
  { id: 'catalog', label: 'Catalog' },
  { id: 'about', label: 'About' },
]
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-ui-border bg-ui-bg/80 backdrop-blur-xl">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
      <button @click="go('generator')" class="flex cursor-pointer items-center gap-3 text-left">
        <span class="text-3xl text-ui-primary">📦</span>
        <div>
          <h1 class="font-mono text-xl font-extrabold tracking-tight text-ui-primary">
            REPOVERSE
          </h1>
          <p class="hidden text-xs text-ui-text-muted sm:block">Terminal Script Generator</p>
        </div>
      </button>

      <nav class="flex items-center gap-1" aria-label="Main">
        <button
          v-for="item in nav"
          :key="item.id"
          @click="go(item.id)"
          :aria-current="view === item.id ? 'page' : undefined"
          :class="[
            'relative cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm',
            view === item.id ? 'bg-ui-primary/10 text-ui-primary' : 'text-ui-text-muted hover:text-ui-text'
          ]"
        >
          {{ item.label }}
          <span
            v-if="item.id === 'generator' && view !== 'generator' && selectedTools.size"
            class="absolute -right-1 -top-1 rounded-full bg-ui-primary px-1.5 font-mono text-[9px] font-bold text-ui-bg"
          >{{ selectedTools.size }}</span>
        </button>
        <span class="mx-1 h-5 w-px bg-ui-border" />
        <button
          @click="toggleTheme"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          :title="theme === 'dark' ? 'Light theme' : 'Dark theme'"
          class="cursor-pointer rounded-lg p-1.5 text-ui-text-muted transition hover:text-ui-primary"
        >
          <svg v-if="theme === 'dark'" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="4" /><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
          </svg>
          <svg v-else class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        </button>
        <a
          href="https://github.com/yasinkaratoprak/repoverse"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Source on GitHub"
          class="rounded-lg p-1.5 text-ui-text-muted transition hover:text-ui-primary"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 00-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 016 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 011.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0012 .3"/></svg>
        </a>
      </nav>
    </div>
  </header>
</template>

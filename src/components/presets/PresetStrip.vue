<script setup>
import { presets, applyPreset, presetCoverage, isPresetApplied, go } from '../../store.js'
</script>

<template>
  <section class="mb-8">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-sm font-semibold uppercase tracking-widest text-ui-text-muted">Quick Start Bundles</h2>
      <button @click="go('presets')" class="cursor-pointer text-xs text-ui-info hover:underline">Browse all →</button>
    </div>
    <div class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 scrollbar-none">
      <button
        v-for="p in presets"
        :key="p.id"
        @click="applyPreset(p)"
        :title="p.desc"
        :class="[
          'shrink-0 cursor-pointer rounded-xl border px-3 py-2 text-left transition-all duration-300',
          isPresetApplied(p)
            ? 'border-ui-primary/60 bg-ui-primary/10'
            : 'border-ui-border bg-ui-surface hover:border-ui-primary/40 hover:bg-ui-card'
        ]"
      >
        <span class="block text-xs font-semibold text-ui-text">{{ p.emoji }} {{ p.name }}</span>
        <span class="font-mono text-[10px] text-ui-text-muted">
          +{{ presetCoverage(p).available }}/{{ presetCoverage(p).total }} tools
        </span>
      </button>
    </div>
  </section>
</template>

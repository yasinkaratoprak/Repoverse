<script setup>
import { presets, groups, applyPreset, presetCoverage, isPresetApplied, toolById, isSupported, currentOS, go } from '../../store.js'

const use = (p, replace) => { applyPreset(p, { replace }); go('generator') }
</script>

<template>
  <section>
    <div class="mb-8">
      <h2 class="text-2xl font-extrabold text-ui-text">Bundles</h2>
      <p class="mt-1 max-w-2xl text-sm text-ui-text-muted">
        Hand-picked tool sets for common setups. Counts show how many tools
        <span class="text-ui-primary">{{ currentOS.label }}</span> can install; the rest are skipped in the script.
      </p>
    </div>

    <div v-for="g in groups" :key="g.id" class="mb-10">
      <h3 class="mb-3 text-sm font-semibold uppercase tracking-widest text-ui-text-muted">{{ g.emoji }} {{ g.label }}</h3>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="p in presets.filter(x => x.group === g.id)"
          :key="p.id"
          :class="[
            'flex flex-col rounded-xl border p-5 transition',
            isPresetApplied(p) ? 'border-ui-primary/60 bg-ui-primary/5' : 'border-ui-border bg-ui-card'
          ]"
        >
          <div class="mb-2 flex items-start justify-between gap-2">
            <h4 class="text-base font-bold text-ui-text">{{ p.emoji }} {{ p.name }}</h4>
            <span class="shrink-0 font-mono text-[11px] text-ui-text-muted">{{ presetCoverage(p).available }}/{{ presetCoverage(p).total }}</span>
          </div>
          <p class="mb-3 text-xs text-ui-text-muted">{{ p.desc }}</p>
          <div class="mb-4 flex flex-wrap gap-1">
            <span
              v-for="id in p.tools"
              :key="id"
              :class="[
                'rounded border px-1.5 py-0.5 text-[10px]',
                isSupported(toolById[id]) ? 'border-ui-border text-ui-text' : 'border-dashed border-ui-border text-ui-text-muted line-through opacity-60'
              ]"
            >{{ toolById[id].name }}</span>
          </div>
          <div class="mt-auto flex gap-2">
            <button @click="use(p, false)" class="flex-1 cursor-pointer rounded-lg border border-ui-primary/50 bg-ui-primary/10 px-3 py-1.5 text-xs font-medium text-ui-primary transition hover:bg-ui-primary/20">
              Add to selection
            </button>
            <button @click="use(p, true)" class="cursor-pointer rounded-lg border border-ui-border px-3 py-1.5 text-xs text-ui-text-muted transition hover:text-ui-text">
              Use only this
            </button>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

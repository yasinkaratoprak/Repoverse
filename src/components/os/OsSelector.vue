<script setup>
import { managers, selectedOS, supportedCount, tools } from '../../store.js'
import { platformGroups } from '../../data/managers.js'
import ManagerIcon from '../ui/ManagerIcon.vue'
</script>

<template>
  <section class="mb-8">
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-sm font-semibold uppercase tracking-widest text-ui-text-muted">
        Select OS / Package Manager
      </h2>
      <p class="text-xs text-ui-text-muted">
        <span class="font-mono text-ui-primary">{{ supportedCount }}</span> / {{ tools.length }} tools available here
      </p>
    </div>

    <div class="grid gap-4 lg:grid-cols-[1fr_auto_auto]">
      <div v-for="group in platformGroups" :key="group.id" class="min-w-0">
        <p class="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-ui-text-muted/70">{{ group.label }}</p>
        <div
          :class="[
            'grid gap-2',
            group.id === 'linux' ? 'grid-cols-2 sm:grid-cols-5' : group.id === 'mac' ? 'grid-cols-2 lg:grid-cols-1' : 'grid-cols-3'
          ]"
        >
          <button
            v-for="os in managers.filter(m => m.platform === group.id)"
            :key="os.id"
            @click="selectedOS = os.id"
            :title="os.distros"
            :aria-pressed="selectedOS === os.id"
            :class="[
              'group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-all duration-300',
              selectedOS === os.id
                ? 'border-ui-primary bg-ui-primary/10 text-ui-primary shadow-sm'
                : 'border-ui-border bg-ui-surface text-ui-text-muted hover:border-ui-primary/40 hover:bg-ui-card'
            ]"
          >
            <ManagerIcon :manager="os" size="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
            <span class="text-center leading-tight">{{ os.label }}</span>
            <span
              v-if="selectedOS === os.id"
              class="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-ui-primary shadow-sm"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

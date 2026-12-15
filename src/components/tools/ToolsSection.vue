<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import {
  searchQuery, selectedCategory, selectedGroup, groups, visibleCategories, categoryCounts,
  filteredTools, toggleTool, selectedTools, isSupported, catColor, categoryLabel,
  selectAll, clearAll, showUnavailable, onlySelected, detailTool, currentOS,
  supportedManagers, resetFilters,
} from '../../store.js'
import CustomPackages from './CustomPackages.vue'

const searchInput = ref(null)
const PAGE = 90
const limit = ref(PAGE)

// "/" focuses search, Escape clears it
const onKey = (e) => {
  const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
  if (e.key === '/' && !typing) { e.preventDefault(); searchInput.value?.focus() }
  if (e.key === 'Escape' && document.activeElement === searchInput.value) { searchQuery.value = ''; searchInput.value.blur() }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const totalCount = () => Object.values(categoryCounts.value).reduce((a, b) => a + b, 0)
const pickGroup = (id) => { selectedGroup.value = id; selectedCategory.value = 'all'; limit.value = PAGE }
const pickCategory = (id) => { selectedCategory.value = id; limit.value = PAGE }
const altNames = (tool) => supportedManagers(tool).map(m => m.short).slice(0, 4).join(', ')
</script>

<template>
  <section class="min-w-0 lg:col-span-2">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-sm font-semibold uppercase tracking-widest text-ui-text-muted">
        Available Tools
      </h2>
      <div class="flex gap-2">
        <button @click="selectAll" class="cursor-pointer rounded-lg border border-ui-border bg-ui-surface px-3 py-1 text-xs text-ui-primary transition hover:bg-ui-card">
          Select Visible
        </button>
        <button @click="clearAll" class="cursor-pointer rounded-lg border border-ui-border bg-ui-surface px-3 py-1 text-xs text-ui-danger transition hover:bg-ui-card">
          Clear
        </button>
      </div>
    </div>

    <!-- Search Input -->
    <div class="relative mb-3">
      <svg class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ui-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        ref="searchInput"
        v-model="searchQuery"
        @input="limit = PAGE"
        type="search"
        aria-label="Search tools"
        placeholder="Search by name, tag or package name…"
        class="w-full rounded-xl border border-ui-border bg-ui-surface py-2.5 pl-10 pr-12 text-sm text-ui-text placeholder-ui-text-muted outline-none transition-all duration-300 focus:border-ui-primary/60 focus:shadow-sm"
      />
      <kbd class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-ui-border px-1.5 font-mono text-[10px] text-ui-text-muted">/</kbd>
    </div>

    <!-- Group tabs + toggles -->
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-1 rounded-xl border border-ui-border bg-ui-surface p-1">
        <button
          v-for="g in [{ id: 'all', label: 'All', emoji: '✨' }, ...groups]"
          :key="g.id"
          @click="pickGroup(g.id)"
          :class="[
            'cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition',
            selectedGroup === g.id ? 'bg-ui-primary/15 text-ui-primary' : 'text-ui-text-muted hover:text-ui-text'
          ]"
        >{{ g.emoji }} {{ g.label }}</button>
      </div>
      <div class="flex flex-wrap gap-3 text-xs text-ui-text-muted">
        <label class="flex cursor-pointer items-center gap-1.5 select-none">
          <input v-model="onlySelected" type="checkbox" class="accent-[var(--color-ui-primary)]" /> Selected only
        </label>
        <label class="flex cursor-pointer items-center gap-1.5 select-none" :title="`Also list tools that ${currentOS.short} does not carry`">
          <input v-model="showUnavailable" type="checkbox" class="accent-[var(--color-ui-primary)]" /> Show unavailable
        </label>
      </div>
    </div>

    <!-- Category Pills -->
    <div class="mb-5 flex flex-wrap gap-2">
      <button
        @click="pickCategory('all')"
        :class="[
          'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300',
          selectedCategory === 'all'
            ? 'border-ui-primary bg-ui-primary/15 text-ui-primary shadow-sm'
            : 'border-ui-border bg-ui-surface text-ui-text-muted hover:border-ui-primary/40 hover:text-ui-text'
        ]"
      >
        🏷️ All <span class="ml-1 font-mono opacity-60">{{ totalCount() }}</span>
      </button>
      <button
        v-for="cat in visibleCategories"
        :key="cat.id"
        @click="pickCategory(cat.id)"
        :class="[
          'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300',
          selectedCategory === cat.id
            ? 'border-ui-primary bg-ui-primary/15 text-ui-primary shadow-sm'
            : 'border-ui-border bg-ui-surface text-ui-text-muted hover:border-ui-primary/40 hover:text-ui-text'
        ]"
      >
        {{ cat.emoji }} {{ cat.label }} <span class="ml-1 font-mono opacity-60">{{ categoryCounts[cat.id] }}</span>
      </button>
    </div>

    <!-- Tool Cards Grid -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="tool in filteredTools.slice(0, limit)"
        :key="tool.id"
        role="button"
        :tabindex="isSupported(tool) || selectedTools.has(tool.id) ? 0 : -1"
        :aria-pressed="selectedTools.has(tool.id)"
        :aria-disabled="!isSupported(tool)"
        @click="toggleTool(tool)"
        @keydown.enter.prevent="toggleTool(tool)"
        @keydown.space.prevent="toggleTool(tool)"
        :class="[
          'group relative flex flex-col rounded-xl border p-4 outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ui-primary/60',
          !isSupported(tool)
            ? 'cursor-not-allowed border-dashed border-ui-border bg-ui-surface/40 opacity-55'
            : selectedTools.has(tool.id)
              ? 'cursor-pointer border-ui-primary/60 bg-ui-primary/8 shadow-sm'
              : 'cursor-pointer border-ui-border bg-ui-card hover:border-ui-primary/30 hover:bg-ui-hover'
        ]"
      >
        <!-- Checkbox indicator -->
        <div class="absolute right-3 top-3">
          <div
            :class="[
              'flex h-5 w-5 items-center justify-center rounded border transition-all',
              selectedTools.has(tool.id)
                ? 'border-ui-primary bg-ui-primary text-ui-bg'
                : 'border-ui-border bg-ui-surface'
            ]"
          >
            <svg v-if="selectedTools.has(tool.id)" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h3 class="mb-1 pr-7 text-sm font-bold text-ui-text">
          {{ tool.name }}
        </h3>
        <p class="mb-3 text-xs leading-relaxed text-ui-text-muted">
          {{ tool.desc }}
        </p>

        <div class="mt-auto flex items-center justify-between gap-2">
          <span :class="['cat-badge truncate text-[10px] font-bold uppercase tracking-wider', catColor(tool.category)]">
            {{ categoryLabel(tool.category) }}
          </span>
          <button
            @click.stop="detailTool = tool"
            @keydown.enter.stop
            @keydown.space.stop
            :aria-label="`Details for ${tool.name}`"
            class="shrink-0 cursor-pointer rounded-md border border-transparent px-1.5 py-0.5 font-mono text-[10px] text-ui-text-muted opacity-70 transition hover:border-ui-border hover:text-ui-info group-hover:opacity-100"
          >info ›</button>
        </div>
        <p v-if="!isSupported(tool)" class="mt-2 text-[10px] text-ui-warning">
          Not on {{ currentOS.short }}<template v-if="altNames(tool)"> · try {{ altNames(tool) }}</template>
        </p>
      </div>
    </div>

    <div v-if="filteredTools.length > limit" class="mt-4 flex justify-center">
      <button
        @click="limit += PAGE"
        class="cursor-pointer rounded-lg border border-ui-border bg-ui-surface px-4 py-2 text-xs text-ui-text-muted transition hover:border-ui-primary/40 hover:text-ui-primary"
      >
        Show more ({{ filteredTools.length - limit }} left)
      </button>
    </div>

    <!-- Empty state for search/filter -->
    <div v-if="filteredTools.length === 0" class="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-ui-border py-12 text-center">
      <span class="mb-2 text-3xl">🔍</span>
      <p class="text-sm text-ui-text-muted">No tools match your search or filter on {{ currentOS.label }}.</p>
      <div class="mt-3 flex gap-2">
        <button
          @click="resetFilters"
          class="cursor-pointer rounded-lg border border-ui-primary/40 bg-ui-primary/10 px-4 py-1.5 text-xs font-medium text-ui-primary transition hover:bg-ui-primary/20"
        >
          Clear Filters
        </button>
        <button
          v-if="!showUnavailable"
          @click="showUnavailable = true"
          class="cursor-pointer rounded-lg border border-ui-border px-4 py-1.5 text-xs font-medium text-ui-text-muted transition hover:text-ui-text"
        >
          Include unavailable
        </button>
      </div>
    </div>

    <CustomPackages class="mt-8" />
  </section>
</template>

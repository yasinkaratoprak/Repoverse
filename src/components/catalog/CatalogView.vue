<script setup>
import { ref, computed } from 'vue'
import { tools, managers, categories, categoryById, matchesQuery, detailTool, selectedOS } from '../../store.js'
import ManagerIcon from '../ui/ManagerIcon.vue'

const query = ref('')
const category = ref('all')
const PAGE = 120
const limit = ref(PAGE)

const rows = computed(() => tools.filter(t =>
  (category.value === 'all' || t.category === category.value) && matchesQuery(t, query.value.trim())
))

const coverage = computed(() => managers.map(m => ({
  manager: m,
  count: tools.filter(t => m.resolve(t)).length,
})))
</script>

<template>
  <section>
    <div class="mb-6">
      <h2 class="text-2xl font-extrabold text-ui-text">Support Matrix</h2>
      <p class="mt-1 max-w-2xl text-sm text-ui-text-muted">
        Every tool in the catalog and where you can install it. Hover a dot to see the exact package name; click a row for install commands.
      </p>
    </div>

    <!-- Coverage summary -->
    <div class="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      <button
        v-for="c in coverage"
        :key="c.manager.id"
        @click="selectedOS = c.manager.id"
        :class="[
          'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left transition',
          selectedOS === c.manager.id ? 'border-ui-primary/60 bg-ui-primary/10' : 'border-ui-border bg-ui-surface hover:bg-ui-card'
        ]"
      >
        <ManagerIcon :manager="c.manager" size="h-5 w-5 shrink-0" />
        <span class="min-w-0">
          <span class="block truncate text-[11px] text-ui-text">{{ c.manager.short }}</span>
          <span class="font-mono text-[10px] text-ui-text-muted">{{ c.count }} tools</span>
        </span>
      </button>
    </div>

    <div class="mb-4 flex flex-col gap-2 sm:flex-row">
      <input
        v-model="query"
        @input="limit = PAGE"
        type="search"
        aria-label="Filter catalog"
        placeholder="Filter by name, tag or package…"
        class="flex-1 rounded-xl border border-ui-border bg-ui-surface px-4 py-2 text-sm text-ui-text placeholder-ui-text-muted outline-none focus:border-ui-primary/60"
      />
      <select
        v-model="category"
        @change="limit = PAGE"
        aria-label="Category"
        class="rounded-xl border border-ui-border bg-ui-surface px-3 py-2 text-sm text-ui-text outline-none focus:border-ui-primary/60"
      >
        <option value="all">All categories ({{ tools.length }})</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.emoji }} {{ c.label }}</option>
      </select>
    </div>

    <div class="overflow-x-auto rounded-xl border border-ui-border">
      <table class="w-full min-w-[900px] border-collapse text-xs">
        <thead class="sticky top-0 bg-ui-surface">
          <tr>
            <th class="px-3 py-2 text-left font-semibold text-ui-text-muted">Tool</th>
            <th
              v-for="m in managers"
              :key="m.id"
              :class="['px-1 py-2 text-center font-mono text-[10px] font-medium', m.id === selectedOS ? 'text-ui-primary' : 'text-ui-text-muted']"
            >{{ m.id === 'kali' ? 'kali' : m.short }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="t in rows.slice(0, limit)"
            :key="t.id"
            @click="detailTool = t"
            class="cursor-pointer border-t border-ui-border bg-ui-card transition hover:bg-ui-hover"
          >
            <td class="px-3 py-1.5">
              <span class="font-semibold text-ui-text">{{ t.name }}</span>
              <span :class="['cat-badge ml-2 text-[9px] uppercase tracking-wider', categoryById[t.category]?.color]">{{ categoryById[t.category]?.label }}</span>
            </td>
            <td v-for="m in managers" :key="m.id" class="px-1 py-1.5 text-center">
              <span
                v-if="m.resolve(t)"
                :title="m.resolve(t)"
                :class="['inline-block h-2.5 w-2.5 rounded-full', m.id === selectedOS ? 'bg-ui-primary' : 'bg-ui-info/70']"
              />
              <span v-else class="text-ui-disabled">·</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="rows.length > limit" class="mt-4 flex justify-center">
      <button @click="limit += PAGE" class="cursor-pointer rounded-lg border border-ui-border bg-ui-surface px-4 py-2 text-xs text-ui-text-muted transition hover:text-ui-primary">
        Show more ({{ rows.length - limit }} left)
      </button>
    </div>
    <p v-if="!rows.length" class="mt-6 text-center text-sm text-ui-text-muted">No tools match.</p>
  </section>
</template>

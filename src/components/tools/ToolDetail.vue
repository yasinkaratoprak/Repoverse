<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { detailTool, managers, selectedOS, selectedTools, toggleTool, isSupported, catColor, categoryLabel } from '../../store.js'
import ManagerIcon from '../ui/ManagerIcon.vue'
import { generate } from '../../lib/generator.js'

const copiedId = ref(null)
const dialog = ref(null)

const close = () => { detailTool.value = null }
const onKey = (e) => { if (e.key === 'Escape') close() }

watch(detailTool, async (t) => {
  if (t) {
    window.addEventListener('keydown', onKey)
    await nextTick()
    dialog.value?.focus()
  } else {
    window.removeEventListener('keydown', onKey)
  }
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const oneLiner = (manager, tool) => generate({ manager, tools: [tool], format: 'oneliner', options: {} }).text.trim()

const copy = async (manager, tool) => {
  try {
    await navigator.clipboard.writeText(oneLiner(manager, tool))
    copiedId.value = manager.id
    setTimeout(() => { copiedId.value = null }, 1500)
  } catch { /* ignore */ }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="detailTool"
      class="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      @click.self="close"
    >
      <div
        ref="dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="detailTool.name"
        tabindex="-1"
        class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-ui-border bg-ui-surface p-6 shadow-2xl outline-none sm:rounded-2xl"
      >
        <div class="mb-4 flex items-start justify-between gap-4">
          <div class="min-w-0">
            <span :class="['cat-badge text-[10px] font-bold uppercase tracking-wider', catColor(detailTool.category)]">{{ categoryLabel(detailTool.category) }}</span>
            <h2 class="mt-1 text-xl font-extrabold text-ui-text">{{ detailTool.name }}</h2>
            <p class="mt-1 text-sm text-ui-text-muted">{{ detailTool.desc }}</p>
            <a
              v-if="detailTool.url"
              :href="detailTool.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 inline-block break-all font-mono text-xs text-ui-info hover:underline"
            >{{ detailTool.url.replace(/^https?:\/\//, '') }} ↗</a>
            <div v-if="detailTool.tags.length" class="mt-3 flex flex-wrap gap-1">
              <span v-for="tag in detailTool.tags" :key="tag" class="rounded border border-ui-border px-1.5 py-0.5 font-mono text-[10px] text-ui-text-muted">#{{ tag }}</span>
            </div>
          </div>
          <button @click="close" aria-label="Close" class="cursor-pointer rounded-lg border border-ui-border px-2 py-1 text-ui-text-muted transition hover:text-ui-text">✕</button>
        </div>

        <h3 class="mb-2 text-xs font-semibold uppercase tracking-widest text-ui-text-muted">Install commands</h3>
        <ul class="divide-y divide-ui-border overflow-hidden rounded-xl border border-ui-border">
          <li
            v-for="m in managers"
            :key="m.id"
            :class="['flex items-center gap-3 px-3 py-2', m.resolve(detailTool) ? 'bg-ui-card' : 'bg-ui-surface opacity-45']"
          >
            <ManagerIcon :manager="m" size="h-5 w-5 shrink-0" />
            <span :class="['w-24 shrink-0 text-xs', m.id === selectedOS ? 'font-bold text-ui-primary' : 'text-ui-text']">{{ m.short }}</span>
            <code class="min-w-0 flex-1 truncate font-mono text-[11px] text-ui-text-muted" :title="m.resolve(detailTool) ? oneLiner(m, detailTool) : ''">
              {{ m.resolve(detailTool) || '—' }}
            </code>
            <button
              v-if="m.resolve(detailTool)"
              @click="copy(m, detailTool)"
              class="shrink-0 cursor-pointer rounded-md border border-ui-border px-2 py-0.5 text-[10px] text-ui-text-muted transition hover:border-ui-primary/40 hover:text-ui-primary"
            >{{ copiedId === m.id ? 'copied' : 'copy cmd' }}</button>
          </li>
        </ul>

        <div class="mt-5 flex justify-end gap-2">
          <button
            v-if="isSupported(detailTool) || selectedTools.has(detailTool.id)"
            @click="toggleTool(detailTool)"
            :class="[
              'cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium transition',
              selectedTools.has(detailTool.id)
                ? 'border-ui-danger/50 text-ui-danger hover:bg-ui-danger/10'
                : 'border-ui-primary/50 bg-ui-primary/10 text-ui-primary hover:bg-ui-primary/20'
            ]"
          >{{ selectedTools.has(detailTool.id) ? 'Remove from selection' : 'Add to selection' }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

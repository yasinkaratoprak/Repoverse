<script setup>
import { ref } from 'vue'
import { currentCustom, addCustomPackages, removeCustomPackage, currentOS } from '../../store.js'

const input = ref('')
const error = ref('')

const add = () => {
  error.value = ''
  if (!input.value.trim()) return
  const { invalid } = addCustomPackages(input.value)
  if (invalid.length) error.value = `Ignored invalid name${invalid.length > 1 ? 's' : ''}: ${invalid.join(', ')}`
  input.value = ''
}
</script>

<template>
  <div class="rounded-xl border border-ui-border bg-ui-surface p-4">
    <div class="mb-1 flex items-center justify-between">
      <h3 class="text-xs font-semibold uppercase tracking-widest text-ui-text-muted">Custom packages</h3>
      <span class="font-mono text-[10px] text-ui-text-muted">{{ currentOS.short }}</span>
    </div>
    <p class="mb-3 text-xs text-ui-text-muted">
      Missing something? Add raw package names for <span class="text-ui-text">{{ currentOS.label }}</span>.
      <template v-if="currentOS.id === 'brew'">Prefix casks with <code class="font-mono text-ui-info">cask:</code>.</template>
      <template v-if="currentOS.id === 'scoop'">Use <code class="font-mono text-ui-info">extras/name</code> for bucket apps.</template>
    </p>
    <form @submit.prevent="add" class="flex gap-2">
      <input
        v-model="input"
        aria-label="Custom package names"
        placeholder="e.g. neofetch cowsay"
        maxlength="400"
        class="min-w-0 flex-1 rounded-lg border border-ui-border bg-ui-card px-3 py-2 font-mono text-xs text-ui-text placeholder-ui-text-muted outline-none focus:border-ui-primary/60"
      />
      <button type="submit" class="cursor-pointer rounded-lg border border-ui-primary/40 bg-ui-primary/10 px-3 py-2 text-xs font-medium text-ui-primary transition hover:bg-ui-primary/20">
        Add
      </button>
    </form>
    <p v-if="error" class="mt-2 text-[11px] text-ui-danger">{{ error }}</p>
    <div v-if="currentCustom.length" class="mt-3 flex flex-wrap gap-1.5">
      <span
        v-for="name in currentCustom"
        :key="name"
        class="inline-flex items-center gap-1 rounded-md border border-ui-border bg-ui-card px-2 py-1 font-mono text-[11px] text-ui-text"
      >
        {{ name }}
        <button @click="removeCustomPackage(name)" :aria-label="`Remove ${name}`" class="cursor-pointer text-ui-text-muted hover:text-ui-danger">×</button>
      </span>
    </div>
  </div>
</template>

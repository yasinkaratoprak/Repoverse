<script setup>
import { ref, computed } from 'vue'
import {
  selectedTools, selectedToolsList, toggleTool, output, currentOS, shareUrl,
  options, outputFormat, availableFormats, isSupported, currentCustom,
} from '../../store.js'

const showSelectedApps = ref(false)
const showOptions = ref(false)
const copied = ref(false)
const linkCopied = ref(false)
const copyFailed = ref(false)

const flash = (flag) => { flag.value = true; setTimeout(() => { flag.value = false }, 2000) }

const copyText = async (text, flag) => {
  try {
    await navigator.clipboard.writeText(text)
    flash(flag)
  } catch {
    flash(copyFailed)
  }
}

const copyScript = () => copyText(output.value.text, copied)
const copyShareLink = () => copyText(shareUrl.value, linkCopied)

const downloadScript = () => {
  const blob = new Blob([output.value.text], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = output.value.filename
  a.click()
  URL.revokeObjectURL(url)
}

const shellLabel = computed(() => {
  if (outputFormat.value !== 'script' && outputFormat.value !== 'oneliner') return output.value.filename
  return currentOS.value.platform === 'windows' ? 'powershell' : 'sh'
})

const runHint = computed(() => {
  if (outputFormat.value !== 'script') return null
  return currentOS.value.platform === 'windows'
    ? 'powershell -ExecutionPolicy Bypass -File .\\repoverse-install.ps1'
    : 'sh repoverse-install.sh'
})

const optionList = [
  { key: 'update', label: 'Refresh package index', hint: 'apt update, dnf makecache, brew update…' },
  { key: 'upgrade', label: 'Upgrade installed packages', hint: 'Runs a full system upgrade first' },
  { key: 'resilient', label: 'Keep going on errors', hint: 'Install one by one and list failures at the end' },
  { key: 'repos', label: 'Add third-party repos', hint: 'Chrome, VS Code, Brave, Spotify… on apt / dnf' },
  { key: 'bootstrap', label: 'Set up the manager', hint: 'Install yay, brew, scoop, choco or the Flathub remote if missing' },
  { key: 'comments', label: 'Comments', hint: 'Annotate the script' },
]

const skipped = computed(() => output.value.skipped)
const unsupportedSelected = computed(() => selectedToolsList.value.filter(t => !isSupported(t)))
const selectedCount = computed(() => selectedTools.value.size + currentCustom.value.length)
</script>

<template>
  <section class="min-w-0 lg:col-span-1">
    <div class="sticky top-24">

      <!-- Selected Apps Dropdown -->
      <div class="mb-4 overflow-hidden rounded-xl border border-ui-border bg-ui-surface">
        <button
          @click="showSelectedApps = !showSelectedApps"
          :aria-expanded="showSelectedApps"
          class="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium text-ui-text transition hover:bg-ui-card"
        >
          <div class="flex items-center gap-2">
            <span class="text-ui-primary">📦</span>
            <span>Selected Apps</span>
            <span class="rounded bg-ui-primary/20 px-2 py-0.5 text-xs text-ui-primary">{{ selectedTools.size }}</span>
            <span v-if="unsupportedSelected.length" class="rounded bg-ui-warning/15 px-2 py-0.5 text-xs text-ui-warning" :title="`Not available via ${currentOS.short}`">
              {{ unsupportedSelected.length }} skipped
            </span>
          </div>
          <svg :class="['h-4 w-4 transition-transform duration-300', showSelectedApps ? 'rotate-180' : '']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <div v-show="showSelectedApps" class="max-h-60 overflow-y-auto border-t border-ui-border bg-ui-card p-2">
          <div v-if="selectedToolsList.length === 0" class="p-4 text-center text-xs text-ui-text-muted">
            No apps selected yet.
          </div>
          <ul v-else class="flex flex-col gap-1">
            <li v-for="tool in selectedToolsList" :key="tool.id" class="flex items-center justify-between rounded p-2 text-xs transition-colors hover:bg-ui-surface">
              <div class="flex min-w-0 flex-col">
                <span :class="['truncate font-bold', isSupported(tool) ? 'text-ui-text' : 'text-ui-text-muted line-through']">{{ tool.name }}</span>
                <span class="text-[9px] uppercase tracking-wider text-ui-text-muted">
                  {{ isSupported(tool) ? tool.category : `not on ${currentOS.short}` }}
                </span>
              </div>
              <button @click="toggleTool(tool)" :aria-label="`Remove ${tool.name}`" class="cursor-pointer p-1 text-ui-danger transition hover:opacity-70">
                <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          </ul>
        </div>
      </div>

      <!-- Format tabs -->
      <div class="mb-2 flex gap-1 overflow-x-auto scrollbar-none">
        <button
          v-for="f in availableFormats"
          :key="f.id"
          @click="outputFormat = f.id"
          :class="[
            'shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition',
            outputFormat === f.id
              ? 'border-ui-primary/60 bg-ui-primary/10 text-ui-primary'
              : 'border-ui-border bg-ui-surface text-ui-text-muted hover:text-ui-text'
          ]"
        >{{ f.label }}</button>
      </div>

      <!-- Terminal chrome -->
      <div class="overflow-hidden rounded-xl border border-ui-border shadow-2xl shadow-black/40">
        <!-- Title bar -->
        <div class="flex items-center justify-between gap-2 border-b border-ui-border bg-ui-surface px-4 py-2.5">
          <div class="flex shrink-0 items-center gap-2">
            <span class="h-3 w-3 rounded-full bg-ui-danger/80" />
            <span class="h-3 w-3 rounded-full bg-yellow-500/80" />
            <span class="h-3 w-3 rounded-full bg-ui-primary/80" />
          </div>
          <span class="truncate font-mono text-xs text-ui-text-muted">
            {{ currentOS.short }} — {{ shellLabel }}
          </span>
          <div class="flex shrink-0 items-center gap-2">
            <button
              @click="downloadScript"
              :disabled="output.empty"
              :title="`Download ${output.filename}`"
              class="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ui-border bg-ui-card px-3 py-1 text-xs font-medium text-ui-text-muted transition-all duration-300 hover:border-ui-primary/40 hover:text-ui-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0 0l-4-4m4 4l4-4"/>
              </svg>
              <span class="hidden sm:inline">Download</span>
            </button>
            <button
              @click="copyScript"
              :class="[
                'flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-all duration-300',
                copied
                  ? 'border-ui-primary/60 bg-ui-primary/20 text-ui-primary'
                  : 'border-ui-border bg-ui-card text-ui-text-muted hover:border-ui-primary/40 hover:text-ui-primary'
              ]"
            >
              <svg v-if="!copied" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              <svg v-else class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
              </svg>
              {{ copied ? 'Copied!' : 'Copy' }}
            </button>
          </div>
        </div>
        <!-- Terminal body -->
        <div class="max-h-[62vh] min-h-[300px] overflow-auto bg-ui-terminal p-4 lg:min-h-[420px]">
          <pre class="whitespace-pre-wrap break-all font-mono text-[13px] leading-relaxed text-ui-terminal-text">{{ output.text }}</pre>
          <span class="mt-2 inline-block h-4 w-2 animate-pulse bg-ui-terminal-text/70" />
        </div>
      </div>

      <p v-if="copyFailed" class="mt-2 text-xs text-ui-danger">Copy failed — select the text and copy it manually.</p>
      <p v-if="runHint && !output.empty" class="mt-2 truncate font-mono text-[11px] text-ui-text-muted" :title="runHint">
        <span class="text-ui-info">$</span> {{ runHint }}
      </p>

      <!-- Options -->
      <div class="mt-3 overflow-hidden rounded-xl border border-ui-border bg-ui-surface">
        <button
          @click="showOptions = !showOptions"
          :aria-expanded="showOptions"
          class="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-medium text-ui-text-muted transition hover:text-ui-text"
        >
          <span>⚙️ Script options</span>
          <svg :class="['h-4 w-4 transition-transform duration-300', showOptions ? 'rotate-180' : '']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div v-show="showOptions" class="grid gap-2 border-t border-ui-border p-3">
          <label v-for="o in optionList" :key="o.key" class="flex cursor-pointer items-start gap-2 text-xs select-none">
            <input v-model="options[o.key]" type="checkbox" class="mt-0.5 accent-[var(--color-ui-primary)]" />
            <span>
              <span class="text-ui-text">{{ o.label }}</span>
              <span class="block text-[10px] text-ui-text-muted">{{ o.hint }}</span>
            </span>
          </label>
        </div>
      </div>

      <!-- Stats bar -->
      <div class="mt-3 flex items-center justify-between gap-2 rounded-lg border border-ui-border bg-ui-surface px-4 py-2 text-xs text-ui-text-muted">
        <span>
          {{ output.entries.length }} package{{ output.entries.length !== 1 ? 's' : '' }}
          <template v-if="skipped.length"> · <span class="text-ui-warning">{{ skipped.length }} skipped</span></template>
          <template v-else-if="selectedCount && !output.entries.length"> · nothing installable</template>
        </span>
        <button
          @click="copyShareLink"
          :class="[
            'flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1 font-medium transition-all duration-300',
            linkCopied
              ? 'border-ui-primary/60 bg-ui-primary/20 text-ui-primary'
              : 'border-ui-border bg-ui-card text-ui-text-muted hover:border-ui-primary/40 hover:text-ui-primary'
          ]"
        >
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
          </svg>
          {{ linkCopied ? 'Link copied!' : 'Share' }}
        </button>
      </div>
    </div>
  </section>
</template>

import { ref, computed, watch } from 'vue'
import { tools as catalog, categories, categoryById, groups, toolById } from './data/catalog/index.js'
import { managers, managerById } from './data/managers.js'
import { presets } from './data/presets.js'
import { generate, defaultOptions, formatsFor, isValidPackageName } from './lib/generator.js'

export { categories, categoryById, groups, managers, managerById, presets, toolById }

// ============================================================
// Persistence & shared links
// ============================================================
const STORAGE_KEY = 'repoverse-state'

const loadState = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} } catch { return {} }
}
const saved = loadState()

const parseList = (value) => (value || '').split(',').map(s => s.trim()).filter(Boolean)

// A shared link (?os=apt&tools=a,b&custom=x) overrides the locally saved state
const urlParams = new URLSearchParams(window.location.search)
const sharedLink = urlParams.has('os') || urlParams.has('tools') || urlParams.has('custom')
const urlOS = managerById[urlParams.get('os')] ? urlParams.get('os') : null
const urlTools = parseList(urlParams.get('tools')).filter(id => toolById[id])
const urlCustom = parseList(urlParams.get('custom')).filter(isValidPackageName).slice(0, 50)
if (sharedLink) {
  // Strip the query so a later refresh keeps the user's own edits
  history.replaceState(null, '', window.location.pathname + window.location.hash)
}

// ============================================================
// State
// ============================================================
export const tools = catalog
export const selectedOS = ref(urlOS || (managerById[saved.os] ? saved.os : 'apt'))
export const selectedTools = ref(new Set(
  sharedLink ? urlTools : (Array.isArray(saved.tools) ? saved.tools.filter(id => toolById[id]) : [])
))
const savedCustom = saved.custom && typeof saved.custom === 'object' ? saved.custom : {}
export const customPackages = ref(Object.fromEntries(
  Object.entries(savedCustom)
    .filter(([k, v]) => managerById[k] && Array.isArray(v))
    .map(([k, v]) => [k, v.filter(isValidPackageName)])
))
if (sharedLink && urlCustom.length) customPackages.value[selectedOS.value] = urlCustom

export const options = ref({ ...defaultOptions, ...(saved.options || {}) })
export const outputFormat = ref('script')
export const theme = ref(saved.theme === 'light' ? 'light' : 'dark')

export const searchQuery = ref('')
export const selectedCategory = ref('all')
export const selectedGroup = ref('all')
export const showUnavailable = ref(false)
export const onlySelected = ref(false)
export const detailTool = ref(null)

watch([selectedOS, selectedTools, customPackages, options, theme], () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      os: selectedOS.value,
      tools: [...selectedTools.value],
      custom: customPackages.value,
      options: options.value,
      theme: theme.value,
    }))
  } catch { /* storage unavailable (private mode etc.) */ }
}, { deep: true })

watch(theme, (t) => { document.documentElement.dataset.theme = t }, { immediate: true })

// ============================================================
// Routing (hash based, works on any static host)
// ============================================================
const VIEWS = ['generator', 'presets', 'catalog', 'about']
const viewFromHash = () => {
  const v = window.location.hash.replace(/^#\/?/, '')
  return VIEWS.includes(v) ? v : 'generator'
}
export const view = ref(viewFromHash())
window.addEventListener('hashchange', () => { view.value = viewFromHash() })
export const go = (v) => {
  window.location.hash = v === 'generator' ? '' : `/${v}`
  if (v === 'generator') history.replaceState(null, '', window.location.pathname)
  view.value = v
  window.scrollTo({ top: 0 })
}

// ============================================================
// Derived state
// ============================================================
export const currentOS = computed(() => managerById[selectedOS.value])
export const isSupportedOn = (tool, managerId) => Boolean(managerById[managerId].resolve(tool))
export const isSupported = (tool) => isSupportedOn(tool, selectedOS.value)
export const packageName = (tool, managerId = selectedOS.value) => managerById[managerId].resolve(tool)
export const supportedManagers = (tool) => managers.filter(m => m.resolve(tool))

export const catColor = (cat) => categoryById[cat]?.color || 'text-ui-text-muted'
export const categoryLabel = (cat) => {
  const c = categoryById[cat]
  return c ? `${c.emoji} ${c.label}` : cat
}

const normalize = (s) => s.toLowerCase()

export const matchesQuery = (tool, query) => {
  if (!query) return true
  const q = normalize(query)
  return normalize(tool.name).includes(q)
    || normalize(tool.desc).includes(q)
    || tool.id.toLowerCase().includes(q)
    || tool.tags.some(t => t.includes(q))
    || (categoryById[tool.category]?.label || '').toLowerCase().includes(q)
    || Object.values(tool.pkg).some(p => p && p.toLowerCase().includes(q))
}

// Everything except the category filter, so category pills can show counts
const baseFiltered = computed(() => {
  const q = searchQuery.value.trim()
  return tools.filter(t =>
    (showUnavailable.value || isSupported(t))
    && (!onlySelected.value || selectedTools.value.has(t.id))
    && (selectedGroup.value === 'all' || categoryById[t.category]?.group === selectedGroup.value)
    && matchesQuery(t, q)
  )
})

export const categoryCounts = computed(() => {
  const counts = {}
  for (const t of baseFiltered.value) counts[t.category] = (counts[t.category] || 0) + 1
  return counts
})

export const visibleCategories = computed(() =>
  categories.filter(c => (selectedGroup.value === 'all' || c.group === selectedGroup.value) && categoryCounts.value[c.id])
)

export const filteredTools = computed(() =>
  selectedCategory.value === 'all'
    ? baseFiltered.value
    : baseFiltered.value.filter(t => t.category === selectedCategory.value)
)

export const supportedCount = computed(() => tools.filter(isSupported).length)

export const selectedToolsList = computed(() => tools.filter(t => selectedTools.value.has(t.id)))
export const currentCustom = computed(() => customPackages.value[selectedOS.value] || [])

// ============================================================
// Actions
// ============================================================
const commitSelection = (set) => { selectedTools.value = new Set(set) }

export const toggleTool = (tool) => {
  const set = new Set(selectedTools.value)
  if (set.has(tool.id)) set.delete(tool.id)
  else if (isSupported(tool)) set.add(tool.id)
  else return
  commitSelection(set)
}

export const selectAll = () => {
  const set = new Set(selectedTools.value)
  filteredTools.value.forEach(t => { if (isSupported(t)) set.add(t.id) })
  commitSelection(set)
}

export const clearAll = () => {
  commitSelection([])
  customPackages.value = { ...customPackages.value, [selectedOS.value]: [] }
}

export const applyPreset = (preset, { replace = false } = {}) => {
  const set = replace ? new Set() : new Set(selectedTools.value)
  preset.tools.forEach(id => set.add(id))
  commitSelection(set)
}

export const presetCoverage = (preset) => {
  const available = preset.tools.filter(id => isSupported(toolById[id])).length
  return { available, total: preset.tools.length }
}

export const isPresetApplied = (preset) => preset.tools.every(id => selectedTools.value.has(id))

export const addCustomPackages = (input) => {
  const names = input.split(/[\s,]+/).map(s => s.trim()).filter(Boolean)
  const valid = names.filter(isValidPackageName)
  const invalid = names.filter(n => !isValidPackageName(n))
  const list = [...new Set([...currentCustom.value, ...valid])].slice(0, 50)
  customPackages.value = { ...customPackages.value, [selectedOS.value]: list }
  return { added: valid.length, invalid }
}

export const removeCustomPackage = (name) => {
  customPackages.value = {
    ...customPackages.value,
    [selectedOS.value]: currentCustom.value.filter(n => n !== name),
  }
}

export const resetFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  selectedGroup.value = 'all'
  onlySelected.value = false
}

export const toggleTheme = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark' }

// ============================================================
// Output
// ============================================================
export const availableFormats = computed(() => formatsFor(currentOS.value))

watch(selectedOS, () => {
  if (!availableFormats.value.some(f => f.id === outputFormat.value)) outputFormat.value = 'script'
})

export const output = computed(() => generate({
  manager: currentOS.value,
  tools: selectedToolsList.value,
  custom: currentCustom.value,
  options: options.value,
  format: outputFormat.value,
}))

export const scriptOutput = computed(() => output.value.text)

export const shareUrl = computed(() => {
  const params = new URLSearchParams({ os: selectedOS.value })
  if (selectedTools.value.size) params.set('tools', [...selectedTools.value].join(','))
  if (currentCustom.value.length) params.set('custom', currentCustom.value.join(','))
  return `${window.location.origin}${window.location.pathname}?${params.toString().replace(/%2C/g, ',')}`
})

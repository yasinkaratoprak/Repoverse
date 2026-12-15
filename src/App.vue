<script setup>
import { view } from './store.js'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import OsSelector from './components/os/OsSelector.vue'
import PresetStrip from './components/presets/PresetStrip.vue'
import ToolsSection from './components/tools/ToolsSection.vue'
import ToolDetail from './components/tools/ToolDetail.vue'
import TerminalSection from './components/terminal/TerminalSection.vue'
import PresetsView from './components/presets/PresetsView.vue'
import CatalogView from './components/catalog/CatalogView.vue'
import AboutView from './components/about/AboutView.vue'
</script>

<template>
  <div class="min-h-screen bg-ui-bg text-ui-text">
    <AppHeader />

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <template v-if="view === 'generator'">
        <OsSelector />
        <PresetStrip />
        <div class="grid gap-8 lg:grid-cols-3">
          <ToolsSection />
          <TerminalSection />
        </div>
      </template>
      <PresetsView v-else-if="view === 'presets'" />
      <CatalogView v-else-if="view === 'catalog'" />
      <AboutView v-else />
    </main>

    <AppFooter />
    <ToolDetail />
  </div>
</template>

<script setup>
import { tools, managers, go } from '../../store.js'
</script>

<template>
  <footer class="mt-16 flex flex-col items-center justify-center gap-2 border-t border-ui-border bg-ui-surface/50 py-6 text-center text-xs text-ui-text-muted">
    <p>REPOVERSE © {{ new Date().getFullYear() }} — Built for developers & cybersecurity professionals</p>
    <p class="font-mono text-[11px]">{{ tools.length }} tools · {{ managers.length }} package managers · runs 100% in your browser</p>
    <p>
      For bugs, requests, and suggestions: <a href="mailto:contact@yasinkaratoprak.com" class="font-semibold text-ui-primary transition-all hover:underline">contact@yasinkaratoprak.com</a>
      · <button @click="go('about')" class="cursor-pointer font-semibold text-ui-primary hover:underline">FAQ</button>
    </p>
  </footer>
</template>

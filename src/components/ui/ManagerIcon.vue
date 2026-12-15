<script setup>
// Renders a package manager logo: bundled PNG, a Simple Icons SVG path, or a monogram.
defineProps({ manager: { type: Object, required: true }, size: { type: String, default: 'h-8 w-8' } })
</script>

<template>
  <img v-if="manager.img" :src="manager.img" :alt="manager.label" :class="[size, 'object-contain']" loading="lazy" />
  <svg v-else-if="manager.icon" :class="size" viewBox="0 0 24 24" role="img" :aria-label="manager.label">
    <path :d="manager.icon.path" :fill="`#${manager.icon.hex}`" />
  </svg>
  <span
    v-else
    :class="[size, 'flex items-center justify-center rounded-lg bg-ui-info/15 font-mono text-base font-bold text-ui-info']"
    :aria-label="manager.label"
  >{{ manager.monogram }}</span>
</template>

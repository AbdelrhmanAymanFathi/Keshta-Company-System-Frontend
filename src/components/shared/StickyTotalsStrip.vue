<template>
  <div
    :class="[
      'sticky top-0 z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-b border-border bg-white/90 backdrop-blur-sm backdrop-filter',
      stickyClass,
    ]"
    :aria-label="ariaLabel"
  >
    <div v-if="count != null" class="min-w-0 flex items-center gap-2 text-sm theme-text-secondary">
      <span>{{ countLabel }}</span>
      <span class="font-semibold theme-text-primary truncate">{{ count }}</span>
    </div>

    <div class="min-w-0 flex items-center gap-2 text-sm">
      <span class="theme-text-secondary">{{ label }}:</span>
      <span class="font-semibold theme-text-primary truncate">{{ total }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StickyTotalsStrip',
  props: {
    label: { type: String, required: true },
    total: { type: [String, Number], required: true },
    count: { type: [String, Number], required: false },
    countLabel: { type: String, default: 'rows' },
    ariaLabel: { type: String, default: 'Totals' },
    stickyClass: { type: String, default: '' }
  }
}
</script>

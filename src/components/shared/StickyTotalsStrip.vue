<template>
  <div
    :class="[
      sticky ? 'sticky top-0' : '',
      'theme-dashboard-bg-soft z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-b border-border',
      stickyClass,
    ]"
    :aria-label="ariaLabel || 'Totals'"
  >
    <div v-if="count != null" class="min-w-0 flex items-center gap-2 text-sm theme-text-secondary">
      <span>{{ countLabel }}</span>
      <span class="font-semibold theme-text-primary truncate">{{ count }}</span>
    </div>

    <div class="min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
      <template v-for="item in items" :key="item.label">
        <div class="flex items-center gap-2 text-sm">
          <span class="theme-text-secondary">{{ item.label }}:</span>
          <span class="font-semibold theme-text-primary truncate">{{ item.value }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StickyTotalsStrip',
  props: {
    // Array of { label, value } rows to render, e.g. subtotal / discount / grand total.
    values: { type: Array, default: () => [] },
    // Legacy single total.
    total: { type: [String, Number], default: '' },
    label: { type: String, default: 'Total' },
    count: { type: [String, Number], required: false },
    countLabel: { type: String, default: 'rows' },
    ariaLabel: { type: String, default: 'Totals' },
    sticky: { type: Boolean, default: true },
    stickyClass: { type: String, default: '' }
  },
  computed: {
    items() {
      if (this.values.length) return this.values
      if (this.total !== '' && this.total !== undefined) {
        return [{ label: this.label, value: this.total }]
      }
      return []
    }
  }
}
</script>

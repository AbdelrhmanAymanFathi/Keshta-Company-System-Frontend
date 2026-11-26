// Shared behavior for multi-row entry tables with a pinned totals strip.
//
// Copies the Expenses step-2 pattern: the totals/summary strip stays pinned and
// fully visible at the top of the table area, the table body scrolls in its own
// container, and the focused field is always scrolled into view so typed text
// never disappears behind the sticky strip or below the fold.
//
// Usage in a modal:
//
//   const { scrollContainerClass, stickyTotalsClass, fieldScrollClass,
//           scrollFieldIntoView } = useStickyTotals()
//
//   <div :class="scrollContainerClass" @focusin="scrollFieldIntoView($event)">
//     <table ...>
//       <thead class="sticky top-0 ...">
//     </table>
//   </div>
//   <StickyTotalsStrip :label="totalLabel" :total="totalAmountDisplay" />
//
//   <input :class="[fieldClass, fieldScrollClass]" ... />
import { useEntryRow } from './useEntryRow'

const SCROLL_CONTAINER_CLASS =
  'overflow-x-auto overflow-y-auto rounded-xl border border-gray-200 max-h-[calc(100vh-30rem)]'

const STICKY_TOTALS_CLASS =
  'sticky top-0 z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-b border-border bg-white/90 backdrop-blur-sm backdrop-filter'

const FIELD_SCROLL_CLASS = 'scroll-mb-[8rem]'

export function useStickyTotals() {
  const { scrollFieldIntoView } = useEntryRow()

  return {
    scrollContainerClass: SCROLL_CONTAINER_CLASS,
    stickyTotalsClass: STICKY_TOTALS_CLASS,
    fieldScrollClass: FIELD_SCROLL_CLASS,
    scrollFieldIntoView,
  }
}

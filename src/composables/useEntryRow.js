// Shared helpers for multi-row entry tables (supplies, transport, extracts,
// payments, expenses, treasury, equipment logs).
//
// Provides:
// - scrollFieldIntoView(el): scroll a focused field into view with block:'nearest'
//   so it never disappears behind a sticky totals bar or below the fold.
// - focusRowFirstField(rowEl): focus the first editable field of a row after it
//   has rendered (nextTick + requestAnimationFrame), used so a new row created
//   with Tab gets focus in ONE tab.
import { nextTick } from 'vue'

const FIELD_SELECTOR =
  'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)'

export function useEntryRow() {
  const scrollFieldIntoView = (el) => {
    if (!(el instanceof HTMLElement)) return
    nextTick(() => {
      requestAnimationFrame(() => {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
      })
    })
  }

  const focusRowFirstField = (rowEl) => {
    if (!rowEl) return
    nextTick(() => {
      requestAnimationFrame(() => {
        const input = rowEl.querySelector(FIELD_SELECTOR)
        if (input) input.focus({ preventScroll: true })
      })
    })
  }

  const firstFieldInContainer = (container) => {
    if (!container) return null
    return container.querySelector(FIELD_SELECTOR)
  }

  return { scrollFieldIntoView, focusRowFirstField, firstFieldInContainer, FIELD_SELECTOR }
}

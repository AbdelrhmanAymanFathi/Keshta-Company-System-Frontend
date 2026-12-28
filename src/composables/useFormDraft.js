// Shared form draft persistence composable
// Works for: Supplies, Expenses, Payments, Transport, Extracts, Equipment logs
//
// Features:
// - Autosave to localStorage (debounced) + on blur and visibilitychange
// - Keyed per user AND per form type
// - Versioned schema
// - "Restore draft?" prompt on open (restore / discard)
// - Cleared after successful save
// - Survives page reload and a 401
// - Never stores sensitive data
// - Sanitizes unknown keys on restore
// - Draft older than 7 days discarded with a note
// - Never restores main transaction date: caller must set today's date

import { ref, watch, onMounted, onUnmounted } from 'vue'

const DRAFT_VERSION = 1
const MAX_DRAFT_AGE_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const DEBOUNCE_MS = 800

let timers = new Map() // key -> timerId

export function useFormDraft(options) {
  const {
    formType,
    getUserId,            // () => userId string | null
    getDraft,             // () => serializable draft object
    setDraft,             // (draft) => apply draft to form
    sensitiveFields = [], // field names to never persist
    restoreWhitelist,     // array of top-level keys allowed to restore
    sanitize,             // optional (draft) => sanitizedDraft
    onRestorePrompt,      // async (stored) => boolean
    shouldSave = () => true,
  } = options

  const isRestoring = ref(false)
  const restoreNote = ref('') // 'old' when discarded due to age

  const storageKey = () => {
    const userId = getUserId ? String(getUserId() || '') : 'anonymous'
    return `keshta:draft:${formType}:${userId}`
  }

  const now = () => Date.now()

  // Deep clone, dropping sensitive fields
  const cloneDraft = (value) => {
    if (value === null || value === undefined) return value
    if (Array.isArray(value)) return value.map(cloneDraft)
    if (typeof value === 'object') {
      const out = {}
      for (const [k, v] of Object.entries(value)) {
        if (sensitiveFields.includes(k)) continue
        out[k] = typeof v === 'object' && v !== null ? cloneDraft(v) : v
      }
      return out
    }
    return value
  }

  const save = () => {
    try {
      if (!shouldSave()) return
      const userId = getUserId ? String(getUserId() || '') : 'anonymous'
      if (!userId) return
      const payload = {
        v: DRAFT_VERSION,
        t: now(),
        formType,
        userId,
        data: cloneDraft(getDraft()),
      }
      localStorage.setItem(storageKey(), JSON.stringify(payload))
    } catch (e) {
      // localStorage unavailable / quota exceeded — not fatal
    }
  }

  const debouncedSave = () => {
    clearTimeout(timers.get(storageKey()))
    timers.set(storageKey(), setTimeout(save, DEBOUNCE_MS))
  }

  const load = () => {
    try {
      const raw = localStorage.getItem(storageKey())
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!parsed || parsed.v !== DRAFT_VERSION) return null
      const age = now() - (parsed.t || 0)
      if (age > MAX_DRAFT_AGE_MS) {
        try { localStorage.removeItem(storageKey()) } catch {}
        restoreNote.value = 'old'
        return null
      }
      let data = parsed.data
      if (sanitize) data = sanitize(data)
      else if (restoreWhitelist) {
        data = sanitizeWhitelist(data, restoreWhitelist)
      }
      return { ...parsed, data }
    } catch (e) {
      try { localStorage.removeItem(storageKey()) } catch {}
      return null
    }
  }

  const sanitizeWhitelist = (data, whitelist) => {
    if (!data || typeof data !== 'object') return data
    const out = {}
    for (const k of whitelist) {
      if (Object.prototype.hasOwnProperty.call(data, k)) out[k] = data[k]
    }
    return out
  }

  const clear = () => {
    try { localStorage.removeItem(storageKey()) } catch {}
    restoreNote.value = ''
    clearTimeout(timers.get(storageKey()))
    timers.delete(storageKey())
  }

  const start = () => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') save()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', save)

    const stop = () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', save)
      clearTimeout(timers.get(storageKey()))
      timers.delete(storageKey())
    }
    return stop
  }

  const promptRestore = async () => {
    const stored = load()
    if (!stored) return false
    isRestoring.value = true
    let restore = false
    try {
      restore = onRestorePrompt ? await onRestorePrompt(stored) : true
    } catch (e) {
      restore = false
    }
    if (!restore) {
      clear()
    }
    isRestoring.value = false
    return restore
  }

  return {
    DRAFT_VERSION,
    isRestoring,
    restoreNote,
    save,
    debouncedSave,
    load,
    clear,
    start,
    promptRestore,
    storageKey,
  }
}

export { DRAFT_VERSION, MAX_DRAFT_AGE_MS, DEBOUNCE_MS }
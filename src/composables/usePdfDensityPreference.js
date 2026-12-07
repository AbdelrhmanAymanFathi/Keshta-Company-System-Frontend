import { ref } from 'vue'
import { getUserPreference, saveUserPreference } from '@/api'

// Per-user preference for PDF report text density.
// Values: 'compact' (previous fit-to-width), 'readable' (default, >=9pt),
// 'large' (>=11pt, fewer rows per page).
const KEY = 'pdfDensity'

export const pdfDensity = ref('readable')
export const pdfDensityPreferenceLoaded = ref(false)

let everLoaded = false

export async function loadPdfDensityPreference() {
  if (everLoaded) return pdfDensity.value
  everLoaded = true
  try {
    const res = await getUserPreference(KEY)
    const value = res?.data?.value
    if (value === 'compact' || value === 'readable' || value === 'large') {
      pdfDensity.value = value
    }
  } catch (e) {
    pdfDensity.value = 'readable'
  }
  pdfDensityPreferenceLoaded.value = true
  return pdfDensity.value
}

export async function setPdfDensityPreference(value) {
  pdfDensity.value = value
  pdfDensityPreferenceLoaded.value = true
  everLoaded = true
  try {
    await saveUserPreference(KEY, pdfDensity.value)
  } catch (e) {
    // Persistence is best-effort; the toggle still applies for this session.
  }
  return pdfDensity.value
}

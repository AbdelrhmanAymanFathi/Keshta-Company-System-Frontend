import { ref } from 'vue'
import { getUserPreference, saveUserPreference } from '@/api'

// Shared per-user preference used by the contractor statement and the supplies
// report. Reports default to showing the vehicle number.
const KEY = 'showVehicleNumber'

export const showVehicleNumber = ref(true)
export const vehicleNumberPreferenceLoaded = ref(false)

let everLoaded = false

export async function loadVehicleNumberPreference() {
  if (everLoaded) return showVehicleNumber.value
  everLoaded = true
  try {
    const res = await getUserPreference(KEY)
    const value = res?.data?.value
    showVehicleNumber.value = value !== false && value !== 'false'
  } catch (e) {
    showVehicleNumber.value = true
  }
  vehicleNumberPreferenceLoaded.value = true
  return showVehicleNumber.value
}

export async function setVehicleNumberPreference(value) {
  showVehicleNumber.value = !!value
  vehicleNumberPreferenceLoaded.value = true
  everLoaded = true
  try {
    await saveUserPreference(KEY, showVehicleNumber.value)
  } catch (e) {
    // Persistence is best-effort; the toggle still applies for this session.
  }
  return showVehicleNumber.value
}

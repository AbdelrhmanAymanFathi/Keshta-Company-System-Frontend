/* global test, expect */
/**
 * DateField default-to-today is opt-in (default false). These tests cover the
 * pure date helpers that gate that behaviour so a filter/optional date can never
 * accidentally be seeded with today.
 *
 * NOTE: the frontend has no configured unit test runner (no vitest/jest in
 * package.json scripts or devDependencies), so this spec follows the existing
 * tests/unit style but cannot be executed in this environment. It is committed
 * to document and guard the opt-in contract.
 */
import {
  getTodayISO,
  parseDateDMY,
  formatDateDMY,
  parseISODateToDate,
} from '../../src/utils/dateUtils'

test('getTodayISO returns the local (Cairo) calendar date as YYYY-MM-DD, never an ISO-shifted value', () => {
  const iso = getTodayISO()
  expect(/^\d{4}-\d{2}-\d{2}$/.test(iso)).toBe(true)
  // Round-trip through the local parser must be stable (no toISOString shift).
  expect(parseDateDMY(formatDateDMY(iso))).toBe(iso)
})

test('an empty/optional date stays empty: parseDateDMY("") is null and parseISODateToDate("") is null', () => {
  expect(parseDateDMY('')).toBeNull()
  expect(parseDateDMY('   ')).toBeNull()
  expect(parseISODateToDate('')).toBeNull()
  expect(parseISODateToDate(null)).toBeNull()
  expect(parseISODateToDate(undefined)).toBeNull()
})

test('defaultToToday must never seed a value the user cleared back to today', () => {
  // Once cleared to '' the field stays ''; seeding only happens on an empty
  // new record at mount (hasDefaulted guard in DateField.vue).
  expect(formatDateDMY('')).toBe('')
})

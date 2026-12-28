<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'">
    <teleport to="body">
      <transition name="kc-modal">
        <div
          v-if="isVisible"
          class="fixed inset-0 z-[var(--layout-z-modal,200)] flex items-center justify-center overflow-hidden bg-black/60 p-4"
          :dir="isRTL ? 'rtl' : 'ltr'"
          @click.self="closeModal"
        >
          <div v-modal-focus="{ onEscape: closeModal }" class="kc-modal-panel flex max-h-[95vh] w-full max-w-[95vw] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div class="flex items-center justify-between border-b theme-dashboard-bg-soft px-6 py-4">
              <h2 class="text-2xl font-bold theme-heading theme-text-primary">
                {{ currentStep === 1 ? modalTitleComputed : enterPaymentTitle }}
              </h2>
              <ShadcnButton variant="outline" size="native"
                type="button"
                class="theme-caption hover:theme-text-secondary focus:outline-none"
                aria-label="Close"
                @click="closeModal"
              >
                &times;
              </ShadcnButton>
            </div>

            <div class="modal-body-container relative flex min-h-0 flex-1 flex-col overflow-y-auto p-2 sm:p-4">
              <div v-if="currentStep === 1" class="w-full">
                <h3 class="mb-8 text-center text-lg font-bold text-gray-800">
                  {{ step1Title }}
                </h3>

                <div class="mx-auto max-w-6xl">
                  <div class="grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-5">
                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-gray-700">
                        {{ siteLabel }}
                      </label>
                      <SearchDropdown
                        v-model="filters.siteSearch"
                        :items="sites"
                        itemLabel="name"
                        :placeholder="searchLocationPlaceholder"
                        :inputClass="fieldClass"
                        :dir="isRTL ? 'rtl' : 'ltr'"
                        teleportTarget="body"
                        clearable
                        :clearAriaLabel="clearLabel"
                        @select="handleSiteSelect"
                        @clear="clearSite"
                      />
                    </div>

                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-gray-700">
                        {{ dateLabel }}
                      </label>
                      <div class="relative">
                        <DateField
                          v-model="selectedDate"
                          :default-to-today="true"
                          :class="[fieldClass, isRTL ? 'text-right' : 'text-left', selectedDate ? 'pe-10' : '']"
                          :dir="isRTL ? 'rtl' : 'ltr'"
                          @keydown="handleStep1FieldKeydown($event, 'date')"
                        />
                        <ShadcnButton variant="outline" size="native"
                          v-if="selectedDate"
                          type="button"
                          tabindex="-1"
                          class="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-lg leading-none text-gray-400 hover:text-gray-600 focus:outline-none"
                          :aria-label="clearLabel"
                          @mousedown.prevent
                          @click="clearDate"
                        >
                          ×
                        </ShadcnButton>
                      </div>
                    </div>

                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-gray-700">
                        {{ treasuryLabel }}
                      </label>
                      <SearchDropdown
                        v-model="selectedTreasurySearch"
                        :items="treasuryOptions"
                        itemLabel="name"
                        :placeholder="treasuryPlaceholder"
                        :inputClass="fieldClass"
                        :dir="isRTL ? 'rtl' : 'ltr'"
                        teleportTarget="body"
                        clearable
                        :clearAriaLabel="clearLabel"
                        :disabled="!treasuryOptions.length"
                        @select="handleTreasurySelect"
                        @clear="clearTreasury"
                      />
                    </div>

                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-gray-700">
                        {{ paymentMethodLabel }}
                      </label>
                      <div class="relative">
                        <select
                          v-model="selectedPaymentMethod"
                          :class="[fieldClass, isRTL ? 'text-right' : 'text-left']"
                          :dir="isRTL ? 'rtl' : 'ltr'"
                        >
                          <option v-for="option in paymentMethodOptions" :key="option.value" :value="option.value">
                            {{ option.label }}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-10 flex justify-end">
                  <ShadcnButton variant="outline" size="native"
                    type="button"
                    class="theme-button inline-flex items-center gap-2 px-6 py-3"
                    :disabled="!isStep1Valid"
                    @click="goToStep2"
                  >
                    <span>{{ nextLabel }}</span>
                    <component :is="isRTL ? ArrowLeftIcon : ArrowRightIcon" class="h-5 w-5" />
                  </ShadcnButton>
                </div>
              </div>

              <div v-else class="flex min-h-0 flex-1 flex-col">
                <h3 class="mb-2 text-center text-base font-bold theme-text-primary sm:mb-3">
                  {{ step2Title }}
                </h3>

                <!-- Pinned totals strip: always visible, never clipped by scrolling -->
                <StickyTotalsStrip
                  :label="totalLabel"
                  :total="totalAmountDisplay"
                  :count="rowsToSave.length"
                  :count-label="$t('labels.rows')"
                />

                <div :class="[entryShellClass, 'rounded-xl border border-gray-200']" @focusin="scrollFieldIntoView($event)">
                  <div :class="entryScrollClass">
                  <table ref="tableRef" :class="[entryTableClass, 'min-w-full divide-y divide-gray-200']">
                    <thead :class="[entryHeaderClass, 'sticky top-0']" style="color: var(--theme-text-muted);">
                      <tr>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">#</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ unitPriceLabel }}</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ amountLabel }}</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ moduleLabel }}</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ contractorLabel }}</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ notesLabel }}</th>
                        <th class="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wide theme-text-muted">{{ actionsLabel }}</th>
                      </tr>
                    </thead>

                    <tbody class="divide-y divide-gray-200 bg-white">
                      <tr v-for="(row, index) in rows" :key="row.id">
                        <td class="px-4 py-3 text-center text-sm text-gray-600">{{ index + 1 }}</td>

                        <td class="px-3 py-2">
                          <input v-model.number="row.unitPrice" type="number" min="0" step="0.01"
                            :aria-label="unitPriceLabel" :class="[fieldClass, isRTL ? 'text-right' : 'text-left']" />
                        </td>

                        <td class="px-3 py-2">
                          <input
                            v-model.number="row.amount"
                            type="number"
                            min="0"
                            step="0.01"
                            :class="[fieldClass, isRTL ? 'text-right' : 'text-left']"
                            :dir="isRTL ? 'rtl' : 'ltr'"
                            @keydown.enter.prevent="handleEnterKey(index)"
                          />
                        </td>

                        <td class="px-3 py-2">
                          <div class="flex items-center gap-2">
                            <select
                              v-model="row.module"
                              :class="[fieldClass, isRTL ? 'text-right' : 'text-left']"
                              :dir="isRTL ? 'rtl' : 'ltr'"
                              @change="handleRowModuleChange(row)"
                            >
                              <option value="">{{ modulePlaceholder }}</option>
                              <option v-for="option in moduleOptions" :key="option.value" :value="option.value">
                                {{ option.label }}
                              </option>
                            </select>
                          </div>
                        </td>

                        <td class="px-3 py-2">
                          <div class="flex items-center gap-2">
                            <SearchDropdown
                              v-model="row._contractorSearch"
                              :items="row.contractors"
                              itemLabel="name"
                              :placeholder="row.module ? searchContractorPlaceholder : selectModuleFirstPlaceholder"
                              :inputClass="fieldClass"
                              :dir="isRTL ? 'rtl' : 'ltr'"
                              :disabled="!row.module"
                              teleportTarget="body"
                              clearable
                              :clearAriaLabel="clearLabel"
                              @select="(contractor) => selectContractor(row, contractor)"
                              @clear="() => { row.contractor = null; row._contractorSearch = ''; }"
                            />
                          </div>
                        </td>

                        <td class="px-3 py-2">
                          <input
                            v-model="row.notes"
                            type="text"
                            :class="[fieldClass, isRTL ? 'text-right' : 'text-left']"
                            :dir="isRTL ? 'rtl' : 'ltr'"
                            @keydown.enter.prevent="handleEnterKey(index)"
                            @keydown.tab="onLastFieldTab(index, $event)"
                          />
                        </td>

                        <td class="px-4 py-3 text-center">
                          <div class="flex justify-center gap-3">
                            <ShadcnButton variant="outline" size="native"
                              type="button"
                              class="theme-caption hover:theme-text-primary"
                              title="Duplicate"
                              tabindex="-1"
                              @click="duplicateRow(index)"
                            >
                              <DocumentDuplicateIcon class="h-5 w-5" />
                            </ShadcnButton>
                            <ShadcnButton variant="outline" size="native"
                              type="button"
                              class="theme-caption text-red-600 transition hover:text-red-800"
                              title="Delete"
                              tabindex="-1"
                              @click="removeRow(index)"
                            >
                              <TrashIcon class="h-5 w-5" />
                            </ShadcnButton>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  </div>
                </div>

                <p v-if="submitError" class="mt-4 text-center text-sm font-medium text-red-600">
                  {{ submitError }}
                </p>

                <div :class="[entryFooterClass, 'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between']">
                  <ShadcnButton variant="outline" size="native"
                    type="button"
                    class="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-6 py-3 font-medium theme-text-secondary hover:theme-hover-soft"
                    @click="prevStep"
                  >
                    <component :is="isRTL ? ArrowRightIcon : ArrowLeftIcon" class="h-5 w-5" />
                    <span>{{ backLabel }}</span>
                  </ShadcnButton>

                  <ShadcnButton variant="outline" size="native"
                    type="button"
                    class="theme-button inline-flex items-center justify-center gap-2 px-10 py-3"
                    :disabled="isSubmitDisabled || isSaving"
                    @click="savePayment"
                  >
                    <span>{{ isSaving ? savingLabel : saveLabel }}</span>
                    <CheckIcon class="h-5 w-5" />
                  </ShadcnButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import DateField from '@/components/shared/DateField.vue'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import StickyTotalsStrip from '@/components/shared/StickyTotalsStrip.vue'
import { createPayment, getContractors, getLocations, getTreasuries } from '@/api'
import { getTodayISO } from '@/utils/dateUtils'
import { useStickyTotals } from '@/composables/useStickyTotals'
import { useEntryRow } from '@/composables/useEntryRow'
import { useEntryTableLayout } from '@/composables/useEntryTableLayout'
import {
  ArrowRight as ArrowRightIcon,
  ArrowLeft as ArrowLeftIcon,
  Check as CheckIcon,
  Copy as DocumentDuplicateIcon,
  Trash2 as TrashIcon
} from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { user } from '@/composables/authStore'
import { useFormDraft } from '@/composables/useFormDraft'

const normalizeList = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

const idsEqual = (left, right) => String(left ?? '') === String(right ?? '')

export default {
  name: 'PaymentCreationModal',
  components: {
    DateField,
    SearchDropdown,
    StickyTotalsStrip,
    ArrowRightIcon,
    ArrowLeftIcon,
    CheckIcon,
    DocumentDuplicateIcon,
    TrashIcon
  },
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:visible', 'saved'],
  setup(props, { emit }) {
    const { t } = useI18n()
    const { addRowOnTab } = useEntryRow()
    const { shellClass: entryShellClass, scrollClass: entryScrollClass, tableClass: entryTableClass, headerClass: entryHeaderClass, footerClass: entryFooterClass } = useEntryTableLayout()

    const internalVisible = ref(props.visible)
    const currentStep = ref(1)
    const locations = ref([])
    const treasuries = ref([])
    const selectedSite = ref(null)
    const selectedDate = ref('')
    const selectedModule = ref('')
    const selectedTreasury = ref(null)
    const selectedTreasurySearch = ref('')
    const selectedPaymentMethod = ref('cash')
    const submitError = ref('')
    const isSaving = ref(false)
    const skipPersistOnClose = ref(false)
    const moduleSelect = ref(null)

    // تنظيف بيانات المسودة قبل الاستعادة
    const sanitizePaymentDraft = (draft) => {
      if (!draft || typeof draft !== 'object') return {}
      const safe = {}
      const allowed = ['currentStep', 'selectedSite', 'selectedDate', 'selectedModule', 'selectedTreasury', 'selectedTreasurySearch', 'selectedPaymentMethod', 'rows']
      for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(draft, key)) {
          safe[key] = draft[key]
        }
      }
      if (!Array.isArray(safe.rows)) safe.rows = []
      return safe
    }

    // حفظ مسودة تلقائي للمدفوعات - يستعيد البيانات عند انقطاع البرنامج أو إعادة فتح الصفحة
    const paymentDraft = useFormDraft({
      formType: 'payments',
      getUserId: () => user.value?.id || null,
      getDraft: () => getPaymentDraftPayload(),
      shouldSave: () => internalVisible.value && !skipPersistOnClose.value,
      sensitiveFields: [],
      restoreWhitelist: ['currentStep', 'selectedSite', 'selectedDate', 'selectedModule', 'selectedTreasury', 'selectedTreasurySearch', 'selectedPaymentMethod', 'rows'],
      sanitize: sanitizePaymentDraft,
      onRestorePrompt: async () => true
    })
    const stopPaymentDraft = paymentDraft.start()

    const {
      fieldScrollClass,
      scrollFieldIntoView
    } = useStickyTotals()

    const fieldClass = 'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 ' + fieldScrollClass

    const createRow = (overrides = {}) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      date: selectedDate.value || '',
      module: '',
      contractor: null,
      _contractorSearch: '',
      amount: '',
      unitPrice: '',
      paymentMethod: selectedPaymentMethod.value || 'cash',
      treasury: selectedTreasury.value || null,
      treasuryId: selectedTreasury.value?.id ?? null,
      notes: '',
      contractors: [],
      ...overrides
    })

    const rows = ref([createRow()])

    const filters = ref({
      siteSearch: ''
    })

    const labelFor = (key, fallback) => {
      const value = t(key)
      return value === key ? fallback : value
    }

    const isRTL = computed(() => {
      if (typeof document === 'undefined') return false
      return document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl'
    })

    const sites = computed(() => locations.value.filter(location => !location.parentId))

    const moduleOptions = computed(() => ([
      { value: 'supply', label: labelFor('supply.title', 'Supply') },
      { value: 'transport', label: labelFor('transport.transport', 'Transport') },
      { value: 'rentals', label: labelFor('rentals.rentalList', 'Equipment Logs') },
      { value: 'extract', label: labelFor('extracts.title', 'Extracts') }
    ]))

    const paymentMethodOptions = computed(() => ([
      { value: 'cash', label: labelFor('payments.cash', 'Cash') },
      { value: 'bank', label: labelFor('payments.bank', 'Bank') }
    ]))

    const treasuryOptions = computed(() => treasuries.value)

    const isStep1Valid = computed(() => Boolean(selectedSite.value && selectedDate.value && selectedTreasury.value && selectedPaymentMethod.value))

    const rowsToSave = computed(() => rows.value.filter(row => !isRowEmpty(row)))

    const isSubmitDisabled = computed(() => {
      if (!rowsToSave.value.length) return true
      return rowsToSave.value.some(row => !row.date || !row.module || !row.amount || !row.contractor || !row.paymentMethod)
    })

    const totalAmount = computed(() => rowsToSave.value.reduce((sum, row) => sum + (Number(row.amount) || 0), 0))

    const totalAmountDisplay = computed(() => totalAmount.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))

    const enterPaymentTitle = computed(() => labelFor('payments.enterPayment', 'Enter payment'))
    const step1Title = computed(() => labelFor('labels.step1BasicData', 'Step 1: Basic data'))
    const step2Title = computed(() => labelFor('payments.enterPayment', 'Enter payment'))
    const nextLabel = computed(() => labelFor('labels.next', 'Next'))
    const backLabel = computed(() => labelFor('labels.back', 'Back'))
    const saveLabel = computed(() => labelFor('labels.save', 'Save'))
    const savingLabel = computed(() => labelFor('labels.saving', 'Saving'))
    const totalLabel = computed(() => labelFor('labels.total', 'Total'))

    const siteLabel = computed(() => labelFor('labels.site', 'Site'))
    const dateLabel = computed(() => labelFor('labels.date', 'Date'))
    const moduleLabel = computed(() => labelFor('labels.module', 'Module'))
    const contractorLabel = computed(() => labelFor('labels.contractor', 'Contractor'))
    const unitPriceLabel = computed(() => isRTL.value ? 'سعر الوحدة' : 'Unit price')
    const amountLabel = computed(() => labelFor('labels.amount', 'Amount'))
    const paymentMethodLabel = computed(() => labelFor('labels.paymentMethod', 'Payment Method'))
    const treasuryLabel = computed(() => labelFor('dashboard.treasury', 'Treasury'))
    const notesLabel = computed(() => labelFor('labels.notes', 'Notes'))
    const actionsLabel = computed(() => labelFor('labels.actions', 'Actions'))

    const searchLocationPlaceholder = computed(() => labelFor('placeholders.searchLocation', 'Search location'))
    const searchContractorPlaceholder = computed(() => labelFor('placeholders.searchContractor', 'Search contractor'))
    const selectModuleFirstPlaceholder = computed(() => labelFor('payments.selectModuleFirst', 'Select module first'))
    const treasuryPlaceholder = computed(() => labelFor('placeholders.searchTreasury', 'Search treasury'))
    const modulePlaceholder = computed(() => labelFor('labels.module', 'Module'))
    const clearLabel = computed(() => labelFor('labels.clear', 'Clear'))

    async function loadLocations() {
      try {
        const res = await getLocations()
        locations.value = normalizeList(res?.data)
      } catch (error) {
        console.error('Failed to load locations', error)
        locations.value = []
      }
    }

    async function loadTreasuries() {
      try {
        const res = await getTreasuries()
        treasuries.value = normalizeList(res?.data)
      } catch (error) {
        console.error('Failed to load treasuries', error)
        treasuries.value = []
      }
    }

    async function loadContractorsForRow(row) {
      try {
        // Contractors are never gated behind the account type: load every
        // contractor across all modules, and let the user optionally narrow.
        const res = await getContractors({
          pageSize: 1000,
          mode: row.module || ''
        })
        row.contractors = normalizeList(res?.data).map((c) => ({
          ...c,
          badges: contractorBadges(c)
        }))

        if (row.contractor?.id) {
          const match = row.contractors.find(contractor => idsEqual(contractor.id, row.contractor.id))
          row.contractor = match || row.contractor
          row._contractorSearch = row.contractor?.name || row._contractorSearch || ''
        }
      } catch (error) {
        console.error('Failed to load contractors', error)
        row.contractors = []
      }
    }

    const contractorBadges = (c) => {
      const badges = []
      if (c?.availableForSupplies) badges.push(t('payments.contractorTypeSupplies'))
      if (c?.availableForTransports) badges.push(t('payments.contractorTypeTransport'))
      if (c?.availableForRentals) badges.push(t('payments.contractorTypeRental'))
      if (c?.availableForEquipmentRental) badges.push(t('payments.contractorTypeEquipmentRental'))
      if (c?.availableForExtracts) badges.push(t('payments.contractorTypeExtracts'))
      return badges
    }

    const handleSiteSelect = (site) => {
      selectedSite.value = site
      filters.value.siteSearch = site?.name || ''
    }

    const clearSite = () => {
      selectedSite.value = null
      filters.value.siteSearch = ''
    }

    const clearDate = () => {
      selectedDate.value = ''
    }

    const clearModule = () => {
      selectedModule.value = ''
    }

    const handleTreasurySelect = (treasury) => {
      selectedTreasury.value = treasury
      selectedTreasurySearch.value = treasury?.name || ''
    }

    const clearTreasury = () => {
      selectedTreasury.value = null
      selectedTreasurySearch.value = ''
    }

    const handleStep1FieldKeydown = (event, field) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        if (field === 'date') {
          requestAnimationFrame(() => { moduleSelect.value?.focus() })
        }
        return
      }

      if (event.key !== 'Delete') return

      if (field === 'date' && selectedDate.value) {
        event.preventDefault()
        clearDate()
        return
      }

      if (field === 'module' && selectedModule.value) {
        event.preventDefault()
        clearModule()
        return
      }

      if (field === 'treasury' && selectedTreasury.value) {
        event.preventDefault()
        clearTreasury()
      }
    }

    const handleRowModuleChange = async (row) => {
      row.contractor = null
      row._contractorSearch = ''
      row.contractors = []
      await loadContractorsForRow(row)
    }

    const selectContractor = (row, contractor) => {
      row.contractor = contractor
      row._contractorSearch = contractor?.name || ''
    }

    const duplicateRow = (index) => {
      const source = rows.value[index]
      if (!source) return
      rows.value.splice(index + 1, 0, createRow({
        date: source.date,
        module: source.module,
        contractor: source.contractor,
        _contractorSearch: source._contractorSearch,
        amount: source.amount,
        unitPrice: source.unitPrice,
        paymentMethod: source.paymentMethod,
        notes: source.notes,
        contractors: [...(source.contractors || [])]
      }))
    }

    const removeRow = (index) => {
      if (rows.value.length > 1) {
        rows.value.splice(index, 1)
      } else {
        rows.value[0] = createRow()
      }
    }

    const resetForm = () => {
      currentStep.value = 1
      selectedSite.value = null
      selectedDate.value = ''
      selectedTreasury.value = null
      selectedTreasurySearch.value = ''
      selectedPaymentMethod.value = 'cash'
      submitError.value = ''
      rows.value = [createRow()]
      filters.value.siteSearch = ''
    }

    function saveToStorage() {
      try {
        if (typeof window === 'undefined') return
        const payload = {
          selectedSite: selectedSite.value,
          selectedDate: selectedDate.value,
          selectedModule: selectedModule.value,
          selectedTreasury: selectedTreasury.value,
          selectedPaymentMethod: selectedPaymentMethod.value,
          rows: rows.value.map(row => ({
            id: row.id,
            date: row.date,
            module: row.module,
            contractor: row.contractor,
            amount: row.amount,
            paymentMethod: row.paymentMethod,
            notes: row.notes
          }))
        }
        window.localStorage.setItem('paymentCreationModalCommonData', JSON.stringify(payload))
      } catch (error) {
        console.warn('save storage failed', error)
      }
    }

    function loadFromStorage() {
      try {
        if (typeof window === 'undefined') return
        const raw = window.localStorage.getItem('paymentCreationModalCommonData')
        if (!raw) return
        const payload = JSON.parse(raw)

        if (payload.selectedSite?.id) {
          selectedSite.value = locations.value.find(location => idsEqual(location.id, payload.selectedSite.id)) || payload.selectedSite
          filters.value.siteSearch = selectedSite.value?.name || ''
        }

        if (payload.selectedDate) {
          selectedDate.value = payload.selectedDate
        }

        if (payload.selectedModule) {
          selectedModule.value = payload.selectedModule
        }

        if (payload.selectedPaymentMethod) {
          selectedPaymentMethod.value = payload.selectedPaymentMethod
        }

        if (payload.selectedTreasury?.id) {
          const treasury = treasuryOptions.value.find(item => idsEqual(item.id, payload.selectedTreasury.id))
          if (treasury) {
            selectedTreasury.value = treasury
            selectedTreasurySearch.value = treasury.name || ''
          }
        }

        if (Array.isArray(payload.rows) && payload.rows.length) {
          rows.value = payload.rows.map(row => {
            return createRow({
              id: row.id,
              date: row.date,
              module: row.module,
              contractor: row.contractor,
              _contractorSearch: row.contractor?.name || '',
              amount: row.amount,
              paymentMethod: row.paymentMethod || 'cash',
              notes: row.notes
            })
          })
        }
      } catch (error) {
        console.warn('load storage failed', error)
      }
    }

    function isRowEmpty(row) {
      return !row.contractor &&
        !row.amount &&
        !row.notes &&
        (row.unitPrice === '' || row.unitPrice == null)
    }

    const tableRef = ref(null)

    function focusRowInput(rowIndex) {
      const table = tableRef.value
      if (!table) return
      const rowEl = table.querySelectorAll('tbody tr')[rowIndex]
      if (!rowEl) return
      rowEl.scrollIntoView({ block: 'nearest' })
      const input = rowEl.querySelector('input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)')
      if (input) input.focus({ preventScroll: true })
    }

    async function appendRowAndFocus() {
      rows.value.push(createRow())
      const newRow = rows.value[rows.value.length - 1]
      await loadContractorsForRow(newRow)
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(resolve))
      focusRowInput(rows.value.length - 1)
    }

    async function handleEnterKey(index) {
      if (index === rows.value.length - 1) {
        await appendRowAndFocus()
      }
    }

    async function onLastFieldTab(index, event) {
      addRowOnTab(event, index === rows.value.length - 1, async () => {
        const row = createRow()
        rows.value.push(row)
        await loadContractorsForRow(row)
      }, () => tableRef.value?.querySelectorAll('tbody tr'))
    }

    const goToStep2 = async () => {
      if (!isStep1Valid.value) return
      currentStep.value = 2
      if (!rows.value.length) rows.value.push(createRow())
      rows.value.forEach(row => {
        row.date = selectedDate.value
        row.treasury = selectedTreasury.value
        row.treasuryId = selectedTreasury.value?.id ?? null
        row.paymentMethod = selectedPaymentMethod.value || 'cash'
        row.contractors = []
      })
      paymentDraft.save()
      await nextTick()
      focusRowInput(0)
    }

    const prevStep = () => {
      currentStep.value = 1
    }

    const closeModal = () => {
      internalVisible.value = false
    }

    const initializeModal = async () => {
      await Promise.all([loadLocations(), loadTreasuries()])
      const stored = paymentDraft.load()?.data
      if (stored && Array.isArray(stored.rows) && stored.rows.length) {
        selectedSite.value = stored.selectedSite || null
        filters.value.siteSearch = selectedSite.value?.name || ''
        selectedDate.value = stored.selectedDate || getTodayISO()
        selectedModule.value = stored.selectedModule || ''
        selectedTreasury.value = stored.selectedTreasury || null
        selectedTreasurySearch.value = stored.selectedTreasurySearch || selectedTreasury.value?.name || ''
        selectedPaymentMethod.value = stored.selectedPaymentMethod || 'cash'
        rows.value = stored.rows.map(row => createRow({ ...row, contractors: [], _contractorSearch: row.contractor?.name || '' }))
        currentStep.value = stored.currentStep === 2 ? 2 : 1
      } else {
        resetForm()
        selectedDate.value = getTodayISO()
      }
      await Promise.all(rows.value.map(row => loadContractorsForRow(row)))
    }

    const savePayment = async () => {
      submitError.value = ''
      const filtered = rows.value.filter(row => !isRowEmpty(row))

      if (!filtered.length) {
        submitError.value = labelFor('common.selectAtLeastOneRow', 'Add at least one payment row')
        return
      }

      if (filtered.some(row => !row.date || !row.module || !row.amount || !row.contractor || !row.paymentMethod || !row.treasury)) {
        submitError.value = labelFor('common.fillRequiredFields', 'Fill all required fields')
        return
      }

      isSaving.value = true
      try {
        const payload = {
          siteId: selectedSite.value?.id,
          rows: filtered.map(row => ({
            date: row.date,
            module: row.module,
            amount: Number(row.amount) || 0,
            unitPrice: row.unitPrice === '' || row.unitPrice == null ? null : Number(row.unitPrice),
            contractorId: row.contractor?.id,
            paymentMethod: row.paymentMethod,
            treasury: row.treasury?.name || '',
            treasuryId: row.treasuryId || row.treasury?.id || null,
            notes: row.notes
          }))
        }

        console.log('Payment payload:', JSON.stringify(payload, null, 2))
        const res = await createPayment(payload)
        skipPersistOnClose.value = true
        try {
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem('paymentCreationModalCommonData')
          }
        } catch (error) {
          console.warn('remove storage failed', error)
        }
        emit('saved', res?.data || payload)
        paymentDraft.clear()
        closeModal()
      } catch (error) {
        console.error('Failed to create payments:', error)
        console.error('Response:', error?.response?.data)
        console.error('Status:', error?.response?.status)
        submitError.value = error?.response?.data?.message || error?.message || labelFor('common.saveError', 'Failed to save payments')
      } finally {
        isSaving.value = false
      }
    }

    watch(() => props.visible, async (value) => {
      internalVisible.value = value
      if (value) {
        currentStep.value = 1
        await initializeModal()
      }
    }, { immediate: true })

    watch(internalVisible, (value) => {
      emit('update:visible', value)
      if (!value) {
        if (skipPersistOnClose.value) {
          skipPersistOnClose.value = false
        } else {
          paymentDraft.save()
        }
        resetForm()
      }
    })

    watch([currentStep, selectedSite, selectedDate, selectedModule, selectedTreasury, selectedPaymentMethod, rows], () => {
      if (internalVisible.value && !skipPersistOnClose.value) paymentDraft.debouncedSave()
    }, { deep: true })
    onUnmounted(() => {
      paymentDraft.save()
      stopPaymentDraft()
    })

    onMounted(async () => {
      if (!internalVisible.value) {
        await Promise.all([loadLocations(), loadTreasuries()])
      }
    })

    // بناء بيانات المسودة للدفعات
    const getPaymentDraftPayload = () => ({
      currentStep: currentStep.value,
      selectedSite: selectedSite.value,
      selectedDate: selectedDate.value,
      selectedModule: selectedModule.value,
      selectedTreasury: selectedTreasury.value,
      selectedTreasurySearch: selectedTreasurySearch.value,
      selectedPaymentMethod: selectedPaymentMethod.value,
      rows: rows.value.map(row => ({ ...row })),
      savedAt: new Date().toISOString()
    })

    return {
      isVisible: internalVisible,
      tableRef,
      entryShellClass,
      entryScrollClass,
      entryTableClass,
      entryHeaderClass,
      entryFooterClass,
      isRTL,
      currentStep,
      filters,
      sites,
      rows,
      rowsToSave,
      selectedSite,
      moduleOptions,
      paymentMethodOptions,
      treasuryOptions,
      fieldClass,
      scrollFieldIntoView,
      isSubmitDisabled,
      totalAmountDisplay,
      handleSiteSelect,
      clearSite,
      clearDate,
      clearModule,
      handleTreasurySelect,
      clearTreasury,
      handleStep1FieldKeydown,
      handleRowModuleChange,
      selectContractor,
      duplicateRow,
      removeRow,
      goToStep2,
      prevStep,
      savePayment,
      closeModal,
      submitError,
      isSaving,
      selectedDate,
      selectedTreasury,
      selectedTreasurySearch,
      selectedPaymentMethod,
      handleEnterKey,
      onLastFieldTab,
      moduleSelect,
      ArrowRightIcon,
      ArrowLeftIcon,
      CheckIcon,
      DocumentDuplicateIcon,
      TrashIcon,
      modalTitleComputed: computed(() => labelFor('dashboard.pay', 'Pay')),
      enterPaymentTitle,
      step1Title,
      step2Title,
      nextLabel,
      backLabel,
      saveLabel,
      savingLabel,
      totalLabel,
      siteLabel,
      dateLabel,
      moduleLabel,
      contractorLabel,
      amountLabel,
      unitPriceLabel,
      paymentMethodLabel,
      treasuryLabel,
      notesLabel,
      actionsLabel,
      searchLocationPlaceholder,
      searchContractorPlaceholder,
      selectModuleFirstPlaceholder,
      treasuryPlaceholder,
      modulePlaceholder,
      clearLabel,
      isStep1Valid,
      paymentDraft,
      getPaymentDraftPayload,
      sanitizePaymentDraft
    }
  }
}
</script>

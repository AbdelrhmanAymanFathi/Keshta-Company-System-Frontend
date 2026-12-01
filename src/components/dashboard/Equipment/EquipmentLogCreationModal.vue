<template>
  <teleport to="body">
    <transition name="kc-modal">
      <div v-if="isOpen" class="fixed inset-0 z-[var(--layout-z-modal,200)] flex items-center justify-center bg-black/60 p-4" :dir="isRTL ? 'rtl' : 'ltr'" @click.self="requestClose">
        <div v-modal-focus class="kc-modal-panel bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] max-h-[95vh] flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
          <h2 class="text-2xl font-bold theme-heading">{{ modalHeaderTitle }}</h2>
          <ShadcnButton variant="outline" size="native" @click="requestClose" class="theme-text-muted hover:theme-text-primary text-3xl leading-none focus:outline-none">×</ShadcnButton>
        </div>

        <!-- Body -->
        <div class="modal-body-container relative flex min-h-0 flex-1 flex-col overflow-y-auto p-2 sm:p-4" @scroll.passive="onDriverDropdownParentScroll">

          <!-- ============================================ STEP 0 ============================================ -->
          <div v-if="currentStep === 0" class="w-full">
            <h3 class="text-lg font-bold mb-6 text-center theme-text-primary">{{ $t('equipmentLog.selectOwnershipType') || 'Choose Equipment Type' }}</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
              <ShadcnButton variant="outline" size="native" @click="chooseOwnership(false)" type="button"
                class="!h-auto min-h-32 !w-full !min-w-0 !shrink !justify-start !whitespace-normal rounded-2xl border theme-border bg-white p-4 text-start shadow-sm transition hover:theme-hover-soft focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:p-5">
                <div class="flex w-full min-w-0 items-center justify-start gap-4">
                  <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full theme-icon-bg theme-accent-strong">1</span>
                  <div class="min-w-0 flex-1">
                    <p class="text-lg font-semibold theme-text-primary">{{ $t('equipmentLog.companyOwned') || 'Company-owned Equipment' }}</p>
                    <p class="mt-2 text-sm theme-text-secondary">{{ $t('equipmentLog.addCompanyOwnedEntry') || 'Add a log for equipment owned by the company.' }}</p>
                  </div>
                </div>
              </ShadcnButton>

              <ShadcnButton variant="outline" size="native" @click="chooseOwnership(true)" type="button"
                class="!h-auto min-h-32 !w-full !min-w-0 !shrink !justify-start !whitespace-normal rounded-2xl border theme-border bg-white p-4 text-start shadow-sm transition hover:theme-hover-soft focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] sm:p-5">
                <div class="flex w-full min-w-0 items-center justify-start gap-4">
                  <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full theme-icon-bg theme-accent-strong">2</span>
                  <div class="min-w-0 flex-1">
                    <p class="text-lg font-semibold theme-text-primary">{{ $t('equipmentLog.external') || 'Rented Equipment' }}</p>
                    <p class="mt-2 text-sm theme-text-secondary">{{ $t('equipmentLog.addRentalEntry') || 'Add a log for rented equipment.' }}</p>
                  </div>
                </div>
              </ShadcnButton>
            </div>
            <div class="mt-10 flex justify-center">
              <ShadcnButton variant="outline" size="native" @click="requestClose" class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition">{{ $t('labels.cancel') }}</ShadcnButton>
            </div>
          </div>

          <!-- ============================================ STEP 1 ============================================ -->
          <div v-if="currentStep === 1" class="w-full">
            <h3 class="text-lg font-bold mb-8 text-center theme-text-primary">{{ $t('labels.step1BasicData') }}</h3>

            <div class="max-w-6xl mx-auto">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                <!-- Equipment -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('equipmentLog.equipment') }} <span class="text-red-600">*</span></label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model="form.equipmentLabel" :items="equipmentOptions" :allItems="equipmentOptions" :itemLabel="equipmentOptionLabel" displayLabel="name" :filterFn="equipmentMatches" :placeholder="$t('equipmentLog.equipment')" :dir="isRTL ? 'rtl' : 'ltr'" :inputClass="'w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'" @select="selectEquipment" clearable :clearAriaLabel="$t('labels.clear')" @clear="() => selectEquipment(null)" />
                    </div>
                  </div>
                </div>

                <!-- Hourly Rate -->
                <div v-if="!isCompanyOwnedEquipment">
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('labels.price') }} <span class="text-red-600">*</span></label>
                  <div class="relative">
                    <input type="number" v-model.number="form.hourlyRate" step="0.01" :dir="isRTL ? 'rtl' : 'ltr'" class="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-5 text-foreground shadow-sm placeholder:text-muted-foreground transition focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60" />
                  </div>
                </div>

                <!-- Driver -->
                <div v-if="isCompanyOwnedEquipment">
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('labels.driver') }}</label>
                      <SearchDropdown
                    v-model="form.driverLabel"
                    :items="drivers"
                    :allItems="drivers"
                    :placeholder="$t('labels.driver')"
                    :dir="isRTL ? 'rtl' : 'ltr'"
                    :inputClass="'w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                    @select="selectDriver"
                    clearable
                    :clearAriaLabel="$t('labels.clear')"
                    @clear="clearDriver"
                  />
                </div>

                <!-- Contractor (readonly, auto-populated from equipment selection) -->
                <div v-if="showContractorField">
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('vehicles.contractor') }}</label>
                  <div class="relative">
                    <input type="text" :value="form.contractorLabel || ($t('vehicles.contractor') || 'Contractor')" disabled class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-4 pe-4 text-sm bg-gray-100 cursor-not-allowed theme-text-secondary" />
                  </div>
                  <p class="mt-2 text-xs theme-text">{{ $t('equipmentLog.contractorReadonlyNote') || 'Contractor is auto-selected and cannot be edited.' }}</p>
                </div>

                <!-- Site (الموقع) -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('labels.site') }} <span class="text-red-600">*</span>
                  </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model="filters.commonSiteSearch" :items="sites" :allItems="sites"
                        :placeholder="$t('labels.site')"
                        :dir="isRTL ? 'rtl' : 'ltr'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="(sel) => { form.site = sel; filters.commonSiteSearch = sel.name; onCommonSiteChange() }"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { form.site = null; filters.commonSiteSearch = '' }">
                        <template #prefix>
                          <MapPinIcon
                            class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- Area (المنطقة) -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('labels.area') }}
                  </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model="filters.commonAreaSearch" :items="commonAvailableAreas"
                        :allItems="commonAvailableAreas" :placeholder="$t('labels.area')" :disabled="!form.site"
                        :dir="isRTL ? 'rtl' : 'ltr'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm disabled:bg-gray-100 disabled:cursor-not-allowed'"
                        @select="(sel) => { form.area = sel; filters.commonAreaSearch = sel.name }"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { form.area = null; filters.commonAreaSearch = '' }">
                        <template #prefix>
                          <MapIcon
                            class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Back / Next Buttons -->
            <div class="mt-10 flex justify-end gap-6">
              <ShadcnButton variant="outline" size="native" @click="goBackToStep0" class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition flex items-center gap-3"><ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />{{ $t('labels.back') }}</ShadcnButton>
              <ShadcnButton variant="outline" size="native" @click="goToStep2" :disabled="!isStep1Valid()" class="px-10 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-3">{{ $t('labels.next') }} <ArrowRightIcon class="w-6 h-6 transition-transform rtl:rotate-180" /></ShadcnButton>
            </div>
          </div>

          <!-- ============================================ STEP 2 ============================================ -->
          <div v-if="currentStep === 2" class="flex min-h-0 flex-1 flex-col">
            <!-- Back Button and Title -->
            <div class="flex items-center justify-between mb-8">
              <ShadcnButton variant="outline" size="native" @click="goBackToStep1" class="flex items-center gap-3 theme-text hover:theme-accent-muted font-medium transition"><ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />{{ $t('labels.back') }}</ShadcnButton>
              <h3 class="text-lg font-bold theme-text-primary">{{ $t('labels.step2DataEquipment') }}</h3>
              <div></div>
            </div>

            <!-- Summary Card of Common Data -->
            <div :class="[entrySummaryClass, 'theme-dashboard-bg-soft border theme-border rounded-lg px-3 py-2 mb-3', { 'is-collapsed': summaryCollapsed }]">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-sm font-bold theme-accent-muted">{{ $t('labels.summary') }}</h4>
                <button type="button" class="rounded border border-gray-300 px-2 py-1 text-xs theme-text-secondary hover:theme-hover-soft" :aria-expanded="!summaryCollapsed" @click="summaryCollapsed = !summaryCollapsed">
                  {{ summaryCollapsed ? '▾' : '▴' }}
                </button>
              </div>
              <dl class="entry-summary-body mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-4 text-sm">
                <div class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('equipmentLog.equipment') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ selectedEquipmentName || '-' }}</dd>
                </div>
                <div class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('vehicles.contractor') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ form.contractorLabel || '-' }}</dd>
                </div>
                <div v-if="isCompanyOwnedEquipment" class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('labels.driver') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ form.driverLabel || '-' }}</dd>
                </div>
                <div v-if="!isCompanyOwnedEquipment" class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('equipmentLog.hourlyRate') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ formatNumber(form.hourlyRate) }}</dd>
                </div>
                <div class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('labels.site') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ form.site?.name || '-' }}</dd>
                </div>
                <div class="flex flex-col">
                  <dt class="font-semibold theme-text-secondary">{{ $t('labels.area') }}:</dt>
                  <dd class="theme-text-primary mt-1">{{ form.area?.name || '-' }}</dd>
                </div>
              </dl>
            </div>

            <!-- Fields table simplified for EquipmentLog: hours, driver, notes -->
            <div :class="[entryShellClass, 'equipment-rows-container mb-4 relative rounded-lg border border-gray-200 p-2']">
              <div :class="[entryScrollClass, 'w-full']">
                <table ref="tableRef" :class="[entryTableClass, 'w-full divide-y divide-gray-200 border rounded-lg']">
                  <thead :class="[entryHeaderClass, 'sticky top-0']">
                    <tr>
                      <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary w-12">{{ $t('#') }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.date') }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.hours') }}</th>
                      <th v-if="!isCompanyOwnedEquipment" class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.discount') }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.notes') }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.total') }}</th>
                      <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary">{{ $t('labels.actions') }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200 bg-white">
                    <tr v-for="(row, index) in rows" :key="row.id">
                      <td class="px-4 py-3 text-center text-sm theme-text-secondary">{{ index + 1 }}</td>

                      <!-- Date -->
                      <td class="px-3 py-2">
                        <DateField v-model="row.date" :default-to-today="true" @keydown.enter.prevent="handleEnterKey(index, $event)" class="w-full border border-gray-300 rounded px-2 py-1 text-sm" />
                      </td>

                      <!-- Hours -->
                      <td class="px-3 py-2">
                        <input :ref="el => row.hoursInput = el" type="number" v-model.number="row.hours" step="0.01" @keydown.enter.prevent="handleEnterKey(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner" />
                      </td>

                      <!-- Discount -->
                      <td v-if="!isCompanyOwnedEquipment" class="px-3 py-2">
                        <input type="number" v-model.number="row.discount" min="0" step="0.01" @keydown.enter.prevent="handleEnterKey(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner" />
                      </td>

                      <!-- Notes -->
                      <td class="px-3 py-2">
                        <input type="text" v-model="row.notes" @keydown.enter.prevent="handleEnterKey(index, $event)" @keydown.tab="onLastFieldTab(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus" />
                      </td>

                      <!-- Total per Row -->
                      <td class="px-3 py-2 text-sm font-semibold theme-text">
                        {{ formatNumber(totalPerRow(row)) }}
                      </td>

                      <!-- Actions -->
                      <td class="px-4 py-3 text-center">
                        <div class="flex justify-center gap-3">
                          <ShadcnButton variant="outline" size="native" @click="duplicateRow(index)" class="theme-text hover:theme-accent-muted transition" title="Duplicate" tabindex="-1">
                            <DocumentDuplicateIcon class="w-5 h-5" />
                          </ShadcnButton>
                          <ShadcnButton variant="outline" size="native" @click="removeRow(index)" class="text-red-600 hover:text-red-800 transition" title="Delete" tabindex="-1">
                            <TrashIcon class="w-5 h-5" />
                          </ShadcnButton>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Totals -->
            <div class="bg-gray-50 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-6 text-sm font-semibold">
              <div class="flex items-center justify-end gap-3">
                <span class="theme-text-secondary">{{ $t('labels.total') }}:</span>
                <span class="theme-text-primary min-w-32 text-end">{{ formatNumber(rowsTotal) }}</span>
              </div>
            </div>

            <!-- Save / Back Buttons -->
            <div :class="[entryFooterClass, 'flex justify-end gap-6']">
              <ShadcnButton variant="outline" size="native" @click="goBackToStep1" class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition flex items-center gap-3"><ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />{{ $t('labels.back') }}</ShadcnButton>
              <ShadcnButton variant="outline" size="native" @click="save" :disabled="isSaving" class="px-10 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-3">{{ isSaving ? $t('labels.saving') : $t('labels.save') }} <CheckIcon class="w-6 h-6" /></ShadcnButton>
            </div>

            <p v-if="saveError" class="mt-6 text-center text-red-600 font-medium text-lg">{{ saveError }}</p>
          </div>
        </div>
        </div>
      </div>
    </transition>
  </teleport>

  <!-- Draft restore / unsaved-data confirm dialog -->
  <ConfirmDialog
    :show="confirmDialog.show"
    :title="confirmDialog.title"
    :message="confirmDialog.message"
    :confirm-text="confirmDialog.confirmText"
    :cancel-text="confirmDialog.cancelText"
    :type="confirmDialog.type"
    :prevent-backdrop-close="false"
    @confirm="confirmDialog.onConfirm"
    @cancel="confirmDialog.onCancel"
  />
</template>

<script>
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import DateField from '@/components/shared/DateField.vue'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'
import { formatToISODate, getTodayISO } from '@/utils/dateUtils'
import { hasOpenFloatingLayer } from '@/utils/floatingLayer'
import { ArrowRightIcon, ArrowLeftIcon, CheckIcon, DocumentDuplicateIcon, TrashIcon, MapPinIcon, MapIcon } from '@acme/icon-packs/legacy'
import { getLocations } from '@/api'
import { useEntryRow } from '@/composables/useEntryRow'
import { useEntryTableLayout } from '@/composables/useEntryTableLayout'

const { addRowOnTab } = useEntryRow()
const { shellClass: entryShellClass, scrollClass: entryScrollClass, tableClass: entryTableClass, headerClass: entryHeaderClass, footerClass: entryFooterClass, summaryClass: entrySummaryClass } = useEntryTableLayout()

export default {
  name: 'EquipmentLogCreationModal',
  components: { SearchDropdown, DateField, ConfirmDialog, ArrowRightIcon, ArrowLeftIcon, CheckIcon, DocumentDuplicateIcon, TrashIcon, MapPinIcon, MapIcon },
  props: {
    isOpen: { type: Boolean, default: false },
    modalTitle: { type: String, default: '' },
    equipments: { type: Array, default: () => [] },
    drivers: { type: Array, default: () => [] },
    modelValue: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    isEditing: { type: Boolean, default: false }
  },
  emits: ['close', 'saved'],
  data() {
    return {
      entryShellClass,
      entryScrollClass,
      entryTableClass,
      entryHeaderClass,
      entryFooterClass,
      entrySummaryClass,
      summaryCollapsed: false,
      currentStep: 0,
      form: {
        date: this.modelValue.date ? formatToISODate(this.modelValue.date) : getTodayISO(),
        equipmentId: this.modelValue.equipmentId || '',
        equipmentLabel: this.modelValue.equipmentLabel || this.modelValue.equipment || this.modelValue.equipmentLog || '',
        contractorId: this.modelValue.contractorId || '',
        contractorLabel: this.modelValue.contractorLabel || '',
        hourlyRate: this.modelValue.hourlyRate || 0,
        discount: this.modelValue.discount || 0,
        hours: this.modelValue.hours || 1,
        driverId: this.modelValue.driverId || '',
        driverLabel: this.modelValue.driverLabel || '',
        site: null,
        area: null,
        notes: this.modelValue.note ?? this.modelValue.notes ?? '',
        isRental: this.modelValue.isRental !== undefined
          ? Boolean(this.modelValue.isRental)
          : (this.modelValue.isCompanyOwned !== undefined ? !this.modelValue.isCompanyOwned : false)
      },
      rows: [],
      isSaving: false,
      isRestoringDraft: false,
      saveError: '',
      confirmDialog: {
        show: false,
        title: '',
        message: '',
        confirmText: '',
        cancelText: '',
        type: 'default',
        onConfirm: () => {},
        onCancel: () => {}
      },
      sites: [],
      allLocations: [],
      filters: {
        commonSiteSearch: '',
        commonAreaSearch: ''
      }
    }
  },
  computed: {
    modalHeaderTitle() {
      if (this.currentStep === 0) {
        return this.$t('equipmentLog.selectOwnershipType') || 'Choose Equipment Type'
      }
      if (this.currentStep === 1) {
        return this.modalTitleComputed
      }
      return this.$t('labels.enterDetails') || 'Enter Details'
    },
    equipmentOptions() {
      const isRentalMode = Boolean(this.form.isRental)
      return (this.equipments || []).filter(item => {
        if (!item) return false
        return isRentalMode ? this.equipmentIsRental(item) : !this.equipmentIsRental(item)
      })
    },
    selectedEquipmentName() {
      const found = (this.equipments || []).find(e => Number(e.id) === Number(this.form.equipmentId))
      return found?.name || this.form.equipmentLabel || ''
    },
    modalTitleComputed() {
      return this.modalTitle || (this.$t ? this.$t('dashboard.newSupply') : 'New Equipment Log')
    },
    isRTL() {
      return this.$i18n && this.$i18n.locale === 'ar'
    },
    showContractorField() {
      // Show contractor field for rented equipment. The input remains readonly.
      return Boolean(this.form && this.form.isRental)
    },
    isCompanyOwnedEquipment() {
      return !this.form.isRental
    },
    rowsTotal() {
      return (this.rows || []).reduce((s, r) => {
        const h = Number(r.hours || 0)
        const rate = Number(r.hourlyRate != null ? r.hourlyRate : this.form.hourlyRate || 0)
        const discount = Number(r.discount || 0)
        return s + Math.max(0, h * rate - discount)
      }, 0)
    },
    rowsHoursSum() {
      return (this.rows || []).reduce((s, r) => s + (Number(r.hours || 0) || 0), 0)
    },
    commonAvailableAreas() {
      if (!this.form.site?.id) return []
      if (Array.isArray(this.form.site.children) && this.form.site.children.length) {
        return this.form.site.children
      }
      return this.allLocations.filter(l => l.parentId === this.form.site.id)
    }
  },
  watch: {
    isOpen(val) {
      if (val) {
        this.$nextTick(() => {
          this.onModalOpen()
        })
      } else {
        this.currentStep = 0
        this.saveCommonDataToStorage()
      }
    },
    form: {
      deep: true,
      handler() {
        this.persistEquipmentDraft()
      }
    },
    rows: {
      deep: true,
      handler() {
        this.persistEquipmentDraft()
      }
    }
  },
  methods: {
    async onModalOpen() {
      this.isRestoringDraft = true
      this.currentStep = this.isEditing ? 1 : 0
      this.rows = []
      await this.refreshLocations()
      await this.$nextTick()
      if (this.isEditing) {
        const mv = this.modelValue || {}
        this.form.date = mv.date ? formatToISODate(mv.date) : getTodayISO()
        this.form.equipmentId = mv.equipmentId || ''
        this.form.equipmentLabel = mv.equipmentLabel || mv.equipment?.name || mv.equipmentLog?.name || ''
        this.form.contractorId = mv.contractorId || mv.equipment?.contractorId || mv.equipment?.contractor?.id || ''
        this.form.contractorLabel = mv.contractorLabel || mv.contractor?.name || mv.equipment?.contractor?.name || ''
        this.form.hourlyRate = mv.hourlyRate || 0
        this.form.discount = mv.discount || 0
        this.form.hours = mv.hours || 1
        this.form.driverId = mv.driverId || ''
        this.form.driverLabel = mv.driverLabel || mv.driver?.name || ''
        this.form.notes = mv.notes || mv.note || ''
        this.form.isRental = mv.isRental !== undefined 
          ? Boolean(mv.isRental) 
          : (mv.isCompanyOwned !== undefined ? !mv.isCompanyOwned : false)
        
        this.syncFormLocationsFromModel()
      } else {
        this.syncFormLocationsFromModel()
        this.loadCommonDataFromStorage()
        await this.restoreEquipmentDraftIfPresent()
      }
      this.isRestoringDraft = false
    },
    equipmentDraftEntity(value) {
      return value ? { id: value.id, name: value.name } : null
    },
    persistEquipmentDraft() {
      if (!this.isOpen || this.isRestoringDraft || this.isSaving || this.isEditing) return
      try {
        if (!this.hasUnsavedData()) {
          localStorage.removeItem('equipmentLogCreationModalDraft')
          return
        }
        localStorage.setItem('equipmentLogCreationModalDraft', JSON.stringify({
          currentStep: this.currentStep,
          form: {
            date: this.form.date,
            equipmentId: this.form.equipmentId,
            equipmentLabel: this.form.equipmentLabel,
            contractorId: this.form.contractorId,
            contractorLabel: this.form.contractorLabel,
            hourlyRate: this.form.hourlyRate,
            discount: this.form.discount,
            hours: this.form.hours,
            driverId: this.form.driverId,
            driverLabel: this.form.driverLabel,
            site: this.equipmentDraftEntity(this.form.site),
            area: this.equipmentDraftEntity(this.form.area),
            notes: this.form.notes,
            isRental: this.form.isRental
          },
          rows: this.rows.map(row => ({
            date: row.date,
            hours: row.hours,
            discount: row.discount,
            driver: this.equipmentDraftEntity(row.driver),
            driverLabel: row.driverLabel,
            search: row.search,
            notes: row.notes,
            hourlyRate: row.hourlyRate
          }))
        }))
      } catch (err) {
        console.warn('Failed to save equipment log draft:', err)
      }
    },
    showConfirm({ title, message, confirmText, cancelText, type = 'default' }) {
      return new Promise((resolve) => {
        this.confirmDialog = {
          show: true,
          title,
          message,
          confirmText: confirmText || (this.isRTL ? 'نعم' : 'Yes'),
          cancelText: cancelText || (this.isRTL ? 'إلغاء' : 'Cancel'),
          type,
          onConfirm: () => { this.confirmDialog.show = false; resolve(true) },
          onCancel: () => { this.confirmDialog.show = false; resolve(false) }
        }
      })
    },
    async restoreEquipmentDraftIfPresent() {
      let savedDraft
      try {
        savedDraft = localStorage.getItem('equipmentLogCreationModalDraft')
      } catch (err) {
        console.warn('Failed to read equipment log draft:', err)
        return
      }
      if (!savedDraft) return

      try {
        const draft = JSON.parse(savedDraft)
        const title = this.isRTL ? 'استرجاع المسودة' : 'Restore Draft'
        const message = this.isRTL
          ? 'توجد مسودة سجل معدات محفوظة. هل تريد استرجاعها؟'
          : 'A saved equipment log draft was found. Would you like to restore it?'
        const confirmed = await this.showConfirm({
          title,
          message,
          confirmText: this.isRTL ? 'استرجاع' : 'Restore',
          cancelText: this.isRTL ? 'تجاهل وحذف' : 'Discard',
          type: 'default'
        })
        if (!confirmed) {
          localStorage.removeItem('equipmentLogCreationModalDraft')
          return
        }

        const savedForm = draft.form || {}
        Object.assign(this.form, {
          date: savedForm.date || this.form.date,
          equipmentId: savedForm.equipmentId || '',
          equipmentLabel: savedForm.equipmentLabel || '',
          contractorId: savedForm.contractorId || '',
          contractorLabel: savedForm.contractorLabel || '',
          hourlyRate: savedForm.hourlyRate ?? 0,
          discount: savedForm.discount ?? 0,
          hours: savedForm.hours ?? 1,
          driverId: savedForm.driverId || '',
          driverLabel: savedForm.driverLabel || '',
          notes: savedForm.notes || '',
          isRental: Boolean(savedForm.isRental)
        })
        this.form.site = this.allLocations.find(location =>
          String(location.id) === String(savedForm.site?.id)
        ) || null
        this.form.area = this.commonAvailableAreas.find(area =>
          String(area.id) === String(savedForm.area?.id)
        ) || this.allLocations.find(location =>
          String(location.id) === String(savedForm.area?.id)
        ) || null
        this.filters.commonSiteSearch = this.form.site?.name || ''
        this.filters.commonAreaSearch = this.form.area?.name || ''
        this.restoreEquipmentFromSavedData()
        const drivers = this.drivers || []
        this.rows = (Array.isArray(draft.rows) ? draft.rows : []).map(saved => ({
          ...this.createEmptyRow(saved.date || this.form.date),
          hours: saved.hours ?? 1,
          discount: saved.discount ?? 0,
          driver: drivers.find(driver => String(driver.id) === String(saved.driver?.id)) || null,
          driverLabel: saved.driverLabel || saved.driver?.name || '',
          search: saved.search || saved.driverLabel || saved.driver?.name || '',
          notes: saved.notes || '',
          hourlyRate: saved.hourlyRate ?? this.form.hourlyRate ?? 0
        }))
        if (!this.rows.length && draft.currentStep === 2) {
          this.rows = [this.createEmptyRow()]
        }
        this.summaryCollapsed = this.rows.length > 0
        this.currentStep = [0, 1, 2].includes(draft.currentStep) ? draft.currentStep : 1
        if (this.currentStep === 2 && this.rows.length) {
          await this.$nextTick()
          this.focusNewRow(this.rows[this.rows.length - 1])
        }
      } catch (err) {
        console.warn('Failed to restore equipment log draft:', err)
        localStorage.removeItem('equipmentLogCreationModalDraft')
      }
    },
    chooseOwnership(isRental) {
      const targetIsRental = Boolean(isRental)
      const isSameMode = this.form.isRental === targetIsRental
      this.form.isRental = targetIsRental

      if (!isSameMode || (!this.form.equipmentLabel && !this.form.equipmentId)) {
        this.clearFormValuesForOwnershipSwitch()
      }

      this.currentStep = 1
      if (!this.rows || !this.rows.length) {
        this.rows = [this.createEmptyRow()]
      }
      this.loadCommonDataFromStorage()
    },
    clearFormValuesForOwnershipSwitch() {
      this.form.equipmentId = ''
      this.form.equipmentLabel = ''
      this.form.contractorId = ''
      this.form.contractorLabel = ''
      this.clearDriver()
      this.form.hourlyRate = null
      this.form.discount = 0
      this.form.hours = 1
      this.form.notes = ''
      this.form.site = null
      this.form.area = null
      this.filters.commonSiteSearch = ''
      this.filters.commonAreaSearch = ''
    },
    restoreEquipmentFromSavedData() {
      const label = (this.form.equipmentLabel || '').toString().trim()
      const items = Array.isArray(this.equipments) ? this.equipments : []
      let found = null
      if (this.form.equipmentId !== '' && this.form.equipmentId != null) {
        found = items.find(e => Number(e.id) === Number(this.form.equipmentId))
      }
      if (!found && label) {
        found = items.find(e => String(e.name || '').trim().toLowerCase() === label.toLowerCase())
      }
      if (found) {
        this.form.equipmentId = found.id != null ? Number(found.id) : ''
        this.form.equipmentLabel = found.name || label
        this.form.contractorId = found.contractorId != null ? Number(found.contractorId) : (found.contractor?.id != null ? Number(found.contractor.id) : this.form.contractorId)
        this.form.contractorLabel = found.contractorName || found.contractor?.name || this.form.contractorLabel
        if (found.hourlyRate != null && found.hourlyRate !== '') {
          this.form.hourlyRate = Number(found.hourlyRate)
        }
        this.form.isRental = this.equipmentIsRental(found)
        if (this.form.isRental) this.clearDriver()
      }
      if (this.rows && this.rows.length) {
        const hourly = Number(this.form.hourlyRate || 0)
        this.rows = this.rows.map(row => ({
          ...row,
          hourlyRate: row.hourlyRate || hourly
        }))
      }
    },
    syncFormLocationsFromModel() {
      const mv = this.modelValue || {}
      this.form.site = null
      this.form.area = null
      this.filters.commonSiteSearch = ''
      this.filters.commonAreaSearch = ''

      if (mv.site && typeof mv.site === 'object' && mv.site.id != null) {
        this.form.site = this.allLocations.find(l => l.id === mv.site.id) || mv.site
      } else if (mv.locationId != null && this.allLocations.length) {
        this.form.site = this.allLocations.find(l => l.id === Number(mv.locationId)) || null
      } else if (typeof mv.site === 'string' && mv.site.trim() && this.sites.length) {
        const found = this.sites.find(s => (s.name || '') === mv.site.trim())
        if (found) this.form.site = found
      }

      if (this.form.site) this.filters.commonSiteSearch = this.form.site.name || ''

      const areaId = mv.area?.id ?? mv.areaId
      if (this.form.site?.id && areaId != null) {
        let areas = []
        if (Array.isArray(this.form.site.children) && this.form.site.children.length) {
          areas = this.form.site.children
        } else {
          areas = this.allLocations.filter(l => l.parentId === this.form.site.id)
        }
        let found = areas.find(a => a.id === Number(areaId)) || this.allLocations.find(l => l.id === Number(areaId))
        if (found) {
          this.form.area = found
          this.filters.commonAreaSearch = found.name || ''
        }
      } else if (typeof mv.area === 'string' && mv.area.trim() && this.form.site) {
        let areas = []
        if (Array.isArray(this.form.site.children) && this.form.site.children.length) {
          areas = this.form.site.children
        } else {
          areas = this.allLocations.filter(l => l.parentId === this.form.site.id)
        }
        const found = areas.find(a => (a.name || '') === mv.area.trim())
        if (found) {
          this.form.area = found
          this.filters.commonAreaSearch = found.name || ''
        }
      }
    },
    async refreshLocations() {
      try {
        const res = await getLocations()
        this.allLocations = Array.isArray(res.data) ? res.data : []
        this.sites = this.allLocations.filter(l => !l.parentId)
      } catch (err) {
        console.warn('Failed to refresh locations', err)
      }
    },
    onCommonSiteChange() {
      if (this.form.site && this.form.site.id) {
        this.form.area = null
        this.filters.commonAreaSearch = ''
      }
    },
    hasUnsavedData() {
      const form = this.form || {}
      const hasFormData = Boolean(
        form.equipmentId || form.equipmentLabel || form.contractorId || form.contractorLabel ||
        Number(form.hourlyRate) > 0 || Number(form.discount) > 0 || Number(form.hours) !== 1 ||
        form.driverId || form.driverLabel || form.site || form.area || form.notes || form.isRental
      )
      const hasRowData = this.rows.some(row =>
        Boolean(row.date || Number(row.hours) !== 1 || Number(row.discount) ||
          row.driver || row.driverLabel || row.search || row.notes || Number(row.hourlyRate) > 0)
      )
      return hasFormData || hasRowData
    },
    async requestClose() {
      if (this.hasUnsavedData()) {
        const confirmed = await this.showConfirm({
          title: this.isRTL ? 'تنبيه' : 'Warning',
          message: this.isRTL
            ? 'لديك بيانات غير محفوظة. هل أنت متأكد أنك تريد الخروج؟'
            : 'You have unsaved data. Are you sure you want to leave?',
          confirmText: this.isRTL ? 'خروج' : 'Leave',
          cancelText: this.isRTL ? 'البقاء' : 'Stay',
          type: 'danger'
        })
        if (!confirmed) return
      }
      this.closeModal()
    },
    handleModalKeydown(event) {
      if (!this.isOpen || this.confirmDialog.show) return
      const target = event.target
      const isEditable = target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'))

      if (event.key === 'Backspace' && !isEditable) {
        event.preventDefault()
        event.stopPropagation()
      } else if (event.key === 'Escape') {
        // Let an open calendar/dropdown consume the first Escape press.
        if (hasOpenFloatingLayer()) return
        event.preventDefault()
        event.stopPropagation()
        this.requestClose()
      }
    },
    handleBeforeUnload(event) {
      if (!this.isOpen || this.isSaving || !this.hasUnsavedData()) return
      this.persistEquipmentDraft()
      event.preventDefault()
      event.returnValue = ''
    },
    closeModal() {
      this.persistEquipmentDraft()
      this.currentStep = 0
      this.$emit('close')
    },
    selectEquipment(item) {
      if (!item) { 
        this.form.equipmentId = ''
        this.form.equipmentLabel = ''
        this.form.contractorId = ''
        this.form.contractorLabel = ''
        this.clearDriver()
        return 
      }
      this.form.equipmentId = item.id != null ? Number(item.id) : ''
      this.form.equipmentLabel = item.name ?? ''
      this.form.contractorId = item.contractorId != null ? Number(item.contractorId) : ''
      this.form.contractorLabel = item.contractorName ?? item.contractor?.name ?? ''
      this.form.isRental = this.equipmentIsRental(item)
      if (this.form.isRental) this.clearDriver()
      if (item.hourlyRate != null && item.hourlyRate !== '') {
        this.form.hourlyRate = Number(item.hourlyRate)
        this.rows = (this.rows || []).map(row => ({
          ...row,
          hourlyRate: Number(item.hourlyRate)
        }))
      }
    },
    // Several machines can share a name (e.g. «هراس» from different contractors), so each option shows its owner
    equipmentContractorName(item) {
      return item?.contractorName ?? item?.contractor?.name ?? ''
    },
    equipmentOptionLabel(item) {
      const owner = this.equipmentContractorName(item)
      return owner ? `${item?.name ?? ''} — ${owner}` : (item?.name ?? '')
    },
    equipmentMatches(item, query) {
      const text = `${item?.name ?? ''} ${this.equipmentContractorName(item)}`.toLowerCase()
      return text.includes(query)
    },
    equipmentIsRental(item) {
      if (!item) return false
      if (Object.prototype.hasOwnProperty.call(item, 'isCompanyOwned')) return !item.isCompanyOwned
      if (Object.prototype.hasOwnProperty.call(item, 'isRental')) return Boolean(item.isRental)
      return Boolean(item.contractorId ?? item.contractor ?? false)
    },
    clearDriver() {
      this.form.driverId = ''
      this.form.driverLabel = ''
    },
    selectDriver(item) {
      if (!item) { this.form.driverId = ''; this.form.driverLabel = ''; return }
      this.form.driverId = item.id != null ? Number(item.id) : ''
      this.form.driverLabel = item.name ?? ''
    },
    isStep1Valid() {
      const hr = Number(this.form.hourlyRate)
      return (this.form.equipmentLabel || this.form.equipmentId) &&
        (this.form.site && this.form.site.id) &&
        !Number.isNaN(hr) && hr >= 0
    },
    goToStep2() {
      if (!this.isStep1Valid()) return
      this.currentStep = 2
      this.summaryCollapsed = true
      if (!this.rows || !this.rows.length) this.rows = [this.createEmptyRow()]
    },
    goBackToStep0() { this.currentStep = 0 },
    goBackToStep1() { this.currentStep = 1 },
    formatNumber(v) { return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) },
    // New rows inherit the header date; never auto-increment it.
    createEmptyRow(date = this.form.date) {
      return {
        id: Date.now() + Math.random(),
        date,
        hours: this.form.hours || 1,
        discount: 0,
        driver: null,
        driverLabel: '',
        notes: '',
        hourlyRate: this.form.hourlyRate || 0,
        open: false,
        search: '',
        highlightedIndex: -1
      }
    },
    addRow() {
      this.rows.push(this.createEmptyRow())
    },
    duplicateRow(index) {
      const src = this.rows[index]
      if (!src) return
      const copy = JSON.parse(JSON.stringify(src))
      copy.id = Date.now() + Math.random()
      copy.open = false
      copy.search = copy.driverLabel || ''
      this.rows.splice(index + 1, 0, copy)
    },
    removeRow(index) {
      this.rows.splice(index, 1)
      if (this.rows.length === 0) this.addRow()
    },
    filteredDrivers(row) {
      const q = (row.search || '').toLowerCase()
      return (this.drivers || []).filter(d => (d.name || '').toLowerCase().includes(q))
    },
    selectDriverRow(row, item) {
      if (!item) {
        row.driver = null
        row.driverLabel = ''
        row.search = ''
        return
      }
      row.driver = item
      row.driverLabel = item.name || ''
      row.search = item.name || ''
      row.open = false
    },
    toggleDriverDropdown(row) {
      row.open = !row.open
      if (row.open) {
        row.highlightedIndex = -1
        row.search = row.driverLabel || ''
        this.$nextTick(() => this.scheduleDriverDropdownPosition(row))
      }
    },
    onDriverFieldFocus(row) {
      row.open = true
      this.$nextTick(() => this.scheduleDriverDropdownPosition(row))
    },
    onDriverDropdownParentScroll() {
      if ((this.rows || []).some(r => r.open)) this.$forceUpdate()
    },
    scheduleDriverDropdownPosition(row) {
      if (!row?.open) return
      requestAnimationFrame(() => {
        if (row.open) this.$forceUpdate()
      })
    },
    getDriverDropdownStyle(row) {
      if (!row.driverCell) return { display: 'none' }
      const el = row.driverCell
      const rect = el.getBoundingClientRect()
      if (!rect.width && !rect.height) return { display: 'none' }
      const gap = 4
      const maxH = 160
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024
      const vh = typeof window !== 'undefined' ? window.innerHeight : 768
      let top = rect.bottom + gap
      let maxHeight = maxH
      const spaceBelow = vh - rect.bottom - gap - 8
      const spaceAbove = rect.top - 8
      if (spaceBelow < 120 && spaceAbove > spaceBelow) {
        top = Math.max(8, rect.top - gap - Math.min(maxH, spaceAbove))
        maxHeight = Math.min(maxH, Math.max(80, spaceAbove - gap))
      } else {
        maxHeight = Math.min(maxH, Math.max(80, spaceBelow))
      }
      let left = rect.left
      const width = Math.max(rect.width, 160)
      if (left + width > vw - 8) left = Math.max(8, vw - width - 8)
      if (left < 8) left = 8
      return {
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`,
        maxHeight: `${maxHeight}px`,
        overflowY: 'auto',
        zIndex: 1100
      }
    },
    onInputBlur(row) {
      // small delay to allow mousedown on dropdown items to register
      if (row._closeTimeout) clearTimeout(row._closeTimeout)
      row._closeTimeout = setTimeout(() => { row.open = false }, 150)
    },
    onDropdownKeydown(e, row, list, onConfirm) {
      const key = e.key
      const max = (list || []).length - 1
      if (key === 'ArrowDown') {
        e.preventDefault()
        row.highlightedIndex = Math.min(max, (row.highlightedIndex ||  -1) + 1)
        row.open = true
        this.$nextTick(() => this.scheduleDriverDropdownPosition(row))
        return
      }
      if (key === 'ArrowUp') {
        e.preventDefault()
        row.highlightedIndex = Math.max(0, (row.highlightedIndex || 0) - 1)
        row.open = true
        this.$nextTick(() => this.scheduleDriverDropdownPosition(row))
        return
      }
      if (key === 'Enter') {
        e.preventDefault()
        const hi = row.highlightedIndex
        if (hi != null && hi >= 0 && list && list[hi]) {
          onConfirm(list[hi])
        } else if (row.search) {
          // try exact match
          const found = (list || []).find(i => (i.name || '').toLowerCase() === (row.search || '').toLowerCase())
          if (found) onConfirm(found)
        }
        row.open = false
        return
      }
      if (key === 'Escape') {
        row.open = false
        return
      }
    },
    totalPerRow(row) {
      const h = Number(row.hours || 0)
      const r = Number(row.hourlyRate != null ? row.hourlyRate : this.form.hourlyRate || 0)
      const discount = this.isCompanyOwnedEquipment ? 0 : Number(row.discount || 0)
      return Math.max(0, h * r - discount)
    },
    handleEnterKey(index, event) {
      const rowElement = event.target.closest('tr')
      if (!rowElement) return
      const fields = Array.from(rowElement.querySelectorAll(
        'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)'
      )).filter(field => field.getClientRects().length)
      const fieldIndex = fields.indexOf(event.target)
      if (fieldIndex < 0) return
      if (fieldIndex < fields.length - 1) {
        fields[fieldIndex + 1].focus()
        return
      }
      if (index < this.rows.length - 1) {
        this.focusNewRow(index + 1)
        return
      }
      const newRow = this.createEmptyRow()
      this.rows.push(newRow)
      this.focusNewRow(newRow)
    },
    onLastFieldTab(index, event) {
      addRowOnTab(event, index === this.rows.length - 1, () => {
        this.rows.push(this.createEmptyRow())
      }, () => this.$refs.tableRef?.querySelectorAll('tbody tr'))
    },
    focusNewRow(row) {
      this.$nextTick(() => {
        const rowIndex = this.rows.indexOf(row)
        const rowElement = this.$refs.tableRef?.querySelector(`tbody tr:nth-child(${rowIndex + 1})`)
        rowElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        requestAnimationFrame(() => {
          const input = rowElement?.querySelector('input, select, textarea') || row.hoursInput
          input?.focus()
        })
      })
    },
    async save() {
      this.saveError = ''
      this.isSaving = true
      try {
        // Build payload
        let equipmentIdNumeric = Number(this.form.equipmentId)
        if (isNaN(equipmentIdNumeric)) {
          const found = (this.equipments || []).find(e => (e.name || String(e)).toString() === (this.form.equipmentLabel || ''))
          if (found && found.id != null) equipmentIdNumeric = Number(found.id)
        }
        if (isNaN(equipmentIdNumeric)) throw new Error(this.$t('equipmentLog.selectEquipment') || 'Please select equipment')

        let driverIdNumeric = Number(this.form.driverId)
        if (isNaN(driverIdNumeric)) {
          const foundDriver = (this.drivers || []).find(d => (d.name || String(d)).toString() === (this.form.driverLabel || ''))
          if (foundDriver && foundDriver.id != null) driverIdNumeric = Number(foundDriver.id)
        }
        if (isNaN(driverIdNumeric)) driverIdNumeric = null
        if (!this.isCompanyOwnedEquipment) {
          driverIdNumeric = null
          this.clearDriver()
        }

        const hourlyRateNum = Number(this.form.hourlyRate || 0)

        const commonDate = getTodayISO()

        // Build rows payload. Each row uses its own date.
        const rowsPayload = (this.rows || []).map(r => {
          const hoursVal = Number(r.hours || 0)
          const rowHourly = Number(r.hourlyRate != null ? r.hourlyRate : this.form.hourlyRate || 0)
          const rowDiscount = this.isCompanyOwnedEquipment ? 0 : Number(r.discount || 0)
          const rowDate = r.date ? formatToISODate(r.date) : commonDate
          const rowTotal = Number(Math.max(0, (hoursVal * rowHourly) - rowDiscount).toFixed(2))
          return {
            date: new Date(rowDate).toISOString(),
            hours: hoursVal,
            driverId: driverIdNumeric,
            driverLabel: this.isCompanyOwnedEquipment ? (this.form.driverLabel || '') : '',
            note: r.notes || '',
            hourlyRate: rowHourly,
            discount: rowDiscount,
            total: rowTotal
          }
        })

        const totalSum = rowsPayload.reduce((s, rr) => s + (Number(rr.total) || 0), 0)
        const hoursSum = rowsPayload.reduce((s, rr) => s + (Number(rr.hours) || 0), 0)

        const payload = {
          date: rowsPayload[0]?.date || new Date(commonDate).toISOString(),
          equipmentId: equipmentIdNumeric,
          contractorId: this.form.contractorId || null,
          driverId: driverIdNumeric,
          driverLabel: this.isCompanyOwnedEquipment ? (this.form.driverLabel || '') : '',
          hourlyRate: hourlyRateNum,
          hours: hoursSum || Number(this.form.hours || 0),
          total: Number(totalSum.toFixed(2)),
          locationId: this.form.site?.id ?? null,
          areaId: this.form.area?.id ?? null,
          site: this.form.site?.name || '',
          area: this.form.area?.name || '',
          note: this.form.notes || '',
          isRental: Boolean(this.form.isRental),
          rows: rowsPayload
        }

        this.$emit('saved', payload)
        this.closeModal()
      } catch (e) {
        this.saveError = e?.message || (this.$t('common.saveError') || 'Error saving')
      } finally {
        this.isSaving = false
      }
    },
    saveCommonDataToStorage() {
      if (this.isEditing) return
      try {
        const key = this.form.isRental ? 'equipmentLogCreationModalCommonData_rental' : 'equipmentLogCreationModalCommonData_company'
        const data = {
          date: this.form.date,
          equipmentId: this.form.equipmentId,
          equipmentLabel: this.form.equipmentLabel,
          contractorId: this.form.contractorId,
          contractorLabel: this.form.contractorLabel,
          hourlyRate: this.form.hourlyRate,
          discount: this.form.discount,
          hours: this.form.hours,
          driverId: this.form.driverId,
          driverLabel: this.form.driverLabel,
          site: this.form.site ? { id: this.form.site.id, name: this.form.site.name } : null,
          area: this.form.area ? { id: this.form.area.id, name: this.form.area.name } : null,
          notes: this.form.notes,
          isRental: this.form.isRental
        }
        localStorage.setItem(key, JSON.stringify(data))
      } catch (err) {
        console.warn('Failed to save equipment log data:', err)
      }
    },
    loadCommonDataFromStorage() {
      if (this.isEditing) return
      try {
        const key = this.form.isRental ? 'equipmentLogCreationModalCommonData_rental' : 'equipmentLogCreationModalCommonData_company'
        const saved = localStorage.getItem(key)
        if (saved) {
          const data = JSON.parse(saved)
          this.form.date = data.date || this.form.date
          this.form.equipmentId = data.equipmentId || ''
          this.form.equipmentLabel = data.equipmentLabel || ''
          this.form.contractorId = data.contractorId || ''
          this.form.contractorLabel = data.contractorLabel || ''
          this.form.hourlyRate = data.hourlyRate || 0
          this.form.discount = data.discount || 0
          this.form.hours = data.hours || 1
          this.form.driverId = data.driverId || ''
          this.form.driverLabel = data.driverLabel || ''
          this.form.notes = data.notes || ''
          this.form.isRental = data.isRental || false
          
          // Restore site
          if (data.site?.id) {
            this.form.site = this.allLocations.find(l => l.id === data.site.id) || null
            if (this.form.site) this.filters.commonSiteSearch = this.form.site.name
          }
          
          // Restore area
          if (data.area?.id && this.form.site) {
            let found = null
            if (Array.isArray(this.form.site.children) && this.form.site.children.length) {
              found = this.form.site.children.find(c => c.id === data.area.id) || null
            }
            if (!found) found = this.allLocations.find(l => l.id === data.area.id) || null
            this.form.area = found
            if (this.form.area) this.filters.commonAreaSearch = this.form.area.name
          }
          this.restoreEquipmentFromSavedData()
        }
      } catch (err) {
        console.warn('Failed to load equipment log data:', err)
      }
    }
  },
  mounted() {
    window.addEventListener('keydown', this.handleModalKeydown, true)
    window.addEventListener('beforeunload', this.handleBeforeUnload)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.handleModalKeydown, true)
    window.removeEventListener('beforeunload', this.handleBeforeUnload)
  }
}
</script>

<style scoped>
.modal-body-container { min-height: 0; }
.equipment-rows-container { overflow: auto; overscroll-behavior: contain; }
</style>

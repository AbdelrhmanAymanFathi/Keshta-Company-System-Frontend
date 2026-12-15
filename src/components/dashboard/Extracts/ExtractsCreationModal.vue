<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'">
    <ShadcnButton variant="outline" size="native"
      v-if="showTriggerButton"
      @click="openModal"
      class="theme-button px-3 py-2 text-sm rounded-lg  font-medium shadow-md transition sm:px-6 sm:py-3"
    >
      {{ triggerText }}
    </ShadcnButton>

    <teleport to="body">
      <transition name="kc-modal">
        <div
          v-if="isOpen"
          class="fixed inset-0 bg-black/60 flex items-center justify-center z-[var(--layout-z-modal,200)] p-4 overflow-hidden"
          :dir="isRTL ? 'rtl' : 'ltr'"
          @click.self="requestClose"
        >
          <div v-modal-focus class="kc-modal-panel bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] max-h-[95vh] flex flex-col overflow-hidden">
          <div class="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
            <h2 class="text-2xl font-bold theme-heading">
              {{ currentStep === 1 ? modalTitleComputed : ($t('labels.enterDetails') || 'Enter Details') }}
            </h2>
            <ShadcnButton variant="outline" size="native"
              @click="requestClose"
              class="theme-text-muted hover:theme-text-primary text-3xl leading-none focus:outline-none"
            >
              ×
            </ShadcnButton>
          </div>

          <div class="modal-body-container relative flex min-h-0 flex-1 flex-col overflow-y-auto p-2 sm:p-4">
            <div v-if="currentStep === 1" class="w-full">
              <h3 class="text-lg font-bold mb-8 text-center theme-text-primary">{{ $t('labels.step1BasicData') }}</h3>

              <div class="max-w-6xl mx-auto">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('labels.dateFrom') || 'Date From' }} <span class="text-red-600">*</span>
                    </label>
                    <div class="relative">
                      <CalendarDaysIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                      <DateField
                        v-model="commonData.dateFrom"
                        :default-to-today="true"
                        class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-11 pe-4 text-sm theme-input-focus transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('labels.dateTo') || 'Date To' }} <span class="text-red-600">*</span>
                    </label>
                    <div class="relative">
                      <CalendarDaysIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                      <DateField
                        v-model="commonData.dateTo"
                        :default-to-today="true"
                        class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-11 pe-4 text-sm theme-input-focus transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('labels.site') }} <span class="text-red-600">*</span>
                    </label>
                    <div class="relative flex items-center gap-2">
                      <div class="flex-1 relative">
                        <SearchDropdown
                          v-model="filters.commonSiteSearch"
                          :items="sites"
                          :allItems="sites"
                          :placeholder="$t('labels.site')"
                          :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                          @select="selectSite"
                          clearable
                          :clearAriaLabel="$t('labels.clear')"
                          @clear="() => { commonData.site = null; filters.commonSiteSearch = '' }"
                        >
                          <template #prefix>
                            <MapPinIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                          </template>
                        </SearchDropdown>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('labels.area') }}</label>
                    <div class="relative flex items-center gap-2">
                      <div class="flex-1 relative">
                        <SearchDropdown
                          v-model="filters.commonAreaSearch"
                          :items="commonAvailableAreas"
                          :allItems="commonAvailableAreas"
                          :placeholder="$t('labels.area')"
                          :disabled="!commonData.site"
                          :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm disabled:bg-gray-100 disabled:cursor-not-allowed'"
                          @select="selectArea"
                          clearable
                          :clearAriaLabel="$t('labels.clear')"
                          @clear="() => { commonData.area = null; filters.commonAreaSearch = '' }"
                        >
                          <template #prefix>
                            <MapIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                          </template>
                        </SearchDropdown>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('labels.contractor') }} <span class="text-red-600">*</span>
                    </label>
                    <div class="relative flex items-center gap-2">
                      <div class="flex-1 relative">
                        <SearchDropdown
                          v-model="filters.commonContractorSearch"
                          :items="contractors"
                          :allItems="contractors"
                          :placeholder="$t('labels.contractor')"
                          :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                          @select="selectContractor"
                          clearable
                          :clearAriaLabel="$t('labels.clear')"
                          @clear="() => { commonData.contractor = null; filters.commonContractorSearch = '' }"
                        >
                          <template #prefix>
                            <UserGroupIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                          </template>
                        </SearchDropdown>
                      </div>
                    </div>
                  </div>

                  <!-- <div>
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('labels.crusher') }} <span class="text-red-600">*</span>
                    </label>
                    <div class="relative flex items-center gap-2">
                      <div class="flex-1 relative">
                        <SearchDropdown
                          v-model="filters.commonCrusherSearch"
                          :items="crushers"
                          :allItems="crushers"
                          :placeholder="$t('labels.crusher')"
                          :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                          @select="selectCrusher"
                        >
                          <template #prefix>
                            <ThemeIcon name="settings" class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                          </template>
                        </SearchDropdown>
                      </div>
                    </div>
                  </div> -->

                  <div class="col-span-full">
                    <label class="block text-sm font-medium theme-text-secondary mb-1.5">{{ $t('labels.notes') }}</label>
                    <textarea
                      v-model="commonData.notes"
                      rows="3"
                      class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm theme-input-focus transition"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div class="mt-10 flex justify-end gap-6">
                <ShadcnButton variant="outline" size="native"
                  @click="requestClose"
                  class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition"
                >
                  {{ $t('labels.cancel') }}
                </ShadcnButton>
                <ShadcnButton variant="outline" size="native"
                  @click="goToStep2"
                  :disabled="!isStep1Valid()"
                  class="px-10 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-3"
                >
                  {{ $t('labels.next') }}
                  <ArrowRightIcon class="w-6 h-6 transition-transform rtl:rotate-180" />
                </ShadcnButton>
              </div>
            </div>

            <div v-else class="flex min-h-0 flex-1 flex-col">
              <div class="flex items-center justify-between mb-8">
                <ShadcnButton variant="outline" size="native"
                  @click="goBackToStep1"
                  class="flex items-center gap-3 theme-text hover:theme-accent-muted font-medium transition"
                >
                  <ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />
                  {{ $t('labels.back') }}
                </ShadcnButton>
                <h3 class="text-lg font-bold theme-text-primary">{{ $t('labels.step2Data') }}</h3>
                <div></div>
              </div>

              <div :class="[entrySummaryClass, 'theme-dashboard-bg-soft border theme-border rounded-lg px-3 py-2 mb-3', { 'is-collapsed': summaryCollapsed }]">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="text-sm font-bold theme-accent-muted">{{ $t('labels.summary') }}</h4>
                  <button type="button" class="rounded border border-gray-300 px-2 py-1 text-xs theme-text-secondary hover:theme-hover-soft" :aria-expanded="!summaryCollapsed" @click="summaryCollapsed = !summaryCollapsed">
                    {{ summaryCollapsed ? '▾' : '▴' }}
                  </button>
                </div>
                <dl class="entry-summary-body mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-4 text-sm">
                  <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.dateFrom') || 'Date From' }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.dateFrom || '-' }}</dd>
                  </div>
                  <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.dateTo') || 'Date To' }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.dateTo || '-' }}</dd>
                  </div>
                  <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.site') }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.site?.name || '-' }}</dd>
                  </div>
                  <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.area') }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.area?.name || '-' }}</dd>
                  </div>
                  <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.contractor') }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.contractor?.name || '-' }}</dd>
                  </div>
                  <!-- <div class="flex flex-col">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.crusher') }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.crusher?.name || '-' }}</dd>
                  </div> -->
                  <div class="flex flex-col col-span-full">
                    <dt class="font-semibold theme-text-secondary">{{ $t('labels.notes') }}:</dt>
                    <dd class="theme-text-primary mt-1">{{ commonData.notes || '-' }}</dd>
                  </div>
                </dl>
              </div>

              <div class="mb-6">
                <ShadcnButton variant="outline" size="native"
                  @click="addRow"
                  class="bg-green-600 theme-text-light px-4 py-2 rounded-lg hover:bg-green-700 font-medium shadow-md transition"
                >
                  + {{ $t('labels.addRow') }}
                </ShadcnButton>
              </div>

              <StickyTotalsStrip
                :values="[{ label: $t('labels.subtotal'), value: formatCurrency(subtotal) }]"
                :count="rows.length"
              />

              <div :class="[entryShellClass, 'extract-rows-container relative rounded-lg border border-gray-200 p-2']" @focusin="scrollFieldIntoView($event)">
                <div :class="[entryScrollClass, 'min-w-full']">
                  <table ref="tableRef" :class="[entryTableClass, 'w-full divide-y divide-gray-200 border rounded-lg']">
                    <thead :class="[entryHeaderClass, 'sticky top-0']">
                      <tr>
                        <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary w-12">{{ $t('#') }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.item') }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.quantity') || 'Quantity' }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.price') }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.discount') || 'Discount' }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.total') }}</th>
                        <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary">{{ $t('labels.actions') }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 bg-white">
                      <tr v-for="(row, index) in rows" :key="row.id">
                        <td class="px-4 py-3 text-center text-sm theme-text-secondary">{{ index + 1 }}</td>
                        <td class="px-3 py-2">
                          <SearchDropdown
                            v-model="row.itemSearch"
                            :items="extractItems"
                            :allItems="extractItems"
                            itemLabel="name"
                            :placeholder="$t('labels.item')"
                            :inputClass="'w-full px-2 py-1 text-sm theme-input-focus'"
                            :dir="isRTL ? 'rtl' : 'ltr'"
                            teleportTarget="body"
                            clearable
                            :clearAriaLabel="$t('labels.clear')"
                            @select="(item) => selectRowItem(row, item)"
                            @clear="() => clearRowItem(row)"
                            @keydown.delete="(event) => clearRowItem(row, event)"
                          />
                        </td>
                        <td class="px-3 py-2">
                          <input
                            :ref="el => row.quantityInput = el"
                            v-model="row.quantity"
                            type="number"
                            step="1"
                            @input="syncRowTotal(row)"
                            @keydown.enter.prevent="handleEnterKey(index, $event)"
                            class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]"
                          />
                        </td>
                        
                        <td class="px-3 py-2">
                          <input
                            v-model.number="row.price"
                            type="number"
                            min="0"
                            step="0.01"
                            @input="syncRowTotal(row)"
                            @keydown.enter.prevent="handleEnterKey(index, $event)"
                            class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]"
                          />
                        </td>
                        <td class="px-3 py-2">
                          <input
                            v-model.number="row.discount"
                            type="number"
                            min="0"
                            step="0.01"
                            @input="syncRowTotal(row)"
                            @keydown.tab="onLastFieldTab(index, $event)"
                            @keydown.enter.prevent="handleEnterKey(index, $event)"
                            class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]"
                          />
                        </td>
                        <td class="px-3 py-2 text-sm font-semibold theme-text">
                          {{ formatCurrency(totalPerRow(row)) }}
                        </td>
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

              <div :class="[entryFooterClass, 'flex justify-end gap-6']">
                <ShadcnButton variant="outline" size="native"
                  @click="goBackToStep1"
                  class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition flex items-center gap-3"
                >
                  <ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />
                  {{ $t('labels.back') }}
                </ShadcnButton>
                <ShadcnButton variant="outline" size="native"
                  @click="saveData"
                  :disabled="isSaving"
                  class="px-10 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-3"
                >
                  {{ isSaving ? $t('labels.saving') : $t('labels.save') }}
                  <CheckIcon class="w-6 h-6" />
                </ShadcnButton>
              </div>

              <p v-if="saveError" class="mt-6 text-center text-red-600 font-medium text-lg">
                {{ saveError }}
              </p>
            </div>
          </div>
          </div>
        </div>
      </transition>
    </teleport>

    <ConfirmDialog
      :show="confirmDialog.show"
      :title="confirmDialog.title"
      :message="confirmDialog.message"
      :confirm-text="confirmDialog.confirmText"
      :cancel-text="confirmDialog.cancelText"
      :type="confirmDialog.type"
      @confirm="confirmDialog.onConfirm()"
      @cancel="confirmDialog.onCancel()"
    />
  </div>
</template>

<script>
import {
  CalendarDaysIcon,
  MapPinIcon,
  MapIcon,
  UserGroupIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  DocumentDuplicateIcon,
  TrashIcon
} from '@acme/icon-packs/legacy'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import DateField from '@/components/shared/DateField.vue'
import StickyTotalsStrip from '@/components/shared/StickyTotalsStrip.vue'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'
import normalizeItem from '@/utils/normalizeItem'
import { hasOpenFloatingLayer } from '@/utils/floatingLayer'
import { parseCreateExtract } from '@/validators/extracts'
import { createExtract, getExtract, updateExtract } from '@/services/extracts'
import { useEntryRow } from '@/composables/useEntryRow'
import { useEntryTableLayout } from '@/composables/useEntryTableLayout'

const { addRowOnTab } = useEntryRow()
const { shellClass: entryShellClass, scrollClass: entryScrollClass, tableClass: entryTableClass, headerClass: entryHeaderClass, footerClass: entryFooterClass, summaryClass: entrySummaryClass } = useEntryTableLayout()
import {
  getContractors,
  getLocations,
  getCrushers,
  getExportItems
} from '@/api'

export default {
  name: 'ExtractsCreationModal',
  components: {
    SearchDropdown,
    DateField,
    CalendarDaysIcon,
    MapPinIcon,
    MapIcon,
    UserGroupIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    DocumentDuplicateIcon,
    TrashIcon,
    StickyTotalsStrip,
    ConfirmDialog
  },
  emits: ['saved', 'close'],
  props: {
    showTriggerButton: { type: Boolean, default: true },
    triggerButtonText: { type: String, default: '' },
    modalTitle: { type: String, default: '' },
    isEditing: { type: Boolean, default: false },
    extractId: { type: [Number, String], default: null }
  },
  data() {
    return {
      entryShellClass,
      entryScrollClass,
      entryTableClass,
      entryHeaderClass,
      entryFooterClass,
      entrySummaryClass,
      summaryCollapsed: false,
      isOpen: false,
      currentStep: 1,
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
      tableRef: null,
      commonData: this.getDefaultCommonData(),
      rows: [],
      items: [],
      contractors: [],
      locations: [],
      crushers: [],
      sites: [],
      allLocations: [],
      filters: {
        commonSiteSearch: '',
        commonAreaSearch: '',
        commonContractorSearch: '',
        commonCrusherSearch: ''
      }
    }
  },
  computed: {
    triggerText() {
      return this.triggerButtonText || (this.$t ? this.$t('dashboard.newExtract') + ' +' : 'New Extract +')
    },
    modalTitleComputed() {
      if (this.isEditing) {
        return this.$t ? this.$t('labels.edit') || 'Edit Extract' : 'Edit Extract'
      }
      return this.modalTitle || (this.$t ? this.$t('dashboard.newExtract') : 'New Extract')
    },
    isRTL() {
      return this.$i18n?.locale === 'ar'
    },
    extractItems() {
      return this.items.filter(item => item && (item.availableForExtracts === true || item.availableForExports === true))
    },
    commonAvailableAreas() {
      if (!this.commonData.site) return []
      if (Array.isArray(this.commonData.site.children) && this.commonData.site.children.length) {
        return this.commonData.site.children
      }
      return this.allLocations.filter(location => location.parentId === this.commonData.site.id)
    },
    subtotal() {
      return this.rows.reduce((sum, row) => sum + this.totalPerRow(row), 0)
    }
  },
  watch: {
    '$i18n.locale'() {
      if (this.isOpen || this.items.length) this.loadExportItems()
    },
    commonData: {
      deep: true,
      handler() {
        this.persistExtractDraft()
      }
    },
    rows: {
      deep: true,
      handler() {
        this.persistExtractDraft()
      }
    }
  },
  methods: {
    scrollFieldIntoView(event) {
      const el = event && event.target
      if (!(el instanceof HTMLElement)) return
      this.$nextTick(() => {
        requestAnimationFrame(() => {
          el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
        })
      })
    },
    getDefaultCommonData() {
      return {
        dateFrom: '',
        dateTo: '',
        site: null,
        area: null,
        contractor: null,
        crusher: null,
        notes: '',
        idempotencyKey: ''
      }
    },
    getDefaultRow() {
      return {
        id: Date.now() + Math.random(),
        itemId: '',
        item: null,
        itemSearch: '',
        quantity: '',
        price: '',
        discount: 0,
        total: 0,
        quantityInput: null
      }
    },
    resetState() {
      this.currentStep = 1
      this.isSaving = false
      this.saveError = ''
      this.commonData = this.getDefaultCommonData()
      this.rows = []
      this.filters = {
        commonSiteSearch: '',
        commonAreaSearch: '',
        commonContractorSearch: '',
        commonCrusherSearch: ''
      }
    },
    async openModal() {
      this.isRestoringDraft = true
      this.resetState()
      this.isOpen = true
      await this.loadInitialData()
      if (this.isEditing && this.extractId) {
        try {
          const ext = await getExtract(this.extractId)
          if (ext) {
            this.commonData.dateFrom = ext.dateFrom ? ext.dateFrom.split('T')[0] : ''
            this.commonData.dateTo = ext.dateTo ? ext.dateTo.split('T')[0] : ''
            this.commonData.notes = ext.notes || ''
             const findLoc = (id) => {
               if (!id) return null
               const findInTree = (list, targetId) => {
                 for (const item of list) {
                   if (item.id === targetId) return item
                   if (item.children && item.children.length) {
                     const found = findInTree(item.children, targetId)
                     if (found) return found
                   }
                 }
                 return null
               }
               return findInTree(this.allLocations, id)
             }

             this.commonData.site = findLoc(ext.locationId)
             this.filters.commonSiteSearch = this.commonData.site?.name || ''

             this.commonData.area = findLoc(ext.areaId)
             this.filters.commonAreaSearch = this.commonData.area?.name || ''

             this.commonData.contractor = this.contractors.find(c => c.id === ext.contractorId) || null
             this.filters.commonContractorSearch = this.commonData.contractor?.name || ''

            if (ext.lines && ext.lines.length) {
              this.rows = ext.lines.map(l => ({
                id: l.id || (Date.now() + Math.random()),
                itemId: l.itemId || '',
                itemSearch: l.item?.name || '',
                price: l.price != null ? Number(l.price) : '',
                quantity: l.quantity != null ? Number(l.quantity) : 1,
                discount: l.discount != null ? Number(l.discount) : 0,
                total: l.total != null ? Number(l.total) : 0
              }))
            } else {
              this.rows = [this.createEmptyRow()]
            }
            this.currentStep = 2
            this.summaryCollapsed = true
          }
        } catch (error) {
          console.error('Failed to load extract detail for editing:', error)
          this.saveError = error?.message || 'Failed to load extract'
        }
      } else {
        this.loadCommonDataFromStorage()
        await this.restoreExtractDraftIfPresent()
      }
      this.isRestoringDraft = false
    },
    extractDraftEntity(value) {
      return value ? { id: value.id, name: value.name } : null
    },
    persistExtractDraft() {
      if (!this.isOpen || this.isRestoringDraft || this.isSaving || this.isEditing) return
      try {
        if (!this.hasUnsavedData()) {
          localStorage.removeItem('extractsCreationModalDraft')
          return
        }
        localStorage.setItem('extractsCreationModalDraft', JSON.stringify({
          currentStep: this.currentStep,
          commonData: {
            dateFrom: this.commonData.dateFrom,
            dateTo: this.commonData.dateTo,
            site: this.extractDraftEntity(this.commonData.site),
            area: this.extractDraftEntity(this.commonData.area),
            contractor: this.extractDraftEntity(this.commonData.contractor),
            crusher: this.extractDraftEntity(this.commonData.crusher),
            notes: this.commonData.notes
          },
          rows: this.rows.map(row => ({
            itemId: row.itemId,
            item: this.extractDraftEntity(row.item),
            itemSearch: row.itemSearch,
            quantity: row.quantity,
            price: row.price,
            discount: row.discount,
            total: row.total
          }))
        }))
      } catch (err) {
        console.warn('Failed to save extracts draft:', err)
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
    async restoreExtractDraftIfPresent() {
      let savedDraft
      try {
        savedDraft = localStorage.getItem('extractsCreationModalDraft')
      } catch (err) {
        console.warn('Failed to read extracts draft:', err)
        return
      }
      if (!savedDraft) return

      try {
        const draft = JSON.parse(savedDraft)
        const title = this.isRTL ? 'استرجاع المسودة' : 'Restore Draft'
        const message = this.isRTL
          ? 'توجد مسودة مستخلصات محفوظة. هل تريد استرجاعها؟'
          : 'A saved extracts draft was found. Would you like to restore it?'
        const confirmed = await this.showConfirm({
          title,
          message,
          confirmText: this.isRTL ? 'استرجاع' : 'Restore',
          cancelText: this.isRTL ? 'تجاهل وحذف' : 'Discard',
          type: 'default'
        })
        if (!confirmed) {
          localStorage.removeItem('extractsCreationModalDraft')
          return
        }
        const common = draft.commonData || {}
        const findById = (list, id) => (list || []).find(item => String(item.id) === String(id)) || null
        const findLocation = id => {
          const visit = locations => {
            for (const location of locations || []) {
              if (String(location.id) === String(id)) return location
              const child = visit(location.children)
              if (child) return child
            }
            return null
          }
          return visit(this.allLocations)
        }
        this.commonData.dateFrom = common.dateFrom || ''
        this.commonData.dateTo = common.dateTo || ''
        this.commonData.site = findLocation(common.site?.id)
        this.commonData.area = findLocation(common.area?.id)
        this.commonData.contractor = findById(this.contractors, common.contractor?.id)
        this.commonData.crusher = findById(this.crushers, common.crusher?.id)
        this.commonData.notes = common.notes || ''
        this.filters.commonSiteSearch = this.commonData.site?.name || ''
        this.filters.commonAreaSearch = this.commonData.area?.name || ''
        this.filters.commonContractorSearch = this.commonData.contractor?.name || ''
        this.filters.commonCrusherSearch = this.commonData.crusher?.name || ''
        this.rows = (Array.isArray(draft.rows) ? draft.rows : []).map(saved => {
          const item = findById(this.items, saved.itemId || saved.item?.id)
          return {
            ...this.getDefaultRow(),
            itemId: saved.itemId || item?.id || '',
            item,
            itemSearch: item?.name || saved.itemSearch || saved.item?.name || '',
            quantity: saved.quantity ?? '',
            price: saved.price ?? '',
            discount: saved.discount ?? 0,
            total: saved.total ?? 0
          }
        })
        if (!this.rows.length && draft.currentStep === 2) this.rows = [this.getDefaultRow()]
        this.summaryCollapsed = this.rows.length > 0
        this.currentStep = draft.currentStep === 2 ? 2 : 1
        if (this.currentStep === 2 && this.rows.length) {
          await this.$nextTick()
          this.focusNewRow(this.rows.length - 1)
        }
      } catch (err) {
        console.warn('Failed to restore extracts draft:', err)
        localStorage.removeItem('extractsCreationModalDraft')
      }
    },
    closeModal() {
      if (!this.isEditing) {
        this.persistExtractDraft()
        this.saveCommonDataToStorage()
      }
      this.isOpen = false
      this.resetState()
      this.$emit('close')
    },
    async loadInitialData() {
      try {
        await Promise.all([
          this.refreshLocations(),
          this.loadLookups(),
          this.loadExportItems()
        ])
      } catch (error) {
        console.error('Failed to load initial data:', error)
      }
    },
    async refreshLocations() {
      try {
        const res = await getLocations()
        this.allLocations = Array.isArray(res.data) ? res.data : []
        this.sites = this.allLocations.filter(location => !location.parentId)
      } catch (error) {
        console.warn('Failed to refresh locations', error)
      }
    },
    async loadLookups() {
      try {
        const [contractorsRes, crushersRes] = await Promise.all([
          getContractors({ pageSize: 1000, mode: 'extracts' }),
          getCrushers()
        ])

        const extractArray = (res) => {
          if (res?.data?.items) return Array.isArray(res.data.items) ? res.data.items : []
          if (Array.isArray(res?.data)) return res.data
          if (res?.data && typeof res.data === 'object') {
            const firstValue = Object.values(res.data)[0]
            return Array.isArray(firstValue) ? firstValue : []
          }
          return []
        }

        this.contractors = extractArray(contractorsRes)
        this.crushers = extractArray(crushersRes)
      } catch (error) {
        console.error('loadLookups failed:', error)
      }
    },
    async loadExportItems() {
      try {
        const res = await getExportItems({ mode: 'extracts' })
        const raw = Array.isArray(res.data) ? res.data : (res.data?.items || res.data?.data || [])
        this.items = raw.map(normalizeItem)
      } catch (error) {
        console.warn('Failed to load export items', error)
      }
    },
    selectRowItem(row, item) {
      if (!row || !item) return

      row.item = item
      row.itemId = item.id
      row.itemSearch = item.name

      const maybePrice =
        item.currentPrice ??
        item.defaultExtractPrice ??
        item.defaultExportPrice ??
        item.price ??
        item.current_price

      const parsedPrice = Number(maybePrice)

      if (!Number.isNaN(parsedPrice)) {
        row.price = parsedPrice
      }

      this.syncRowTotal(row)

      this.$nextTick(() => {
        row.quantityInput?.focus?.()
      })
    },
    clearRowItem(row, event) {
      if (!row.itemSearch && !row.item) return
      event?.preventDefault()
      row.item = null
      row.itemId = ''
      row.itemSearch = ''
    },
    selectSite(site) {
      this.commonData.site = site
      this.filters.commonSiteSearch = site?.name || ''
      this.commonData.area = null
      this.filters.commonAreaSearch = ''
    },
    selectArea(area) {
      this.commonData.area = area
      this.filters.commonAreaSearch = area?.name || ''
    },
    selectContractor(contractor) {
      this.commonData.contractor = contractor
      this.filters.commonContractorSearch = contractor?.name || ''
    },
    selectCrusher(crusher) {
      this.commonData.crusher = crusher
      this.filters.commonCrusherSearch = crusher?.name || ''
    },
    isStep1Valid() {
      return Boolean(
        this.commonData.dateFrom &&
        this.commonData.dateTo &&
        this.commonData.dateTo >= this.commonData.dateFrom &&
        this.commonData.site &&
        this.commonData.contractor
      )
    },
    goToStep2() {
      if (!this.isStep1Valid()) return
      this.currentStep = 2
      this.summaryCollapsed = true
      if (!this.rows.length) {
        this.rows = [this.getDefaultRow()]
      }
    },
    goBackToStep1() {
      this.currentStep = 1
    },
    syncRowTotal(row) {
      // const price = Number(row.price || 0)
      // const quantity = Math.max(1, Number(row.quantity || 0))
      // row.quantity = quantity
      row.total = this.totalPerRow(row)
    },
    totalPerRow(row) {
      const quantity = row.quantity === '' || row.quantity === null || row.quantity === undefined
        ? 0
        : Number(row.quantity)

      const price = row.price === '' || row.price === null || row.price === undefined
        ? 0
        : Number(row.price)

      const discount = row.discount === '' || row.discount === null || row.discount === undefined
        ? 0
        : Number(row.discount)

      return Math.max(0, (quantity * price) - Math.max(0, discount))
    },
    addRow() {
      this.rows.push(this.getDefaultRow())
    },
    duplicateRow(index) {
      const source = this.rows[index]
      if (!source) return
      const copy = {
        ...JSON.parse(JSON.stringify(source)),
        id: Date.now() + Math.random(),
        quantityInput: null
      }
      this.rows.splice(index + 1, 0, copy)
    },
    removeRow(index) {
      this.rows.splice(index, 1)
      if (!this.rows.length) this.addRow()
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
      const newRowIndex = this.rows.length
      this.addRow()
      this.focusNewRow(newRowIndex)
    },
    focusNewRow(index) {
      this.$nextTick(() => {
        const row = this.$refs.tableRef?.querySelectorAll('tbody tr')[index]
        if (!row) return
        row.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        requestAnimationFrame(() => {
          row.querySelector('input, select, textarea')?.focus()
        })
      })
    },
    onLastFieldTab(index, event) {
      addRowOnTab(event, index === this.rows.length - 1, () => this.addRow(),
        () => this.$refs.tableRef?.querySelectorAll('tbody tr'))
    },
    hasUnsavedData() {
      const common = this.commonData || {}
      const hasCommonData = Boolean(
        common.dateFrom || common.dateTo || common.site || common.area ||
        common.contractor || common.crusher || common.notes
      )
      const hasRowData = this.rows.some(row =>
        Boolean(row.itemId || row.item || row.itemSearch || row.quantity !== '' ||
          row.price !== '' || Number(row.discount) > 0)
      )
      return hasCommonData || hasRowData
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
      this.persistExtractDraft()
      event.preventDefault()
      event.returnValue = ''
    },
    formatCurrency(value) {
      if (value === undefined || value === null || value === '') return '-'
      const number = Number(value)
      if (Number.isNaN(number)) return value
      const rtl = this.$i18n?.locale === 'ar'
      const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number)
      return rtl && formatted.startsWith('-') ? '\u200E' + formatted : formatted
    },
    toNumericId(value) {
      if (value === '' || value === null || value === undefined) return undefined
      const numericValue = Number(value)
      return Number.isFinite(numericValue) ? numericValue : undefined
    },
    genIdempotencyKey() {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
      return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    },
    async saveData() {
      this.saveError = ''
      this.isSaving = true

      try {

        
        // const lines = this.rows
        //   .map(row => {
        //     const quantity = Number(row.quantity)
        //     const rawPrice = row.price === '' || row.price === null || row.price === undefined ? null : Number(row.price)
        //     const price = rawPrice !== null && !Number.isNaN(rawPrice) ? rawPrice : undefined

        //     if (!row.quantity || Number.isNaN(quantity) || quantity <= 0) {
        //       throw new Error('Quantity is required')
        //     }

        //     const line = {
        //       itemId: this.toNumericId(row.itemId),
        //       quantity
        //     }
        //     if (price !== undefined) {
        //       line.price = price
        //       line.total = Number((price * quantity).toFixed(2))
        //     }
        //     return line
        //   })
        //   .filter(line => line.itemId && line.quantity > 0)

        // if (!lines.length) {
        //   this.saveError = this.$t('labels.noData') || 'No data'
        //   this.isSaving = false
        //   return
        // }

        const payload = {
          dateFrom: this.commonData.dateFrom,
          dateTo: this.commonData.dateTo,
          contractorId: this.toNumericId(this.commonData.contractor?.id),
          locationId: this.toNumericId(this.commonData.site?.id),
          areaId: this.toNumericId(this.commonData.area?.id),
          notes: this.commonData.notes || '',
          total: Number(this.subtotal.toFixed(2)),
          lines: this.rows.map(row => ({
            itemId: Number(row.itemId),
            quantity: Number(row.quantity),
            price: Number(row.price),
            discount: Math.max(0, Number(row.discount || 0)),
            total: Number(Math.max(0, Number(row.price) * Number(row.quantity)).toFixed(2))
          })),
          idempotencyKey: this.commonData.idempotencyKey || this.genIdempotencyKey()
        }

        parseCreateExtract(payload)

        let res
        if (this.isEditing && this.extractId) {
          res = await updateExtract(this.extractId, payload)
          const isRTL = this.$i18n?.locale === 'ar'
          this.$toast?.success(isRTL ? 'تم حفظ التعديل وإرساله للمراجعة بنجاح' : 'Edit request submitted for approval successfully')
        } else {
          res = await createExtract(payload)
        }

        if (!this.isEditing) {
          try {
            localStorage.removeItem('extractsCreationModalDraft')
          } catch (storageError) {
            console.warn('Failed to clear extracts draft after save:', storageError)
          }
        }
        this.$emit('saved', res)
        this.closeModal()
      } catch (error) {
        console.error('Failed to create extract', error)
        this.saveError = error?.response?.data?.message || error?.message || 'Save failed'
      } finally {
        this.isSaving = false
      }
    },
    saveCommonDataToStorage() {
      try {
        const data = {
          dateFrom: this.commonData.dateFrom,
          dateTo: this.commonData.dateTo,
          site: this.commonData.site ? { id: this.commonData.site.id, name: this.commonData.site.name } : null,
          area: this.commonData.area ? { id: this.commonData.area.id, name: this.commonData.area.name } : null,
          contractor: this.commonData.contractor ? { id: this.commonData.contractor.id, name: this.commonData.contractor.name } : null,
          crusher: this.commonData.crusher ? { id: this.commonData.crusher.id, name: this.commonData.crusher.name } : null,
          notes: this.commonData.notes
        }
        localStorage.setItem('extractsCreationModalCommonData', JSON.stringify(data))
      } catch (err) {
        console.warn('Failed to save extracts data:', err)
      }
    },
    loadCommonDataFromStorage() {
      try {
        const saved = localStorage.getItem('extractsCreationModalCommonData')
        if (saved) {
          const data = JSON.parse(saved)
          this.commonData.dateFrom = data.dateFrom || ''
          this.commonData.dateTo = data.dateTo || ''
          this.commonData.notes = data.notes || ''
          
          // Restore site
          if (data.site?.id) {
            this.commonData.site = this.allLocations.find(l => l.id === data.site.id) || null
            if (this.commonData.site) this.filters.commonSiteSearch = this.commonData.site.name
          }
          
          // Restore area
          if (data.area?.id && this.commonData.site) {
            let found = null
            if (Array.isArray(this.commonData.site.children) && this.commonData.site.children.length) {
              found = this.commonData.site.children.find(c => c.id === data.area.id) || null
            }
            if (!found) found = this.allLocations.find(l => l.id === data.area.id) || null
            this.commonData.area = found
            if (this.commonData.area) this.filters.commonAreaSearch = this.commonData.area.name
          }
          
          // Restore contractor
          if (data.contractor?.id) {
            this.commonData.contractor = this.contractors.find(c => c.id === data.contractor.id) || null
            if (this.commonData.contractor) this.filters.commonContractorSearch = this.commonData.contractor.name
          }
          
          // Restore crusher
          if (data.crusher?.id) {
            this.commonData.crusher = this.crushers.find(c => c.id === data.crusher.id) || null
            if (this.commonData.crusher) this.filters.commonCrusherSearch = this.commonData.crusher.name
          }
        }
      } catch (err) {
        console.warn('Failed to load extracts data:', err)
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
.no-spinner::-webkit-outer-spin-button,
.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.no-spinner {
  appearance: textfield;
  -moz-appearance: textfield;
}

.modal-body-container {
  max-height: 70vh;
}

.extract-rows-container {
  overflow: auto;
  overscroll-behavior: contain;
}

</style>

<template>
  <!-- Modal (no internal trigger button anymore) -->
  <teleport to="body">
    <transition name="kc-modal">
      <div
        v-if="isOpen"
        :dir="isRTL ? 'rtl' : 'ltr'"
        class="fixed inset-0 bg-black/60 flex items-center justify-center z-[var(--layout-z-modal,200)] p-4 overflow-hidden"
        @click.self="requestClose"
      >
        <div v-modal-focus class="kc-modal-panel bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] max-h-[95vh] flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
          <h2 class="text-2xl font-bold theme-heading">
            {{ currentStep === 1 ? modalTitleComputed : ($t('transport.enterTransports') || 'إدخال النقل') }}
          </h2>
          <ShadcnButton variant="outline" size="native"
            @click="requestClose"
            class="theme-text-muted hover:theme-text-primary text-3xl leading-none focus:outline-none"
          >
            ×
          </ShadcnButton>
        </div>

        <!-- Body -->
        <div
          class="modal-body-container relative flex min-h-0 flex-1 flex-col p-2 sm:p-4"
          :class="currentStep === 2 ? 'overflow-hidden' : 'overflow-y-auto'"
        >
          <!-- STEP 1 -->
          <div v-if="currentStep === 1" class="w-full">
            <h3 class="text-lg font-bold mb-8 text-center theme-text-primary">
              {{ $t('transport.step1BasicData') || 'الخطوة 1: البيانات الأساسية' }}
            </h3>

            <div class="max-w-6xl mx-auto">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                <!-- Date was moved to Step 2 -->

                <!-- Item -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('labels.item') }} <span class="text-red-600">*</span>
                  </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model:modelValue="filters.commonItemSearch" :items="items" :all-items="items"
                        :placeholder="$t('labels.item')" :itemKey="'id'" :itemLabel="'name'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="selectCommonItem"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { commonData.item = null; filters.commonItemSearch = '' }">
                        <template #prefix>
                          <ArchiveBoxIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- From Location -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('transport.location') || $t('transport.fromLocation') }} <span class="text-red-600">*</span>
                    </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model:modelValue="filters.commonFromLocSearch" :items="locations"
                        :placeholder="$t('transport.location')" :itemKey="'id'" :itemLabel="locLabel"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="(sel) => { commonData.location = sel; commonData.area = null; filters.commonToLocSearch = ''; filters.commonFromLocSearch = sel.name + (sel.parentName ? ' (' + sel.parentName + ')' : ''); }"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { commonData.location = null; commonData.area = null; filters.commonFromLocSearch = ''; filters.commonToLocSearch = '' }">
                        <template #prefix>
                          <MapPinIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- To Location -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                      {{ $t('transport.area') || $t('transport.toLocation') }} <span class="text-red-600">*</span>
                    </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model:modelValue="filters.commonToLocSearch" :items="(commonData.location?.children && Array.isArray(commonData.location.children)) ? commonData.location.children : []"
                        :placeholder="$t('transport.area')" :itemKey="'id'" :itemLabel="'name'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="(sel) => { commonData.area = sel; filters.commonToLocSearch = sel.name; try{ saveCommonDataToStorage() }catch(e){} }"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { commonData.area = null; filters.commonToLocSearch = '' }">
                        <template #prefix>
                          <MapPinIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- Contractor -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('transport.contractor') }} <span class="text-red-600">*</span>
                  </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model:modelValue="filters.commonContractorSearch" :items="contractors"
                        :placeholder="$t('transport.contractor')" :itemKey="'id'" :itemLabel="'name'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="selectCommonContractor"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { commonData.contractor = null; filters.commonContractorSearch = ''; commonData.vehicle = null; filters.commonVehicleSearch = ''; vehicleCompanyCapacity = 0; }">
                        <template #prefix>
                          <UserGroupIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- Vehicle (moved to header) -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('labels.vehicle') }} <span class="text-red-600">*</span>
                  </label>
                  <div class="relative flex items-center gap-2">
                    <div class="flex-1 relative">
                      <SearchDropdown v-model:modelValue="filters.commonVehicleSearch" :items="filteredCommonVehicles"
                        :all-items="filteredCommonVehicles" :placeholder="$t('labels.vehicle')" :itemKey="'id'" :itemLabel="'name'"
                        :inputClass="'w-full px-3 py-2.5 ps-11 border border-gray-300 rounded-lg focus:outline-none theme-input-focus text-sm'"
                        @select="selectCommonVehicle"
                        clearable
                        :clearAriaLabel="$t('labels.clear')"
                        @clear="() => { commonData.vehicle = null; filters.commonVehicleSearch = ''; vehicleCompanyCapacity = 0; rows.forEach(r => { r.vehicle = null }) }">
                        <template #prefix>
                          <ArchiveBoxIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                        </template>
                      </SearchDropdown>
                    </div>
                  </div>
                </div>

                <!-- Vehicle Company Capacity (header) -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('transport.vehicleCapacity') }}
                  </label>
                  <div class="relative">
                    <ArchiveBoxIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                    <input
                      type="number"
                      v-model.number="vehicleCompanyCapacity"
                      step="0.01"
                      min="0"
                      class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-11 pe-4 text-sm theme-input-focus transition"
                    />
                  </div>
                </div>

                <!-- Distance moved to per-row inputs in Step 2 -->

                <!-- First Km Price -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('transport.firstKmPrice') }}
                  </label>
                  <div class="relative">
                    <CurrencyDollarIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                    <input
                      type="number"
                      v-model.number="commonData.firstKmPrice"
                      step="0.01"
                      min="0"
                      class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-11 pe-4 text-sm theme-input-focus transition"
                    />
                  </div>
                </div>

                <!-- Per Km Price -->
                <div>
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('transport.perKmPrice') }}
                  </label>
                  <div class="relative">
                    <CurrencyDollarIcon class="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 theme-caption pointer-events-none" />
                    <input
                      type="number"
                      v-model.number="commonData.perKmPrice"
                      step="0.01"
                      min="0"
                      class="w-full border border-gray-300 rounded-lg px-4 py-2.5 ps-11 pe-4 text-sm theme-input-focus transition"
                    />
                  </div>
                </div>

                <!-- Notes (spans full row) -->
                <div class="col-span-full">
                  <label class="block text-sm font-medium theme-text-secondary mb-1.5">
                    {{ $t('transport.notes') }}
                  </label>
                  <textarea
                    v-model="commonData.notes"
                    rows="3"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm theme-input-focus transition"
                  ></textarea>
                </div>
              </div>
            </div>

            <!-- Next / Cancel Buttons -->
            <div class="mt-10 flex justify-end gap-6">
              <ShadcnButton variant="outline" size="native"
                @click="requestClose"
                class="px-10 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition"
              >
                {{ $t('common.cancel') || 'إلغاء' }}
              </ShadcnButton>
              <ShadcnButton variant="outline" size="native"
                @click="goToStep2"
                :disabled="!isStep1Valid()"
                class="px-10 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-3"
              >
                {{ $t('common.next') || 'التالي' }}
                <ArrowRightIcon class="w-6 h-6 transition-transform rtl:rotate-180" />
              </ShadcnButton>
            </div>
          </div>

          <!-- STEP 2 -->
          <div v-else class="flex min-h-0 flex-1 flex-col overflow-hidden">
            <!-- Summary Card -->
            <div :class="[entrySummaryClass, 'theme-dashboard-bg-soft mb-2 shrink-0 rounded-lg border theme-border px-3 py-2', { 'is-collapsed': summaryCollapsed }]">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-xs font-bold theme-accent-muted">{{ $t('labels.summary') || 'ملخص' }}</h4>
                <div class="flex items-center gap-2">
                  <label class="whitespace-nowrap text-xs font-semibold theme-text-secondary">{{ $t('transport.date') || 'Date' }}</label>
                  <DateField v-model="commonData.date" :default-to-today="true" class="w-36" />
                  <button type="button" class="rounded border border-gray-300 px-2 py-1 text-xs theme-text-secondary hover:theme-hover-soft" :aria-expanded="!summaryCollapsed" @click="summaryCollapsed = !summaryCollapsed">
                    {{ summaryCollapsed ? '▾' : '▴' }}
                  </button>
                </div>
              </div>
              <dl class="entry-summary-body mt-1 grid grid-cols-4 gap-x-2 gap-y-1 text-xs sm:grid-cols-5">
                <!-- Date removed from summary (handled per-row) -->
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('labels.item') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.item?.name || '-' }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.location') || $t('transport.fromLocation') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.location?.name || '-' }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.area') || $t('transport.toLocation') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.area?.name || '-' }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.contractor') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.contractor?.name || '-' }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('labels.vehicle') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.vehicle?.name || '-' }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.vehicleCapacity') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ formatNumber(vehicleCompanyCapacity || commonData.vehicle?.companyCapacity) }}</dd>
                </div>
                <!-- Distance is shown per-row now -->
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.firstKmPrice') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ formatNumber(commonData.firstKmPrice) }}</dd>
                </div>
                <div class="flex min-w-0 flex-col">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.perKmPrice') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ formatNumber(commonData.perKmPrice) }}</dd>
                </div>
                <div class="col-span-full flex min-w-0 flex-col sm:col-span-2">
                  <dt class="truncate font-semibold theme-text-secondary">{{ $t('transport.notes') }}:</dt>
                  <dd class="mt-0.5 truncate theme-text-primary">{{ commonData.notes || '-' }}</dd>
                </div>
              </dl>
            </div>

            <StickyTotalsStrip
              :values="[
                { label: $t('transport.subtotal'), value: formatNumber(subtotal) },
                { label: $t('transport.totalDiscount'), value: '- ' + formatNumber(totalDiscount) },
                { label: $t('transport.grandTotal'), value: formatNumber(grandTotal) }
              ]"
              :count="rows.length"
            />

            <!-- Table for Variable Data (Trips) -->
            <div :class="[entryShellClass, 'relative rounded-lg border border-gray-200 p-1']" @focusin="scrollFieldIntoView($event)">
              <div :class="[entryScrollClass, 'transport-rows-container']">
                <table ref="tableRef" :class="[entryTableClass, 'w-full divide-y divide-gray-200 border rounded-lg']">
                  <thead :class="[entryHeaderClass, 'sticky top-0']">
                    <tr>
                      <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary w-12">{{ $t('#') }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">
                        {{ $t('transport.date') || 'Date' }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">
                          {{ $t('labels.discount') }}</th>
                        <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">
                          {{ $t('transport.count') || 'Count' }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">
                        {{ $t('transport.distanceKm') || 'Distance (Km)' }}</th>
                      <th class="px-4 py-3 text-start text-xs font-medium theme-text-secondary whitespace-nowrap">
                        {{ $t('transport.total') }}</th>
                      <th class="px-4 py-3 text-center text-xs font-medium theme-text-secondary">{{ $t('labels.actions') }}
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200 bg-white">
                    <tr v-for="(row, index) in rows" :key="row.id">
                      <td class="px-4 py-3 text-center text-sm theme-text-secondary">{{ index + 1 }}</td>
                      <!-- Row Date -->
                      <td class="px-3 py-2">
                        <DateField v-model="row.date" :default-to-today="true"
                          @keydown.enter.prevent="handleEnterKey(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus text-sm scroll-mb-[8rem]" />
                      </td>
                      <!-- Discount -->
                      <td class="px-3 py-2">
                        <input type="number" v-model.number="row.discount" step="0.01"
                          @keydown.enter.prevent="handleEnterKey(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]" />
                      </td>
                      <!-- Count -->
                      <td class="px-3 py-2">
                        <input type="number" v-model.number="row.count" min="1" step="1"
                          @keydown.enter.prevent="handleEnterKey(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]" />
                      </td>
                      <!-- Distance per Row -->
                      <td class="px-3 py-2">
                        <input type="number" v-model.number="row.distanceKm" step="0.1" min="0"
                          @keydown.enter.prevent="handleEnterKey(index, $event)"
                          @keydown.tab="onLastFieldTab(index, $event)"
                          class="w-full border border-gray-300 rounded px-2 py-1  theme-input-focus no-spinner scroll-mb-[8rem]" />
                      </td>
                      <!-- Total per Row -->
                      <td class="px-3 py-2 text-sm font-semibold theme-text">
                        {{ formatNumber(totalPerRow(row)) }}
                      </td>
                      <!-- Actions -->
                      <td class="px-4 py-3 text-center">
                        <div class="flex justify-center gap-3">
                          <ShadcnButton variant="outline" size="native" @click="duplicateRow(index)" class="theme-text hover:theme-accent-muted transition"
                            title="Duplicate" tabindex="-1">
                            <DocumentDuplicateIcon class="w-5 h-5" />
                          </ShadcnButton>
                          <ShadcnButton variant="outline" size="native" @click="removeRow(index)" class="text-red-600 hover:text-red-800 transition"
                            title="Delete" tabindex="-1">
                            <TrashIcon class="w-5 h-5" />
                          </ShadcnButton>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <!-- Save / Back Buttons -->
            <div :class="[entryFooterClass, 'flex shrink-0 justify-end gap-3']">
              <ShadcnButton variant="outline" size="native" @click="goBackToStep1"
                class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium theme-text-secondary transition flex items-center gap-2">
                <ArrowLeftIcon class="w-6 h-6 transition-transform rtl:rotate-180" />
                {{ $t('common.back') }}
              </ShadcnButton>
              <ShadcnButton variant="outline" size="native" @click="saveData" :disabled="isSaving"
                class="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed theme-text-light rounded-lg font-medium transition flex items-center gap-2">
                {{ isSaving ? $t('common.saving') : $t('common.save') }}
                <CheckIcon class="w-6 h-6" />
              </ShadcnButton>
            </div>
            <p v-if="saveError" class="mt-1 shrink-0 text-center text-red-600 font-medium text-sm">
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

  <!-- Dialog: Add Location -->
  <div v-if="showAddLocation" class="fixed inset-0 bg-black/30 flex items-center justify-center z-[var(--layout-z-nested-modal,210)]">
    <div v-modal-focus="{ onEscape: () => { showAddLocation = false; pendingField = null } }" class="bg-white p-6 rounded shadow w-96">
      <h3 class="text-lg font-bold mb-2">{{ $t('supply.addSite') }}</h3>
      <label class="block text-sm mb-1">{{ $t('supply.name') }}</label>
      <input v-model="newLocationName" :placeholder="$t('supply.siteName')" class="w-full border rounded px-2 py-1 mb-3" />
      <label class="block text-sm mb-1">{{ $t('supply.under') }}</label>
      <select v-model="newLocationParentId" class="w-full border rounded px-2 py-1 mb-3">
        <option :value="null">{{ $t('common.select') }}</option>
        <option v-for="loc in locations" :key="loc.id" :value="loc.id">{{ loc.name }}</option>
      </select>
      <div class="flex gap-2 justify-end">
        <ShadcnButton variant="outline" size="native" @click="showAddLocation = false; pendingField = null" class="px-3 py-1 border rounded">{{ $t('common.cancel') }}</ShadcnButton>
        <ShadcnButton variant="outline" size="native" @click="addLocation" :disabled="!newLocationName || addingLocation"
          class="bg-green-600 theme-text-light px-3 py-1 rounded">
          {{ addingLocation ? $t('supply.adding') : $t('labels.add') }}
        </ShadcnButton>
      </div>
      <div v-if="locationError" class="text-red-600 text-sm mt-2">{{ locationError }}</div>
    </div>
  </div>
</template>

<script>
import {
  createTransport,
  updateTransport,
  getContractors,
  getContractorsWithVehicles,
  getVehicles,
  getLocations,
  createLocation,
  getItems
} from '@/api'
import { matchesVehicleName } from '@/utils/normalizeVehicleName'
import {
  ArchiveBoxIcon,
  MapPinIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ArrowLeftIcon,
  DocumentDuplicateIcon,
  TrashIcon,
  CheckIcon,
  ArrowRightIcon
} from '@acme/icon-packs/legacy'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import DateField from '@/components/shared/DateField.vue'
import StickyTotalsStrip from '@/components/shared/StickyTotalsStrip.vue'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'
import { formatToISODate, getTodayISO } from '@/utils/dateUtils'
import { hasOpenFloatingLayer } from '@/utils/floatingLayer'
import { useEntryRow } from '@/composables/useEntryRow'
import { useEntryTableLayout } from '@/composables/useEntryTableLayout'

const { addRowOnTab } = useEntryRow()
const { shellClass: entryShellClass, scrollClass: entryScrollClass, tableClass: entryTableClass, headerClass: entryHeaderClass, footerClass: entryFooterClass, summaryClass: entrySummaryClass } = useEntryTableLayout()

export default {
  name: 'TransportModal',
  components: {
    ArchiveBoxIcon,
    MapPinIcon,
    UserGroupIcon,
    CurrencyDollarIcon,
    ArrowLeftIcon,
    DocumentDuplicateIcon,
    TrashIcon,
    CheckIcon,
    ArrowRightIcon
    ,SearchDropdown,
    DateField,
    StickyTotalsStrip,
    ConfirmDialog
  },
  props: {
    isOpen: {
      type: Boolean,
      default: false
    },
    modalTitle: {
      type: String,
      default: ''
    },
    transport: {
      type: Object,
      default: null
    }
  },
  emits: ['close', 'saved'],
  data() {
    return {
      currentStep: 1,
      summaryCollapsed: false,
      entryShellClass,
      entryScrollClass,
      entryTableClass,
      entryHeaderClass,
      entryFooterClass,
      entrySummaryClass,
      commonData: {
        date: getTodayISO(),
        item: null,
        location: null,
        vehicle: null,
        area: null,
        contractor: null,
        distanceKm: 0,
        firstKmPrice: 0,
        perKmPrice: 0,
        notes: ''
      },
      isSaving: false,
      isRestoringDraft: false,
      locations: [],
      contractors: [],
      contractorsWithVehicles: [],
      items: [],
      vehicles: [],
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
      locationError: '',
        vehicleCompanyCapacity: 0,
      showAddLocation: false,
      newLocationName: '',
      newLocationParentId: null,
      addingLocation: false,
      pendingField: null,
      rows: [],
      // highlighted indexes for common dropdowns
      highlightedCommonItemIndex: -1,
      highlightedCommonFromLocIndex: -1,
      highlightedCommonToLocIndex: -1,
      highlightedCommonContractorIndex: -1,
      highlightedCommonVehicleIndex: -1,
      filters: {
        commonItemSearch: '',
        showCommonItemDropdown: false,
        commonFromLocSearch: '',
        showCommonFromLocDropdown: false,
        commonToLocSearch: '',
        showCommonToLocDropdown: false,
        commonContractorSearch: '',
        showCommonContractorDropdown: false
        ,commonVehicleSearch: '',
        showCommonVehicleDropdown: false
      }
    }
  },
  computed: {
    modalTitleComputed() {
      return this.modalTitle || (this.$t ? this.$t('transport.addTransport') : 'Add Transport')
    },
    filteredCommonItems() {
      if (!this.filters.showCommonItemDropdown) return []
      if (!this.filters.commonItemSearch) return this.items
      return this.items.filter(i =>
        i.name.toLowerCase().includes(this.filters.commonItemSearch.toLowerCase())
      )
    },
    filteredCommonFromLocs() {
      if (!this.filters.showCommonFromLocDropdown) return []
      if (!this.filters.commonFromLocSearch) return this.locations
      return this.locations.filter(l =>
        (l.name).toLowerCase().includes(this.filters.commonFromLocSearch.toLowerCase())
      )
    },
    filteredCommonToLocs() {
      if (!this.filters.showCommonToLocDropdown) return []
      // Use only the `children` array from the selected location as areas.
      // If `children` is missing or empty, return an empty list (do not fallback to parentId filtering).
      let base = []
      if (this.commonData.location?.children && Array.isArray(this.commonData.location.children) && this.commonData.location.children.length) {
        base = this.commonData.location.children.map(c => ({ ...c, parentName: this.commonData.location.name }))
      } else {
        base = []
      }
      if (!this.filters.commonToLocSearch) return base
      return base.filter(l =>
        (l.name).toLowerCase().includes(this.filters.commonToLocSearch.toLowerCase())
      )
    },
    filteredCommonContractors() {
      if (!this.filters.showCommonContractorDropdown) return []
      if (!this.filters.commonContractorSearch) return this.contractors
      return this.contractors.filter(c =>
        c.name.toLowerCase().includes(this.filters.commonContractorSearch.toLowerCase())
      )
    },
    filteredCommonVehicles() {
      const q = (this.filters.commonVehicleSearch || '').toLowerCase()
      if (!this.commonData.contractor?.id) return []
      let list = this.getAvailableVehiclesForContractor(this.commonData.contractor.id)
      if (!q) return list
      return list.filter(v => (v.name || '').toLowerCase().includes(q))
    },
    subtotal() {
      return this.rows.reduce((sum, row) => sum + this.perTripBeforeDiscount(row), 0)
    },
    totalDiscount() {
      // `discount` is measured in meters (reduces vehicle capacity).
      // Compute monetary discount by removing `appliedMeters` from capacity,
      // so it affects the whole base (firstKmPrice + perKmPrice*(distance-1)).
      // The discount applies once to all trips in the row, not per trip.
      return this.rows.reduce((sum, row) => {
        const distance = Number(row.distanceKm || 0)
        const base = this.commonData.firstKmPrice + Math.max(0, (distance - 1)) * this.commonData.perKmPrice
        const discountMeters = Number(row.discount) || 0
        const capacity = Number(row.companyCapacity || this.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)
        const count = Number(row.count || 1)
        const appliedMeters = Math.min(discountMeters, Math.max(0, capacity) * count)
        return sum + base * appliedMeters
      }, 0)
    },
    grandTotal() {
      return Math.max(0, this.subtotal - this.totalDiscount)
    },
    isRTL() {
      return this.$i18n.locale === 'ar'
    }
  },
  watch: {
    isOpen: {
      immediate: true,
      async handler(newVal) {
        if (newVal) {
          await this.openModal()
        } else {
          this.currentStep = 1
          this.rows = []
          this.saveError = ''
          this.saveCommonDataToStorage()
        }
      }
    },
    transport(newVal) {
      if (newVal && this.isOpen) {
        this.populateForm()
      }
    }
    ,
    commonData: {
      deep: true,
      handler() {
        this.persistTransportDraft()
      }
    },
    rows: {
      deep: true,
      handler() {
        this.persistTransportDraft()
      }
    },
    'commonData.area'() {
      // auto-save selected area to localStorage whenever it changes
      try {
        try {
          localStorage.removeItem('transportCreationModalDraft')
        } catch (storageError) {
          console.warn('Failed to clear transport draft after save:', storageError)
        }
        this.saveCommonDataToStorage()
      } catch (err) {
        console.warn('Failed to auto-save area to storage', err)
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
    locLabel(loc) {
      if (!loc) return ''
      return loc.name + (loc.parentName ? ` (${loc.parentName})` : '')
    },
    handleGlobalClick(e) {
      const isClickInTable = e.target.closest('table') || e.target.closest('thead') || e.target.closest('tbody')
      const isClickInDropdown = e.target.closest('.dropdown-container') // add class="dropdown-container" to your dropdown div
      const isClickInVehicleCell = e.target.closest('td')?.querySelector('input[type="text"]') === e.target
      if (!isClickInTable && !isClickInDropdown && !isClickInVehicleCell) {
        this.rows.forEach(row => { row.open = false })
      }
    },
    toggleVehicleDropdown(row) {
      row.open = !row.open
      if (row.open) {
        this.$nextTick(() => {
          const input = row.vehicleCell.querySelector('input')
          if (input) input.focus()
        })
      }
    },
    handleVehicleBlur(row) {
      setTimeout(() => {
        if (!row.vehicleCell.contains(document.activeElement)) {
          row.open = false
        }
      }, 100)
    },
    onLastFieldTab(index, event) {
      addRowOnTab(event, index === this.rows.length - 1, () => {
        // New rows inherit the header date; never auto-increment it.
        this.summaryCollapsed = true
        this.rows.push(this.createEmptyRow())
      }, () => this.$refs.tableRef?.querySelectorAll('tbody tr'))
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
    isStep1Valid() {
      return this.commonData.item &&
        this.commonData.location &&
        this.commonData.area &&
        this.commonData.vehicle &&
        this.commonData.contractor &&
        (this.commonData.firstKmPrice > 0 || this.commonData.perKmPrice > 0)
    },
    goToStep2() {
      if (!this.isStep1Valid()) return
      this.currentStep = 2
      if (!this.commonData.date) this.commonData.date = getTodayISO()
      this.summaryCollapsed = true
      this.rows = [this.createEmptyRow()]
      this.saveCommonDataToStorage()
    },
    goBackToStep1() {
      this.currentStep = 1
    },
    async openModal() {
      this.isRestoringDraft = true
      this.currentStep = 1
      this.rows = []
      this.saveError = ''
      try {
        await this.loadInitialData()
        if (this.transport) {
          this.loadCommonDataFromStorage()
          this.populateForm()
          return
        }

        const savedDraft = localStorage.getItem('transportCreationModalDraft')
        if (savedDraft) {
          try {
            const draft = JSON.parse(savedDraft)
            const title = this.isRTL ? 'استرجاع المسودة' : 'Restore Draft'
            const message = this.isRTL
              ? 'توجد مسودة نقل محفوظة. هل تريد استرجاعها؟'
              : 'A saved transport draft was found. Would you like to restore it?'
            const confirmed = await this.showConfirm({
              title,
              message,
              confirmText: this.isRTL ? 'استرجاع' : 'Restore',
              cancelText: this.isRTL ? 'تجاهل وحذف' : 'Discard',
              type: 'default'
            })
            if (confirmed) {
              this.restoreTransportDraft(draft)
            } else {
              localStorage.removeItem('transportCreationModalDraft')
              this.loadCommonDataFromStorage()
            }
          } catch (err) {
            console.warn('Failed to restore transport draft:', err)
            localStorage.removeItem('transportCreationModalDraft')
            this.loadCommonDataFromStorage()
          }
        } else {
          this.loadCommonDataFromStorage()
        }
      } finally {
        this.isRestoringDraft = false
      }
    },
    transportDraftEntity(value) {
      return value ? { id: value.id, name: value.name } : null
    },
    persistTransportDraft() {
      if (!this.isOpen || this.isRestoringDraft || this.isSaving || this.transport) return
      try {
        if (!this.hasUnsavedData()) {
          localStorage.removeItem('transportCreationModalDraft')
          return
        }
        localStorage.setItem('transportCreationModalDraft', JSON.stringify({
          currentStep: this.currentStep,
          commonData: {
            date: this.commonData.date,
            item: this.transportDraftEntity(this.commonData.item),
            location: this.transportDraftEntity(this.commonData.location),
            area: this.transportDraftEntity(this.commonData.area),
            vehicle: this.transportDraftEntity(this.commonData.vehicle),
            contractor: this.transportDraftEntity(this.commonData.contractor),
            distanceKm: this.commonData.distanceKm,
            firstKmPrice: this.commonData.firstKmPrice,
            perKmPrice: this.commonData.perKmPrice,
            notes: this.commonData.notes,
            vehicleCompanyCapacity: this.vehicleCompanyCapacity
          },
          rows: this.rows.map(row => ({
            date: row.date,
            discount: row.discount,
            companyCapacity: row.companyCapacity,
            count: row.count,
            distanceKm: row.distanceKm,
            vehicle: this.transportDraftEntity(row.vehicle),
            search: row.search
          }))
        }))
      } catch (err) {
        console.warn('Failed to save transport draft:', err)
      }
    },
    restoreTransportDraft(draft) {
      const common = draft?.commonData || {}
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
        return visit(this.locations)
      }

      this.commonData.date = common.date || ''
      this.commonData.item = findById(this.items, common.item?.id)
      this.commonData.location = findLocation(common.location?.id)
      this.commonData.area = findLocation(common.area?.id)
      this.commonData.contractor = findById(this.contractors, common.contractor?.id)
      this.commonData.vehicle = findById(this.vehicles, common.vehicle?.id)
      this.commonData.distanceKm = common.distanceKm || 0
      this.commonData.firstKmPrice = common.firstKmPrice || 0
      this.commonData.perKmPrice = common.perKmPrice || 0
      this.commonData.notes = common.notes || ''
      this.vehicleCompanyCapacity = Number(common.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)
      this.filters.commonItemSearch = this.commonData.item?.name || ''
      this.filters.commonFromLocSearch = this.commonData.location ? this.locLabel(this.commonData.location) : ''
      this.filters.commonToLocSearch = this.commonData.area?.name || ''
      this.filters.commonContractorSearch = this.commonData.contractor?.name || ''
      this.filters.commonVehicleSearch = this.commonData.vehicle?.name || ''
      this.rows = (Array.isArray(draft?.rows) ? draft.rows : []).map(saved => ({
        ...this.createEmptyRow(),
        date: saved.date || '',
        discount: saved.discount ?? 0,
        companyCapacity: saved.companyCapacity ?? this.vehicleCompanyCapacity,
        count: saved.count ?? 1,
        distanceKm: saved.distanceKm ?? 0,
        vehicle: findById(this.vehicles, saved.vehicle?.id) || this.commonData.vehicle,
        search: saved.search || saved.vehicle?.name || ''
      }))
      if (!this.rows.length && draft?.currentStep === 2) this.rows = [this.createEmptyRow()]
      this.summaryCollapsed = this.rows.length > 0
      this.rows.forEach(row => {
        row.availableVehicles = this.getAvailableVehiclesForContractor(this.commonData.contractor?.id)
      })
      this.currentStep = draft?.currentStep === 2 ? 2 : 1
      this.$nextTick(() => {
        if (this.currentStep === 2 && this.rows.length) this.focusNewRow(this.rows.length - 1)
      })
    },
    hasUnsavedData() {
      const common = this.commonData || {}
      const hasCommonData = Boolean(
        common.item || common.location || common.area || common.vehicle ||
        common.contractor || common.date || common.distanceKm || common.firstKmPrice ||
        common.perKmPrice || common.notes
      )
      const hasRowData = this.rows.some(row =>
        Boolean(row.date || row.discount || row.count !== 1 || row.distanceKm || row.vehicle ||
          row.companyCapacity || row.search)
      )
      return hasCommonData || hasRowData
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
      this.persistTransportDraft()
      event.preventDefault()
      event.returnValue = ''
    },
    closeModal() {
      this.persistTransportDraft()
      this.$emit('close')
    },
    async loadInitialData() {
      await Promise.all([
        this.refreshLocations(),
        this.loadLookups(),
        this.loadItems()
      ])
    },
    loadCommonDataFromStorage() {
      try {
        const saved = localStorage.getItem('transportCreationModalCommonData')
        if (saved) {
          const data = JSON.parse(saved)
          if (data.item?.id) {
            this.commonData.item = this.items.find(i => i.id === data.item.id) || null
            if (this.commonData.item) this.filters.commonItemSearch = this.commonData.item.name
          }
          if (data.location?.id) {
            this.commonData.location = this.locations.find(l => l.id === data.location.id) || null
            if (this.commonData.location) this.filters.commonFromLocSearch = this.commonData.location.name
          }
          if (data.area?.id) {
            // Prefer searching within the selected location's children, fallback to global lookup
            let found = null
            if (this.commonData.location) {
              if (Array.isArray(this.commonData.location.children) && this.commonData.location.children.length) {
                found = this.commonData.location.children.find(c => c.id === data.area.id) || null
              }
            }
            if (!found) {
              found = this.locations.find(l => l.id === data.area.id) || null
            }
            this.commonData.area = found
            if (this.commonData.area) this.filters.commonToLocSearch = this.commonData.area.name
          }
          if (data.contractor?.id) {
            this.commonData.contractor = this.contractors.find(c => c.id === data.contractor.id) || null
            if (this.commonData.contractor) this.filters.commonContractorSearch = this.commonData.contractor.name
          }
          if (data.vehicle?.id) {
            this.commonData.vehicle = this.vehicles.find(v => v.id === data.vehicle.id) || null
            if (this.commonData.vehicle) this.filters.commonVehicleSearch = this.commonData.vehicle.name
          }
          // load persisted vehicle company capacity if present
          if (typeof data.vehicleCompanyCapacity !== 'undefined') {
            this.vehicleCompanyCapacity = Number(data.vehicleCompanyCapacity || 0)
          }
          this.commonData.distanceKm = data.distanceKm || 0
          this.commonData.firstKmPrice = data.firstKmPrice || 0
          this.commonData.perKmPrice = data.perKmPrice || 0
          this.commonData.notes = data.notes || ''
        }
      } catch (err) {
        console.warn('Failed to load common data:', err)
      }
    },
    saveCommonDataToStorage() {
      try {
        const data = {
          date: this.commonData.date,
          item: this.commonData.item ? { id: this.commonData.item.id, name: this.commonData.item.name } : null,
          location: this.commonData.location ? { id: this.commonData.location.id, name: this.commonData.location.name } : null,
          area: this.commonData.area ? { id: this.commonData.area.id, name: this.commonData.area.name } : null,
          contractor: this.commonData.contractor ? { id: this.commonData.contractor.id, name: this.commonData.contractor.name } : null,
          vehicle: this.commonData.vehicle ? { id: this.commonData.vehicle.id, name: this.commonData.vehicle.name } : null,
          distanceKm: this.commonData.distanceKm,
          firstKmPrice: this.commonData.firstKmPrice,
          perKmPrice: this.commonData.perKmPrice,
          notes: this.commonData.notes,
          vehicleCompanyCapacity: this.vehicleCompanyCapacity
        }
        localStorage.setItem('transportCreationModalCommonData', JSON.stringify(data))
      } catch (err) {
        console.warn('Failed to save common data:', err)
      }
    },
    closeDropdownDelayed(dropdownName) {
      setTimeout(() => {
        this.filters[dropdownName] = false
      }, 200)
    },
    createEmptyRow() {
      const row = {
        id: Date.now() + Math.random(),
        search: '',
        open: false,
        discount: 0,
        companyCapacity: 0,
        vehicle: null,
        availableVehicles: [],
        // per-row variable fields
        count: 1,
        distanceKm: 0,
        date: this.commonData.date || getTodayISO(),
        highlightedVehicleIndex: -1
      }
      // rows inherit the header-selected vehicle by default
      row.vehicle = this.commonData.vehicle || null
      // default companyCapacity for row comes from selected header vehicle capacity
      row.companyCapacity = Number(this.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)
      row.availableVehicles = this.getAvailableVehiclesForContractor(this.commonData.contractor?.id)
      return row
    },
    addRow() {
      this.rows.push(this.createEmptyRow())
    },
    duplicateRow(index) {
      const src = this.rows[index]
      if (!src) return
      const copy = { ...src, id: Date.now() + Math.random(), search: '', open: false }
      this.rows.splice(index + 1, 0, copy)
    },
    removeRow(index) {
      this.rows.splice(index, 1)
      if (this.rows.length === 0) this.addRow()
    },
    handleEnterKey(index, event) {
      const row = event.target.closest('tr')
      if (!row) return
      const fields = Array.from(row.querySelectorAll(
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
      // New rows inherit the header date; never auto-increment it.
      this.summaryCollapsed = true
      this.rows.push(this.createEmptyRow())
      this.focusNewRow(index + 1)
    },
    filteredVehicles(row) {
      const q = row.search?.toLowerCase() || ''
      return (row.availableVehicles || []).filter(v =>
        matchesVehicleName(v.name, q)
      )
    },

    getVehicleContractorId(vehicle, fallbackContractorId = null) {
      return vehicle?.contractorId ??
        vehicle?.contractor_id ??
        vehicle?.contractor?.id ??
        vehicle?.ownerId ??
        vehicle?.owner_id ??
        fallbackContractorId
    },

    normalizeVehicle(vehicle, fallbackContractorId = null) {
      const contractorId = this.getVehicleContractorId(vehicle, fallbackContractorId)
      return {
        ...vehicle,
        contractorId: contractorId !== null && contractorId !== undefined && contractorId !== ''
          ? Number(contractorId)
          : null
      }
    },

    getAvailableVehiclesForContractor(contractorId) {
      if (!contractorId) return [...this.vehicles]

      const currentContractorId = Number(contractorId)
      const contractorWithVehicles = this.contractorsWithVehicles.find(c => Number(c.id) === currentContractorId)

      if (Array.isArray(contractorWithVehicles?.vehicles) && contractorWithVehicles.vehicles.length) {
        return contractorWithVehicles.vehicles.map(vehicle => this.normalizeVehicle(vehicle, contractorWithVehicles.id))
      }

      return this.vehicles.filter(v => Number(v.contractorId) === currentContractorId)
    },

    // Dropdown keyboard navigation helper
    onDropdownKeydown(e, keyRef, list, onConfirm) {
      // keyRef: either a string property name on this (e.g. 'highlightedCommonItemIndex')
      // or an object representing a row which uses row.highlightedVehicleIndex
      const getIndex = () => {
        if (typeof keyRef === 'string') return this[keyRef] ?? -1
        if (typeof keyRef === 'object') return keyRef.highlightedVehicleIndex ?? -1
        return -1
      }
      const setIndex = (i) => {
        if (typeof keyRef === 'string') this[keyRef] = i
        else if (typeof keyRef === 'object') this.$set ? this.$set(keyRef, 'highlightedVehicleIndex', i) : (keyRef.highlightedVehicleIndex = i)
      }

      const listArr = Array.isArray(list) ? list : []
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const idx = getIndex()
        const next = (idx >= 0) ? Math.min(idx + 1, listArr.length - 1) : 0
        setIndex(next)
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        const idx = getIndex()
        const prev = (idx > 0) ? idx - 1 : 0
        setIndex(prev)
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        const idx = getIndex()
        if (idx >= 0 && idx < listArr.length) {
          onConfirm(listArr[idx])
        }
        return
      }
      if (e.key === 'Escape') {
        // close dropdowns
        this.rows.forEach(r => { r.open = false })
        return
      }
    },
    getVehicleDropdownStyle(row) {
      if (!row.vehicleCell) return {}
      const rect = row.vehicleCell.getBoundingClientRect()
      const containerRect = document.querySelector('.modal-body-container')?.getBoundingClientRect()
      if (!containerRect) return {}
      const relativeTop = rect.top - containerRect.top
      const relativeLeft = rect.left - containerRect.left
      return {
        top: `${relativeTop + rect.height + 4}px`,
        left: `${relativeLeft}px`,
        width: `${rect.width}px`,
        zIndex: '50'
      }
    },
    getVehicleDropdownClasses() {
      return 'z-50 dropdown-container' // added class for global click detection
    },
    selectVehicle(row, vehicle) {
      row.vehicle = vehicle
      row.search = vehicle.name
      row.open = false
      row.companyCapacity = parseFloat(vehicle.companyCapacity || 0)
      row.highlightedVehicleIndex = -1
    },
    perTripBeforeDiscount(row) {
      const distance = Number(row.distanceKm || 0)
      const base = this.commonData.firstKmPrice + Math.max(0, (distance - 1)) * this.commonData.perKmPrice
      // Prefer per-row companyCapacity, otherwise fall back to header vehicleCompanyCapacity or the selected vehicle's capacity
      const capacity = Number(row.companyCapacity || this.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)
      // include the row count so subtotal reflects multiple trips
      return base * capacity * (row.count || 1)
    },
    totalPerRow(row) {
      // Calculate total after subtracting discount meters once from all trips combined.
      const distance = Number(row.distanceKm || 0)
      const base = this.commonData.firstKmPrice + Math.max(0, (distance - 1)) * this.commonData.perKmPrice
      const capacity = Number(row.companyCapacity || this.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)
      const discountMeters = Number(row.discount) || 0
      const count = Number(row.count || 1)
      const totalMeters = Math.max(0, capacity) * count
      const appliedMeters = Math.min(discountMeters, totalMeters)
      return Math.max(0, base * (totalMeters - appliedMeters))
    },
    formatNumber(v) {
      return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })
    },
    async refreshLocations() {
      try {
        const res = await getLocations()
        const payload = res.data || []
        const list = Array.isArray(payload) ? payload : (Array.isArray(payload.items) ? payload.items : [])
        const byId = {}
        list.forEach(l => { if (l && l.id) byId[l.id] = l.name })
        this.locations = list.map(l => ({ ...l, parentName: l && l.parentId ? byId[l.parentId] : null }))
      } catch (err) {
        console.warn('Failed to refresh locations', err)
      }
    },
    async addLocation() {
      if (!this.newLocationName?.trim()) return
      this.addingLocation = true
      try {
        const payload = { name: this.newLocationName.trim(), parentId: this.newLocationParentId || null }
        const res = await createLocation(payload)
        await this.refreshLocations()
        const created = res?.data
        if (created?.id) {
          const newLoc = this.locations.find(l => l.id === created.id)
          if (newLoc && this.pendingField) {
            if (this.pendingField === 'location') {
              this.commonData.location = newLoc
              this.commonData.area = null
              this.filters.commonFromLocSearch = newLoc.name
              this.filters.commonToLocSearch = ''
            } else if (this.pendingField === 'area') {
              this.commonData.area = newLoc
              this.filters.commonToLocSearch = newLoc.name
              try { this.saveCommonDataToStorage() } catch (e) {console.warn('Failed to save common data after adding area', e) }
            } else {
              this.commonData[this.pendingField] = newLoc
            }
          }
        }
        this.showAddLocation = false
        this.newLocationName = ''
        this.newLocationParentId = null
        this.pendingField = null
      } catch (err) {
        this.locationError = err?.response?.data?.message || 'Failed to add location'
      } finally {
        this.addingLocation = false
      }
    },
    async loadLookups() {
      try {
        const [cRes, cvRes, vRes] = await Promise.all([
          getContractors({ pageSize: 1000, mode: 'transport' }),
          typeof getContractorsWithVehicles === 'function'
            ? getContractorsWithVehicles({ mode: 'transport' })
            : Promise.resolve(null),
          getVehicles({ mode: 'transport', pageSize: 1000 })
        ])
        // Improved parsing
        const extractArray = (res) => {
          const payload = res?.data ?? res
          if (Array.isArray(payload)) return payload
          if (Array.isArray(payload?.items)) return payload.items
          if (Array.isArray(payload?.data)) return payload.data
          if (Array.isArray(payload?.data?.items)) return payload.data.items
          if (Array.isArray(payload?.data?.data)) return payload.data.data
          return []
        }
        this.contractors = extractArray(cRes)
        this.contractorsWithVehicles = extractArray(cvRes)
        const vehiclesFromList = extractArray(vRes).map(vehicle => this.normalizeVehicle(vehicle))
        const vehiclesFromContractors = this.contractorsWithVehicles.flatMap(contractor =>
          Array.isArray(contractor.vehicles)
            ? contractor.vehicles.map(vehicle => this.normalizeVehicle(vehicle, contractor.id))
            : []
        )
        const vehiclesById = new Map()
        ;[...vehiclesFromList, ...vehiclesFromContractors].forEach(vehicle => {
          if (vehicle?.id) vehiclesById.set(Number(vehicle.id), vehicle)
        })
        this.vehicles = Array.from(vehiclesById.values())
        // update rows' available vehicles if any
        this.rows.forEach(r => {
          r.availableVehicles = this.getAvailableVehiclesForContractor(this.commonData.contractor?.id)
        })
      } catch (err) {
        console.error('loadLookups failed:', err)
      }
    },
    async loadItems() {
      try {
        const res = await getItems({ mode: 'transport', pageSize: 1000 })
        this.items = Array.isArray(res.data.items) ? res.data.items : (Array.isArray(res.data) ? res.data : [])
      } catch (err) {
        console.error('loadItems failed:', err)
      }
    },
    buildRowPayload(row) {
      const locId = this.commonData.location?.id ?? null
      const areaId = this.commonData.area?.id ?? null
      const capacityForPayload = Number(this.vehicleCompanyCapacity || this.commonData.vehicle?.companyCapacity || 0)

      return {
        date: row.date || '',
        contractorId: this.commonData.contractor?.id || null,
        numTrips: Number(row.count) || 1,
        distanceKm: Number(Number(row.distanceKm || 0).toFixed(3)),
        discount: Number(row.discount || 0),
        pricing: {
          firstKm: 1,
          firstKmPrice: Number(this.commonData.firstKmPrice || 0),
          perKmPrice: Number(this.commonData.perKmPrice || 0)
        },
        vehicleId: this.commonData.vehicle?.id || null,
        locationId: locId,
        areaId: areaId,
        itemId: this.commonData.item?.id || null,
        notes: this.commonData.notes || '',
        vehicleCompanyCapacity: Number(capacityForPayload || 0)
      }
    },

    async saveData() {
      this.saveError = ''
      this.isSaving = true
      const toSave = this.rows.filter(r => (Number(r.count) > 0 || Number(r.distanceKm) > 0))

      if (!toSave.length) {
        this.saveError = this.$t('common.noData') || 'No data to save'
        this.isSaving = false
        return
      }

      // validate parent location/area
      const locId = this.commonData.location?.id ?? null
      const areaId = this.commonData.area?.id ?? null
      if (!locId || !areaId) {
        this.saveError = this.$t('common.missingLocationOrArea') || 'Location and area are required'
        this.isSaving = false
        return
      }

      try {
          // Edit mode: single existing transport record
          if (this.transport && this.transport.id) {
            const row = toSave[0]
            if (row) {
              await updateTransport(this.transport.id, this.buildRowPayload(row))
            }
          } else {
            // Create mode: one transport record per row
            const createPromises = toSave.map(row => createTransport(this.buildRowPayload(row)))
            await Promise.all(createPromises)
          }

        this.saveCommonDataToStorage()
        this.$emit('saved')
        this.closeModal()
      } catch (err) {
        console.error('Transport save error', err)
        this.saveError = err?.response?.data?.message || this.$t('common.saveError')
      } finally {
        this.isSaving = false
      }
    },
    populateForm() {
      // Adapt for multi-row if needed; for now, assume single row edit or draft
      if (!this.transport) return

      const t = this.transport

      // Resolve the parent location from the hierarchy list so it carries its
      // `children` (areas). The relation returned by the API has no children,
      // which is why the Area dropdown used to be empty on edit.
      let location =
        this.locations.find(l => l.id === t.locationId) ||
        this.locations.find(l => l.id === t.location?.id) ||
        t.location ||
        null
      if (location && !Array.isArray(location.children)) {
        location = { ...location, children: [] }
      }

      // Resolve the area from the parent's children first, then fall back to
      // a flat lookup / the nested relation.
      let area = null
      if (t.areaId != null && Array.isArray(location?.children)) {
        area = location.children.find(c => c.id === t.areaId) || null
      }
      if (!area && t.areaId != null) {
        area = this.locations.find(l => l.id === t.areaId) || null
      }
      if (!area) area = t.area || null

      // Guarantee the selected area is selectable in the To-Location dropdown.
      if (location && area && !location.children.some(c => c.id === area.id)) {
        location = { ...location, children: [...location.children, area] }
      }

      const item = this.items.find(i => i.id === t.itemId) || t.item || null
      const contractor = this.contractors.find(c => c.id === t.contractorId) || t.contractor || null
      const vehicle = this.vehicles.find(v => v.id === t.vehicleId) || t.vehicle || null

      // Header/common fields
      this.commonData.date = t.date?.split('T')[0] || ''
      this.commonData.item = item
      this.commonData.location = location
      this.commonData.area = area
      this.commonData.contractor = contractor
      this.commonData.vehicle = vehicle
      this.commonData.distanceKm = parseFloat(t.distanceKm) || 0
      this.commonData.firstKmPrice = parseFloat(t.pricing?.firstKmPrice) || parseFloat(t.firstKmPrice) || 0
      this.commonData.perKmPrice = parseFloat(t.pricing?.perKmPrice) || parseFloat(t.perKmPrice) || 0
      this.commonData.notes = t.notes || ''

      // Keep the visible SearchDropdown inputs in sync with the resolved objects
      this.filters.commonItemSearch = item?.name || ''
      this.filters.commonFromLocSearch = location ? this.locLabel(location) : ''
      this.filters.commonToLocSearch = area?.name || ''
      this.filters.commonContractorSearch = contractor?.name || ''
      this.filters.commonVehicleSearch = vehicle?.name || ''

      // If this is an existing transport (has id), populate the editable row and switch to Step 2
      if (t.id) {
        this.currentStep = 2
        // set header-level vehicle capacity for editing (prefer stored snapshot)
        this.vehicleCompanyCapacity = Number(
          t.vehicleCompanyCapacity ?? vehicle?.companyCapacity ?? 0
        )
        const row = this.createEmptyRow()
        row.vehicle = vehicle
        row.search = vehicle?.name || ''
        row.discount = parseFloat(t.discount) || 0
        row.companyCapacity = Number(t.vehicleCompanyCapacity ?? vehicle?.companyCapacity ?? 0)
        row.count = Number(t.numTrips) || 1
        row.distanceKm = parseFloat(t.distanceKm) || this.commonData.distanceKm || 0
        row.date = formatToISODate(t.date) || this.commonData.date || getTodayISO()
        this.rows = [row]
      } else {
        // Draft: ensure the modal stays on Step 1 so user can confirm header data first
        this.currentStep = 1
      }
    },
    selectCommonItem(item) {
      this.commonData.item = item
      this.filters.commonItemSearch = item.name
      this.filters.showCommonItemDropdown = false
    }
    ,
    selectCommonContractor(sel) {
      this.commonData.contractor = sel
      this.filters.commonContractorSearch = sel?.name || ''
      // clear vehicle selection when contractor changes
      this.commonData.vehicle = null
      this.filters.commonVehicleSearch = ''
      // clear header vehicle capacity when contractor changes
      this.vehicleCompanyCapacity = 0
      // update available vehicles for each row and clear row vehicle
      const availableVehicles = this.getAvailableVehiclesForContractor(sel?.id)
      this.rows.forEach(r => {
        r.availableVehicles = availableVehicles
        r.vehicle = null
      })
      this.filters.showCommonContractorDropdown = false
    }
    ,
    selectCommonVehicle(item) {
      this.commonData.vehicle = item
      this.filters.commonVehicleSearch = item?.name || ''
      this.filters.showCommonVehicleDropdown = false
      // ensure existing rows reflect the selected vehicle
      // set header-level company capacity and propagate to rows
      this.vehicleCompanyCapacity = Number(item?.companyCapacity || 0)
      this.rows.forEach(r => {
        r.vehicle = item
        r.companyCapacity = Number(this.vehicleCompanyCapacity || item?.companyCapacity || 0)
      })
      try { this.saveCommonDataToStorage() } catch (e) { console.warn(e) }
    }
  },
  mounted() {
    document.addEventListener('click', this.handleGlobalClick)
    window.addEventListener('keydown', this.handleModalKeydown, true)
    window.addEventListener('beforeunload', this.handleBeforeUnload)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleGlobalClick)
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

.transport-rows-container {
  overscroll-behavior: contain;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}
</style>

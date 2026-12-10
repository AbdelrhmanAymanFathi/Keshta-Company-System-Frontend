<template>
  <div class="p-0 sm:p-0.5 md:p-1 lg:p-0 space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center gap-4 flex-wrap">
      <h2 class="text-2xl font-semibold mb-6 theme-text-primary">{{ $t('supply.exportTableTitle') }}</h2>
      <div class="flex items-center gap-2">
        <ShadcnButton variant="outline" size="native" @click="refresh" :disabled="loading"
          class="bg-gray-100 hover:bg-gray-200 theme-text-primary px-3 py-2 rounded-lg transition-colors disabled:opacity-50">
          {{ $t('labels.refresh') }}
        </ShadcnButton>
        <ShadcnButton variant="outline" size="native" @click="downloadReport" :disabled="downloading"
          class="theme-button px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 4v12m0 0l-3-3m3 3l3-3M5 20h14" />
          </svg>
          {{ downloading ? $t('labels.downloading') : $t('labels.download') }}
        </ShadcnButton>
        <label class="text-xs font-medium theme-text-secondary whitespace-nowrap">{{ $t('labels.pdfDensity') }}:</label>
        <NativeSelect v-model="pdfDensity" size="sm" class="w-32 text-xs">
          <option value="compact">{{ $t('labels.densityCompact') }}</option>
          <option value="readable">{{ $t('labels.densityReadable') }}</option>
          <option value="large">{{ $t('labels.densityLarge') }}</option>
          <option value="a3">{{ $t('labels.densityA3') }}</option>
        </NativeSelect>
        <span class="text-[11px] theme-text-muted whitespace-nowrap">
          {{ $t('reports.pdfPreviewNote') || 'PDF preview: table headers repeat and totals stay on the last page.' }}
        </span>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="app-filter-panel bg-white rounded-lg shadow p-4 space-y-4">
      <h4 class="text-sm font-semibold theme-text-secondary">{{ $t('labels.filters') }}</h4>
      <div class="app-filter-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Start Date -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.startDate') }}</label>
          <DateField v-model="filters.startDate"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
        </div>

        <!-- End Date -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.endDate') }}</label>
          <DateField v-model="filters.endDate"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
        </div>

        <!-- Contractor -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.contractor') }}</label>
          <SearchDropdown
            v-model="filters.contractorSearch"
            :items="contractors"
            :all-items="contractors"
            itemLabel="name"
            :placeholder="$t('placeholders.searchContractor')"
            clearable
            :clear-aria-label="$t('labels.clear')"
            @select="(sel) => { filters.contractorId = sel?.id ?? ''; filters.contractorSearch = sel?.name || '' }"
            @clear="() => { filters.contractorId = ''; filters.contractorSearch = '' }"
          />
        </div>

        <!-- Location -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.location') }}</label>
          <div class="relative">
            <input v-model="filters.locationSearch" @focus="filters.showLocationDropdown = true"
              @blur="closeDropdownDelayed('showLocationDropdown')" type="text"
              :placeholder="$t('placeholders.searchLocation')"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
            <div v-if="filters.showLocationDropdown && filteredLocations.length"
              class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md shadow-lg z-10 max-h-48 overflow-y-auto mt-0">
              <div v-for="location in filteredLocations" :key="location.id"
                @click="filters.locationId = location.id; filters.locationSearch = location.name; filters.showLocationDropdown = false"
                class="px-3 py-2 theme-hover-soft cursor-pointer text-sm border-b border-gray-100 last:border-b-0">
                {{ location.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Item -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.item') }}</label>
          <div class="relative">
            <input v-model="filters.itemSearch" @focus="filters.showItemDropdown = true"
              @blur="closeDropdownDelayed('showItemDropdown')" type="text" :placeholder="$t('placeholders.searchItem')"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
            <div v-if="filters.showItemDropdown && filteredItems.length"
              class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md shadow-lg z-10 max-h-48 overflow-y-auto mt-0">
              <div v-for="item in filteredItems" :key="item.id"
                @click="filters.itemId = item.id; filters.itemSearch = item.name; filters.showItemDropdown = false"
                class="px-3 py-2 theme-hover-soft cursor-pointer text-sm border-b border-gray-100 last:border-b-0">
                {{ item.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Vehicle -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.vehicle') }}</label>
          <div class="relative">
            <input v-model="filters.vehicleSearch" @focus="filters.showVehicleDropdown = true"
              @blur="closeDropdownDelayed('showVehicleDropdown')" type="text"
              :placeholder="$t('placeholders.searchVehicle')"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
            <div v-if="filters.showVehicleDropdown && filteredVehicles.length"
              class="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md shadow-lg z-10 max-h-48 overflow-y-auto mt-0">
              <div v-for="vehicle in filteredVehicles" :key="vehicle.id"
                @click="filters.vehicleId = vehicle.id; filters.vehicleSearch = vehicle.plateNumber || vehicle.name; filters.showVehicleDropdown = false"
                class="px-3 py-2 theme-hover-soft cursor-pointer text-sm border-b border-gray-100 last:border-b-0">
                {{ vehicle.plateNumber || vehicle.name }} ({{ vehicle.contractor?.name || '' }})
              </div>
            </div>
          </div>
        </div>

        <!-- Show vehicle number in exports -->
        <div class="flex items-center gap-2 min-h-[42px] pt-4 lg:pt-5">
          <input
            id="show-vehicle-number-supplies"
            v-model="showVehicleNumber"
            type="checkbox"
            class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            @change="setVehicleNumberPreference(showVehicleNumber)"
          />
          <label for="show-vehicle-number-supplies" class="text-xs font-semibold theme-text-primary">
            {{ $t('reports.showVehicleNumber') }}
          </label>
        </div>
      </div>

      <div class="app-filter-actions flex gap-2">
        <ShadcnButton variant="outline" size="native" @click="loadReport" :disabled="loading"
          class="px-4 py-2 theme-button rounded-lg transition-colors disabled:opacity-50 text-sm font-medium">
          {{ $t('labels.search') }}
        </ShadcnButton>
        <ShadcnButton variant="outline" size="native" @click="clearFilters"
          class="px-4 py-2 bg-gray-200 hover:bg-gray-300 theme-text-primary rounded-lg transition-colors text-sm font-medium">
          {{ $t('labels.clear') }}
        </ShadcnButton>
      </div>
    </div>

    <!-- Ticket filters section -->
    <div class="app-filter-panel bg-white rounded-lg shadow p-4 space-y-4">
      <h4 class="text-sm font-semibold theme-text-secondary">{{ $t('labels.filters') }}</h4>
      <div class="app-filter-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Crusher Ticket Number -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.crusherTicketFilter') }}</label>
          <div class="relative">
            <input v-model="filters.crusherTicket"
              @keyup.enter="loadReport"
              @blur="filters.crusherTicket = filters.crusherTicket?.trim()"
              placeholder="e.g. 62429"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
            <button v-if="filters.crusherTicket" @click="filters.crusherTicket = ''; loadReport()"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
        </div>

        <!-- Company Ticket Number -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.companyTicketFilter') }}</label>
          <div class="relative">
            <input v-model="filters.companyTicket"
              @keyup.enter="loadReport"
              @blur="filters.companyTicket = filters.companyTicket?.trim()"
              placeholder="e.g. CO-100"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none theme-input-focus text-sm" />
            <button v-if="filters.companyTicket" @click="filters.companyTicket = ''; loadReport()"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
        </div>

        <!-- Ticket Match Mode -->
        <div class="flex items-center gap-2 min-h-[42px] pt-4 lg:pt-5">
          <label class="text-xs font-medium theme-text-secondary">{{ $t('labels.ticketMatch') }}</label>
          <NativeSelect v-model="filters.ticketMatch" size="sm" class="w-40 text-xs">
            <option value="contains">{{ $t('labels.ticketMatchContains') }}</option>
            <option value="exact">{{ $t('labels.ticketMatchExact') }}</option>
          </NativeSelect>
        </div>

        <!-- Duplicates Only -->
        <div class="flex items-center gap-2 min-h-[42px] pt-4 lg:pt-5">
          <input
            id="duplicates-only-supplies"
            v-model="filters.duplicatesOnly"
            type="checkbox"
            class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label for="duplicates-only-supplies" class="text-xs font-semibold theme-text-primary">
            {{ $t('labels.duplicatesOnly') }}
          </label>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <div class="flex items-center gap-2">
        <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-sm text-red-800">{{ error }}</span>
      </div>
    </div>

    <!-- Loading State -->
    <div v-else-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 theme-border-accent"></div>
    </div>

    <!-- Data Table -->
    <div v-else class="bg-white shadow-sm rounded-lg overflow-x-auto max-h-[70vh]">
      <div class="px-4 py-3 text-sm theme-text-secondary">Exports/Supplies Report</div>
      <table v-app-table class="app-table divide-y divide-gray-200">
        <colgroup>
          <col style="width: 7%" />
          <col style="width: 10%" />
          <col style="width: 8%" />
          <col style="width: 7%" />
          <col style="width: 7%" />
          <col style="width: 7%" />
          <col style="width: 6%" />
          <col style="width: 6%" />
          <col style="width: 6%" />
          <col style="width: 6%" />
          <col style="width: 7%" />
          <col style="width: 6%" />
          <col style="width: 8%" />
          <col style="width: 9%" />
        </colgroup>
        <thead class="theme-dashboard-bg-soft sticky top-0 z-20">
          <tr>
            <th data-col="subtitle"
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              <SortableDateHeader :active="!!dateSortOrder" :dir="dateSortOrder || 'asc'" :title="$t('labels.sortByDate')" @toggle="toggleDateSort">
                {{ $t('labels.date') }}
              </SortableDateHeader>
            </th>
            <th data-col="title"
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.contractor') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.location') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.crusher') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.item') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.vehicle') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.companyTicket') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.crusherTicket') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.permitNo') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.companyCapacity') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.crusherCapacity') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.unitPrice') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.discount') }}</th>
            <th data-col="amount"
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.rowTotal') }}</th>
            <th
              class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">
              {{ $t('labels.accumulativeTotal') }}</th>
            <!-- <th class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap">{{ $t('labels.notes') }}</th> -->
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200" v-if="mappedItems.length">
          <tr v-for="item in sortedRows" :key="item.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ formatDate(item.date) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.contractor }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.location }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.crusher }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.item || '-' }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.vehicle || '-' }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary" :class="{ 'bg-yellow-50': isTicketMatch(item.companyTicket) }"
              v-html="highlightTicket(item.companyTicket)"></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary" :class="{ 'bg-yellow-50': isTicketMatch(item.crusherTicket) }"
              v-html="highlightTicket(item.crusherTicket)"></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.permitNo || '-' }}</td>

            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ formatQuantity(item.companyCapacity) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ formatQuantity(item.crusherCapacity) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ formatCurrency(item.unitPrice) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary" :title="`Discount: ${item.discount}`">{{
              formatCurrency(item.discount) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold theme-text-primary">{{
              formatCurrency(item.rowTotal) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold theme-text"
              :title="`Running total up to this row`">{{ formatCurrency(item.accumulativeTotal) }}</td>
            <!-- <td class="px-6 py-4 whitespace-nowrap text-sm theme-text-primary">{{ item.notes || '-' }}</td> -->
          </tr>
        </tbody>
        <tbody v-else>
          <tr>
            <td colspan="14" class="px-6 py-2 text-start text-sm theme-text-muted">{{ $t('labels.noData') }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Summary Section -->
      <div v-if="mappedItems.length > 0" class="bg-gray-50 border-t border-gray-200 px-4 py-4">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-xs theme-text-secondary">{{ $t('labels.totalRecords') }}</p>
            <p class="text-lg font-semibold theme-text-primary">{{ mappedItems.length }}</p>
          </div>
          <div>
            <p class="text-xs theme-text-secondary">{{ $t('labels.rowTotal') }}</p>
            <p class="text-lg font-semibold theme-text-primary">{{ formatCurrency(totalAmount) }}</p>
          </div>
          <div>
            <p class="text-xs theme-text-secondary">{{ $t('labels.companyCapacity') }}</p>
            <p class="text-lg font-semibold theme-text">{{ formatQuantity(totalQuantity) }} وحدة</p>
          </div>
          <div>
            <p class="text-xs theme-text-secondary">متوسط السعر</p>
            <p class="text-lg font-semibold text-orange-600">{{ formatCurrency(averagePrice) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { getSuppliesReportData, downloadSuppliesReport, getContractors, getLocations, getVehicles, getExportItems } from '@/api'
import normalizeItem from '@/utils/normalizeItem'
import DateField from '@/components/shared/DateField.vue'
import SortableDateHeader from '@/components/shared/SortableDateHeader.vue'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import { NativeSelect } from '@/components/ui/native-select'
import { useDateSort } from '@/composables/useDateSort'
import { buildQueryParams } from '@/utils/buildQueryParams'
import { downloadBlobData, getFilenameFromHeaders } from '@/utils/downloadFile'
import { formatToISODate } from '@/utils/dateUtils'
import { showVehicleNumber, loadVehicleNumberPreference, setVehicleNumberPreference } from '@/composables/useVehicleNumberPreference'
import { pdfDensity, loadPdfDensityPreference, setPdfDensityPreference } from '@/composables/usePdfDensityPreference'

export default {
  name: 'SuppliesReport',
  components: { DateField, SortableDateHeader, SearchDropdown, NativeSelect },
  setup() {
    const downloading = ref(false)
    const error = ref(null)
    const loading = ref(false)
    const rawItems = ref([])

    // Filter data
    const contractors = ref([])
    const locations = ref([])
    const items = ref([])
    const vehicles = ref([])

    const filters = ref({
      startDate: '',
      endDate: '',
      contractorId: '',
      contractorSearch: '',
      locationId: '',
      locationSearch: '',
      crusherId: '',
      itemId: '',
      itemSearch: '',
      vehicleId: '',
      vehicleSearch: '',
      showContractorDropdown: false,
      showLocationDropdown: false,
      showItemDropdown: false,
      showVehicleDropdown: false,
      pdfDensity: pdfDensity.value,
      crusherTicket: '',
      companyTicket: '',
      ticketMatch: 'contains',
      duplicatesOnly: false,
    })
    
    /**
     * Load dropdown data
     */
    const loadFilterData = async () => {
      try {
        const [contractorsRes, locationsRes, itemsRes, vehiclesRes] = await Promise.all([
          getContractors({ pageSize: 1000 }),
          getLocations(),
          getExportItems({ mode: 'supply' }),
          getVehicles({ pageSize: 1000 })
        ])
        const contractorsData = contractorsRes.data?.data || contractorsRes.data || []
        contractors.value = Array.isArray(contractorsData) ? contractorsData : []

        const locationsData = locationsRes.data?.data || locationsRes.data || []
        locations.value = Array.isArray(locationsData) ? locationsData : []

        const itemsData = itemsRes.data?.items || itemsRes.data?.data || itemsRes.data || []
        items.value = Array.isArray(itemsData) ? itemsData.map(normalizeItem) : []

        const vehiclesData = vehiclesRes.data?.data || vehiclesRes.data || []
        vehicles.value = Array.isArray(vehiclesData) ? vehiclesData : []

      } catch (err) {
        console.error('✗ Error loading filter data:', err)
      }
    }

    /**
     * Filtered lists for dropdowns
     */
    const filteredContractors = computed(() => {
      if (!filters.value.showContractorDropdown) return []
      if (!filters.value.contractorSearch) return contractors.value
      return contractors.value.filter(c =>
        c.name.toLowerCase().includes(filters.value.contractorSearch.toLowerCase())
      )
    })

    const filteredLocations = computed(() => {
      if (!filters.value.showLocationDropdown) return []
      if (!filters.value.locationSearch) return locations.value
      return locations.value.filter(l =>
        l.name.toLowerCase().includes(filters.value.locationSearch.toLowerCase())
      )
    })

    const filteredItems = computed(() => {
      if (!filters.value.showItemDropdown) return []
      if (!filters.value.itemSearch) return items.value
      return items.value.filter(i =>
        i.name.toLowerCase().includes(filters.value.itemSearch.toLowerCase())
      )
    })

    const filteredVehicles = computed(() => {
      if (!filters.value.showVehicleDropdown) return []
      let list = vehicles.value
      if (filters.value.contractorId) {
        list = list.filter(v => v.contractor?.id === filters.value.contractorId)
      }
      if (!filters.value.vehicleSearch) return list
      return list.filter(v => {
        const displayName = v.plateNumber || v.name
        return displayName.toLowerCase().includes(filters.value.vehicleSearch.toLowerCase())
      })
    })

    /**
     * Data Mapping Layer
     * Maps raw API response to standardized format
     */
    const mapItem = (rawItem) => {
      return {
        id: rawItem.id,
        date: rawItem.date,
        crusher: rawItem.crusherName,
        location: rawItem.locationName,
        contractor: rawItem.contractorName,
        item: rawItem.itemName || '—',
        vehicle: rawItem.vehicleName || '—',
        permitNo: rawItem.permitNo || '—',
        companyTicket: rawItem.companyTicket || '—',
        crusherTicket: rawItem.crusherTicket || '—',
        companyCapacity: parseFloat(rawItem.companyCapacity) || 0,
        crusherCapacity: parseFloat(rawItem.crusherCapacity) || 0,
        unitPrice: parseFloat(rawItem.unitPrice) || 0,
        discount: parseFloat(rawItem.discount) || 0,
        rowTotal: parseFloat(rawItem.rowTotal) || 0,
        accumulativeTotal: parseFloat(rawItem.accumulativeTotal) || 0,
        notes: rawItem.notes,
        isDuplicate: rawItem.isDuplicate === true,
        duplicateGroup: rawItem.duplicateGroup ?? undefined,
      }
    }

    /**
     * Check if a ticket value matches the current filter
     */
    const isTicketMatch = (value) => {
      if (!value || !filters.value.crusherTicket && !filters.value.companyTicket && !filters.value.ticket) {
        return false
      }
      const matchMode = filters.value.ticketMatch || 'contains'
      const normTicket = (v) => {
        if (!v) return ''
        let s = String(v).trim().toLowerCase()
        // Convert Arabic-Indic digits
        const arabicIndic = '٠١٢٣٤٥٦٧٨٩'
        s = s.replace(/[٠١٢٣٤٥٦٧٨٩]/g, (ch) => {
          const idx = arabicIndic.indexOf(ch)
          return idx >= 0 ? String(idx) : ch
        })
        return s.replace(/\s+/g, ' ').trim()
      }
      const normValue = normTicket(value)
      const targets = []
      if (filters.value.crusherTicket) targets.push(normTicket(filters.value.crusherTicket))
      if (filters.value.companyTicket) targets.push(normTicket(filters.value.companyTicket))
      if (filters.value.ticket) targets.push(normTicket(filters.value.ticket))
      return targets.some(target => {
        if (matchMode === 'exact') return normValue === target
        return normValue.startsWith(target)
      })
    }

    /**
     * Highlight matched portion of ticket text
     */
    const highlightTicket = (value) => {
      if (!value || !filters.value.crusherTicket && !filters.value.companyTicket && !filters.value.ticket) {
        return value
      }
      const matchMode = filters.value.ticketMatch || 'contains'
      const normTicket = (v) => {
        if (!v) return ''
        let s = String(v).trim().toLowerCase()
        const arabicIndic = '٠١٢٣٤٥٦٧٨٩'
        s = s.replace(/[٠١٢٣٤٥٦٧٨٩]/g, (ch) => {
          const idx = arabicIndic.indexOf(ch)
          return idx >= 0 ? String(idx) : ch
        })
        return s.replace(/\s+/g, ' ').trim()
      }
      const targets = []
      if (filters.value.crusherTicket) targets.push(normTicket(filters.value.crusherTicket))
      if (filters.value.companyTicket) targets.push(normTicket(filters.value.companyTicket))
      if (filters.value.ticket) targets.push(normTicket(filters.value.ticket))

      const normValue = normTicket(value)
      let matchTarget = ''
      targets.forEach(t => {
        if (matchMode === 'exact') {
          if (normValue === t) matchTarget = t
        } else {
          if (normValue.startsWith(t) && t.length > matchTarget.length) matchTarget = t
        }
      })

      if (!matchTarget) return value

      // Simple approach: highlight from start for prefix match
      const matchLen = matchTarget.length
      return `<span class="bg-yellow-200 font-semibold">${value.slice(0, matchLen)}</span>${value.slice(matchLen)}`
    }

    /**
     * Mapped and cleaned items for display
     * Sorted by date (ascending)
     */
    const mappedItems = computed(() => {
      return rawItems.value
        .map(mapItem)
        .sort((a, b) => {
          // Handle DD/MM/YYYY format
          const parseDate = (dateStr) => {
            if (dateStr.includes('/')) {
              const [day, month, year] = dateStr.split('/')
              return new Date(year, month - 1, day)
            }
            return new Date(dateStr)
          }
          return parseDate(a.date) - parseDate(b.date)
        })
    })

    const { dateSortOrder, sortedRows, toggleDateSort } = useDateSort(mappedItems, (item) => item.date)

    /**
     * Summary Calculations
     */
    const totalAmount = computed(() => {
      return mappedItems.value.reduce((sum, item) => sum + item.rowTotal, 0)
    })

    const totalQuantity = computed(() => {
      return mappedItems.value.reduce((sum, item) => sum + item.companyCapacity, 0)
    })

    const averagePrice = computed(() => {
      if (mappedItems.value.length === 0) return 0
      return totalAmount.value / mappedItems.value.length
    })

    /*
     =========== Formatting Functions =============
     */
const formatDate = (dateString) => {
  if (!dateString) return '-'
  try {
    // Handle DD/MM/YYYY format
    if (dateString.includes('/')) {
      const parts = dateString.split('/')
      if (parts.length === 3) {
        const [day, month, year] = parts
        // Basic validation
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          
          return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
        }
      }
    }
    const date = new Date(dateString)
    if (isNaN(date)) return '-'
    // Use Intl.DateTimeFormat for consistent formatting
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date)
  } catch {
    return '-'
  }
}

// Currency formatter
    const formatCurrency = (amount) => {
      const numAmount = parseFloat(String(amount).replace(/,/g, '')) || 0
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'EGP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(numAmount)
    }

    const formatQuantity = (value) => {
      const numValue = parseFloat(String(value).replace(/,/g, '')) || 0
      return numValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    }

    /**
     * Parse API response data
     */
    const extractItemsFromResponse = (response) => {
      const { data } = response

      // Handle { rows: [...] } format (primary)
      if (Array.isArray(data?.rows)) {
        return data.rows
      }

      // Handle direct array
      if (Array.isArray(data)) {
        return data
      }

      // Handle { items: [...] } format
      if (Array.isArray(data?.items)) {
        return data.items
      }

      // Handle { data: [...] } format
      if (Array.isArray(data?.data)) {
        return data.data
      }

      // Handle stringified JSON
      if (typeof data === 'string') {
        try {
          const parsed = JSON.parse(data)
          if (Array.isArray(parsed?.rows)) return parsed.rows
          if (Array.isArray(parsed)) return parsed
          if (Array.isArray(parsed?.items)) return parsed.items
          if (Array.isArray(parsed?.data)) return parsed.data
        } catch {
          // ignore parse error
        }
      }

      return []
    }

    /**
     * Delayed dropdown close helper
     */
    const closeDropdownDelayed = (dropdownName) => {
      setTimeout(() => {
        filters.value[dropdownName] = false
      }, 200)
    }

    /**
     * Load report data
     */
    const loadReport = async () => {
      error.value = null

      // Validate dates
      if (!filters.value.startDate || !filters.value.endDate) {
        rawItems.value = []
        error.value = 'من فضلك حدد تاريخ البداية وتاريخ النهاية ثم اضغط بحث'
        return
      }

      // Validate date range
      try {
        const startDate = new Date(filters.value.startDate)
        const endDate = new Date(filters.value.endDate)
        if (endDate < startDate) {
          rawItems.value = []
          error.value = 'تأكد أن تاريخ النهاية بعد أو يساوي تاريخ البداية'
          return
        }
      } catch (e) {
        // let API handle parse errors
      }

      loading.value = true
      error.value = null

      try {
        // Prepare query params - exclude search fields
        const queryParams = {
          startDate: filters.value.startDate,
          endDate: filters.value.endDate,
          contractorId: filters.value.contractorId,
          locationId: filters.value.locationId,
          crusherId: filters.value.crusherId,
          itemId: filters.value.itemId,
          vehicleId: filters.value.vehicleId,
          includeVehicleNumber: showVehicleNumber.value,
          crusherTicket: filters.value.crusherTicket,
          companyTicket: filters.value.companyTicket,
          ticketMatch: filters.value.ticketMatch,
          duplicatesOnly: filters.value.duplicatesOnly,
        }

        const response = await getSuppliesReportData(
          buildQueryParams(queryParams),
          'json'
        )

        const items = extractItemsFromResponse(response)
        rawItems.value = items
      } catch (err) {
        console.error('✗ Error loading supplies report:', err)
        error.value = err.response?.data?.message || 'Failed to load report'
      } finally {
        loading.value = false
      }
    }

    /**
     * Refresh report
     */
    const refresh = async () => {
      await loadReport()
    }

    /**
     * Clear filters
     */
    const clearFilters = () => {
      filters.value = {
        startDate: '',
        endDate: '',
        contractorId: '',
        contractorSearch: '',
        locationId: '',
        locationSearch: '',
        crusherId: '',
        itemId: '',
        itemSearch: '',
        vehicleId: '',
        vehicleSearch: '',
        showContractorDropdown: false,
        showLocationDropdown: false,
        showItemDropdown: false,
        showVehicleDropdown: false,
        pdfDensity: pdfDensity.value,
        crusherTicket: '',
        companyTicket: '',
        ticketMatch: 'contains',
        duplicatesOnly: false,
      }
      rawItems.value = []
    }

    /**
     * Download report as Excel
     */
    const downloadReport = async (format = 'xlsx') => {
      downloading.value = true
      error.value = null

      try {
        // Prepare query params - exclude search fields
        const queryParams = {
          startDate: filters.value.startDate,
          endDate: filters.value.endDate,
          contractorId: filters.value.contractorId,
          locationId: filters.value.locationId,
          crusherId: filters.value.crusherId,
          itemId: filters.value.itemId,
          vehicleId: filters.value.vehicleId,
          includeVehicleNumber: showVehicleNumber.value,
          density: pdfDensity.value,
          crusherTicket: filters.value.crusherTicket,
          companyTicket: filters.value.companyTicket,
          ticketMatch: filters.value.ticketMatch,
          duplicatesOnly: filters.value.duplicatesOnly,
        }

        const { data, headers } = await downloadSuppliesReport(
          buildQueryParams(queryParams),
          format
        )

        let filename = getFilenameFromHeaders(headers, null)
        if (!filename) {
          const ext = format === 'csv' ? 'csv' : (format === 'pdf' ? 'pdf' : 'xlsx')
          filename = `supplies-report-${filters.value.startDate || 'all'}_${filters.value.endDate || 'all'}.${ext}`
        }

        const mimeType = format === 'csv'
          ? (headers && (headers['content-type'] || headers['Content-Type']) || 'text/csv;charset=utf-8;')
          : format === 'pdf'
            ? (headers && (headers['content-type'] || headers['Content-Type']) || 'application/pdf')
            : (headers && (headers['content-type'] || headers['Content-Type']) || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

        downloadBlobData(data, filename, mimeType)
      } catch (err) {
        console.error('✗ Error downloading report:', err)
        error.value = err.response?.data?.message || 'Failed to download report'
      } finally {
        downloading.value = false
      }
    }

    /**
     * Initialize component
     */
    onMounted(() => {
      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)

      filters.value.endDate = formatToISODate(endDate)
      filters.value.startDate = formatToISODate(startDate)

      // Load filter data
      loadFilterData()
      loadVehicleNumberPreference()
      loadPdfDensityPreference().then((density) => {
        filters.value.pdfDensity = density
      })
    })

    return {
      downloading,
      error,
      loading,
      showVehicleNumber,
      setVehicleNumberPreference,
      pdfDensity,
      setPdfDensityPreference,
      mappedItems,
      sortedRows,
      dateSortOrder,
      toggleDateSort,
      filters,
      contractors,
      locations,
      items,
      vehicles,
      filteredContractors,
      filteredLocations,
      filteredItems,
      filteredVehicles,
      totalAmount,
      totalQuantity,
      averagePrice,
      formatDate,
      formatCurrency,
      formatQuantity,
      isTicketMatch,
      highlightTicket,
      loadReport,
      refresh,
      clearFilters,
      downloadReport,
      loadFilterData,
      closeDropdownDelayed
    }
  }
}
</script>

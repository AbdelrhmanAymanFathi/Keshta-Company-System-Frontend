<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'" class="p-0 sm:p-0.5 md:p-1 lg:p-0 space-y-6">
    <div class="app-page-header flex items-center justify-between rounded-2xl theme-page-header-bar p-3 sm:p-5 shadow-lg shadow-slate-200/50">
      <h2 class="text-2xl font-semibold">{{ $t('dashboard.suppliesList') }}</h2>

      <TableModal
        :showTriggerButton="true"
        :triggerButtonText="$t('dashboard.newSupply') + ' +'"
        triggerButtonClass="theme-button px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl flex items-center gap-2 transition-colors shadow-sm text-xs sm:text-sm"
        @saved="onSupplySaved"
      />
    </div>

    <!-- Filters Section -->
    <Card class="shadcn-ui border-slate-200/80 bg-white/95 shadow-lg shadow-slate-200/40">
      <CardHeader class="pb-2">
        <CardTitle class="text-sm font-semibold theme-text-secondary">{{ $t('labels.filters') }}</CardTitle>
      </CardHeader>
      <CardContent class="app-filter-panel space-y-4">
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
            :allItems="contractors"
            :placeholder="$t('placeholders.searchContractor')"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => { filters.contractorId = sel.id; filters.contractorSearch = sel.name }"
          />
        </div>

        <!-- Location -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.location') }}</label>
          <SearchDropdown
            v-model="filters.locationSearch"
            :items="locations"
            :allItems="locations"
            :placeholder="$t('placeholders.searchLocation')"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => selectLocation(sel)"
          />
        </div>

        <!-- Area -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.area') }}</label>
          <SearchDropdown
            v-model="filters.areaSearch"
            :items="availableAreas"
            :allItems="availableAreas"
            :placeholder="$t('placeholders.searchArea')"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => selectArea(sel)"
          />
        </div>

        <!-- Crusher -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.crusher') }}</label>
          <SearchDropdown
            v-model="filters.crusherSearch"
            :items="crushers"
            :allItems="crushers"
            :placeholder="$t('placeholders.searchCrusher')"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => { filters.crusherId = sel.id; filters.crusherSearch = sel.name }"
          />
        </div>

        <!-- Item -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.item') }}</label>
          <SearchDropdown
            v-model="filters.itemSearch"
            :items="items"
            :allItems="items"
            :placeholder="$t('placeholders.searchItem')"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => { filters.itemId = sel.id; filters.itemSearch = sel.name }"
          />
        </div>

        <!-- Vehicle -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.vehicle') }}</label>
          <SearchDropdown
            v-model="filters.vehicleSearch"
            :items="vehicles"
            :allItems="vehicles"
            :placeholder="$t('placeholders.searchVehicle')"
            :itemLabel="(v) => v.plateNumber || v.name"
            :filterFn="vehicleFilterFn"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            @select="(sel) => { filters.vehicleId = sel.id; filters.vehicleSearch = sel.plateNumber || sel.name }"
          />
        </div>

        <!-- Crusher ticket -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.crusherTicket') }}</label>
          <Input v-model="filters.crusherTicket" @keyup.enter="page = 1; loadSupplies()"
            :placeholder="$t('labels.crusherTicketFilter')" class="w-full" />
        </div>

        <!-- Company ticket -->
        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.companyTicket') }}</label>
          <Input v-model="filters.companyTicket" @keyup.enter="page = 1; loadSupplies()"
            :placeholder="$t('labels.companyTicketFilter')" class="w-full" />
        </div>

        <div>
          <label class="block text-xs font-medium theme-text-secondary mb-1">{{ $t('labels.ticketMatch') }}</label>
          <select v-model="filters.ticketMatch" class="w-full px-3 py-2 border border-gray-300 rounded-md theme-card theme-text-primary text-sm">
            <option value="contains">{{ $t('labels.ticketMatchContains') }}</option>
            <option value="exact">{{ $t('labels.ticketMatchExact') }}</option>
          </select>
        </div>

        <label class="flex items-center gap-2 min-h-[38px] text-sm theme-text-primary">
          <input v-model="filters.duplicatesOnly" type="checkbox" class="h-4 w-4 rounded border-gray-300" />
          {{ $t('labels.duplicatesOnly') }}
        </label>
      </div>

        <div class="app-filter-actions flex gap-2">
          <Button @click="page = 1; loadSupplies()" :disabled="loading" class="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium shadow-sm">
            {{ $t('labels.search') }}
          </Button>
          <Button variant="outline" @click="clearFilters" class="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium">
            {{ $t('labels.clear') }}
          </Button>
        </div>
      </CardContent>
    </Card>

    <p v-if="ticketFilterWarning" role="alert" class="rounded-lg border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
      {{ $t('labels.ticketFilterUnsupported') }}
    </p>

    <!-- table -->
    <div class="app-table-card">
      <table v-app-table class="app-table divide-y divide-gray-200">
        <colgroup>
          <col v-for="(col, ci) in visibleColumns" :key="ci" :style="`width: ${col.width || 'auto'}`" />
        </colgroup>
        <thead class="theme-table-thead-gradient">
          <tr>
            <th
              v-for="col in visibleColumns"
              :key="col.key"
              :class="col.thClass"
              :data-col="col.dataCol || null"
              @click="col.sortable ? sortBy(col.sortKey) : null">
              {{ col.label }}
              <SortIcon
                v-if="col.sortable"
                :active="sortField === col.sortKey"
                :dir="sortOrder" />
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-slate-700">
          <tr v-if="supplies.length > 0" style="display: none;"></tr>
          <tr v-for="(supply, idx) in supplies" :key="`supply-${supply.id}`" :data-focus-id="supply.id" :class="['theme-table-row-hover', { 'row-pending-review': supply.hasPendingApproval }]" @contextmenu.prevent="onRowContextMenu($event, supply)">
            <td v-for="col in visibleColumns" :key="col.key" :class="col.tdClass">
              <template v-if="col.key === '#'">{{ (page - 1) * pageSize + idx + 1 }}</template>
              <template v-else-if="col.key === 'date'">{{ formatDate(supply.date) }}</template>
              <template v-else-if="col.key === 'item'">{{ supply.item?.name || '-' }}</template>
              <template v-else-if="col.key === 'contractor'">{{ supply.contractor?.name || '-' }}</template>
              <template v-else-if="col.key === 'status'">
                <StatusBadge
                  :status="supply.hasPendingApproval ? 'pending' : 'approved'"
                  :label="supply.hasPendingApproval ? ($t('labels.pendingReview') || 'Pending Review') : ($t('labels.approved') || 'Approved')" />
              </template>
              <template v-else-if="col.key === 'crusher'">{{ supply.crusher?.name || '-' }}</template>
              <template v-else-if="col.key === 'location'">{{ supply.location?.name || '-' }}</template>
              <template v-else-if="col.key === 'area'">{{ getAreaName(supply) }}</template>
              <template v-else-if="col.key === 'vehicle'">{{ supply.vehicle?.name || '-' }}</template>
              <template v-else-if="col.key === 'crusherTicket'">
                <span>{{ supply.crusherTicket || '-' }}</span>
                <span v-if="supply.crusherTicketDuplicateCount > 1" class="ms-1 inline-flex rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                  {{ $t('labels.duplicateBadge', { count: supply.crusherTicketDuplicateCount }) }}
                </span>
              </template>
              <template v-else-if="col.key === 'companyTicket'">
                <span>{{ supply.companyTicket || '-' }}</span>
                <span v-if="supply.companyTicketDuplicateCount > 1" class="ms-1 inline-flex rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                  {{ $t('labels.duplicateBadge', { count: supply.companyTicketDuplicateCount }) }}
                </span>
              </template>
              <template v-else-if="col.key === 'companyCapacity'">{{ supply.companyCapacity ?? '-' }}</template>
              <template v-else-if="col.key === 'crusherCapacity'">{{ supply.crusherCapacity ?? '-' }}</template>
              <template v-else-if="col.key === 'unitPrice'">{{ supply.unitPrice != null ? formatCurrency(supply.unitPrice) : '-' }}</template>
              <template v-else-if="col.key === 'discount'">{{ supply.discount != null ? formatCurrency(supply.discount) : '-' }}</template>
              <template v-else-if="col.key === 'total'">{{ formatCurrency(supply.total) }}</template>
              <template v-else-if="col.key === 'notes'">
                <div>{{ supply.notes || '-' }}</div>
              </template>
              <template v-else-if="col.key === 'actions'">
                <RowActions :actions="rowActions(supply)" />
              </template>
            </td>
          </tr>
          <tr v-if="supplies.length === 0">
            <td class="px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap" :colspan="visibleColumns.length">
              {{ $t('supply.noExportsFound') || 'No exports found' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Payment Modal removed -->
    <!--
    <PaymentModal :visible="showPaymentModal" :parentType="paymentTarget.type" :parentId="paymentTarget.id"
      @saved="handlePaymentSaved" @close="() => { showPaymentModal = false }" />
    -->

    <!-- Supply detail modal removed -->
    <!--
    <SupplyDetailModal :visible="showDetailModal" :exportId="detailExportId" @close="() => { showDetailModal = false; detailExportId = null }" />
    -->

    <Pagination v-if="totalPages > 1" :currentPage="page" :pageSize="pageSize" :total="total" :totalPages="totalPages"
      :pageSizeOptions="[10, 20, 50, 100]" @update:page="(p) => { page = p; loadSupplies() }"
      @update:pageSize="(size) => { pageSize = size; page = 1; loadSupplies() }" />

    <!-- Context menu for row actions -->
    <div v-if="contextMenu.visible" 
      :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
      class="fixed z-50 rounded-2xl theme-card border theme-border-accent shadow-lg shadow-slate-200/60 min-w-56 overflow-hidden"
      @click.stop>
      <div class="divide-y divide-slate-100">
        <!-- Edit Option -->
        <ShadcnButton variant="outline" size="native" @click.stop="openEdit(contextMenu.item); closeContextMenu()"
          :disabled="contextMenu.item?.hasPendingApproval"
          class="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium theme-text-primary hover:theme-dashboard-bg-soft transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-left">
          <svg class="w-5 h-5 flex-shrink-0 theme-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span>{{ $t('labels.edit') || 'Edit' }}</span>
          <span v-if="contextMenu.item?.hasPendingApproval" class="text-[11px] font-bold bg-amber-50 dark:bg-amber-50/20 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full ml-auto">{{ isRTL ? 'قيد المراجعة' : 'Pending' }}</span>
        </ShadcnButton>
        
        <!-- Delete Option -->
        <ShadcnButton variant="outline" size="native" @click.stop="openDeleteConfirm(contextMenu.item); closeContextMenu()"
          :disabled="contextMenu.item?.hasPendingApproval"
          class="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-50/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-left">
          <svg class="w-5 h-5 flex-shrink-0 text-red-500 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span>{{ $t('labels.delete') || 'Delete' }}</span>
          <span v-if="contextMenu.item?.hasPendingApproval" class="text-[11px] font-bold bg-amber-50 dark:bg-amber-50/20 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full ml-auto">{{ isRTL ? 'قيد المراجعة' : 'Pending' }}</span>
        </ShadcnButton>
      </div>
    </div>

    <!-- Delete Confirm Modal -->
    <ConfirmDialog
      :show="deleteConfirmModal.show"
      :title="$t('labels.confirmDelete') || 'Confirm Delete'"
      :message="$t('supply.confirmDeleteExport') || 'Are you sure you want to delete this export?'"
      :loading="deleting"
      type="danger"
      @confirm="handleDelete(deleteConfirmModal.id)"
      @cancel="closeDeleteConfirm"
    />

    <!-- Edit Modal -->
    <Modal
      :visible="modalOpen"
      :title="$t('dashboard.suppliesList') + ' — ' + $t('labels.edit')"
      size="lg"
      @update:visible="modalOpen = $event"
    >
      <div class="grid grid-cols-2 gap-4">
        <!-- Date -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.date') }}</Label>
          <DateField v-model="form.date" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        </div>

        <!-- Contractor -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.contractor') }}</Label>
          <SearchDropdown
            v-model="form.contractorSearch"
            :items="contractors"
            :allItems="contractors"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.contractorId = sel.id; form.contractorSearch = sel.name }"
          />
        </div>

        <!-- Location -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.location') }}</Label>
          <SearchDropdown
            v-model="form.locationSearch"
            :items="locations"
            :allItems="locations"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.locationId = sel.id; form.locationSearch = sel.name; form.areaId = ''; form.areaSearch = '' }"
          />
        </div>

        <!-- Area -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.area') }}</Label>
          <SearchDropdown
            v-model="form.areaSearch"
            :items="availableAreasForEdit"
            :allItems="availableAreasForEdit"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.areaId = sel.id; form.areaSearch = sel.name }"
          />
        </div>

        <!-- Crusher -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.crusher') }}</Label>
          <SearchDropdown
            v-model="form.crusherSearch"
            :items="crushers"
            :allItems="crushers"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.crusherId = sel.id; form.crusherSearch = sel.name }"
          />
        </div>

        <!-- Item -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.item') }}</Label>
          <SearchDropdown
            v-model="form.itemSearch"
            :items="items"
            :allItems="items"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.itemId = sel.id; form.itemSearch = sel.name }"
          />
        </div>

        <!-- Vehicle -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.vehicle') || 'Vehicle' }}</Label>
          <SearchDropdown
            v-model="form.vehicleSearch"
            :items="vehicles"
            :allItems="vehicles"
            :filterFn="vehicleFilterFn"
            placeholder=""
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            @select="(sel) => { form.vehicleId = sel.id; form.vehicleSearch = sel.name }"
          />
        </div>

        <!-- Crusher Ticket -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('supply.crusherTicket') || 'Crusher Ticket' }}</Label>
          <Input v-model="form.crusherTicket" class="w-full" />
        </div>

        <!-- Company Ticket -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('supply.companyTicket') || 'Company Ticket' }}</Label>
          <Input v-model="form.companyTicket" class="w-full" />
        </div>

        <!-- Company Capacity -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('supply.companyCapacity') || 'Company Capacity' }}</Label>
          <Input v-model.number="form.companyCapacity" type="number" class="w-full" />
        </div>

        <!-- Crusher Capacity -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('supply.crusherCapacity') || 'Crusher Capacity' }}</Label>
          <Input v-model.number="form.crusherCapacity" type="number" class="w-full" />
        </div>

        <!-- Unit Price -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('supply.unitPrice') || 'Unit Price' }}</Label>
          <Input v-model.number="form.unitPrice" type="number" class="w-full" />
        </div>

        <!-- Discount -->
        <div>
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.discount') || 'Discount' }}</Label>
          <Input v-model.number="form.discount" type="number" class="w-full" />
        </div>

        <!-- Notes -->
        <div class="col-span-2">
          <Label class="block text-xs font-semibold theme-text-secondary mb-1">{{ $t('labels.notes') }}</Label>
          <Textarea v-model="form.notes" rows="3" class="w-full" />
        </div>
      </div>

      <template #footer>
        <Button variant="outline" @click="closeModal">{{ $t('labels.cancel') }}</Button>
        <Button @click="saveEdit" class="theme-button">{{ $t('labels.save') }}</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { ref } from 'vue'
import SortIcon from '@/components/shared/SortIcon.vue'
import { usePagination } from '@/composables/usePagination'
import { getDeliveries, deleteDelivery, getContractors, getLocations, getCrushers, getExportItems, getVehicles, updateExport, getExport } from '../../../api'
import normalizeItem from '@/utils/normalizeItem'
import TableModal from './SuppliesCreationModal.vue'
import Pagination from '../../shared/Pagination.vue'
import SearchDropdown from '../../shared/SearchDropdown.vue'
import DateField from '@/components/shared/DateField.vue'
// import PaymentModal from '../../shared/PaymentModal.vue'
// import SupplyDetailModal from '../../shared/SupplyDetailModal.vue'
import { buildQueryParams } from '../../../utils/buildQueryParams'
import { matchesVehicleName } from '@/utils/normalizeVehicleName'
import { realtimeService } from '@/services/realtimeService'
import RowActions from '@/components/shared/RowActions.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Modal from '@/components/shared/Modal.vue'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { PencilIcon, TrashIcon } from '@acme/icon-packs/legacy'
import { debounce } from '@/utils/debounce'
import { getFocusId, clearFocusQuery, highlightRow, notifyFocusMissing } from '@/utils/focusRecord'
import { useI18n } from 'vue-i18n'

export default {
  name: 'SuppliesList',

  components: {
    Modal,
    ConfirmDialog,
    StatusBadge,
    Input,
    Label,
    Textarea,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    TableModal,
    Pagination,
    RowActions,
    SearchDropdown,
    DateField,
    SortIcon,
    Button
    // PaymentModal,
    // SupplyDetailModal
  },

  setup() {
    const ticketFilterWarning = ref(false)
    const { items: supplies, page, pageSize, total, totalPages, loading, load, setPage, setPageSize } = usePagination(
      async (p, ps, extra) => {
        const queryParams = {
          page: p,
          pageSize: ps,
          sortField: extra.sortField,
          sortOrder: extra.sortOrder,
          startDate: extra.filters.startDate,
          endDate: extra.filters.endDate,
          areaId: extra.filters.areaId,
          contractorId: extra.filters.contractorId,
          locationId: extra.filters.locationId,
          crusherId: extra.filters.crusherId,
          itemId: extra.filters.itemId,
          vehicleId: extra.filters.vehicleId,
          crusherTicket: extra.filters.crusherTicket,
          companyTicket: extra.filters.companyTicket,
          ticketMatch: extra.filters.ticketMatch,
          duplicatesOnly: extra.filters.duplicatesOnly
        }

        const cleanParams = buildQueryParams(queryParams)
        const res = await getDeliveries(cleanParams, { signal: extra.signal })

        const responseData = res.data
        const appliedFilters = responseData?.meta?.appliedFilters
        const requestedFilters = [
          ['startDate', extra.filters.startDate],
          ['endDate', extra.filters.endDate],
          ['areaId', extra.filters.areaId],
          ['contractorId', extra.filters.contractorId],
          ['locationId', extra.filters.locationId],
          ['crusherId', extra.filters.crusherId],
          ['itemId', extra.filters.itemId],
          ['vehicleId', extra.filters.vehicleId],
          ['crusherTicket', extra.filters.crusherTicket],
          ['companyTicket', extra.filters.companyTicket],
          ['duplicatesOnly', extra.filters.duplicatesOnly],
        ].filter(([, value]) => value)
        if (extra.filters.crusherTicket || extra.filters.companyTicket) {
          requestedFilters.push(['ticketMatch', extra.filters.ticketMatch || 'contains'])
        }
        ticketFilterWarning.value = requestedFilters.some(([key]) => !Array.isArray(appliedFilters) || !appliedFilters.includes(key))
        if (!responseData || !Array.isArray(responseData.items)) {
          console.warn('⚠ Unexpected response format:', responseData)
          return []
        }

        const newItems = [...responseData.items]
        // Normalize nested `item` objects so templates can rely on canonical fields
        newItems.forEach(s => { if (s && s.item) s.item = normalizeItem(s.item) })

        const order = extra.sortOrder
        newItems.sort((a, b) => {
          const dateA = a?.date || a?.createdAt || 0
          const dateB = b?.date || b?.createdAt || 0
          const timeA = Number.isNaN(new Date(dateA).getTime()) ? 0 : new Date(dateA).getTime()
          const timeB = Number.isNaN(new Date(dateB).getTime()) ? 0 : new Date(dateB).getTime()
          return order === 'asc' ? timeA - timeB : timeB - timeA
        })

        return { ...responseData, items: newItems }
      },
      { initialPageSize: 20, resourceName: 'supplies' }
    )

    const { t } = useI18n()

    // Single source of truth for table columns. Header and body cells are both
    // rendered from this array so they can never drift out of sync. A column is
    // hidden from both header and body by flipping `visible` here.
    const columns = [
      { key: '#', label: t('labels.#'), visible: true, width: '2.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'date', label: t('labels.date'), visible: true, width: '6%', sortable: true, sortKey: 'date',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap cursor-pointer select-none hover:theme-text-primary',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-accent-muted uppercase tracking-wider whitespace-nowrap' },
      { key: 'item', label: t('labels.item'), visible: true, width: '6.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'contractor', label: t('labels.contractor'), visible: true, width: '8%', dataCol: 'title',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'status', label: t('labels.status') || 'Status', visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium uppercase tracking-wider whitespace-nowrap' },
      { key: 'crusher', label: t('labels.crusher'), visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'location', label: t('labels.location'), visible: true, width: '6.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'area', label: t('labels.area'), visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'vehicle', label: t('labels.vehicle'), visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'crusherTicket', label: t('labels.crusherTicket'), visible: true, width: '5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'companyTicket', label: t('labels.companyTicket'), visible: true, width: '5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'companyCapacity', label: t('labels.companyCapacity'), visible: true, width: '4.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'crusherCapacity', label: t('labels.crusherCapacity'), visible: true, width: '4.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium text-black dark:text-slate-100 uppercase tracking-wider whitespace-nowrap' },
      { key: 'unitPrice', label: t('labels.unitPrice'), visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 min-w-[160px] text-start text-xs font-semibold theme-text-secondary uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 min-w-[160px] text-start text-xs font-semibold theme-accent-muted uppercase tracking-wider whitespace-nowrap' },
      { key: 'discount', label: t('labels.discount'), visible: true, width: '4%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium text-red-600 dark:text-red-400 uppercase tracking-wider whitespace-nowrap' },
      { key: 'total', label: t('labels.total'), visible: true, width: '6%', dataCol: 'amount',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary uppercase tracking-wider whitespace-nowrap' },
      { key: 'notes', label: t('labels.notes'), visible: true, width: '5.5%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-primary tracking-wider' },
      { key: 'actions', label: t('labels.actions'), visible: true, width: '6%',
        thClass: 'px-3 py-2 sm:px-6 sm:py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap',
        tdClass: 'px-6 py-3 text-start text-xs font-medium theme-text-muted uppercase tracking-wider whitespace-nowrap' },
    ]

    return { supplies, page, pageSize, total, totalPages, loading, load, setPage, setPageSize, columns, ticketFilterWarning }
  },

  data() {
    return {
      modalOpen: false,
      form: {},
      sortField: 'date',
      sortOrder: 'desc',
      contextMenu: {
        visible: false,
        x: 0,
        y: 0,
        item: null
      },
      contractors: [],
      locations: [],
      crushers: [],
      items: [],
      vehicles: [],
      deleting: false,
      deleteConfirmModal: {
        show: false,
        id: null
      },
      filters: {
        startDate: '',
        endDate: '',
        areaId: '',
        areaSearch: '',
        contractorId: '',
        contractorSearch: '',
        locationId: '',
        locationSearch: '',
        crusherId: '',
        crusherSearch: '',
        itemId: '',
        itemSearch: '',
        vehicleId: '',
        vehicleSearch: '',
        crusherTicket: '',
        companyTicket: '',
        ticketMatch: 'contains',
        duplicatesOnly: false
      },
      /* payment modal state commented out
      showPaymentModal: false,
      paymentTarget: { type: null, id: null },
      */
      showDetailModal: false,
      detailExportId: null
    }
  },

  watch: {
    '$route.query.focus'() {
      this.openFocusedSupply()
    },
    /* payment modal watcher commented out
    showPaymentModal(val) {
      // no-op: placeholder if needed
    }
    */
  },

  computed: {
    visiblePages() {
      const pages = []
      const maxVisible = 5
      let start = Math.max(1, this.page - Math.floor(maxVisible / 2))
      let end = Math.min(this.totalPages, start + maxVisible - 1)
      if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1)
      }
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    },
    isRTL() {
      return this.$i18n?.locale === 'ar'
    },
    availableAreas() {
      if (!this.filters.locationId) return []
      const selected = this.locations.find(l => l.id === this.filters.locationId)
      if (selected && Array.isArray(selected.children) && selected.children.length) {
        return selected.children
      }
      return this.locations.filter(l => l.parentId === this.filters.locationId)
    },
    availableAreasForEdit() {
      if (!this.form.locationId) return []
      const selected = this.locations.find(l => l.id === this.form.locationId)
      if (selected && Array.isArray(selected.children) && selected.children.length) {
        return selected.children
      }
      return this.locations.filter(l => l.parentId === this.form.locationId)
    },
    visibleColumns() {
      return this.columns.filter((col) => col.visible !== false)
    },
    
  },

  async mounted() {
    // Filter lookups and the first page are independent — load them together
    // instead of chaining 6 sequential round trips.
    await Promise.all([this.loadFilterData(), this.loadSupplies()])
    this.openFocusedSupply()
    // ensure payments modal data is reactive
    /* paymentTarget watcher commented out
    this.$watch(() => this.paymentTarget, (nv) => {}, { deep: true })
    */
    document.addEventListener('click', this.closeContextMenu)
    document.addEventListener('contextmenu', (e) => {
      // Only close if clicking outside the context menu
      const menu = document.querySelector('[v-if="contextMenu.visible"]')
      if (menu && !menu.contains(e.target)) {
        this.closeContextMenu()
      }
    })
    this.__realtimeUnsub = realtimeService.subscribe('supplies', ['supply_created', 'supply_updated', 'supply_deleted'], debounce(() => { this.loadSupplies() }, 300))
  },

  beforeUnmount() {
    if (this.__realtimeUnsub) { this.__realtimeUnsub(); this.__realtimeUnsub = null }
    document.removeEventListener('click', this.closeContextMenu)
  },

  methods: {
    vehicleFilterFn(item, query) {
      return matchesVehicleName(item.plateNumber || item.name, query)
    },
    /**
     * Load filter data from API
     */
    async loadFilterData() {
      try {
        const [contractorsRes, locationsRes, crushersRes, itemsRes, vehiclesRes] = await Promise.all([
          getContractors({ pageSize: 1000, mode: 'supply' }),
          getLocations(),
          getCrushers({ pageSize: 1000 }),
          getExportItems({ mode: 'supply' }),
          getVehicles({ pageSize: 1000 })
        ])
        const contractorsData = contractorsRes.data?.data || contractorsRes.data || []
        this.contractors = Array.isArray(contractorsData) ? contractorsData : []

        const locationsData = locationsRes.data?.data || locationsRes.data || []
        this.locations = Array.isArray(locationsData) ? locationsData : []

        const crushersData = crushersRes.data?.data || crushersRes.data || []
        this.crushers = Array.isArray(crushersData) ? crushersData : []

        const itemsData = itemsRes.data?.items || itemsRes.data?.data || itemsRes.data || []
        this.items = Array.isArray(itemsData) ? itemsData.map(normalizeItem) : []

        const vehiclesData = vehiclesRes.data?.data || vehiclesRes.data || []
        this.vehicles = Array.isArray(vehiclesData) ? vehiclesData : []

      } catch (err) {
        console.error('✗ Error loading filter data:', err)
      }
    },

    /**
     * Clear all filters
     */
    clearFilters() {
      this.filters = {
        startDate: '',
        endDate: '',
        areaId: '',
        areaSearch: '',
        contractorId: '',
        contractorSearch: '',
        locationId: '',
        locationSearch: '',
        crusherId: '',
        crusherSearch: '',
        itemId: '',
        itemSearch: '',
        vehicleId: '',
        vehicleSearch: '',
        crusherTicket: '',
        companyTicket: '',
        ticketMatch: 'contains',
        duplicatesOnly: false
      }
      this.page = 1
      this.loadSupplies()
    },

    async loadSupplies() {
      try {
        await this.load({ filters: { ...this.filters }, sortField: this.sortField, sortOrder: this.sortOrder })
      } catch (e) {
        console.error('✗ Error loading supplies:', e)
        this.supplies = []
        this.total = 0
      }
    },

    async onSupplySaved() {
      this.page = 1
      await this.loadSupplies()
    },

    changePage(newPage) {
      if (newPage >= 1 && newPage <= this.totalPages) {
        this.setPage(newPage)
        this.loadSupplies()
      }
    },

    onPageSizeChange(size) {
      this.setPageSize(size)
      this.loadSupplies()
    },

    sortBy(field) {
      if (this.sortField === field) {
        this.sortOrder = this.sortOrder === 'desc' ? 'asc' : 'desc'
      } else {
        this.sortField = field
        this.sortOrder = 'desc'
      }
      this.page = 1
      this.loadSupplies()
    },

    formatNumber(v) {
      const formatted = Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 })
      return this.isRTL && formatted.startsWith('-') ? '\u200E' + formatted : formatted
    },

    formatCurrency(v) {
      if (v === undefined || v === null || v === '') return '-'
      const n = Number(v)
      if (Number.isNaN(n)) return v
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EGP' }).format(n)
    },

    selectLocation(location) {
      this.filters.locationId = location.id
      this.filters.locationSearch = location.name
      this.filters.showLocationDropdown = false
      this.filters.areaId = ''
      this.filters.areaSearch = ''
    },

    selectArea(area) {
      this.filters.areaId = area.id
      this.filters.areaSearch = area.name
      this.filters.showAreaDropdown = false
    },

    getAreaName(supply) {
      if (supply?.area?.name) return supply.area.name
      if (typeof supply?.area === 'string') return supply.area
      const areaId = supply?.areaId || supply?.area?.id
      if (areaId && Array.isArray(supply?.location?.children)) {
        const match = supply.location.children.find(a => a.id === areaId)
        if (match?.name) return match.name
      }
      return '-'
    },

formatDate(dateString) {
  if (!dateString) return '-'
  try {
    return new Intl.DateTimeFormat('en-GB').format(new Date(dateString))
  } catch (e) {
    return dateString
  }
},

    calculateTotal(supply) {
      // Sum totals from exportLines when available, otherwise fallback to top-level fields
      try {
        if (supply && Array.isArray(supply.exportLines) && supply.exportLines.length) {
          return supply.exportLines.reduce((acc, l) => acc + (parseFloat(l.total || 0) || 0), 0)
        }
        const capacity = parseFloat(supply.companyCapacity || supply.crusherCapacity || 0)
        const unitPrice = parseFloat(supply.unitPrice || supply.item?.defaultSupplyPrice || supply.item?.defaultExportPrice || 0)
        const discount = parseFloat(supply.discount || 0)
        return (capacity * unitPrice) - discount
      } catch (e) {
        return 0
      }
    },

    // Opened from a notification: flash the row if it's on this page, otherwise open it for editing
    async openFocusedSupply() {
      const id = getFocusId(this.$route)
      if (!id) return
      clearFocusQuery(this.$router, this.$route)
      if (this.supplies.some(s => Number(s.id) === id)) {
        this.$nextTick(() => highlightRow(id))
        return
      }
      try {
        const { data } = await getExport(id)
        if (!data?.id) return notifyFocusMissing()
        this.openEdit(data)
      } catch {
        notifyFocusMissing()
      }
    },

    rowActions(supply) {
      return [
        { key: 'edit', icon: PencilIcon, label: this.$t('labels.edit') || 'Edit', tone: 'edit', disabled: supply.hasPendingApproval, onClick: () => this.openEdit(supply) },
        { key: 'delete', icon: TrashIcon, label: this.$t('labels.delete'), tone: 'delete', disabled: supply.hasPendingApproval, onClick: () => this.openDeleteConfirm(supply) },
      ]
    },
    openEdit(supply) {
      this.form = {
        id: supply.id,
        date: supply.date ? supply.date.substring(0, 10) : '',
        itemId: supply.itemId || supply.item?.id || '',
        itemSearch: supply.item?.name || '',
        contractorId: supply.contractorId || supply.contractor?.id || '',
        contractorSearch: supply.contractor?.name || '',
        locationId: supply.locationId || supply.location?.id || '',
        locationSearch: supply.location?.name || '',
        areaId: supply.areaId || supply.area?.id || '',
        areaSearch: this.getAreaName(supply) !== '-' ? this.getAreaName(supply) : '',
        crusherId: supply.crusherId || supply.crusher?.id || '',
        crusherSearch: supply.crusher?.name || '',
        vehicleId: supply.vehicleId || supply.vehicle?.id || '',
        vehicleSearch: supply.vehicle?.name || '',
        crusherTicket: supply.crusherTicket || '',
        companyTicket: supply.companyTicket || '',
        companyCapacity: supply.companyCapacity !== null && supply.companyCapacity !== undefined ? supply.companyCapacity : '',
        crusherCapacity: supply.crusherCapacity !== null && supply.crusherCapacity !== undefined ? supply.crusherCapacity : '',
        unitPrice: supply.unitPrice !== null && supply.unitPrice !== undefined ? supply.unitPrice : '',
        discount: supply.discount !== null && supply.discount !== undefined ? supply.discount : 0,
        notes: supply.notes || ''
      }
      this.modalOpen = true
    },

    closeModal() {
      this.modalOpen = false
    },

    onRowContextMenu(e, item) {
      e.preventDefault()
      this.contextMenu.visible = true
      // position relative to viewport
      this.contextMenu.x = e.clientX
      this.contextMenu.y = e.clientY
      // normalize: if an entry with { supply, line } was passed, store the supply object for actions
      this.contextMenu.item = (item && item.supply) ? item.supply : item
    },

    closeContextMenu() {
      this.contextMenu.visible = false
      this.contextMenu.item = null
    },

    openDetail(id) {
      this.detailExportId = id
      this.showDetailModal = true
    },

    openDeleteConfirm(item) {
      this.deleteConfirmModal = {
        show: true,
        id: item.id
      }
    },

    closeDeleteConfirm() {
      this.deleteConfirmModal = {
        show: false,
        id: null
      }
    },

    confirmDelete(item) {
      const confirmed = confirm(this.$t('supply.confirmDeleteExport') || 'Delete this export?')
      if (confirmed) {
        this.handleDelete(item.id)
      }
    },

    async handleDelete(id) {
      this.deleting = true
      try {
        await deleteDelivery(id)
        // backend may return 204; just reload
        await this.loadSupplies()
        this.closeDeleteConfirm()
      } catch (e) {
        console.error('Failed to delete export', e)
        void(window.$toast ? window.$toast(this.$t('common.deleteError') || 'Failed to delete', 'error') : alert(this.$t('common.deleteError') || 'Failed to delete'))
      } finally {
        this.deleting = false
      }
    },

    computeUnitPrice(supply) {
      const p = (supply && (supply.unitPrice !== undefined && supply.unitPrice !== null)) ? Number(supply.unitPrice)
        : (supply?.item?.defaultSupplyPrice !== undefined ? Number(supply.item.defaultSupplyPrice) : (supply?.item?.defaultExportPrice !== undefined ? Number(supply.item.defaultExportPrice) : NaN))
      return Number.isNaN(p) ? 0 : p
    },

    /* payment methods commented out
    openPaymentModal(type, id) {
      this.paymentTarget = { type, id }
      this.showPaymentModal = true
    },
    async handlePaymentSaved(payment) {
      this.showPaymentModal = false
      await this.loadSupplies()
      this.$toast?.success(this.$t('labels.paymentSaved') || 'Payment saved')
    },
    */

    /**
     * Saves the edited supply and closes the modal.
     * If the edited supply already exists in the list, it will be updated.
     * Otherwise, a new supply will be added.
     * TODO: Call the API to save the changes in the backend.
     */
    async saveEdit() {
      try {
        const payload = {
          date: this.form.date,
          itemId: this.form.itemId ? Number(this.form.itemId) : undefined,
          contractorId: this.form.contractorId ? Number(this.form.contractorId) : undefined,
          locationId: this.form.locationId ? Number(this.form.locationId) : undefined,
          areaId: this.form.areaId ? Number(this.form.areaId) : null,
          crusherId: this.form.crusherId ? Number(this.form.crusherId) : undefined,
          vehicleId: this.form.vehicleId ? Number(this.form.vehicleId) : null,
          crusherTicket: this.form.crusherTicket || undefined,
          companyTicket: this.form.companyTicket || undefined,
          companyCapacity: this.form.companyCapacity !== '' ? Number(this.form.companyCapacity) : undefined,
          crusherCapacity: this.form.crusherCapacity !== '' ? Number(this.form.crusherCapacity) : undefined,
          unitPrice: this.form.unitPrice !== '' ? Number(this.form.unitPrice) : undefined,
          discount: this.form.discount !== '' ? Number(this.form.discount) : 0,
          notes: this.form.notes || ''
        }
        await updateExport(this.form.id, payload)
        this.$toast?.success(this.isRTL ? 'تم حفظ التعديل وإرساله للمراجعة بنجاح' : 'Edit request submitted for approval successfully')
        this.closeModal()
        await this.loadSupplies()
      } catch (e) {
        console.error(e)
        this.$toast?.error(e.response?.data?.message || e.message || 'Error updating supply')
      }
    }
  }
}
</script>

<style scoped>
.clickable-row { cursor: pointer; }
</style>

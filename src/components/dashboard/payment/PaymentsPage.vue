<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'" class="space-y-6">
    <div class="app-page-header flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-2xl theme-page-header-bar p-3 sm:p-5 shadow-lg shadow-slate-200/50">
      <div>
        <h2 class="text-2xl font-semibold theme-heading theme-text-primary">{{ $t('dashboard.payments') || 'Payments' }}</h2>
      </div>

      <div class="mt-3 sm:mt-0 flex items-center gap-2">
        <Button @click="onPay" class="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl flex items-center gap-2">
          {{ $t('dashboard.pay') || 'Pay' }}
        </Button>
      </div>
    </div>

    <div class="app-filter-panel theme-surface rounded-lg shadow-sm p-4">
      <h4 class="text-sm font-semibold theme-text-primary">{{ $t('labels.filters') || 'Filters' }}</h4>

      <div class="app-filter-grid mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.dateFrom') || 'Date from' }}</label>
          <DateField v-model="filters.dateFrom" :class="fieldClass" />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.dateTo') || 'Date to' }}</label>
          <DateField v-model="filters.dateTo" :class="fieldClass" />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.site') || 'Site' }}</label>
          <SearchDropdown
            v-model="filters.siteSearch"
            :items="siteOptions"
            :all-items="siteOptions"
            itemLabel="name"
            :placeholder="$t('labels.site') || 'Site'"
            :inputClass="fieldClass"
            @select="handleSiteSelect"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('payments.module') || 'Module' }}</label>
          <SearchDropdown
            v-model="filters.moduleSearch"
            :items="moduleOptions"
            :all-items="moduleOptions"
            itemLabel="label"
            :placeholder="$t('payments.module') || 'Module'"
            :inputClass="fieldClass"
            @select="handleModuleSelect"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.contractor') || 'Contractor' }}</label>
          <SearchDropdown
            v-model="filters.contractorSearch"
            :items="contractorOptions"
            :all-items="contractorOptions"
            itemLabel="name"
            :placeholder="$t('placeholders.searchContractor') || 'Search contractor...'"
            :inputClass="fieldClass"
            @select="handleContractorSelect"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.paymentMethod') || 'Payment Method' }}</label>
          <SearchDropdown
            v-model="filters.paymentMethodSearch"
            :items="paymentMethodOptions"
            :all-items="paymentMethodOptions"
            itemLabel="label"
            :placeholder="$t('payments.methodPlaceholder') || 'Payment method'"
            :inputClass="fieldClass"
            @select="handlePaymentMethodSelect"
          />
        </div>

        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.treasury') || 'Treasury' }}</label>
          <SearchDropdown
            v-model="filters.treasurySearch"
            :items="treasuryOptions"
            :all-items="treasuryOptions"
            itemLabel="name"
            :placeholder="$t('dashboard.treasuryPlaceholder') || 'Source treasury'"
            :inputClass="fieldClass"
            @select="handleTreasurySelect"
          />
        </div>
      </div>

      <div class="app-filter-actions mt-4 flex flex-wrap gap-2">
        <Button @click="applyFilters" class="px-4 py-2">
          {{ $t('labels.search') || 'Search' }}
        </Button>
        <Button variant="outline" @click="resetFilters" class="px-4 py-2">
          {{ $t('labels.clear') || 'Clear' }}
        </Button>
      </div>
    </div>

    <!-- <div class="bg-white rounded-lg shadow p-4">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 class="text-sm font-semibold theme-text-primary">{{ $t('reports.moduleReports') || 'Payment Reports' }}</h4>
          <p class="text-xs theme-text-secondary">{{ $t('reports.moduleReportsHint') || 'Open reports built for payment records.' }}</p>
        </div>
      </div>

      <div v-if="reportsLoading" class="mt-4 text-sm theme-text-secondary">
        {{ $t('labels.loading') || 'Loading...' }}
      </div>

      <div v-else-if="paymentReports.length" class="mt-4 overflow-hidden rounded-lg border border-gray-200">
        <div
          v-for="report in paymentReports"
          :key="report.id"
          class="border-b border-gray-200 p-4 last:border-b-0 hover:theme-hover-soft"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-sm font-medium theme-text-primary">
                {{ isRTL && report.arTitle ? report.arTitle : report.title }}
              </p>
              <p class="mt-1 text-xs theme-text-secondary">{{ report.key }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span v-if="report.active" class="rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                {{ $t('labels.active') || 'Active' }}
              </span>
              <button
                type="button"
                @click="openReport(report.id)"
                class="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                {{ $t('admin.run') || 'Run' }}
              </button>
              <router-link
                :to="{ name: 'admin-reports-edit', params: { id: report.id } }"
                class="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium theme-text-secondary hover:theme-hover-soft"
              >
                {{ $t('labels.edit') || 'Edit' }}
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="mt-4 rounded-lg border border-dashed border-gray-200 theme-dashboard-bg-soft p-4 text-sm theme-text-secondary">
        {{ $t('reports.noModuleReports') || 'No payment reports have been configured yet.' }}
      </div>
    </div> -->

    <div class="app-table-card">
      <table v-app-table class="app-table divide-y divide-gray-200 text-sm">
        <colgroup>
          <col style="width: 4%" />
          <col style="width: 9%" />
          <col style="width: 11%" />
          <col style="width: 9%" />
          <col style="width: 14%" />
          <col style="width: 10%" />
          <col style="width: 10%" />
          <col style="width: 10%" />
          <col style="width: 13%" />
          <col style="width: 10%" />
        </colgroup>
        <thead class="theme-table-thead-gradient text-left text-xs uppercase tracking-wide theme-text-muted">
          <tr>
            <th class="px-4 py-3">#</th>
            <th data-col="subtitle" class="px-4 py-3 cursor-pointer select-none hover:opacity-80" @click="sortByDate">
              {{ $t('labels.date') || 'Date' }}
              <SortIcon :active="true" :dir="sortOrder" />
            </th>
            <th class="px-4 py-3">{{ $t('labels.site') || 'Site' }}</th>
            <th class="px-4 py-3">{{ $t('payments.module') || 'Module' }}</th>
            <th data-col="title" class="px-4 py-3">{{ $t('labels.contractor') || 'Contractor' }}</th>
            <th data-col="amount" class="px-4 py-3">{{ $t('labels.amount') || 'Amount' }}</th>
            <th class="px-4 py-3">{{ $t('labels.paymentMethod') || 'Payment Method' }}</th>
            <th class="px-4 py-3">{{ $t('dashboard.treasury') || 'Treasury' }}</th>
            <th class="px-4 py-3">{{ $t('labels.notes') || 'Notes' }}</th>
            <th class="px-4 py-3">{{ $t('labels.actions') || 'Actions' }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 bg-white">
          <tr v-for="(payment, index) in filteredPayments" :key="payment.id || index" :data-focus-id="payment.id" :class="approvalRowClass(payment)">
            <td class="px-4 py-3 theme-text-primary">{{ index + 1 }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ formatDate(paymentDate(payment)) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ paymentSite(payment) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ paymentModule(payment) }}</td>
            <td class="px-4 py-3 theme-text-primary">
              {{ paymentContractor(payment) }}
              <Badge v-if="approvalBadge(payment)" variant="outline" :class="approvalBadge(payment).cls" :title="approvalBadge(payment).title" size="sm">{{ approvalBadge(payment).label }}</Badge>
            </td>
            <td class="px-4 py-3 theme-text-primary">{{ formatAmount(payment.amount) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ paymentMethodLabel(payment) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ paymentTreasury(payment) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ paymentNotes(payment) }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  class="px-3 py-1.5 text-xs font-medium"
                  :disabled="isPaymentPending(payment)"
                  :title="isPaymentPending(payment) ? $t('payments.editDisabledPending') || 'Cannot edit: a change is already pending approval' : undefined"
                  @click="openEdit(payment)"
                >
                  {{ $t('labels.edit') || 'Edit' }}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  class="px-3 py-1.5 text-xs font-medium"
                  :disabled="cancellingId === payment.id || isPaymentPending(payment)"
                  :title="isPaymentPending(payment) ? $t('payments.cancelDisabledPending') || 'Cannot cancel: a change is already pending approval' : undefined"
                  @click="confirmCancel(payment)"
                >
                  {{ cancellingId === payment.id ? ($t('labels.loading') || 'Loading...') : ($t('payments.cancelPayment') || 'Cancel') }}
                </Button>
              </div>
            </td>
          </tr>
          <tr v-if="!filteredPayments.length">
            <td class="px-4 py-6 text-center theme-text-secondary" :colspan="10">{{ $t('payments.noPayments') || 'No payments found' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <PaymentCreationModal v-model:visible="paymentModalVisible" @saved="onPaymentCreated" />
    <PaymentEditModal
      v-model:visible="editModalVisible"
      :payment="paymentToEdit"
      @saved="onPaymentUpdated"
    />

    <!-- Cancel Confirmation Modal -->
    <ConfirmDialog
      :show="showCancelConfirm"
      :title="$t('labels.confirm') || 'Confirm'"
      :message="$t('payments.confirmCancelPayment') || 'Are you sure you want to cancel this payment?'"
      :confirm-text="$t('labels.confirm') || 'Confirm'"
      :cancel-text="$t('labels.cancel') || 'Cancel'"
      :loading="cancellingId === paymentToCancel?.id"
      type="danger"
      @confirm="confirmCancelAction"
      @cancel="closeCancelConfirm"
    />
  </div>
</template>

<script>
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import { getPayments, getLocations, getContractors, getTreasuries, getReportDefs, deletePayment } from '@/api'
import PaymentCreationModal from '@/components/dashboard/payment/PaymentCreationModal.vue'
import PaymentEditModal from '@/components/dashboard/payment/PaymentEditModal.vue'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'
import DateField from '@/components/shared/DateField.vue'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import SortIcon from '@/components/shared/SortIcon.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useRealtime } from '@/composables/useRealtime'
import { debounce } from '@/utils/debounce'
import { isPendingApproval, pendingApprovalToast } from '@/utils/approval'
import { getFocusId, clearFocusQuery, highlightRow, notifyFocusMissing } from '@/utils/focusRecord'

const normalizeList = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

export default {
  name: 'PaymentsPage',
  components: {
    PaymentCreationModal,
    PaymentEditModal,
    ConfirmDialog,
    DateField,
    SearchDropdown,
    SortIcon,
    Button,
    Badge
  },
  setup() {
    const { locale, t } = useI18n()
    const router = useRouter()
    const isRTL = computed(() => locale.value?.toString().startsWith('ar'))
    const paymentModalVisible = ref(false)
    const editModalVisible = ref(false)
    const paymentToEdit = ref(null)
    const cancellingId = ref(null)
    const showCancelConfirm = ref(false)
    const paymentToCancel = ref(null)
    const payments = ref([])
    const sortField = ref('date')
    const sortOrder = ref('desc')
    const reports = ref([])
    const locations = ref([])
    const treasuries = ref([])
    const contractorFilterOptions = ref([])
    const reportsLoading = ref(false)
    const loading = ref(false)
    const createFilters = () => ({
      dateFrom: '',
      dateTo: '',
      siteSearch: '',
      siteSelected: null,
      moduleSearch: '',
      moduleSelected: null,
      contractorSearch: '',
      contractorSelected: null,
      paymentMethodSearch: '',
      paymentMethodSelected: null,
      treasurySearch: '',
      treasurySelected: null
    })
    const filters = ref(createFilters())
    const appliedFilters = ref(createFilters())
    const fieldClass = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm theme-input-focus'

    const normalize = (value = '') => String(value || '').toLowerCase().trim()

    const textValue = (value) => {
      if (value == null || value === '') return '-'
      if (typeof value === 'string' || typeof value === 'number') return String(value)
      if (typeof value === 'object') return value.name || value.label || value.title || '-'
      return String(value)
    }

    const paymentDate = (payment) => payment.date || payment.paidAt || payment.paymentDate || payment.createdAt || payment.transactionDate || payment.dateTime || ''
    const paymentSite = (payment) => textValue(payment.location || payment.site?.name || payment.site || '-')
    const paymentModule = (payment) => {
      const rawValue = String(payment.module || payment.accountType || payment.type || '').trim().toLowerCase()

      const moduleKeyMap = {
        supply: 'supply.title',
        supplies: 'supply.title',
        export: 'supply.title',
        exports: 'supply.title',
        transport: 'transport.transport',
        transports: 'transport.transport',
        extract: 'extracts.title',
        extracts: 'extracts.title',
        rental: 'rentals.rentalList',
        rentals: 'rentals.rentalList',
        equipment: 'rentals.rentalList',
        equipmentlog: 'rentals.rentalList',
        equipmentlogs: 'rentals.rentalList'
      }

      const translationKey = moduleKeyMap[rawValue]
      return translationKey ? t(translationKey) : textValue(payment.module || payment.accountType || payment.type || '-')
    }
    const paymentContractor = (payment) => textValue(payment.contractorName || payment.contractor?.name || payment.contractor || '-')
    const paymentMethodLabel = (payment) => {
      const rawValue = String(payment.method || payment.paymentMethod || payment.payment_type || '').trim().toLowerCase()

      const methodKeyMap = {
        cash: 'payments.cash',
        bank: 'payments.bank'
      }

      const translationKey = methodKeyMap[rawValue]
      return translationKey ? t(translationKey) : textValue(payment.method || payment.paymentMethod || payment.type || payment.payment_type || '-')
    }
    const paymentTreasury = (payment) => textValue(payment.treasury || payment.treasuryRef?.name || payment.sourceAccount || payment.wallet || '-')
    const paymentNotes = (payment) => textValue(payment.notes || '-')

    // Pending-edit / pending-delete badges, mirroring the Expenses pattern.
    const approvalBadge = (payment) => {
      const approval = payment?.approvalStatus
      if (!approval) return null
      const isDelete = approval.action === 'DELETE'
      if (approval.status === 'PENDING') {
        return {
          label: t(isDelete ? 'expenses.approval.pendingDelete' : 'expenses.approval.pendingUpdate'),
          cls: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700',
          title: approval.createdAt ? `${t('expenses.approval.requestedAt') || 'Requested at'} ${formatDate(approval.createdAt)}` : ''
        }
      }
      if (approval.status === 'REJECTED') {
        return {
          label: t(isDelete ? 'expenses.approval.rejectedDelete' : 'expenses.approval.rejectedUpdate'),
          cls: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800',
          title: approval.notes || ''
        }
      }
      return null
    }

    const approvalRowClass = (payment) => {
      const status = payment?.approvalStatus?.status
      if (status === 'PENDING') return 'pending-approval-row'
      if (status === 'REJECTED') return 'bg-red-50 dark:bg-red-900/10'
      return ''
    }

    const isPaymentPending = (payment) => payment?.approvalStatus?.status === 'PENDING'

    const uniqueByName = (items = [], labelKey = 'name') => {
      const seen = new Set()
      return items.filter(item => {
        const value = normalize(item?.[labelKey])
        if (!value || seen.has(value)) return false
        seen.add(value)
        return true
      })
    }

    const siteOptions = computed(() => locations.value.filter(location => !location.parentId && !location.parent))

    const moduleOptions = computed(() => ([
      { value: 'supply', label: t('supply.title') || 'Supply' },
      { value: 'transport', label: t('transport.transport') || 'Transport' },
      { value: 'rentals', label: t('rentals.rentalList') || 'Equipment Logs' },
      { value: 'extract', label: t('extracts.title') || 'Extracts' }
    ]))

    const contractorOptions = computed(() =>
      contractorFilterOptions.value.map((c) => ({
        ...c,
        badges: contractorBadges(c)
      }))
    )

    const contractorBadges = (c) => {
      const badges = []
      if (c?.availableForSupplies) badges.push(t('payments.contractorTypeSupplies'))
      if (c?.availableForTransports) badges.push(t('payments.contractorTypeTransport'))
      if (c?.availableForRentals) badges.push(t('payments.contractorTypeRental'))
      if (c?.availableForEquipmentRental) badges.push(t('payments.contractorTypeEquipmentRental'))
      if (c?.availableForExtracts) badges.push(t('payments.contractorTypeExtracts'))
      return badges
    }

    const paymentMethodOptions = computed(() => uniqueByName(
      payments.value
        .map(payment => {
          const value = String(payment.method || payment.paymentMethod || payment.payment_type || '').trim().toLowerCase()
          return { value, label: paymentMethodLabel(payment) }
        })
        .filter(item => item.value && item.label && item.label !== '-'),
      'label'
    ))

    const treasuryOptions = computed(() => normalizeList(treasuries.value))

    const filteredPayments = computed(() => {
      const {
        siteSearch,
        moduleSearch,
        contractorSearch,
        paymentMethodSearch,
        treasurySearch
      } = appliedFilters.value
      const lowerSite = normalize(siteSearch)
      const lowerModule = normalize(moduleSearch)
      const lowerContractor = normalize(contractorSearch)
      const lowerMethod = normalize(paymentMethodSearch)
      const lowerTreasury = normalize(treasurySearch)

      return payments.value.filter(payment => {
        if (lowerSite && !normalize(paymentSite(payment)).includes(lowerSite)) return false
        if (lowerModule && !normalize(paymentModule(payment)).includes(lowerModule)) return false
        if (lowerContractor && !normalize(paymentContractor(payment)).includes(lowerContractor)) return false
        if (lowerMethod && !normalize(paymentMethodLabel(payment)).includes(lowerMethod)) return false
        if (lowerTreasury && !normalize(paymentTreasury(payment)).includes(lowerTreasury)) return false
        return true
      }).sort((a, b) => {
        const da = new Date(a.paidAt || a.date || 0).getTime()
        const db = new Date(b.paidAt || b.date || 0).getTime()
        return sortOrder.value === 'asc' ? da - db : db - da
      })
    })

    const loadPayments = async () => {
      loading.value = true
      const apiParams = {}
      const { dateFrom, dateTo } = appliedFilters.value
      if (dateFrom) apiParams.startDate = dateFrom
      if (dateTo) apiParams.endDate = dateTo
      if (!Object.keys(apiParams).length) {
        const { dateFrom: rawFrom, dateTo: rawTo } = filters.value
        if (rawFrom) apiParams.startDate = rawFrom
        if (rawTo) apiParams.endDate = rawTo
      }
      try {
        const res = await getPayments(apiParams)
        const data = res?.data
        if (Array.isArray(data)) {
          payments.value = data
        } else if (Array.isArray(data?.items)) {
          payments.value = data.items
        } else if (Array.isArray(data?.data)) {
          payments.value = data.data
        } else {
          payments.value = []
        }
      } catch (error) {
        console.error('Failed to load payments', error)
        payments.value = []
      } finally {
        loading.value = false
      }
      focusPayment()
    }

    // Opened from a notification: flash the payment's row
    const route = useRoute()
    const focusPayment = () => {
      const id = getFocusId(route)
      if (!id || loading.value) return
      clearFocusQuery(router, route)
      if (filteredPayments.value.some(p => Number(p.id) === id)) {
        nextTick(() => highlightRow(id))
      } else {
        notifyFocusMissing()
      }
    }
    watch(() => route.query.focus, focusPayment)

    useRealtime({
      channel: 'payments',
      events: ['payment_created', 'payment_deleted'],
      handler: debounce((event) => {
        if (event === 'payment_created' || event === 'payment_deleted') { loadPayments(); return }
      }, 300),
    })

    useRealtime({
      channel: 'approvals',
      events: ['approval_completed', 'approval_rejected'],
      handler: debounce((event, data) => {
        if ((event === 'approval_completed' || event === 'approval_rejected') && data?.module === 'PAYMENT') {
          loadPayments()
        }
      }, 300),
    })

    const applyFilters = () => {
      if (!payments.value.length) {
        loadPayments()
      }
      appliedFilters.value = {
        ...filters.value
      }
    }

    const loadLocations = async () => {
      try {
        const res = await getLocations()
        locations.value = normalizeList(res?.data)
      } catch (error) {
        console.error('Failed to load locations', error)
        locations.value = []
      }
    }

    const loadTreasuries = async () => {
      try {
        const res = await getTreasuries()
        treasuries.value = normalizeList(res?.data)
      } catch (error) {
        console.error('Failed to load treasuries for payments', error)
        treasuries.value = []
      }
    }

    // Contractor filter is never gated behind a module: it lists every
    // contractor across all account types. Choosing a module only narrows it.
    const loadContractorOptions = async (moduleValue) => {
      try {
        const res = await getContractors({
          pageSize: 1000,
          mode: moduleValue || ''
        })
        contractorFilterOptions.value = normalizeList(res?.data)
      } catch (error) {
        console.error('Failed to load contractors for payment filters', error)
        contractorFilterOptions.value = []
      }
    }

    const handleSiteSelect = (site) => {
      filters.value.siteSelected = site
      filters.value.siteSearch = site?.name || ''
    }

    const handleModuleSelect = async (module) => {
      filters.value.moduleSelected = module
      filters.value.moduleSearch = module?.label || ''
      filters.value.contractorSelected = null
      filters.value.contractorSearch = ''
      await loadContractorOptions(module?.value || '')
    }

    const handleContractorSelect = (contractor) => {
      filters.value.contractorSelected = contractor
      filters.value.contractorSearch = contractor?.name || ''
    }

    const handlePaymentMethodSelect = (method) => {
      filters.value.paymentMethodSelected = method
      filters.value.paymentMethodSearch = method?.label || ''
    }

    const handleTreasurySelect = (treasury) => {
      filters.value.treasurySelected = treasury
      filters.value.treasurySearch = treasury?.name || ''
    }

    const sortByDate = () => {
      sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
    }

    const resetFilters = async () => {
      filters.value = createFilters()
      await loadContractorOptions('')
    }

    const onPay = () => {
      paymentModalVisible.value = true
    }

    const onPaymentCreated = async (payment) => {
      if (Array.isArray(payment?.items) && payment.items.length) {
        payments.value = [...payment.items, ...payments.value]
        return
      }

      await loadPayments()
    }

    const openEdit = (payment) => {
      if (!payment?.id) return
      paymentToEdit.value = payment
      editModalVisible.value = true
    }

    const onPaymentUpdated = async (res) => {
      const pending = isPendingApproval(res)
      if (typeof window !== 'undefined' && window.$toast) {
        window.$toast(
          pending
            ? pendingApprovalToast(isRTL.value)
            : (t('payments.updateSuccess') || 'Payment updated'),
          pending ? 'info' : 'success'
        )
      }
      if (!pending) await loadPayments()
    }

    const confirmCancel = (payment) => {
      if (!payment?.id) return
      paymentToCancel.value = payment
      showCancelConfirm.value = true
    }

    const closeCancelConfirm = () => {
      showCancelConfirm.value = false
      paymentToCancel.value = null
    }

    const confirmCancelAction = async () => {
      const payment = paymentToCancel.value
      if (!payment?.id) return
      cancellingId.value = payment.id
      try {
        const res = await deletePayment(payment.id)
        if (isPendingApproval(res)) {
          if (typeof window !== 'undefined' && window.$toast) {
            window.$toast(pendingApprovalToast(isRTL.value), 'info')
          }
        } else {
          payments.value = payments.value.filter(item => item.id !== payment.id)
          if (typeof window !== 'undefined' && window.$toast) {
            window.$toast(t('payments.cancelSuccess') || 'Payment cancelled', 'success')
          }
        }
        closeCancelConfirm()
      } catch (error) {
        console.error('Failed to cancel payment', error)
        const message = error?.response?.data?.message || t('payments.cancelFailed') || 'Failed to cancel payment'
        if (typeof window !== 'undefined' && window.alert) window.alert(message)
      } finally {
        cancellingId.value = null
      }
    }

    const formatDate = (value) => {
      if (!value) return '-'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return value
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      return `${day}/${month}/${year}`
    }

    const formatAmount = (value) => {
      const amount = Number(value)
      if (Number.isNaN(amount)) return textValue(value)
      return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }

    const paymentReports = computed(() => reports.value.filter(report => normalize(report?.module) === 'payments'))

    const loadReports = async () => {
      reportsLoading.value = true
      try {
        const res = await getReportDefs({ pageSize: 500 })
        const data = res?.data
        if (Array.isArray(data)) {
          reports.value = data
        } else if (Array.isArray(data?.items)) {
          reports.value = data.items
        } else if (Array.isArray(data?.data)) {
          reports.value = data.data
        } else {
          reports.value = []
        }
      } catch (error) {
        console.error('Failed to load payment reports', error)
        reports.value = []
      } finally {
        reportsLoading.value = false
      }
    }

    const openReport = (reportId) => {
      if (!reportId) return
      router.push({ name: 'admin-reports-run', params: { id: reportId } })
    }

    return {
      isRTL,
      paymentModalVisible,
      editModalVisible,
      paymentToEdit,
      cancellingId,
      showCancelConfirm,
      paymentToCancel,
      confirmCancel,
      closeCancelConfirm,
      confirmCancelAction,
      reportsLoading,
      filters,
      fieldClass,
      filteredPayments,
      sortField,
      sortOrder,
      sortByDate,
      paymentReports,
      siteOptions,
      moduleOptions,
      contractorOptions,
      paymentMethodOptions,
      treasuryOptions,
      applyFilters,
      loadLocations,
      loadTreasuries,
      handleSiteSelect,
      handleModuleSelect,
      handleContractorSelect,
      handlePaymentMethodSelect,
      handleTreasurySelect,
      resetFilters,
      onPay,
      onPaymentCreated,
      openEdit,
      onPaymentUpdated,
      paymentDate,
      paymentSite,
      paymentModule,
      paymentContractor,
      paymentMethodLabel,
      paymentTreasury,
      paymentNotes,
      formatDate
      ,
      formatAmount,
      loadReports,
      openReport,
      approvalBadge,
      approvalRowClass,
      isPaymentPending,
      loadContractorOptions
    }
  },
    mounted() {
      this.applyFilters()
      this.loadLocations()
      this.loadTreasuries()
      this.loadReports()
      this.loadContractorOptions('')
    }
}
</script>

<style scoped>
</style>

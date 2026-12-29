<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'" class="space-y-6">
    <div class="app-page-header flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-2xl theme-page-header-bar p-3 sm:p-5 shadow-lg shadow-slate-200/50">
      <div>
        <h2 class="text-2xl font-semibold theme-heading theme-text-primary">{{ $t('systemChangeLogs.title') || 'سجل التعديلات' }}</h2>
        <p class="mt-1 text-sm theme-text-secondary">{{ $t('systemChangeLogs.description') || 'عرض جميع التعديلات المقبولة والمرفوضة في النظام' }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="app-filter-panel theme-surface rounded-lg shadow-sm p-4">
      <h4 class="text-sm font-semibold theme-text-primary mb-3">{{ $t('labels.filters') || 'الفلاتر' }}</h4>
      <div class="app-filter-grid mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('systemChangeLogs.module') || 'القسم' }}</label>
          <SearchDropdown
            v-model="filters.moduleSearch"
            :items="moduleOptions"
            :all-items="moduleOptions"
            itemLabel="label"
            :placeholder="$t('systemChangeLogs.selectModule') || 'اختر القسم'"
            :inputClass="fieldClass"
            clearable
            @clear="filters.moduleSearch = ''"
          />
        </div>
        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.status') || 'الحالة' }}</label>
          <SearchDropdown
            v-model="filters.statusSearch"
            :items="statusOptions"
            :all-items="statusOptions"
            itemLabel="label"
            :placeholder="$t('systemChangeLogs.selectStatus') || 'اختر الحالة'"
            :inputClass="fieldClass"
            clearable
            @clear="filters.statusSearch = ''"
          />
        </div>
        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.dateFrom') || 'من تاريخ' }}</label>
          <DateField v-model="filters.dateFrom" :class="fieldClass" />
        </div>
        <div>
          <label class="mb-2 block text-xs font-semibold theme-text-secondary">{{ $t('labels.dateTo') || 'إلى تاريخ' }}</label>
          <DateField v-model="filters.dateTo" :class="fieldClass" />
        </div>
      </div>

      <div class="app-filter-actions mt-4 flex flex-wrap gap-2">
        <Button @click="pageOffset = 0; loadChangeLogs()" class="px-4 py-2">
          {{ $t('labels.search') || 'بحث' }}
        </Button>
        <Button variant="outline" @click="resetFilters" class="px-4 py-2">
          {{ $t('labels.clear') || 'مسح' }}
        </Button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid gap-4 sm:grid-cols-4">
      <StatCard :title="$t('systemChangeLogs.totalLogs') || 'إجمالي التعديلات'" :value="totalLogs" theme="blue" />
      <StatCard :title="$t('systemChangeLogs.pendingLogs') || 'في انتظار الموافقة'" :value="pendingLogs" theme="amber" />
      <StatCard :title="$t('systemChangeLogs.approvedLogs') || 'مقبولة'" :value="approvedLogs" theme="emerald" />
      <StatCard :title="$t('systemChangeLogs.statuses.REJECTED', 'مرفوضة')" :value="rejectedLogs" theme="rose" />
    </div>

    <p v-if="loadError" role="alert" class="text-red-600">تعذر تحميل سجل التعديلات. أعد المحاولة.</p>

    <!-- Table -->
    <div class="app-table-card">
      <table v-app-table class="app-table divide-y divide-gray-200 text-sm">
        <colgroup>
          <col style="width: 8%" />
          <col style="width: 12%" />
          <col style="width: 14%" />
          <col style="width: 12%" />
          <col style="width: 12%" />
          <col style="width: 14%" />
          <col style="width: 14%" />
          <col style="width: 14%" />
        </colgroup>
        <thead class="theme-table-thead-gradient text-left text-xs uppercase tracking-wide theme-text-muted">
          <tr>
            <th class="px-4 py-3">#</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.module') || 'القسم' }}</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.action') || 'نوع التعديل' }}</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.field') || 'الحقل' }}</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.status') || 'الحالة' }}</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.requestedBy') || 'طُلب من' }}</th>
            <th class="px-4 py-3">{{ $t('systemChangeLogs.createdAt') || 'تاريخ الإنشاء' }}</th>
            <th class="px-4 py-3">{{ $t('labels.actions') || 'الإجراءات' }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 bg-white">
          <tr
            v-for="log in changeLogs"
            :key="log.id"
            :class="log.status === 'PENDING' ? 'bg-amber-50' : log.status === 'APPROVED' ? 'bg-emerald-50' : 'bg-rose-50'"
          >
            <td class="px-4 py-3 theme-text-primary">{{ indexFor(log) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ moduleLabel(log.module) }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ log.action }}</td>
            <td class="px-4 py-3 theme-text-primary">
              <div>{{ log.fieldName || '-' }}</div>
              <div v-if="log.targetId != null" class="text-xs theme-text-secondary">{{ $t('systemChangeLogs.recordId') }} #{{ log.targetId }}</div>
            </td>
            <td class="px-4 py-3">
              <Badge :variant="statusVariant(log.status)" size="sm">{{ statusLabel(log.status) }}</Badge>
            </td>
            <td class="px-4 py-3 theme-text-primary">{{ log.requestedBy?.name || log.requestedBy?.email || '-' }}</td>
            <td class="px-4 py-3 theme-text-primary">{{ formatDate(log.createdAt) }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  class="px-3 py-1.5 text-xs"
                  @click="viewDetails(log)"
                >
                  {{ $t('labels.details') || 'التفاصيل' }}
                </Button>
              </div>
            </td>
          </tr>
          <tr v-if="!changeLogs.length">
            <td class="px-4 py-6 text-center theme-text-secondary" :colspan="8">{{ $t('systemChangeLogs.noChanges', 'لا توجد تعديلات مسجلة') }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center gap-3">
      <Button variant="outline" :disabled="pageOffset === 0 || loading" @click="pageOffset = Math.max(0, pageOffset - pageSize); loadChangeLogs()">السابق</Button>
      <span>{{ totalLogs ? pageOffset + 1 : 0 }} – {{ Math.min(pageOffset + pageSize, totalLogs) }} / {{ totalLogs }}</span>
      <Button variant="outline" :disabled="pageOffset + pageSize >= totalLogs || loading" @click="pageOffset += pageSize; loadChangeLogs()">التالي</Button>
    </div>

    <!-- Details Dialog -->
    <ConfirmDialog
      :show="showDetailsDialog"
      :title="$t('systemChangeLogs.details') || 'تفاصيل التعديل'"
      :confirm-text="$t('labels.close') || 'إغلاق'"
      :cancel-text="null"
      :loading="false"
      @confirm="closeDetailsDialog"
      @cancel="closeDetailsDialog"
    >
      <template #message>
        <div class="text-left sm:text-right space-y-3">
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.module') || 'القسم' }}:</span>
            <span class="theme-text-primary">{{ selectedLog?.module }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.action') || 'نوع التعديل' }}:</span>
            <span class="theme-text-primary">{{ selectedLog?.action }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.field') || 'الحقل' }}:</span>
            <span class="theme-text-primary">{{ selectedLog?.fieldName || '-' }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.beforeState') || 'القيمة قبل التعديل' }}:</span>
            <span class="theme-text-primary break-all text-xs">{{ formatJson(selectedLog?.beforeState) }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.afterState') || 'القيمة بعد التعديل' }}:</span>
            <span class="theme-text-primary break-all text-xs">{{ formatJson(selectedLog?.afterState) }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.status') || 'الحالة' }}:</span>
            <span class="theme-text-primary">{{ statusLabel(selectedLog?.status) }}</span>
          </div>
          <div v-if="selectedLog?.notes" class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.notes') || 'ملاحظات' }}:</span>
            <span class="theme-text-primary">{{ selectedLog.notes }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.requestedBy') || 'طُلب من' }}:</span>
            <span class="theme-text-primary">{{ selectedLog?.requestedBy?.name || selectedLog?.requestedBy?.email }}</span>
          </div>
          <div v-if="selectedLog?.approvedBy" class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.approvedBy') || 'وافق/رفض من' }}:</span>
            <span class="theme-text-primary">{{ selectedLog.approvedBy.name || selectedLog.approvedBy.email }}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.createdAt') || 'تاريخ الإنشاء' }}:</span>
            <span class="theme-text-primary">{{ formatDate(selectedLog?.createdAt) }}</span>
          </div>
          <div v-if="selectedLog?.approvedAt" class="flex justify-between border-b pb-2">
            <span class="theme-text-secondary">{{ $t('systemChangeLogs.approvedAt') || 'تاريخ الموافقة/الرفض' }}:</span>
            <span class="theme-text-primary">{{ formatDate(selectedLog?.approvedAt) }}</span>
          </div>
        </div>
      </template>
    </ConfirmDialog>

    <!-- Reject Dialog -->
    <ConfirmDialog
      :show="showRejectDialog"
      :title="$t('systemChangeLogs.rejectTitle') || 'رفض التعديل'"
      :message="$t('systemChangeLogs.rejectMessage') || 'أضف سبب الرفض (اختياري)'"
      :confirm-text="$t('labels.reject') || 'رفض'"
      :cancel-text="$t('labels.cancel') || 'إلغاء'"
      :loading="rejectingId === selectedLogId"
      type="danger"
      @confirm="rejectLog"
      @cancel="closeRejectDialog"
    >
      <template #input>
        <textarea
          v-model="rejectNotes"
          rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm theme-input-focus"
          :placeholder="$t('systemChangeLogs.rejectPlaceholder') || 'اكتب سبب الرفض...'"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  getSystemChangeLogs,
  approveChangeLog,
  rejectChangeLog
} from '@/api'
import DateField from '@/components/shared/DateField.vue'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import ConfirmDialog from '@/components/shared/ConfirmDialog.vue'

export default {
  name: 'SystemChangeLog',
  components: {
    DateField,
    SearchDropdown,
    Button,
    Badge,
    ConfirmDialog
  },
  setup() {
    const { t, locale } = useI18n()
    const isRTL = computed(() => locale.value?.toString().startsWith('ar'))

    const changeLogs = ref([])
    const totalLogs = ref(0)
    const pendingLogs = ref(0)
    const approvedLogs = ref(0)
    const rejectedLogs = ref(0)
    const loading = ref(false)
    const loadError = ref(false)
    const pageOffset = ref(0)
    const pageSize = 50
    const filters = ref({
      moduleSearch: '',
      statusSearch: '',
      dateFrom: '',
      dateTo: ''
    })
    const showDetailsDialog = ref(false)
    const showRejectDialog = ref(false)
    const selectedLog = ref(null)
    const selectedLogId = ref(null)
    const rejectingId = ref(null)
    const rejectNotes = ref('')

    const fieldClass = 'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

    const moduleOptions = computed(() => [
      { value: 'EXPENSE', label: t('systemChangeLogs.modules.EXPENSE', 'المصروفات') },
      { value: 'PAYMENT', label: t('systemChangeLogs.modules.PAYMENT', 'المدفوعات') },
      { value: 'TREASURY', label: t('systemChangeLogs.modules.TREASURY', 'الخزينة') },
      { value: 'SUPPLY', label: t('systemChangeLogs.modules.SUPPLY', 'التوريدات') },
      { value: 'TRANSPORT', label: t('systemChangeLogs.modules.TRANSPORT', 'النقل') },
      { value: 'RENTAL', label: t('systemChangeLogs.modules.RENTAL', 'إيجار المعدات') },
      { value: 'EXTRACT', label: t('systemChangeLogs.modules.EXTRACT', 'المستخلصات') },
      { value: 'EQUIPMENT', label: t('systemChangeLogs.modules.EQUIPMENT', 'المعدات') },
      { value: 'OTHER', label: t('systemChangeLogs.modules.OTHER', 'أخرى') }
    ])

    const statusOptions = computed(() => [
      { value: 'PENDING', label: t('systemChangeLogs.statuses.PENDING', 'في انتظار الموافقة') },
      { value: 'APPROVED', label: t('systemChangeLogs.statuses.APPROVED', 'مقبولة') },
      { value: 'REJECTED', label: t('systemChangeLogs.statuses.REJECTED', 'مرفوضة') }
    ])

    const moduleLabel = (module) => {
      const opt = moduleOptions.value.find(o => o.value === module)
      return opt ? opt.label : module
    }

    const statusVariant = (status) => {
      if (status === 'PENDING') return 'amber'
      if (status === 'APPROVED') return 'emerald'
      return 'rose'
    }

    const statusLabel = (status) => {
      const opt = statusOptions.value.find(o => o.value === status)
      return opt ? opt.label : status
    }

    const indexFor = (log) => {
      return changeLogs.value.indexOf(log) + 1
    }

    const formatDate = (value) => {
      if (!value) return '-'
      return new Date(value).toLocaleDateString('ar-EG', { year: 'numeric', month: '2-digit', day: '2-digit' })
    }

    const formatJson = (value) => {
      if (!value) return '-'
      if (typeof value === 'string') return value
      return JSON.stringify(value, null, 2)
    }

    const loadChangeLogs = async () => {
      loading.value = true
      loadError.value = false
      try {
        const params = { limit: pageSize, offset: pageOffset.value }
        const module = moduleOptions.value.find(o => o.label === filters.value.moduleSearch || o.value === filters.value.moduleSearch)
        const status = statusOptions.value.find(o => o.label === filters.value.statusSearch || o.value === filters.value.statusSearch)
        if (module) params.module = module.value
        if (status) params.status = status.value
        if (filters.value.dateFrom) params.dateFrom = filters.value.dateFrom
        if (filters.value.dateTo) params.dateTo = filters.value.dateTo

        const res = await getSystemChangeLogs(params)
        changeLogs.value = res.data.items || []
        totalLogs.value = res.data.total || 0
        pendingLogs.value = res.data.statistics?.PENDING || 0
        approvedLogs.value = res.data.statistics?.APPROVED || 0
        rejectedLogs.value = res.data.statistics?.REJECTED || 0
      } catch (error) {
        changeLogs.value = []
        totalLogs.value = 0
        pendingLogs.value = 0
        approvedLogs.value = 0
        rejectedLogs.value = 0
        loadError.value = true
        console.error('Failed to load change logs', error)
      } finally {
        loading.value = false
      }
    }

    const resetFilters = () => {
      filters.value.moduleSearch = ''
      filters.value.statusSearch = ''
      filters.value.dateFrom = ''
      filters.value.dateTo = ''
      loadChangeLogs()
    }

    const approveLog = async (id) => {
      try {
        await approveChangeLog(id)
        await loadChangeLogs()
      } catch (error) {
        console.error('Failed to approve change log', error)
      }
    }

    const openRejectDialog = (id) => {
      const log = changeLogs.value.find(l => l.id === id)
      selectedLog.value = log
      selectedLogId.value = id
      rejectNotes.value = ''
      showRejectDialog.value = true
    }

    const rejectLog = async () => {
      try {
        await rejectChangeLog(selectedLogId.value, rejectNotes.value || null)
        showRejectDialog.value = false
        selectedLog.value = null
        selectedLogId.value = null
        await loadChangeLogs()
      } catch (error) {
        console.error('Failed to reject change log', error)
      }
    }

    const closeRejectDialog = () => {
      showRejectDialog.value = false
      selectedLog.value = null
      selectedLogId.value = null
      rejectNotes.value = ''
    }

    const viewDetails = (log) => {
      selectedLog.value = log
      showDetailsDialog.value = true
    }

    const closeDetailsDialog = () => {
      showDetailsDialog.value = false
      selectedLog.value = null
    }

    watch(filters, () => {
      pageOffset.value = 0
      loadChangeLogs()
    }, { deep: true })

    // Initial load
    loadChangeLogs()

    return {
      isRTL,
      changeLogs,
      loadError,
      pageOffset,
      pageSize,
      totalLogs,
      pendingLogs,
      approvedLogs,
      rejectedLogs,
      loading,
      filters,
      moduleOptions,
      statusOptions,
      fieldClass,
      moduleLabel,
      statusVariant,
      statusLabel,
      indexFor,
      formatDate,
      formatJson,
      loadChangeLogs,
      resetFilters,
      approveLog,
      openRejectDialog,
      rejectLog,
      closeRejectDialog,
      viewDetails,
      closeDetailsDialog,
      showDetailsDialog,
      showRejectDialog,
      selectedLog,
      selectedLogId,
      rejectingId,
      rejectNotes
    }
  }
}
</script>

<!-- eslint-disable no-useless-escape -->
<template>
  <div
    class="report-page min-h-full p-0 sm:p-0.5 md:p-1 lg:p-0 overflow-visible"
    :dir="isRTL ? 'rtl' : 'ltr'"
    :class="{ 'direction-rtl': isRTL }"
  >
    <header class="app-page-header relative mb-6 overflow-hidden rounded-2xl theme-page-header-bar p-3 sm:p-5 shadow-lg shadow-slate-200/50">
      <!-- <div
        class="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style="background-image: radial-gradient(circle at 1px 1px, rgba(var(--theme-primary-rgb), 0.09) 1px, transparent 0); background-size: 24px 24px;"
      />
      <div
        class="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full theme-icon-bg opacity-25 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-20 -start-10 h-56 w-56 rounded-full theme-icon-bg opacity-25 blur-3xl"
        aria-hidden="true"
      /> -->
      <div class="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0 flex-1 space-y-2">
          <div class="inline-flex items-center gap-2 rounded-full border theme-border/80 bg-white/90 px-3 py-1 text-xs font-medium theme-accent-strong backdrop-blur-sm">
            <ChartBarSquareIcon class="h-3.5 w-3.5 shrink-0" />
            <span>{{ $t('admin.runReport') }}</span>
          </div>
          <h1 class="text-2xl font-bold tracking-tight theme-text-primary sm:text-3xl">
            {{ reportTitle }}
          </h1>
          <p
            v-if="report?.description"
            class="max-w-2xl text-sm leading-relaxed theme-text-secondary"
          >
            {{ report.description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <ShadcnButton variant="outline" size="native"
            type="button"
            @click="execute"
            :disabled="executing"
            class="inline-flex items-center justify-center gap-2 rounded-xl theme-button px-5 py-2.5 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 theme-input-focus/60 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowPathIcon v-if="executing" class="h-4 w-4 animate-spin" />
            <MagnifyingGlassIcon v-else class="h-4 w-4" />
            {{ $t('labels.search') }}
          </ShadcnButton>
          <ShadcnButton variant="outline" size="native"
            type="button"
            @click="clear"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm font-medium theme-text-secondary backdrop-blur-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 theme-input-focus"
          >
            <ArrowUturnLeftIcon class="h-4 w-4" />
            {{ $t('labels.clear') }}
          </ShadcnButton>
        </div>
      </div>
    </header>

    <Transition name="report-fade">
      <div
        v-if="exportError"
        class="mb-5 flex items-start gap-3 rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm"
        role="alert"
      >
        <ExclamationCircleIcon class="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
        <span>{{ exportError }}</span>
      </div>
    </Transition>

    <section
      v-if="reportFilterFields.length"
      class="relative z-30 mb-6 overflow-visible rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/40 backdrop-blur-sm sm:p-6"
    >
      <div class="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl theme-dashboard-bg-soft theme-text">
          <FunnelIcon class="h-5 w-5" />
        </div>
        <div>
          <h2 class="text-sm font-semibold theme-text-primary">
            {{ $t('admin.parameters') || $t('labels.filters') }}
          </h2>
          <p class="text-xs theme-text-muted">
            {{ locale === 'ar' ? 'حدّد المعايير ثم اضغط بحث' : 'Set criteria, then run search' }}
          </p>
        </div>
      </div>
      <div class="grid grid-cols-1 gap-5 overflow-visible md:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="p in reportFilterFields"
          :key="p.name"
          class="relative overflow-visible"
          :class="activeDropdown === p.name ? 'z-[9999]' : 'z-0'"
        >
          <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide theme-text-muted">
            {{ (locale === 'ar' && p.arName) ? p.arName : (p.label || p.name) }}
          </label>

          <div v-if="!isEquipmentTypeParam(p) && (!p.type || p.type === 'TEXT')">
            <input
              v-model="values[p.name]"
              :class="inputClass"
              :placeholder="$t('placeholders.search')"
            />
          </div>

          <div v-else-if="p.type === 'NUMBER'">
            <input
              type="number"
              v-model.number="values[p.name]"
              :class="inputClass"
            />
          </div>

          <div v-else-if="p.type === 'DATE'">
            <DateField
              v-model="values[p.name]"
              :class="inputClass"
            />
          </div>

          <div
            v-else-if="isEquipmentTypeParam(p)"
            class="flex flex-col gap-2 sm:flex-row"
          >
            <ShadcnButton variant="outline" size="native"
              type="button"
              @click="values[p.name] = ''"
              :class="[
                'flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition sm:flex-none',
                values[p.name] === '' ? 'theme-button shadow-sm' : 'border border-slate-200 bg-white theme-text-secondary hover:bg-slate-50'
              ]"
            >
              {{ $t('equipmentLog.all') }}
            </ShadcnButton>
            <ShadcnButton variant="outline" size="native"
              type="button"
              @click="values[p.name] = 'false'"
              :class="[
                'flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition sm:flex-none',
                values[p.name] === 'false' ? 'bg-slate-600 theme-text-light shadow-sm shadow-slate-200' : 'border border-slate-200 bg-white theme-text-secondary hover:bg-slate-50'
              ]"
            >
              {{ $t('equipmentLog.companyOwned') }}
            </ShadcnButton>
            <ShadcnButton variant="outline" size="native"
              type="button"
              @click="values[p.name] = 'true'"
              :class="[
                'flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition sm:flex-none',
                values[p.name] === 'true' ? 'bg-slate-600 theme-text-light shadow-sm shadow-slate-200' : 'border border-slate-200 bg-white theme-text-secondary hover:bg-slate-50'
              ]"
            >
              {{ $t('equipmentLog.externalRented') }}
            </ShadcnButton>
          </div>

          <div
            v-else-if="p.type === 'BOOLEAN'"
            class="flex h-[42px] items-center"
          >
            <label class="group inline-flex cursor-pointer items-center gap-3">
              <span class="relative">
                <input type="checkbox" v-model="values[p.name]" class="peer sr-only" />
                <span class="block h-6 w-11 rounded-full bg-slate-200 transition peer-checked:[background-color:var(--theme-primary)] peer-focus-visible:theme-input-focus" />
                <span class="absolute start-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
              </span>
              <span class="text-sm theme-text-secondary group-hover:theme-text-primary">
                {{ values[p.name] ? ($t('labels.active') || 'Yes') : ($t('labels.inactive') || 'No') }}
              </span>
            </label>
          </div>

          <div
            v-else-if="p.type === 'DROPDOWN' || p.type === 'MULTISELECT'"
            class="relative z-[9999] overflow-visible"
            @focusin="activeDropdown = p.name"
            @mousedown="activeDropdown = p.name"
          >
            <div
              v-if="paramDependencies[p.name] && !paramDependencies[p.name].every(dep => values[dep])"
              :class="[inputClass, 'flex items-center gap-2 bg-slate-100/80 theme-text-muted']"
            >
              <InformationCircleIcon class="h-4 w-4 shrink-0 theme-text" />

              <span class="text-xs leading-snug">
                {{ locale === 'ar' ? 'يرجى اختيار ' : 'Please select ' }}
                {{
                  [...new Set(paramDependencies[p.name] || [])]
                    .map(dep => {
                      const depParam = reportFilterFields.find(pr => pr.name === dep)

                      return locale === 'ar' && depParam?.arName
                        ? depParam.arName
                        : depParam?.label || dep
                    })
                    .join(', ')
                }}
                {{ locale === 'ar' ? ' أولاً' : ' first' }}
              </span>
            </div>

            <!--
              Keep the search input mounted while options load. Swapping it for a
              loading placeholder destroys the focused <input>, so the user loses
              focus after every keystroke. The spinner is rendered as an overlay
              instead, and the dropdown stays open with its current results.
            -->
            <div v-else class="relative">
              <SearchDropdown
                :modelValue="selectedLabels[p.name] || ''"
                :items="paramOptions[p.name] || []"
                :allItems="paramOptions[p.name] || []"
                :placeholder="$t('placeholders.search')"
                itemKey="id"
                itemLabel="label"
                :inputClass="inputClass"
                @update:modelValue="q => onOptionSearch(p.name, q)"
                @select="item => onSelectOptionGeneric(p, item)"
              />
              <span
                v-if="paramLoading[p.name]"
                class="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 theme-text-muted"
                :aria-label="$t('reports.loadingOptions') || $t('labels.loading')"
              >
                <ArrowPathIcon class="h-4 w-4 animate-spin" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="relative z-10 rounded-2xl border border-slate-200/80 theme-card shadow-lg shadow-slate-200/40">
      <div class="flex flex-col gap-3 rounded-t-2xl border-b border-slate-100 dark:border-white/10 theme-surface p-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4" style="background-color: var(--theme-surface-bg)">
        <div class="flex flex-wrap items-center gap-2">
          <TableCellsIcon class="h-5 w-5 theme-text" />
          <span class="text-sm font-semibold theme-text-primary">{{ locale === 'ar' ? 'النتائج' : 'Results' }}</span>
          <span v-if="hasResults && !executing" class="inline-flex items-center rounded-full theme-icon-bg px-2.5 py-0.5 text-xs font-medium theme-accent-muted">
            {{ dataRowCount }} {{ locale === 'ar' ? 'صف' : 'rows' }}
          </span>
          <span v-if="columns.length && !executing" class="inline-flex items-center rounded-full bg-slate-200/80 dark:bg-white/10 px-2.5 py-0.5 text-xs font-medium theme-text-secondary">
            {{ columns.length }} {{ locale === 'ar' ? 'عمود' : 'cols' }}
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <ShadcnButton variant="outline" size="native" type="button" @click="downloadCsv" :disabled="!report || !hasExportableRows || !!exportingFormat" class="report-export-btn report-export-btn--csv" :title="$t('reports.downloadCsv') || 'CSV'">
            <DocumentTextIcon class="h-4 w-4" />
            <span class="hidden sm:inline">{{ exportingFormat === 'csv' ? ($t('labels.loading') || '...') : 'CSV' }}</span>
          </ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="button" @click="downloadXlsx" :disabled="!report || !hasExportableRows || !!exportingFormat" class="report-export-btn report-export-btn--xlsx" :title="$t('reports.downloadExcel') || 'Excel'">
            <TableCellsIcon class="h-4 w-4" />
            <span class="hidden sm:inline">{{ exportingFormat === 'xlsx' ? ($t('labels.loading') || '...') : 'Excel' }}</span>
          </ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="button" @click="downloadPdf" :disabled="!report || !hasExportableRows || !!exportingFormat" class="report-export-btn report-export-btn--pdf" :title="$t('reports.downloadPdf') || 'PDF'">
            <DocumentArrowDownIcon class="h-4 w-4" />
            <span class="hidden sm:inline">{{ exportingFormat === 'pdf' ? ($t('labels.loading') || '...') : 'PDF' }}</span>
          </ShadcnButton>
        </div>
      </div>
      <div class="p-4 sm:p-6">
      <!-- <div
        v-if="reportSelectFields.length"
        class="mb-4 rounded theme-info-panel p-3"
      >
        <div class="text-sm font-medium theme-accent-strong">
          {{ $t('reports.selectFields') || 'Output fields' }}
        </div>

        <div class="mt-2 flex flex-wrap gap-1">
          <span
            v-for="field in reportSelectFields"
            :key="`select-field-${field.name}`"
            class="rounded-full theme-badge px-2 py-1 text-xs font-medium"
          >
            {{ field.label || field.name }}
          </span>
        </div>
      </div> -->

      <!-- <div
        v-if="effectiveTotalsColumns.length"
        class="mb-4 rounded border border-amber-200 bg-amber-50 p-3"
      >
        <div class="text-sm font-medium text-amber-900">
          {{ $t('reports.totalsLabel') || 'Totals' }}
        </div>

        <div class="mt-2 flex flex-wrap gap-1">
          <span
            v-for="column in effectiveTotalsColumns"
            :key="`total-column-${column}`"
            class="rounded-full bg-amber-200 px-2 py-1 text-xs font-medium text-amber-900"
          >
            {{ getHeaderLabel(column) }}
          </span>
        </div>
      </div> -->

      <div v-if="executing" class="flex flex-col items-center justify-center gap-4 py-16">
        <div class="relative h-12 w-12">
          <div class="absolute inset-0 rounded-full border-4 theme-border" />
          <div class="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[var(--theme-primary)]" />
        </div>
        <p class="text-sm font-medium theme-text-muted">{{ $t('labels.loading') }}</p>
      </div>

      <div v-else class="report-grid theme-card rounded-xl border border-slate-200/80">
        <div v-if="hasHorizontalOverflow" class="report-scroll-tools">
          <span>{{ locale === 'ar' ? 'مرّر أفقيًا لعرض باقي الأعمدة' : 'Scroll horizontally to see all columns' }}</span>
          <div ref="topScroller" class="report-top-scroll" @scroll="syncReportScroll($event, 'top')">
            <div :style="{ width: reportScrollWidth + 'px', height: '1px' }"></div>
          </div>
        </div>
        <div ref="tableScroller" class="report-table-scroll" tabindex="0" @scroll="syncReportScroll($event, 'table')">
        <table ref="reportTable" class="report-table">
          <thead>
            <tr>
              <th
                v-for="col in displayColumns"
                :key="col"
                class="report-heading theme-text-muted"
                :style="{ minWidth: reportColumnWidth(col) + 'px' }"
              >
                <SortableDateHeader
                  v-if="col === dateColumn"
                  class="report-date-sort"
                  :active="!!dateSortOrder"
                  :dir="dateSortOrder || 'asc'"
                  :title="$t('labels.sortByDate')"
                  @toggle="toggleDateSort"
                >
                  {{ getHeaderLabel(col) }}
                </SortableDateHeader>
                <template v-else>{{ getHeaderLabel(col) }}</template>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="!(tableData && tableData.length)">
              <td :colspan="displayColumns.length || 1" class="px-6 py-16 text-center">
                  <div class="mx-auto flex max-w-sm flex-col items-center gap-3">
                    <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/10 theme-caption">
                      <TableCellsIcon class="h-7 w-7" />
                  </div>
                  <p class="text-sm font-medium theme-text-secondary">
                    {{ $t('reports.noResults') || 'No results' }}
                  </p>
                  <p class="text-xs theme-caption">
                    {{ locale === 'ar' ? 'اضبط الفلاتر واضغط بحث لعرض البيانات' : 'Adjust filters and run search to view data' }}
                  </p>
                </div>
              </td>
            </tr>
            <template v-for="group in groupedDisplayRows" :key="group.key">
            <tr v-if="group.heading" class="report-group-heading">
              <td :colspan="displayColumns.length || 1">{{ group.heading }}</td>
            </tr>
            <tr
              v-for="(row, idx) in group.rows"
              :key="idx"
              :class="[
                'transition-colors',
                isTotalsRow(row)
                  ? 'report-totals-row theme-table-thead-gradient font-semibold'
                  : 'theme-table-row-hover'
              ]"
            >
              <td
                v-for="col in displayColumns"
                :key="col"
                class="report-cell text-sm"
                :style="{ minWidth: reportColumnWidth(col) + 'px' }"
                :class="isTotalsRow(row) ? 'border-t-2 theme-border theme-text-primary' : 'theme-text-secondary'"
              >
                <div class="report-cell-value" :title="getValue(row, col)">
                  <bdi dir="auto">{{ getValue(row, col) }}</bdi>
                </div>
              </td>
            </tr>
            </template>
          </tbody>
        </table>
        </div>
      </div>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, computed, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { getReportDef, executeReport, getReportParamOptions } from '@/api'
import SearchDropdown from '@/components/shared/SearchDropdown.vue'
import DateField from '@/components/shared/DateField.vue'
import SortableDateHeader from '@/components/shared/SortableDateHeader.vue'
import { useDateSort } from '@/composables/useDateSort'
import {
  isDynamicReportTotalsRow,
  normalizeReportTotals,
  normalizeReportFilterFields,
  normalizeReportSelectFields,
  splitFooterRow
} from '@/utils/reportDefinitions'
import { downloadBlobData, getFilenameFromResponse, getMimeTypeFromHeaders } from '@/utils/downloadFile'
import {
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ChartBarSquareIcon,
  DocumentArrowDownIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
  FunnelIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  TableCellsIcon
} from '@acme/icon-packs/legacy'

const INPUT_CLASS =
  'w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm theme-text-primary placeholder:theme-caption focus:outline-none theme-input-focus/30 focus:theme-border-accent focus:bg-white transition-all duration-200'

export default {
  components: {
    SearchDropdown,
    DateField,
    SortableDateHeader,
    ArrowPathIcon,
    ArrowUturnLeftIcon,
    ChartBarSquareIcon,
    DocumentArrowDownIcon,
    DocumentTextIcon,
    ExclamationCircleIcon,
    FunnelIcon,
    InformationCircleIcon,
    MagnifyingGlassIcon,
    TableCellsIcon
  },

  props: {
    reportId: {
      type: [String, Number],
      required: true
    }
  },

  setup(props) {
    const { locale, t } = useI18n()

    const report = ref(null)
    const values = ref({})
    const result = ref(null)
    const executing = ref(false)
    const exportingFormat = ref('')
    const exportError = ref('')

    const paramOptions = ref({})
    const paramLoading = ref({})
    const selectedLabels = ref({})
    const activeDropdown = ref(null)

    const isRTL = computed(() => locale.value === 'ar')
    const inputClass = INPUT_CLASS

    const reportTitle = computed(() => {
      if (!report.value) return t('admin.runReport')
      return locale.value === 'ar'
        ? (report.value.arTitle || report.value.title || t('admin.runReport'))
        : (report.value.title || report.value.arTitle || t('admin.runReport'))
    })

    const isEquipmentLogReport = computed(() => {
      const title = [report.value?.title, report.value?.arTitle, report.value?.name, report.value?.slug]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (title.includes('equipment') && title.includes('log')) || title.includes('سجل المعدات')
    })

    const isEquipmentTypeParam = (param) => {
      const descriptor = [param?.name, param?.label, param?.arName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return param?.name === 'isRental' || descriptor.includes('نوع المعدة') || descriptor.includes('equipment type')
    }

    const reportSelectFields = computed(() => normalizeReportSelectFields(report.value || {}))
    const reportFilterFields = computed(() => {
      const fields = normalizeReportFilterFields(report.value || {})
      if (isEquipmentLogReport.value && !fields.some((field) => field.name === 'isRental')) {
        return [...fields, {
          name: 'isRental',
          label: 'Equipment Type',
          arName: 'نوع المعدة',
          type: 'EQUIPMENT_TYPE',
          paramType: 'EQUIPMENT_TYPE'
        }]
      }

      return fields
    })

    const getParamByName = (paramName) => {
      return reportFilterFields.value.find((p) => p.name === paramName)
    }

    function clearParamValue(paramName) {
      const param = getParamByName(paramName)

      if (param?.type === 'MULTISELECT') {
        values.value[paramName] = []
      } else if (param?.type === 'BOOLEAN') {
        values.value[paramName] = false
      } else {
        values.value[paramName] = null
      }

      selectedLabels.value[paramName] = ''
    }

    const paramDependencies = computed(() => {
      const deps = {}

      ;(reportFilterFields.value || []).forEach((p) => {
        if (p.dataSourceSql && typeof p.dataSourceSql === 'string') {
          const matches = p.dataSourceSql.match(/:(\w+)/g) || []
          const paramRefs = matches
            .map((m) => m.substring(1))
            .filter((refName) => refName !== p.name)

          if (paramRefs.length) {
            deps[p.name] = paramRefs
          }
        }
      })

      return deps
    })

    const reportTotals = computed(() => normalizeReportTotals(report.value || {}))

    const resultTotals = computed(() => {
      if (Array.isArray(result.value?.totals)) return result.value.totals
      if (Array.isArray(result.value?.importantColumns)) return result.value.importantColumns
      return []
    })

    const effectiveTotalsColumns = computed(() => {
      return resultTotals.value.length ? resultTotals.value : reportTotals.value
    })

    const normalizedResultRows = computed(() => {
      const rawRows = (() => {
        if (Array.isArray(result.value)) return result.value
        if (result.value && Array.isArray(result.value.rows)) return result.value.rows
        if (result.value && Array.isArray(result.value.data)) return result.value.data
        return []
      })()

      const { dataRows, footerRow } = splitFooterRow(rawRows, isDynamicReportTotalsRow)
      const standaloneFooter = isDynamicReportTotalsRow(result.value?.totalsRow) ? result.value.totalsRow : null
      const effectiveFooter = footerRow || standaloneFooter

      return effectiveFooter ? [...dataRows, effectiveFooter] : dataRows
    })

    const columns = computed(() => {
      const table = normalizedResultRows.value

      if (!table || !table.length) return []

      const first = table.find((row) => !isTotalsRow(row)) || table[0]

      if (!first || typeof first !== 'object') return []

      const rowColumns = Object.keys(first).filter((key) => !String(key).startsWith('__'))
      const configuredColumns = reportSelectFields.value
        .map((field) => field?.name)
        .filter((name) => name && rowColumns.includes(name))

      if (!configuredColumns.length) {
        return rowColumns
      }

      const remainingColumns = rowColumns.filter((col) => !configuredColumns.includes(col))

      return [...configuredColumns, ...remainingColumns]
    })

    const tableData = computed(() => {
      return normalizedResultRows.value
    })

    const hasExportableRows = computed(() => {
      return normalizedResultRows.value.some((row) => !isTotalsRow(row))
    })

    const hasResults = computed(() => normalizedResultRows.value.length > 0)

    const dataRowCount = computed(() => {
      return normalizedResultRows.value.filter((row) => !isTotalsRow(row)).length
    })

    const isTotalsRow = (row) => isDynamicReportTotalsRow(row)

    const dateColumn = computed(() => {
      const cols = columns.value
      if (!cols.length) return null

      const dateField = reportSelectFields.value.find(
        (field) => String(field?.type || '').toUpperCase() === 'DATE' && cols.includes(field.name)
      )
      if (dateField) return dateField.name

      return cols.find((col) => /date/i.test(String(col))) || null
    })

    const { dateSortOrder, sortedRows: sortedDataRows, toggleDateSort } = useDateSort(
      () => tableData.value.filter((row) => !isTotalsRow(row)),
      (row) => (dateColumn.value ? row[dateColumn.value] : null)
    )

    const sortedTableData = computed(() => {
      if (!dateColumn.value || !dateSortOrder.value) return tableData.value

      const footerRows = tableData.value.filter((row) => isTotalsRow(row))
      return [...sortedDataRows.value, ...footerRows]
    })

    const supplyGroupColumns = computed(() => {
      if (String(report.value?.module ?? '').toUpperCase() !== 'SUPPLIES') return []
      const names = ['contractor', 'location', 'area', 'item']
      const found = names.map((name) => columns.value.find((col) =>
        String(col).replace(/(?:Id|Name)$/i, '').toLowerCase() === name))
      return found[0] && found[3] ? found.filter(Boolean) : []
    })

    const displayColumns = computed(() => columns.value.filter((col) => !supplyGroupColumns.value.includes(col)))
    const groupedDisplayRows = computed(() => {
      const groupColumns = supplyGroupColumns.value
      if (!groupColumns.length) return [{ key: 'all', heading: '', rows: sortedTableData.value }]
      const groups = new Map()
      const totals = []
      for (const row of sortedTableData.value) {
        if (isTotalsRow(row)) {
          totals.push(row)
          continue
        }
        const values = groupColumns.map((col) => getValue(row, col) || '—')
        const key = JSON.stringify(values)
        if (!groups.has(key)) {
          const labels = locale.value === 'ar'
            ? ['المورد', 'المشروع', 'المنطقة', 'الصنف']
            : ['Supplier', 'Project', 'Area', 'Item']
          const heading = groupColumns.map((col, index) => {
            const name = String(col).replace(/(?:Id|Name)$/i, '').toLowerCase()
            const labelIndex = ['contractor', 'location', 'area', 'item'].indexOf(name)
            return labels[labelIndex] + ': ' + values[index]
          }).join('  |  ')
          groups.set(key, { key, heading, rows: [] })
        }
        groups.get(key).rows.push(row)
      }
      return [...groups.values(), ...(totals.length ? [{ key: 'totals', heading: '', rows: totals }] : [])]
    })

    const reportColumnWidth = (col) => {
      const name = String(col).toLowerCase()
      if (/notes|description|contractor|supplier/.test(name)) return 190
      if (/location|area|item|vehicle|crusher$/.test(name)) return 140
      if (/date|ticket|permit|receipt/.test(name)) return 105
      return 88
    }
    const topScroller = ref(null)
    const tableScroller = ref(null)
    const reportTable = ref(null)
    const reportScrollWidth = ref(0)
    const hasHorizontalOverflow = ref(false)
    let reportResizeObserver
    const measureReport = () => {
      if (!tableScroller.value || !reportTable.value) return
      reportScrollWidth.value = reportTable.value.scrollWidth
      hasHorizontalOverflow.value = reportScrollWidth.value > tableScroller.value.clientWidth + 1
    }
    watch([tableScroller, reportTable], () => {
      reportResizeObserver?.disconnect()
      if (!tableScroller.value || !reportTable.value) return
      reportResizeObserver = new ResizeObserver(measureReport)
      reportResizeObserver.observe(tableScroller.value)
      reportResizeObserver.observe(reportTable.value)
      measureReport()
    }, { flush: 'post' })
    onBeforeUnmount(() => reportResizeObserver?.disconnect())
    const syncReportScroll = (event, source) => {
      const target = source === 'top' ? tableScroller.value : topScroller.value
      if (target && Math.abs(target.scrollLeft - event.target.scrollLeft) > 1) {
        target.scrollLeft = event.target.scrollLeft
      }
    }

    const totalsRowLabel = computed(() => t('reports.totalsLabel') || 'Totals')

    const findTotalsRowLabel = (row) => {
      if (!row || typeof row !== 'object') return totalsRowLabel.value

      const labelPattern = /totals?/i
      const labelEntry = Object.entries(row).find(([key, value]) => {
        if (String(key).startsWith('__')) return false
        return typeof value === 'string' && labelPattern.test(value)
      })

      return labelEntry?.[1] || totalsRowLabel.value
    }

    const getValue = (row, col) => {
      if (!row) return ''

      if (isTotalsRow(row)) {
        const label = findTotalsRowLabel(row)

        if (col === columns.value[0]) {
          return label
        }
      }

      const raw = row[col]

      if (raw === null || raw === undefined) return ''
      if (typeof raw === 'object') return JSON.stringify(raw)

      if (typeof raw === 'string') {
        const columnName = String(col).split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '')
        const value = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
        const translateKnownValue = (key) => {
          const translated = t(key)
          return translated && translated !== key ? translated : null
        }

        if (['paymentmethod', 'paymenttype', 'method'].includes(columnName)) {
          const paymentMethodKeys = {
            cash: 'payments.methods.cash',
            bank: 'payments.methods.bank',
            banktransfer: 'expenses.paymentMethodBankTransfer',
            cheque: 'expenses.paymentMethodCheque',
            check: 'expenses.paymentMethodCheque',
            custodycash: 'expenses.paymentMethodCustodyCash'
          }
          const translationKey = paymentMethodKeys[value]
          const translated = translationKey && translateKnownValue(translationKey)
          if (translated) return translated
        }

        if (['module', 'accounttype', 'paymentmodule', 'unit'].includes(columnName)) {
          const moduleKeys = {
            supply: 'payments.modules.supply',
            supplies: 'payments.modules.supply',
            export: 'payments.modules.supply',
            exports: 'payments.modules.supply',
            transport: 'payments.modules.transport',
            transports: 'payments.modules.transport',
            rental: 'payments.modules.rentals',
            rentals: 'payments.modules.rentals',
            equipment: 'payments.modules.rentals',
            equipmentlog: 'payments.modules.rentals',
            equipmentlogs: 'payments.modules.rentals',
            extract: 'payments.modules.extract',
            extracts: 'payments.modules.extract'
          }
          const translationKey = moduleKeys[value]
          const translated = translationKey && translateKnownValue(translationKey)
          if (translated) return translated
        }
      }

      return String(raw)
    }

    const humanize = (key) => {
      if (!key) return ''

      const last = String(key).split('.').pop()
      const withSpaces = last
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[_.-]+/g, ' ')

      return withSpaces
        .split(' ')
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(' ')
    }

    const getHeaderLabel = (col) => {
      if (!col) return ''

      const keyFull = `reports.columns.${String(col).replace(/\./g, '_')}`
      const translatedFull = t(keyFull)

      if (translatedFull && translatedFull !== keyFull) {
        return translatedFull
      }

      const lowerCol = String(col).toLowerCase()

      if (lowerCol.includes('driver')) {
        const translatedDriverName = t(`reports.columns.${String(col).replace(/\./g, '_')}`)

        if (
          translatedDriverName &&
          translatedDriverName !== `reports.columns.${String(col).replace(/\./g, '_')}`
        ) {
          return translatedDriverName
        }

        const translatedDriver = t('reports.columns.driver')

        if (translatedDriver && translatedDriver !== 'reports.columns.driver') {
          return translatedDriver
        }

        return humanize('driver')
      }

      if (lowerCol.includes('contractor')) {
        const translatedContractorName = t(`reports.columns.${String(col).replace(/\./g, '_')}`)

        if (
          translatedContractorName &&
          translatedContractorName !== `reports.columns.${String(col).replace(/\./g, '_')}`
        ) {
          return translatedContractorName
        }

        const translatedContractor = t('reports.columns.contractor')

        if (translatedContractor && translatedContractor !== 'reports.columns.contractor') {
          return translatedContractor
        }

        return humanize('contractor')
      }

      const last = String(col).split('.').pop()
      const keyLast = `reports.columns.${last}`
      const translatedLast = t(keyLast)

      if (translatedLast && translatedLast !== keyLast) {
        return translatedLast
      }

      return humanize(col)
    }

    const pad2 = (value) => String(value).padStart(2, '0')

    const formatExportTimestamp = (date = new Date()) => {
      const y = date.getFullYear()
      const m = pad2(date.getMonth() + 1)
      const d = pad2(date.getDate())
      const h = pad2(date.getHours())
      const min = pad2(date.getMinutes())
      const s = pad2(date.getSeconds())
      return `${y}-${m}-${d}_${h}-${min}-${s}`
    }

    const sanitizeFilenamePart = (value) => {
      const text = String(value || '').trim()
      if (!text) return 'report'
      return text
        .replace(/[\\/:*?"<>|]+/g, '-')
        .replace(/\s+/g, ' ')
        .replace(/\s/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '')
    }

    const getReportExportBaseName = () => {
      const displayName = locale.value === 'ar'
        ? (report.value?.arTitle || report.value?.title || 'report')
        : (report.value?.title || report.value?.arTitle || 'report')
      return `${sanitizeFilenamePart(displayName)}-${formatExportTimestamp()}`
    }

    const load = async () => {
      try {
        const res = await getReportDef(props.reportId)
        const payload = res?.data?.data ?? res?.data ?? null

        report.value = payload

        if (report.value) {
          if (report.value.params && typeof report.value.params === 'string') {
            try {
              report.value.params = JSON.parse(report.value.params)
            } catch (e) {
              report.value.params = []
            }
          }

          if (!Array.isArray(report.value.params)) {
            report.value.params = []
          }

          report.value.filterFields = normalizeReportFilterFields(report.value)
          report.value.selectFields = normalizeReportSelectFields(report.value)
          report.value.totals = normalizeReportTotals(report.value)

          ;(reportFilterFields.value || []).forEach((p) => {
            if (p.type === 'MULTISELECT') {
              values.value[p.name] = p.default || []
            } else if (isEquipmentTypeParam(p)) {
              values.value[p.name] = ''
            } else {
              values.value[p.name] = p.default ?? null
            }

            if (p.type === 'DROPDOWN' || p.type === 'MULTISELECT') {
              loadOptions(p.name)
            }
          })
        }
      } catch (err) {
        console.error('Failed to load report', err)
      }
    }

    function buildExecutePayload() {
      const params = {}

      ;(reportFilterFields.value || []).forEach((p) => {
        const val = values.value[p.name]

        if (isEquipmentTypeParam(p)) {
          const paramName = 'isRental'
          if (val !== '' && val !== null && val !== undefined) {
            params[paramName] = val === 'true'
          }
        } else if (p.type === 'DROPDOWN') {
          params[p.name] = val && typeof val === 'object' ? (val.id ?? val.value ?? val) : null
        } else if (p.type === 'MULTISELECT') {
          params[p.name] = Array.isArray(val)
            ? val.map((it) => it && (it.id ?? it.value ?? it))
            : []
        } else if (p.type === 'NUMBER') {
          params[p.name] = val !== null && val !== undefined && val !== '' ? Number(val) : null
        } else if (p.type === 'BOOLEAN') {
          params[p.name] = Boolean(val)
        } else {
          params[p.name] = val === '' || val === null || val === undefined ? null : val
        }
      })

      return { params }
    }

    function getSelectedDropdownLabel(paramName) {
      const current = values.value[paramName]

      if (!current || typeof current !== 'object') return ''

      const rawLabel = current.label ?? current.name ?? current.text ?? current.value ?? current.id ?? ''
      return String(rawLabel)
    }

    async function downloadReport(format) {
      exportError.value = ''
      exportingFormat.value = format

      if (!hasExportableRows.value) {
        exportError.value = t('reports.noResults') || 'No results'
        exportingFormat.value = ''
        return
      }

      try {
        const res = await executeReport(props.reportId, buildExecutePayload(), {
          shape: 'display',
          format,
          lang: locale.value === 'ar' ? 'ar' : 'en',
          responseType: 'blob'
        })

        const fallbackName = `${getReportExportBaseName()}.${format}`
        const filename = getFilenameFromResponse(res.headers, fallbackName) || fallbackName
        const mimeType = getMimeTypeFromHeaders(res.headers, 'application/octet-stream')

        downloadBlobData(res.data, filename, mimeType)
      } catch (err) {
        console.error(`Dynamic report ${format} export failed`, err)
        exportError.value = err?.response?.data?.message || t('reports.downloadError') || 'Export failed'
      } finally {
        exportingFormat.value = ''
      }
    }

    // One debounce timer + one "latest request" token per filter, so typing
    // cannot fire a request for every character or let a slow, stale response
    // overwrite the results of the newest query.
    const optionSearchTimers = new Map()
    const optionRequestSeq = new Map()

    function nextOptionRequest(paramName) {
      const seq = (optionRequestSeq.get(paramName) || 0) + 1
      optionRequestSeq.set(paramName, seq)
      return seq
    }

    async function loadOptions(paramName, q = '', requestSeq = null) {
      const seq = requestSeq ?? nextOptionRequest(paramName)

      paramLoading.value[paramName] = true

      try {
        const queryObj = {}

        if (q) {
          queryObj.q = q
        }

        const deps = paramDependencies.value[paramName] || []

        deps.forEach((depName) => {
          const depValue = values.value[depName]

          if (depValue) {
            const depId = depValue.id ?? depValue.value ?? depValue
            queryObj[depName] = depId
          }
        })

        const res = await getReportParamOptions(props.reportId, paramName, queryObj)

        if (optionRequestSeq.get(paramName) !== seq) return

        const items = Array.isArray(res.data || res)
          ? (res.data || res).map((it, idx) => ({
              id: it.id ?? it.value ?? it.key ?? idx,
              label: it.label ?? it.name ?? String(it)
            }))
          : []

        paramOptions.value[paramName] = items
      } catch (err) {
        if (optionRequestSeq.get(paramName) !== seq) return
        console.error('Failed to load options for', paramName, err)
        paramOptions.value[paramName] = []
      } finally {
        if (optionRequestSeq.get(paramName) === seq) {
          paramLoading.value[paramName] = false
        }
      }
    }

    function onOptionSearch(paramName, q) {
      activeDropdown.value = paramName
      selectedLabels.value[paramName] = q

      if (getParamByName(paramName)?.type === 'DROPDOWN') {
        const currentLabel = getSelectedDropdownLabel(paramName)
        if (String(q ?? '') !== currentLabel) {
          values.value[paramName] = null
        }
      }

      // Invalidate any in-flight request immediately, then wait for the user to
      // pause before asking the API for the filtered options.
      const seq = nextOptionRequest(paramName)

      clearTimeout(optionSearchTimers.get(paramName))
      optionSearchTimers.set(paramName, setTimeout(() => {
        optionSearchTimers.delete(paramName)
        loadOptions(paramName, q, seq)
      }, 350))
    }

    onBeforeUnmount(() => {
      optionSearchTimers.forEach((timer) => clearTimeout(timer))
      optionSearchTimers.clear()
    })

    function onSelectOptionGeneric(p, item) {
      if (!p) return

      activeDropdown.value = p.name

      if (p.type === 'MULTISELECT') {
        if (!Array.isArray(values.value[p.name])) {
          values.value[p.name] = []
        }

        const exists = values.value[p.name].some((x) => x.id === item.id)

        if (!exists) {
          values.value[p.name].push(item)
        }
      } else {
        values.value[p.name] = item
      }

      Object.keys(paramDependencies.value).forEach((depParamName) => {
        const deps = paramDependencies.value[depParamName]

        if (deps && Array.isArray(deps) && deps.includes(p.name)) {
          clearParamValue(depParamName)
          loadOptions(depParamName)
        }
      })
    }

    function clear() {
      result.value = null
      exportError.value = ''
      values.value = {}
      selectedLabels.value = {}
      activeDropdown.value = null

      ;(reportFilterFields.value || []).forEach((p) => {
        clearParamValue(p.name)

        if (p.type === 'MULTISELECT') {
          values.value[p.name] = []
        } else if (p.type === 'BOOLEAN') {
          values.value[p.name] = false
        } else {
          values.value[p.name] = p.default ?? null
        }
      })
    }

    async function execute() {
      try {
        executing.value = true
        exportError.value = ''
        activeDropdown.value = null

        const res = await executeReport(props.reportId, buildExecutePayload(), {
          shape: 'display'
        })

        result.value = res.data
      } catch (err) {
        console.error('Execute failed', err)
        result.value = err?.response?.data || { error: String(err) }
      } finally {
        executing.value = false
      }
    }

    const downloadCsv = () => downloadReport('csv')
    const downloadXlsx = () => downloadReport('xlsx')
    const downloadPdf = () => downloadReport('pdf')

    watch(() => props.reportId, load, { immediate: true })

    return {
      report,
      reportTitle,
      isEquipmentTypeParam,
      reportSelectFields,
      reportFilterFields,
      values,
      execute,
      result,
      executing,
      exportingFormat,
      exportError,
      paramOptions,
      paramLoading,
      paramDependencies,
      selectedLabels,
      activeDropdown,
      onOptionSearch,
      onSelectOptionGeneric,
      clear,
      columns,
      dateColumn,
      dateSortOrder,
      toggleDateSort,
      sortedTableData,
      displayColumns,
      groupedDisplayRows,
      reportColumnWidth,
      topScroller,
      tableScroller,
      reportTable,
      reportScrollWidth,
      hasHorizontalOverflow,
      syncReportScroll,
      effectiveTotalsColumns,
      isTotalsRow,
      isRTL,
      locale,
      inputClass,
      tableData,
      hasExportableRows,
      hasResults,
      dataRowCount,
      getValue,
      getHeaderLabel,
      downloadCsv,
      downloadXlsx,
      downloadPdf
    }
  }
}
</script>

<style scoped>
.report-page {
  /* background: linear-gradient(160deg, #f8fafc 0%, rgba(var(--theme-primary-rgb), 0.06) 52%, #f8fafc 100%); */
  /* min-height: 100%; */
}

.report-fade-enter-active,
.report-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.report-fade-enter-from,
.report-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.report-export-btn {
  @apply inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-40;
}

.report-export-btn--csv {
  @apply border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 focus:ring-slate-300;
}

.report-export-btn--xlsx {
  @apply border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200;
}

.report-export-btn--pdf {
  @apply border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200;
}

.report-grid {
  min-width: 0;
  overflow: hidden;
}

.report-scroll-tools {
  padding: 0.65rem 1rem 0.25rem;
  border-bottom: 1px solid rgb(148 163 184 / 0.25);
  color: var(--theme-text-secondary, #64748b);
  font-size: 0.75rem;
}

.report-top-scroll {
  overflow-x: auto;
  overflow-y: hidden;
  margin-top: 0.3rem;
}

.report-table-scroll {
  max-width: 100%;
  max-height: 68vh;
  overflow: auto;
  overscroll-behavior: contain;
}

.report-table {
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  text-align: start;
}

.report-table thead {
  position: sticky;
  top: 0;
  z-index: 2;
  background: #e8edf5;
}

.report-heading,
.report-cell {
  box-sizing: border-box;
  padding: 0.45rem 0.45rem;
  vertical-align: middle;
  border-inline-end: 1px solid rgb(148 163 184 / 0.22);
  border-bottom: 1px solid rgb(148 163 184 / 0.22);
  text-align: start;
}

.report-heading {
  white-space: nowrap;
  font-size: 0.69rem;
  font-weight: 700;
}

.report-cell-value {
  max-width: 195px;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
  font-size: 0.76rem;
  line-height: 1.4;
}

.report-date-sort {
  margin: 0;
  min-width: 74px;
  min-height: 32px;
  height: 32px;
  padding: 0 0.45rem;
  gap: 0.3rem;
  border: 1px solid rgb(148 163 184 / 0.4);
  border-radius: 0.4rem;
  background: var(--theme-surface-bg, #f8fafc);
  font-size: 0.75rem;
}

.report-date-sort :deep(span) {
  width: 11px !important;
  height: 18px !important;
  margin-inline-start: 0;
}

.report-date-sort :deep(svg) {
  width: 10px;
  height: 7px;
}

.report-top-scroll::-webkit-scrollbar,
.report-table-scroll::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.report-table tbody tr:nth-child(even) {
  background: rgb(148 163 184 / 0.07);
}

.report-table tbody tr:hover {
  background: rgb(59 130 246 / 0.08);
}

.report-group-heading td {
  padding: 0.8rem 1rem;
  background: rgb(59 130 246 / 0.12);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.6;
}

:global(.dark) .report-table thead {
  background: #263449;
}

.report-totals-row td:first-child {
  @apply font-bold;
}
</style>

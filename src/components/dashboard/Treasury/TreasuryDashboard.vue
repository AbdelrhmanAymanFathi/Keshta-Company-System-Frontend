<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'" class="flex flex-col gap-6 lg:flex-row">
    <aside class="h-fit w-full rounded-2xl border border-gray-100 dark:border-white/20 theme-card p-4 shadow-lg shadow-slate-200/50 backdrop-blur-sm theme-surface lg:sticky lg:top-4 lg:w-80">
      <div class="flex items-center justify-between gap-3 border-b border-gray-100 dark:border-white/20 pb-3">
        <div class="min-w-0">
          <h2 class="text-lg font-semibold theme-heading theme-text-primary">{{ t('dashboard.treasury') }}</h2>
          <p class="text-xs theme-text-secondary">{{ visibleTreasuries.length }} {{ t('treasury.items') }}</p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <ActionButton
            :icon="ArrowPathIcon"
            :label="t('treasury.refresh')"
            tone="default"
            size="sm"
            :loading="reloading"
            @click="reloadTreasuries"
          />
          <Button class="gap-2 rounded-lg px-3 py-2 text-sm font-medium shadow-sm" @click="openCreateModal">+ {{ t('treasury.add') }}</Button>
        </div>
      </div>

      <div v-if="visibleTreasuries.length > 0" class="mt-3 flex items-center justify-between rounded-xl border border-emerald-100 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-900/20 px-3 py-2.5">
        <span class="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{{ t('treasury.balance') }}</span>
        <span class="text-sm font-bold tabular-nums" :class="totalVisibleBalance < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'">{{ formatCurrency(totalVisibleBalance) }}</span>
      </div>

        <div class="mt-3 space-y-2.5 border-b border-gray-100 dark:border-white/20 pb-3">
        <div class="relative">
          <MagnifyingGlassIcon class="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-gray-400" aria-hidden="true" />
          <Input
            v-model="treasurySearch"
            type="text"
            class="theme-input-focus w-full rounded-xl border border-gray-200 dark:border-white/20 py-2 pe-3 ps-9 text-sm"
            :placeholder="t('treasury.searchTreasuriesPlaceholder')"
          />
        </div>
        <div class="flex gap-1 rounded-xl border border-gray-200 dark:border-white/20 bg-gray-50 dark:bg-white/10 p-1">
          <Button
            v-for="opt in viewOptions"
            :key="opt.value"
            type="button"
            :variant="treasuryView === opt.value ? 'secondary' : 'ghost'"
            class="flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition"
            @click="treasuryView = opt.value"
          >{{ opt.label }}</Button>
        </div>
      </div>

      <div v-if="!visibleTreasuries.length" class="mt-4 rounded-xl border border-dashed border-gray-200 dark:border-white/20 px-3 py-6 text-center text-xs text-gray-400 dark:text-slate-400">
        {{ t('labels.noData') }}
      </div>

      <div v-else class="mt-3 space-y-2">
        <div
          v-for="(treasury, index) in visibleTreasuries"
          :key="treasury.id"
          :draggable="isAdmin && treasuryView === 'active'"
          @dragstart="onDragStart(index, $event)"
          @dragover.prevent
          @drop.prevent="onDrop(index, $event)"
          @dragend="onDragEnd"
        >
          <div
            role="button"
            tabindex="0"
            :class="['group flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-indigo-300', selectedId === treasury.id ? 'border-transparent bg-indigo-50/80 dark:bg-indigo-900/30 ring-1 ring-indigo-200/70' : 'border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/5 hover:theme-hover-soft']"
            @click="selectTreasury(treasury.id)"
            @keydown.enter.prevent="selectTreasury(treasury.id)"
            @keydown.space.prevent="selectTreasury(treasury.id)"
          >
            <span v-if="isAdmin && treasuryView === 'active'" class="cursor-grab text-gray-400" aria-hidden="true">⋮⋮</span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm font-medium theme-text-primary">{{ treasury.name }}</p>
                <span
                  class="shrink-0 text-[15px] font-bold tabular-nums"
                  :class="Number(treasury.balance) < 0 ? 'text-red-600' : 'text-emerald-700'"
                >{{ formatCurrency(treasury.balance) }}</span>
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] theme-text-secondary">
                <span v-if="treasury.type === 'CUSTODY'" class="rounded-full bg-purple-100 dark:bg-purple-900/30 px-2 py-0.5 font-semibold text-purple-700 dark:text-purple-400">{{ t('treasury.typeCustody') }}</span>
                <span v-else class="rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 font-semibold text-blue-700 dark:text-blue-400">{{ t('treasury.typeMain') }}</span>
                <span v-if="treasury.deletedAt" class="rounded-full bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-400">{{ t('treasury.archived') }}</span>
                <span v-else class="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">{{ t('treasury.active') }}</span>
              </div>
            </div>
            <div v-if="!treasury.deletedAt" class="shrink-0 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
              <ActionButton
                :icon="PencilSquareIcon"
                :label="t('treasury.edit')"
                tone="edit"
                size="sm"
                @click="openEditModal(treasury)"
              />
            </div>
          </div>
        </div>
      </div>
    </aside>

      <div class="min-w-0 flex-1 space-y-6">
        <div class="rounded-2xl border border-gray-100 dark:border-white/20 bg-white/80 dark:bg-white/5 p-4 shadow-lg shadow-slate-200/50 backdrop-blur-sm theme-surface">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="min-w-0">
            <h1 class="text-xl font-semibold theme-heading theme-text-primary sm:text-2xl">
              {{ selectedTreasury?.name || t('dashboard.treasury') }}
            </h1>
            <p class="mt-1 text-sm theme-text-secondary">
              {{ isCustodySelected ? t('treasury.custodyDepositHint') : t('treasury.mainDepositHint') }}
            </p>
          </div>
          <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <span
              v-if="selectedTreasury"
              class="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold sm:px-4"
              :class="selectedTreasury.type === 'CUSTODY' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'"
            >
              {{ selectedTreasury.type === 'CUSTODY' ? t('treasury.typeCustody') : t('treasury.typeMain') }}
            </span>
            <span
              v-if="selectedTreasury"
              class="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold sm:px-4"
              :class="selectedTreasury.deletedAt ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'"
            >
              {{ selectedTreasury.deletedAt ? t('treasury.archived') : t('treasury.active') }}
            </span>
            <Button
              v-if="canDeposit"
              class="w-full rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm transition sm:w-auto"
              :disabled="!selectedTreasury"
              @click="openDepositModal"
            >
              {{ isCustodySelected ? t('treasury.addMoneyCustody') : t('treasury.addMoney') }}
            </Button>
            <Button
              v-if="isAdmin && selectedTreasury && !selectedTreasury.deletedAt"
              variant="secondary"
              class="w-full rounded-lg px-4 py-2 text-sm font-medium sm:w-auto"
              @click="openTransferModal"
            >
              💸 {{ t('treasury.transferFunds') }}
            </Button>
            <ShadcnButton variant="outline" size="native"
              v-if="selectedTreasury && !selectedTreasury.deletedAt"
              class="w-full rounded-lg border border-gray-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2 text-sm font-medium theme-text-secondary dark:text-slate-300 transition hover:theme-hover-soft sm:w-auto"
              :disabled="!selectedTreasury"
              @click="openEditModal(selectedTreasury)"
            >
              {{ t('treasury.edit') }}
            </ShadcnButton>
            <ShadcnButton variant="outline" size="native"
              v-if="selectedTreasury && !selectedTreasury.deletedAt"
              class="w-full rounded-lg border border-amber-200 dark:border-amber-500/30 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-400 transition hover:bg-amber-50 dark:hover:bg-white/10 sm:w-auto"
              :disabled="!selectedTreasury"
              @click="archiveSelectedTreasury"
            >
              {{ t('treasury.archive') }}
            </ShadcnButton>
            <ShadcnButton variant="outline" size="native"
              v-if="selectedTreasury && selectedTreasury.deletedAt"
              class="w-full rounded-lg border border-emerald-200 dark:border-emerald-500/30 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-400 transition hover:bg-emerald-50 dark:hover:bg-white/10 sm:w-auto"
              :disabled="!selectedTreasury"
              @click="restoreSelectedTreasury"
            >
              {{ t('treasury.unarchive') }}
            </ShadcnButton>
            <ShadcnButton variant="outline" size="native"
              v-if="selectedTreasury && selectedTreasury.type === 'CUSTODY'"
              class="w-full rounded-lg border border-red-200 dark:border-red-500/30 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-white/10 disabled:opacity-60 sm:w-auto"
              :disabled="purging"
              @click="purgeSelectedTreasury"
            >
              🗑 {{ purging ? t('treasury.purging') : t('treasury.purge') }}
            </ShadcnButton>
          </div>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div class="rounded-2xl border border-gray-100 dark:border-white/20 bg-white/80 dark:bg-white/5 p-3 shadow-sm theme-surface sm:p-4">
          <p class="text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.balance') }}</p>
          <p
            class="mt-2 text-2xl font-semibold sm:text-3xl"
            :class="Number(store.summary.balance) < 0 ? 'text-red-600 dark:text-red-400' : 'text-indigo-700 dark:text-indigo-400'"
          >
            {{ formatCurrency(store.summary.balance) }}
          </p>
        </div>
        <div class="rounded-2xl border border-gray-100 dark:border-white/20 bg-white/80 dark:bg-white/5 p-3 shadow-sm theme-surface sm:p-4">
          <p class="text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.last30dIn') }}</p>
          <p class="mt-2 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 sm:text-3xl">{{ formatCurrency(store.summary.last30dIn) }}</p>
        </div>
        <div class="rounded-2xl border border-gray-100 dark:border-white/20 bg-white/80 dark:bg-white/5 p-3 shadow-sm theme-surface sm:p-4">
          <p class="text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.last30dOut') }}</p>
          <p class="mt-2 text-2xl font-semibold text-red-700 dark:text-red-400 sm:text-3xl">{{ formatCurrency(store.summary.last30dOut) }}</p>
        </div>
      </div>

      <div class="rounded-2xl border border-gray-100 bg-white/80 shadow-lg shadow-slate-200/50 theme-surface">
        <div class="border-b border-gray-100 dark:border-white/20 px-3 py-3 sm:px-4">
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1">
              <p class="text-sm font-semibold theme-text-primary">{{ t('treasury.ledgerTitle') }}</p>
              <p class="text-xs theme-text-secondary">{{ t('treasury.filtersHint') }}</p>
            </div>

            <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div class="sm:col-span-2 xl:col-span-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.dateFrom') }}</label>
                <DateField v-model="filters.startDate" @update:modelValue="applyFilters" class="w-full rounded-xl border border-gray-200 dark:border-white/20 px-3 py-2 text-sm focus:outline-none theme-input-focus" />
              </div>
              <div class="sm:col-span-2 xl:col-span-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.dateTo') }}</label>
                <DateField v-model="filters.endDate" @update:modelValue="applyFilters" class="w-full rounded-xl border border-gray-200 dark:border-white/20 px-3 py-2 text-sm focus:outline-none theme-input-focus" />
              </div>
              <div class="sm:col-span-2 xl:col-span-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.type') }}</label>
                <select v-model="filters.type" @change="applyFilters" class="w-full rounded-xl border border-gray-200 dark:border-white/20 px-3 py-2 text-sm focus:outline-none theme-input-focus">
                  <option value="">{{ t('labels.all') }}</option>
                  <option value="DEPOSIT">{{ t('treasury.types.deposit') }}</option>
                  <option value="PAYMENT">{{ t('treasury.types.payment') }}</option>
                  <option value="WITHDRAW">{{ t('treasury.types.withdraw') }}</option>
                  <option value="ADJUSTMENT">{{ t('treasury.types.adjustment') }}</option>
                </select>
              </div>
              <div class="sm:col-span-2 xl:col-span-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.amount') }}</label>
                <input v-model="filters.amount" @input="debouncedApply" type="number" step="0.01" class="w-full rounded-xl border border-gray-200 dark:border-white/20 px-3 py-2 text-sm focus:outline-none theme-input-focus" />
              </div>
            </div>

            <div class="flex flex-col gap-3 md:flex-row md:items-end">
              <div class="flex-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide theme-text-secondary">{{ t('treasury.search') }}</label>
                <input
                  v-model="filters.search"
                  type="text"
                  @input="debouncedApply"
                  @keyup.enter="applyFilters"
                  class="w-full rounded-xl border border-gray-200 dark:border-white/20 px-3 py-2 text-sm focus:outline-none theme-input-focus"
                  :placeholder="t('treasury.searchPlaceholder')"
                />
              </div>
              <div class="flex flex-col gap-2 sm:flex-row md:shrink-0">
                <ShadcnButton variant="outline" size="native" class="w-full rounded-xl bg-indigo-600 dark:bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 sm:w-auto" @click="applyFilters">
                  {{ t('labels.search') }}
                </ShadcnButton>
                <ShadcnButton variant="outline" size="native" class="w-full rounded-xl border border-gray-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2 text-sm font-medium theme-text-secondary dark:text-slate-300 transition hover:theme-hover-soft sm:w-auto" @click="resetFilters">
                  {{ t('labels.reset') }}
                </ShadcnButton>
              </div>
            </div>
          </div>
        </div>

        <div v-if="loading" class="px-6 py-12 text-center text-sm theme-text-secondary">{{ t('labels.loading') }}</div>
        <div v-else-if="error" class="px-6 py-12 text-center text-sm text-red-600 dark:text-red-400">{{ error }}</div>
        <div v-else-if="!visibleTransactions.length" class="px-6 py-12 text-center text-sm theme-text-secondary">{{ t('treasury.noTransactions') }}</div>
        <div v-else>
          <table v-app-table class="app-table divide-y divide-gray-100 dark:divide-slate-700">
            <colgroup>
              <col style="width: 11%" />
              <col style="width: 9%" />
              <col style="width: 8%" />
              <col style="width: 12%" />
              <col style="width: 15%" />
              <col style="width: 19%" />
              <col style="width: 11%" />
              <col style="width: 15%" />
              <col style="width: 7%" />
            </colgroup>
            <thead style="background-color: var(--theme-surface-muted-bg); color: var(--theme-text-muted);">
              <tr>
                <th data-col="subtitle" :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary cursor-pointer select-none hover:opacity-80', isRTL ? 'text-right' : 'text-left']" @click="toggleSortOrder">
                  <span class="inline-flex items-center gap-1">
                    {{ t('treasury.dateTime') }}
                    <SortIcon :active="true" :dir="sortOrder" />
                  </span>
                </th>
                <th :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400', isRTL ? 'text-right' : 'text-left']">{{ isRTL ? 'ت. التسوية' : 'Settlement' }}</th>
                <th :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary', isRTL ? 'text-right' : 'text-left']">{{ t('treasury.type') }}</th>
                <th :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary', isRTL ? 'text-right' : 'text-left']">{{ t('treasury.source') }}</th>
                <th data-col="title" :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary', isRTL ? 'text-right' : 'text-left']">{{ t('treasury.description') }}</th>
                <th :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary', isRTL ? 'text-right' : 'text-left']">تفاصيل العملية</th>
                <th :class="['px-4 py-3 text-xs font-medium uppercase tracking-wider theme-text-secondary', isRTL ? 'text-right' : 'text-left']">{{ t('treasury.createdBy') }}</th>
                <th data-col="amount" class="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider theme-text-secondary">{{ t('treasury.amount') }}</th>
                <th class="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider theme-text-secondary">{{ isRTL ? 'إجراءات' : 'Actions' }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-slate-700 theme-card">
              <template v-for="tx in visibleTransactions" :key="tx.id">
              <tr
                :data-focus-id="tx.id"
                class="transition hover:theme-hover-soft cursor-pointer"
                :class="isTransactionPending(tx) ? 'pending-approval-row' : (expandedTxId === tx.id ? 'bg-indigo-50/40 dark:bg-indigo-900/20' : '')"
                @click="toggleExpand(tx)"
              >
                <!-- القائمة مترتبة بتاريخ العملية، فنعرضه هو، ووقت الإدخال تحته -->
                <td class="px-4 py-3 text-sm theme-text-primary whitespace-nowrap">
                  <div>{{ formatDate(tx.date || tx.createdAt) }}</div>
                  <div v-if="tx.createdAt" class="text-[11px] theme-text-secondary">{{ isRTL ? 'أُدخل' : 'Entered' }}: {{ formatDateTime(tx.createdAt) }}</div>
                </td>
                <!-- Settlement date -->
                <td class="px-4 py-3 text-sm whitespace-nowrap">
                  <span v-if="tx.settlementDate"
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    {{ formatDate(tx.settlementDate) }}
                  </span>
                  <span v-else class="text-slate-300 text-xs">—</span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <span class="rounded-full px-2.5 py-1 text-xs font-medium" :class="badgeClass(tx.type)">
                    {{ txTypeLabel(tx.type) }}
                  </span>
                  <span
                    v-if="approvalBadge(tx)"
                    class="ms-2 inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium"
                    :class="approvalBadge(tx).className"
                    :title="approvalBadge(tx).title"
                  >{{ approvalBadge(tx).label }}</span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <span v-if="tx.refType === 'TRANSFER' && tx.type === 'DEPOSIT'" class="font-medium text-emerald-700">
                    {{ extractTransferName(tx) || formatSource(tx) }}
                  </span>
                  <span v-else-if="tx.refType === 'TRANSFER' && tx.type === 'WITHDRAW'" class="font-medium text-amber-600">
                    {{ extractTransferName(tx) || formatSource(tx) }}
                  </span>
                  <span v-else-if="tx.refId" class="font-medium text-blue-600">{{ formatSource(tx) }}</span>
                  <span v-else class="theme-text-primary">{{ formatSource(tx) }}</span>
                </td>
                <td class="px-4 py-3 text-sm theme-text-primary">{{ displayDescription(tx) }}</td>
                <!-- عمود تفاصيل العملية -->
                <td class="px-4 py-3 text-sm" style="min-width:150px">
                  <div class="space-y-0.5">
                    <div class="flex items-center gap-1.5">
                      <span class="text-xs text-gray-400">النوع:</span>
                      <span class="text-xs font-bold text-gray-700">{{ refTypeLabel(tx.refType) }}</span>
                    </div>
                    <div v-if="tx.refId" class="flex items-center gap-1.5">
                      <span class="text-xs text-gray-400">المرجع:</span>
                      <span class="text-xs font-bold text-indigo-600">#{{ tx.refId }}</span>
                    </div>
                    <div v-if="tx.refId" class="flex items-center gap-1.5">
                      <span class="text-xs text-gray-400">اسم المرجع:</span>
                      <span class="text-xs text-gray-700">{{ extractTransferName(tx) }}</span>
                    </div>
                    <div class="text-xs text-indigo-400 mt-0.5">{{ expandedTxId === tx.id ? '▲ إخفاء' : '▼ المزيد' }}</div>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm theme-text-secondary">{{ tx.createdBy?.name || tx.createdByName || '-' }}</td>
                <td class="px-4 py-3 text-right text-sm font-semibold" :class="Number(tx.amount) >= 0 ? 'text-emerald-600' : 'text-red-600'">
                  {{ formatCurrency(tx.amount) }}
                </td>
                <td class="px-4 py-3 text-center" @click.stop>
                  <div v-if="rowEditKind(tx)" class="flex items-center justify-center gap-1.5">
                    <ShadcnButton variant="outline" size="native" type="button" class="theme-text" :disabled="isTransactionPending(tx)" :title="isTransactionPending(tx) ? transactionPendingExplanation() : t('labels.edit')" @click="editRow(tx)">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </ShadcnButton>
                    <ShadcnButton variant="outline" size="native" type="button" class="text-red-600" :disabled="isTransactionPending(tx)" :title="isTransactionPending(tx) ? transactionPendingExplanation() : t('labels.delete')" @click="deleteRow(tx)">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </ShadcnButton>
                  </div>
                  <span v-else-if="isTransactionPending(tx)" class="text-xs theme-text-secondary" :title="transactionPendingExplanation()">
                    {{ transactionPendingExplanation() }}
                  </span>
                  <span v-else class="text-xs text-slate-300" :title="isRTL ? 'بتتعدل من صفحة المدفوعات' : 'Managed from the payments page'">—</span>
                </td>
              </tr>

              <!-- Expanded details row -->
              <tr v-if="expandedTxId === tx.id" class="bg-slate-50/60">
                <td :colspan="9" class="px-6 py-4 border-b border-indigo-100">
                  <div v-if="expandedLoading" class="flex items-center gap-2 text-sm text-gray-500">
                    <div class="h-4 w-4 animate-spin rounded-full border-b-2 border-indigo-500"></div>
                    جاري التحميل...
                  </div>
                  <div v-else class="grid grid-cols-2 gap-x-8 gap-y-3 text-sm md:grid-cols-4" :dir="isRTL ? 'rtl' : 'ltr'">
                    <!-- بيانات المعاملة دايماً -->
                    <div>
                      <p class="text-xs text-gray-400 mb-0.5">نوع العملية</p>
                      <p class="font-semibold text-gray-800">{{ refTypeLabel(tx.refType) }}</p>
                    </div>
                    <div v-if="tx.refId">
                      <p class="text-xs text-gray-400 mb-0.5">رقم المرجع</p>
                      <p class="font-bold text-indigo-600">#{{ tx.refId }}</p>
                      <p v-if="tx.source" class="text-xs text-gray-600 mt-0.5">{{ extractTransferName(tx) }}</p>
                    </div>
                    <div v-if="tx.source">
                      <p class="text-xs text-gray-400 mb-0.5">المصدر</p>
                      <p class="font-medium text-gray-800">{{ tx.source }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400 mb-0.5">المبلغ</p>
                      <p class="font-bold" :class="Number(tx.amount) >= 0 ? 'text-emerald-600' : 'text-red-600'">{{ formatCurrency(tx.amount) }}</p>
                    </div>
                    <div v-if="tx.createdBy?.name || tx.createdByName">
                      <p class="text-xs text-gray-400 mb-0.5">أضافه</p>
                      <p class="font-medium text-gray-800">{{ tx.createdBy?.name || tx.createdByName }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400 mb-0.5">التاريخ</p>
                      <p class="font-medium text-gray-800">{{ formatDateTime(tx.date || tx.createdAt) }}</p>
                    </div>
                    <div v-if="tx.settlementDate">
                      <p class="text-xs text-gray-400 mb-0.5">تاريخ التسوية</p>
                      <p class="font-medium text-gray-800">{{ formatDateShort(tx.settlementDate) }}</p>
                    </div>

                    <!-- تفاصيل المصروف المرتبط -->
                    <template v-if="expandedLinked">
                      <div class="col-span-2 md:col-span-4 border-t border-indigo-100 pt-2 mt-1">
                        <p class="text-xs font-bold text-indigo-500 mb-2">تفاصيل المصروف</p>
                      </div>
                      <div v-if="expandedLinked.category">
                        <p class="text-xs text-gray-400 mb-0.5">البند الرئيسي</p>
                        <p class="font-semibold text-gray-800">{{ expandedLinked.category }}</p>
                      </div>
                      <div v-if="expandedLinked.classification">
                        <p class="text-xs text-gray-400 mb-0.5">البند الفرعي</p>
                        <p class="font-semibold text-gray-800">{{ expandedLinked.classification }}</p>
                      </div>
                      <div v-if="expandedLinked.description">
                        <p class="text-xs text-gray-400 mb-0.5">البيان</p>
                        <p class="font-medium text-gray-800">{{ expandedLinked.description }}</p>
                      </div>
                      <div v-if="expandedLinked.amount">
                        <p class="text-xs text-gray-400 mb-0.5">مبلغ المصروف</p>
                        <p class="font-bold text-red-600">{{ formatCurrency(expandedLinked.amount) }}</p>
                      </div>
                      <div v-if="expandedLinked.location?.name">
                        <p class="text-xs text-gray-400 mb-0.5">الموقع</p>
                        <p class="font-medium text-gray-800">{{ expandedLinked.location.name }}</p>
                      </div>
                      <div v-if="expandedLinked.paymentMethod">
                        <p class="text-xs text-gray-400 mb-0.5">طريقة الدفع</p>
                        <p class="font-medium text-gray-800">{{ paymentMethodLabel(expandedLinked.paymentMethod) }}</p>
                      </div>
                      <div v-if="expandedLinked.notes" class="col-span-2 md:col-span-4">
                        <p class="text-xs text-gray-400 mb-0.5">ملاحظات</p>
                        <p class="font-medium text-gray-700">{{ expandedLinked.notes }}</p>
                      </div>
                    </template>
                  </div>
                </td>
              </tr>
              </template>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="border-t border-gray-100 p-4">
          <Pagination
            :currentPage="store.transactions.page"
            :pageSize="store.transactions.pageSize"
            :total="store.transactions.total"
            :totalPages="totalPages"
            :pageSizeOptions="[10, 20, 50]"
            @update:page="onUpdatePage"
            @update:pageSize="onUpdatePageSize"
          />
        </div>
      </div>
    </div>
  </div>

  <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="closeModal">
    <div class="w-full max-w-md rounded-2xl border border-gray-100 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-sm">
      <div class="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 class="text-lg font-semibold theme-text-primary">{{ modalMode === 'create' ? t('treasury.create') : t('treasury.edit') }}</h3>
        <ShadcnButton variant="outline" size="native" class="theme-caption transition hover:theme-text-secondary" @click="closeModal">×</ShadcnButton>
      </div>
      <form class="mt-4 space-y-4" @submit.prevent="saveTreasury">
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.name') }}</label>
          <input v-model="form.name" type="text" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.treasuryType') }}</label>
          <select v-model="form.type" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus">
            <option value="MAIN">{{ t('treasury.typeMainOption') }}</option>
            <option value="CUSTODY">{{ t('treasury.typeCustodyOption') }}</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <ShadcnButton variant="outline" size="native" type="button" class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium theme-text-secondary transition hover:theme-hover-soft" @click="closeModal">{{ t('labels.cancel') }}</ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="submit" class="rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition theme-button">{{ t('labels.save') }}</ShadcnButton>
        </div>
      </form>
    </div>
  </div>

  <div v-if="showDeposit" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="closeDepositModal">
    <div v-modal-focus="{ onEscape: closeDepositModal }" class="w-full max-w-md rounded-2xl border border-gray-100 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-sm">
      <div class="border-b border-gray-100 pb-3">
        <h3 class="text-lg font-semibold theme-text-primary">{{ isCustodySelected ? t('treasury.addMoneyCustody') : t('treasury.addMoney') }}</h3>
        <p class="mt-1 text-xs theme-text-secondary">{{ isCustodySelected ? t('treasury.custodyDepositHint') : t('treasury.mainDepositHint') }}</p>
      </div>
      <form class="mt-4 space-y-4" @submit.prevent="saveDeposit">
        <div v-if="isCustodySelected">
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.fromTreasury') }}</label>
          <select v-model="depositForm.fromTreasuryId" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus">
            <option :value="null" disabled>{{ t('treasury.selectFromTreasury') }}</option>
            <option v-for="tItem in mainTreasuries" :key="tItem.id" :value="tItem.id">
              {{ displayTreasuryName(tItem) }} ({{ tItem.type === 'CUSTODY' ? t('treasury.typeCustody') : t('treasury.typeMain') }} — {{ formatCurrency(tItem.balance) }})
            </option>
          </select>
        </div>

        <!-- Case 3: Source account for MAIN treasury deposit -->
        <div v-if="!isCustodySelected">
          <label class="mb-1 block text-sm font-medium theme-text-secondary">
            {{ t('treasury.sourceAccount') || 'مصدر الإيداع (اختياري)' }}
          </label>
          <select v-model="depositForm.sourceTreasuryId" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus">
            <option :value="null">{{ t('treasury.externalSource') || '— مصدر خارجي (لا خصم) —' }}</option>
            <option
              v-for="tItem in store.treasuries.filter(x => !x.deletedAt && x.id !== store.selectedTreasuryId)"
              :key="tItem.id"
              :value="tItem.id"
            >
              {{ tItem.name }} ({{ tItem.type === 'CUSTODY' ? t('treasury.typeCustody') : t('treasury.typeMain') }} — {{ formatCurrency(tItem.balance) }})
            </option>
          </select>
          <p class="mt-1 text-xs text-slate-500">
            {{ t('treasury.sourceAccountHint') || 'إذا اخترت حساباً، سيُخصم منه المبلغ تلقائياً ويُضاف للخزينة الحالية في نفس العملية.' }}
          </p>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.amount') }}</label>
          <input v-model.number="depositForm.amount" type="number" min="0.01" step="0.01" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.description') }}</label>
          <input v-model="depositForm.description" type="text" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.date') }}</label>
          <DateField v-model="depositForm.date" :default-to-today="true" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.settlementDate') }}</label>
          <DateField v-model="depositForm.settlementDate" />
          <p class="mt-1 text-xs text-slate-500">{{ t('treasury.settlementDateHint') }}</p>
        </div>

        <!-- Transaction Preview -->
        <div
          v-if="depositForm.amount > 0 && (depositForm.sourceTreasuryId || (isCustodySelected && depositForm.fromTreasuryId))"
          class="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm space-y-1.5"
        >
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{{ t('treasury.preview') || 'معاينة العملية' }}</p>
          <div class="flex justify-between items-center">
            <span class="text-slate-600">
              {{ store.treasuries.find(x => x.id === (depositForm.sourceTreasuryId || depositForm.fromTreasuryId))?.name || '...' }}
            </span>
            <span class="font-bold text-red-600">− {{ formatCurrency(depositForm.amount) }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-slate-600">{{ selectedTreasury?.name }}</span>
            <span class="font-bold text-emerald-600">+ {{ formatCurrency(depositForm.amount) }}</span>
          </div>
        </div>

        <div v-if="depositError" class="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600">
          {{ depositError }}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <ShadcnButton variant="outline" size="native" type="button" class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium theme-text-secondary transition hover:theme-hover-soft" @click="closeDepositModal">{{ t('labels.cancel') }}</ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="submit" class="rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition theme-button">{{ t('treasury.add') }}</ShadcnButton>
        </div>
      </form>
    </div>
  </div>

  <div v-if="showTransfer" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="closeTransferModal">
    <div v-modal-focus="{ onEscape: closeTransferModal }" class="w-full max-w-md rounded-2xl border border-gray-100 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-sm">
      <div class="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 class="text-lg font-semibold theme-text-primary">{{ t('treasury.transferTitle') }}</h3>
        <ShadcnButton variant="outline" size="native" class="theme-caption transition hover:theme-text-secondary" @click="closeTransferModal">×</ShadcnButton>
      </div>
      <form class="mt-4 space-y-4" @submit.prevent="executeTransfer">
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.transferFrom') }}</label>
          <select v-model="transferForm.fromTreasuryId" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus">
            <option v-for="tItem in store.treasuries.filter(x => !x.deletedAt)" :key="tItem.id" :value="tItem.id">
              {{ tItem.name }} ({{ tItem.type === 'CUSTODY' ? t('treasury.typeCustody') : t('treasury.typeMainShort') }} - {{ formatCurrency(tItem.balance) }})
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.transferTo') }}</label>
          <select v-model="transferForm.toTreasuryId" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus">
            <option v-for="tItem in store.treasuries.filter(x => !x.deletedAt && x.id !== transferForm.fromTreasuryId)" :key="tItem.id" :value="tItem.id">
              {{ tItem.name }} ({{ tItem.type === 'CUSTODY' ? t('treasury.typeCustody') : t('treasury.typeMainShort') }})
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.transferAmount') }}</label>
          <input v-model.number="transferForm.amount" type="number" step="0.01" min="0.01" required class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.transferDescription') }}</label>
          <input v-model="transferForm.description" type="text" :placeholder="t('treasury.transferDescriptionPlaceholder')" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.date') }}</label>
          <DateField v-model="transferForm.date" />
        </div>
        <div v-if="transferError" class="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600">
          {{ transferError }}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <ShadcnButton variant="outline" size="native" type="button" class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium theme-text-secondary transition hover:theme-hover-soft" @click="closeTransferModal">{{ t('labels.cancel') }}</ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="submit" :disabled="transferSubmitting" class="rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition theme-button">{{ t('treasury.transferSubmit') }}</ShadcnButton>
        </div>
      </form>
    </div>
  </div>

  <!-- Edit a direct deposit / transfer from the ledger -->
  <div v-if="movementForm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="closeMovementModal">
    <div v-modal-focus="{ onEscape: closeMovementModal }" class="w-full max-w-md rounded-2xl border border-gray-100 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-sm" :dir="isRTL ? 'rtl' : 'ltr'">
      <div class="flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <h3 class="text-lg font-semibold theme-text-primary">{{ isRTL ? 'تعديل' : 'Edit' }} {{ refTypeLabel(movementForm.refType) }}</h3>
          <p v-if="movementForm.refType === 'TRANSFER'" class="mt-1 text-xs theme-text-secondary">{{ isRTL ? 'التعديل بيتطبق على الخزينتين (المحوِّل والمحوَّل له).' : 'Applies to both treasuries of the transfer.' }}</p>
        </div>
        <ShadcnButton variant="outline" size="native" class="theme-caption transition hover:theme-text-secondary" @click="closeMovementModal">×</ShadcnButton>
      </div>
      <form class="mt-4 space-y-4" @submit.prevent="saveMovement">
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.amount') }}</label>
          <input v-model.number="movementForm.amount" type="number" min="0.01" step="0.01" required class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.description') }}</label>
          <input v-model="movementForm.description" type="text" class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm theme-input-focus" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.date') }}</label>
          <DateField v-model="movementForm.date" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium theme-text-secondary">{{ t('treasury.settlementDate') }}</label>
          <DateField v-model="movementForm.settlementDate" />
        </div>
        <div v-if="movementForm.error" class="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600">{{ movementForm.error }}</div>
        <div class="flex justify-end gap-2 pt-2">
          <ShadcnButton variant="outline" size="native" type="button" class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium theme-text-secondary transition hover:theme-hover-soft" @click="closeMovementModal">{{ t('labels.cancel') }}</ShadcnButton>
          <ShadcnButton variant="outline" size="native" type="submit" :disabled="movementForm.saving" class="rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition theme-button disabled:opacity-60">{{ t('labels.save') }}</ShadcnButton>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getFocusId, highlightRow, notifyFocusMissing } from '@/utils/focusRecord'
import { useI18n } from 'vue-i18n'
import { useAuth } from '@/composables/useAuth'
import { useTreasuryStore } from '@/stores/useTreasuryStore'
import DateField from '@/components/shared/DateField.vue'
import Pagination from '@/components/shared/Pagination.vue'
import SortIcon from '@/components/shared/SortIcon.vue'
import ActionButton from '@/components/shared/ActionButton.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowPathIcon, MagnifyingGlassIcon, PencilSquareIcon } from '@acme/icon-packs/legacy'
import { useRealtime } from '@/composables/useRealtime'
import { debounce } from '@/utils/debounce'
import { transferBetweenTreasuries, getExpense, getTreasuryPurgePreview, updateTreasuryMovement, deleteTreasuryMovement, deleteExpense } from '@/api'
import { playNotificationSound } from '@/utils/notificationSound'
import { getTodayISO, formatToISODate } from '@/utils/dateUtils'
import { isPendingApproval, pendingApprovalToast } from '@/utils/approval'

export default {
  name: 'TreasuryDashboard',
  emits: ['navigateReport', 'navigateStatement'],
  components: { DateField, Pagination, SortIcon, ActionButton, Button, Input, MagnifyingGlassIcon },
  setup() {
    const { t, locale } = useI18n()
    const { user } = useAuth()
    const store = useTreasuryStore()
    const router = useRouter()

    useRealtime({
      channel: 'treasury',
      events: ['treasury_balance_changed', 'treasury_transaction_created', 'treasury_transaction_changed', 'treasury_deleted'],
      handler: debounce((eventName, data) => {
        store.fetchTreasuries()
        if (eventName === 'treasury_transaction_changed') store.fetchTransactions()
        if (eventName === 'treasury_transaction_created') {
          store.fetchTransactions()
          // شغّل الصوت عند إيداع جديد في الخزينة المختارة حاليًا
          const isCurrentTreasury = !data?.treasuryId || String(data.treasuryId) === String(store.selectedTreasuryId)
          if (isCurrentTreasury) {
            playNotificationSound()
          }
        }
      }, 300),
    })

    useRealtime({
      channel: 'approvals',
      events: ['approval_completed', 'approval_rejected'],
      handler: debounce((eventName, data) => {
        if (
          (eventName === 'approval_completed' || eventName === 'approval_rejected') &&
          data?.module === 'TREASURY_TRANSACTION'
        ) {
          store.fetchTransactions()
        }
      }, 300),
    })

    const isRTL = computed(() => locale.value?.toString().startsWith('ar'))
    const isAdmin = computed(() => {
      const roles = user.value?.roles || []
      return roles.some(role => role.roleId === 1)
    })

    const loading = computed(() => store.loading)
    const error = computed(() => store.error)
    const selectedTreasury = computed(() => store.activeTreasury)
    const selectedId = computed(() => store.selectedTreasuryId)
    const totalPages = computed(() => store.totalPages)
    const visibleTransactions = computed(() => store.transactions.items || [])
    const showModal = ref(false)
    const showDeposit = ref(false)
    const showTransfer = ref(false)
    const modalMode = ref('create')
    const form = reactive({ id: null, name: '', type: 'MAIN' })
    const depositForm = reactive({ amount: 0, description: '', date: '', settlementDate: '', fromTreasuryId: null, sourceTreasuryId: null })
    const depositError = ref('')
    const transferForm = reactive({ fromTreasuryId: null, toTreasuryId: null, amount: 0, description: '', date: '' })
    const transferError = ref('')
    const transferSubmitting = ref(false)
    const dragIndex = ref(null)
    const treasurySearch = ref('')
    const treasuryView = ref('active')
    const filters = reactive({ startDate: '', endDate: '', type: '', amount: '', search: '' })
    const sortOrder = ref('desc')

    const formatCurrency = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EGP', minimumFractionDigits: 2 }).format(Number(value || 0))
    const formatDate = (value) => {
      if (!value) return '-'
      const d = new Date(value)
      if (isNaN(d.getTime())) return value
      return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d)
    }
    const formatDateTime = (value) => {
      if (!value) return '-'
      const d = new Date(value)
      if (isNaN(d.getTime())) return value
      const day = String(d.getDate()).padStart(2, '0')
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const year = d.getFullYear()
      const hours = String(d.getHours()).padStart(2, '0')
      const minutes = String(d.getMinutes()).padStart(2, '0')
      return `${day}/${month}/${year} ${hours}:${minutes}`
    }
    const txTypeLabel = (type) => {
      switch (String(type || '').toUpperCase()) {
        case 'DEPOSIT': return t('treasury.types.deposit')
        case 'PAYMENT': return t('treasury.types.payment')
        case 'WITHDRAW': return t('treasury.types.withdraw')
        case 'ADJUSTMENT': return t('treasury.types.adjustment')
        default: return String(type || '-')
      }
    }
    const badgeClass = (type) => {
      switch (String(type || '').toUpperCase()) {
        case 'DEPOSIT': return 'bg-emerald-100 text-emerald-700'
        case 'PAYMENT': return 'bg-red-100 text-red-700'
        case 'WITHDRAW': return 'bg-amber-100 text-amber-700'
        default: return 'bg-gray-100 text-gray-700'
      }
    }
    const formatSource = (tx) => {
      // لو عندنا اسم الخزينة المصدر من الـ backend، نعرضه مباشرة
      if (tx.fromTreasuryName && tx.refType === 'TRANSFER') {
        return tx.type === 'DEPOSIT' ? `من: ${tx.fromTreasuryName}` : `إلى: ${tx.fromTreasuryName}`
      }
      const label = tx.source || tx.refType || ''
      const refId = tx.refId
      if (!label) return '-'
      return refId ? `${label} #${refId}` : label
    }
    const refTypeLabel = (refType) => {
      const map = { EXPENSE: 'مصروف', TRANSFER: 'تحويل', TOPUP: 'إيداع مباشر', PAYMENT: 'سداد' }
      return map[refType] || refType || '—'
    }

    // استخرج اسم الطرف الآخر من الـ description (Transfer from X / Transfer to X)
    const extractTransferName = (tx) => {
      // أولوية: استخدم اسم الخزينة المصدر من الـ backend مباشرة
      if (tx.fromTreasuryName && tx.refType === 'TRANSFER') {
        return tx.type === 'DEPOSIT' ? `من: ${tx.fromTreasuryName}` : `إلى: ${tx.fromTreasuryName}`
      }
      const desc = tx.arDescription || tx.description || ''
      // لو عندنا arDescription عربي كامل نرجعه
      if (tx.arDescription && !tx.arDescription.startsWith('Transfer')) return tx.arDescription
      // استخراج الاسم من الإنجليزي
      const fromMatch = desc.match(/^Transfer from\s+(.+)$/i)
      if (fromMatch) return `من: ${fromMatch[1]}`
      const toMatch = desc.match(/^Transfer to\s+(.+)$/i)
      if (toMatch) return `إلى: ${toMatch[1]}`
      // إيداع مباشر
      if (tx.refType === 'TOPUP') return tx.arDescription || 'إيداع مباشر'
      return desc || null
    }

    // ── Expand row لعرض التفاصيل الكاملة ──────────────────────────────────
    const expandedTxId = ref(null)
    const expandedLinked = ref(null)
    const expandedLoading = ref(false)

    const toggleExpand = async (tx) => {
      if (expandedTxId.value === tx.id) {
        expandedTxId.value = null
        expandedLinked.value = null
        return
      }
      expandedTxId.value = tx.id
      expandedLinked.value = null
      if (tx.refType === 'EXPENSE' && tx.refId) {
        expandedLoading.value = true
        try {
          const res = await getExpense(tx.refId)
          expandedLinked.value = res.data || null
        } catch (_) {
          expandedLinked.value = null
        } finally {
          expandedLoading.value = false
        }
      }
    }

    const paymentMethodLabel = (m) => {
      const map = { CASH: 'نقداً', BANK_TRANSFER: 'تحويل بنكي', CHEQUE: 'شيك', CUSTODY_CASH: 'عهدة نقداً' }
      return map[m] || m || '—'
    }

    const formatDateShort = (value) => {
      if (!value) return '—'
      const d = new Date(value)
      if (isNaN(d.getTime())) return String(value)
      return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
    }
    const navigateToSource = (tx) => {
      if (!tx.refId) return
      const routeMap = {
        EXPENSE: '/dashboard/expenses',
        PAYMENT: '/dashboard/payments',
        TRANSFER: '/dashboard/treasury',
      }
      const path = routeMap[String(tx.refType || '').toUpperCase()]
      if (path) router.push(path)
    }
    // ── Edit / delete from the ledger ────────────────────────────────────
    // Direct deposits and transfers belong to the treasury; expenses are edited on their page
    // (through admin approval). Contractor payments are left to the payments page.
    const rowEditKind = (tx) => {
      const refType = String(tx.refType || '').toUpperCase()
      if (refType === 'TOPUP') return 'movement'
      if (refType === 'TRANSFER' && (tx.transferId || tx.refId)) return 'movement'
      if (refType === 'EXPENSE' && tx.refId) return 'expense'
      return null
    }
    const isTransactionPending = (tx) => tx?.approvalStatus?.status === 'PENDING'
    const transactionPendingExplanation = () => t('payments.editDisabledPending')
    const approvalBadge = (tx) => {
      const approval = tx?.approvalStatus
      if (approval?.status !== 'PENDING') return null
      const isDelete = approval.action === 'DELETE'
      return {
        label: t(isDelete ? 'expenses.approval.pendingDelete' : 'expenses.approval.pendingUpdate'),
        className: 'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
        title: transactionPendingExplanation()
      }
    }
    const toDateInput = (value) => {
      if (!value) return ''
      const d = new Date(value)
      return isNaN(d.getTime()) ? '' : formatToISODate(d)
    }
    const movementForm = reactive({ open: false, id: null, refType: '', amount: 0, description: '', originalDescription: '', date: '', settlementDate: '', saving: false, error: '' })
    const toast = (message, type = 'error') => { if (window.$toast) window.$toast(message, type, 5000) }

    const refreshAfterChange = async () => {
      await reloadSelected()
      await loadTreasuries()
    }

    const editRow = (tx) => {
      const kind = rowEditKind(tx)
      if (kind === 'expense') {
        router.push({ name: 'expenses-list', query: { focus: String(tx.refId), edit: '1' } })
        return
      }
      if (kind !== 'movement') return
      const description = tx.arDescription || tx.description || ''
      Object.assign(movementForm, {
        open: true,
        id: tx.id,
        refType: String(tx.refType || '').toUpperCase(),
        amount: Math.abs(Number(tx.amount) || 0),
        description,
        originalDescription: description,
        date: toDateInput(tx.date || tx.createdAt),
        settlementDate: toDateInput(tx.settlementDate),
        saving: false,
        error: '',
      })
    }
    const closeMovementModal = () => { movementForm.open = false }

    const saveMovement = async () => {
      if (!(Number(movementForm.amount) > 0)) {
        movementForm.error = isRTL.value ? 'المبلغ لازم يكون أكبر من صفر' : 'Amount must be greater than zero'
        return
      }
      movementForm.saving = true
      movementForm.error = ''
      try {
        const payload = {
          amount: movementForm.amount,
          date: movementForm.date || undefined,
          settlementDate: movementForm.settlementDate || null,
        }
        // Only send the description when it was changed, so a transfer keeps its "from / to" texts
        if (movementForm.description.trim() !== movementForm.originalDescription.trim()) {
          payload.description = movementForm.description
        }
        const res = await updateTreasuryMovement(movementForm.id, payload)
        movementForm.open = false
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        else toast(isRTL.value ? 'تم حفظ التعديل' : 'Saved', 'success')
        await refreshAfterChange()
      } catch (err) {
        movementForm.error = err?.response?.data?.message || err?.message || t('treasury.saveError')
      } finally {
        movementForm.saving = false
      }
    }

    const deleteRow = async (tx) => {
      const kind = rowEditKind(tx)
      if (!kind) return
      const amount = formatCurrency(Math.abs(Number(tx.amount) || 0))
      if (kind === 'expense') {
        if (!window.confirm(isRTL.value
          ? `مسح المصروف #${tx.refId} (${amount})؟\nالطلب هيروح للموافقة الإدارية قبل ما يتنفذ.`
          : `Delete expense #${tx.refId} (${amount})? It will be sent for admin approval.`)) return
        try {
          await deleteExpense(tx.refId)
          toast(isRTL.value ? 'تم إرسال طلب الحذف للموافقة' : 'Delete request sent for approval', 'success')
          await refreshAfterChange()
        } catch (err) {
          toast(err?.response?.data?.message || err?.message || 'Delete failed')
        }
        return
      }
      const isTransfer = String(tx.refType || '').toUpperCase() === 'TRANSFER'
      if (!window.confirm(isRTL.value
        ? `مسح ${refTypeLabel(tx.refType)} بمبلغ ${amount}؟${isTransfer ? '\nالتحويل هيتمسح من الخزينتين والرصيد هيرجع زي ما كان.' : '\nالمبلغ هيتخصم من رصيد الخزينة.'}`
        : `Delete this ${isTransfer ? 'transfer' : 'deposit'} of ${amount}?`)) return
      try {
        const res = await deleteTreasuryMovement(tx.id)
        if (expandedTxId.value === tx.id) expandedTxId.value = null
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        else toast(isRTL.value ? 'تم المسح' : 'Deleted', 'success')
        await refreshAfterChange()
      } catch (err) {
        toast(err?.response?.data?.message || err?.message || 'Delete failed')
      }
    }

    const displayDescription = (tx) => {
      if (locale.value?.startsWith('ar')) return tx.arDescription || tx.description || tx.refType || '-'
      return tx.description || tx.refType || '-'
    }

    const displayTreasuryName = (treasury) => {
      return treasury?.name || ''
    }

    const showTreasuryError = (err, fallbackMessage = t('treasury.saveError') || 'Failed to save treasury') => {
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error || err?.message
      const message = typeof serverMessage === 'string' && serverMessage.trim() ? serverMessage : fallbackMessage
      const conflictMessage = t('treasury.nameExists') || 'A treasury with this name already exists'

      if (err?.response?.status === 409 || err?.status === 409) {
        if (window.$toast) window.$toast(conflictMessage, 'error', 5000)
        return
      }

      if (window.$toast) window.$toast(message, 'error', 5000)
    }

    const normalizedSearch = computed(() => String(treasurySearch.value || '').trim().toLowerCase())
    const visibleTreasuries = computed(() => {
      const all = Array.isArray(store.treasuries) ? store.treasuries : []
      return all.filter((treasury) => {
        const isArchived = !!treasury.deletedAt
        if (treasuryView.value === 'active' && isArchived) return false
        if (treasuryView.value === 'archived' && !isArchived) return false
        if (normalizedSearch.value && !String(treasury.name || '').toLowerCase().includes(normalizedSearch.value)) return false
        return true
      })
    })
    const selectedTreasuryIsArchived = computed(() => !!selectedTreasury.value?.deletedAt)
    const viewOptions = computed(() => [
      { value: 'active', label: t('treasury.viewActive') },
      { value: 'archived', label: t('treasury.viewArchived') },
      { value: 'all', label: t('treasury.viewAll') },
    ])
    const totalVisibleBalance = computed(() =>
      visibleTreasuries.value.reduce((sum, treasury) => sum + (Number(treasury.balance) || 0), 0)
    )
    const isCustodySelected = computed(() => selectedTreasury.value?.type === 'CUSTODY')
    const canDeposit = computed(() =>
      !!selectedTreasury.value && !selectedTreasuryIsArchived.value
    )
    const mainTreasuries = computed(() =>
      (store.treasuries || []).filter((t) => !t.deletedAt && t.id !== store.selectedTreasuryId)
    )

    const loadTreasuries = async () => {
      try {
        const includeArchived = treasuryView.value !== 'active'
        await store.fetchTreasuries({ includeArchived })
        if (store.selectedTreasuryId) {
          await reloadSelected()
        }
      } catch (err) {
        console.error('[TreasuryDashboard] loadTreasuries error:', err)
      }
    }

    const selectTreasury = async (id) => {
      try {
        store.selectTreasury(id)
        await reloadSelected()
      } catch (err) {
        console.error('[TreasuryDashboard] selectTreasury error:', err)
      }
    }

    const reloadSelected = async () => {
      if (!store.selectedTreasuryId) return
      try {
        await store.fetchSummary(store.selectedTreasuryId)
        await store.fetchTransactions({
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
          type: filters.type || undefined,
          amount: filters.amount !== '' ? filters.amount : undefined,
          search: filters.search || undefined,
          sortOrder: sortOrder.value,
        }, store.selectedTreasuryId)
      } catch (err) {
        console.error('[TreasuryDashboard] reloadSelected error:', err)
      }
    }

    const toggleSortOrder = async () => {
      sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
      store.setTransactionPage(1)
      await reloadSelected()
    }

    const reloading = ref(false)
    const reloadTreasuries = async () => {
      if (reloading.value) return
      reloading.value = true
      try {
        await loadTreasuries()
      } finally {
        reloading.value = false
      }
    }

    const applyFilters = async () => {
      store.setTransactionPage(1)
      await reloadSelected()
    }

    // Debounced version for text/number inputs (500ms delay)
    let _applyTimer = null
    const debouncedApply = () => {
      if (_applyTimer) clearTimeout(_applyTimer)
      _applyTimer = setTimeout(() => { applyFilters() }, 500)
    }

    const resetFilters = async () => {
      filters.startDate = ''
      filters.endDate = ''
      filters.type = ''
      filters.amount = ''
      filters.search = ''
      store.setTransactionPage(1)
      await reloadSelected()
    }

    const onUpdatePage = async (page) => {
      store.setTransactionPage(page)
      await reloadSelected()
    }

    const onUpdatePageSize = async (pageSize) => {
      store.setTransactionPageSize(pageSize)
      await reloadSelected()
    }

    const openCreateModal = () => {
      modalMode.value = 'create'
      form.id = null
      form.name = ''
      form.type = 'MAIN'
      showModal.value = true
    }

    const openEditModal = (treasury) => {
      if (!treasury) return
      modalMode.value = 'edit'
      form.id = treasury.id
      form.name = treasury.name || ''
      form.type = treasury.type || 'MAIN'
      showModal.value = true
    }

    const closeModal = () => { showModal.value = false }

    const saveTreasury = async () => {
      try {
        const payload = { name: form.name, type: form.type }
        let res
        if (modalMode.value === 'create') res = await store.createTreasuryItem(payload)
        else res = await store.updateTreasuryItem(form.id, payload)
        showModal.value = false
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        await loadTreasuries()
      } catch (err) {
        console.error('[TreasuryDashboard] saveTreasury error:', err)
        showTreasuryError(err)
      }
    }

    const openDepositModal = () => {
      if (!canDeposit.value) return
      depositForm.amount = 0
      depositForm.description = ''
      depositForm.date = getTodayISO()
      depositForm.settlementDate = ''
      // Default: prefer a MAIN treasury as source, fall back to first available
      const defaultSource = mainTreasuries.value.find(t => t.type === 'MAIN') ?? mainTreasuries.value[0]
      depositForm.fromTreasuryId = isCustodySelected.value ? (defaultSource?.id ?? null) : null
      depositForm.sourceTreasuryId = null
      depositError.value = ''
      showDeposit.value = true
    }

    const closeDepositModal = () => { showDeposit.value = false }

    const saveDeposit = async () => {
      if (!canDeposit.value || !store.selectedTreasuryId) return

      // Custody deposit: requires fromTreasuryId
      if (isCustodySelected.value && !depositForm.fromTreasuryId) {
        depositError.value = t('treasury.fromTreasuryRequired')
        return
      }

      // Custody deposit WITH source treasury → use transfer (deduct from source, add to custody)
      if (isCustodySelected.value && depositForm.fromTreasuryId) {
        try {
          depositError.value = ''
          const { transferBetweenTreasuries } = await import('@/api')
          await transferBetweenTreasuries({
            fromTreasuryId: depositForm.fromTreasuryId,
            toTreasuryId: store.selectedTreasuryId,
            amount: depositForm.amount,
            description: depositForm.description || undefined,
            date: depositForm.date || undefined,
            settlementDate: depositForm.settlementDate || undefined,
          })
          showDeposit.value = false
          await reloadSelected()
          await loadTreasuries()
        } catch (err) {
          console.error('[TreasuryDashboard] saveDeposit (custody transfer) error:', err)
          depositError.value = err?.response?.data?.message || err?.message || t('treasury.saveError')
        }
        return
      }

      // Main treasury deposit with source treasury → use transfer
      if (!isCustodySelected.value && depositForm.sourceTreasuryId) {
        if (depositForm.sourceTreasuryId === store.selectedTreasuryId) {
          depositError.value = t('treasury.sameAccountError') || 'لا يمكن التحويل من نفس الخزينة'
          return
        }
        try {
          depositError.value = ''
          const { transferBetweenTreasuries } = await import('@/api')
          await transferBetweenTreasuries({
            fromTreasuryId: depositForm.sourceTreasuryId,
            toTreasuryId: store.selectedTreasuryId,
            amount: depositForm.amount,
            description: depositForm.description || undefined,
            date: depositForm.date || undefined,
            settlementDate: depositForm.settlementDate || undefined,
          })
          showDeposit.value = false
          await reloadSelected()
          await loadTreasuries()
        } catch (err) {
          console.error('[TreasuryDashboard] saveDeposit (main transfer) error:', err)
          depositError.value = err?.response?.data?.message || err?.message || t('treasury.saveError')
        }
        return
      }

      // Standard direct deposit (no source treasury, main treasury only)
      try {
        depositError.value = ''
        await store.deposit(
          depositForm.amount,
          depositForm.description,
          depositForm.date,
          store.selectedTreasuryId,
          null,
          depositForm.settlementDate || undefined,
        )
        showDeposit.value = false
        await reloadSelected()
        await loadTreasuries()
      } catch (err) {
        console.error('[TreasuryDashboard] saveDeposit error:', err)
        depositError.value = err?.response?.data?.message || err?.message || t('treasury.saveError')
      }
    }

    const openTransferModal = () => {
      const selected = selectedTreasury.value
      const active = store.treasuries.filter(t => !t.deletedAt)
      const mains = active.filter(t => t.type !== 'CUSTODY')
      if (selected?.type === 'CUSTODY') {
        transferForm.fromTreasuryId = mains[0]?.id ?? null
        transferForm.toTreasuryId = selected.id
        transferForm.description = t('treasury.transferDefaultDesc')
      } else {
        transferForm.fromTreasuryId = selected ? selected.id : null
        const dest = active.find(t => t.id !== transferForm.fromTreasuryId)
        transferForm.toTreasuryId = dest ? dest.id : null
        transferForm.description = ''
      }
      transferForm.amount = 0
      transferForm.date = getTodayISO()
      transferError.value = ''
      showTransfer.value = true
    }

    const closeTransferModal = () => { showTransfer.value = false }

    const executeTransfer = async () => {
      if (!transferForm.fromTreasuryId || !transferForm.toTreasuryId || transferForm.amount <= 0) {
        transferError.value = t('treasury.transferError')
        return
      }
      try {
        transferSubmitting.value = true
        transferError.value = ''
        await transferBetweenTreasuries({
          fromTreasuryId: transferForm.fromTreasuryId,
          toTreasuryId: transferForm.toTreasuryId,
          amount: transferForm.amount,
          description: transferForm.description || undefined,
          date: transferForm.date || undefined,
        })
        showTransfer.value = false
        await reloadSelected()
        await loadTreasuries()
      } catch (err) {
        console.error('[TreasuryDashboard] executeTransfer error:', err)
        transferError.value = err?.response?.data?.message || err?.message || t('treasury.transferFailed')
      } finally {
        transferSubmitting.value = false
      }
    }

    const archiveSelectedTreasury = async () => {
      if (!store.selectedTreasuryId) return
      if (!window.confirm(t('treasury.archiveConfirm'))) return
      try {
        const res = await store.archiveTreasuryItem(store.selectedTreasuryId)
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        await loadTreasuries()
      } catch (err) {
        console.error('[TreasuryDashboard] archiveSelectedTreasury error:', err)
      }
    }

    const restoreSelectedTreasury = async () => {
      if (!store.selectedTreasuryId) return
      if (!window.confirm(t('treasury.restoreConfirm'))) return
      try {
        const res = await store.restoreTreasuryItem(store.selectedTreasuryId)
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        await loadTreasuries()
      } catch (err) {
        console.error('[TreasuryDashboard] restoreSelectedTreasury error:', err)
      }
    }

    const purging = ref(false)
    const formatSignedCurrency = (value) => `${Number(value) > 0 ? '+' : ''}${formatCurrency(value)}`

    const purgeSelectedTreasury = async () => {
      const treasury = selectedTreasury.value
      if (!treasury || purging.value) return
      const toast = (message, type = 'error') => { if (window.$toast) window.$toast(message, type, 7000) }
      purging.value = true
      try {
        const { data: preview } = await getTreasuryPurgePreview(treasury.id)
        if (!preview.canPurge) {
          toast(t(`treasury.purgeBlocked.${preview.blockedReason}`, { count: preview.payments }))
          return
        }
        const effects = [
          ...preview.treasuryEffects.map(e => t('treasury.purgeEffectLine', { name: e.name, amount: formatSignedCurrency(e.balanceChange) })),
          ...preview.contractorEffects.map(e => t('treasury.purgeContractorEffectLine', { name: e.name, amount: formatSignedCurrency(e.balanceChange) })),
        ]
        const message = [
          t('treasury.purgeConfirmTitle', { name: treasury.name }),
          t('treasury.purgeConfirmExpenses', { count: preview.expenses.count, total: formatCurrency(preview.expenses.total) }),
          t('treasury.purgeConfirmTransfers', { count: preview.transfers.count, total: formatCurrency(preview.transfers.total) }),
          ...(effects.length ? ['', t('treasury.purgeConfirmEffects'), ...effects] : []),
          '',
          t('treasury.purgeConfirmIrreversible'),
          t('treasury.purgeConfirmTypeName'),
        ].join('\n')
        const typed = window.prompt(message)
        if (typed === null) return
        if (typed.trim() !== treasury.name.trim()) {
          toast(t('treasury.purgeNameMismatch'))
          return
        }
        const res = await store.purgeTreasuryItem(treasury.id)
        await loadTreasuries()
        if (isPendingApproval(res)) toast(pendingApprovalToast(isRTL.value), 'info')
        else toast(t('treasury.purgeSuccess', { name: treasury.name }), 'success')
      } catch (err) {
        console.error('[TreasuryDashboard] purgeSelectedTreasury error:', err)
        toast(err?.response?.data?.message || t('treasury.purgeFailed'))
      } finally {
        purging.value = false
      }
    }

    const onDragStart = (index, event) => {
      if (!isAdmin.value || treasuryView.value !== 'active') return
      dragIndex.value = index
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(index))
    }

    const onDrop = async (index, event) => {
      if (!isAdmin.value || treasuryView.value !== 'active') return
      const from = dragIndex.value != null ? dragIndex.value : Number(event.dataTransfer.getData('text/plain'))
      if (from === index || from == null) return onDragEnd()
      const item = store.treasuries.splice(from, 1)[0]
      store.treasuries.splice(index, 0, item)
      await store.saveOrder(store.treasuries.map((item, idx) => ({ id: item.id, order: idx }))) //, pinned: !!item.pinned })))
      onDragEnd()
    }

    const onDragEnd = () => { dragIndex.value = null }

    watch(treasuryView, async () => {
      await loadTreasuries()
    })

    watch(() => store.selectedTreasuryId, async (id) => {
      if (id) {
        try {
          await reloadSelected()
        } catch (err) {
          console.error('[TreasuryDashboard] watch selectedTreasuryId error:', err)
        }
      }
    })

    onMounted(async () => {
      try {
        store.restoreSelection()
        await loadTreasuries()
        if (!store.selectedTreasuryId && store.treasuries[0]) {
          store.selectTreasury(store.treasuries[0].id)
        }
        await reloadSelected()
      } catch (err) {
        console.error('[TreasuryDashboard] onMounted error:', err)
      }
      openFocusedTransaction()
    })

    // Opened from a notification (?treasury=<id>&focus=<txId>): select the treasury,
    // then flash and expand the transaction
    const route = useRoute()
    const openFocusedTransaction = async () => {
      const treasuryId = Number(route.query.treasury) || null
      const txId = getFocusId(route)
      if (!treasuryId && !txId) return
      const rest = { ...route.query }
      delete rest.treasury
      delete rest.focus
      router.replace({ query: rest }).catch(() => {})
      if (treasuryId && Number(store.selectedTreasuryId) !== treasuryId) {
        store.transactions.page = 1
        await selectTreasury(treasuryId)
      } else if (txId && store.transactions.page !== 1) {
        store.transactions.page = 1
        await reloadSelected()
      }
      if (!txId) return
      const tx = visibleTransactions.value.find(t => Number(t.id) === txId)
      if (!tx) return notifyFocusMissing()
      if (expandedTxId.value !== tx.id) toggleExpand(tx)
      nextTick(() => highlightRow(txId))
    }
    watch(() => [route.query.treasury, route.query.focus], openFocusedTransaction)

    return {
      store,
      treasuries: visibleTreasuries,
      visibleTreasuries,
      selectedTreasury,
      selectedId,
      loading,
      error,
      totalPages,
      filters,
      visibleTransactions,
      showModal,
      showDeposit,
      showTransfer,
      modalMode,
      form,
      depositForm,
      depositError,
      mainTreasuries,
      transferForm,
      transferError,
      transferSubmitting,
      treasurySearch,
      treasuryView,
      viewOptions,
      totalVisibleBalance,
      reloading,
      isAdmin,
      ArrowPathIcon,
      PencilSquareIcon,
      formatCurrency,
      formatDate,
      formatDateTime,
      badgeClass,
      formatSource,
      navigateToSource,
      rowEditKind,
      isTransactionPending,
      transactionPendingExplanation,
      approvalBadge,
      editRow,
      deleteRow,
      movementForm,
      closeMovementModal,
      saveMovement,
      displayDescription,
      refTypeLabel,
      extractTransferName,
      expandedTxId,
      expandedLinked,
      expandedLoading,
      toggleExpand,
      paymentMethodLabel,
      formatDateShort,
      selectTreasury,
      reloadTreasuries,
      applyFilters,
      debouncedApply,
      resetFilters,
      sortOrder,
      toggleSortOrder,
      onUpdatePage,
      onUpdatePageSize,
      openCreateModal,
      openEditModal,
      closeModal,
      saveTreasury,
      openDepositModal,
      closeDepositModal,
      saveDeposit,
      openTransferModal,
      closeTransferModal,
      executeTransfer,
      archiveSelectedTreasury,
      restoreSelectedTreasury,
      purging,
      purgeSelectedTreasury,
      onDragStart,
      onDrop,
      onDragEnd,
      t,
      isRTL,
      txTypeLabel,
      selectedTreasuryIsArchived,
      isCustodySelected,
      canDeposit,
      displayTreasuryName,
    }
  }
}
</script>

<template>
  <div
    ref="rootRef"
    :class="['shadcn-ui relative', parsedClasses.wrapper]"
    :style="$attrs.style"
    @click="handleInputClick"
  >
    <Input
      :id="$attrs.id"
      :name="$attrs.name"
      :model-value="internalValue"
      :placeholder="placeholder"
      :disabled="disabled"
      type="text"
      inputmode="numeric"
      :class="['date-field pe-8', parsedClasses.input]"
      v-bind="forwardedAttrs"
      @update:model-value="onModelUpdate"
      @blur="onBlur"
      @focus="onFocus"
      @keydown="onKeyDown"
    />

    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      tabindex="-1"
      class="absolute end-1 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-transparent"
      :disabled="disabled"
      aria-label="Open calendar"
      @mousedown.prevent
      @click="openCalendar"
    >
      <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" />
      </svg>
    </Button>

    <teleport to="body">
      <div
        v-if="calendarOpen"
        ref="calendarPopupRef"
        data-slot="popover-content"
        class="date-field-calendar shadcn-ui fixed z-[var(--layout-z-popover,220)] max-w-[calc(100vw-16px)] overflow-y-auto rounded-md border bg-popover p-0 text-popover-foreground shadow-md"
        :dir="direction"
        :style="popupStyle"
        @keydown.esc="calendarOpen = false"
      >
        <Calendar
          :model-value="selectedDate"
          :locale="locale"
          :dir="direction"
          :week-starts-on="0"
          :initial-focus="true"
          @update:model-value="onCalendarSelect"
        />
      </div>
    </teleport>
  </div>
</template>

<script>
import { CalendarDate } from '@internationalized/date'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import {
  formatDateDMY,
  parseDateDMY,
  formatToISODate,
  parseISODateToDate,
  getTodayISO
} from '../../utils/dateUtils'

export default {
  name: 'DateField',
  inheritAttrs: false,
  components: { Button, Calendar, Input },
  props: {
    modelValue: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    placeholder: { type: String, default: 'dd/MM/yyyy' },
    // When the bound value is empty (new record), seed the field with today's
    // local date so Tab passes through without any picker/typing interaction.
    // Opt-in via :default-to-today="true"; must ONLY be set on the main
    // required date of creation forms. Never on filters/settlement/optional/edit dates.
    defaultToToday: { type: Boolean, default: false }
  },
  emits: ['update:modelValue', 'keydown'],
  setup(props, { emit, attrs }) {
    const { locale } = useI18n()
    const internalValue = ref('')
    const calendarOpen = ref(false)
    const isFocused = ref(false)
    const rootRef = ref(null)
    const calendarPopupRef = ref(null)
    const popupStyle = ref({ visibility: 'hidden' })
    const direction = computed(() => locale.value === 'ar' ? 'rtl' : 'ltr')
    const todayISO = computed(() => getTodayISO())
    // Tracks whether we already seeded an empty value with today's date, so a
    // user-initiated clear is not overridden back to today.
    const hasDefaulted = ref(false)

    const parsedClasses = computed(() => {
      const raw = attrs.class
      if (!raw) return { wrapper: 'w-full', input: '' }
      let list = []
      if (typeof raw === 'string') {
        list = raw.split(/\s+/).filter(Boolean)
      } else if (Array.isArray(raw)) {
        list = raw.flatMap(c => typeof c === 'string' ? c.split(/\s+/) : []).filter(Boolean)
      } else if (typeof raw === 'object' && raw !== null) {
        list = Object.keys(raw).filter(k => raw[k]).flatMap(c => c.split(/\s+/)).filter(Boolean)
      }

      const wrapperTokens = []
      const inputTokens = []

      for (const token of list) {
        // Discard legacy classes that cause double-borders, padding, or focus outline conflicts
        if (/^(border($|-)|rounded($|-)|p($|[xytbrse]-)|bg-|theme-input-focus|focus($|:|-)|outline-)/.test(token)) {
          continue
        }
        // Layout and positioning belong to the wrapper
        if (/^(w-|max-w-|min-w-|col-|row-|flex|grid|m($|[xytbrse]-)|hidden|inline|block)/.test(token)) {
          wrapperTokens.push(token)
        } else {
          // e.g. text-sm, h-9, etc.
          inputTokens.push(token)
        }
      }

      const hasWidth = wrapperTokens.some(t => /^w-/.test(t))
      if (!hasWidth) {
        wrapperTokens.unshift('w-full')
      }

      return {
        wrapper: wrapperTokens.join(' '),
        input: inputTokens.join(' ')
      }
    })

    // Forward non-keyboard attributes to the native input.
    const forwardedAttrs = computed(() => {
      const rest = { ...attrs }
      delete rest.class
      delete rest.id
      delete rest.name
      delete rest.style
      return rest
    })

    const selectedDate = computed(() => {
      const iso = formatToISODate(props.modelValue)
      const date = parseISODateToDate(iso)
      if (!date || formatToISODate(date) !== iso) return undefined
      return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
    })

    function formatDigitsToDisplay(digits) {
      const value = digits.slice(0, 8)
      const day = value.slice(0, 2)
      const month = value.slice(2, 4)
      const year = value.slice(4, 8)
      if (value.length <= 2) return day
      if (value.length <= 4) return `${day}/${month}`
      return `${day}/${month}/${year}`
    }

    function onModelUpdate(value) {
      const raw = String(value ?? '')
      if (raw === '') {
        internalValue.value = ''
        emit('update:modelValue', '')
        return
      }

      const isoFromDMY = parseDateDMY(raw)
      if (isoFromDMY) {
        internalValue.value = formatDateDMY(isoFromDMY)
        emit('update:modelValue', isoFromDMY)
        return
      }

      const matchISO = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
      if (matchISO) {
        const iso = `${matchISO[1]}-${matchISO[2]}-${matchISO[3]}`
        internalValue.value = formatDateDMY(iso)
        emit('update:modelValue', iso)
        return
      }

      const digits = raw.replace(/\D/g, '').slice(0, 8)
      internalValue.value = formatDigitsToDisplay(digits)
      if (digits.length === 8) {
        const iso = parseDateDMY(formatDigitsToDisplay(digits))
        if (iso) {
          emit('update:modelValue', iso)
        }
      }
    }

    function openCalendar() {
      if (!props.disabled) calendarOpen.value = true
    }

    async function positionCalendarPopup() {
      await nextTick()
      const input = rootRef.value?.querySelector('[data-slot="input"]')
      const popup = calendarPopupRef.value
      if (!input || !popup) return

      const visualViewport = window.visualViewport
      const bounds = {
        left: visualViewport?.offsetLeft || 0,
        top: visualViewport?.offsetTop || 0,
        width: visualViewport?.width || window.innerWidth,
        height: visualViewport?.height || window.innerHeight
      }
      const rect = input.getBoundingClientRect()
      const gap = 4
      const margin = 8
      const width = Math.min(popup.scrollWidth || 320, bounds.width - margin * 2)
      const belowSpace = bounds.top + bounds.height - rect.bottom - gap - margin
      const aboveSpace = rect.top - bounds.top - gap - margin

      popupStyle.value = {
        visibility: 'hidden',
        left: '0px',
        top: '0px',
        width: `${width}px`,
        maxHeight: `${Math.max(100, bounds.height - margin * 2)}px`
      }
      await nextTick()

      const contentHeight = popup.scrollHeight
      const placeBelow = belowSpace >= contentHeight ||
        (aboveSpace < contentHeight && belowSpace >= aboveSpace)
      const availableHeight = Math.max(100, placeBelow ? belowSpace : aboveSpace)
      const height = Math.min(contentHeight, availableHeight)
      const requestedLeft = direction.value === 'rtl' ? rect.right - width : rect.left
      const minLeft = bounds.left + margin
      const maxLeft = bounds.left + bounds.width - width - margin
      const left = Math.min(Math.max(requestedLeft, minLeft), maxLeft)
      const requestedTop = placeBelow ? rect.bottom + gap : rect.top - height - gap
      const minTop = bounds.top + margin
      const maxTop = bounds.top + bounds.height - height - margin
      const top = Math.min(Math.max(requestedTop, minTop), maxTop)

      popupStyle.value = {
        position: 'fixed',
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        maxHeight: `${availableHeight}px`,
        visibility: 'visible'
      }
    }

    function removePositionListeners() {
      window.removeEventListener('scroll', positionCalendarPopup, true)
      window.removeEventListener('resize', positionCalendarPopup)
      window.visualViewport?.removeEventListener('resize', positionCalendarPopup)
      window.visualViewport?.removeEventListener('scroll', positionCalendarPopup)
    }

    watch(calendarOpen, (open) => {
      removePositionListeners()
      if (!open) return
      window.addEventListener('scroll', positionCalendarPopup, true)
      window.addEventListener('resize', positionCalendarPopup)
      window.visualViewport?.addEventListener('resize', positionCalendarPopup)
      window.visualViewport?.addEventListener('scroll', positionCalendarPopup)
      positionCalendarPopup()
    })

    onBeforeUnmount(removePositionListeners)

    function handleInputClick(event) {
      const el = event.target?.closest?.('[data-slot="input"]')
      if (!el || !rootRef.value?.contains(el)) return
      openCalendar()
      window.requestAnimationFrame(() => {
        if (isFocused.value && document.activeElement === el) openCalendar()
      })
      if (typeof el.select === 'function' && parseDateDMY(internalValue.value)) el.select()
    }

    function onFocus(event) {
      isFocused.value = true
      // When the field already holds a complete date, select it so typing
      // replaces the value instead of appending to it.
      const el = event && event.target
      if (el && typeof el.select === 'function' && parseDateDMY(internalValue.value)) {
        el.select()
      }
      // Do not auto-open the picker on focus: Tab must pass through the date
      // field without forcing picker interaction. The picker opens on click.
    }

    function onBlur(event) {
      isFocused.value = false
      const value = internalValue.value || ''
      if (value === '') {
        emit('update:modelValue', '')
      } else {
        const iso = parseDateDMY(value)
        if (iso) {
          internalValue.value = formatDateDMY(iso)
          emit('update:modelValue', iso)
        } else {
          internalValue.value = formatDateDMY(props.modelValue)
        }
      }

      const nextTarget = event?.relatedTarget
      const focusInsideCalendar = nextTarget?.closest?.('[data-slot="popover-content"]')
      if (calendarOpen.value && !rootRef.value?.contains(nextTarget) && !focusInsideCalendar) {
        calendarOpen.value = false
      }
    }

    function onKeyDown(event) {
      if (/^\d$/.test(event.key) && parseDateDMY(internalValue.value)) {
        event.target?.select?.()
      }

      const dayOffsets = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -7,
        ArrowDown: 7,
        PageUp: -30,
        PageDown: 30
      }
      const offset = dayOffsets[event.key]
      if (offset) {
        event.preventDefault()
        const baseDate = parseISODateToDate(props.modelValue) || new Date()
        baseDate.setDate(baseDate.getDate() + offset)
        const iso = formatToISODate(baseDate)
        internalValue.value = formatDateDMY(iso)
        emit('update:modelValue', iso)
        calendarOpen.value = true
      }
      emit('keydown', event)
    }

    function onCalendarSelect(value) {
      if (!value) return
      const iso = value.toString()
      internalValue.value = formatDateDMY(iso)
      emit('update:modelValue', iso)
      calendarOpen.value = false
    }

    watch(
      () => props.modelValue,
      (value) => {
        const empty = value == null || value === ''
        // Seed new (empty) records with today's local date so the field is never
        // blank and Tab passes through without any picker or typing interaction.
        if (empty && props.defaultToToday && !hasDefaulted.value) {
          hasDefaulted.value = true
          internalValue.value = formatDateDMY(todayISO.value)
          emit('update:modelValue', todayISO.value)
        } else if (!empty && !isFocused.value) {
          internalValue.value = formatDateDMY(value)
        }
      },
      { immediate: true }
    )

    return {
      locale,
      direction,
      rootRef,
      internalValue,
      calendarOpen,
      calendarPopupRef,
      popupStyle,
      selectedDate,
      parsedClasses,
      forwardedAttrs,
      onModelUpdate,
      onBlur,
      onFocus,
      openCalendar,
      handleInputClick,
      onKeyDown,
      onCalendarSelect,
      todayISO,
      hasDefaulted
    }
  }
}
</script>

<style scoped>
.date-field-calendar :deep([data-slot="calendar-header"]) {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--theme-surface-bg, white);
}
</style>

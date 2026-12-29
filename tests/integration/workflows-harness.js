import { createApp, h, ref, onMounted } from 'vue'
import { createI18n } from 'vue-i18n'
import { Button } from '../../src/components/ui/button'
import modalFocus from '../../src/directives/modalFocus'
import en from '../../src/locales/en.json'
import ar from '../../src/locales/ar.json'
import ExpensesList from '../../src/components/dashboard/Expenses/ExpensesList.vue'
import PaymentCreationModal from '../../src/components/dashboard/payment/PaymentCreationModal.vue'
import SystemChangeLog from '../../src/components/dashboard/Administration/SystemChangeLog.vue'
import EquipmentLogCreationModal from '../../src/components/dashboard/Equipment/EquipmentLogCreationModal.vue'

const screen = new URLSearchParams(location.search).get('screen')
const equipmentOpen = ref(false)
const app = createApp({ setup() { onMounted(() => { equipmentOpen.value = true }); return () => h(
  screen === 'expense' ? ExpensesList : screen === 'payment' ? PaymentCreationModal : screen === 'equipment' ? EquipmentLogCreationModal : SystemChangeLog,
  screen === 'payment' ? { visible: true } : screen === 'equipment' ? { isOpen: equipmentOpen.value, equipments: [{ id: 4, name: 'Test equipment', isCompanyOwned: true }] } : {}
) } })
app.use(createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en', messages: { en, ar }, missingWarn: false, fallbackWarn: false }))
app.component('ShadcnButton', Button)
app.directive('modal-focus', modalFocus)
app.component('StatCard', { props: ['title', 'value'], render() { return h('div', [this.title, ': ', String(this.value)]) } })
app.directive('app-table', {})
app.mount('#app')

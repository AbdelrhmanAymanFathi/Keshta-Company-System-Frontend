import { createApp, h } from 'vue'
import { createI18n } from 'vue-i18n'
import { Button } from '../../src/components/ui/button'
import modalFocus from '../../src/directives/modalFocus'
import en from '../../src/locales/en.json'
import ar from '../../src/locales/ar.json'
import ExpensesList from '../../src/components/dashboard/Expenses/ExpensesList.vue'
import PaymentCreationModal from '../../src/components/dashboard/payment/PaymentCreationModal.vue'
import SystemChangeLog from '../../src/components/dashboard/Administration/SystemChangeLog.vue'

const screen = new URLSearchParams(location.search).get('screen')
const app = createApp({ render: () => h(screen === 'expense' ? ExpensesList : screen === 'payment' ? PaymentCreationModal : SystemChangeLog, screen === 'payment' ? { visible: true } : {}) })
app.use(createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en', messages: { en, ar }, missingWarn: false, fallbackWarn: false }))
app.component('ShadcnButton', Button)
app.directive('modal-focus', modalFocus)
app.component('StatCard', { props: ['title', 'value'], render() { return h('div', [this.title, ': ', String(this.value)]) } })
app.directive('app-table', {})
app.mount('#app')

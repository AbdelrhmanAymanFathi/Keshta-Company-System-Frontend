import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import config from '../../vite.config.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const apiDir = resolve(root, 'src/api')
const names = new Set()
for (const file of readdirSync(apiDir).filter(f => f.endsWith('.js'))) {
  const source = readFileSync(resolve(apiDir, file), 'utf8')
  for (const match of source.matchAll(/export\s+(?:async\s+)?(?:const|function|class)\s+([\w$]+)/g)) names.add(match[1])
}
const fixtureApi = `
const locations = [{ id: 1, name: 'Test site' }];
const treasuries = [{ id: 2, name: 'Test treasury', type: 'MAIN' }];
const contractors = [{ id: 3, name: 'Test contractor' }];
const logs = [
  { id: 11, targetId: 21, module: 'EXPENSE', action: 'UPDATE', status: 'APPROVED', fieldName: 'notes', beforeState: { notes: 'old' }, afterState: { notes: 'new' }, createdAt: '2026-12-01', requestedBy: { name: 'Test' } },
  { id: 12, targetId: 22, module: 'PAYMENT', action: 'DELETE', status: 'REJECTED', createdAt: '2026-12-02', requestedBy: { name: 'Test' } }
];
async function call(name, params) {
  if (name === 'getLocations') return { data: locations };
  if (name === 'getTreasuries') return { data: treasuries };
  if (name === 'getContractors') return { data: contractors };
  if (name === 'getSystemChangeLogs') {
    const items = logs.filter(l => (!params?.status || l.status === params.status) && (!params?.module || l.module === params.module));
    return { data: { items, total: items.length, statistics: { APPROVED: 1, REJECTED: 1 } } };
  }
  if (name === 'getExpenses') return { data: { items: [], total: 0 } };
  if (name.startsWith('create') || name.startsWith('update') || name.startsWith('delete')) throw Error('Unexpected write in fixture');
  return { data: [] };
}
` + [...names].filter(n => !['call'].includes(n)).map(n => `export const ${n} = (...args) => call('${n}', args[0]);`).join('\n')
const fixturePlugin = {
  name: 'workflow-fixtures', enforce: 'pre',
  resolveId(source) {
    if (source === 'fixture:api') return '\0fixture-api'
    if (source === 'fixture:realtime') return '\0fixture-realtime'
    if (source === '@/composables/authStore') return '\0fixture-user'
    if (source === '@/services/realtimeService') return '\0fixture-realtime'
    if (source === '@/api' || source === '../../../api') return '\0fixture-api'
  },
  load(id) {
    if (id === '\0fixture-user') return "import { ref } from 'vue'; export const user = ref({ id: 1 });"
    if (id === '\0fixture-realtime') return 'export const realtimeService = { subscribe: () => () => {} };'
    if (id === '\0fixture-api') return fixtureApi
  }
}
const aliases = [
  { find: /^@\/api$/, replacement: 'fixture:api' },
  { find: /^@\/services\/realtimeService$/, replacement: 'fixture:realtime' },
  { find: /^@\/composables\/authStore$/, replacement: resolve(root, 'tests/integration/fixture-user.js') },
  ...Object.entries(config.resolve.alias).map(([find, replacement]) => ({ find, replacement }))
]
const server = await createServer({ ...config, resolve: { ...config.resolve, alias: aliases }, configFile: false, envFile: false, root, plugins: [fixturePlugin, ...config.plugins], server: { host: '127.0.0.1', port: 0, proxy: {} }, logLevel: 'error' })
let browser
try {
  await server.listen()
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/tests/integration/workflows.html'
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text()) })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort()
  })
  try {
  await page.goto(base + '?screen=expense')
  await page.getByRole('button', { name: /add expense/i }).click()
  await page.getByRole('combobox', { name: /treasury or custody/i }).last().fill('Test treasury')
  await page.getByText(/Test treasury/).last().click()
  await page.getByRole('button', { name: 'Next', exact: true }).last().click()
  await page.locator('.expense-amount-input').first().fill('123.45')
  await page.locator('td[data-field="notes"] textarea').first().fill('draft expense')
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('keshta:draft:expenses:1')
    return raw && JSON.parse(raw).data.rows[0]?.notes === 'draft expense'
  })
  await page.reload()
  await page.getByRole('button', { name: /add expense/i }).click()
  assert.equal(await page.locator('.expense-amount-input').first().inputValue(), '123.45')
  assert.equal(await page.locator('td[data-field="notes"] textarea').first().inputValue(), 'draft expense')
  console.log('PASS expense draft reload')

  await page.goto(base + '?screen=payment')
  await page.getByRole('combobox', { name: /location/i }).fill('Test site')
  await page.getByText('Test site', { exact: true }).last().click()
  await page.getByRole('combobox', { name: /treasury/i }).fill('Test treasury')
  await page.getByText(/Test treasury/).last().click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  assert.equal(await page.getByRole('spinbutton', { name: 'Unit price' }).count(), 0)
  await page.getByRole('table').getByRole('spinbutton').last().fill('125')
  await page.getByRole('table').getByRole('textbox').last().fill('draft payment')
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('keshta:draft:payments:1')
    return raw && JSON.parse(raw).data.rows[0]?.notes === 'draft payment'
  })
  await page.reload()
  assert.equal(await page.getByRole('spinbutton', { name: 'Unit price' }).count(), 0)
  assert.equal(await page.getByRole('table').getByRole('spinbutton').last().inputValue(), '125')
  assert.equal(await page.getByRole('table').getByRole('textbox').last().inputValue(), 'draft payment')
  console.log('PASS payment draft reload with amount and notes')
  await page.addInitScript(() => {
    if (new URLSearchParams(location.search).get('screen') !== 'payment') return
    const key = 'keshta:draft:payments:1'
    const draft = JSON.parse(localStorage.getItem(key))
    draft.data.rows[0].unitPrice = 42.5
    localStorage.setItem(key, JSON.stringify(draft))
  })
  await page.reload()
  assert.equal(await page.getByRole('table').getByRole('textbox').last().inputValue(), 'draft payment | Unit price: 42.5')
  console.log('PASS legacy payment draft price preserved in notes')
  const paymentTable = page.getByRole('table')
  await paymentTable.getByRole('combobox').first().selectOption('supply')
  await paymentTable.getByRole('combobox').last().fill('Test contractor')
  await page.getByRole('option', { name: /Test contractor/ }).click()
  await paymentTable.getByRole('combobox').last().press('Tab')
  await paymentTable.getByRole('row').nth(2).waitFor()
  await page.waitForFunction(() => document.activeElement?.getAttribute('type') === 'number')
  await paymentTable.getByRole('textbox').first().click()
  await paymentTable.getByRole('textbox').first().fill('Manual note')
  assert.equal(await paymentTable.getByRole('textbox').first().inputValue(), 'Manual note')
  console.log('PASS payment Tab skips notes and manual notes remain editable')

  await page.goto(base + '?screen=log')
  await page.getByRole('cell', { name: /notes.*#21/ }).waitFor()
  await page.getByText('#22', { exact: false }).first().waitFor()
  assert.equal(await page.getByText('Approved', { exact: true }).count() > 0, true)
  assert.equal(await page.getByText('Rejected', { exact: true }).count() > 0, true)
  await page.getByRole('button', { name: /details/i }).first().click()
  await page.getByText(/"notes": "old"/).waitFor()
  await page.getByText(/"notes": "new"/).waitFor()
  console.log('PASS approval history display')

  await page.addInitScript(() => {
    if (new URLSearchParams(location.search).get('screen') === 'equipment') {
      localStorage.setItem('equipmentLogCreationModalCommonData_company', JSON.stringify({ date: '2001-01-01' }))
    }
  })
  await page.goto(base + '?screen=equipment')
  await page.getByRole('button', { name: /Company Owned Add a log/ }).click()
  await page.getByRole('combobox', { name: 'Equipment' }).fill('Test equipment')
  await page.getByRole('option', { name: 'Test equipment' }).click()
  await page.getByRole('combobox', { name: 'Site' }).fill('Test site')
  await page.getByRole('option', { name: 'Test site' }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  const today = await page.evaluate(() => {
    const d = new Date()
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
  })
  assert.equal(await page.getByRole('table').getByRole('textbox', { name: 'dd/MM/yyyy' }).first().inputValue(), today)
  console.log('PASS new equipment entry uses today despite old common data')
  assert.deepEqual(errors, [])
  } catch (error) {
    console.error('Page state:', (await page.locator('body').innerText()).slice(-3500), 'Storage:', await page.evaluate(() => Object.fromEntries(Object.entries(localStorage))), 'Errors:', errors)
    throw error
  }
} finally {
  await browser?.close()
  await server.close()
}

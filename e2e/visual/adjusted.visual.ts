import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { scenarios, type Size } from './scenarios'
import { prepare, settle, themeOf } from './support/stabilize'
import { compareRegions, type Region, type RegionPair } from './support/compare-regions'
import { mockV1Api, v1Overrides } from './support/mock-v1'
import { SOLID_SCENARIOS } from './ported'
import { SOLID_ADJUSTMENTS } from './support/solid-adjustments'

// React scenarios whose Solid screen differs from the baseline on purpose, in
// one known part. Everything else is compared region by region with the React
// PNG, by the same pixelmatch distance and the 0.002 limit (as shell.visual.ts).
// Each entry says what is left out and why.

const MAX_DIFF_RATIO = 0.002

interface Adjusted {
  /** Waits for the screen (instead of the scenario's act). */
  ready?: (page: Page, size: Size) => Promise<void>
  /** The pairs of regions to compare, from the Solid page and the React PNG height. */
  regions: (page: Page, actualHeight: number, expectedHeight: number) => Promise<RegionPair[]>
  /** A viewport capture instead of the full page. */
  viewportOnly?: boolean
}

const box = async (page: Page, selector: string): Promise<Region> => {
  const rect = (await page.locator(selector).first().boundingBox())!
  return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) }
}
const cardBox = async (page: Page, title: string): Promise<Region> => {
  // includeHidden: an open dialog hides the page from the accessibility tree.
  const card = page.locator('main div.bg-card').filter({ has: page.getByRole('heading', { name: title, exact: true, includeHidden: true }) })
  const rect = (await card.boundingBox())!
  return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) }
}
const same = (region: Region): RegionPair['actual'] => region

/** The React "Printing" card and the 24 px gap (space-y-6) under it: its label and select stack on a phone. */
const printingCard = (page: Page) => (page.viewportSize()!.width < 640 ? 162 : 130) + 24

/**
 * Settings without two React cards: "Printing", now on the devices page
 * (user's request, 2026-12-24), and Security (2FA), which the new app does not
 * have (user's decision, 2026-10-14). The page is the same down to the language
 * card; from the plan card on it is the React page moved up by the first card,
 * and from the data/privacy section on, by both.
 */
const withoutPrintingAndSecurity = async (page: Page, actualHeight: number, expectedHeight: number): Promise<RegionPair[]> => {
  const width = page.viewportSize()!.width
  const privacy = await box(page, 'main div.border-t.pt-4')
  // The card took its height plus the 24 px gap (space-y-6) above the section.
  const cut = privacy.y - 24
  const language = await cardBox(page, 'Idioma')
  const top = language.y + language.height
  const printing = printingCard(page)
  const removed = expectedHeight - actualHeight
  expect(removed, 'the React page is taller by the two cards').toBeGreaterThan(printing + 100)
  return [
    { name: 'above-printing', actual: same({ x: 0, y: 0, width, height: top }), expected: same({ x: 0, y: 0, width, height: top }) },
    { name: 'printing-to-security', actual: { x: 0, y: top, width, height: cut - top }, expected: { x: 0, y: top + printing, width, height: cut - top } },
    { name: 'below-security', actual: { x: 0, y: cut, width, height: actualHeight - cut }, expected: { x: 0, y: cut + removed, width, height: actualHeight - cut } },
  ]
}

/** The language menu: the page down to its card, and the open menu. What is below moved up (see above). */
const languageMenu = async (page: Page): Promise<RegionPair[]> => {
  const card = await cardBox(page, 'Idioma')
  const menu = await box(page, '[role="listbox"]')
  const above = { x: 0, y: 0, width: page.viewportSize()!.width, height: card.y + card.height }
  return [
    { name: 'above-printing', actual: same(above), expected: same(above) },
    { name: 'menu', actual: same(menu), expected: same(menu) },
  ]
}

/** EMPLOYEE has the "Devices" link (the printing settings are there): the links under it moved down by one. */
const withDevicesLink = async (page: Page, actualHeight: number, expectedHeight: number): Promise<RegionPair[]> => {
  const width = page.viewportSize()!.width
  const link = page.locator('aside').getByRole('link', { name: 'Dispositivos' })
  expect(actualHeight, 'the page has the height of the React one').toBe(expectedHeight)
  // A phone has no sidebar: nothing moved.
  if (!(await page.locator('aside').isVisible())) {
    const whole = { x: 0, y: 0, width, height: actualHeight }
    return [{ name: 'page', actual: same(whole), expected: same(whole) }]
  }
  await expect(link).toBeVisible()
  const aside = await box(page, 'aside')
  const devices = (await link.boundingBox())!
  const settings = (await page.locator('aside').getByRole('link', { name: 'Configurações' }).boundingBox())!
  const right = aside.x + aside.width
  const above = { x: 0, y: 0, width: right, height: Math.round(devices.y) }
  const beside = { x: right, y: 0, width: width - right, height: actualHeight }
  const moved = { x: aside.x, y: Math.round(settings.y), width: aside.width, height: Math.round(settings.height) }
  const end = moved.y + moved.height + 2
  const below = { x: 0, y: end, width: right, height: actualHeight - end }
  return [
    { name: 'sidebar-above-devices', actual: same(above), expected: same(above) },
    { name: 'settings-link', actual: moved, expected: { ...moved, y: Math.round(devices.y) } },
    { name: 'sidebar-below-settings', actual: same(below), expected: same(below) },
    { name: 'beside-sidebar', actual: same(beside), expected: same(beside) },
  ]
}

// An error page whose React baseline has two stacked toasts (see below).
const stackedToast = (emptyText: string): Adjusted => ({
  ready: async (page) => {
    await expect(page.locator('main').getByText(emptyText)).toBeVisible({ timeout: 20_000 })
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(1)
  },
  regions: async (page, actualHeight) => {
    const width = page.viewportSize()!.width
    const toast = await box(page, '[data-sonner-toast]')
    // The second React toast peeks out under the first one.
    const bottom = toast.y + toast.height + 24
    // On a phone the toast spans the width: only what is below it counts.
    return [
      { name: 'left-of-toast', actual: same({ x: 0, y: 0, width: toast.x - 16, height: actualHeight }), expected: same({ x: 0, y: 0, width: toast.x - 16, height: actualHeight }) },
      { name: 'below-toast', actual: same({ x: 0, y: bottom, width, height: actualHeight - bottom }), expected: same({ x: 0, y: bottom, width, height: actualHeight - bottom }) },
    ].filter((pair) => pair.actual.width > 0)
  },
})

const ADJUSTED: Record<string, Adjusted> = {
  // S6: React StrictMode stacks more duplicate errors; Solid emits one per
  // failed query (ranking + detail). Compare the rest, like other error pages.
  'charts-error': {
    ...stackedToast('Nenhum dado encontrado para os filtros selecionados.'),
    ready: async (page) => {
      await expect(page.locator('main').getByText('Nenhum dado encontrado para os filtros selecionados.').first()).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-sonner-toast]')).toHaveCount(2)
    },
  },
  settings: { regions: withoutPrintingAndSecurity },
  'settings-free-plan': { regions: withoutPrintingAndSecurity },
  'settings-delete-account': { regions: withoutPrintingAndSecurity },
  'settings-language-menu': { ready: SOLID_ADJUSTMENTS['settings-language-menu'].act, regions: languageMenu, viewportOnly: true },
  'employee-shell': { regions: withDevicesLink },
  // The React baseline was recorded on the dev server, where StrictMode runs
  // the load effect twice: two identical error toasts, stacked. The Solid
  // page shows one. The rest of the screen is compared; the toast area is not.
  'devices-error': stackedToast('Nenhum dispositivo registrado ainda.'),
  'orders-error': stackedToast('Nenhum pedido encontrado.'),
  'sales-error': stackedToast('Nenhuma venda encontrada no período.'),
}

test.use({ trace: 'off' })

for (const [name, adjusted] of Object.entries(ADJUSTED)) {
  const scenario = scenarios.find((item) => item.name === name)
  if (!scenario || SOLID_SCENARIOS.includes(name)) throw new Error(`${name}: not a React scenario, or compared whole in routes.visual.ts`)

  test(`adjusted: ${name}`, async ({ page }, testInfo) => {
    test.setTimeout(60_000)
    const size = testInfo.project.name.split('-')[0] as Size
    await prepare(page, themeOf(testInfo), { pauseTimers: scenario.pauseTimers })
    const mock = await mockV1Api(page, { role: scenario.role, dataset: scenario.mock?.dataset, overrides: v1Overrides(scenario.mock?.overrides) })
    await page.goto(scenario.path)
    await settle(page)
    await (adjusted.ready ?? scenario.act)?.(page, size)
    await settle(page)
    // As in routes.visual.ts: what the Solid app adds to a React screen is not compared.
    await page.addStyleTag({ content: '[data-solid-only] { display: none !important; }' })
    expect(mock.unknown, 'API calls the mock does not answer').toEqual([])

    const actual = await page.screenshot({ fullPage: !adjusted.viewportOnly, animations: 'disabled', caret: 'hide', scale: 'css' })
    const expectedFile = path.join(testInfo.config.rootDir, '__screenshots__/react', process.platform, `${name}--${testInfo.project.name}.png`)
    const expectedHeight = (await readFile(expectedFile)).readUInt32BE(20)
    const actualHeight = actual.readUInt32BE(20)
    const pairs = await adjusted.regions(page, actualHeight, expectedHeight)
    const results = await compareRegions(page, actual, expectedFile, pairs, testInfo)
    for (const result of results) {
      expect.soft(result.pixels, `${result.name}: compared nothing`).toBeGreaterThan(0)
      expect.soft(result.ratio, `${result.name}: ${result.different} of ${result.pixels} pixels differ`).toBeLessThanOrEqual(MAX_DIFF_RATIO)
    }
  })
}

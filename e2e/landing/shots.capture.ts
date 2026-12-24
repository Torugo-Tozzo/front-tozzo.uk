import { mkdir, writeFile } from 'node:fs/promises'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { canonical, type CanonicalDataset } from '../visual/data/canonical'
import { mockV1Api } from '../visual/support/mock-v1'
import { prepare, settle } from '../visual/support/stabilize'

// Real screens of the app over the canonical (fictional) dataset. The shop and
// the owner get made-up names, so no real person or business is published.
const OUT = new URL('../../public/images/landing/', import.meta.url)
const dataset: CanonicalDataset = {
  ...canonical,
  establishment: { ...canonical.establishment, tradeName: 'Casa Aurora' },
  users: canonical.users.map((user) => ({
    ...user,
    ...(user.role === 'OWNER' ? { name: 'Helena Prado' } : {}),
    email: user.email.replace('example.invalid', 'example.com'),
  })),
}

const main = (page: Page) => page.locator('main')
/** The dashboard card that has this heading. */
const card = (title: string | RegExp) => (page: Page) =>
  main(page).locator('.rounded-lg.border').filter({ has: page.getByRole('heading', { name: title }) }).first()

interface Shot { name: string; path: string; target: (page: Page) => Locator; wait: string | RegExp; /** Screens that need more room than a phone has. */ mobile?: { width: number; act?: (page: Page) => Promise<void> } }

// Native date inputs follow the browser language, not the page's.
test.use({ launchOptions: { args: ['--lang=pt-BR'], env: { ...process.env, LANGUAGE: 'pt_BR' } } })

// Each image is one card of the page, cut at the frame of the landing.
const shots: Shot[] = [
  { name: 'orders', path: '/dashboard/orders', target: card('Pedidos recentes'), wait: 'Mesa 7' },
  { name: 'kitchen', path: '/dashboard/kitchen', target: card('Pedidos da cozinha'), wait: 'X-Tudo' },
  { name: 'deliveries', path: '/dashboard/deliveries', target: card('Pedidos para entrega'), wait: 'Camila Duarte' },
  { name: 'services', path: '/dashboard/services', target: card('Todos os serviços'), wait: 'Troca de óleo' },
  { name: 'estimates', path: '/dashboard/estimates/so-002', target: card('Orçamento'), wait: 'Filtro de Óleo' },
  { name: 'service-orders', path: '/dashboard/service-orders', target: card('Serviços'), wait: /HB20/ },
  { name: 'employees', path: '/dashboard/employees', target: card('Equipe'), wait: 'Mariana Alves' },
  { name: 'schedule', path: '/dashboard/schedule', target: card('Escala'), wait: /Reunião/, mobile: {
    width: 640,
    act: async (page) => { await main(page).locator('.fc-listWeek-button').click(); await expect(main(page).locator('.fc-list')).toBeVisible() },
  } },
  { name: 'devices', path: '/dashboard/devices', target: (page) => main(page).locator('table'), wait: 'Rafael Lima' },
  { name: 'sales', path: '/dashboard/sales', target: card('Vendas no período'), wait: 'Diego Ramos' },
  { name: 'products', path: '/dashboard/products', target: card('Cardápio'), wait: 'Brownie' },
  { name: 'reports', path: '/dashboard/charts', target: card('Visualização de vendas'), wait: 'Petit Gâteau', mobile: { width: 640 } },
]
// `ratio` is the frame of src/components/landing/ModuleShot.tsx (height / width).
const sizes = [
  { suffix: '', width: 1040, scale: 1.5, ratio: 10 / 16 },
  { suffix: '-mobile', width: 390, scale: 2, ratio: 44 / 39 },
]

async function save(page: Page, name: string, png: Buffer) {
  const webp = await page.evaluate(async (source) => {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')!.drawImage(image, 0, 0)
    return canvas.toDataURL('image/webp', 0.86)
  }, `data:image/png;base64,${png.toString('base64')}`)
  await mkdir(OUT, { recursive: true })
  await writeFile(new URL(`${name}.webp`, OUT), Buffer.from(webp.split(',')[1]!, 'base64'))
}

async function open(page: Page, theme: 'light' | 'dark', shot: Shot, collapsed: boolean) {
  await prepare(page, theme)
  await page.addInitScript((value) => localStorage.setItem('sidebar-collapsed', value), String(collapsed))
  await mockV1Api(page, { dataset })
  await page.goto(shot.path)
  await expect(main(page).getByText(shot.wait).first()).toBeAttached()
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await settle(page)
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`hero-${theme}`, () => {
    test.use({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1.5 })
    test('orders screen', async ({ page }) => {
      await open(page, theme, shots[0]!, false)
      await save(page, `hero-${theme}`, await page.screenshot({ animations: 'disabled' }))
    })
  })
  for (const size of sizes) test.describe(`${theme}${size.suffix}`, () => {
    // Tall viewport: the whole card is on screen, with no scroll or sticky bar over it.
    test.use({ viewport: { width: size.width, height: 2600 }, deviceScaleFactor: size.scale })
    for (const shot of shots) test(shot.name, async ({ page }) => {
      const mobile = size.suffix ? shot.mobile : undefined
      if (mobile) await page.setViewportSize({ width: mobile.width, height: 2600 })
      await open(page, theme, shot, true)
      await mobile?.act?.(page)
      const box = (await shot.target(page).boundingBox())!
      // 1px in: the landing frame draws the border.
      const width = box.width - 2
      const clip = { x: box.x + 1, y: box.y + 1, width, height: Math.min(box.height - 10, width * size.ratio) }
      await save(page, `${shot.name}${size.suffix}-${theme}`, await page.screenshot({ animations: 'disabled', clip }))
    })
  })
}

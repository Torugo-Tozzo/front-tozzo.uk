import { existsSync } from 'node:fs'
import { Route } from '@solidjs/router'
import { fireEvent, screen, waitFor, within } from '@solidjs/testing-library'
import { beforeEach, expect, it, vi } from 'vitest'
import { resetAuthMocks, setMockUser } from '@/test/auth-mock'
import { renderDashboard } from '@/test/dashboard'
import { i18n } from '@/i18n/config'
import LandingPage from './LandingPage'
vi.mock('@/contexts/AuthContext', () => import('@/test/auth-mock'))
beforeEach(async () => { resetAuthMocks(); await i18n.changeLanguage('en') })
const renderPage = () => renderDashboard('/', () => <><Route path="/" component={LandingPage}/><Route path="/login" component={() => <p>Signup destination</p>}/><Route path="/dashboard" component={() => <p>Dashboard destination</p>}/><Route path="/plan" component={() => <p>Plan destination</p>}/></>)
it('shows the module sections with local screenshots, the plans and their limits', () => {
  renderPage()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Orders, services and staff in one system')
  for (const id of ['service', 'jobs', 'team', 'management', 'pricing', 'faq']) expect(document.getElementById(id)).not.toBeNull()
  const images = screen.getAllByRole('img')
  expect(images.every(image => image.getAttribute('data-landing-src')?.startsWith('/images/landing/'))).toBe(true)
  expect(screen.getByText(/14.90/)).toBeVisible()
  const limits = screen.getByRole('table', { name: 'Compare the limits' })
  expect(within(limits).getByRole('row', { name: /^Registered products 60 No limit No limit$/ })).toBeVisible()
  expect(within(limits).getByRole('row', { name: /^Devices 3 8 15, plus R\$\s?8.00 per extra$/ })).toBeVisible()
})
it('every screenshot the page can show exists in public/', () => {
  renderPage()
  const seen = new Set<string>()
  const collect = () => document.querySelectorAll('[data-landing-src]').forEach(image => {
    seen.add(image.getAttribute('data-landing-src')!)
  })
  collect()
  for (const button of screen.getAllByRole('button').filter(item => item.closest('li'))) { fireEvent.click(button); collect() }
  expect(seen.size).toBe(26)
  const missing = [...seen].flatMap(src => src.includes('/hero-') ? [src] : [src, src.replace(/-(light|dark)\.webp$/, '-mobile-$1.webp')])
    .filter(src => !existsSync(`public${src}`))
  expect(missing).toEqual([])
})
it('swaps the screenshot of a section when another module is chosen', () => {
  renderPage()
  const kitchen = screen.getByRole('button', { name: /^Kitchen/ })
  expect(kitchen).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(kitchen)
  expect(kitchen).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getAllByRole('img', { name: 'Tozzo.uk Kitchen screen' }).length).toBeGreaterThan(0)
  expect(screen.queryByRole('img', { name: 'Tozzo.uk Orders screen' })).toBeNull()
})
it('starts signup from a plan CTA while signed out', async () => {
  const { history } = renderPage()
  fireEvent.click(screen.getByRole('button', { name: /subscribe monthly/i }))
  expect(await screen.findByText('Signup destination')).toBeVisible()
  await waitFor(() => expect(history.get()).toBe('/login?tab=register'))
})
it.each(['ACTIVE', 'PENDING_PAYMENT'] as const)('sends signed-in %s subscribers to the matching destination', async status => {
  setMockUser({ role: 'OWNER', establishment: { id: 'e1', tradeName: 'Cafe', status, plan: 'FREE', category: null, preferencesRevision: 1 } })
  renderPage(); fireEvent.click(screen.getByRole('button', { name: /subscribe monthly/i }))
  expect(await screen.findByText(status === 'ACTIVE' ? 'Dashboard destination' : 'Plan destination')).toBeVisible()
})

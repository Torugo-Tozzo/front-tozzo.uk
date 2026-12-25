import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@solidjs/testing-library'
import { I18nProvider } from '@/i18n/solid'
import { i18n } from '@/i18n/config'
import { MemoryRouter, Route } from '@solidjs/router'
import AccountDeletionPage from './AccountDeletionPage'

describe('AccountDeletionPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('names the app and offers both ways to ask for the deletion', () => {
    render(() => (
      <MemoryRouter>
        <I18nProvider>
          <Route path="/" component={AccountDeletionPage} />
        </I18nProvider>
      </MemoryRouter>
    ))

    expect(screen.getByRole('heading', { name: 'Delete your Tozzo account' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in to delete my account' })).toHaveAttribute('href', '/login')
    expect(screen.getByText(/suporte@tozzo\.uk/)).toBeInTheDocument()
  })
})

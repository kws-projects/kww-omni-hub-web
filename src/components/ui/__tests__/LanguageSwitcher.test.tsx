import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LanguageSwitcher } from '../LanguageSwitcher'

describe('LanguageSwitcher', () => {
  it('renders the current language on the trigger', () => {
    render(<LanguageSwitcher />)

    expect(
      screen.getByRole('combobox', { name: /Language/i })
    ).toBeInTheDocument()
    expect(screen.getByText('English')).toBeInTheDocument()
  })
})

// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import PrivacyPage from './PrivacyPage'

afterEach(cleanup)

test('tells guests who sees their photos, when they are deleted and whom to contact', () => {
    render(<PrivacyPage />)

    expect(screen.getByRole('heading', { name: 'Aviso de privacidad' })).toBeDefined()
    expect(screen.getByText(/Solo los organizadores y moderadores del evento/)).toBeDefined()
    expect(screen.getByText(/Tus fotos se borran 90 días después de la fecha del evento/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'scarus.dev@gmail.com' }).getAttribute('href'))
        .toBe('mailto:scarus.dev@gmail.com')
})

// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import TermsPage from './TermsPage'

afterEach(cleanup)

test('tells guests to upload only photos of the event and what the organizer can do', () => {
    // Arrange / Act
    render(<MemoryRouter><TermsPage /></MemoryRouter>)

    // Assert
    expect(screen.getByRole('heading', { name: 'Términos de uso' })).toBeDefined()
    expect(screen.getByText(/Sube solo fotos del evento/)).toBeDefined()
    expect(screen.getByText(/El organizador y los moderadores del evento pueden ocultar tus fotos/)).toBeDefined()
    expect(screen.getByText(/impedir que este dispositivo siga subiendo fotos/)).toBeDefined()
})

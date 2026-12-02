// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import NotFoundPage from './NotFoundPage'

afterEach(cleanup)

test('a visitor on an unknown address is told so and can go home', () => {
    // Arrange / Act
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>)

    // Assert
    screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })
    expect(screen.getByRole('link', { name: 'Volver al inicio' }).getAttribute('href')).toBe('/')
})

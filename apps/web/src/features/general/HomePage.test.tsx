// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { afterEach, expect, test, vi } from 'vitest'
import HomePage from './HomePage'

vi.mock('react-oidc-context')

afterEach(cleanup)

const signinRedirect = vi.fn()

function renderHomeAs(user: { groups?: string[] } | null) {
    vi.mocked(useAuth).mockReturnValue({
        isAuthenticated: user !== null,
        user: user && { profile: { 'cognito:groups': user.groups } },
        signinRedirect,
    } as unknown as ReturnType<typeof useAuth>)

    render(
        <MemoryRouter>
            <HomePage />
        </MemoryRouter>,
    )
}

test('a signed-out visitor sees the app and can sign in', () => {
    renderHomeAs(null)

    screen.getByRole('heading', { level: 1, name: 'Las fotos de tu evento, desde el punto de vista de cada invitado.' })
    // Two copies: the hero (wide screens) and the bottom bar (phones).
    expect(screen.getAllByRole('button', { name: 'Iniciar sesión' })).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('button', { name: 'Iniciar sesión' })[0])

    expect(signinRedirect).toHaveBeenCalled()
})

test('a visitor reads how the app works and finds the privacy notice and terms', () => {
    renderHomeAs(null)

    const steps = within(screen.getByRole('list', { name: 'Cómo funciona' })).getAllByRole('listitem')
    expect(steps.map((s) => within(s).getByRole('heading', { level: 3 }).textContent)).toEqual([
        'Escanean el código QR',
        'Toman fotos',
        'Revisas las fotos',
        'Descargas todo',
    ])
    screen.getByRole('heading', { name: '¿Organizas un evento?' })
    expect(screen.getByRole('link', { name: 'Aviso de privacidad' }).getAttribute('href')).toBe('/privacy')
    expect(screen.getByRole('link', { name: 'Términos de uso' }).getAttribute('href')).toBe('/terms')
})

test('a signed-in user sees "Mis eventos" but not the admin link', () => {
    renderHomeAs({})

    const links = screen.getAllByRole('link', { name: 'Mis eventos' })
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/my-events', '/my-events'])
    expect(screen.queryByRole('link', { name: 'Administrar eventos' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).toBeNull()
})

test('an administrator also sees the admin link', () => {
    renderHomeAs({ groups: ['admins'] })

    const links = screen.getAllByRole('link', { name: 'Administrar eventos' })
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/admin/events', '/admin/events'])
})

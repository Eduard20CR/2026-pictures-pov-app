// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import AppLayout from './AppLayout'

vi.mock('react-oidc-context')
vi.mock('../features/auth/authConfig', () => ({ cognitoClientId: 'client-id' }))

const signoutRedirect = vi.fn()

beforeEach(() => {
    vi.clearAllMocks()
})

afterEach(cleanup)

function renderLayout(session: { groups?: string[] } | null, path = '/') {
    vi.mocked(useAuth).mockReturnValue({
        isAuthenticated: session !== null,
        user: session ? { profile: { 'cognito:groups': session.groups ?? [] } } : null,
        signoutRedirect,
    } as unknown as ReturnType<typeof useAuth>)

    const router = createMemoryRouter(
        [{ element: <AppLayout />, children: [{ path: '*', element: <p>Page content</p> }] }],
        { initialEntries: [path] },
    )
    render(<RouterProvider router={router} />)
}

test('renders the page between the header and the footer', () => {
    renderLayout(null)

    // getBy* throws if the element is missing, so each line is already a check
    expect(screen.getByRole('banner').textContent).toContain('Pictures POV')
    screen.getByText('Page content')
    expect(screen.getByRole('contentinfo').textContent).toContain('Pictures POV')
})

test('a visitor without a session sees no session actions', () => {
    renderLayout(null)

    expect(screen.queryByRole('link', { name: 'Mis eventos' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull()
})

test('a signed-in user signs out from the navigation', () => {
    renderLayout({}, '/my-events/1')

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(signoutRedirect).toHaveBeenCalledWith({
        extraQueryParams: { client_id: 'client-id', logout_uri: `${window.location.origin}/` },
    })
})

test('a signed-in user reaches My events, marked as the current screen', () => {
    renderLayout({}, '/my-events/1')

    const myEvents = screen.getByRole('link', { name: 'Mis eventos' })
    expect(myEvents.getAttribute('href')).toBe('/my-events')
    expect(myEvents.getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('link', { name: 'Administrar' })).toBeNull()
})

test('an administrator also reaches the administration events list', () => {
    renderLayout({ groups: ['admins'] })

    expect(screen.getByRole('link', { name: 'Administrar' }).getAttribute('href')).toBe('/admin/events')
})

// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import RequireAuth from './RequireAuth'

vi.mock('react-oidc-context')

const signinRedirect = vi.fn()
const signinSilent = vi.fn()

beforeEach(() => {
    vi.clearAllMocks()
})

afterEach(cleanup)

function renderPrivatePage(auth: { isLoading?: boolean, isAuthenticated?: boolean, activeNavigator?: string, user?: { refresh_token?: string } | null }) {
    vi.mocked(useAuth).mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        user: null,
        activeNavigator: undefined,
        signinRedirect,
        signinSilent,
        ...auth,
    } as unknown as ReturnType<typeof useAuth>)

    const router = createMemoryRouter(
        [{ element: <RequireAuth />, children: [{ path: '/my-events', element: <p>Private page</p> }] }],
        { initialEntries: ['/my-events'] },
    )
    render(<RouterProvider router={router} />)
}

test('a signed-in user sees the page', () => {
    renderPrivatePage({ isAuthenticated: true, user: { refresh_token: 'r' } })

    screen.getByText('Private page')
    expect(signinRedirect).not.toHaveBeenCalled()
})

test('a user without a session is sent to sign in', async () => {
    renderPrivatePage({ user: null })

    await waitFor(() => expect(signinRedirect).toHaveBeenCalled())
    expect(signinSilent).not.toHaveBeenCalled()
    expect(screen.queryByText('Private page')).toBeNull()
    expect(screen.getByRole('status').textContent).toContain('Iniciando sesión')
})

test('an expired session with a refresh token is renewed instead of signing in again', async () => {
    signinSilent.mockResolvedValue({ access_token: 'new' })

    renderPrivatePage({ user: { refresh_token: 'r' } })

    await waitFor(() => expect(signinSilent).toHaveBeenCalled())
    expect(signinRedirect).not.toHaveBeenCalled()
})

test('a refresh token that no longer works sends the user to sign in', async () => {
    signinSilent.mockResolvedValue(null)

    renderPrivatePage({ user: { refresh_token: 'revoked' } })

    await waitFor(() => expect(signinRedirect).toHaveBeenCalled())
})

test('nothing happens while the session is still loading', () => {
    renderPrivatePage({ isLoading: true })

    expect(signinSilent).not.toHaveBeenCalled()
    expect(signinRedirect).not.toHaveBeenCalled()
})

test('while signing out the user is told so, not sent to sign in', () => {
    renderPrivatePage({ activeNavigator: 'signoutRedirect' })

    expect(screen.getByRole('status').textContent).toContain('Cerrando sesión')
    expect(signinRedirect).not.toHaveBeenCalled()
})

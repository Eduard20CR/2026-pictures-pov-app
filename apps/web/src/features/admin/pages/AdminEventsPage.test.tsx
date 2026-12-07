// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import AdminEventsPage from './AdminEventsPage'
import { useAllEvents } from '../hooks/useAllEvents'

vi.mock('../hooks/useAllEvents')

beforeEach(() => {
    vi.clearAllMocks()

    // Default: page 1 of 2, one event with an organizer and one without
    vi.mocked(useAllEvents).mockReturnValue(
        {
            data: {
                items: [
                    { id: '1', publicCode: 'a', name: 'Navidad', eventDate: '2026-12-25', status: 'OPEN', organizerEmail: 'ana@example.com' },
                    { id: '2', publicCode: 'b', name: 'Boda', eventDate: '2026-12-12', status: 'CLOSED' },
                ],
                page: 0, size: 20, totalItems: 22, totalPages: 2,
            },
            isPending: false,
            isError: false,
        } as unknown as ReturnType<typeof useAllEvents>,
    )
})

afterEach(cleanup)

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/admin/events']}>
            <AdminEventsPage />
        </MemoryRouter>,
    )
}

test('shows each event with its organizer, or "Sin organizador" when it has none', () => {
    renderPage()

    // A list, not a table: it fits a 360 px phone (RNF-USA-02).
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByText('2026-12-25 · ana@example.com')).toBeTruthy()
    expect(screen.getByText('2026-12-12 · Sin organizador')).toBeTruthy()
})

test('shows each status in Spanish', () => {
    renderPage()

    expect(screen.getByText('Abierto')).toBeTruthy()
    expect(screen.getByText('Cerrado')).toBeTruthy()
})

test('"Siguiente" asks for the next page', () => {
    renderPage()

    expect(screen.getByRole('button', { name: 'Anterior' })).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(useAllEvents).toHaveBeenLastCalledWith(1)
})

test('each event name links to its admin page', () => {
    renderPage()

    expect(screen.getByRole('link', { name: /Navidad/ }).getAttribute('href')).toBe('/admin/events/1')
})

test('"Eventos eliminados" links to the deleted events list', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Eventos eliminados' }).getAttribute('href')).toBe('/admin/events/deleted')
})

test('"Usuarios" links to the users list', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Usuarios' }).getAttribute('href')).toBe('/admin/users')
})

test('"Copiar enlace" copies that event\'s public guest link', async () => {
    // Arrange
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    // Act
    renderPage()
    const bodaRow = screen.getByRole('link', { name: /Boda/ }).closest('li') as HTMLElement
    fireEvent.click(within(bodaRow).getByRole('button', { name: 'Copiar enlace' }))

    // Assert
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/events/b`)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enlace copiado' })).toBeTruthy())
    // A button, not inside the row's link
    expect(screen.getByRole('link', { name: /Boda/ }).querySelector('button')).toBeNull()
})

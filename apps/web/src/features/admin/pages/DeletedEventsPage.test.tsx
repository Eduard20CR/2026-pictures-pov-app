// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import DeletedEventsPage from './DeletedEventsPage'
import { useDeletedEvents } from '../hooks/useDeletedEvents'

vi.mock('../hooks/useDeletedEvents')

function mockDeletedEvents(data: unknown) {
    vi.mocked(useDeletedEvents).mockReturnValue(
        { data, isPending: false, isError: false } as unknown as ReturnType<typeof useDeletedEvents>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()

    // Default: page 1 of 2, one deleted event with an organizer and one without
    mockDeletedEvents({
        items: [
            { id: '1', name: 'Navidad', eventDate: '2026-12-25', organizerEmail: 'ana@example.com', deletedAt: '2026-11-20T10:00:00Z' },
            { id: '2', name: 'Boda', eventDate: '2026-12-12', deletedAt: '2026-11-01T10:00:00Z' },
        ],
        page: 0, size: 20, totalItems: 22, totalPages: 2,
    })
})

afterEach(cleanup)

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/admin/events/deleted']}>
            <DeletedEventsPage />
        </MemoryRouter>,
    )
}

test('shows each deleted event with its organizer and deletion date', () => {
    renderPage()

    expect(screen.queryByRole('table')).toBeNull()
    const navidad = screen.getByRole('link', { name: /Navidad/ }).textContent
    expect(navidad).toContain('ana@example.com')
    expect(navidad).toContain(`Eliminado el ${new Date('2026-11-20T10:00:00Z').toLocaleString('es')}`)
    expect(screen.getByRole('link', { name: /Boda/ }).textContent).toContain('Sin organizador')
})

test('each deleted event name links to its admin page', () => {
    renderPage()

    expect(screen.getByRole('link', { name: /Navidad/ }).getAttribute('href')).toBe('/admin/events/1')
})

test('"Siguiente" asks for the next page', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(useDeletedEvents).toHaveBeenLastCalledWith(1)
})

test('says so when no event was deleted', () => {
    mockDeletedEvents({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 })

    renderPage()

    expect(screen.getByText('No hay eventos eliminados.')).toBeTruthy()
})

test('links back to the events list', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/admin/events')
})

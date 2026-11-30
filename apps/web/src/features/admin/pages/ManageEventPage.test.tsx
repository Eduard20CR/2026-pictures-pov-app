// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ManageEventPage from './ManageEventPage'
import { useAdminEvent } from '../hooks/useAdminEvent'
import { useDeleteEvent } from '../hooks/useDeleteEvent'

vi.mock('../hooks/useAdminEvent')
vi.mock('../hooks/useDeleteEvent')

const mutate = vi.fn()

beforeEach(() => {
    vi.clearAllMocks()

    // Default: an Open event with an organizer; the delete succeeds
    vi.mocked(useAdminEvent).mockReturnValue({
        data: { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2099-12-12', status: 'OPEN', organizerEmail: 'ana@example.com' },
        isPending: false,
        isError: false,
    } as unknown as ReturnType<typeof useAdminEvent>)
    mutate.mockImplementation((_id: string, options?: { onSuccess?: () => void }) => options?.onSuccess?.())
    vi.mocked(useDeleteEvent).mockReturnValue(
        { mutate, isPending: false, isError: false } as unknown as ReturnType<typeof useDeleteEvent>,
    )
})

afterEach(cleanup)

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/admin/events/1']}>
            <Routes>
                <Route path="/admin/events/:eventId" element={<ManageEventPage />} />
                <Route path="/admin/events" element={<p>Lista de eventos</p>} />
            </Routes>
        </MemoryRouter>,
    )
}

test('shows the event data', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Boda Ana y Luis' })).toBeTruthy()
    expect(screen.getByText('Abierto')).toBeTruthy()
    expect(screen.getByText('ana@example.com')).toBeTruthy()
})

test('deletes only once the event name is typed, then goes back to the list', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar evento' }))
    const confirm = screen.getByRole('button', { name: 'Eliminar definitivamente' })
    const input = screen.getByLabelText(/Escribe el nombre del evento/)

    fireEvent.change(input, { target: { value: 'Boda Ana' } })
    expect(confirm).toHaveProperty('disabled', true)

    fireEvent.change(input, { target: { value: 'Boda Ana y Luis' } })
    fireEvent.click(confirm)

    expect(mutate).toHaveBeenCalledWith('1', expect.anything())
    expect(screen.getByText('Lista de eventos')).toBeTruthy()
})

test('a missing or deleted event shows "Evento no encontrado"', () => {
    vi.mocked(useAdminEvent).mockReturnValue(
        { data: null, isPending: false, isError: false } as unknown as ReturnType<typeof useAdminEvent>,
    )

    renderPage()

    expect(screen.getByRole('heading', { name: 'Evento no encontrado' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Eliminar evento' })).toBeNull()
})

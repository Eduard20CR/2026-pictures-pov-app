// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import EventSettingsPage from './EventSettingsPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useRenameEvent } from '../hooks/useRenameEvent'
import type { MyEvent } from '../types'
import { ApiError } from '../../../api/ApiError'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useRenameEvent')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null }

function givenEvent(event: MyEvent) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

const rename = vi.fn()

function givenRename(state: Partial<ReturnType<typeof useRenameEvent>>) {
    vi.mocked(useRenameEvent).mockReturnValue(
        { mutate: rename, reset: vi.fn(), isPending: false, isError: false, error: null, ...state } as unknown as ReturnType<typeof useRenameEvent>,
    )
}

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/my-events/1/settings']}>
            <Routes>
                <Route path="/my-events/:id/settings" element={<EventSettingsPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()
    givenEvent(myEvent)
    givenRename({})
})

afterEach(cleanup)

test('as organizer I rename the event and see the new name confirmed', () => {
    rename.mockImplementation((_name: string, options: { onSuccess: () => void }) => options.onSuccess())

    renderPage()
    const input = screen.getByLabelText('Nombre del evento') as HTMLInputElement
    expect(input.value).toBe('Boda Ana y Luis')
    fireEvent.change(input, { target: { value: 'Boda de Ana' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar nombre' }))

    expect(useRenameEvent).toHaveBeenCalledWith('1')
    expect(rename).toHaveBeenCalledWith('Boda de Ana', expect.anything())
    expect(screen.getByRole('status').textContent).toBe('Nombre guardado.')
})

test('says the name could not be saved', () => {
    givenRename({ isError: true })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('No se pudo guardar el nombre. Intenta de nuevo.')
})

test('says to write a name when the server refuses a blank one', () => {
    givenRename({ isError: true, error: new ApiError('VALIDATION_FAILED') })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('Escribe un nombre para el evento.')
})

test('a moderator who opens the link cannot rename the event', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR' })

    renderPage()

    expect(screen.getByText('Solo para el organizador')).toBeTruthy()
    expect(screen.queryByLabelText('Nombre del evento')).toBeNull()
})

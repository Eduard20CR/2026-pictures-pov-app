// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import EventSettingsPage from './EventSettingsPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useEditEvent } from '../hooks/useEditEvent'
import type { MyEvent } from '../types'
import { ApiError } from '../../../api/ApiError'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useEditEvent')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

function givenEvent(event: MyEvent) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

const edit = vi.fn()

function givenEdit(state: Partial<ReturnType<typeof useEditEvent>>) {
    vi.mocked(useEditEvent).mockReturnValue(
        { mutate: edit, reset: vi.fn(), isPending: false, isError: false, error: null, ...state } as unknown as ReturnType<typeof useEditEvent>,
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
    givenEdit({})
})

afterEach(cleanup)

test('as organizer I rename the event and see the new name confirmed', () => {
    edit.mockImplementation((_body: unknown, options: { onSuccess: () => void }) => options.onSuccess())

    renderPage()
    const input = screen.getByLabelText('Nombre del evento') as HTMLInputElement
    expect(input.value).toBe('Boda Ana y Luis')
    fireEvent.change(input, { target: { value: 'Boda de Ana' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar nombre' }))

    expect(useEditEvent).toHaveBeenCalledWith('1')
    expect(edit).toHaveBeenCalledWith({ name: 'Boda de Ana' }, expect.anything())
    expect(screen.getByRole('status').textContent).toBe('Nombre guardado.')
})

test('says the name could not be saved', () => {
    givenEdit({ isError: true })

    renderPage()

    expect(screen.getAllByRole('alert')[0].textContent).toBe('No se pudo guardar el nombre. Intenta de nuevo.')
})

test('says to write a name when the server refuses a blank one', () => {
    givenEdit({ isError: true, error: new ApiError('VALIDATION_FAILED') })

    renderPage()

    expect(screen.getAllByRole('alert')[0].textContent).toBe('Escribe un nombre para el evento.')
})

test('a moderator who opens the link cannot rename the event', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR' })

    renderPage()

    expect(screen.getByText('Solo para el organizador')).toBeTruthy()
    expect(screen.queryByLabelText('Nombre del evento')).toBeNull()
    expect(screen.queryByRole('radiogroup')).toBeNull()
})

test('as organizer I see the palette by name, with the current color checked', () => {
    renderPage()

    const palette = screen.getByRole('radiogroup', { name: 'Color del evento' })
    const options = within(palette).getAllByRole('radio') as HTMLInputElement[]
    expect(options.map((option) => option.labels?.[0].textContent)).toEqual(['Rosa', 'Violeta', 'Verde azulado', 'Naranja', 'Azul', 'Fucsia'])
    expect((screen.getByRole('radio', { name: 'Rosa' }) as HTMLInputElement).checked).toBe(true)
})

test('an event with a color outside the palette shows it as the other color', () => {
    givenEvent({ ...myEvent, color: '#000000' })

    renderPage()

    expect((screen.getAllByRole('radio') as HTMLInputElement[]).some((option) => option.checked)).toBe(false)
    expect((screen.getByLabelText('Otro color') as HTMLInputElement).value).toBe('#000000')
})

test('as organizer I pick any other color and save it', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Otro color'), { target: { value: '#1e3a8a' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar color' }))

    expect(edit).toHaveBeenCalledWith({ color: '#1e3a8a' }, expect.anything())
})

test('a color too light for white text cannot be saved and says why', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Otro color'), { target: { value: '#ffff00' } })

    expect(screen.getByText('Este color no se lee bien con texto blanco. Elige uno más oscuro.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Guardar color' }) as HTMLButtonElement).disabled).toBe(true)
})

test('as organizer I pick a color and see it confirmed', () => {
    edit.mockImplementation((_body: unknown, options: { onSuccess: () => void }) => options.onSuccess())

    renderPage()
    fireEvent.click(screen.getByRole('radio', { name: 'Azul' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar color' }))

    expect(edit).toHaveBeenCalledWith({ color: '#2563EB' }, expect.anything())
    expect(screen.getByRole('status').textContent).toBe('Color guardado.')
})

test('says the color could not be saved', () => {
    givenEdit({ isError: true })

    renderPage()

    expect(screen.getAllByRole('alert')[1].textContent).toBe('No se pudo guardar el color. Intenta de nuevo.')
})

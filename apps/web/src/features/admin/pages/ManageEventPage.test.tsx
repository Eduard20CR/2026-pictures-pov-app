// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ManageEventPage from './ManageEventPage'
import { useAdminEvent } from '../hooks/useAdminEvent'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useChangeEventStatus } from '../hooks/useChangeEventStatus'
import { useEditEvent } from '../hooks/useEditEvent'
import { useReassignEvent } from '../hooks/useReassignEvent'
import { useEventUsage } from '../hooks/useEventUsage'
import { ApiError } from '../../../api/ApiError'
import { downloadEventQrPdf } from '../../../shared/eventQrCode'
import type { ChangeableEventStatus } from '../types'

vi.mock('../hooks/useAdminEvent')
vi.mock('../hooks/useDeleteEvent')
vi.mock('../hooks/useChangeEventStatus')
vi.mock('../hooks/useEditEvent')
vi.mock('../hooks/useReassignEvent')
vi.mock('../hooks/useEventUsage')
// Only the downloads are faked: the QR shown on screen is the real one.
vi.mock('../../../shared/eventQrCode', async (importOriginal) => ({
    ...await importOriginal<typeof import('../../../shared/eventQrCode')>(),
    downloadEventQrPdf: vi.fn(),
}))

const mutate = vi.fn()
const changeStatus = vi.fn()
const editEvent = vi.fn()
const reassignEvent = vi.fn()
const calculateUsage = vi.fn()

function eventUsageReturns(result: { data?: { photoCount: number, totalBytes: number }, isError?: boolean }) {
    vi.mocked(useEventUsage).mockReturnValue(
        { mutate: calculateUsage, isPending: false, isError: false, data: undefined, ...result } as unknown as ReturnType<typeof useEventUsage>,
    )
}

function editEventReturns(result: { isError?: boolean, error?: Error | null }) {
    vi.mocked(useEditEvent).mockReturnValue(
        { mutate: editEvent, isPending: false, isError: false, error: null, ...result } as unknown as ReturnType<typeof useEditEvent>,
    )
}

function reassignEventReturns(result: { isError?: boolean, error?: Error | null }) {
    vi.mocked(useReassignEvent).mockReturnValue(
        { mutate: reassignEvent, isPending: false, isError: false, error: null, ...result } as unknown as ReturnType<typeof useReassignEvent>,
    )
}

function eventWithStatus(status: ChangeableEventStatus) {
    vi.mocked(useAdminEvent).mockReturnValue({
        data: { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2099-12-12', status, organizerEmail: 'ana@example.com', imagesPerUser: 10, expectedGuests: 120 },
        isPending: false,
        isError: false,
    } as unknown as ReturnType<typeof useAdminEvent>)
}

beforeEach(() => {
    vi.clearAllMocks()

    // Default: an Open event with an organizer; the delete and the status change succeed
    eventWithStatus('OPEN')
    changeStatus.mockImplementation(({ status }: { status: ChangeableEventStatus }) => eventWithStatus(status))
    vi.mocked(useChangeEventStatus).mockReturnValue(
        { mutate: changeStatus, isPending: false, isError: false } as unknown as ReturnType<typeof useChangeEventStatus>,
    )
    mutate.mockImplementation((_id: string, options?: { onSuccess?: () => void }) => options?.onSuccess?.())
    vi.mocked(useDeleteEvent).mockReturnValue(
        { mutate, isPending: false, isError: false } as unknown as ReturnType<typeof useDeleteEvent>,
    )
    editEventReturns({})
    reassignEventReturns({})
    eventUsageReturns({})
})

afterEach(cleanup)

function page() {
    return (
        <MemoryRouter initialEntries={['/admin/events/1']}>
            <Routes>
                <Route path="/admin/events/:eventId" element={<ManageEventPage />} />
                <Route path="/admin/events" element={<p>Lista de eventos</p>} />
            </Routes>
        </MemoryRouter>
    )
}

function renderPage() {
    return render(page())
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

test('the delete confirmation opens in a dialog over an inert page, and Cancelar closes it', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar evento' }))

    expect(screen.getByRole('dialog', { name: 'Eliminar evento' })).toBeTruthy()
    expect(screen.getByText('Uso de fotos').closest('[inert]')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mutate).not.toHaveBeenCalled()
})

test('usage is calculated only when the admin asks for it', () => {
    renderPage()

    expect(calculateUsage).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Calcular uso' }))

    expect(calculateUsage).toHaveBeenCalledWith('1')
})

test('a Closed event can calculate its usage too', () => {
    eventWithStatus('CLOSED')

    renderPage()

    expect(screen.getByRole('button', { name: 'Calcular uso' })).toBeTruthy()
})

test('the calculated usage shows the photo count and the readable size', () => {
    eventUsageReturns({ data: { photoCount: 12345, totalBytes: 5_368_709_120 } })

    renderPage()

    expect(screen.getByText('12.345 fotos · 5 GB')).toBeTruthy()
})

test('a failed usage calculation shows an alert', () => {
    eventUsageReturns({ isError: true })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('No se pudo calcular el uso. Intenta de nuevo.')
})

test('a missing event shows "Evento no encontrado"', () => {
    vi.mocked(useAdminEvent).mockReturnValue(
        { data: null, isPending: false, isError: false } as unknown as ReturnType<typeof useAdminEvent>,
    )

    renderPage()

    expect(screen.getByRole('heading', { name: 'Evento no encontrado' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Eliminar evento' })).toBeNull()
})

test('closing an Open event shows it Closed with the option to reopen', () => {
    const { rerender } = renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar subidas' }))
    rerender(page())

    expect(changeStatus).toHaveBeenCalledWith({ eventId: '1', status: 'CLOSED' })
    expect(screen.getByText('Cerrado')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reabrir subidas' })).toBeTruthy()
})

test('a Closed event offers to reopen uploads', () => {
    eventWithStatus('CLOSED')

    renderPage()

    expect(screen.getByText('Cerrado')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reabrir subidas' }))
    expect(changeStatus).toHaveBeenCalledWith({ eventId: '1', status: 'OPEN' })
})

test('a failed status change shows an alert', () => {
    vi.mocked(useChangeEventStatus).mockReturnValue(
        { mutate: changeStatus, isPending: false, isError: true } as unknown as ReturnType<typeof useChangeEventStatus>,
    )

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('No se pudo cambiar el estado. Intenta de nuevo.')
})

test('the edit form starts with the event data and saves the changes', () => {
    renderPage()

    expect(screen.getByLabelText('Nombre')).toHaveProperty('value', 'Boda Ana y Luis')
    expect(screen.getByLabelText('Fecha')).toHaveProperty('value', '2099-12-12')
    expect(screen.getByLabelText('Fotos por dispositivo')).toHaveProperty('value', '10')
    expect(screen.getByLabelText('Invitados esperados')).toHaveProperty('value', '120')

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Boda civil' } })
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2020-01-31' } })
    fireEvent.change(screen.getByLabelText('Fotos por dispositivo'), { target: { value: '25' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(editEvent).toHaveBeenCalledWith({
        eventId: '1',
        body: { name: 'Boda civil', eventDate: '2020-01-31', imagesPerUser: 25, expectedGuests: 120 },
    })
})

test('clearing the expected guests saves them empty', () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Invitados esperados'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(editEvent).toHaveBeenCalledWith(expect.objectContaining({
        body: expect.objectContaining({ expectedGuests: null }),
    }))
})

test('invalid event data shows the error per field', () => {
    editEventReturns({ isError: true, error: new ApiError('VALIDATION_FAILED', { imagesPerUser: 'must be less than or equal to 100' }) })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('must be less than or equal to 100')
})

test('reassigning sends the new organizer email', () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Nuevo correo del organizador'), { target: { value: 'luis@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reasignar' }))

    expect(reassignEvent).toHaveBeenCalledWith({ eventId: '1', organizerEmail: 'luis@example.com' })
})

test('reassigning to a moderator explains to remove them first', () => {
    reassignEventReturns({ isError: true, error: new ApiError('INVITATION_ALREADY_EXISTS') })

    renderPage()

    expect(screen.getByRole('alert').textContent)
        .toBe('Ese correo ya es moderador del evento. Quítalo como moderador antes de reasignar.')
})

function deletedEvent() {
    vi.mocked(useAdminEvent).mockReturnValue({
        data: {
            id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2099-12-12', status: 'DELETED',
            organizerEmail: 'ana@example.com', imagesPerUser: 10, expectedGuests: 120, deletedAt: '2026-11-20T10:00:00Z',
        },
        isPending: false,
        isError: false,
    } as unknown as ReturnType<typeof useAdminEvent>)
}

test('a deleted event shows its data and deletion date', () => {
    deletedEvent()

    renderPage()

    expect(screen.getByText('Eliminado')).toBeTruthy()
    expect(screen.getByText('ana@example.com')).toBeTruthy()
    expect(screen.getByText('10')).toBeTruthy()
    expect(screen.getByText('120')).toBeTruthy()
    expect(screen.getByText(new Date('2026-11-20T10:00:00Z').toLocaleString('es'))).toBeTruthy()
})

test('a deleted event can only be read: no forms or actions', () => {
    deletedEvent()

    renderPage()

    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('textbox')).toHaveLength(0)
})

test('a deleted event links back to the deleted events list', () => {
    deletedEvent()

    renderPage()

    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/admin/events/deleted')
})

test('copies the public guest link, the same one the organizer copies', async () => {
    // Arrange
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    // Act
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

    // Assert
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/events/a`)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enlace copiado' })).toBeTruthy())
})

test('a clipboard that cannot be written shows "No se pudo copiar"', async () => {
    // Arrange
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })

    // Act
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

    // Assert
    await waitFor(() => expect(screen.getByRole('button', { name: 'No se pudo copiar' })).toBeTruthy())
})

test('"Mostrar QR" shows the QR of the guest link large, as for the organizer', () => {
    // Act
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar QR' }))

    // Assert
    const dialog = screen.getByRole('dialog', { name: 'Boda Ana y Luis' })
    expect(within(dialog).getByRole('img', { name: `Código QR de ${window.location.origin}/events/a` })).toBeTruthy()
})

test('downloads the same QR PDF the organizer gets', () => {
    // Act
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar QR (PDF)' }))

    // Assert
    expect(downloadEventQrPdf).toHaveBeenCalledWith(`${window.location.origin}/events/a`, 'Boda Ana y Luis', 'qr-a.pdf')
})

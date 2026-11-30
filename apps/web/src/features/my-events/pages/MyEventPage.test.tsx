// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import MyEventPage from './MyEventPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useInviteModerator } from '../hooks/useInviteModerator'
import { useRenameEvent } from '../hooks/useRenameEvent'
import type { Invitation, MyEvent, ZipExport } from '../types'
import { downloadEventQrPdf, downloadEventQrPng } from '../qr/eventQrCode'
import { useZipExport } from '../hooks/useZipExport'
import { useRequestZipExport } from '../hooks/useRequestZipExport'
import { ApiError } from '../../../api/ApiError'
import { useModerators } from '../hooks/useModerators'
import { useRemoveModerator } from '../hooks/useRemoveModerator'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useInviteModerator')
vi.mock('../hooks/useRenameEvent')
vi.mock('../qr/eventQrCode')
vi.mock('../hooks/useZipExport')
vi.mock('../hooks/useRequestZipExport')
vi.mock('../hooks/useModerators')
vi.mock('../hooks/useRemoveModerator')

const mutate = vi.fn()

function givenInvite(state: Partial<ReturnType<typeof useInviteModerator>>) {
    vi.mocked(useInviteModerator).mockReturnValue(
        { mutate, isPending: false, isError: false, error: null, data: undefined, ...state } as unknown as ReturnType<typeof useInviteModerator>,
    )
}

const rename = vi.fn()

function givenRename(state: Partial<ReturnType<typeof useRenameEvent>>) {
    vi.mocked(useRenameEvent).mockReturnValue(
        { mutate: rename, reset: vi.fn(), isPending: false, isError: false, error: null, ...state } as unknown as ReturnType<typeof useRenameEvent>,
    )
}

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null }

function givenEvent(event: MyEvent | null) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/my-events/1']}>
            <Routes>
                <Route path="/my-events/:id" element={<MyEventPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

const requestZip = vi.fn()
const refetchZip = vi.fn()
const assign = vi.fn()
const OLD_LINK = 'https://s3/zips/9.zip?X-Amz-Signature=old'
const NEW_LINK = 'https://s3/zips/9.zip?X-Amz-Signature=new'

function givenZip(zip: ZipExport | null) {
    vi.mocked(useZipExport).mockReturnValue(
        { data: zip, isPending: false, isError: false, refetch: refetchZip } as unknown as ReturnType<typeof useZipExport>,
    )
}

function availableZip(downloadUrl: string, generationsLeftToday = 2): ZipExport {
    return {
        status: 'AVAILABLE', requestedAt: '2026-11-25T10:00:00Z', imageCount: 12, sizeBytes: 3_400_000, downloadUrl,
        generationsLeftToday, generationsPerDay: 3,
    }
}

function givenZipRequest(state: Partial<ReturnType<typeof useRequestZipExport>>) {
    vi.mocked(useRequestZipExport).mockReturnValue(
        { mutate: requestZip, isPending: false, isError: false, error: null, ...state } as unknown as ReturnType<typeof useRequestZipExport>,
    )
}

const removeModerator = vi.fn()

function givenModerators(moderators: Invitation[]) {
    vi.mocked(useModerators).mockReturnValue(
        { data: moderators, isPending: false, isError: false } as unknown as ReturnType<typeof useModerators>,
    )
}

function givenRemoval(state: Partial<ReturnType<typeof useRemoveModerator>>) {
    vi.mocked(useRemoveModerator).mockReturnValue(
        { mutate: removeModerator, isPending: false, isError: false, ...state } as unknown as ReturnType<typeof useRemoveModerator>,
    )
}

const beto: Invitation = { id: '7', email: 'beto@example.com', role: 'MODERATOR', status: 'ACCEPTED' }
const carla: Invitation = { id: '8', email: 'carla@example.com', role: 'MODERATOR', status: 'PENDING' }

beforeEach(() => {
    vi.clearAllMocks()
    givenInvite({})
    givenModerators([])
    givenRemoval({})
    givenRename({})
    givenZip(null)
    givenZipRequest({})
    vi.stubGlobal('location', { ...window.location, assign })
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('shows the event name, date, status and my role in Spanish', () => {
    givenEvent({ id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'CLOSED', role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null })

    renderPage()

    expect(useMyEvent).toHaveBeenCalledWith('1')
    expect(screen.getByRole('heading', { name: 'Boda Ana y Luis' })).toBeTruthy()
    expect(screen.getByText('2026-12-12')).toBeTruthy()
    expect(screen.getByText('Cerrado')).toBeTruthy()
    expect(screen.getByText('Moderador')).toBeTruthy()
})

test('shows the photo limit per device and the expected guests the administrator set', () => {
    givenEvent({ ...myEvent, imagesPerUser: 25, expectedGuests: 120 })

    renderPage()

    expect(screen.getByText('25')).toBeTruthy()
    expect(screen.getByText('120')).toBeTruthy()
})

test('says when the expected guests are not set', () => {
    givenEvent({ ...myEvent, expectedGuests: null })

    renderPage()

    expect(screen.getByText('Sin definir')).toBeTruthy()
})

test('says the event was not found when I cannot reach it', () => {
    givenEvent(null)

    renderPage()

    expect(screen.getByText('Evento no encontrado')).toBeTruthy()
})

test('as organizer I invite a moderator by email', () => {
    givenEvent(myEvent)

    renderPage()
    fireEvent.change(screen.getByLabelText('Correo del moderador'), { target: { value: 'beto@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Invitar moderador' }))

    expect(useInviteModerator).toHaveBeenCalledWith('1')
    expect(mutate).toHaveBeenCalledWith('beto@example.com', expect.anything())
})

test('says the invitation is pending once created', () => {
    givenEvent(myEvent)
    givenInvite({ data: { id: '9', email: 'beto@example.com', role: 'MODERATOR', status: 'PENDING' } })

    renderPage()

    expect(screen.getByRole('status').textContent).toContain('beto@example.com')
})

test('says the email already has an invitation', () => {
    givenEvent(myEvent)
    givenInvite({ isError: true, error: new ApiError('INVITATION_ALREADY_EXISTS') })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('Ese correo ya tiene una invitación a este evento.')
})

test('a moderator does not see the invite form', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null })

    renderPage()

    expect(screen.queryByRole('button', { name: 'Invitar moderador' })).toBeNull()
})

test.each(['OWNER', 'MODERATOR'] as const)('as %s I copy the public event link', async (role) => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    givenEvent({ ...myEvent, role })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/events/a`)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enlace copiado' })).toBeTruthy())
})

test.each(['OWNER', 'MODERATOR'] as const)('as %s I download the event QR code as PNG and PDF', (role) => {
    givenEvent({ ...myEvent, role })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar QR (PNG)' }))
    fireEvent.click(screen.getByRole('button', { name: 'Descargar QR (PDF)' }))

    const link = `${window.location.origin}/events/a`
    expect(downloadEventQrPng).toHaveBeenCalledWith(link, 'qr-a.png')
    expect(downloadEventQrPdf).toHaveBeenCalledWith(link, 'Boda Ana y Luis', 'qr-a.pdf')
})

test.each(['OWNER', 'MODERATOR'] as const)('as %s I open the review of the event photos', (role) => {
    givenEvent({ ...myEvent, role })

    renderPage()

    expect(screen.getByRole('link', { name: 'Revisar fotos' }).getAttribute('href')).toBe('/my-events/1/review')
})

test('as organizer I request the ZIP of all the photos', () => {
    givenEvent(myEvent)

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Generar ZIP' }))

    expect(useZipExport).toHaveBeenCalledWith('1')
    expect(useRequestZipExport).toHaveBeenCalledWith('1')
    expect(requestZip).toHaveBeenCalled()
})

test('a ZIP in progress says so and cannot be requested again', () => {
    givenEvent(myEvent)
    givenZip({ status: 'IN_PROGRESS', requestedAt: '2026-11-25T10:00:00Z', generationsLeftToday: 2, generationsPerDay: 3 })

    renderPage()

    expect(screen.getByText(/ZIP en preparación/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Generar ZIP' })).toBeNull()
})

test('an available ZIP downloads with a link signed at click time', async () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK))
    refetchZip.mockResolvedValue({ data: availableZip(NEW_LINK), isError: false })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(assign).toHaveBeenCalledWith(NEW_LINK))
    expect(screen.getByText(/12 fotos/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Generar ZIP de nuevo' })).toBeTruthy()
})

test('a ZIP no longer available is not downloaded', async () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK))
    refetchZip.mockResolvedValue({ data: null, isError: false })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(refetchZip).toHaveBeenCalled())
    expect(assign).not.toHaveBeenCalled()
})

test('when the ZIP cannot be read again, its old link is not used', async () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK))
    // A failed refetch keeps the previous data.
    refetchZip.mockResolvedValue({ data: availableZip(OLD_LINK), isError: true })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(refetchZip).toHaveBeenCalled())
    expect(assign).not.toHaveBeenCalled()
})

test('a failed ZIP says so and can be requested again', () => {
    givenEvent(myEvent)
    givenZip({ status: 'FAILED', requestedAt: '2026-11-25T10:00:00Z', generationsLeftToday: 2, generationsPerDay: 3 })

    renderPage()

    expect(screen.getByText(/No se pudo generar el ZIP/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Generar ZIP de nuevo' })).toBeTruthy()
})

test('says the event has no photos to put in the ZIP yet', () => {
    givenEvent(myEvent)
    givenZipRequest({ isError: true, error: new ApiError('NO_PHOTOS_TO_EXPORT') })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('El evento aún no tiene fotos para descargar.')
})

test('says how many ZIP generations are left today', () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK, 2))

    renderPage()

    expect(screen.getByText('Te quedan 2 de 3 generaciones de ZIP hoy.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Generar ZIP de nuevo' }) as HTMLButtonElement).disabled).toBe(false)
})

test('with no generation left today, says to wait until tomorrow and cannot request', () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK, 0))

    renderPage()

    expect(screen.getByText('Ya usaste las 3 generaciones de ZIP de hoy. Podrás generar otro mañana.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Generar ZIP de nuevo' }) as HTMLButtonElement).disabled).toBe(true)
})

test('when the server refuses for the daily limit, says to wait until tomorrow', () => {
    givenEvent(myEvent)
    givenZip(availableZip(OLD_LINK))
    givenZipRequest({ isError: true, error: new ApiError('ZIP_LIMIT_REACHED') })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('Ya usaste las generaciones de ZIP de hoy. Podrás generar otro mañana.')
})

test('a moderator does not see the ZIP and never asks for it', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null })

    renderPage()

    expect(screen.queryByRole('button', { name: 'Generar ZIP' })).toBeNull()
    expect(useZipExport).not.toHaveBeenCalled()
})

test('as organizer I edit the event name next to the title and accept it', () => {
    givenEvent(myEvent)
    rename.mockImplementation((_name: string, options: { onSuccess: () => void }) => options.onSuccess())

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Editar nombre' }))
    const input = screen.getByLabelText('Nombre del evento') as HTMLInputElement
    expect(input.value).toBe('Boda Ana y Luis')
    fireEvent.change(input, { target: { value: 'Boda de Ana' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }))

    expect(useRenameEvent).toHaveBeenCalledWith('1')
    expect(rename).toHaveBeenCalledWith('Boda de Ana', expect.anything())
    expect(screen.queryByLabelText('Nombre del evento')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Boda Ana y Luis' })).toBeTruthy()
})

test('cancelling the name edit shows the title again and saves nothing', () => {
    givenEvent(myEvent)

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Editar nombre' }))
    fireEvent.change(screen.getByLabelText('Nombre del evento'), { target: { value: 'Boda de Ana' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(rename).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('Nombre del evento')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Boda Ana y Luis' })).toBeTruthy()
})

test('says the name could not be saved', () => {
    givenEvent(myEvent)
    givenRename({ isError: true })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Editar nombre' }))

    expect(screen.getByRole('alert').textContent).toBe('No se pudo guardar el nombre. Intenta de nuevo.')
})

test('says to write a name when the server refuses a blank one', () => {
    givenEvent(myEvent)
    givenRename({ isError: true, error: new ApiError('VALIDATION_FAILED') })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Editar nombre' }))

    expect(screen.getByRole('alert').textContent).toBe('Escribe un nombre para el evento.')
})

test('a moderator cannot edit the event name', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null })

    renderPage()

    expect(screen.queryByRole('button', { name: 'Editar nombre' })).toBeNull()
})

test('as organizer I see each moderator and pending invitation with its status', () => {
    givenEvent(myEvent)
    givenModerators([beto, carla])

    renderPage()

    expect(useModerators).toHaveBeenCalledWith('1')
    const items = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(items[0]).toContain('beto@example.com')
    expect(items[0]).toContain('Aceptada')
    expect(items[1]).toContain('carla@example.com')
    expect(items[1]).toContain('Pendiente')
})

test('as organizer I remove a moderator after confirming', () => {
    givenEvent(myEvent)
    givenModerators([beto])
    const confirm = vi.fn().mockReturnValue(true)
    vi.stubGlobal('confirm', confirm)

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Quitar beto@example.com' }))

    expect(confirm).toHaveBeenCalledOnce()
    expect(useRemoveModerator).toHaveBeenCalledWith('1')
    expect(removeModerator).toHaveBeenCalledWith('7')
})

test('nothing is removed when the organizer does not confirm', () => {
    givenEvent(myEvent)
    givenModerators([beto])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Quitar beto@example.com' }))

    expect(removeModerator).not.toHaveBeenCalled()
})

test('says the moderator could not be removed', () => {
    givenEvent(myEvent)
    givenModerators([beto])
    givenRemoval({ isError: true })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('No se pudo quitar al moderador. Intenta de nuevo.')
})

test('a moderator does not see the moderators and never asks for them', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null })

    renderPage()

    expect(screen.queryByRole('heading', { name: 'Moderadores' })).toBeNull()
    expect(useModerators).not.toHaveBeenCalled()
})

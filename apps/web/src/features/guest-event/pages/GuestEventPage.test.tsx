// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import GuestEventPage from './GuestEventPage'
import { ApiError } from '../../../api/ApiError'
import { createPresignedUpload } from '../api/createPresignedUpload'
import { getGuestBan } from '../api/getGuestBan'
import { getGuestName } from '../api/getGuestName'
import { saveGuestName } from '../api/saveGuestName'
import { UploadError } from '../api/UploadError'
import { uploadPhotoToS3 } from '../api/uploadPhotoToS3'
import { useGuestEvent } from '../hooks/useGuestEvent'
import { useUploadQuota } from '../hooks/useUploadQuota'

vi.mock('../hooks/useGuestEvent')
vi.mock('../hooks/useUploadQuota')
vi.mock('../api/createPresignedUpload')
vi.mock('../api/uploadPhotoToS3')
vi.mock('../api/getGuestName')
vi.mock('../api/getGuestBan')
vi.mock('../api/saveGuestName')

beforeEach(() => {
    vi.clearAllMocks()

    // Default: the guest gave their name, has quota left and every upload succeeds
    vi.mocked(getGuestName).mockResolvedValue({ name: 'Ana' })
    vi.mocked(getGuestBan).mockResolvedValue({ banned: false })
    vi.mocked(useUploadQuota).mockReturnValue(
        { data: { limit: 10, used: 3, remaining: 7 } } as unknown as ReturnType<typeof useUploadQuota>,
    )
    vi.mocked(createPresignedUpload).mockResolvedValue({
        imageId: 'img-1',
        uploadUrl: 'https://s3.example/upload',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    })
    vi.mocked(uploadPhotoToS3).mockResolvedValue(undefined)
})

afterEach(cleanup)

function renderPage() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={['/events/abc']}>
                <Routes>
                    <Route path="/events/:publicCode" element={<GuestEventPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>,
    )
}

function mockActiveEvent() {
    vi.mocked(useGuestEvent).mockReturnValue(
        {
            data: { publicCode: 'abc', name: 'Birthday', color: '#000000', eventDate: '2001-11-20', imagesPerUser: 10 },
            isPending: false,
            error: null,
        } as unknown as ReturnType<typeof useGuestEvent>,
    )
}

function photo(name: string) {
    return new File(['content'], name, { type: 'image/jpeg' })
}

function acceptTerms(dialog: HTMLElement) {
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /Acepto los términos de uso/ }))
}

test('shows "Evento no encontrado" when the event does not exist', () => {
    vi.mocked(useGuestEvent).mockReturnValue(
        { data: null, isPending: false, error: null } as unknown as ReturnType<typeof useGuestEvent>,
    )

    renderPage()

    expect(screen.getByText('Evento no encontrado')).toBeDefined()
})

test('shows "Este evento ya cerró" when the event is closed', () => {
    vi.mocked(useGuestEvent).mockReturnValue(
        { data: 'closed', isPending: false, error: null } as unknown as ReturnType<typeof useGuestEvent>,
    )

    renderPage()

    expect(screen.getByText('Este evento ya cerró')).toBeDefined()
})

test('shows the event and the quota when the event exists', () => {
    mockActiveEvent()

    renderPage()

    expect(screen.getByText('Birthday')).toBeDefined()
    expect(screen.getByText('Te quedan 7 de 10 fotos.')).toBeDefined()
})

test('shows "Cargando..." while loading', () => {
    vi.mocked(useGuestEvent).mockReturnValue(
        { data: undefined, isPending: true, error: null } as unknown as ReturnType<typeof useGuestEvent>,
    )

    renderPage()

    expect(screen.getByText('Cargando...')).toBeDefined()
})

test('shows an error message when loading fails', () => {
    vi.mocked(useGuestEvent).mockReturnValue(
        { data: undefined, isPending: false, error: new Error('HTTP 500') } as unknown as ReturnType<typeof useGuestEvent>,
    )

    renderPage()

    expect(screen.getByText(/No pudimos cargar el evento/)).toBeDefined()
})

test('shows an error when the photo is larger than 20 MB', async () => {
    // Arrange: an active event, and the backend rejects the upload because of its size
    mockActiveEvent()
    vi.mocked(createPresignedUpload).mockRejectedValue(new UploadError('FILE_TOO_LARGE'))

    // Act: the guest takes a photo
    renderPage()
    const camera = screen.getByLabelText('Tomar foto')
    fireEvent.change(camera, { target: { files: [photo('a.jpg')] } })

    // Assert: the guest sees the error message under the photo
    expect(await screen.findByText('La foto pesa más de 20 MB.')).toBeDefined()
})

test('shows "Lista ✓" when the photo uploads successfully', async () => {
    // Arrange: an active event; beforeEach already makes every upload succeed
    mockActiveEvent()

    // Act: the guest takes a photo
    renderPage()
    const camera = screen.getByLabelText('Tomar foto')
    fireEvent.change(camera, { target: { files: [photo('a.jpg')] } })

    // Assert: the photo's row says it is done
    expect(await screen.findByText('Lista ✓')).toBeDefined()
})

test('disables the camera button when the guest has no photos left', () => {
    // Arrange: an active event, and the guest has used the whole quota
    mockActiveEvent()
    vi.mocked(useUploadQuota).mockReturnValue(
        { data: { limit: 10, used: 10, remaining: 0 } } as unknown as ReturnType<typeof useUploadQuota>,
    )

    // Act
    renderPage()

    // Assert: the guest cannot take photos
    expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(true)
})


test('retries a failed upload reusing the same upload URL', async () => {
    // Arrange: an active event; the first upload to S3 fails, the second succeeds
    mockActiveEvent()
    vi.mocked(uploadPhotoToS3).mockRejectedValueOnce(new UploadError('S3_UPLOAD_FAILED'))

    // Act: the guest picks a photo, waits for the retry button and taps it
    renderPage()
    const camera = screen.getByLabelText('Tomar foto')
    fireEvent.change(camera, { target: { files: [photo('a.jpg')] } })
    fireEvent.click(await screen.findByText('Reintentar'))

    // Assert: the photo is done, with one upload URL (one quota slot) and two uploads
    expect(await screen.findByText('Lista ✓')).toBeDefined()
    expect(createPresignedUpload).toHaveBeenCalledTimes(1)
    expect(uploadPhotoToS3).toHaveBeenCalledTimes(2)
})

test('shows the status of each photo when several are uploaded', async () => {
    // Arrange: an active event; the first upload to S3 fails, the second succeeds
    mockActiveEvent()
    vi.mocked(uploadPhotoToS3).mockRejectedValueOnce(new UploadError('S3_UPLOAD_FAILED'))

    // Act: the guest takes one photo, then another once the first one failed
    renderPage()
    const camera = screen.getByLabelText('Tomar foto') as HTMLInputElement
    fireEvent.change(camera, { target: { files: [photo('a.jpg')] } })
    expect(await screen.findByText('Falló')).toBeDefined()
    fireEvent.change(camera, { target: { files: [photo('b.jpg')] } })

    // Assert: each photo shows its own status
    expect(screen.getByText('Falló')).toBeDefined()
    expect(await screen.findByText('Lista ✓')).toBeDefined()
    expect(createPresignedUpload).toHaveBeenCalledTimes(2)
    expect(uploadPhotoToS3).toHaveBeenCalledTimes(2)
})

test('asks a guest without a name for it before they can upload', async () => {
    // Arrange: an active event, and this device gave no name yet
    mockActiveEvent()
    vi.mocked(getGuestName).mockResolvedValue({ name: null })
    vi.mocked(saveGuestName).mockResolvedValue({ name: 'María' })

    // Act: the guest types their name, accepts the terms and saves
    renderPage()
    const dialog = await screen.findByRole('dialog', { name: '¿Cómo te llamas?' })
    expect(within(dialog).queryByText('Cancelar')).toBeNull()
    expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(true)
    fireEvent.change(within(dialog).getByLabelText('Tu nombre'), { target: { value: 'María' } })
    acceptTerms(dialog)
    fireEvent.click(within(dialog).getByText('Continuar'))

    // Assert: the dialog closes and the page shows the name
    expect(await screen.findByText('Subes fotos como María')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(saveGuestName).toHaveBeenCalledWith('abc', 'María')
    expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(false)
})

test('a guest without a name cannot continue until they accept the terms of use', async () => {
    // Arrange: an active event, and this device gave no name yet
    mockActiveEvent()
    vi.mocked(getGuestName).mockResolvedValue({ name: null })

    // Act: the guest types their name but has not checked the box yet
    renderPage()
    const dialog = await screen.findByRole('dialog', { name: '¿Cómo te llamas?' })
    fireEvent.change(within(dialog).getByLabelText('Tu nombre'), { target: { value: 'María' } })

    // Assert
    expect((within(dialog).getByText('Continuar') as HTMLButtonElement).disabled).toBe(true)
})

test('the terms of use and the privacy notice open in a new tab from the name dialog', async () => {
    // Arrange: an active event, and this device gave no name yet
    mockActiveEvent()
    vi.mocked(getGuestName).mockResolvedValue({ name: null })

    // Act
    renderPage()
    const dialog = await screen.findByRole('dialog', { name: '¿Cómo te llamas?' })

    // Assert: a new tab keeps the guest's place on the event page
    const terms = within(dialog).getByRole('link', { name: 'términos de uso' })
    const privacy = within(dialog).getByRole('link', { name: 'aviso de privacidad' })
    expect(terms.getAttribute('href')).toBe('/terms')
    expect(privacy.getAttribute('href')).toBe('/privacy')
    expect(terms.getAttribute('target')).toBe('_blank')
    expect(privacy.getAttribute('target')).toBe('_blank')
})

test('does not ask a guest who already gave their name', async () => {
    // Arrange: beforeEach gives this device the name Ana
    mockActiveEvent()

    // Act
    renderPage()

    // Assert
    expect(await screen.findByText('Subes fotos como Ana')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
})

test('lets the guest change their name', async () => {
    // Arrange
    mockActiveEvent()
    vi.mocked(saveGuestName).mockResolvedValue({ name: 'Anita' })

    // Act: the guest opens "Cambiar nombre", sees their name and saves a new one
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Cambiar nombre' }))
    const dialog = screen.getByRole('dialog')
    const input = within(dialog).getByLabelText('Tu nombre') as HTMLInputElement
    expect(input.value).toBe('Ana')
    expect(within(dialog).queryByRole('checkbox')).toBeNull()
    fireEvent.change(input, { target: { value: 'Anita' } })
    fireEvent.click(within(dialog).getByText('Continuar'))

    // Assert
    expect(await screen.findByText('Subes fotos como Anita')).toBeDefined()
})

test('the guest can cancel changing their name', async () => {
    // Arrange
    mockActiveEvent()

    // Act
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Cambiar nombre' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByText('Cancelar'))

    // Assert
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Subes fotos como Ana')).toBeDefined()
    expect(saveGuestName).not.toHaveBeenCalled()
})

test('shows an error when the server rejects the name', async () => {
    // Arrange
    mockActiveEvent()
    vi.mocked(getGuestName).mockResolvedValue({ name: null })
    vi.mocked(saveGuestName).mockRejectedValue(new ApiError('VALIDATION_FAILED'))

    // Act
    renderPage()
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Tu nombre'), { target: { value: 'x' } })
    acceptTerms(dialog)
    fireEvent.click(within(dialog).getByText('Continuar'))

    // Assert: the dialog stays open with the message
    expect(await within(dialog).findByRole('alert')).toHaveProperty('textContent', 'Escribe un nombre de hasta 40 caracteres.')
})

test('asks for the name when it cannot be loaded', async () => {
    // Arrange: an active event, and the name lookup fails
    mockActiveEvent()
    vi.mocked(getGuestName).mockRejectedValue(new ApiError('HTTP_500'))

    // Act
    renderPage()

    // Assert: the guest still gets the dialog instead of a page they cannot use
    expect(await screen.findByRole('dialog', { name: '¿Cómo te llamas?' })).toBeDefined()
})

test('tells a banned device it can no longer upload and disables the camera button', async () => {
    // Arrange: an active event, and the organizer banned this device
    mockActiveEvent()
    vi.mocked(getGuestBan).mockResolvedValue({ banned: true })

    // Act
    renderPage()

    // Assert: the guest sees why, no quota, and cannot pick photos
    expect((await screen.findByRole('alert')).textContent).toBe('Ya no puedes subir fotos a este evento.')
    expect(screen.queryByText('Te quedan 7 de 10 fotos.')).toBeNull()
    expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(true)
})

test('an upload refused because the device was just banned says so and offers no retry', async () => {
    // Arrange: the ban lands after the page loaded, so the upload is refused
    mockActiveEvent()
    vi.mocked(getGuestBan).mockResolvedValueOnce({ banned: false }).mockResolvedValue({ banned: true })
    vi.mocked(createPresignedUpload).mockRejectedValue(new UploadError('GUEST_BANNED'))

    // Act: the guest picks a photo
    renderPage()
    await waitFor(() => expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(false))
    fireEvent.change(screen.getByLabelText('Tomar foto'), { target: { files: [photo('a.jpg')] } })

    // Assert: the same message under the photo and on the page, no retry, and no more picking
    await waitFor(() => expect(screen.getAllByText('Ya no puedes subir fotos a este evento.')).toHaveLength(2))
    expect(screen.queryByText('Reintentar')).toBeNull()
    expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(true)
})

test('an unbanned device uploads again up to its remaining quota after reloading', async () => {
    // Arrange: the ban was lifted; the guest still has 7 of 10 photos left
    mockActiveEvent()
    vi.mocked(getGuestBan).mockResolvedValue({ banned: false })

    // Act
    renderPage()

    // Assert: no ban message, the quota shows and the guest can pick photos
    await waitFor(() => expect((screen.getByLabelText('Tomar foto') as HTMLInputElement).disabled).toBe(false))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('Te quedan 7 de 10 fotos.')).toBeDefined()
})

test('links to the privacy notice', () => {
    mockActiveEvent()

    renderPage()

    expect(screen.getByRole('link', { name: 'Acerca de la privacidad' }).getAttribute('href')).toBe('/privacy')
})

test('paints the page with the event color', () => {
    // Arrange: mockActiveEvent gives the event the color #000000
    mockActiveEvent()

    // Act
    renderPage()

    // Assert: the event color replaces the app accent around the page
    const scope = screen.getByRole('heading', { name: 'Birthday' }).closest<HTMLElement>('[style]')
    expect(scope?.style.getPropertyValue('--accent')).toBe('#000000')
})

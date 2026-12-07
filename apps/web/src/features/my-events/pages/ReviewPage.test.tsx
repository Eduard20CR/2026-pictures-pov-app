// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useAuth } from 'react-oidc-context'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ReviewPage from './ReviewPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useReviewImages } from '../hooks/useReviewImages'
import { useEventGuests } from '../hooks/useEventGuests'
import { getImageDownloadUrl } from '../api/getImageDownloadUrl'
import { setImageHidden } from '../api/setImageHidden'
import { deleteImage } from '../api/deleteImage'
import { getImageViewUrl } from '../api/getImageViewUrl'
import { setGuestBanned } from '../api/setGuestBanned'
import { hideGuestImages } from '../api/hideGuestImages'
import type { EventGuest, MyEvent, ReviewImage, ZipExport } from '../types'
import { useZipExport } from '../hooks/useZipExport'
import { useRequestZipExport } from '../hooks/useRequestZipExport'
import { ApiError } from '../../../api/ApiError'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useReviewImages')
vi.mock('../hooks/useEventGuests')
vi.mock('../api/getImageDownloadUrl')
vi.mock('../api/setImageHidden')
vi.mock('../api/deleteImage')
vi.mock('../api/getImageViewUrl')
vi.mock('../api/setGuestBanned')
vi.mock('../api/hideGuestImages')
vi.mock('react-oidc-context')
vi.mock('../hooks/useZipExport')
vi.mock('../hooks/useRequestZipExport')

const fetchNextPage = vi.fn()

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

function photo(id: string, overrides: Partial<ReviewImage> = {}): ReviewImage {
    return { id, thumbnailUrl: `https://s3.example/thumbs/${id}.webp?sig`, hidden: false, createdAt: '2026-12-12T18:00:00Z', guestName: null, ...overrides }
}

function givenEvent(event: MyEvent | null) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

function givenPhotos(pages: ReviewImage[][], state: Partial<ReturnType<typeof useReviewImages>> = {}) {
    vi.mocked(useReviewImages).mockReturnValue({
        data: { pages: pages.map((items) => ({ items, nextCursor: null })), pageParams: [] },
        isPending: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage,
        ...state,
    } as unknown as ReturnType<typeof useReviewImages>)
}

function givenGuests(guests: EventGuest[]) {
    vi.mocked(useEventGuests).mockReturnValue(
        { data: guests, isPending: false, isError: false } as unknown as ReturnType<typeof useEventGuests>,
    )
}

/** Each guest's expanded group gets its own photos; All gets none. */
function givenGuestPhotos(byGuest: Record<string, ReviewImage[]>) {
    vi.mocked(useReviewImages).mockImplementation((_eventId, guestId) => ({
        data: { pages: [{ items: guestId ? byGuest[guestId] ?? [] : [], nextCursor: null }], pageParams: [] },
        isPending: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage,
    }) as unknown as ReturnType<typeof useReviewImages>)
}

const ana: EventGuest = { guestId: 'g1', name: 'Ana', photoCount: 2, banned: false }
const pedro: EventGuest = { guestId: 'g2', name: 'Pedro', photoCount: 1, banned: false }

function renderPage(path = '/my-events/1/review') {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
    render(
        <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/my-events/:id/review" element={<ReviewPage />} />
            </Routes>
        </MemoryRouter>
        </QueryClientProvider>,
    )
    return queryClient
}

const assign = vi.fn()
const requestZip = vi.fn()
const refetchZip = vi.fn()
const OLD_LINK = 'https://s3/zips/9.zip?X-Amz-Signature=old'
const NEW_LINK = 'https://s3/zips/9.zip?X-Amz-Signature=new'
const organizerEvent: MyEvent = { ...myEvent, role: 'OWNER' }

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

/** As organizer, opens the dialog to download every photo. */
function openZip() {
    fireEvent.click(screen.getByRole('button', { name: 'Descargar todas' }))
    return screen.getByRole('dialog', { name: 'Descargar todas las fotos' })
}

beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('location', { ...window.location, assign })
    vi.mocked(useAuth).mockReturnValue({ user: { access_token: 'token', profile: { sub: 'u1' } } } as unknown as ReturnType<typeof useAuth>)
    givenEvent(myEvent)
    givenPhotos([])
    givenGuests([])
    givenZip(null)
    givenZipRequest({})
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('shows every photo of the event as a thumbnail, across pages', () => {
    givenPhotos([[photo('p1'), photo('p2')], [photo('p3')]])

    renderPage()

    expect(useReviewImages).toHaveBeenCalledWith('1', undefined)
    expect(screen.getByRole('heading', { name: 'Fotos' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/my-events/1')
    const images = screen.getAllByRole('img')
    expect(images.map((img) => img.getAttribute('src'))).toEqual([
        'https://s3.example/thumbs/p1.webp?sig',
        'https://s3.example/thumbs/p2.webp?sig',
        'https://s3.example/thumbs/p3.webp?sig',
    ])
})

test('shows a placeholder while a photo has no thumbnail yet', () => {
    givenPhotos([[photo('p1', { thumbnailUrl: null })]])

    renderPage()

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('Procesando foto')).toBeTruthy()
})

test('says the event has no photos yet', () => {
    renderPage()

    expect(screen.getByText('Este evento aún no tiene fotos.')).toBeTruthy()
})

test('loads the next page of photos when I ask for more', () => {
    givenPhotos([[photo('p1')]], { hasNextPage: true })

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Cargar más fotos' }))

    expect(fetchNextPage).toHaveBeenCalledOnce()
})

test('does not offer more photos on the last page', () => {
    givenPhotos([[photo('p1')]], { hasNextPage: false })

    renderPage()

    expect(screen.queryByRole('button', { name: 'Cargar más fotos' })).toBeNull()
})

test('marks hidden photos clearly, with text and not by color alone', () => {
    givenPhotos([[photo('visible'), photo('hidden', { hidden: true })]])

    renderPage()

    const [visible, hidden] = screen.getAllByRole('listitem')
    expect(within(hidden).getByText('Oculta')).toBeTruthy()
    expect(within(visible).queryByText('Oculta')).toBeNull()
})

test('says the event was not found when I cannot reach it', () => {
    givenEvent(null)
    givenPhotos([[photo('p1')]])

    renderPage()

    expect(screen.getByText('Evento no encontrado')).toBeTruthy()
    expect(screen.queryByRole('img')).toBeNull()
})

test('the organizer downloads a photo\'s original, hidden ones too', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1', { hidden: true })]])
    vi.mocked(getImageDownloadUrl).mockResolvedValue('https://s3.example/originals/p1?sig')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar foto 1' }))

    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://s3.example/originals/p1?sig'))
    expect(getImageDownloadUrl).toHaveBeenCalledWith('token', '1', 'p1')
})

test('a moderator is not offered the download', () => {
    givenPhotos([[photo('p1')]])

    renderPage()

    expect(screen.queryByRole('button', { name: /Descargar foto/ })).toBeNull()
})

test('says the download failed so I can try again', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageDownloadUrl).mockRejectedValue(new Error('HTTP_500'))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar foto 1' }))

    expect((await screen.findByRole('alert')).textContent).toBe('No se pudo descargar la foto. Intenta de nuevo.')
    expect(assign).not.toHaveBeenCalled()
})

test('a photo still processing cannot be downloaded yet', () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1', { thumbnailUrl: null })]])

    renderPage()

    expect(screen.queryByRole('button', { name: /Descargar foto/ })).toBeNull()
})

test('I hide a visible photo, as moderator or organizer', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(setImageHidden).mockResolvedValue()

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar foto 1' }))

    await waitFor(() => expect(setImageHidden).toHaveBeenCalledWith('token', '1', 'p1', true))
})

test('I show a hidden photo again', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1', { hidden: true })]])
    vi.mocked(setImageHidden).mockResolvedValue()

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar foto 1' }))

    await waitFor(() => expect(setImageHidden).toHaveBeenCalledWith('token', '1', 'p1', false))
})

test('says hiding or showing failed so I can try again', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(setImageHidden).mockRejectedValue(new Error('HTTP_500'))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar foto 1' }))

    expect((await screen.findByRole('alert')).textContent).toBe('No se pudo cambiar la foto. Intenta de nuevo.')
})

test('the organizer deletes a photo after confirming', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1')]])
    const confirm = vi.fn().mockReturnValue(true)
    vi.stubGlobal('confirm', confirm)
    vi.mocked(deleteImage).mockResolvedValue()

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar foto 1' }))

    expect(confirm).toHaveBeenCalledOnce()
    await waitFor(() => expect(deleteImage).toHaveBeenCalledWith('token', '1', 'p1'))
})

test('nothing is deleted when the organizer does not confirm', () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1')]])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar foto 1' }))

    expect(deleteImage).not.toHaveBeenCalled()
})

test('a moderator is not offered the delete', () => {
    givenPhotos([[photo('p1')]])

    renderPage()

    expect(screen.queryByRole('button', { name: /Eliminar/ })).toBeNull()
})

test('a photo still processing cannot be deleted yet', () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1', { thumbnailUrl: null })]])

    renderPage()

    expect(screen.queryByRole('button', { name: /Eliminar/ })).toBeNull()
})

test('says the delete failed so I can try again', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1')]])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true))
    vi.mocked(deleteImage).mockRejectedValue(new Error('HTTP_500'))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar foto 1' }))

    expect((await screen.findByRole('alert')).textContent).toBe('No se pudo eliminar la foto. Intenta de nuevo.')
})

test('opening a photo requests its original only then and shows it full size, as moderator too', async () => {
    givenEvent({ ...myEvent, role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenPhotos([[photo('p1'), photo('p2')]])
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p1?sig')

    renderPage()
    expect(getImageViewUrl).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))

    const viewer = screen.getByRole('dialog', { name: 'Foto 1 de 2' })
    expect(await within(viewer).findByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p1?sig')
    expect(getImageViewUrl).toHaveBeenCalledExactlyOnceWith('token', '1', 'p1')
})

test('the viewer shows who uploaded each photo, or an unknown guest, as moderator too', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR' })
    givenPhotos([[photo('p1', { guestName: 'Ana' }), photo('p2', { hidden: true })]])
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p?sig')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    const viewer = screen.getByRole('dialog')
    expect(within(viewer).getByText('1 / 2')).toBeTruthy()
    expect(within(viewer).getByText('Ana')).toBeTruthy()

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(within(viewer).getByText('2 / 2 · Oculta')).toBeTruthy()
    expect(within(viewer).getByText('Invitado desconocido')).toBeTruthy()
})

test('the arrow keys and buttons move to the next and previous photo', async () => {
    givenPhotos([[photo('p1')], [photo('p2')]])
    vi.mocked(getImageViewUrl).mockImplementation(async (_token, _event, imageId) => `https://s3.example/originals/${imageId}?sig`)

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    fireEvent.keyDown(window, { key: 'ArrowRight' })

    const viewer = screen.getByRole('dialog', { name: 'Foto 2 de 2' })
    await waitFor(() => expect(within(viewer).getByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p2?sig'))
    expect(within(viewer).getByRole('button', { name: 'Siguiente' })).toHaveProperty('disabled', true)

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByRole('dialog', { name: 'Foto 1 de 2' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(screen.getByRole('dialog', { name: 'Foto 2 de 2' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(screen.getByRole('dialog', { name: 'Foto 1 de 2' })).toBeTruthy()
})

test('swiping left shows the next photo and swiping right the previous one', () => {
    givenPhotos([[photo('p1'), photo('p2')]])
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p?sig')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    const viewer = screen.getByRole('dialog')
    fireEvent.touchStart(viewer, { touches: [{ clientX: 300 }] })
    fireEvent.touchEnd(viewer, { changedTouches: [{ clientX: 100 }] })

    expect(screen.getByRole('dialog', { name: 'Foto 2 de 2' })).toBeTruthy()

    fireEvent.touchStart(viewer, { touches: [{ clientX: 100 }] })
    fireEvent.touchEnd(viewer, { changedTouches: [{ clientX: 300 }] })

    expect(screen.getByRole('dialog', { name: 'Foto 1 de 2' })).toBeTruthy()
})

test('Escape or the close button leaves the full-size view', () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p1?sig')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).toBeNull()
})

test('a photo still processing cannot be opened yet', () => {
    givenPhotos([[photo('p1', { thumbnailUrl: null })]])

    renderPage()

    expect(screen.queryByRole('button', { name: /Ver foto/ })).toBeNull()
})

test('says the photo could not be loaded so I can try again', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageViewUrl).mockRejectedValue(new Error('HTTP_500'))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))

    expect((await within(screen.getByRole('dialog')).findByRole('alert')).textContent).toBe('No se pudo cargar la foto. Intenta de nuevo.')
})

test('reaching the last loaded photo loads the next page, so I can keep going', () => {
    givenPhotos([[photo('p1'), photo('p2')]], { hasNextPage: true })
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p?sig')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    expect(fetchNextPage).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })

    expect(fetchNextPage).toHaveBeenCalledOnce()
})

test('an expired link is replaced once, so the photo still loads', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageViewUrl)
        .mockResolvedValueOnce('https://s3.example/originals/p1?expired')
        .mockResolvedValueOnce('https://s3.example/originals/p1?fresh')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    const viewer = screen.getByRole('dialog')
    fireEvent.error(await within(viewer).findByRole('img'))

    await waitFor(() => expect(within(viewer).getByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p1?fresh'))
    expect(getImageViewUrl).toHaveBeenCalledTimes(2)
})

test('says the photo could not be loaded when the new link fails too', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageViewUrl)
        .mockResolvedValueOnce('https://s3.example/originals/p1?first')
        .mockResolvedValueOnce('https://s3.example/originals/p1?second')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    const viewer = screen.getByRole('dialog')
    fireEvent.error(await within(viewer).findByRole('img'))
    await waitFor(() => expect(within(viewer).getByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p1?second'))
    fireEvent.error(within(viewer).getByRole('img'))

    expect((await within(viewer).findByRole('alert')).textContent).toBe('No se pudo cargar la foto. Intenta de nuevo.')
    expect(getImageViewUrl).toHaveBeenCalledTimes(2)
})

test('a link that expires again after loading is replaced again', async () => {
    givenPhotos([[photo('p1')]])
    vi.mocked(getImageViewUrl)
        .mockResolvedValueOnce('https://s3.example/originals/p1?first')
        .mockResolvedValueOnce('https://s3.example/originals/p1?second')
        .mockResolvedValueOnce('https://s3.example/originals/p1?third')

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto 1' }))
    const viewer = screen.getByRole('dialog')
    fireEvent.error(await within(viewer).findByRole('img'))
    await waitFor(() => expect(within(viewer).getByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p1?second'))
    fireEvent.load(within(viewer).getByRole('img'))
    fireEvent.error(within(viewer).getByRole('img'))

    await waitFor(() => expect(within(viewer).getByRole('img')).toHaveProperty('src', 'https://s3.example/originals/p1?third'))
    expect(within(viewer).queryByRole('alert')).toBeNull()
})

test('the review opens on All photos', () => {
    givenPhotos([[photo('p1')]])

    renderPage()

    expect(screen.getByRole('tab', { name: 'Todas' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(useEventGuests).not.toHaveBeenCalled()
})

test('By guest lists one heading per device with its name and photo count, and loads no photos', () => {
    givenGuests([
        { guestId: 'g1', name: 'Ana', photoCount: 3, banned: false },
        { guestId: 'g2', name: 'Pedro', photoCount: 1, banned: false },
        { guestId: 'g3', name: 'Pedro', photoCount: 2, banned: false },
        { guestId: 'g4', name: null, photoCount: 1, banned: false },
    ])
    renderPage()

    fireEvent.click(screen.getByRole('tab', { name: 'Por invitado' }))

    expect(useEventGuests).toHaveBeenCalledWith('1')
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
        'Ana · 3 fotos', 'Pedro · 1 foto', 'Pedro · 2 fotos', 'Invitado desconocido · 1 foto',
    ])
    expect(screen.queryAllByRole('img')).toHaveLength(0)
})

test('By guest stays selected after reloading the page', () => {
    renderPage('/my-events/1/review?view=guests')

    expect(screen.getByRole('tab', { name: 'Por invitado' }).getAttribute('aria-selected')).toBe('true')
    expect(useReviewImages).not.toHaveBeenCalled()
})

test('By guest says when nobody has uploaded photos yet', () => {
    renderPage('/my-events/1/review?view=guests')

    expect(screen.getByText('Este evento aún no tiene fotos.')).toBeTruthy()
})

test('says the guests could not be loaded so I can try again', () => {
    vi.mocked(useEventGuests).mockReturnValue(
        { data: undefined, isPending: false, isError: true } as unknown as ReturnType<typeof useEventGuests>,
    )

    renderPage('/my-events/1/review?view=guests')

    expect(screen.getByRole('alert').textContent).toBe('No se pudieron cargar los invitados. Intenta de nuevo.')
})

test('expanding a guest loads only that device\'s photos', () => {
    givenGuests([ana, pedro])
    givenGuestPhotos({ g1: [photo('p1'), photo('p2')], g2: [photo('p3')] })
    renderPage('/my-events/1/review?view=guests')
    expect(useReviewImages).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))

    expect(screen.getByRole('button', { name: 'Ana · 2 fotos' }).getAttribute('aria-expanded')).toBe('true')
    expect(useReviewImages).toHaveBeenCalledWith('1', 'g1')
    expect(useReviewImages).not.toHaveBeenCalledWith('1', 'g2')
    const group = screen.getByRole('list', { name: 'Fotos de Ana' })
    expect(within(group).getAllByRole('img').map((img) => img.getAttribute('src'))).toEqual([
        'https://s3.example/thumbs/p1.webp?sig', 'https://s3.example/thumbs/p2.webp?sig',
    ])
})

test('several guests can be open at once, and collapsing one hides only its photos', () => {
    givenGuests([ana, pedro])
    givenGuestPhotos({ g1: [photo('p1'), photo('p2')], g2: [photo('p3')] })
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pedro · 1 foto' }))
    expect(screen.getAllByRole('img')).toHaveLength(3)
    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))

    expect(screen.getByRole('button', { name: 'Ana · 2 fotos' }).getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('list', { name: 'Fotos de Ana' })).toBeNull()
    expect(within(screen.getByRole('list', { name: 'Fotos de Pedro' })).getAllByRole('img')).toHaveLength(1)
})

test('in a group a moderator hides a photo and is not offered download or delete', async () => {
    givenGuests([ana])
    givenGuestPhotos({ g1: [photo('p1')] })
    vi.mocked(setImageHidden).mockResolvedValue()
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    const group = screen.getByRole('list', { name: 'Fotos de Ana' })
    fireEvent.click(within(group).getByRole('button', { name: 'Ocultar foto 1' }))

    await waitFor(() => expect(setImageHidden).toHaveBeenCalledWith('token', '1', 'p1', true))
    expect(within(group).queryByRole('button', { name: 'Descargar foto 1' })).toBeNull()
    expect(within(group).queryByRole('button', { name: 'Eliminar foto 1' })).toBeNull()
})

test('the organizer deletes a photo from a group, and the guests\' counts refresh', async () => {
    givenEvent({ ...myEvent, role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' })
    givenGuests([ana])
    givenGuestPhotos({ g1: [photo('p1')] })
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true))
    vi.mocked(deleteImage).mockResolvedValue()
    const queryClient = renderPage('/my-events/1/review?view=guests')
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Fotos de Ana' })).getByRole('button', { name: 'Eliminar foto 1' }))

    await waitFor(() => expect(deleteImage).toHaveBeenCalledWith('token', '1', 'p1'))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['my-events', 'u1', '1', 'guests'] }))
})

test('the viewer moves only among the photos of the group it was opened from', () => {
    givenGuests([ana, pedro])
    givenGuestPhotos({ g1: [photo('p1'), photo('p2')], g2: [photo('p3')] })
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p?sig')
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pedro · 1 foto' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Fotos de Ana' })).getByRole('button', { name: 'Ver foto 2' }))

    expect(screen.getByRole('dialog', { name: 'Foto 2 de 2' })).toBeTruthy()
})

test('the viewer opened from a group shows that guest\'s name', () => {
    givenGuests([ana])
    givenGuestPhotos({ g1: [photo('p1', { guestName: 'Ana' })] })
    vi.mocked(getImageViewUrl).mockResolvedValue('https://s3.example/originals/p?sig')
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Fotos de Ana' })).getByRole('button', { name: 'Ver foto 1' }))

    expect(within(screen.getByRole('dialog')).getByText('Ana')).toBeTruthy()
})

test('a moderator hides all of a device\'s photos in one go, and the review refreshes', async () => {
    givenGuests([ana])
    givenGuestPhotos({ g1: [photo('p1'), photo('p2')] })
    vi.mocked(hideGuestImages).mockResolvedValue()
    const queryClient = renderPage('/my-events/1/review?view=guests')
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar todas las fotos de Ana' }))

    await waitFor(() => expect(hideGuestImages).toHaveBeenCalledExactlyOnceWith('token', '1', 'g1'))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['my-events', 'u1', '1', 'review'] }))
})

test('a group with no photos left offers no hide all', () => {
    givenGuests([{ ...ana, photoCount: 0 }])
    givenGuestPhotos({ g1: [] })
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 0 fotos' }))

    expect(screen.queryByRole('button', { name: 'Ocultar todas las fotos de Ana' })).toBeNull()
})

test('says hiding all failed so I can try again', async () => {
    givenGuests([ana])
    givenGuestPhotos({ g1: [photo('p1'), photo('p2')] })
    vi.mocked(hideGuestImages).mockRejectedValue(new Error('HTTP_500'))
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Ana · 2 fotos' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar todas las fotos de Ana' }))

    expect((await screen.findByRole('alert')).textContent).toBe('No se pudieron ocultar las fotos. Intenta de nuevo.')
})

test('I ban a device after confirming, and the guests refresh', async () => {
    givenGuests([ana])
    const confirm = vi.fn().mockReturnValue(true)
    vi.stubGlobal('confirm', confirm)
    vi.mocked(setGuestBanned).mockResolvedValue()
    const queryClient = renderPage('/my-events/1/review?view=guests')
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

    fireEvent.click(screen.getByRole('button', { name: 'Banear a Ana' }))

    expect(confirm).toHaveBeenCalledOnce()
    await waitFor(() => expect(setGuestBanned).toHaveBeenCalledWith('token', '1', 'g1', true))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['my-events', 'u1', '1', 'guests'] }))
})

test('nothing is banned when I do not confirm', () => {
    givenGuests([ana])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false))
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Banear a Ana' }))

    expect(setGuestBanned).not.toHaveBeenCalled()
})

test('a banned device is marked and I can unban it', async () => {
    givenGuests([{ ...ana, banned: true }])
    vi.mocked(setGuestBanned).mockResolvedValue()
    renderPage('/my-events/1/review?view=guests')

    expect(screen.getByText('Baneado')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Banear a Ana' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Desbanear a Ana' }))

    await waitFor(() => expect(setGuestBanned).toHaveBeenCalledWith('token', '1', 'g1', false))
})

test('says banning failed so I can try again', async () => {
    givenGuests([ana])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true))
    vi.mocked(setGuestBanned).mockRejectedValue(new Error('HTTP_500'))
    renderPage('/my-events/1/review?view=guests')

    fireEvent.click(screen.getByRole('button', { name: 'Banear a Ana' }))

    expect((await screen.findByRole('alert')).textContent).toBe('No se pudo cambiar el baneo. Intenta de nuevo.')
})

test('as organizer I request the ZIP of all the photos from the bottom of the photos', () => {
    givenEvent(organizerEvent)

    renderPage()
    const dialog = openZip()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Generar ZIP' }))

    expect(useZipExport).toHaveBeenCalledWith('1')
    expect(useRequestZipExport).toHaveBeenCalledWith('1')
    expect(requestZip).toHaveBeenCalled()
})

test('closing the ZIP dialog goes back to the photos', () => {
    givenEvent(organizerEvent)

    renderPage()
    fireEvent.click(within(openZip()).getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).toBeNull()
})

test('a ZIP in progress says so and cannot be requested again', () => {
    givenEvent(organizerEvent)
    givenZip({ status: 'IN_PROGRESS', requestedAt: '2026-11-25T10:00:00Z', generationsLeftToday: 2, generationsPerDay: 3 })

    renderPage()
    const dialog = openZip()

    expect(within(dialog).getByText(/ZIP en preparación/)).toBeTruthy()
    expect(within(dialog).queryByRole('button', { name: 'Generar ZIP' })).toBeNull()
})

test('an available ZIP downloads with a link signed at click time', async () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK))
    refetchZip.mockResolvedValue({ data: availableZip(NEW_LINK), isError: false })

    renderPage()
    const dialog = openZip()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(assign).toHaveBeenCalledWith(NEW_LINK))
    expect(within(dialog).getByText(/12 fotos/)).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Generar ZIP de nuevo' })).toBeTruthy()
})

test('a ZIP no longer available is not downloaded', async () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK))
    refetchZip.mockResolvedValue({ data: null, isError: false })

    renderPage()
    fireEvent.click(within(openZip()).getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(refetchZip).toHaveBeenCalled())
    expect(assign).not.toHaveBeenCalled()
})

test('when the ZIP cannot be read again, its old link is not used', async () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK))
    // A failed refetch keeps the previous data.
    refetchZip.mockResolvedValue({ data: availableZip(OLD_LINK), isError: true })

    renderPage()
    fireEvent.click(within(openZip()).getByRole('button', { name: 'Descargar ZIP' }))

    await waitFor(() => expect(refetchZip).toHaveBeenCalled())
    expect(assign).not.toHaveBeenCalled()
})

test('a failed ZIP says so and can be requested again', () => {
    givenEvent(organizerEvent)
    givenZip({ status: 'FAILED', requestedAt: '2026-11-25T10:00:00Z', generationsLeftToday: 2, generationsPerDay: 3 })

    renderPage()
    const dialog = openZip()

    expect(within(dialog).getByText(/No se pudo generar el ZIP/)).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Generar ZIP de nuevo' })).toBeTruthy()
})

test('says the event has no photos to put in the ZIP yet', () => {
    givenEvent(organizerEvent)
    givenZipRequest({ isError: true, error: new ApiError('NO_PHOTOS_TO_EXPORT') })

    renderPage()

    expect(within(openZip()).getByRole('alert').textContent).toBe('El evento aún no tiene fotos para descargar.')
})

test('says how many ZIP generations are left today', () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK, 2))

    renderPage()
    const dialog = openZip()

    expect(within(dialog).getByText('Te quedan 2 de 3 generaciones de ZIP hoy.')).toBeTruthy()
    expect((within(dialog).getByRole('button', { name: 'Generar ZIP de nuevo' }) as HTMLButtonElement).disabled).toBe(false)
})

test('with no generation left today, says to wait until tomorrow and cannot request', () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK, 0))

    renderPage()
    const dialog = openZip()

    expect(within(dialog).getByText('Ya usaste las 3 generaciones de ZIP de hoy. Podrás generar otro mañana.')).toBeTruthy()
    expect((within(dialog).getByRole('button', { name: 'Generar ZIP de nuevo' }) as HTMLButtonElement).disabled).toBe(true)
})

test('when the server refuses for the daily limit, says to wait until tomorrow', () => {
    givenEvent(organizerEvent)
    givenZip(availableZip(OLD_LINK))
    givenZipRequest({ isError: true, error: new ApiError('ZIP_LIMIT_REACHED') })

    renderPage()

    expect(within(openZip()).getByRole('alert').textContent).toBe('Ya usaste las generaciones de ZIP de hoy. Podrás generar otro mañana.')
})

test('a moderator is not offered the ZIP and never asks for it', () => {
    renderPage()

    expect(screen.queryByRole('button', { name: 'Descargar todas' })).toBeNull()
    expect(useZipExport).not.toHaveBeenCalled()
})

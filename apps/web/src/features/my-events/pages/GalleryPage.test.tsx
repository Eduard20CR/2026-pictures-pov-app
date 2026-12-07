// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import GalleryPage from './GalleryPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useGallery } from '../hooks/useGallery'
import type { GalleryPhoto, MyEvent } from '../types'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useGallery')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'MODERATOR', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

function photos(...ids: string[]): GalleryPhoto[] {
    return ids.map((id) => ({ id, thumbnailUrl: `https://s3.example/thumbs/${id}.webp?sig` }))
}

function givenEvent(event: MyEvent | null) {
    vi.mocked(useMyEvent).mockReturnValue({ data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>)
}

function givenGallery(items: GalleryPhoto[]) {
    vi.mocked(useGallery).mockReturnValue({ photos: items, isPending: false, isError: false })
}

// A new element each time, so rerender runs the page again with what the mocked hooks return now.
function page() {
    return (
        <MemoryRouter initialEntries={['/my-events/1/gallery']}>
            <Routes><Route path="/my-events/:id/gallery" element={<GalleryPage />} /></Routes>
        </MemoryRouter>
    )
}

function renderPage() {
    const result = render(page())
    return { rerender: () => result.rerender(page()) }
}

function shownPhotos() {
    return within(screen.getByLabelText('Galería')).queryAllByRole('img').map((img) => img.getAttribute('src'))
}

const STYLES = ['Mosaico', 'Carrusel', 'Polaroids', 'Presentación', 'Flotante']

function chooseStyle(name: string) {
    fireEvent.click(screen.getByRole('button', { name: 'Estilo' }))
    fireEvent.click(screen.getByRole('button', { name }))
}

function currentStyle() {
    fireEvent.click(screen.getByRole('button', { name: 'Estilo' }))
    const current = STYLES.filter((name) => screen.getByRole('button', { name }).getAttribute('aria-pressed') === 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    return current
}

beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    vi.useFakeTimers()
    givenEvent(myEvent)
})

afterEach(() => {
    cleanup()
    vi.useRealTimers()
})

test('the gallery shows the visible photos as tiles', () => {
    givenGallery(photos('a', 'b'))

    renderPage()

    expect(shownPhotos()).toEqual(['https://s3.example/thumbs/a.webp?sig', 'https://s3.example/thumbs/b.webp?sig'])
})

test('without visible photos it shows the event name and an empty message', () => {
    givenGallery([])

    renderPage()

    expect(screen.getByRole('heading', { name: 'Boda Ana y Luis' })).toBeTruthy()
    expect(screen.getByText('Aún no hay fotos')).toBeTruthy()
})

test('after a refresh a new photo appears and a hidden one leaves', () => {
    givenGallery(photos('a', 'b'))
    const { rerender } = renderPage()

    givenGallery(photos('c', 'a'))
    rerender()

    expect(shownPhotos()).toEqual(expect.arrayContaining(['https://s3.example/thumbs/a.webp?sig', 'https://s3.example/thumbs/c.webp?sig']))
    expect(shownPhotos()).toHaveLength(2)
})

test('a hidden photo leaves its own tile to the next one waiting, so the other tiles do not move', () => {
    const many = photos(...Array.from({ length: 20 }, (_, i) => `p${i}`))
    givenGallery(many)
    const { rerender } = renderPage()

    givenGallery(many.filter((photo) => photo.id !== 'p1'))
    rerender()

    const shown = shownPhotos()
    expect(shown[0]).toBe('https://s3.example/thumbs/p0.webp?sig')
    expect(shown[1]).toBe('https://s3.example/thumbs/p18.webp?sig')
    expect(shown[2]).toBe('https://s3.example/thumbs/p2.webp?sig')
})

test('on a full wall a new photo takes a tile at the next change', () => {
    const many = photos(...Array.from({ length: 30 }, (_, i) => `p${i}`))
    givenGallery(many)
    const { rerender } = renderPage()
    expect(shownPhotos()).toHaveLength(18)

    givenGallery([...photos('new'), ...many])
    rerender()
    act(() => vi.advanceTimersByTime(5000))

    expect(shownPhotos()).toContain('https://s3.example/thumbs/new.webp?sig')
    expect(shownPhotos()).toHaveLength(18)
})

test('an event I cannot access shows not found', () => {
    givenEvent(null)
    givenGallery([])

    renderPage()

    expect(screen.getByText('Evento no encontrado')).toBeTruthy()
})

test('the gallery starts with the mosaic style', () => {
    givenGallery(photos('a'))

    renderPage()

    expect(currentStyle()).toEqual(['Mosaico'])
})

test('the chosen style is remembered for this event when the gallery opens again', () => {
    givenGallery(photos('a'))
    renderPage()

    chooseStyle('Polaroids')
    cleanup()
    renderPage()

    expect(currentStyle()).toEqual(['Polaroids'])
})

test.each(STYLES)('the %s style shows the gallery photos and nothing else', (style) => {
    givenGallery(photos('a', 'b'))
    renderPage()

    chooseStyle(style)

    // The slideshow shows one at a time; the others show both.
    const shown = shownPhotos()
    expect(shown.length).toBeGreaterThan(0)
    expect(['https://s3.example/thumbs/a.webp?sig', 'https://s3.example/thumbs/b.webp?sig']).toEqual(expect.arrayContaining(shown))
})

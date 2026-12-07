// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import MyEventPage from './MyEventPage'
import { useMyEvent } from '../hooks/useMyEvent'
import type { MyEvent } from '../types'

vi.mock('../hooks/useMyEvent')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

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

function sectionLinks() {
    const sections = screen.getByRole('list', { name: 'Secciones' })
    return within(sections).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])
}

beforeEach(() => {
    vi.clearAllMocks()
})

afterEach(cleanup)

test('shows the event name, date, status and my role in Spanish', () => {
    givenEvent({ ...myEvent, status: 'CLOSED', role: 'MODERATOR' })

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

test('goes back to my events', () => {
    givenEvent(myEvent)

    renderPage()

    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/my-events')
})

test('says the event was not found when I cannot reach it', () => {
    givenEvent(null)

    renderPage()

    expect(screen.getByText('Evento no encontrado')).toBeTruthy()
})

test('as organizer I reach photos, gallery, moderators, QR and link, and settings', () => {
    givenEvent(myEvent)

    renderPage()

    expect(sectionLinks()).toEqual([
        ['Fotos', '/my-events/1/review'],
        ['Galería', '/my-events/1/gallery'],
        ['Moderadores', '/my-events/1/moderators'],
        ['QR y enlace', '/my-events/1/share'],
        ['Ajustes', '/my-events/1/settings'],
    ])
})

test('as moderator I see only photos, gallery, and QR and link', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR' })

    renderPage()

    expect(sectionLinks()).toEqual([
        ['Fotos', '/my-events/1/review'],
        ['Galería', '/my-events/1/gallery'],
        ['QR y enlace', '/my-events/1/share'],
    ])
})

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import EventSharePage from './EventSharePage'
import { useMyEvent } from '../hooks/useMyEvent'
import type { MyEvent } from '../types'
import { downloadEventQrPdf, downloadEventQrPng } from '../qr/eventQrCode'

vi.mock('../hooks/useMyEvent')
vi.mock('../qr/eventQrCode')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

function givenEvent(event: MyEvent) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/my-events/1/share']}>
            <Routes>
                <Route path="/my-events/:id/share" element={<EventSharePage />} />
            </Routes>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()
})

afterEach(cleanup)

test.each(['OWNER', 'MODERATOR'] as const)('as %s I see and copy the public event link', async (role) => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    givenEvent({ ...myEvent, role })

    renderPage()
    expect(screen.getByText(`${window.location.origin}/events/a`)).toBeTruthy()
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

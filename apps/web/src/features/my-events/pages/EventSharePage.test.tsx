// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import EventSharePage from './EventSharePage'
import { useMyEvent } from '../hooks/useMyEvent'
import type { MyEvent } from '../types'
import { downloadEventQrPdf, downloadEventQrPng } from '../../../shared/eventQrCode'

vi.mock('../hooks/useMyEvent')
// Only the downloads are faked: the QR shown on screen is the real one.
vi.mock('../../../shared/eventQrCode', async (importOriginal) => ({
    ...await importOriginal<typeof import('../../../shared/eventQrCode')>(),
    downloadEventQrPng: vi.fn(),
    downloadEventQrPdf: vi.fn(),
}))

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

test.each(['OWNER', 'MODERATOR'] as const)('as %s "Mostrar QR" shows the QR large with the event name', (role) => {
    // Arrange
    givenEvent({ ...myEvent, role })

    // Act
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar QR' }))

    // Assert
    const dialog = screen.getByRole('dialog', { name: 'Boda Ana y Luis' })
    expect(within(dialog).getByRole('img', { name: `Código QR de ${window.location.origin}/events/a` })).toBeTruthy()
})

test.each([
    ['the close button', () => fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))],
    ['the Escape key', () => fireEvent.keyDown(window, { key: 'Escape' })],
    ['a tap outside the QR', () => fireEvent.click(screen.getByRole('dialog'))],
])('%s closes the QR and returns to the same screen', (_, close) => {
    // Arrange
    givenEvent(myEvent)
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar QR' }))

    // Act
    close()

    // Assert
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Mostrar QR' })).toBeTruthy()
})

test('a tap on the QR itself keeps it open', () => {
    // Arrange
    givenEvent(myEvent)
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar QR' }))

    // Act
    fireEvent.click(screen.getByRole('img', { name: /^Código QR/ }))

    // Assert
    expect(screen.getByRole('dialog')).toBeTruthy()
})

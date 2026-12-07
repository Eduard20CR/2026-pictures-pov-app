// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import EventModeratorsPage from './EventModeratorsPage'
import { useMyEvent } from '../hooks/useMyEvent'
import { useInviteModerator } from '../hooks/useInviteModerator'
import { useModerators } from '../hooks/useModerators'
import { useRemoveModerator } from '../hooks/useRemoveModerator'
import type { Invitation, MyEvent } from '../types'
import { ApiError } from '../../../api/ApiError'

vi.mock('../hooks/useMyEvent')
vi.mock('../hooks/useInviteModerator')
vi.mock('../hooks/useModerators')
vi.mock('../hooks/useRemoveModerator')

const myEvent: MyEvent = { id: '1', publicCode: 'a', name: 'Boda Ana y Luis', eventDate: '2026-12-12', status: 'OPEN', role: 'OWNER', imagesPerUser: 10, expectedGuests: null, color: '#E11D48' }

function givenEvent(event: MyEvent) {
    vi.mocked(useMyEvent).mockReturnValue(
        { data: event, isPending: false, isError: false } as unknown as ReturnType<typeof useMyEvent>,
    )
}

const invite = vi.fn()

function givenInvite(state: Partial<ReturnType<typeof useInviteModerator>>) {
    vi.mocked(useInviteModerator).mockReturnValue(
        { mutate: invite, isPending: false, isError: false, error: null, data: undefined, ...state } as unknown as ReturnType<typeof useInviteModerator>,
    )
}

function givenModerators(moderators: Invitation[]) {
    vi.mocked(useModerators).mockReturnValue(
        { data: moderators, isPending: false, isError: false } as unknown as ReturnType<typeof useModerators>,
    )
}

const removeModerator = vi.fn()

function givenRemoval(state: Partial<ReturnType<typeof useRemoveModerator>>) {
    vi.mocked(useRemoveModerator).mockReturnValue(
        { mutate: removeModerator, isPending: false, isError: false, ...state } as unknown as ReturnType<typeof useRemoveModerator>,
    )
}

function renderPage() {
    render(
        <MemoryRouter initialEntries={['/my-events/1/moderators']}>
            <Routes>
                <Route path="/my-events/:id/moderators" element={<EventModeratorsPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

const beto: Invitation = { id: '7', email: 'beto@example.com', role: 'MODERATOR', status: 'ACCEPTED' }
const carla: Invitation = { id: '8', email: 'carla@example.com', role: 'MODERATOR', status: 'PENDING' }

beforeEach(() => {
    vi.clearAllMocks()
    givenEvent(myEvent)
    givenInvite({})
    givenModerators([])
    givenRemoval({})
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('goes back to the event', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Moderadores' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/my-events/1')
})

test('as organizer I invite a moderator by email', () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Correo del moderador'), { target: { value: 'beto@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Invitar moderador' }))

    expect(useInviteModerator).toHaveBeenCalledWith('1')
    expect(invite).toHaveBeenCalledWith('beto@example.com', expect.anything())
})

test('says the invitation is pending once created', () => {
    givenInvite({ data: { id: '9', email: 'beto@example.com', role: 'MODERATOR', status: 'PENDING' } })

    renderPage()

    expect(screen.getByRole('status').textContent).toContain('beto@example.com')
})

test('says the email already has an invitation', () => {
    givenInvite({ isError: true, error: new ApiError('INVITATION_ALREADY_EXISTS') })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('Ese correo ya tiene una invitación a este evento.')
})

test('as organizer I see each moderator and pending invitation with its status', () => {
    givenModerators([beto, carla])

    renderPage()

    expect(useModerators).toHaveBeenCalledWith('1')
    const items = within(screen.getByRole('list', { name: 'Moderadores' })).getAllByRole('listitem').map((item) => item.textContent)
    expect(items[0]).toContain('beto@example.com')
    expect(items[0]).toContain('Aceptada')
    expect(items[1]).toContain('carla@example.com')
    expect(items[1]).toContain('Pendiente')
})

test('as organizer I remove a moderator after confirming', () => {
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
    givenModerators([beto])
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false))

    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Quitar beto@example.com' }))

    expect(removeModerator).not.toHaveBeenCalled()
})

test('says the moderator could not be removed', () => {
    givenModerators([beto])
    givenRemoval({ isError: true })

    renderPage()

    expect(screen.getByRole('alert').textContent).toBe('No se pudo quitar al moderador. Intenta de nuevo.')
})

test('a moderator who opens the link sees it is for the organizer and asks for nothing', () => {
    givenEvent({ ...myEvent, role: 'MODERATOR' })

    renderPage()

    expect(screen.getByText('Solo para el organizador')).toBeTruthy()
    expect(screen.queryByLabelText('Correo del moderador')).toBeNull()
    expect(useModerators).not.toHaveBeenCalled()
    expect(useInviteModerator).not.toHaveBeenCalled()
})

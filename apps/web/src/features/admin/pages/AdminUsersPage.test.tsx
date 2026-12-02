// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import AdminUsersPage from './AdminUsersPage'
import { useUsers } from '../hooks/useUsers'

vi.mock('../hooks/useUsers')

function mockUsers(data: unknown) {
    vi.mocked(useUsers).mockReturnValue(
        { data, isPending: false, isError: false } as unknown as ReturnType<typeof useUsers>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()

    // Default: page 1 of 2, one administrator and one plain user
    mockUsers({
        items: [
            { id: '1', email: 'ana@example.com', createdAt: '2026-11-20T10:00:00Z', admin: true },
            { id: '2', email: 'beto@example.com', createdAt: '2026-11-01T10:00:00Z', admin: false },
        ],
        page: 0, size: 20, totalItems: 22, totalPages: 2,
    })
})

afterEach(cleanup)

function renderPage(url = '/admin/users') {
    render(
        <MemoryRouter initialEntries={[url]}>
            <AdminUsersPage />
        </MemoryRouter>,
    )
}

test('shows each account with its email, creation date and whether it is an administrator', () => {
    renderPage()

    const rows = screen.getAllByRole('listitem')
    expect(rows[0].textContent).toContain('ana@example.com')
    expect(rows[0].textContent).toContain(`Creado el ${new Date('2026-11-20T10:00:00Z').toLocaleDateString('es')}`)
    expect(rows[0].textContent).toContain('Administrador')
    expect(rows[1].textContent).toContain('beto@example.com')
    expect(rows[1].textContent).not.toContain('Administrador')
})

test('searching asks for the first page of matching emails', () => {
    renderPage('/admin/users?page=1')

    fireEvent.change(screen.getByLabelText('Buscar por email'), { target: { value: 'oscar' } })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(useUsers).toHaveBeenLastCalledWith('oscar', 0)
})

test('"Siguiente" asks for the next page and keeps the search', () => {
    renderPage('/admin/users?email=ana')

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(useUsers).toHaveBeenLastCalledWith('ana', 1)
})

test('says so when no email matches the search', () => {
    mockUsers({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 })

    renderPage('/admin/users?email=zzz')

    expect(screen.getByText('Ningún usuario coincide con "zzz".')).toBeTruthy()
})

test('links back to the administration events list', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/admin/events')
})

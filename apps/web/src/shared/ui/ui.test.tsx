// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { AccentScope } from './AccentScope'
import { Button } from './Button'
import { List, ListItem } from './Card'
import { Dialog } from './Dialog'
import { EmptyState } from './EmptyState'
import { Field } from './Field'
import { PageLayout } from './PageLayout'
import { IconButton } from './IconButton'
import { Tabs } from './Tabs'

afterEach(cleanup)

test('the page layout shows the title, a back link and the bottom action', () => {
    render(
        <MemoryRouter>
            <PageLayout title="Mis eventos" backTo="/" bottomAction={<Button>Crear</Button>}>
                <p>Contenido</p>
            </PageLayout>
        </MemoryRouter>,
    )

    screen.getByRole('heading', { name: 'Mis eventos' })
    expect(screen.getByRole('link', { name: 'Atrás' }).getAttribute('href')).toBe('/')
    screen.getByText('Contenido')
    screen.getByRole('button', { name: 'Crear' })
})

test('the guest tone is white and the app tone is cream', () => {
    const { container, rerender } = render(<PageLayout tone="guest">x</PageLayout>)
    expect(container.firstElementChild?.className).toContain('bg-white')

    rerender(<PageLayout tone="app">x</PageLayout>)
    expect(container.firstElementChild?.className).toContain('bg-cream')
})

test('the accent scope overrides the accent with the given color', () => {
    const { container } = render(<AccentScope color="#7c3aed"><p>x</p></AccentScope>)

    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--accent')).toBe('#7c3aed')
})

test('without a color the accent scope keeps the app accent', () => {
    const { container } = render(<AccentScope color={null}><p>x</p></AccentScope>)

    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--accent')).toBe('')
})

test('a field links its label and announces its error', () => {
    render(<Field label="Tu nombre" error="Escribe un nombre." />)

    const input = screen.getByLabelText('Tu nombre')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByRole('alert').textContent).toBe('Escribe un nombre.')
})

test('a dialog is a labelled modal and submits as a form', () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(
        <Dialog title="¿Cómo te llamas?" onSubmit={onSubmit} actions={<Button type="submit">Continuar</Button>}>
            <Field label="Tu nombre" />
        </Dialog>,
    )

    const dialog = screen.getByRole('dialog', { name: '¿Cómo te llamas?' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(onSubmit).toHaveBeenCalled()
})

test('a list row with a link points to it', () => {
    render(
        <MemoryRouter>
            <List label="Eventos">
                <ListItem title="Cumpleaños" subtitle="20 dic" to="/my-events/1" />
            </List>
        </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /Cumpleaños/ }).getAttribute('href')).toBe('/my-events/1')
})

test('an empty state shows its title, text and action', () => {
    render(<EmptyState icon="calendar" title="Aún no tienes eventos" text="Aparecerán aquí." action={<Button>Crear</Button>} />)

    screen.getByRole('heading', { name: 'Aún no tienes eventos' })
    screen.getByText('Aparecerán aquí.')
    screen.getByRole('button', { name: 'Crear' })
})

test('an icon button is named by its label', () => {
    const onClick = vi.fn()
    render(<IconButton icon="close" aria-label="Cerrar" onClick={onClick} />)

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClick).toHaveBeenCalled()
})

test('tabs mark the selected one and report the one chosen', () => {
    const onSelect = vi.fn()
    render(<Tabs label="Vista" selected="all" onSelect={onSelect}
                 tabs={[{ value: 'all', label: 'Todas' }, { value: 'guests', label: 'Por invitado' }]} />)

    expect(screen.getByRole('tab', { name: 'Todas' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('tab', { name: 'Por invitado' }))
    expect(onSelect).toHaveBeenCalledWith('guests')
})

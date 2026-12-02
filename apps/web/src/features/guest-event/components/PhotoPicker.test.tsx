// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { PhotoPicker } from './PhotoPicker'

afterEach(cleanup)

function photo(name: string) {
    return new File(['contenido'], name, { type: 'image/jpeg' })
}

test('solo ofrece la cámara, sin galería', () => {
    // Arrange / Act
    render(<PhotoPicker color="#000000" disabled={false} onSelect={vi.fn()} />)

    // Assert: un solo botón, que abre la cámara y toma una foto a la vez
    expect(screen.queryByLabelText('Elegir de galería')).toBeNull()
    const camera = screen.getByLabelText('Tomar foto') as HTMLInputElement
    expect(camera.getAttribute('capture')).toBe('environment')
    expect(camera.multiple).toBe(false)
})
test('entrega la foto tomada', () => {
    // Arrange
    const onSelect = vi.fn()
    render(<PhotoPicker color="#000000" disabled={false} onSelect={onSelect} />)

    // Act: toma una foto
    fireEvent.change(screen.getByLabelText('Tomar foto'), { target: { files: [photo('a.jpg')] } })

    // Assert: se entrega esa foto
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect.mock.calls[0][0]).toEqual([expect.objectContaining({ name: 'a.jpg' })])
})

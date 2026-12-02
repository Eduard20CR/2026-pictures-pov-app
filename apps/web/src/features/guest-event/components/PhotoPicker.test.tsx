// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { PhotoPicker } from './PhotoPicker'

afterEach(cleanup)

function photo(name: string) {
    return new File(['content'], name, { type: 'image/jpeg' })
}

test('offers only the camera, without the photo library', () => {
    // Arrange
    // Act
    render(<PhotoPicker color="#000000" disabled={false} onSelect={vi.fn()} />)

    // Assert: a single button that opens the camera and takes one photo at a time
    expect(screen.queryByLabelText('Elegir de galería')).toBeNull()
    const camera = screen.getByLabelText('Tomar foto') as HTMLInputElement
    expect(camera.getAttribute('capture')).toBe('environment')
    expect(camera.multiple).toBe(false)
})
test('hands over the photo taken', () => {
    // Arrange
    const onSelect = vi.fn()
    render(<PhotoPicker color="#000000" disabled={false} onSelect={onSelect} />)

    // Act: the guest takes a photo
    fireEvent.change(screen.getByLabelText('Tomar foto'), { target: { files: [photo('a.jpg')] } })

    // Assert: that photo is handed over
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect.mock.calls[0][0]).toEqual([expect.objectContaining({ name: 'a.jpg' })])
})

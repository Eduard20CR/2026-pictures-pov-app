import { expect, test } from 'vitest'
import { formatEventDate } from './eventDate'

test('shows the event date with weekday and short month, without shifting the day', () => {
    // Arrange
    const sut = formatEventDate

    // Act
    const text = sut('2026-12-20')

    // Assert
    expect(text).toBe('dom, 20 dic 2026')
})

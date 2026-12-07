import { useState } from 'react'
import { GALLERY_STYLES, isGalleryStyle, type GalleryStyle } from '../../../shared/ui/gallery/styles'

/** The gallery style last chosen for the event in this browser; the first style until one is chosen. Saved per event by #369 later. */
export function useGalleryStyle(eventId: string) {
    const key = `gallery-style:${eventId}`
    const [style, setStyle] = useState<GalleryStyle>(() => {
        const saved = localStorage.getItem(key)
        return isGalleryStyle(saved) ? saved : GALLERY_STYLES[0].value
    })

    const choose = (next: GalleryStyle) => {
        localStorage.setItem(key, next)
        setStyle(next)
    }

    return [style, choose] as const
}

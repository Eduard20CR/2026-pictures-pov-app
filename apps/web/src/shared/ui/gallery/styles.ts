import type { ComponentType } from 'react'
import { PhotoCarousel } from './PhotoCarousel'
import { PhotoFloat } from './PhotoFloat'
import { PhotoPolaroids } from './PhotoPolaroids'
import { PhotoSlideshow } from './PhotoSlideshow'
import { PhotoWall } from './PhotoWall'
import type { GalleryStyleProps } from './types'

/** The gallery's styles, in the order the picker lists them; the first is the default. */
export const GALLERY_STYLES = [
    { value: 'mosaic', label: 'Mosaico', Component: PhotoWall },
    { value: 'carousel', label: 'Carrusel', Component: PhotoCarousel },
    { value: 'polaroids', label: 'Polaroids', Component: PhotoPolaroids },
    { value: 'slideshow', label: 'Presentación', Component: PhotoSlideshow },
    { value: 'float', label: 'Flotante', Component: PhotoFloat },
] as const satisfies readonly { value: string; label: string; Component: ComponentType<GalleryStyleProps> }[]

export type GalleryStyle = (typeof GALLERY_STYLES)[number]['value']

export function isGalleryStyle(value: string | null): value is GalleryStyle {
    return GALLERY_STYLES.some((style) => style.value === value)
}

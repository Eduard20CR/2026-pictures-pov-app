import type { GalleryStyleProps } from './types'
import { usePhotoSequence } from './usePhotoSequence'

/** Presentación: one photo at a time, large (the 400 px thumbnail stretched up to 44 rem, a little soft), fading in with a slow zoom, alone on screen; the same photo, blurred, fills the screen behind. */
export function PhotoSlideshow({ photos, label }: GalleryStyleProps) {
    // keep 2 for the backdrop only: the previous one stays under the next one while it fades in, so the screen never goes dark.
    const shown = usePhotoSequence(photos, { everyMs: 6000, keep: 2, initial: 1 })
    const current = shown.at(-1)
    return (
        <div className="relative h-full w-full overflow-hidden">
            {/* The dimming is on the wrapper, so each backdrop fades from 0 to full inside it with no jump at the end. */}
            <div aria-hidden className="absolute inset-0 opacity-40">
                {shown.map((item) => (
                    <img key={item.key} src={item.url} alt=""
                         className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl motion-safe:animate-fade-in" />
                ))}
            </div>
            {/* The photo itself: only the current one, so the previous never shows behind it. */}
            <ul aria-label={label} className="relative grid h-full place-items-center">
                {current && (
                    <li key={current.key}>
                        <img src={current.url} alt="Foto del evento"
                             className="h-[min(80vh,44rem)] max-w-[90vw] rounded-3xl object-cover shadow-2xl motion-safe:animate-slide-in" />
                    </li>
                )}
            </ul>
        </div>
    )
}

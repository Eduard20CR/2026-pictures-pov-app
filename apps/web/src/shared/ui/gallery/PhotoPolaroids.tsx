import type { GalleryStyleProps } from './types'
import { usePhotoSequence } from './usePhotoSequence'

/** Polaroids: framed photos drop one on top of another at varied angles, like prints scattered on a table. */
export function PhotoPolaroids({ photos, label }: GalleryStyleProps) {
    const shown = usePhotoSequence(photos, { everyMs: 3000, keep: 12, initial: 6 })
    return (
        <ul aria-label={label} className="relative h-full w-full overflow-hidden">
            {shown.map((item) => (
                // Placed at random when it appears; it never moves once it lands.
                <li key={item.key} className="absolute"
                    style={{
                        left: `${4 + item.random[0] * 62}%`,
                        top: `${4 + item.random[1] * 48}%`,
                        transform: `rotate(${(item.random[2] - 0.5) * 24}deg)`,
                    }}>
                    <div className="bg-white p-2 pb-10 shadow-2xl motion-safe:animate-drop-in">
                        <img src={item.url} alt="Foto del evento" className="aspect-square w-[min(36vw,16rem)] object-cover" />
                    </div>
                </li>
            ))}
        </ul>
    )
}

/** A gallery photo: its id and its signed thumbnail link. */
export type WallPhoto = { id: string; thumbnailUrl: string }

/** What every gallery style receives. */
export type GalleryStyleProps = { photos: WallPhoto[]; label: string }

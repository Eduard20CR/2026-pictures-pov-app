/** React Query keys of the signed-in user's events. Keyed by user, so one user's cached data is never shown to another. */
export const myEventsKeys = {
    list: (userId: string | undefined) => ['my-events', userId],
    event: (userId: string | undefined, eventId: string) => ['my-events', userId, eventId],
    review: (userId: string | undefined, eventId: string) => ['my-events', userId, eventId, 'review'],
    zipExport: (userId: string | undefined, eventId: string) => ['my-events', userId, eventId, 'zip-export'],
}

/**
 * React Query keys of the signed-in user's events and invitations. Keyed by user, so one user's cached data is never shown to another.
 * Each key extends its parent, so invalidating a parent also refreshes its children.
 */
export const myEventsKeys = {
    list: (userId: string | undefined) => ['my-events', userId],
    event: (userId: string | undefined, eventId: string) => [...myEventsKeys.list(userId), eventId],
    review: (userId: string | undefined, eventId: string) => [...myEventsKeys.event(userId, eventId), 'review'],
    guestReview: (userId: string | undefined, eventId: string, guestId: string) => [...myEventsKeys.review(userId, eventId), 'guest', guestId],
    guests: (userId: string | undefined, eventId: string) => [...myEventsKeys.event(userId, eventId), 'guests'],
    zipExport: (userId: string | undefined, eventId: string) => [...myEventsKeys.event(userId, eventId), 'zip-export'],
    moderators: (userId: string | undefined, eventId: string) => [...myEventsKeys.event(userId, eventId), 'moderators'],
    gallery: (userId: string | undefined, eventId: string) => [...myEventsKeys.event(userId, eventId), 'gallery'],
}

export const myInvitationsKeys = {
    pending: (userId: string | undefined) => ['my-invitations', userId],
}

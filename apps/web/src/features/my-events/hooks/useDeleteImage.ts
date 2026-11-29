import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { deleteImage } from '../api/deleteImage'
import { myEventsKeys } from '../queryKeys'

export function useDeleteImage(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (imageId: string) => deleteImage(auth.user?.access_token ?? '', eventId, imageId),
        // Also on error: the review, each guest's group included, and the guests' photo counts show the current state.
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: myEventsKeys.review(auth.user?.profile.sub, eventId) }),
            queryClient.invalidateQueries({ queryKey: myEventsKeys.guests(auth.user?.profile.sub, eventId) }),
        ]),
    })
}

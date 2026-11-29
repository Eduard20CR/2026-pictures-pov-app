import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { deleteImage } from '../api/deleteImage'

export function useDeleteImage(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (imageId: string) => deleteImage(auth.user?.access_token ?? '', eventId, imageId),
        // Also on error: the review shows the current state.
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['my-events', auth.user?.profile.sub, eventId, 'review'] }),
    })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { setImageHidden } from '../api/setImageHidden'
import { myEventsKeys } from '../queryKeys'

export function useSetImageHidden(eventId: string) {
    const auth = useAuth()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ imageId, hidden }: { imageId: string, hidden: boolean }) =>
            setImageHidden(auth.user?.access_token ?? '', eventId, imageId, hidden),
        // Also on error: the review shows the current state.
        onSettled: () => queryClient.invalidateQueries({ queryKey: myEventsKeys.review(auth.user?.profile.sub, eventId) }),
    })
}

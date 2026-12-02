import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { StatusScreen } from '../../../shared/ui/StatusScreen'

// Layout route for private pages. The library renews tokens only before they expire, so a session
// whose access token expired while the app was closed is renewed here with its refresh token;
// only without one, or if Cognito refuses it (revoked, P-09), is the user sent to sign in.
export default function RequireAuth() {
    const auth = useAuth()
    const hasStarted = useRef(false)

    useEffect(() => {
        if (auth.isAuthenticated) {
            hasStarted.current = false // a later expiry gets its own renewal attempt
            return
        }
        if (auth.isLoading || auth.activeNavigator || hasStarted.current) {
            return
        }
        hasStarted.current = true
        const refreshToken = auth.user?.refresh_token

        void (async () => {
            const renewed = refreshToken ? await auth.signinSilent() : null
            if (!renewed) {
                await auth.signinRedirect()
            }
        })()
    }, [auth])

    if (auth.isAuthenticated) {
        return <Outlet />
    }
    // Signing out also passes through here: the session is gone before Cognito's page opens.
    if (auth.activeNavigator === 'signoutRedirect') {
        return <StatusScreen title="Cerrando sesión" text="Hasta pronto." />
    }
    return <StatusScreen title="Iniciando sesión" text="Te llevamos a la página para entrar." />
}

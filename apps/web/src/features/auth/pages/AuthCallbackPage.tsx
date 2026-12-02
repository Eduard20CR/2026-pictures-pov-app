import { Link, Navigate } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { buttonClasses } from '../../../shared/ui/buttonClasses'
import { StatusScreen } from '../../../shared/ui/StatusScreen'

// Cognito sends the browser back here with ?code=...; AuthProvider exchanges it for tokens.
export default function AuthCallbackPage() {
    const auth = useAuth()

    if (auth.error) {
        return (
            <StatusScreen
                icon="lock"
                title="No pudimos iniciar sesión"
                text={auth.error.message}
                action={<Link to="/" className={buttonClasses('primary')}>Volver al inicio</Link>}
            />
        )
    }

    if (auth.isAuthenticated) {
        // replace: the URL with the one-time code must not stay in the browser history.
        return <Navigate to="/my-events" replace />
    }

    return <StatusScreen title="Iniciando sesión" text="Un momento, te llevamos a tus eventos." />
}

import { Link } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { useIsAdmin } from '../auth/hooks/useIsAdmin'
import { Button } from '../../shared/ui/Button'
import { buttonClasses } from '../../shared/ui/buttonClasses'

// Public landing page. Guests never need it: they arrive through the event QR code.
export default function HomePage() {
    const auth = useAuth()
    const isAdmin = useIsAdmin()

    return (
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 p-4 text-center">
            <h1 className="text-3xl font-extrabold">Pictures POV</h1>
            <p className="text-muted">Las fotos de tu evento, desde el punto de vista de cada invitado.</p>
            <p className="text-muted">Los invitados suben sus fotos escaneando el código QR del evento, sin crear una cuenta.</p>

            {auth.isAuthenticated ? (
                <div className="flex flex-col gap-2">
                    <Link to="/my-events" className={buttonClasses('primary', true)}>Mis eventos</Link>
                    {isAdmin && (
                        <Link to="/admin/events" className={buttonClasses('secondary', true)}>Administrar eventos</Link>
                    )}
                </div>
            ) : (
                <Button fullWidth onClick={() => auth.signinRedirect()}>
                    Iniciar sesión
                </Button>
            )}
        </main>
    )
}

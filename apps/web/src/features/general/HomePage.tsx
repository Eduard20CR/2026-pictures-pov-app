import { Link } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { useIsAdmin } from '../auth/hooks/useIsAdmin'
import { Button } from '../../shared/ui/Button'
import { buttonClasses } from '../../shared/ui/buttonClasses'
import { Card } from '../../shared/ui/Card'
import { HeroCard } from '../../shared/ui/HeroCard'
import { Icon, IconBadge, type IconName } from '../../shared/ui/Icon'
import { PageLayout } from '../../shared/ui/PageLayout'

// Only what the app does today (#383): no gallery link, no self-service event creation.
const STEPS: { icon: IconName; title: string; text: string }[] = [
    { icon: 'qr', title: 'Escanean el código QR', text: 'Los invitados entran desde su teléfono, sin crear una cuenta.' },
    { icon: 'camera', title: 'Toman fotos', text: 'Las suben al momento; no las ven después.' },
    { icon: 'eye', title: 'Revisas las fotos', text: 'Tú y tus moderadores ocultan las que sobran.' },
    { icon: 'download', title: 'Descargas todo', text: 'Todas las fotos en un archivo ZIP.' },
]

// Public landing page (#383). Guests never need it: they arrive through the event QR code.
export default function HomePage() {
    const auth = useAuth()
    const isAdmin = useIsAdmin()

    const action = auth.isAuthenticated ? (
        <>
            <Link to="/my-events" className={buttonClasses('primary', true, true)}>Mis eventos</Link>
            {isAdmin && (
                <Link to="/admin/events" className={buttonClasses('secondary', true, true)}>Administrar eventos</Link>
            )}
        </>
    ) : (
        <Button fullWidth big onClick={() => auth.signinRedirect()}>
            Iniciar sesión
        </Button>
    )

    return (
        <PageLayout tone="guest" bottomAction={action}>
            <HeroCard eyebrow="Fotos de eventos" title="Las fotos de tu evento, desde el punto de vista de cada invitado." />

            <h2 id="how-it-works" className="text-lg font-bold">Cómo funciona</h2>
            <ol aria-labelledby="how-it-works" className="flex flex-col gap-4">
                {STEPS.map((step) => (
                    <li key={step.title} className="flex items-start gap-3">
                        <IconBadge name={step.icon} />
                        <div className="min-w-0">
                            <h3 className="font-semibold">{step.title}</h3>
                            <p className="text-sm text-muted">{step.text}</p>
                        </div>
                    </li>
                ))}
            </ol>

            <Card>
                <h2 className="font-bold">¿Organizas un evento?</h2>
                <p className="mt-1 text-sm text-muted">
                    Un administrador lo crea con tu correo. Crea tu cuenta con ese correo para entrar.
                </p>
            </Card>

            <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-muted">
                <Icon name="lock" className="h-4 w-4" />
                <Link to="/privacy" className="underline">Aviso de privacidad</Link>
                ·
                <Link to="/terms" className="underline">Términos de uso</Link>
            </p>
        </PageLayout>
    )
}

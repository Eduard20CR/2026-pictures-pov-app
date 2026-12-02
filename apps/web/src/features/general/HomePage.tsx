import { Link } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { useIsAdmin } from '../auth/hooks/useIsAdmin'
import { Button } from '../../shared/ui/Button'
import { buttonClasses } from '../../shared/ui/buttonClasses'
import { Card } from '../../shared/ui/Card'
import { Icon, IconBadge, type IconName } from '../../shared/ui/Icon'
import { PageLayout } from '../../shared/ui/PageLayout'
import { LandingHero } from './components/LandingHero'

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

    // Phones: big buttons in the bottom bar. Wider screens: normal buttons inside the hero.
    const actions = (bottomBar: boolean) =>
        auth.isAuthenticated ? (
            <>
                <Link to="/my-events" className={buttonClasses(bottomBar ? 'primary' : 'light', bottomBar, bottomBar)}>Mis eventos</Link>
                {isAdmin && (
                    <Link to="/admin/events" className={buttonClasses('secondary', bottomBar, bottomBar)}>Administrar eventos</Link>
                )}
            </>
        ) : (
            <Button variant={bottomBar ? 'primary' : 'light'} fullWidth={bottomBar} big={bottomBar} onClick={() => auth.signinRedirect()}>
                Iniciar sesión
            </Button>
        )

    return (
        <PageLayout bottomAction={actions(true)} bottomActionMobileOnly>
            <LandingHero
                title="Las fotos de tu evento, desde el punto de vista de cada invitado."
                subtitle="Tus invitados toman fotos escaneando el código QR. Tú las revisas y las descargas todas."
                actions={actions(false)}
            />

            <section aria-labelledby="how-it-works" className="mt-6 flex flex-col gap-4">
                <h2 id="how-it-works" className="text-2xl font-extrabold">Cómo funciona</h2>
                <ol aria-labelledby="how-it-works" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map((step, i) => (
                        <li key={step.title}>
                            <Card className="h-full">
                                <div className="flex items-center justify-between">
                                    <IconBadge name={step.icon} />
                                    <span aria-hidden className="text-4xl font-extrabold text-accent/20">0{i + 1}</span>
                                </div>
                                <h3 className="mt-4 font-bold">{step.title}</h3>
                                <p className="mt-1 text-sm text-muted">{step.text}</p>
                            </Card>
                        </li>
                    ))}
                </ol>
            </section>

            <Card className="mt-2 flex items-start gap-4">
                <IconBadge name="calendar" size="lg" />
                <div>
                    <h2 className="text-lg font-bold">¿Organizas un evento?</h2>
                    <p className="mt-1 text-muted">
                        Un administrador lo crea con tu correo. Crea tu cuenta con ese correo para entrar.
                    </p>
                </div>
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

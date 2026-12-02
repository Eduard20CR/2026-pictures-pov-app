import { Link, Outlet } from 'react-router'
import { useAuth } from 'react-oidc-context'
import { useIsAdmin } from '../features/auth/hooks/useIsAdmin'
import { useSignOut } from '../features/auth/hooks/useSignOut'
import { Icon } from '../shared/ui/Icon'
import { IconButton } from '../shared/ui/IconButton'
import { NavItem } from '../shared/ui/NavItem'

// Layout route: it must live inside the router (not around RouterProvider) so Link and useNavigate work.
// Session actions live here, on every screen (#382); guests without a session see only the name.
export default function AppLayout() {
    const auth = useAuth()
    const isAdmin = useIsAdmin()
    const signOut = useSignOut()

    return (
        <div className="group/app flex min-h-dvh flex-col">
            <header className="border-b border-line bg-white">
                <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-2 px-4">
                    <Link to="/" className="mr-auto flex min-h-11 items-center gap-2 font-extrabold">
                        <Icon name="camera" className="h-6 w-6 text-accent" />
                        Pictures POV
                    </Link>
                    {auth.isAuthenticated && (
                        <nav aria-label="Principal" className="flex items-center gap-1">
                            <NavItem to="/my-events" icon="calendar" label="Mis eventos" />
                            {isAdmin && <NavItem to="/admin/events" icon="shield" label="Administrar" />}
                            <IconButton icon="logout" aria-label="Cerrar sesión" onClick={() => void signOut()} />
                        </nav>
                    )}
                </div>
            </header>

            <div className="flex flex-1 flex-col">
                <Outlet />
            </div>

            {/* When the page has a fixed bottom action (PageLayout), the footer makes room for it. */}
            <footer className="border-t border-line bg-white p-4 text-center text-sm text-muted group-has-[[data-bottom-action]]/app:pb-28">
                © {new Date().getFullYear()} Pictures POV
            </footer>
        </div>
    )
}

import { Link, Outlet } from 'react-router'
import { buttonClasses } from '../../../shared/ui/buttonClasses'
import { StatusScreen } from '../../../shared/ui/StatusScreen'
import { useIsAdmin } from '../hooks/useIsAdmin'

// Layout route for admin pages, nested inside RequireAuth: a session exists here.
export default function RequireAdmin() {
    if (!useIsAdmin()) {
        return (
            <StatusScreen
                icon="shield"
                title="No autorizado"
                text="Esta página es solo para administradores."
                action={<Link to="/my-events" className={buttonClasses('primary')}>Ir a mis eventos</Link>}
            />
        )
    }
    return <Outlet />
}

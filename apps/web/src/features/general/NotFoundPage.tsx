import { Link } from 'react-router'
import { buttonClasses } from '../../shared/ui/buttonClasses'
import { StatusScreen } from '../../shared/ui/StatusScreen'

/** Any address the app does not know (#379). */
export default function NotFoundPage() {
    return (
        <StatusScreen
            icon="search"
            title="Página no encontrada"
            text="La dirección no existe o cambió."
            action={<Link to="/" className={buttonClasses('primary')}>Volver al inicio</Link>}
        />
    )
}

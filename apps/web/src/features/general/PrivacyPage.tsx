import { BACKUP_RETENTION_DAYS, PHOTO_RETENTION_DAYS } from '../../shared/retention'

const CONTACT_EMAIL = 'scarus.dev@gmail.com'

/** Full privacy notice for guests (#202); the guest page shows a one-line summary that links here. */
function PrivacyPage() {
    return (
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4">
            <h1 className="text-3xl font-bold">Aviso de privacidad</h1>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Qué guardamos</h2>
                <ul className="list-disc pl-5">
                    <li>Las fotos que subes.</li>
                    <li>El nombre que das en cada evento, para saber quién tomó cada foto.</li>
                    <li>
                        Un identificador de tu navegador, guardado en una cookie. Sirve para relacionar tus fotos con tu
                        nombre, contar cuántas fotos te quedan y, si el organizador lo decide, impedir que sigas subiendo.
                    </li>
                </ul>
                <p>No pedimos cuenta, correo ni teléfono.</p>
            </section>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Quién ve tus fotos</h2>
                <p>
                    Los organizadores y moderadores del evento. El organizador puede descargarlas y compartirlas, por
                    ejemplo con los demás invitados. Los administradores de la aplicación no las ven.
                </p>
            </section>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Cuándo se borran</h2>
                <p>
                    Tus fotos se borran {PHOTO_RETENTION_DAYS} días después de la fecha del evento. Los organizadores
                    pueden borrar fotos antes. Una foto borrada desaparece de inmediato, y sus copias de seguridad se
                    eliminan en un máximo de {BACKUP_RETENTION_DAYS} días.
                </p>
            </section>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Responsable y contacto</h2>
                <p>
                    El responsable es el autor de Pictures POV. Las fotos se guardan en servidores de Amazon Web
                    Services. Para pedir que se borren tus fotos o tu nombre, escribe a{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                        {CONTACT_EMAIL}
                    </a>
                    .
                </p>
            </section>
        </main>
    )
}

export default PrivacyPage

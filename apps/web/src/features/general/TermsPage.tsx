import { Link } from 'react-router'

/** Terms of use a guest accepts with their first name for an event (RF-INV-12, #39). */
function TermsPage() {
    return (
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4">
            <h1 className="text-3xl font-bold">Términos de uso</h1>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Qué puedes subir</h2>
                <ul className="list-disc pl-5">
                    <li>Sube solo fotos del evento, tomadas por ti.</li>
                    <li>No subas fotos ofensivas, ilegales ni que expongan a alguien sin su permiso.</li>
                    <li>Cada dispositivo puede subir un número limitado de fotos.</li>
                </ul>
            </section>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Qué pueden hacer los organizadores</h2>
                <p>
                    El organizador y los moderadores del evento pueden ocultar tus fotos y, si no se respetan estos
                    términos, impedir que este dispositivo siga subiendo fotos al evento. El organizador también puede
                    descargar las fotos y compartirlas.
                </p>
            </section>

            <section className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">Tus datos</h2>
                <p>
                    Qué guardamos sobre ti y cuándo se borra está en el{' '}
                    <Link to="/privacy" className="underline">aviso de privacidad</Link>.
                </p>
            </section>
        </main>
    )
}

export default TermsPage

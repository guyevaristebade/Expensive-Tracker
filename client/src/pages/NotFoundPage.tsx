import { Link } from 'react-router-dom'

export const NotFoundPage = () => (
    <main className="grid min-h-dvh place-content-center justify-items-start gap-4 bg-sky p-6">
        <h1 className="text-5xl font-extrabold">
            Cette porte ne mène nulle part
        </h1>
        <p className="text-lg">La page a été déplacée ou n’a jamais existé.</p>
        <Link to="/" className="btn btn-ink">
            Revenir à l’accueil
        </Link>
    </main>
)

import {
    Boxes,
    DoorOpen,
    House,
    Plus,
    Settings,
    ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'
import {
    Link,
    Navigate,
    NavLink,
    Outlet,
    ScrollRestoration,
} from 'react-router-dom'
import { AddSheet } from '../components/AddSheet'
import { useAuth, useHome } from './contexts'
import { HomeProvider } from './HomeProvider'

const LINKS = [
    { to: '/dashboard', label: 'Maison', Icon: House },
    { to: '/rooms', label: 'Pièces', Icon: Boxes },
    { to: '/palier', label: 'Palier', Icon: DoorOpen },
    { to: '/garanties', label: 'Garanties', Icon: ShieldCheck },
]

export const AppLayout = () => {
    const { session, trial, loading } = useAuth()
    if (loading) return <Loading />
    if (!session && !trial) return <Navigate to="/auth" replace />
    return (
        <HomeProvider>
            <Shell />
        </HomeProvider>
    )
}

const Loading = () => (
    <p
        role="status"
        className="grid min-h-dvh place-items-center text-lg font-semibold"
    >
        On ouvre la maison…
    </p>
)

const Shell = () => {
    const [adding, setAdding] = useState(false)
    const { loading, error, needsMigration, reload } = useHome()
    const { trial } = useAuth()

    if (loading) return <Loading />
    if (error)
        return (
            <div className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
                <h1 className="text-3xl font-extrabold">
                    La maison ne répond pas
                </h1>
                <p className="max-w-md text-soft">
                    Vérifiez votre connexion, puis réessayez. Détail : {error}
                </p>
                <button className="btn btn-lamp mx-auto" onClick={reload}>
                    Réessayer
                </button>
            </div>
        )

    return (
        <div className="min-h-dvh pb-24 lg:pb-0 lg:pl-56">
            <ScrollRestoration />
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col gap-1 bg-ink p-4 text-white lg:flex">
                <Link
                    to="/"
                    className="mb-6 px-3 pt-2 font-display text-xl leading-tight font-extrabold"
                >
                    Expensive Tracker
                </Link>
                {[
                    ...LINKS,
                    { to: '/settings', label: 'Réglages', Icon: Settings },
                ].map(({ to, label, Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold focus-visible:outline-lamp ${isActive ? 'bg-white text-ink' : 'hover:bg-white/10'}`
                        }
                    >
                        <Icon size={20} aria-hidden /> {label}
                    </NavLink>
                ))}
                <button
                    className="btn btn-lamp mt-auto"
                    onClick={() => setAdding(true)}
                >
                    <Plus size={20} aria-hidden /> Ajouter un achat
                </button>
            </aside>

            {trial && (
                <p className="bg-ink px-4 py-2 text-center text-sm text-white">
                    Mode essai, enregistré sur cet appareil.{' '}
                    <Link
                        to="/auth"
                        className="font-bold underline underline-offset-2"
                    >
                        Créer un compte
                    </Link>
                </p>
            )}
            {needsMigration && (
                <p className="bg-berry px-4 py-2 text-center text-sm text-white">
                    Utilisations, garanties et palier ne seront pas enregistrés
                    : la base attend la mise à jour du dossier
                    supabase/migrations.
                </p>
            )}

            <main>
                <Outlet />
            </main>

            <nav
                aria-label="Navigation"
                className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 items-end border-t-2 border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
                {LINKS.slice(0, 2).map((l) => (
                    <Tab key={l.to} {...l} />
                ))}
                <button
                    onClick={() => setAdding(true)}
                    aria-label="Ajouter un achat"
                    className="mx-auto -mt-5 mb-2 grid size-15 place-items-center rounded-full border-4 border-white bg-lamp"
                >
                    <Plus size={28} strokeWidth={3} aria-hidden />
                </button>
                {LINKS.slice(2).map((l) => (
                    <Tab key={l.to} {...l} />
                ))}
            </nav>

            {adding && <AddSheet onClose={() => setAdding(false)} />}
        </div>
    )
}

const Tab = ({ to, label, Icon }: (typeof LINKS)[number]) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `flex min-h-15 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold ${isActive ? 'text-ink' : 'text-soft'}`
        }
    >
        {({ isActive }) => (
            <>
                <Icon size={22} strokeWidth={isActive ? 2.8 : 2} aria-hidden />
                <span
                    className={
                        isActive
                            ? 'border-b-3 border-lamp'
                            : 'border-b-3 border-transparent'
                    }
                >
                    {label}
                </span>
            </>
        )}
    </NavLink>
)

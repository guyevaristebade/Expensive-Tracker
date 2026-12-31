import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../app/contexts'
import { demoHome } from '../data/demo'
import { euros, formatDate, plural } from '../domain/format'
import { kindOf } from '../domain/objects'
import { parseExpense } from '../domain/parse'
import { ObjectIcon } from '../house/HouseObject'
import { ScrubStory } from '../landing/ScrubStory'

const EXAMPLES = [
    'canapé 640 salon hier garantie 5 ans',
    'courses 45,20',
    'vélo 380 € samedi',
    'ordinateur 899 bureau le 12/03',
]
const { rooms } = demoHome()

export const HomePage = () => {
    const { session, startTrial } = useAuth()
    const navigate = useNavigate()
    const enter = () => {
        if (!session) startTrial()
        navigate('/dashboard')
    }
    const start = (
        <button className="btn btn-lamp text-lg" onClick={enter}>
            {session ? 'Ouvrir ma maison' : 'Visiter la maison d’exemple'}
        </button>
    )

    return (
        <>
            <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-4 text-ink lg:px-10">
                <span className="font-display text-xl font-extrabold">
                    Expensive Tracker
                </span>
                {!session && (
                    <Link
                        to="/auth"
                        className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
                    >
                        Se connecter
                    </Link>
                )}
            </header>
            <main>
                <ScrubStory actions={start} />
                <TryIt />
                <section className="bg-white px-5 py-16 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="display max-w-[16ch]">
                            Une app de budget compte l’argent sorti. Celle-ci
                            suit ce qui est entré.
                        </h2>
                        <dl className="mt-10 grid gap-x-14 gap-y-8 md:grid-cols-2">
                            {[
                                [
                                    'Votre maison, mois par mois',
                                    'Faites glisser le curseur : les pièces se vident ou se remplissent, les totaux suivent.',
                                ],
                                [
                                    'Les objets qui dorment',
                                    'Le robot de cuisine sorti quatre fois remonte tout seul, avec ce qu’il coûte à chaque usage.',
                                ],
                                [
                                    'Une envie face à ce que vous avez',
                                    'Avant d’acheter pour la cuisine, l’app vous rappelle ce qui n’y sert déjà pas.',
                                ],
                                [
                                    'La panne avant la fin de garantie',
                                    'Vous voyez ce qui est encore couvert, et le message au vendeur est déjà rédigé.',
                                ],
                            ].map(([t, d]) => (
                                <div
                                    key={t}
                                    className="border-t-4 border-ink pt-4"
                                >
                                    <dt className="font-display text-2xl font-extrabold">
                                        {t}
                                    </dt>
                                    <dd className="mt-1 max-w-[48ch] text-lg text-soft">
                                        {d}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>
                <section className="bg-lamp px-5 py-16 text-ink md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="display max-w-[18ch]">
                            Aucun accès à votre banque. Aucun compte pour
                            essayer.
                        </h2>
                        <button
                            className="btn btn-ink mt-8 text-lg"
                            onClick={enter}
                        >
                            {session
                                ? 'Ouvrir ma maison'
                                : 'Entrer dans la maison'}
                        </button>
                    </div>
                </section>
            </main>
            <footer className="bg-ink px-5 py-8 text-white">
                <p className="mx-auto max-w-6xl">
                    Expensive Tracker, par{' '}
                    <a
                        className="underline underline-offset-4"
                        href="https://github.com/guyevaristebade"
                        target="_blank"
                        rel="noreferrer"
                    >
                        guyevaristebade
                    </a>
                </p>
            </footer>
        </>
    )
}

/** La vraie saisie de l'app, à essayer avant d'entrer. */
const TryIt = () => {
    const [text, setText] = useState(EXAMPLES[0])
    const p = parseExpense(text, rooms)
    const facts = [
        ['Prix', p.price === null ? 'à préciser' : euros(p.price)],
        ['Pièce', p.room?.name ?? 'à choisir'],
        ['Date', formatDate(p.purchase_date)],
        [
            'Garantie',
            p.warranty_months
                ? p.warranty_months % 12
                    ? `${p.warranty_months} mois`
                    : plural(p.warranty_months / 12, 'an')
                : 'aucune',
        ],
    ]
    return (
        <section className="bg-ink px-5 py-16 text-white md:py-24">
            <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
                <div>
                    <h2 className="display">Une phrase, et c’est rangé</h2>
                    <label htmlFor="essai" className="mt-5 block text-lg">
                        Écrivez un achat comme vous le diriez :
                    </label>
                    <input
                        id="essai"
                        className="field mt-2 text-lg!"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        autoComplete="off"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                        {EXAMPLES.slice(1).map((e) => (
                            <button
                                key={e}
                                className="min-h-11 rounded-lg border-2 border-white/40 px-3 text-left hover:border-white focus-visible:outline-lamp"
                                onClick={() => setText(e)}
                            >
                                {e}
                            </button>
                        ))}
                    </div>
                </div>
                <div
                    className="rounded-2xl bg-white p-6 text-ink"
                    aria-live="polite"
                >
                    <div className="flex items-center gap-4">
                        <ObjectIcon
                            kind={kindOf(p.name)}
                            color={p.room?.color ?? '#A9D3F5'}
                            size={96}
                        />
                        <p className="min-w-0 font-display text-3xl font-extrabold break-words">
                            {p.name || 'Votre achat'}
                        </p>
                    </div>
                    <dl className="mt-5 grid grid-cols-2 gap-4">
                        {facts.map(([k, v]) => (
                            <div key={k}>
                                <dt className="text-soft">{k}</dt>
                                <dd className="text-xl font-bold tabular-nums">
                                    {v}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    )
}

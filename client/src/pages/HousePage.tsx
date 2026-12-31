import { Play, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useHome } from '../app/contexts'
import { ItemRow } from '../components/ItemRow'
import { RoomSheet } from '../components/RoomSheet'
import { euros, plural, workTime } from '../domain/format'
import { asleep, monthly, sum, warranties } from '../domain/stats'
import { House } from '../house/House'

const monthName = (m: string, month: 'short' | 'long' = 'long') =>
    new Date(
        Number(m.slice(0, 4)),
        Number(m.slice(5)) - 1,
        1
    ).toLocaleDateString('fr-FR', { month, year: 'numeric' })

export const HousePage = () => {
    const { rooms, items, wishes, hourlyRate, today } = useHome()
    const navigate = useNavigate()
    const [creating, setCreating] = useState(false)

    const months = monthly(items, today)
    const last = months.length - 1
    /** null : aujourd'hui. Sinon, l'indice du mois affiché. */
    const [cursor, setCursor] = useState<number | null>(null)
    const [playing, setPlaying] = useState(false)
    const at = cursor === null ? last : Math.min(cursor, last)
    const month = months[at]

    useEffect(() => {
        if (!playing) return
        const t = setTimeout(
            () => {
                if (at >= last) {
                    setPlaying(false)
                    setCursor(null)
                } else setCursor(at + 1)
            },
            Math.max(90, 2600 / (last + 1))
        )
        return () => clearTimeout(t)
    }, [playing, at, last])

    const visible = items.filter(
        (i) => i.purchase_date.slice(0, 7) <= month.month
    )
    const total = sum(visible)
    const peak = Math.max(...months.map((m) => m.total), 1)

    const sleeping = asleep(items, today)
    const ready = wishes.filter(
        (w) => w.status === 'waiting' && w.decide_on <= today
    )
    const ending = warranties(items, today).filter(
        (w) => w.left >= 0 && w.left <= 60
    )

    return (
        <>
            <section className="overflow-hidden bg-sky">
                <div className="mx-auto grid max-w-6xl gap-x-10 px-5 pt-7 lg:grid-cols-[5fr_6fr] lg:pt-14">
                    <div className="relative z-10 lg:pt-10">
                        <Link
                            to="/settings"
                            aria-label="Réglages"
                            className="absolute -top-2 right-0 grid size-11 place-items-center rounded-full bg-white lg:hidden"
                        >
                            <Settings size={22} aria-hidden />
                        </Link>
                        <h1 className="text-lg font-bold">
                            {at === last
                                ? 'Dans votre maison aujourd’hui'
                                : `Votre maison en ${monthName(month.month)}`}
                        </h1>
                        <p className="font-display text-5xl font-extrabold tracking-tight tabular-nums md:text-7xl">
                            {euros(Math.round(total))}
                        </p>
                        <p className="mt-1 text-lg">
                            {hourlyRate && total > 0 ? (
                                <>
                                    {workTime(total, hourlyRate)} de travail,{' '}
                                    {plural(visible.length, 'achat')}
                                </>
                            ) : (
                                <>
                                    {plural(visible.length, 'achat')} en{' '}
                                    {plural(rooms.length, 'pièce')}.{' '}
                                    {!hourlyRate && (
                                        <Link
                                            to="/settings"
                                            className="font-semibold underline underline-offset-4"
                                        >
                                            Voir en heures de travail
                                        </Link>
                                    )}
                                </>
                            )}
                        </p>
                    </div>
                    <div className="mx-auto mt-2 w-full max-w-[540px]">
                        <House
                            rooms={rooms}
                            items={visible}
                            wishes={wishes}
                            onRoom={(r) => navigate(`/rooms/${r.id}`)}
                            onStep={() => navigate('/palier')}
                            onEmpty={() => setCreating(true)}
                        />
                    </div>
                </div>
            </section>

            <section
                className="bg-ink px-5 py-6 text-white"
                aria-label="Remonter le temps"
            >
                <div className="mx-auto max-w-6xl">
                    <div className="mb-4 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-extrabold">
                                Remontez le temps
                            </h2>
                            <p className="tabular-nums">
                                {monthName(month.month)} :{' '}
                                {euros(Math.round(month.total))}
                            </p>
                        </div>
                        <button
                            className="btn btn-lamp"
                            onClick={() => {
                                setCursor(0)
                                setPlaying(true)
                            }}
                            disabled={playing || items.length === 0}
                        >
                            <Play size={18} fill="currentColor" aria-hidden />{' '}
                            Rejouer
                        </button>
                    </div>
                    <div
                        className="flex h-20 items-end gap-[2px] md:gap-1"
                        aria-hidden
                    >
                        {months.map((m, i) => (
                            <button
                                key={m.month}
                                tabIndex={-1}
                                onClick={() => {
                                    setPlaying(false)
                                    setCursor(i)
                                }}
                                className="flex h-full min-w-0 flex-1 items-end"
                            >
                                <span
                                    className={`block w-full rounded-t-sm transition-colors ${i === at ? 'bg-lamp' : i < at ? 'bg-white' : 'bg-white/25'}`}
                                    style={{
                                        height: `${m.total ? Math.max(6, (m.total / peak) * 100) : 2}%`,
                                    }}
                                />
                            </button>
                        ))}
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={last}
                        value={at}
                        aria-label="Mois affiché"
                        aria-valuetext={monthName(month.month)}
                        onChange={(e) => {
                            setPlaying(false)
                            setCursor(Number(e.target.value))
                        }}
                        className="mt-1 block h-11 w-full accent-lamp"
                    />
                    <div className="flex justify-between text-sm">
                        <span>{monthName(months[0].month, 'short')}</span>
                        <span>Aujourd’hui</span>
                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-6xl gap-x-14 gap-y-12 px-5 py-10 lg:grid-cols-2 lg:py-14">
                <section>
                    <h2 className="text-3xl font-extrabold">À réveiller</h2>
                    {sleeping.length ? (
                        <>
                            <p className="mt-1 text-soft">
                                Servis moins d’une fois par mois. Utilisez-les,
                                prêtez-les ou revendez-les.
                            </p>
                            <ul className="mt-3">
                                {sleeping.slice(0, 4).map((i) => (
                                    <ItemRow
                                        key={i.id}
                                        item={i}
                                        onOpen={() =>
                                            navigate(`/rooms/${i.room_id}`)
                                        }
                                    />
                                ))}
                            </ul>
                        </>
                    ) : (
                        <p className="mt-1 text-soft">
                            Rien ne dort chez vous. Un objet de plus de 30 €
                            utilisé moins d’une fois par mois apparaîtra ici.
                        </p>
                    )}
                </section>
                <section>
                    <h2 className="text-3xl font-extrabold">À décider</h2>
                    <ul className="mt-3 space-y-3">
                        {ready.map((w) => (
                            <li key={w.id}>
                                <Link
                                    to="/palier"
                                    className="block rounded-xl bg-lamp p-4 hover:bg-[#ffbb0f]"
                                >
                                    <b>
                                        {w.name}, {euros(w.price)}
                                    </b>
                                    <br />
                                    L’attente est finie. En avez-vous encore
                                    envie ?
                                </Link>
                            </li>
                        ))}
                        {ending.map(({ item, left }) => (
                            <li key={item.id}>
                                <Link
                                    to="/garanties"
                                    className="block rounded-xl bg-mist p-4 hover:bg-line"
                                >
                                    <b>{item.name}</b>
                                    <br />
                                    La garantie finit{' '}
                                    {left === 0
                                        ? 'aujourd’hui'
                                        : `dans ${plural(left, 'jour')}`}
                                    . Vérifiez que tout marche.
                                </Link>
                            </li>
                        ))}
                        {!ready.length && !ending.length && (
                            <li className="text-soft">
                                Rien à décider. Les envies arrivées à terme et
                                les garanties qui finissent s’afficheront ici.
                            </li>
                        )}
                    </ul>
                </section>
            </div>
            {creating && <RoomSheet onClose={() => setCreating(false)} />}
        </>
    )
}

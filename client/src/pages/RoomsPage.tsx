import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHome } from '../app/contexts'
import { Empty, Page } from '../components/Page'
import { RoomSheet } from '../components/RoomSheet'
import { euros, plural } from '../domain/format'
import { fold, kindOf } from '../domain/objects'
import { sum } from '../domain/stats'
import { ItemRow } from '../components/ItemRow'
import { HouseObject } from '../house/HouseObject'

export const RoomsPage = () => {
    const { rooms, items } = useHome()
    const [creating, setCreating] = useState(false)
    const [search, setSearch] = useState('')
    const query = fold(search.trim())
    const total = sum(items)
    const add = (
        <button className="btn btn-lamp" onClick={() => setCreating(true)}>
            <Plus size={20} aria-hidden /> Ajouter une pièce
        </button>
    )
    const found = query
        ? items.filter((i) =>
              fold(`${i.name} ${i.description}`).includes(query)
          )
        : []

    return (
        <Page
            title="Pièces"
            intro="Chaque pièce garde ses achats."
            action={rooms.length > 0 && add}
        >
            {rooms.length === 0 ? (
                <Empty
                    title="La maison est vide"
                    text="Ajoutez votre première pièce : un salon, une cuisine, ou même « Sorties » si ça vous parle."
                    action={add}
                />
            ) : (
                <>
                    <input
                        type="search"
                        className="field mb-6"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Chercher un achat dans toute la maison"
                        aria-label="Chercher un achat"
                    />
                    {query ? (
                        found.length ? (
                            <ul>
                                {found.map((i) => (
                                    <ItemRow key={i.id} item={i} />
                                ))}
                            </ul>
                        ) : (
                            <p className="text-soft">
                                Aucun achat ne contient « {search.trim()} ».
                            </p>
                        )
                    ) : (
                        <ul className="grid gap-4 sm:grid-cols-2">
                            {rooms.map((room) => {
                                const own = items
                                    .filter((i) => i.room_id === room.id)
                                    .sort((a, b) => b.price - a.price)
                                const spent = sum(own)
                                return (
                                    <li key={room.id}>
                                        <Link
                                            to={`/rooms/${room.id}`}
                                            className="block overflow-hidden rounded-xl border-4 border-ink focus-visible:outline-berry"
                                        >
                                            <span
                                                className="flex h-28 items-end gap-3 px-4"
                                                style={{
                                                    background: room.color,
                                                }}
                                            >
                                                {own.slice(0, 4).map((i) => (
                                                    <svg
                                                        key={i.id}
                                                        viewBox="0 0 48 48"
                                                        className="h-16 w-16 min-w-0 shrink"
                                                        aria-hidden
                                                    >
                                                        <HouseObject
                                                            kind={kindOf(
                                                                i.name
                                                            )}
                                                        />
                                                    </svg>
                                                ))}
                                            </span>
                                            <span className="flex items-baseline justify-between gap-3 bg-white px-4 pt-3 font-display text-xl font-extrabold">
                                                <span className="truncate">
                                                    {room.name}
                                                </span>
                                                <span className="tabular-nums">
                                                    {euros(Math.round(spent))}
                                                </span>
                                            </span>
                                            <span className="block bg-white px-4 pb-3 text-soft">
                                                {plural(own.length, 'achat')}
                                                {total > 0 &&
                                                    spent > 0 &&
                                                    `, ${Math.round((spent / total) * 100)} % de la maison`}
                                            </span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </>
            )}
            {creating && <RoomSheet onClose={() => setCreating(false)} />}
        </Page>
    )
}

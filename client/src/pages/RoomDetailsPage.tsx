import { ArrowLeft, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useHome, useToast } from '../app/contexts'
import { AddSheet } from '../components/AddSheet'
import { ConfirmButton } from '../components/ConfirmButton'
import { ItemForm } from '../components/ItemForm'
import { ItemRow } from '../components/ItemRow'
import { Empty } from '../components/Page'
import { RoomSheet } from '../components/RoomSheet'
import { Sheet } from '../components/Sheet'
import { euros, plural, workTime } from '../domain/format'
import { kindOf } from '../domain/objects'
import { costPerUse, sum } from '../domain/stats'
import type { Item } from '../domain/types'
import { HouseObject } from '../house/HouseObject'

const SORTS: Record<string, [string, (a: Item, b: Item) => number]> = {
    recent: [
        'Plus récents',
        (a, b) => b.purchase_date.localeCompare(a.purchase_date),
    ],
    price: ['Plus chers', (a, b) => b.price - a.price],
    use: ['Moins rentables', (a, b) => rank(b) - rank(a)],
}
/** Jamais utilisé d'abord, puis le plus cher par usage ; les non suivis à la fin. */
const rank = (i: Item) =>
    i.uses === null ? -1 : (costPerUse(i) ?? 1e9 + i.price)

export const RoomDetailsPage = () => {
    const { roomId } = useParams()
    const { rooms, items, hourlyRate, deleteItem, deleteRoom } = useHome()
    const navigate = useNavigate()
    const notify = useToast()
    const [sheet, setSheet] = useState<'add' | 'room' | Item | null>(null)
    const [sort, setSort] = useState('recent')

    const room = rooms.find((r) => r.id === roomId)
    if (!room)
        return (
            <div className="p-6">
                <Empty
                    title="Cette pièce n’existe plus"
                    text="Elle a peut-être été supprimée."
                    action={
                        <Link className="btn btn-lamp" to="/rooms">
                            Voir les pièces
                        </Link>
                    }
                />
            </div>
        )
    const own = items.filter((i) => i.room_id === room.id).sort(SORTS[sort][1])
    const total = sum(own)
    const add = (
        <button className="btn btn-lamp" onClick={() => setSheet('add')}>
            <Plus size={20} aria-hidden /> Ajouter un achat
        </button>
    )

    return (
        <>
            <header
                className="overflow-hidden border-b-8 border-ink"
                style={{ background: room.color }}
            >
                <div className="mx-auto max-w-4xl px-5 pt-4">
                    <Link
                        to="/rooms"
                        className="flex w-fit min-h-11 items-center gap-2 rounded-lg bg-white px-3 font-bold"
                    >
                        <ArrowLeft size={20} aria-hidden /> Pièces
                    </Link>
                    <div className="mt-4 inline-block max-w-full rounded-xl bg-white px-4 py-3">
                        <h1 className="text-4xl font-extrabold break-words">
                            {room.name}
                        </h1>
                        <p className="text-lg">
                            <b className="tabular-nums">{euros(total)}</b>
                            {hourlyRate &&
                                total > 0 &&
                                `, ${workTime(total, hourlyRate)} de travail`}
                        </p>
                    </div>
                    <div className="mt-4 flex h-24 items-end gap-4 md:h-32">
                        {[...own]
                            .sort((a, b) => b.price - a.price)
                            .slice(0, 6)
                            .map((i) => (
                                <svg
                                    key={i.id}
                                    viewBox="0 0 48 48"
                                    className="h-full max-w-28 min-w-0 flex-1"
                                    preserveAspectRatio="xMidYMax meet"
                                    aria-hidden
                                >
                                    <HouseObject kind={kindOf(i.name)} />
                                </svg>
                            ))}
                    </div>
                </div>
            </header>
            <div className="mx-auto max-w-4xl px-5 py-8">
                {own.length === 0 ? (
                    <Empty
                        title="Rien ici pour l’instant"
                        text="Ajoutez un premier achat, il viendra se poser dans la pièce."
                        action={add}
                    />
                ) : (
                    <>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                            <label className="flex items-center gap-2 font-semibold">
                                Trier
                                <select
                                    className="field w-auto!"
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                >
                                    {Object.entries(SORTS).map(
                                        ([k, [label]]) => (
                                            <option key={k} value={k}>
                                                {label}
                                            </option>
                                        )
                                    )}
                                </select>
                            </label>
                            {add}
                        </div>
                        <ul>
                            {own.map((i) => (
                                <ItemRow
                                    key={i.id}
                                    item={i}
                                    onOpen={() => setSheet(i)}
                                />
                            ))}
                        </ul>
                    </>
                )}
                <button
                    className="mt-6 min-h-11 font-semibold underline underline-offset-4"
                    onClick={() => setSheet('room')}
                >
                    Modifier la pièce
                </button>
                <div className="mt-2 max-w-xs">
                    <ConfirmButton
                        label="Supprimer la pièce"
                        confirm={
                            own.length
                                ? `Confirmer : la pièce et ${plural(own.length, 'achat')}`
                                : 'Confirmer la suppression'
                        }
                        onConfirm={async () => {
                            if (await deleteRoom(room.id)) {
                                notify(`${room.name} supprimé`)
                                navigate('/rooms')
                            }
                        }}
                    />
                </div>
            </div>
            {sheet === 'add' && (
                <AddSheet roomId={room.id} onClose={() => setSheet(null)} />
            )}
            {sheet === 'room' && (
                <RoomSheet room={room} onClose={() => setSheet(null)} />
            )}
            {sheet !== null && typeof sheet === 'object' && (
                <Sheet title={sheet.name} onClose={() => setSheet(null)}>
                    <ItemForm
                        item={sheet}
                        submitLabel="Enregistrer"
                        onDone={() => setSheet(null)}
                    />
                    <div className="mt-3">
                        <ConfirmButton
                            label="Supprimer l’achat"
                            confirm="Confirmer la suppression"
                            onConfirm={async () => {
                                if (await deleteItem(sheet.id)) {
                                    notify(`${sheet.name} supprimé`)
                                    setSheet(null)
                                }
                            }}
                        />
                    </div>
                </Sheet>
            )}
        </>
    )
}

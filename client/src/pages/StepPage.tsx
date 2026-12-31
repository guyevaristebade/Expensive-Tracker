import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useHome, useToast } from '../app/contexts'
import { AddSheet } from '../components/AddSheet'
import { SelectField } from '../components/Field'
import { Empty, Page } from '../components/Page'
import { Sheet } from '../components/Sheet'
import {
    daysBetween,
    euros,
    formatDate,
    plural,
    workTime,
} from '../domain/format'
import { isConsumable, kindOf } from '../domain/objects'
import { asleep, savedByWaiting } from '../domain/stats'
import type { Wish } from '../domain/types'
import { ObjectIcon } from '../house/HouseObject'

export const StepPage = () => {
    const { wishes, today } = useHome()
    const [adding, setAdding] = useState(false)
    const waiting = wishes
        .filter((w) => w.status === 'waiting')
        .sort((a, b) => a.decide_on.localeCompare(b.decide_on))
    const dropped = wishes.filter((w) => w.status === 'dropped')
    const saved = savedByWaiting(wishes)
    const add = (
        <button className="btn btn-lamp" onClick={() => setAdding(true)}>
            <Plus size={20} aria-hidden /> Poser une envie
        </button>
    )

    return (
        <Page
            title="Le palier"
            intro="Posez vos envies devant la porte. Si elles sont toujours là à la fin de l’attente, faites-les entrer."
            action={waiting.length > 0 && add}
        >
            {saved > 0 && (
                <p className="mb-8 rounded-xl bg-ink p-5 text-lg text-white">
                    <b className="font-display text-4xl font-extrabold tabular-nums">
                        {euros(saved)}
                    </b>
                    <br />
                    restés chez vous grâce à{' '}
                    {plural(dropped.length, 'renoncement')} :{' '}
                    {dropped
                        .map((w) => w.name)
                        .slice(0, 4)
                        .join(', ')}
                    {dropped.length > 4 && '…'}
                </p>
            )}
            {waiting.length === 0 ? (
                <Empty
                    title="Personne sur le palier"
                    text="La prochaine fois qu’un achat vous tente, posez-le ici avant de payer."
                    action={add}
                />
            ) : (
                <ul className="space-y-5">
                    {waiting.map((w) => (
                        <WishCard key={w.id} wish={w} today={today} />
                    ))}
                </ul>
            )}
            {adding && <AddSheet wish onClose={() => setAdding(false)} />}
        </Page>
    )
}

const WishCard = ({ wish, today }: { wish: Wish; today: string }) => {
    const { rooms, items, hourlyRate, saveItem, saveWish } = useHome()
    const notify = useToast()
    const [entering, setEntering] = useState(false)
    const [roomId, setRoomId] = useState(wish.room_id ?? rooms[0]?.id ?? '')
    const [busy, setBusy] = useState(false)
    const room = rooms.find((r) => r.id === wish.room_id)
    const left = Math.max(0, daysBetween(today, wish.decide_on))
    const total = Math.max(1, daysBetween(wish.created_on, wish.decide_on))
    const sleeping = room
        ? asleep(
              items.filter((i) => i.room_id === room.id),
              today
          )
        : []

    const drop = async () => {
        if (await saveWish({ ...wish, status: 'dropped' }))
            notify(`${euros(wish.price)} restent chez vous`)
    }
    const buy = async (e: React.FormEvent) => {
        e.preventDefault()
        setBusy(true)
        const consumable = isConsumable(wish.name)
        const ok =
            (await saveItem({
                id: wish.id,
                room_id: roomId,
                name: wish.name,
                description: '',
                price: wish.price,
                purchase_date: today,
                uses: consumable ? null : 0,
                warranty_months: consumable ? null : 24,
            })) && (await saveWish({ ...wish, status: 'bought' }))
        setBusy(false)
        if (ok) notify(`${wish.name} entre dans la maison`)
    }

    return (
        <li className={`rounded-2xl p-5 ${left === 0 ? 'bg-lamp' : 'bg-mist'}`}>
            <div className="flex items-center gap-4">
                <ObjectIcon
                    kind={kindOf(wish.name)}
                    color={room?.color ?? '#A9D3F5'}
                    size={72}
                />
                <div className="min-w-0">
                    <h2 className="text-2xl font-extrabold break-words">
                        {wish.name}
                    </h2>
                    <p className="text-lg tabular-nums">
                        <b>{euros(wish.price)}</b>
                        {hourlyRate &&
                            `, ${workTime(wish.price, hourlyRate)} de travail`}
                    </p>
                </div>
            </div>
            <div
                className="mt-4 h-3 overflow-hidden rounded-full bg-white"
                role="progressbar"
                aria-label="Attente"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={total - left}
            >
                <div
                    className="h-full bg-ink"
                    style={{ width: `${((total - left) / total) * 100}%` }}
                />
            </div>
            <p className="mt-2 font-semibold">
                {left === 0
                    ? 'L’attente est finie. Toujours envie ?'
                    : `Encore ${plural(left, 'jour')}, jusqu’au ${formatDate(wish.decide_on)}`}
            </p>
            <p className="mt-1">
                {sleeping.length > 0
                    ? `Côté ${room!.name}, un achat dort déjà : ${sleeping[0].name}, ${plural(sleeping[0].uses!, 'usage')} pour ${euros(sleeping[0].price)}.`
                    : wish.price >= 2 &&
                      `Pour coûter moins de 1 € par usage, il faudra s’en servir ${Math.ceil(wish.price)} fois.`}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button className="btn btn-ink" onClick={drop}>
                    J’y renonce
                </button>
                <button
                    className="btn btn-line"
                    onClick={() => setEntering(true)}
                >
                    {left === 0 ? 'Je l’achète' : 'Je l’achète sans attendre'}
                </button>
            </div>
            {entering && (
                <Sheet
                    title={`Faire entrer : ${wish.name}`}
                    onClose={() => setEntering(false)}
                >
                    <form onSubmit={buy} className="space-y-4">
                        <SelectField
                            label="Dans quelle pièce ?"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                        >
                            {rooms.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name}
                                </option>
                            ))}
                        </SelectField>
                        <button
                            className="btn btn-lamp w-full"
                            disabled={busy || !roomId}
                        >
                            Je l’achète, {euros(wish.price)}
                        </button>
                    </form>
                </Sheet>
            )}
        </li>
    )
}

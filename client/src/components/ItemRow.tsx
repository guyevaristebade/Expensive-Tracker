import { Plus } from 'lucide-react'
import { useHome } from '../app/contexts'
import { euros, plural } from '../domain/format'
import { kindOf } from '../domain/objects'
import { costPerUse } from '../domain/stats'
import type { Item } from '../domain/types'
import { ObjectIcon } from '../house/HouseObject'

/** Un achat, ce qu'il coûte à chaque usage, et le bouton pour s'en être servi. */
export const ItemRow = ({
    item,
    onOpen,
}: {
    item: Item
    onOpen?: () => void
}) => {
    const { rooms, saveItem } = useHome()
    const room = rooms.find((r) => r.id === item.room_id)
    const cost = costPerUse(item)
    const detail =
        item.uses === null
            ? item.description || 'Utilisations non comptées'
            : cost === null
              ? 'Pas encore utilisé'
              : `${euros(cost < 100 ? Number(cost.toFixed(2)) : Math.round(cost))} par usage, ${plural(item.uses, 'usage')}`
    const body = (
        <>
            <ObjectIcon
                kind={kindOf(item.name)}
                color={room?.color ?? '#A9D3F5'}
                size={56}
            />
            <span className="min-w-0 flex-1 text-left">
                <span className="flex justify-between gap-3 font-bold">
                    <span className="truncate">{item.name}</span>
                    <span className="tabular-nums">{euros(item.price)}</span>
                </span>
                <span className="block text-sm text-soft tabular-nums">
                    {detail}
                </span>
            </span>
        </>
    )
    return (
        <li className="flex items-center gap-3 border-b-2 border-line py-3 last:border-0">
            {onOpen ? (
                <button
                    onClick={onOpen}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-lg"
                >
                    {body}
                </button>
            ) : (
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    {body}
                </div>
            )}
            {item.uses !== null && (
                <button
                    onClick={() => saveItem({ ...item, uses: item.uses! + 1 })}
                    aria-label={`J’ai utilisé : ${item.name}`}
                    className="flex h-11 shrink-0 items-center rounded-lg bg-lamp px-2.5 font-bold active:translate-y-0.5"
                >
                    <Plus size={18} strokeWidth={3} aria-hidden />1
                </button>
            )}
        </li>
    )
}

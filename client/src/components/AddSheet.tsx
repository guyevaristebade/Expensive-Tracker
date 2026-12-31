import { useState } from 'react'
import { useHome, useToast } from '../app/contexts'
import { addDays, euros, formatDate, workTime } from '../domain/format'
import { kindOf } from '../domain/objects'
import { parseExpense } from '../domain/parse'
import type { Item } from '../domain/types'
import { ObjectIcon } from '../house/HouseObject'
import { SelectField } from './Field'
import { ItemForm } from './ItemForm'
import { Sheet } from './Sheet'

const WAITS = [
    [2, '2 jours'],
    [7, '7 jours'],
    [30, '30 jours'],
] as const

/** Un achat fait, ou une envie à laisser patienter : une seule phrase pour les deux. */
export const AddSheet = ({
    onClose,
    roomId,
    wish: startAsWish = false,
}: {
    onClose: () => void
    roomId?: string
    wish?: boolean
}) => {
    const { rooms, today, hourlyRate, saveItem, saveWish } = useHome()
    const notify = useToast()
    const [text, setText] = useState('')
    const [isWish, setIsWish] = useState(startAsWish)
    const [wait, setWait] = useState(30)
    const [chosenRoom, setChosenRoom] = useState(roomId ?? '')
    const [details, setDetails] = useState<Item | null>(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const parsed = parseExpense(text, rooms, today)
    const room =
        rooms.find((r) => r.id === chosenRoom) ??
        parsed.room ??
        (rooms.length === 1 ? rooms[0] : null)

    const toItem = (): Item => ({
        id: crypto.randomUUID(),
        room_id: room?.id ?? '',
        name: parsed.name,
        description: '',
        price: parsed.price ?? 0,
        purchase_date: parsed.purchase_date,
        uses: parsed.uses,
        warranty_months: parsed.warranty_months,
    })

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!parsed.name)
            return setError(
                'Écrivez ce que c’est, par exemple « lampe 45 salon ».'
            )
        if (parsed.price === null)
            return setError('Il manque le prix, par exemple « lampe 45 ».')
        if (!isWish && !room) return setError('Choisissez une pièce.')
        setBusy(true)
        const ok = isWish
            ? await saveWish({
                  id: crypto.randomUUID(),
                  name: parsed.name,
                  price: parsed.price,
                  room_id: room?.id ?? null,
                  created_on: today,
                  decide_on: addDays(today, wait),
                  status: 'waiting',
              })
            : await saveItem(toItem())
        setBusy(false)
        if (!ok) return
        notify(
            isWish
                ? `${parsed.name} attend sur le palier`
                : `${parsed.name} ajouté dans ${room!.name}`
        )
        onClose()
    }

    if (details)
        return (
            <Sheet title="Ajouter un achat" onClose={onClose}>
                <ItemForm
                    item={details}
                    submitLabel="Ajouter l’achat"
                    onDone={onClose}
                />
            </Sheet>
        )

    return (
        <Sheet
            title={isWish ? 'Laisser patienter une envie' : 'Ajouter un achat'}
            onClose={onClose}
        >
            <form onSubmit={submit} className="space-y-4" noValidate>
                <div
                    className="grid grid-cols-2 rounded-xl bg-mist p-1"
                    role="group"
                    aria-label="Type"
                >
                    {[false, true].map((w) => (
                        <button
                            key={String(w)}
                            type="button"
                            aria-pressed={isWish === w}
                            onClick={() => setIsWish(w)}
                            className={`min-h-11 rounded-lg font-bold ${isWish === w ? 'bg-ink text-white' : ''}`}
                        >
                            {w ? 'J’en ai envie' : 'C’est acheté'}
                        </button>
                    ))}
                </div>
                <div>
                    <label
                        htmlFor="phrase"
                        className="mb-1 block font-semibold"
                    >
                        Écrivez comme vous parlez
                    </label>
                    <input
                        id="phrase"
                        className="field text-lg!"
                        autoFocus
                        autoComplete="off"
                        value={text}
                        placeholder={
                            isWish
                                ? 'casque 229 bureau'
                                : 'canapé 640 salon hier garantie 5 ans'
                        }
                        aria-invalid={!!error}
                        aria-describedby={error ? 'phrase-error' : undefined}
                        onChange={(e) => {
                            setText(e.target.value)
                            setError('')
                        }}
                    />
                    {error && (
                        <p
                            id="phrase-error"
                            className="mt-1 text-sm font-semibold text-berry"
                        >
                            {error}
                        </p>
                    )}
                </div>
                <div
                    className="flex items-center gap-4 rounded-xl bg-mist p-3"
                    aria-live="polite"
                >
                    <ObjectIcon
                        kind={kindOf(parsed.name)}
                        color={room?.color ?? '#A9D3F5'}
                        size={64}
                    />
                    <div className="min-w-0">
                        <p className="truncate text-lg font-bold">
                            {parsed.name || 'Votre achat'}{' '}
                            {parsed.price !== null && (
                                <span className="tabular-nums">
                                    {euros(parsed.price)}
                                </span>
                            )}
                        </p>
                        <p className="text-sm text-soft">
                            {isWish
                                ? `À décider le ${formatDate(addDays(today, wait))}`
                                : `Acheté le ${formatDate(parsed.purchase_date)}${parsed.warranty_months ? `, garanti ${parsed.warranty_months % 12 ? `${parsed.warranty_months} mois` : `${parsed.warranty_months / 12} an${parsed.warranty_months > 12 ? 's' : ''}`}` : ''}`}
                        </p>
                        {hourlyRate && !!parsed.price && (
                            <p className="text-sm font-semibold">
                                {workTime(parsed.price, hourlyRate)} de travail
                            </p>
                        )}
                    </div>
                </div>
                {isWish && (
                    <fieldset>
                        <legend className="mb-1 font-semibold">
                            Je décide dans
                        </legend>
                        <div className="grid grid-cols-3 gap-2">
                            {WAITS.map(([days, label]) => (
                                <button
                                    key={days}
                                    type="button"
                                    aria-pressed={wait === days}
                                    onClick={() => setWait(days)}
                                    className={`min-h-11 rounded-lg border-2 font-bold ${wait === days ? 'border-ink bg-ink text-white' : 'border-line'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                )}
                {rooms.length > 0 ? (
                    <SelectField
                        label="Pièce"
                        value={room?.id ?? ''}
                        onChange={(e) => {
                            setChosenRoom(e.target.value)
                            setError('')
                        }}
                    >
                        <option value="">Choisir une pièce</option>
                        {rooms.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name}
                            </option>
                        ))}
                    </SelectField>
                ) : (
                    <p className="text-soft">
                        Créez d’abord une pièce dans l’onglet Pièces.
                    </p>
                )}
                <button
                    className="btn btn-lamp w-full"
                    disabled={busy || (!isWish && rooms.length === 0)}
                >
                    {isWish ? 'Mettre sur le palier' : 'Ajouter l’achat'}
                </button>
                {!isWish && rooms.length > 0 && (
                    <button
                        type="button"
                        className="min-h-11 w-full font-semibold underline underline-offset-4"
                        onClick={() => setDetails(toItem())}
                    >
                        Remplir les détails à la main
                    </button>
                )}
            </form>
        </Sheet>
    )
}

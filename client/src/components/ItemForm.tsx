import { useState } from 'react'
import { useHome, useToast } from '../app/contexts'
import type { Item } from '../domain/types'
import { toNumber } from '../domain/format'
import { Field, SelectField } from './Field'

export const ItemForm = ({
    item,
    submitLabel,
    onDone,
}: {
    item: Item
    submitLabel: string
    onDone: () => void
}) => {
    const { rooms, today, saveItem } = useHome()
    const notify = useToast()
    const [form, setForm] = useState({
        name: item.name,
        price: item.price ? String(item.price).replace('.', ',') : '',
        date: item.purchase_date,
        room: item.room_id,
        warranty: item.warranty_months ? String(item.warranty_months) : '',
        track: item.uses !== null,
        uses: String(item.uses ?? 0),
        description: item.description,
    })
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [busy, setBusy] = useState(false)
    const set =
        (key: string) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            setForm((f) => ({ ...f, [key]: e.target.value }))

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        const price = toNumber(form.price)
        const warranty = form.warranty ? toNumber(form.warranty) : null
        const uses = toNumber(form.uses)
        const found: Record<string, string> = {}
        if (!form.name.trim()) found.name = 'Donnez un nom à cet achat.'
        if (price === null)
            found.price = 'Entrez un montant, par exemple 45,90.'
        if (!form.date || form.date > today)
            found.date = 'Choisissez une date passée.'
        if (!form.room) found.room = 'Choisissez une pièce.'
        if (form.warranty && !Number.isInteger(warranty))
            found.warranty = 'Entrez un nombre de mois.'
        if (form.track && !Number.isInteger(uses))
            found.uses = 'Entrez un nombre entier.'
        setErrors(found)
        if (Object.keys(found).length) return
        setBusy(true)
        const ok = await saveItem({
            ...item,
            name: form.name.trim(),
            price: price!,
            purchase_date: form.date,
            room_id: form.room,
            warranty_months: warranty || null,
            uses: form.track ? uses : null,
            description: form.description.trim(),
        })
        setBusy(false)
        if (!ok) return
        notify(`${form.name.trim()} enregistré`)
        onDone()
    }

    return (
        <form onSubmit={submit} className="space-y-4" noValidate>
            <Field
                label="Nom"
                value={form.name}
                onChange={set('name')}
                error={errors.name}
            />
            <div className="grid grid-cols-2 gap-3">
                <Field
                    label="Prix en euros"
                    inputMode="decimal"
                    value={form.price}
                    onChange={set('price')}
                    error={errors.price}
                />
                <Field
                    label="Date d’achat"
                    type="date"
                    max={today}
                    value={form.date}
                    onChange={set('date')}
                    error={errors.date}
                />
            </div>
            <SelectField
                label="Pièce"
                value={form.room}
                onChange={set('room')}
                error={errors.room}
            >
                <option value="">Choisir une pièce</option>
                {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                        {r.name}
                    </option>
                ))}
            </SelectField>
            <Field
                label="Garantie en mois"
                inputMode="numeric"
                value={form.warranty}
                onChange={set('warranty')}
                error={errors.warranty}
                hint="24 mois pour un achat chez un professionnel en France. Vide : pas de suivi."
            />
            <label className="flex min-h-11 items-center gap-3 font-semibold">
                <input
                    type="checkbox"
                    className="size-5 accent-ink"
                    checked={form.track}
                    onChange={(e) =>
                        setForm((f) => ({ ...f, track: e.target.checked }))
                    }
                />
                Compter les utilisations
            </label>
            {form.track && (
                <Field
                    label="Utilisations jusqu’ici"
                    inputMode="numeric"
                    value={form.uses}
                    onChange={set('uses')}
                    error={errors.uses}
                />
            )}
            <Field
                label="Note (facultatif)"
                value={form.description}
                onChange={set('description')}
                placeholder="Magasin, numéro de série…"
            />
            <button className="btn btn-lamp w-full" disabled={busy}>
                {submitLabel}
            </button>
        </form>
    )
}

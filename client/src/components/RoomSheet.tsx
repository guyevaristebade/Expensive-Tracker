import { useState } from 'react'
import { useHome, useToast } from '../app/contexts'
import type { Room } from '../domain/types'
import { Field } from './Field'
import { Sheet } from './Sheet'

const COLORS = [
    ['#F2789F', 'Rose'],
    ['#F58A3C', 'Orange'],
    ['#7C8CF0', 'Bleu'],
    ['#2FA58B', 'Vert'],
    ['#A868D8', 'Violet'],
    ['#D9534F', 'Rouge'],
    ['#C99A1B', 'Ocre'],
    ['#3F8FB8', 'Pétrole'],
]

export const RoomSheet = ({
    room,
    onClose,
}: {
    room?: Room
    onClose: () => void
}) => {
    const { rooms, saveRoom } = useHome()
    const notify = useToast()
    const [name, setName] = useState(room?.name ?? '')
    const [description, setDescription] = useState(room?.description ?? '')
    const [color, setColor] = useState(
        room?.color ?? COLORS[rooms.length % COLORS.length][0]
    )
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const palette = COLORS.some(([c]) => c === color)
        ? COLORS
        : [[color, 'Couleur actuelle'], ...COLORS]

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) return setError('Donnez un nom à la pièce.')
        setBusy(true)
        const ok = await saveRoom({
            id: room?.id ?? crypto.randomUUID(),
            name: name.trim(),
            description: description.trim(),
            color,
        })
        setBusy(false)
        if (!ok) return
        notify(room ? 'Pièce modifiée' : `${name.trim()} ajouté à la maison`)
        onClose()
    }

    return (
        <Sheet
            title={room ? 'Modifier la pièce' : 'Ajouter une pièce'}
            onClose={onClose}
        >
            <form onSubmit={submit} className="space-y-4" noValidate>
                <Field
                    label="Nom"
                    value={name}
                    autoFocus
                    placeholder="Garage, salle de bain…"
                    error={error}
                    onChange={(e) => {
                        setName(e.target.value)
                        setError('')
                    }}
                />
                <Field
                    label="Description (facultatif)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <fieldset>
                    <legend className="mb-2 font-semibold">
                        Couleur des murs
                    </legend>
                    <div className="flex flex-wrap gap-2">
                        {palette.map(([c, label]) => (
                            <label key={c} className="relative">
                                <input
                                    type="radio"
                                    name="color"
                                    value={c}
                                    checked={color === c}
                                    onChange={() => setColor(c)}
                                    className="peer sr-only"
                                    aria-label={label}
                                />
                                <span
                                    className="block size-12 rounded-lg border-4 border-white outline-offset-0 peer-checked:outline-3 peer-checked:outline-ink peer-focus-visible:outline-3 peer-focus-visible:outline-berry"
                                    style={{ background: c }}
                                />
                            </label>
                        ))}
                    </div>
                </fieldset>
                <button className="btn btn-lamp w-full" disabled={busy}>
                    {room ? 'Enregistrer' : 'Ajouter la pièce'}
                </button>
            </form>
        </Sheet>
    )
}

import { useState } from 'react'
import { useHome, useToast } from '../app/contexts'
import { Empty, Page } from '../components/Page'
import { Sheet } from '../components/Sheet'
import { euros, formatDate, plural } from '../domain/format'
import { kindOf } from '../domain/objects'
import { sum, warranties } from '../domain/stats'
import type { Item } from '../domain/types'
import { ObjectIcon } from '../house/HouseObject'

const remaining = (days: number) =>
    days < 0
        ? 'Terminée'
        : days === 0
          ? 'Finit aujourd’hui'
          : days < 60
            ? `Encore ${plural(days, 'jour')}`
            : `Encore ${Math.floor(days / 30.44)} mois`

export const WarrantiesPage = () => {
    const { items, rooms, today } = useHome()
    const [claim, setClaim] = useState<Item | null>(null)
    const all = warranties(items, today)
    const active = all.filter((w) => w.left >= 0)
    const over = all.filter((w) => w.left < 0).reverse()

    return (
        <Page
            title="Garanties"
            intro={
                active.length > 0 && (
                    <>
                        <b className="text-ink">
                            {euros(Math.round(sum(active.map((w) => w.item))))}
                        </b>{' '}
                        d’achats encore couverts.
                    </>
                )
            }
        >
            {all.length === 0 ? (
                <Empty
                    title="Aucune garantie suivie"
                    text="Ajoutez un achat, par exemple « lampe 45 salon garantie 3 ans ». La fin de garantie s’affichera ici."
                />
            ) : (
                <ul>
                    {[...active, ...over].map(({ item, end, left, ratio }) => (
                        <li
                            key={item.id}
                            className="flex gap-4 border-b-2 border-line py-4 last:border-0"
                        >
                            <ObjectIcon
                                kind={kindOf(item.name)}
                                color={
                                    rooms.find((r) => r.id === item.room_id)
                                        ?.color ?? '#A9D3F5'
                                }
                                size={56}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex justify-between gap-3 font-bold">
                                    <h2 className="truncate font-sans">
                                        {item.name}
                                    </h2>
                                    <span
                                        className={
                                            left >= 0 && left <= 60
                                                ? 'text-berry'
                                                : ''
                                        }
                                    >
                                        {remaining(left)}
                                    </span>
                                </div>
                                <div className="my-2 h-2.5 overflow-hidden rounded-full bg-line">
                                    <div
                                        className={`h-full rounded-full ${left <= 60 ? 'bg-berry' : 'bg-ink'}`}
                                        style={{ width: `${ratio * 100}%` }}
                                    />
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-soft">
                                    <span>
                                        {left < 0 ? 'Finie le' : 'Jusqu’au'}{' '}
                                        {formatDate(end)}
                                    </span>
                                    {left >= 0 && (
                                        <button
                                            className="min-h-11 font-bold text-ink underline underline-offset-4"
                                            onClick={() => setClaim(item)}
                                        >
                                            Il est en panne
                                        </button>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-10 max-w-[65ch] text-sm text-soft">
                En France, la garantie légale de conformité dure 2 ans pour un
                achat, neuf ou d’occasion, chez un vendeur professionnel. Entre
                particuliers, elle ne s’applique pas.{' '}
                <a
                    className="font-semibold text-ink underline underline-offset-4"
                    href="https://www.service-public.gouv.fr/particuliers/vosdroits/F11094"
                    target="_blank"
                    rel="noreferrer"
                >
                    Lire la fiche officielle
                </a>
            </p>
            {claim && (
                <ClaimSheet item={claim} onClose={() => setClaim(null)} />
            )}
        </Page>
    )
}

const ClaimSheet = ({ item, onClose }: { item: Item; onClose: () => void }) => {
    const notify = useToast()
    const [text, setText] = useState(
        `Bonjour,\n\nJ’ai acheté chez vous « ${item.name} » le ${formatDate(item.purchase_date)}, au prix de ${euros(item.price)}. Il présente aujourd’hui le défaut suivant : [décrivez la panne].\n\nJe vous demande sa réparation ou son remplacement, sans frais, au titre de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation).\n\nJe tiens la preuve d’achat à votre disposition. Pouvez-vous m’indiquer la marche à suivre ?\n\nCordialement,`
    )
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            notify('Message copié')
            onClose()
        } catch {
            notify(
                'Copie impossible ici. Sélectionnez le texte pour le copier.',
                'error'
            )
        }
    }
    return (
        <Sheet title="Écrire au vendeur" onClose={onClose}>
            <p className="mb-3 text-soft">
                Complétez le défaut, copiez, envoyez. Ce modèle vaut pour un
                achat chez un professionnel depuis moins de 2 ans. Au-delà,
                voyez les conditions de votre garantie commerciale.
            </p>
            <textarea
                className="field min-h-72"
                aria-label="Message au vendeur"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <button className="btn btn-lamp mt-3 w-full" onClick={copy}>
                Copier le message
            </button>
        </Sheet>
    )
}

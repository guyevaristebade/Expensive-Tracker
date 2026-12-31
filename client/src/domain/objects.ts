export type ObjectKind =
    | 'sofa'
    | 'lamp'
    | 'tv'
    | 'plant'
    | 'fridge'
    | 'coffee'
    | 'bed'
    | 'bike'
    | 'books'
    | 'laptop'
    | 'table'
    | 'chair'
    | 'washer'
    | 'pot'
    | 'clothes'
    | 'basket'
    | 'box'

/** Minuscules, sans accents : « Canapé » → « canape » */
export const fold = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()

const RULES: [ObjectKind, RegExp, string[]][] = [
    ['sofa', /canape|sofa|fauteuil|pouf/, ['salon', 'sejour']],
    [
        'tv',
        /\btv\b|tele|ecran|projecteur|console|playstation|xbox|switch/,
        ['salon', 'sejour', 'loisir'],
    ],
    ['coffee', /cafe|expresso|espresso|bouilloire|theiere/, ['cuisine']],
    ['fridge', /frigo|refrigerateur|congelateur|four|micro-?onde/, ['cuisine']],
    [
        'pot',
        /casserole|poele|cocotte|robot|mixeur|blender|couteau|vaisselle|friteuse/,
        ['cuisine'],
    ],
    [
        'washer',
        /lave|seche-linge|machine a laver|aspirateur/,
        ['salle de bain', 'buanderie', 'cuisine'],
    ],
    ['bed', /\blit\b|matelas|couette|oreiller|sommier/, ['chambre']],
    [
        'clothes',
        /manteau|veste|chaussure|basket|jean|pull|robe|chemise|sac\b|vetement/,
        ['chambre', 'dressing', 'entree'],
    ],
    [
        'laptop',
        /ordi|laptop|macbook|\bpc\b|clavier|souris|imprimante|telephone|iphone|tablette|casque/,
        ['bureau'],
    ],
    ['chair', /chaise|tabouret/, ['bureau', 'salon', 'cuisine']],
    [
        'table',
        /table|bureau|commode|meuble|etagere|armoire/,
        ['salon', 'bureau'],
    ],
    [
        'bike',
        /velo|trottinette|ski|tapis de course|haltere/,
        ['garage', 'entree', 'loisir'],
    ],
    ['books', /livre|manga|\bbd\b|\bcours\b|\broman/, ['bureau', 'salon']],
    ['lamp', /lampe|lumiere|ampoule|bougie|luminaire/, ['salon', 'chambre']],
    [
        'plant',
        /plante|fleur|arbre|jardin|terreau/,
        ['salon', 'balcon', 'jardin'],
    ],
    [
        'basket',
        /courses|marche|restaurant|resto|epicerie|repas|supermarche/,
        ['cuisine', 'alimentation'],
    ],
]

const CONSUMABLE =
    /courses|marche|restaurant|resto|epicerie|repas|supermarche|loyer|essence|abonnement|cinema|billet|facture|electricite|internet|assurance|bougie|fleur|coiffeur|medecin|pharmacie/

const ruleFor = (name: string) => {
    const n = fold(name)
    return RULES.find(([, re]) => re.test(n))
}

export const kindOf = (name: string): ObjectKind => ruleFor(name)?.[0] ?? 'box'

/** Les pièces où cet objet a le plus de chances de finir. */
export const roomHints = (name: string) => ruleFor(name)?.[2] ?? []

/** Ce qui se consomme n'a ni garantie, ni coût par utilisation. */
export const isConsumable = (name: string) => CONSUMABLE.test(fold(name))

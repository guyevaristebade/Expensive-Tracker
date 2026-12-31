# Expensive Tracker

Vos dépenses rangées dans une maison. Chaque pièce (« room ») garde ce que vous y avez acheté, et l'app suit ce que ces achats deviennent.

## Ce que fait l'app

- **Maison en coupe** : les pièces s'éclairent selon ce qu'elles coûtent. Un curseur rejoue la maison mois par mois.
- **Saisie en une phrase** : « canapé 640 salon hier garantie 5 ans ». L'analyse se fait sur l'appareil.
- **Coût par usage** : un bouton +1 fait baisser le coût réel. Les achats peu utilisés remontent dans « À réveiller ».
- **Le palier** : une envie attend 2, 7 ou 30 jours, comparée à ce qui dort déjà dans la même pièce.
- **Garanties** : échéances, et message au vendeur prêt à compléter en cas de panne.
- **Prix en heures de travail**, recherche, export CSV.
- **Mode essai** sans compte, enregistré sur l'appareil.

## Démarrer

```bash
cd client
pnpm install
cp .env.example .env   # facultatif : sans ces clés, seul le mode essai est disponible
pnpm dev
```

| Commande | Effet |
| --- | --- |
| `pnpm build` | Vérifie les types et construit le site dans `dist` |
| `pnpm test` | Lance les tests |
| `pnpm lint` | Vérifie le code |
| `pnpm build:apercu` | Produit l'app dans un seul fichier HTML, en mode essai |

## Base de données

Exécutez `supabase/migrations/20261231120000_maison.sql` dans l'éditeur SQL de Supabase. Le script ne supprime aucune donnée et peut être relancé. Il ajoute `items.uses`, `items.warranty_months`, la table `wishes` et les règles d'accès (RLS). Si `rooms` ou `items` ont déjà des règles RLS plus ouvertes, supprimez-les : Postgres cumule les règles.

Sans ce script, les comptes fonctionnent, mais les utilisations, garanties et envies ne sont pas enregistrées.

## Organisation du client

- `src/domain` : règles métier pures et testées (analyse de phrase, statistiques, garanties)
- `src/data` : même contrat d'enregistrement pour l'essai local et pour Supabase
- `src/house` : dessin de la maison et des objets
- `src/landing` : page d'accueil pilotée par le défilement
- `src/pages`, `src/components`, `src/app` : écrans, formulaires, session et navigation

Le dossier `server` n'est pas utilisé par le client.

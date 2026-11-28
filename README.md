# Audit UI/UX de BETWISE — 28 novembre 2026

Cette branche ne contient pas l'application. Elle garde l'état des lieux demandé dans l'[issue n°5](https://github.com/monus1984/Betwise/issues/5#issuecomment-7242541824) : les 119 captures du robot, ses mesures, et le rapport qui les interprète. Elle part des captures de la branche `audit-ecrans`, que le robot écrase à chaque passage.

- Adresse auditée : https://betwise-iota.vercel.app
- Passage du robot : samedi 28/11/2026, de 16:53 à 17:05 UTC — [exécution n°46167564593](https://github.com/monus1984/Betwise/actions/runs/46167564593)
- Version de l'application : `999aa8d`, puis `1c631f3` à partir de 16:57 UTC (même code d'application)
- Compte : un compte de test ; 12 noms de sources et l'adresse du compte sont masqués

## Par où commencer

| Fichier | Ce qu'on y trouve |
|---|---|
| [RAPPORT.md](RAPPORT.md) | Le rapport : résumé, comparaison avec le 22/11, 14 constats classés P0 à P2, plan en 7 lots, parcours non couverts, limites, corrections |
| [MESURES.md](MESURES.md) | Les chiffres écran par écran : temps, poids, longueur, débordements, textes coupés, zones tactiles, accessibilité, et le temps passé côté serveur |
| [ECRANS-EN-TEXTE.md](ECRANS-EN-TEXTE.md) | Les écrans décrits en texte, avec les libellés tels qu'affichés — pour qui ne peut pas ouvrir les images |
| [AVIS-IA.md](AVIS-IA.md) | Les avis de Gemini, Grok, DeepSeek et ChatGPT, vérifiés point par point |
| [rapports/ecrans/](rapports/ecrans) | Les captures : [clair](rapports/ecrans/clair), [sombre](rapports/ecrans/sombre), [320 px](rapports/ecrans/petit) ; les mesures brutes : [index.json](rapports/ecrans/index.json), [hydratation.json](rapports/ecrans/hydratation.json) |
| [preuves/](preuves) | Les recadrages regardés à l'œil pour vérifier chaque constat |

## Résumé

Sur 119 états, le robot ne relève aucune erreur de console hors le 404 voulu, aucune image cassée et aucun défaut d'accessibilité. Cinq des sept constats du 22/11 sont corrigés ou ne se reproduisent plus.

**À traiter d'abord (P0)**

1. **Prédictions est lente et la base sature.** 2,5 s en médiane côté serveur, plusieurs dizaines de requêtes par affichage ; en fin de passage, quatre chargements ont pris 13 à 33 s. — [C1](RAPPORT.md#c1--prédictions-est-lente-et-la-base-sature-vite--p0)
2. **« −1 000 F » en gros pour un compte sans dépôt**, dès le premier pari, sur Coach, Bankroll et Réglages. — [C2](RAPPORT.md#c2--un-compte-sans-dépôt-voit--1-000-f--dès-son-premier-pari--p0)
3. **Les pourcentages d'avant-match restent au présent pendant et après le match.** — [C3](RAPPORT.md#c3--pendant-un-match-et-après-les-chiffres-davant-match-restent-au-présent--p0)
4. **Le rappel quotidien dit « Sûr, Audacieux et Risqué »** et ouvre le Coach au lieu des coups du jour. — [C4](RAPPORT.md#c4--le-rappel-quotidien-dit--sûr--et-nouvre-pas-les-coups-du-jour--p0)

**Ensuite (P1)**

- Prédictions propose des paris dans cinq blocs différents, sur 11 écrans (C5).
- Betster flottant et la barre « Parier sur ce match » encombrent le bas de l'écran ; plus rien n'est inaccessible depuis les correctifs du 22 au 25/11 (C6).
- « Nouveau pari » dépasse de l'écran (8 px à 360 px, 49 px à 320 px) et coupe le nom du marché ; les cartes de paris coupent les noms d'équipes (C7).
- Le détail d'un pari s'ouvre directement en modification (C8).
- L'analyse d'un match fait 10,7 écrans et donne le même résultat cinq fois ; le gras tombe sur « Autres options » ; « nombre de buts pair » figure parmi les options (C9).
- Sur Sources, « Betster d'accord » se lit mal, et une phrase porte une faute : « les tipsters IA va » (C10).
- L'application ne mesure rien de son usage (C12).

**Plus tard (P2)** : vocabulaire, 7 238 textes sous 12 px, zones tactiles, textes coupés, pages longues, délai annoncé pour les compositions, hygiène technique (C11, C13, C14).

## Ce qui n'a pas été couvert

La première ouverture avec un compte neuf ; la connexion et l'inscription réelles ; les largeurs 390 px et bureau ; les états de chargement, le réseau lent et le hors-ligne ; le clavier ouvert et le rendu sur un vrai iPhone ; l'import d'un ticket et la conversation avec Betster (IA payante) ; les états après action ; les notifications ; le lecteur d'écran. Détail au [§ 7 du rapport](RAPPORT.md#7-ce-qui-na-pas-été-couvert).

## Toutes les captures

Les captures prennent la page entière. La barre d'onglets, Betster et la barre « Parier sur ce match » y apparaissent au milieu de l'image, à leur place du premier écran.


### Connexion et inscription

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `00a-connexion` | `/connexion` | [voir](rapports/ecrans/clair/00a-connexion.jpg) | [voir](rapports/ecrans/sombre/00a-connexion.jpg) | — |
| `00b-inscription` | `/inscription` | [voir](rapports/ecrans/clair/00b-inscription.jpg) | [voir](rapports/ecrans/sombre/00b-inscription.jpg) | — |

### Prédictions (accueil)

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `01-predictions` | `/` | [voir](rapports/ecrans/clair/01-predictions.jpg) | [voir](rapports/ecrans/sombre/01-predictions.jpg) | [voir](rapports/ecrans/petit/01-predictions.jpg) |
| `01b-predictions-audacieux` — onglet Audacieux des coups du jour | `/` | [voir](rapports/ecrans/clair/01b-predictions-audacieux.jpg) | [voir](rapports/ecrans/sombre/01b-predictions-audacieux.jpg) | — |
| `01c-predictions-aide` — aide ouverte | `/` | [voir](rapports/ecrans/clair/01c-predictions-aide.jpg) | [voir](rapports/ecrans/sombre/01c-predictions-aide.jpg) | — |

### Matchs

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `02-matchs` | `/matchs` | [voir](rapports/ecrans/clair/02-matchs.jpg) | [voir](rapports/ecrans/sombre/02-matchs.jpg) | [voir](rapports/ecrans/petit/02-matchs.jpg) |
| `02b-matchs-championnat-ouvert` — premier championnat déroulé | `/matchs` | [voir](rapports/ecrans/clair/02b-matchs-championnat-ouvert.jpg) | [voir](rapports/ecrans/sombre/02b-matchs-championnat-ouvert.jpg) | [voir](rapports/ecrans/petit/02b-matchs-championnat-ouvert.jpg) |
| `02c-matchs-hier` — veille : matchs terminés, scores | `/matchs?d=2026-11-27` | [voir](rapports/ecrans/clair/02c-matchs-hier.jpg) | [voir](rapports/ecrans/sombre/02c-matchs-hier.jpg) | — |
| `02d-matchs-termines` | `/matchs?s=termines&d=2026-11-28` | [voir](rapports/ecrans/clair/02d-matchs-termines.jpg) | [voir](rapports/ecrans/sombre/02d-matchs-termines.jpg) | — |
| `02e-matchs-a-venir` | `/matchs?s=programmes&d=2026-11-28` | [voir](rapports/ecrans/clair/02e-matchs-a-venir.jpg) | [voir](rapports/ecrans/sombre/02e-matchs-a-venir.jpg) | — |
| `02f-matchs-direct` | `/matchs?f=direct` | [voir](rapports/ecrans/clair/02f-matchs-direct.jpg) | [voir](rapports/ecrans/sombre/02f-matchs-direct.jpg) | — |
| `02g-matchs-suivis` | `/matchs?f=suivis` | [voir](rapports/ecrans/clair/02g-matchs-suivis.jpg) | [voir](rapports/ecrans/sombre/02g-matchs-suivis.jpg) | — |
| `02h-matchs-recherche` | `/matchs?q=barcelona` | [voir](rapports/ecrans/clair/02h-matchs-recherche.jpg) | [voir](rapports/ecrans/sombre/02h-matchs-recherche.jpg) | — |
| `02i-matchs-recherche-vide` | `/matchs?q=zzqqxx` | [voir](rapports/ecrans/clair/02i-matchs-recherche-vide.jpg) | [voir](rapports/ecrans/sombre/02i-matchs-recherche-vide.jpg) | — |
| `02j-matchs-aide` — aide ouverte | `/matchs` | [voir](rapports/ecrans/clair/02j-matchs-aide.jpg) | [voir](rapports/ecrans/sombre/02j-matchs-aide.jpg) | — |

### Fiche d'un match

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `03a-match-analyse` | `/matchs/<id>` | [voir](rapports/ecrans/clair/03a-match-analyse.jpg) | [voir](rapports/ecrans/sombre/03a-match-analyse.jpg) | [voir](rapports/ecrans/petit/03a-match-analyse.jpg) |
| `03b-match-stats` | `/matchs/<id>?t=stats` | [voir](rapports/ecrans/clair/03b-match-stats.jpg) | [voir](rapports/ecrans/sombre/03b-match-stats.jpg) | — |
| `03c-match-compos` | `/matchs/<id>?t=compos` | [voir](rapports/ecrans/clair/03c-match-compos.jpg) | [voir](rapports/ecrans/sombre/03c-match-compos.jpg) | [voir](rapports/ecrans/petit/03c-match-compos.jpg) |
| `03c2-match-compos-direct` | `/matchs/<id>?t=compos` | [voir](rapports/ecrans/clair/03c2-match-compos-direct.jpg) | [voir](rapports/ecrans/sombre/03c2-match-compos-direct.jpg) | — |
| `03d-match-sources` | `/matchs/<id>?t=sources` | [voir](rapports/ecrans/clair/03d-match-sources.jpg) | [voir](rapports/ecrans/sombre/03d-match-sources.jpg) | — |
| `03e-match-termine` | `/matchs/<id>` | [voir](rapports/ecrans/clair/03e-match-termine.jpg) | [voir](rapports/ecrans/sombre/03e-match-termine.jpg) | — |
| `03f-match-termine-stats` | `/matchs/<id>?t=stats` | [voir](rapports/ecrans/clair/03f-match-termine-stats.jpg) | [voir](rapports/ecrans/sombre/03f-match-termine-stats.jpg) | — |
| `03g-match-termine-marches` | `/matchs/<id>?t=marches` | [voir](rapports/ecrans/clair/03g-match-termine-marches.jpg) | [voir](rapports/ecrans/sombre/03g-match-termine-marches.jpg) | — |
| `03h-match-en-direct` | `/matchs/<id>` | [voir](rapports/ecrans/clair/03h-match-en-direct.jpg) | [voir](rapports/ecrans/sombre/03h-match-en-direct.jpg) | — |
| `03i-match-sans-cote` | `/matchs/<id>` | [voir](rapports/ecrans/clair/03i-match-sans-cote.jpg) | [voir](rapports/ecrans/sombre/03i-match-sans-cote.jpg) | — |
| `03j-match-introuvable` | `/matchs/<id>` | [voir](rapports/ecrans/clair/03j-match-introuvable.jpg) | [voir](rapports/ecrans/sombre/03j-match-introuvable.jpg) | — |

### Classement d'un championnat

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `04-classement` | `/matchs/classement` | [voir](rapports/ecrans/clair/04-classement.jpg) | [voir](rapports/ecrans/sombre/04-classement.jpg) | — |

### Mes paris

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `05a-paris-en-cours` | `/paris` | [voir](rapports/ecrans/clair/05a-paris-en-cours.jpg) | [voir](rapports/ecrans/sombre/05a-paris-en-cours.jpg) | — |
| `05b-paris-regles` | `/paris?f=regles` | [voir](rapports/ecrans/clair/05b-paris-regles.jpg) | [voir](rapports/ecrans/sombre/05b-paris-regles.jpg) | — |
| `05c-paris-test` | `/paris?vue=tests` | [voir](rapports/ecrans/clair/05c-paris-test.jpg) | [voir](rapports/ecrans/sombre/05c-paris-test.jpg) | [voir](rapports/ecrans/petit/05c-paris-test.jpg) |
| `05d-detail-pari` | `/paris/<id>` | [voir](rapports/ecrans/clair/05d-detail-pari.jpg) | [voir](rapports/ecrans/sombre/05d-detail-pari.jpg) | — |

### Ajouter, saisir, importer

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `06a-ajouter` | `/paris/ajouter` | [voir](rapports/ecrans/clair/06a-ajouter.jpg) | [voir](rapports/ecrans/sombre/06a-ajouter.jpg) | — |
| `06b-nouveau-pari` | `/nouveau` | [voir](rapports/ecrans/clair/06b-nouveau-pari.jpg) | [voir](rapports/ecrans/sombre/06b-nouveau-pari.jpg) | [voir](rapports/ecrans/petit/06b-nouveau-pari.jpg) |
| `06c-nouveau-test` | `/nouveau?test=1` | [voir](rapports/ecrans/clair/06c-nouveau-test.jpg) | [voir](rapports/ecrans/sombre/06c-nouveau-test.jpg) | — |
| `06d-importer` | `/import` | [voir](rapports/ecrans/clair/06d-importer.jpg) | [voir](rapports/ecrans/sombre/06d-importer.jpg) | — |
| `06e-importer-test` | `/import?test=1` | [voir](rapports/ecrans/clair/06e-importer-test.jpg) | [voir](rapports/ecrans/sombre/06e-importer-test.jpg) | — |

### Coach, bankroll, outils

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `07a-coach` | `/coach` | [voir](rapports/ecrans/clair/07a-coach.jpg) | [voir](rapports/ecrans/sombre/07a-coach.jpg) | — |
| `07b-coach-discussion` | `/coach?v=discussion` | [voir](rapports/ecrans/clair/07b-coach-discussion.jpg) | [voir](rapports/ecrans/sombre/07b-coach-discussion.jpg) | — |
| `07c-bankroll` | `/bankroll` | [voir](rapports/ecrans/clair/07c-bankroll.jpg) | [voir](rapports/ecrans/sombre/07c-bankroll.jpg) | — |
| `07d-montantes` | `/montantes` | [voir](rapports/ecrans/clair/07d-montantes.jpg) | [voir](rapports/ecrans/sombre/07d-montantes.jpg) | — |
| `07e-montante` | `/montantes/<id>` | [voir](rapports/ecrans/clair/07e-montante.jpg) | [voir](rapports/ecrans/sombre/07e-montante.jpg) | — |
| `07f-options` | `/options` | [voir](rapports/ecrans/clair/07f-options.jpg) | [voir](rapports/ecrans/sombre/07f-options.jpg) | [voir](rapports/ecrans/petit/07f-options.jpg) |

### Sources

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `08a-sources` | `/sources` | [voir](rapports/ecrans/clair/08a-sources.jpg) | [voir](rapports/ecrans/sombre/08a-sources.jpg) | — |
| `08b-sources-analyse` | `/sources?f=analyse` | [voir](rapports/ecrans/clair/08b-sources-analyse.jpg) | [voir](rapports/ecrans/sombre/08b-sources-analyse.jpg) | — |
| `08d-sources-suivies` | `/sources?f=suivies` | [voir](rapports/ecrans/clair/08d-sources-suivies.jpg) | [voir](rapports/ecrans/sombre/08d-sources-suivies.jpg) | — |
| `08c-sources-classement` | `/sources?f=classement` | [voir](rapports/ecrans/clair/08c-sources-classement.jpg) | [voir](rapports/ecrans/sombre/08c-sources-classement.jpg) | — |
| `08d-sources-decouvrir` | `/sources?f=decouvrir` | [voir](rapports/ecrans/clair/08d-sources-decouvrir.jpg) | [voir](rapports/ecrans/sombre/08d-sources-decouvrir.jpg) | — |
| `08e-source-modele` | `/sources/<id>` | [voir](rapports/ecrans/clair/08e-source-modele.jpg) | [voir](rapports/ecrans/sombre/08e-source-modele.jpg) | [voir](rapports/ecrans/petit/08e-source-modele.jpg) |
| `08f-source-coups-du-jour` | `/sources/<id>` | [voir](rapports/ecrans/clair/08f-source-coups-du-jour.jpg) | [voir](rapports/ecrans/sombre/08f-source-coups-du-jour.jpg) | — |
| `08g-nouvelle-source` | `/sources/nouvelle` | [voir](rapports/ecrans/clair/08g-nouvelle-source.jpg) | [voir](rapports/ecrans/sombre/08g-nouvelle-source.jpg) | — |
| `08h-comparer` | `/sources/comparer` | [voir](rapports/ecrans/clair/08h-comparer.jpg) | [voir](rapports/ecrans/sombre/08h-comparer.jpg) | — |

### Bilan, notifications, réglages

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `09a-bilan` | `/bilan` | [voir](rapports/ecrans/clair/09a-bilan.jpg) | [voir](rapports/ecrans/sombre/09a-bilan.jpg) | — |
| `09b-notifications` | `/notifications` | [voir](rapports/ecrans/clair/09b-notifications.jpg) | [voir](rapports/ecrans/sombre/09b-notifications.jpg) | — |
| `09c-reglages` | `/reglages` | [voir](rapports/ecrans/clair/09c-reglages.jpg) | [voir](rapports/ecrans/sombre/09c-reglages.jpg) | — |

### Page inexistante

| État | Route | Clair | Sombre | 320 px |
|---|---|---|---|---|
| `10-page-inexistante` | `/page-qui-n-existe-pas` | [voir](rapports/ecrans/clair/10-page-inexistante.jpg) | [voir](rapports/ecrans/sombre/10-page-inexistante.jpg) | — |

## Refaire le passage

Dans l'onglet Actions du dépôt, lancer « audit-ecrans ». Le robot écrit ses résultats dans la branche `audit-ecrans` en écrasant les précédents. Les temps côté serveur se lisent dans les journaux d'exécution de Vercel (lignes `[perf]`), dans l'heure qui suit. Tant que la vitesse de Prédictions n'est pas corrigée, éviter de le lancer avant un grand match : il ralentit l'application pendant son passage.


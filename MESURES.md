# Mesures du robot, écran par écran — 28/11/2026

Source : `rapports/ecrans/index.json` et `rapports/ecrans/hydratation.json` (passage du robot de 16:53 à 17:05 UTC, https://betwise-iota.vercel.app). Ce fichier est fabriqué par un script à partir de ces deux fichiers : aucun chiffre n'est saisi à la main.

## Comment lire les colonnes

- **Doc. complet** : temps entre le départ de la page et la fin de réception du document (`domContentLoadedEventEnd`), en millisecondes. La page étant envoyée au fil de l'eau, ce temps contient presque tout le travail du serveur.
- **Réseau calme** : chronomètre du robot, du départ jusqu'à ce que plus rien ne se charge.
- **Poids** : octets transférés pour cet écran (le premier écran d'une passe paie le téléchargement du code ; les suivants profitent du cache).
- **Long.** : hauteur de la page comptée en écrans (780 px de haut à 360 px de large, 640 px à 320 px).
- **Déb.** : largeur qui dépasse de l'écran, en pixels (0 = rien ne dépasse).
- **Coupés** : textes terminés par « … » parce qu'ils ne tiennent pas sur une ligne. Les coupes sur plusieurs lignes ne sont pas comptées (limite du robot).
- **< 44 / total** et **< 24** : zones cliquables dont un côté fait moins de 44 px, puis moins de 24 px. Comptage brut, liens de texte compris.
- **< 12 px** : nombre de textes affichés en moins de 12 px.
- **Betster** : nombre de zones cliquables qui passent sous le bouton flottant quand on fait défiler la page (« — » : pas de bouton sur cet écran).
- **Axe** : violations d'accessibilité relevées par axe-core (règles WCAG 2.0 A/AA, 2.1 AA, 2.2 AA). Non lancé sur la passe 320 px.
- **Console** : erreurs de console pendant le chargement.

Le robot tourne dans un centre de données aux États-Unis, sur un réseau rapide. Les temps servent à comparer les écrans entre eux, pas à dire ce que vit un téléphone à Abidjan. La valeur « ttfb » de l'index vaut 4 à 33 ms sur toutes les pages, y compris celles que le serveur met plus de 2 s à préparer : je ne sais pas l'expliquer, elle n'est donc pas reprise ici.

## Thème clair, 360 × 780 — 55 états

| État | Route | Doc. complet | Réseau calme | Poids | Long. | Déb. | Coupés | < 44 / total | < 24 | < 12 px | Betster | Axe | Console |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| [00a-connexion](rapports/ecrans/clair/00a-connexion.jpg) | `/connexion` | 292 ms | 1 129 ms | 250 Ko | 1 | 0 | 0 | 2 / 5 | 1 | 0 | — | 0 | 0 |
| [00b-inscription](rapports/ecrans/clair/00b-inscription.jpg) | `/inscription` | 197 ms | 906 ms | 7 Ko | 1,1 | 0 | 0 | 3 / 7 | 2 | 0 | — | 0 | 0 |
| [01-predictions](rapports/ecrans/clair/01-predictions.jpg) | `/` | 4 893 ms | 6 818 ms | 350 Ko | 11,3 | 0 | 0 | 54 / 82 | 7 | 274 | 67 | 0 | 0 |
| [01b-predictions-audacieux](rapports/ecrans/clair/01b-predictions-audacieux.jpg) — onglet Audacieux des coups du jour | `/` | 2 737 ms | 3 910 ms | 59 Ko | 11,3 | 0 | 0 | 54 / 82 | 7 | 274 | 67 | 0 | 0 |
| [01c-predictions-aide](rapports/ecrans/clair/01c-predictions-aide.jpg) — aide ouverte | `/` | 2 928 ms | 4 014 ms | 58 Ko | 11,3 | 0 | 0 | 58 / 85 | 7 | 279 | — | 0 | 0 |
| [02-matchs](rapports/ecrans/clair/02-matchs.jpg) | `/matchs` | 1 111 ms | 2 623 ms | 55 Ko | 4 | 0 | 0 | 131 / 300 | 0 | 314 | 202 | 0 | 0 |
| [02b-matchs-championnat-ouvert](rapports/ecrans/clair/02b-matchs-championnat-ouvert.jpg) — premier championnat déroulé | `/matchs` | 1 111 ms | 2 545 ms | 53 Ko | 4,9 | 0 | 0 | 132 / 301 | 0 | 314 | 2 | 0 | 0 |
| [02c-matchs-hier](rapports/ecrans/clair/02c-matchs-hier.jpg) — veille : matchs terminés, scores | `/matchs?d=2026-11-27` | 986 ms | 2 111 ms | 31 Ko | 3,3 | 0 | 0 | 37 / 123 | 0 | 154 | 2 | 0 | 0 |
| [02d-matchs-termines](rapports/ecrans/clair/02d-matchs-termines.jpg) | `/matchs?s=termines&d=2026-11-28` | 916 ms | 2 337 ms | 55 Ko | 6,9 | 0 | 0 | 47 / 136 | 0 | 132 | 110 | 0 | 0 |
| [02e-matchs-a-venir](rapports/ecrans/clair/02e-matchs-a-venir.jpg) | `/matchs?s=programmes&d=2026-11-28` | 1 039 ms | 2 441 ms | 37 Ko | 3,5 | 0 | 0 | 100 / 193 | 0 | 238 | 121 | 0 | 0 |
| [02f-matchs-direct](rapports/ecrans/clair/02f-matchs-direct.jpg) | `/matchs?f=direct` | 895 ms | 2 267 ms | 47 Ko | 4,7 | 0 | 0 | 65 / 129 | 0 | 154 | 77 | 0 | 0 |
| [02g-matchs-suivis](rapports/ecrans/clair/02g-matchs-suivis.jpg) | `/matchs?f=suivis` | 660 ms | 1 479 ms | 14 Ko | 1 | 0 | 0 | 9 / 33 | 0 | 42 | 7 | 0 | 0 |
| [02h-matchs-recherche](rapports/ecrans/clair/02h-matchs-recherche.jpg) | `/matchs?q=barcelona` | 715 ms | 1 975 ms | 26 Ko | 1,7 | 0 | 0 | 18 / 35 | 0 | 42 | 21 | 0 | 0 |
| [02i-matchs-recherche-vide](rapports/ecrans/clair/02i-matchs-recherche-vide.jpg) | `/matchs?q=zzqqxx` | 529 ms | 1 273 ms | 13 Ko | 1 | 0 | 0 | 4 / 10 | 0 | 6 | 4 | 0 | 0 |
| [02j-matchs-aide](rapports/ecrans/clair/02j-matchs-aide.jpg) — aide ouverte | `/matchs` | 1 045 ms | 2 339 ms | 50 Ko | 4 | 0 | 0 | 134 / 302 | 0 | 319 | — | 0 | 0 |
| [03a-match-analyse](rapports/ecrans/clair/03a-match-analyse.jpg) | `/matchs/<id>` | 1 006 ms | 1 831 ms | 38 Ko | 10,7 | 0 | 2 | 104 / 285 | 25 | 591 | 197 | 0 | 0 |
| [03b-match-stats](rapports/ecrans/clair/03b-match-stats.jpg) | `/matchs/<id>?t=stats` | 1 215 ms | 2 171 ms | 13 Ko | 2,1 | 0 | 2 | 10 / 17 | 2 | 66 | 6 | 0 | 0 |
| [03c-match-compos](rapports/ecrans/clair/03c-match-compos.jpg) | `/matchs/<id>?t=compos` | 676 ms | 1 550 ms | 11 Ko | 1,4 | 0 | 0 | 9 / 16 | 1 | 23 | 5 | 0 | 0 |
| [03c2-match-compos-direct](rapports/ecrans/clair/03c2-match-compos-direct.jpg) | `/matchs/<id>?t=compos` | 1 005 ms | 1 883 ms | 16 Ko | 3 | 0 | 5 | 10 / 17 | 1 | 71 | 5 | 0 | 0 |
| [03d-match-sources](rapports/ecrans/clair/03d-match-sources.jpg) | `/matchs/<id>?t=sources` | 667 ms | 1 699 ms | 13 Ko | 1,8 | 0 | 0 | 12 / 19 | 4 | 25 | 5 | 0 | 0 |
| [03e-match-termine](rapports/ecrans/clair/03e-match-termine.jpg) | `/matchs/<id>` | 709 ms | 1 454 ms | 30 Ko | 9,2 | 0 | 0 | 60 / 245 | 14 | 591 | 181 | 0 | 0 |
| [03f-match-termine-stats](rapports/ecrans/clair/03f-match-termine-stats.jpg) | `/matchs/<id>?t=stats` | 1 088 ms | 1 862 ms | 14 Ko | 2,9 | 0 | 1 | 9 / 15 | 2 | 69 | 4 | 0 | 0 |
| [03g-match-termine-marches](rapports/ecrans/clair/03g-match-termine-marches.jpg) | `/matchs/<id>?t=marches` | 606 ms | 1 391 ms | 30 Ko | 9,2 | 0 | 0 | 60 / 245 | 14 | 591 | 181 | 0 | 0 |
| [03h-match-en-direct](rapports/ecrans/clair/03h-match-en-direct.jpg) | `/matchs/<id>` | 840 ms | 1 864 ms | 33 Ko | 10,1 | 0 | 1 | 68 / 262 | 27 | 619 | 184 | 0 | 0 |
| [03i-match-sans-cote](rapports/ecrans/clair/03i-match-sans-cote.jpg) | `/matchs/<id>` | 996 ms | 1 825 ms | 33 Ko | 10,7 | 0 | 2 | 104 / 285 | 25 | 591 | 197 | 0 | 0 |
| [03j-match-introuvable](rapports/ecrans/clair/03j-match-introuvable.jpg) | `/matchs/<id>` | 524 ms | 1 550 ms | 7 Ko | 1 | 0 | 0 | 0 / 1 | 0 | 0 | — | 0 | 0 |
| [04-classement](rapports/ecrans/clair/04-classement.jpg) | `/matchs/classement` | 531 ms | 1 536 ms | 13 Ko | 1,5 | 0 | 5 | 42 / 48 | 1 | 14 | 3 | 0 | 0 |
| [05a-paris-en-cours](rapports/ecrans/clair/05a-paris-en-cours.jpg) | `/paris` | 706 ms | 1 860 ms | 25 Ko | 1,2 | 0 | 0 | 13 / 19 | 4 | 12 | 7 | 0 | 0 |
| [05b-paris-regles](rapports/ecrans/clair/05b-paris-regles.jpg) | `/paris?f=regles` | 469 ms | 1 566 ms | 13 Ko | 1 | 0 | 0 | 8 / 14 | 0 | 6 | 5 | 0 | 0 |
| [05c-paris-test](rapports/ecrans/clair/05c-paris-test.jpg) | `/paris?vue=tests` | 552 ms | 1 754 ms | 36 Ko | 7,7 | 0 | 12 | 56 / 64 | 45 | 123 | 37 | 0 | 0 |
| [05d-detail-pari](rapports/ecrans/clair/05d-detail-pari.jpg) | `/paris/<id>` | 812 ms | 1 516 ms | 31 Ko | 2,1 | 0 | 0 | 7 / 19 | 3 | 18 | 6 | 0 | 0 |
| [06a-ajouter](rapports/ecrans/clair/06a-ajouter.jpg) | `/paris/ajouter` | 487 ms | 2 248 ms | 17 Ko | 1,2 | 0 | 0 | 3 / 13 | 1 | 5 | 6 | 0 | 0 |
| [06b-nouveau-pari](rapports/ecrans/clair/06b-nouveau-pari.jpg) | `/nouveau` | 788 ms | 1 528 ms | 27 Ko | 2,2 | 8 | 0 | 69 / 100 | 0 | 6 | — | 0 | 0 |
| [06c-nouveau-test](rapports/ecrans/clair/06c-nouveau-test.jpg) | `/nouveau?test=1` | 535 ms | 1 344 ms | 20 Ko | 2,5 | 8 | 0 | 69 / 100 | 0 | 6 | — | 0 | 0 |
| [06d-importer](rapports/ecrans/clair/06d-importer.jpg) | `/import` | 412 ms | 1 299 ms | 27 Ko | 1,7 | 0 | 0 | 5 / 15 | 0 | 8 | — | 0 | 0 |
| [06e-importer-test](rapports/ecrans/clair/06e-importer-test.jpg) | `/import?test=1` | 621 ms | 1 471 ms | 12 Ko | 1,8 | 0 | 0 | 5 / 15 | 0 | 8 | — | 0 | 0 |
| [07a-coach](rapports/ecrans/clair/07a-coach.jpg) | `/coach` | 726 ms | 1 823 ms | 22 Ko | 1,8 | 0 | 0 | 11 / 21 | 2 | 14 | 10 | 0 | 0 |
| [07b-coach-discussion](rapports/ecrans/clair/07b-coach-discussion.jpg) | `/coach?v=discussion` | 443 ms | 1 317 ms | 8 Ko | 1,2 | 0 | 0 | 7 / 17 | 1 | 6 | — | 0 | 0 |
| [07c-bankroll](rapports/ecrans/clair/07c-bankroll.jpg) | `/bankroll` | 541 ms | 1 795 ms | 13 Ko | 1,4 | 0 | 0 | 8 / 14 | 0 | 13 | 4 | 0 | 0 |
| [07d-montantes](rapports/ecrans/clair/07d-montantes.jpg) | `/montantes` | 537 ms | 1 766 ms | 14 Ko | 1 | 0 | 0 | 4 / 12 | 0 | 9 | 4 | 0 | 0 |
| [07e-montante](rapports/ecrans/clair/07e-montante.jpg) | `/montantes/<id>` | 1 379 ms | 2 267 ms | 22 Ko | 2,1 | 0 | 0 | 19 / 28 | 0 | 32 | 19 | 0 | 0 |
| [07f-options](rapports/ecrans/clair/07f-options.jpg) | `/options` | 646 ms | 1 961 ms | 54 Ko | 6,6 | 0 | 0 | 142 / 188 | 81 | 235 | 125 | 0 | 0 |
| [08a-sources](rapports/ecrans/clair/08a-sources.jpg) | `/sources` | 2 035 ms | 3 232 ms | 33 Ko | 4 | 0 | 0 | 18 / 31 | 11 | 83 | 22 | 0 | 0 |
| [08b-sources-analyse](rapports/ecrans/clair/08b-sources-analyse.jpg) | `/sources?f=analyse` | 425 ms | 1 580 ms | 19 Ko | 1,7 | 0 | 0 | 10 / 16 | 3 | 50 | 7 | 0 | 0 |
| [08d-sources-suivies](rapports/ecrans/clair/08d-sources-suivies.jpg) | `/sources?f=suivies` | 360 ms | 1 858 ms | 23 Ko | 1,5 | 0 | 0 | 7 / 34 | 0 | 21 | 25 | 0 | 0 |
| [08c-sources-classement](rapports/ecrans/clair/08c-sources-classement.jpg) | `/sources?f=classement` | 402 ms | 2 710 ms | 24 Ko | 2,7 | 0 | 0 | 8 / 29 | 0 | 56 | 20 | 0 | 0 |
| [08d-sources-decouvrir](rapports/ecrans/clair/08d-sources-decouvrir.jpg) | `/sources?f=decouvrir` | 780 ms | 2 586 ms | 23 Ko | 2 | 0 | 0 | 7 / 35 | 0 | 21 | 26 | 0 | 0 |
| [08e-source-modele](rapports/ecrans/clair/08e-source-modele.jpg) | `/sources/<id>` | 868 ms | 1 413 ms | 35 Ko | 14,4 | 0 | 0 | 61 / 67 | 1 | 343 | 3 | 0 | 0 |
| [08f-source-coups-du-jour](rapports/ecrans/clair/08f-source-coups-du-jour.jpg) | `/sources/<id>` | 1 307 ms | 2 304 ms | 34 Ko | 13,4 | 0 | 0 | 16 / 23 | 1 | 343 | 6 | 0 | 0 |
| [08g-nouvelle-source](rapports/ecrans/clair/08g-nouvelle-source.jpg) | `/sources/nouvelle` | 311 ms | 1 427 ms | 9 Ko | 1,4 | 0 | 0 | 3 / 15 | 3 | 5 | 7 | 0 | 0 |
| [08h-comparer](rapports/ecrans/clair/08h-comparer.jpg) | `/sources/comparer` | 643 ms | 1 660 ms | 11 Ko | 1 | 0 | 0 | 4 / 10 | 0 | 5 | 4 | 0 | 0 |
| [09a-bilan](rapports/ecrans/clair/09a-bilan.jpg) | `/bilan` | 525 ms | 1 845 ms | 12 Ko | 1 | 0 | 0 | 7 / 13 | 1 | 5 | 4 | 0 | 0 |
| [09b-notifications](rapports/ecrans/clair/09b-notifications.jpg) | `/notifications` | 403 ms | 1 438 ms | 10 Ko | 1 | 0 | 0 | 1 / 7 | 0 | 6 | 2 | 0 | 0 |
| [09c-reglages](rapports/ecrans/clair/09c-reglages.jpg) | `/reglages` | 395 ms | 1 582 ms | 15 Ko | 1,1 | 0 | 1 | 4 / 13 | 1 | 6 | — | 0 | 0 |
| [10-page-inexistante](rapports/ecrans/clair/10-page-inexistante.jpg) | `/page-qui-n-existe-pas` | 193 ms | 1 020 ms | 5 Ko | 1 | 0 | 0 | 0 / 1 | 0 | 0 | — | 0 | 1 |

Sur cette passe : document complet en 676 ms en médiane ; 41 états sur 55 sous 1 s, 4 au-dessus de 2 s. Zones cliquables sous 44 px : 1 908 sur 4 211 ; sous 24 px : 298. Images cassées : 0.

Textes coupés relevés :

- `03a-match-analyse` : « Club Atlético de Madrid et plus de 1,5 buts · Be » ; « Club Atlético de Madrid · 1xBet »
- `03b-match-stats` : « Club Atlético de Madrid » ; « 24 oct. 26vs Deportivo La Coruna »
- `03c2-match-compos-direct` : « Racing Club de Lens · D. Digard » ; « Anthony Lopes (G) » ; « Saud Abdulhamid » ; « B. van den Boomen » ; « A. El Ouazzani »
- `03f-match-termine-stats` : « Manchester United »
- `03h-match-en-direct` : « Pas de nul et moins de 4,5 buts · Betclic »
- `03i-match-sans-cote` : « Club Atlético de Madrid et plus de 1,5 buts · Be » ; « Club Atlético de Madrid · 1xBet »
- `04-classement` : « Brighton & Hove Albion » ; « Tottenham Hotspur » ; « Newcastle United » ; « Nottingham Forest » ; « Manchester United »
- `05c-paris-test` : « Academico Viseu » ; « Renaissance Berkane » ; « Hamburger SV » ; « FC Bayern München » ; « Real Racing Club de Santander » ; « TSG 1899 Hoffenheim » ; « Red Bull Salzburg » ; « Ararat-Armenia » ; « Real Madrid CF » ; « Erzurumspor FK »
- `09c-reglages` : « Connecté : <adresse du compte de test> »

## Thème sombre, 360 × 780 — 55 états

| État | Route | Doc. complet | Réseau calme | Poids | Long. | Déb. | Coupés | < 44 / total | < 24 | < 12 px | Betster | Axe | Console |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| [00a-connexion](rapports/ecrans/sombre/00a-connexion.jpg) | `/connexion` | 236 ms | 1 056 ms | 250 Ko | 1 | 0 | 0 | 2 / 5 | 1 | 0 | — | 0 | 0 |
| [00b-inscription](rapports/ecrans/sombre/00b-inscription.jpg) | `/inscription` | 186 ms | 925 ms | 7 Ko | 1,1 | 0 | 0 | 3 / 7 | 2 | 0 | — | 0 | 0 |
| [01-predictions](rapports/ecrans/sombre/01-predictions.jpg) | `/` | 4 551 ms | 5 504 ms | 350 Ko | 11,3 | 0 | 0 | 54 / 82 | 7 | 274 | 67 | 0 | 0 |
| [01b-predictions-audacieux](rapports/ecrans/sombre/01b-predictions-audacieux.jpg) — onglet Audacieux des coups du jour | `/` | 2 887 ms | 3 929 ms | 56 Ko | 11,3 | 0 | 0 | 54 / 82 | 7 | 274 | 67 | 0 | 0 |
| [01c-predictions-aide](rapports/ecrans/sombre/01c-predictions-aide.jpg) — aide ouverte | `/` | 3 735 ms | 4 755 ms | 54 Ko | 11,3 | 0 | 0 | 58 / 85 | 7 | 279 | — | 0 | 0 |
| [02-matchs](rapports/ecrans/sombre/02-matchs.jpg) | `/matchs` | 970 ms | 2 128 ms | 54 Ko | 4 | 0 | 0 | 125 / 294 | 0 | 311 | 202 | 0 | 0 |
| [02b-matchs-championnat-ouvert](rapports/ecrans/sombre/02b-matchs-championnat-ouvert.jpg) — premier championnat déroulé | `/matchs` | 1 069 ms | 2 452 ms | 52 Ko | 4,9 | 0 | 0 | 126 / 295 | 0 | 311 | 2 | 0 | 0 |
| [02c-matchs-hier](rapports/ecrans/sombre/02c-matchs-hier.jpg) — veille : matchs terminés, scores | `/matchs?d=2026-11-27` | 1 191 ms | 2 254 ms | 27 Ko | 3,3 | 0 | 0 | 37 / 123 | 0 | 154 | 2 | 0 | 0 |
| [02d-matchs-termines](rapports/ecrans/sombre/02d-matchs-termines.jpg) | `/matchs?s=termines&d=2026-11-28` | 777 ms | 2 025 ms | 60 Ko | 7,5 | 0 | 0 | 49 / 145 | 0 | 136 | 119 | 0 | 0 |
| [02e-matchs-a-venir](rapports/ecrans/sombre/02e-matchs-a-venir.jpg) | `/matchs?s=programmes&d=2026-11-28` | 906 ms | 2 147 ms | 33 Ko | 3,5 | 0 | 0 | 100 / 193 | 0 | 238 | 121 | 0 | 0 |
| [02f-matchs-direct](rapports/ecrans/sombre/02f-matchs-direct.jpg) | `/matchs?f=direct` | 778 ms | 1 750 ms | 38 Ko | 4 | 0 | 0 | 56 / 112 | 0 | 145 | 67 | 0 | 0 |
| [02g-matchs-suivis](rapports/ecrans/sombre/02g-matchs-suivis.jpg) | `/matchs?f=suivis` | 490 ms | 1 343 ms | 10 Ko | 1 | 0 | 0 | 9 / 33 | 0 | 42 | 7 | 0 | 0 |
| [02h-matchs-recherche](rapports/ecrans/sombre/02h-matchs-recherche.jpg) | `/matchs?q=barcelona` | 632 ms | 1 832 ms | 23 Ko | 1,7 | 0 | 0 | 18 / 35 | 0 | 42 | 21 | 0 | 0 |
| [02i-matchs-recherche-vide](rapports/ecrans/sombre/02i-matchs-recherche-vide.jpg) | `/matchs?q=zzqqxx` | 1 622 ms | 2 812 ms | 9 Ko | 1 | 0 | 0 | 4 / 10 | 0 | 6 | 4 | 0 | 0 |
| [02j-matchs-aide](rapports/ecrans/sombre/02j-matchs-aide.jpg) — aide ouverte | `/matchs` | 1 137 ms | 2 241 ms | 47 Ko | 4 | 0 | 0 | 127 / 295 | 0 | 316 | — | 0 | 0 |
| [03a-match-analyse](rapports/ecrans/sombre/03a-match-analyse.jpg) | `/matchs/<id>` | 938 ms | 1 755 ms | 38 Ko | 10,7 | 0 | 2 | 104 / 285 | 25 | 591 | 197 | 0 | 0 |
| [03b-match-stats](rapports/ecrans/sombre/03b-match-stats.jpg) | `/matchs/<id>?t=stats` | 670 ms | 1 522 ms | 13 Ko | 2,1 | 0 | 2 | 10 / 17 | 2 | 66 | 6 | 0 | 0 |
| [03c-match-compos](rapports/ecrans/sombre/03c-match-compos.jpg) | `/matchs/<id>?t=compos` | 726 ms | 1 613 ms | 11 Ko | 1,4 | 0 | 0 | 9 / 16 | 1 | 23 | 5 | 0 | 0 |
| [03c2-match-compos-direct](rapports/ecrans/sombre/03c2-match-compos-direct.jpg) | `/matchs/<id>?t=compos` | 776 ms | 1 649 ms | 16 Ko | 3 | 0 | 5 | 10 / 17 | 1 | 73 | 5 | 0 | 0 |
| [03d-match-sources](rapports/ecrans/sombre/03d-match-sources.jpg) | `/matchs/<id>?t=sources` | 788 ms | 1 725 ms | 13 Ko | 1,8 | 0 | 0 | 12 / 19 | 4 | 25 | 5 | 0 | 0 |
| [03e-match-termine](rapports/ecrans/sombre/03e-match-termine.jpg) | `/matchs/<id>` | 712 ms | 1 295 ms | 30 Ko | 9,2 | 0 | 0 | 60 / 245 | 14 | 591 | 181 | 0 | 0 |
| [03f-match-termine-stats](rapports/ecrans/sombre/03f-match-termine-stats.jpg) | `/matchs/<id>?t=stats` | 460 ms | 1 409 ms | 14 Ko | 2,9 | 0 | 1 | 9 / 15 | 2 | 69 | 4 | 0 | 0 |
| [03g-match-termine-marches](rapports/ecrans/sombre/03g-match-termine-marches.jpg) | `/matchs/<id>?t=marches` | 1 126 ms | 1 666 ms | 30 Ko | 9,2 | 0 | 0 | 60 / 245 | 14 | 591 | 181 | 0 | 0 |
| [03h-match-en-direct](rapports/ecrans/sombre/03h-match-en-direct.jpg) | `/matchs/<id>` | 759 ms | 1 592 ms | 33 Ko | 10,2 | 0 | 1 | 68 / 262 | 27 | 619 | 184 | 0 | 0 |
| [03i-match-sans-cote](rapports/ecrans/sombre/03i-match-sans-cote.jpg) | `/matchs/<id>` | 1 027 ms | 1 866 ms | 33 Ko | 10,7 | 0 | 2 | 104 / 285 | 25 | 591 | 197 | 0 | 0 |
| [03j-match-introuvable](rapports/ecrans/sombre/03j-match-introuvable.jpg) | `/matchs/<id>` | 358 ms | 1 442 ms | 7 Ko | 1 | 0 | 0 | 0 / 1 | 0 | 0 | — | 0 | 0 |
| [04-classement](rapports/ecrans/sombre/04-classement.jpg) | `/matchs/classement` | 386 ms | 1 319 ms | 13 Ko | 1,5 | 0 | 5 | 42 / 48 | 1 | 14 | 3 | 0 | 0 |
| [05a-paris-en-cours](rapports/ecrans/sombre/05a-paris-en-cours.jpg) | `/paris` | 555 ms | 1 611 ms | 25 Ko | 1,2 | 0 | 0 | 13 / 19 | 4 | 12 | 7 | 0 | 0 |
| [05b-paris-regles](rapports/ecrans/sombre/05b-paris-regles.jpg) | `/paris?f=regles` | 661 ms | 1 862 ms | 10 Ko | 1 | 0 | 0 | 8 / 14 | 0 | 6 | 5 | 0 | 0 |
| [05c-paris-test](rapports/ecrans/sombre/05c-paris-test.jpg) | `/paris?vue=tests` | 1 045 ms | 1 996 ms | 32 Ko | 7,7 | 0 | 12 | 56 / 64 | 45 | 123 | 37 | 0 | 0 |
| [05d-detail-pari](rapports/ecrans/sombre/05d-detail-pari.jpg) | `/paris/<id>` | 674 ms | 1 379 ms | 31 Ko | 2,1 | 0 | 0 | 7 / 19 | 3 | 18 | 6 | 0 | 0 |
| [06a-ajouter](rapports/ecrans/sombre/06a-ajouter.jpg) | `/paris/ajouter` | 469 ms | 1 753 ms | 17 Ko | 1,2 | 0 | 0 | 3 / 13 | 1 | 5 | 6 | 0 | 0 |
| [06b-nouveau-pari](rapports/ecrans/sombre/06b-nouveau-pari.jpg) | `/nouveau` | 619 ms | 1 295 ms | 27 Ko | 2,2 | 8 | 0 | 62 / 92 | 0 | 6 | — | 0 | 0 |
| [06c-nouveau-test](rapports/ecrans/sombre/06c-nouveau-test.jpg) | `/nouveau?test=1` | 662 ms | 1 545 ms | 20 Ko | 2,5 | 8 | 0 | 62 / 92 | 0 | 6 | — | 0 | 0 |
| [06d-importer](rapports/ecrans/sombre/06d-importer.jpg) | `/import` | 403 ms | 1 331 ms | 27 Ko | 1,7 | 0 | 0 | 5 / 15 | 0 | 8 | — | 0 | 0 |
| [06e-importer-test](rapports/ecrans/sombre/06e-importer-test.jpg) | `/import?test=1` | 374 ms | 1 476 ms | 12 Ko | 1,8 | 0 | 0 | 5 / 15 | 0 | 8 | — | 0 | 0 |
| [07a-coach](rapports/ecrans/sombre/07a-coach.jpg) | `/coach` | 500 ms | 1 570 ms | 22 Ko | 1,8 | 0 | 0 | 11 / 21 | 2 | 14 | 10 | 0 | 0 |
| [07b-coach-discussion](rapports/ecrans/sombre/07b-coach-discussion.jpg) | `/coach?v=discussion` | 275 ms | 1 377 ms | 8 Ko | 1,2 | 0 | 0 | 7 / 17 | 1 | 6 | — | 0 | 0 |
| [07c-bankroll](rapports/ecrans/sombre/07c-bankroll.jpg) | `/bankroll` | 393 ms | 1 446 ms | 13 Ko | 1,4 | 0 | 0 | 8 / 14 | 0 | 13 | 4 | 0 | 0 |
| [07d-montantes](rapports/ecrans/sombre/07d-montantes.jpg) | `/montantes` | 310 ms | 1 411 ms | 14 Ko | 1 | 0 | 0 | 4 / 12 | 0 | 9 | 4 | 0 | 0 |
| [07e-montante](rapports/ecrans/sombre/07e-montante.jpg) | `/montantes/<id>` | 1 292 ms | 2 151 ms | 22 Ko | 2,1 | 0 | 0 | 19 / 28 | 0 | 32 | 19 | 0 | 0 |
| [07f-options](rapports/ecrans/sombre/07f-options.jpg) | `/options` | 842 ms | 1 903 ms | 49 Ko | 6,7 | 0 | 0 | 142 / 188 | 81 | 235 | 125 | 0 | 0 |
| [08a-sources](rapports/ecrans/sombre/08a-sources.jpg) | `/sources` | 1 493 ms | 2 431 ms | 33 Ko | 4 | 0 | 0 | 18 / 31 | 11 | 83 | 22 | 0 | 0 |
| [08b-sources-analyse](rapports/ecrans/sombre/08b-sources-analyse.jpg) | `/sources?f=analyse` | 439 ms | 1 733 ms | 13 Ko | 1,7 | 0 | 0 | 10 / 16 | 3 | 50 | 7 | 0 | 0 |
| [08d-sources-suivies](rapports/ecrans/sombre/08d-sources-suivies.jpg) | `/sources?f=suivies` | 435 ms | 1 985 ms | 17 Ko | 1,5 | 0 | 0 | 7 / 34 | 0 | 21 | 25 | 0 | 0 |
| [08c-sources-classement](rapports/ecrans/sombre/08c-sources-classement.jpg) | `/sources?f=classement` | 393 ms | 1 806 ms | 18 Ko | 2,7 | 0 | 0 | 8 / 29 | 0 | 56 | 20 | 0 | 0 |
| [08d-sources-decouvrir](rapports/ecrans/sombre/08d-sources-decouvrir.jpg) | `/sources?f=decouvrir` | 561 ms | 2 109 ms | 19 Ko | 2 | 0 | 0 | 7 / 35 | 0 | 21 | 26 | 0 | 0 |
| [08e-source-modele](rapports/ecrans/sombre/08e-source-modele.jpg) | `/sources/<id>` | 1 098 ms | 1 643 ms | 36 Ko | 14,4 | 0 | 0 | 61 / 67 | 1 | 343 | 3 | 0 | 0 |
| [08f-source-coups-du-jour](rapports/ecrans/sombre/08f-source-coups-du-jour.jpg) | `/sources/<id>` | 998 ms | 1 840 ms | 34 Ko | 13,4 | 0 | 0 | 16 / 23 | 1 | 343 | 6 | 0 | 0 |
| [08g-nouvelle-source](rapports/ecrans/sombre/08g-nouvelle-source.jpg) | `/sources/nouvelle` | 349 ms | 1 701 ms | 9 Ko | 1,4 | 0 | 0 | 3 / 15 | 3 | 5 | 7 | 0 | 0 |
| [08h-comparer](rapports/ecrans/sombre/08h-comparer.jpg) | `/sources/comparer` | 508 ms | 1 336 ms | 11 Ko | 1 | 0 | 0 | 4 / 10 | 0 | 5 | 4 | 0 | 0 |
| [09a-bilan](rapports/ecrans/sombre/09a-bilan.jpg) | `/bilan` | 372 ms | 1 398 ms | 12 Ko | 1 | 0 | 0 | 7 / 13 | 1 | 5 | 4 | 0 | 0 |
| [09b-notifications](rapports/ecrans/sombre/09b-notifications.jpg) | `/notifications` | 519 ms | 1 563 ms | 10 Ko | 1 | 0 | 0 | 1 / 7 | 0 | 6 | 2 | 0 | 0 |
| [09c-reglages](rapports/ecrans/sombre/09c-reglages.jpg) | `/reglages` | 387 ms | 1 718 ms | 15 Ko | 1,1 | 0 | 1 | 4 / 13 | 1 | 6 | — | 0 | 0 |
| [10-page-inexistante](rapports/ecrans/sombre/10-page-inexistante.jpg) | `/page-qui-n-existe-pas` | 330 ms | 1 158 ms | 5 Ko | 1 | 0 | 0 | 0 / 1 | 0 | 0 | — | 0 | 1 |

Sur cette passe : document complet en 662 ms en médiane ; 42 états sur 55 sous 1 s, 3 au-dessus de 2 s. Zones cliquables sous 44 px : 1 868 sur 4 168 ; sous 24 px : 298. Images cassées : 0.

Textes coupés relevés :

- `03a-match-analyse` : « Club Atlético de Madrid et plus de 1,5 buts · Be » ; « Club Atlético de Madrid · 1xBet »
- `03b-match-stats` : « Club Atlético de Madrid » ; « 24 oct. 26vs Deportivo La Coruna »
- `03c2-match-compos-direct` : « Racing Club de Lens · D. Digard » ; « Anthony Lopes (G) » ; « Saud Abdulhamid » ; « B. van den Boomen » ; « A. El Ouazzani »
- `03f-match-termine-stats` : « Manchester United »
- `03h-match-en-direct` : « Pas de nul et moins de 4,5 buts · Betclic »
- `03i-match-sans-cote` : « Club Atlético de Madrid et plus de 1,5 buts · Be » ; « Club Atlético de Madrid · 1xBet »
- `04-classement` : « Brighton & Hove Albion » ; « Tottenham Hotspur » ; « Newcastle United » ; « Nottingham Forest » ; « Manchester United »
- `05c-paris-test` : « Academico Viseu » ; « Renaissance Berkane » ; « Hamburger SV » ; « FC Bayern München » ; « Real Racing Club de Santander » ; « TSG 1899 Hoffenheim » ; « Red Bull Salzburg » ; « Ararat-Armenia » ; « Real Madrid CF » ; « Erzurumspor FK »
- `09c-reglages` : « Connecté : <adresse du compte de test> »

## Petit écran, 320 × 640 (thème clair) — 9 états

| État | Route | Doc. complet | Réseau calme | Poids | Long. | Déb. | Coupés | < 44 / total | < 24 | < 12 px | Betster | Axe | Console |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| [01-predictions](rapports/ecrans/petit/01-predictions.jpg) | `/` | 4 745 ms | 5 819 ms | 350 Ko | 15,7 | 0 | 0 | 53 / 82 | 7 | 274 | 69 | — | 0 |
| [02-matchs](rapports/ecrans/petit/02-matchs.jpg) | `/matchs` | 1 292 ms | 2 328 ms | 54 Ko | 5 | 0 | 0 | 122 / 291 | 0 | 308 | 203 | — | 0 |
| [02b-matchs-championnat-ouvert](rapports/ecrans/petit/02b-matchs-championnat-ouvert.jpg) — premier championnat déroulé | `/matchs` | 2 652 ms | 3 785 ms | 53 Ko | 6,1 | 0 | 0 | 123 / 292 | 0 | 308 | 4 | — | 0 |
| [03a-match-analyse](rapports/ecrans/petit/03a-match-analyse.jpg) | `/matchs/<id>` | 934 ms | 1 852 ms | 38 Ko | 13,8 | 0 | 3 | 91 / 285 | 24 | 591 | 198 | — | 0 |
| [03c-match-compos](rapports/ecrans/petit/03c-match-compos.jpg) | `/matchs/<id>?t=compos` | 1 537 ms | 2 329 ms | 16 Ko | 3,7 | 0 | 10 | 9 / 16 | 1 | 72 | 6 | — | 0 |
| [05c-paris-test](rapports/ecrans/petit/05c-paris-test.jpg) | `/paris?vue=tests` | 575 ms | 1 660 ms | 45 Ko | 10,3 | 0 | 14 | 56 / 64 | 45 | 123 | 38 | — | 0 |
| [06b-nouveau-pari](rapports/ecrans/petit/06b-nouveau-pari.jpg) | `/nouveau` | 729 ms | 1 415 ms | 33 Ko | 2,4 | 49 | 0 | 52 / 92 | 0 | 6 | — | — | 0 |
| [07f-options](rapports/ecrans/petit/07f-options.jpg) | `/options` | 790 ms | 1 750 ms | 55 Ko | 9,5 | 0 | 1 | 142 / 188 | 81 | 235 | 128 | — | 0 |
| [08e-source-modele](rapports/ecrans/petit/08e-source-modele.jpg) | `/sources/<id>` | 1 129 ms | 1 671 ms | 35 Ko | 20,9 | 0 | 0 | 61 / 67 | 1 | 343 | 4 | — | 0 |

Sur cette passe : document complet en 1 129 ms en médiane ; 4 états sur 9 sous 1 s, 2 au-dessus de 2 s. Zones cliquables sous 44 px : 709 sur 1 377 ; sous 24 px : 159. Images cassées : 0.

Textes coupés relevés :

- `03a-match-analyse` : « Club Atlético de Madrid et plus de 1,5 buts · Be » ; « Club Atlético de Madrid · 1xBet » ; « Elche handicap +2,5 · 1xBet »
- `03c-match-compos` : « Club Atlético de Madrid · D. Simeone » ; « Buba Sangaré » ; « Marcos Llorente » ; « Germán Valera » ; « Matia Barzic Gutiérrez » ; « Dani MartÃ­nez » ; « Robin Le Normand » ; « Salvador Esquivel (G) » ; « Alejandro Iturbe (G) » ; « Rodrigo Mendoza »
- `05c-paris-test` : « Academico Viseu » ; « Renaissance Berkane » ; « Hamburger SV » ; « FC Bayern München » ; « Real Racing Club de Santander » ; « TSG 1899 Hoffenheim » ; « Red Bull Salzburg » ; « Ararat-Armenia » ; « Trabzonspor » ; « FC Barcelona »
- `07f-options` : « Montantes »

## Petits caractères (thème clair, 55 états)

| Taille | 9 px | 9,5 px | 10 px | 10,5 px | 11 px | 11,5 px | Total |
|---|--:|--:|--:|--:|--:|--:|--:|
| Textes | 1 | 70 | 1 763 | 465 | 3 587 | 1 352 | 7 238 |

## L'accueil rechargé 16 fois (test d'hydratation)

Chaque essai ouvre un navigateur neuf (cache vide), charge `/` jusqu'à l'événement `load`, puis attend 3,5 s. La durée ci-dessous retire ces 3,5 s.

| Essai | Thème | Heure (UTC) | Durée jusqu'à `load` | Erreurs de console |
|--:|---|---|--:|--:|
| 1 | clair | 17:02:39 | 3,4 s | 0 |
| 2 | clair | 17:02:46 | 3,4 s | 0 |
| 3 | clair | 17:02:53 | 2,9 s | 0 |
| 4 | clair | 17:02:59 | 2,8 s | 0 |
| 5 | clair | 17:03:05 | 2,5 s | 0 |
| 6 | clair | 17:03:11 | 2,2 s | 0 |
| 7 | clair | 17:03:18 | 3,9 s | 0 |
| 8 | clair | 17:03:27 | 4,8 s | 0 |
| 9 | sombre | 17:03:33 | 3,1 s | 0 |
| 10 | sombre | 17:03:39 | 2,5 s | 0 |
| 11 | sombre | 17:03:46 | 3,8 s | 0 |
| 12 | sombre | 17:03:53 | 2,6 s | 0 |
| 13 | sombre | 17:04:13 | 17,3 s | 0 |
| 14 | sombre | 17:04:42 | 25,2 s | 0 |
| 15 | sombre | 17:04:59 | 13,5 s | 0 |
| 16 | sombre | 17:05:36 | 33,3 s | 0 |

Les 12 premiers essais : de 2,2 à 4,8 s, médiane 3,0 s. Les 4 derniers (13 à 33 s) tombent pendant un ralentissement de la base : voir RAPPORT.md, constat C1.

## Temps passé côté serveur pour préparer Prédictions (journaux `[perf]` de Vercel)

Relevé dans les journaux d'exécution de Vercel le 28/11 entre 16:54 et 17:05 UTC : 23 chargements de `/` faits par le robot. Vercel ne garde ces journaux qu'une heure sur l'offre gratuite : ils sont recopiés ici pour ne pas les perdre. Les étapes viennent de `src/lib/perf.ts` : `auth` (qui est connecté), `profil`, `bankroll`, `dashboard`, puis `accueil` (= `loadAccueil`), lui-même découpé en `jour` (matchs et coups du jour), `signaux` (cotes et probabilités) et `pourquoi` (raisons affichées sous chaque match). Tout est en millisecondes.

### 19 chargements normaux

| | Total | auth | profil | bankroll | dashboard | accueil | dont jour | dont signaux | dont pourquoi |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| Médiane | 2 545 | 70 | 99 | 131 | 138 | 2 283 | 991 | 862 | 257 |
| Plus rapide | 1 718 | 41 | 33 | 96 | 73 | 1 607 | 633 | 665 | 201 |
| Plus lent | 4 262 | 154 | 369 | 285 | 264 | 4 105 | 1 426 | 2 412 | 904 |

`accueil` pèse 93 % du total en médiane.

<details><summary>Les 19 lignes</summary>

| Total | auth | profil | bankroll | dashboard | accueil | jour | signaux | pourquoi |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 718 | 48 | 61 | 130 | 92 | 1 607 | 633 | 690 | 201 |
| 1 929 | 45 | 97 | 102 | 115 | 1 784 | 802 | 669 | 204 |
| 2 010 | 41 | 73 | 117 | 111 | 1 894 | 883 | 685 | 259 |
| 2 092 | 55 | 92 | 164 | 164 | 1 944 | 943 | 665 | 215 |
| 2 200 | 77 | 90 | 131 | 138 | 2 032 | 950 | 714 | 259 |
| 2 241 | 63 | 93 | 133 | 73 | 2 082 | 922 | 839 | 227 |
| 2 261 | 154 | 107 | 96 | 121 | 1 976 | 891 | 743 | 205 |
| 2 281 | 70 | 33 | 174 | 101 | 2 175 | 980 | 852 | 240 |
| 2 437 | 53 | 99 | 191 | 185 | 2 283 | 1 036 | 862 | 286 |
| 2 545 | 105 | 163 | 180 | 198 | 2 275 | 1 074 | 842 | 257 |
| 2 838 | 52 | 78 | 141 | 147 | 2 697 | 1 191 | 971 | 375 |
| 2 868 | 83 | 369 | 223 | 222 | 2 412 | 1 131 | 879 | 276 |
| 3 168 | 114 | 221 | 114 | 202 | 2 831 | 1 047 | 1 402 | 232 |
| 3 181 | 77 | 206 | 114 | 84 | 2 893 | 1 017 | 1 467 | 240 |
| 3 266 | 73 | 101 | 131 | 188 | 3 084 | 1 180 | 1 497 | 234 |
| 3 867 | 76 | 255 | 190 | 155 | 3 530 | 1 426 | 1 007 | 904 |
| 4 118 | 106 | 68 | 285 | 264 | 3 923 | 1 360 | 1 966 | 480 |
| 4 132 | 44 | 147 | 131 | 121 | 3 938 | 991 | 2 412 | 386 |
| 4 262 | 54 | 100 | 99 | 130 | 4 105 | 859 | 2 204 | 820 |

</details>

### 4 chargements pendant le ralentissement de la base

| Heure (UTC) | Total | auth | profil | bankroll | dashboard | accueil | jour | signaux | pourquoi |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 17:04:10 | 14 984 | 102 | 3 236 | 3 226 | 3 365 | 11 645 | 6 936 | 2 859 | 1 701 |
| 17:04:38 | 24 564 | 60 | 221 | 1 658 | 1 576 | 24 281 | 4 380 | 17 037 | 2 446 |
| 17:04:56 | 12 753 | 105 | 537 | 2 980 | 2 734 | 12 109 | 5 609 | 4 824 | 1 477 |
| 17:05:32 | 32 602 | 90 | 4 748 | 5 379 | 6 462 | 27 763 | 14 842 | 3 426 | 8 844 |


# Audit UI/UX de BETWISE — état des lieux du 28 novembre 2026

Rapport demandé dans l'[issue n°5](https://github.com/monus1984/Betwise/issues/5#issuecomment-7242541824) (commentaire du 28/11, 16:49 UTC). Il tient compte des quatre avis recueillis dans l'[issue n°7](https://github.com/monus1984/Betwise/issues/7).

C'est un audit : le code de l'application n'a pas été modifié. Trois écarts à cette consigne sont signalés en fin de rapport.

Fichiers de cette branche :

- [README.md](README.md) — résumé et index ;
- [MESURES.md](MESURES.md) — les chiffres du robot, écran par écran ;
- [ECRANS-EN-TEXTE.md](ECRANS-EN-TEXTE.md) — ce que montrent les captures, décrit en texte pour qui ne peut pas ouvrir les images ;
- [AVIS-IA.md](AVIS-IA.md) — les avis de Gemini, Grok, DeepSeek et ChatGPT, point par point ;
- [rapports/ecrans/](rapports/ecrans) — les 119 captures et les deux fichiers de mesures bruts ;
- [preuves/](preuves) — les recadrages que j'ai regardés pour vérifier chaque constat.

## 1. Fiche du passage

| | |
|---|---|
| Adresse auditée | https://betwise-iota.vercel.app (production) |
| Date et heure | samedi 28/11/2026, de 16:53:40 à 17:05:44 UTC (même heure à Abidjan) |
| Exécution | [GitHub Actions n°46167564593](https://github.com/monus1984/Betwise/actions/runs/46167564593), script `scripts/audit-ecrans.ts` |
| Version de l'application | `999aa8d` au départ, puis `1c631f3` à partir de 16:57:43 UTC. Le code de l'application est le même dans les deux : le second commit ne touche que `scripts/conseil-ia.ts` (voir § 9). |
| Ce qui a été parcouru | 119 états : 55 en thème clair et 55 en thème sombre à 360 × 780 px, 9 à 320 × 640 px. Puis l'accueil rechargé 16 fois. |
| Navigateur | Chromium sans écran, langue fr-FR, fuseau Africa/Abidjan, écran tactile simulé |
| Compte | un compte de test (« Claude (audit) ») : 1 pari réel en cours, 14 paris test, 1 montante, aucun dépôt |
| Anonymisation | 12 noms de sources remplacés par « Source N ». Dans cette branche, l'adresse du compte de test est aussi masquée (deux captures de Réglages et l'index). |
| Largeurs demandées et non faites | 390 px et bureau : le robot ne les parcourt pas encore (voir § 7). |

## 2. Résumé

L'application tient debout : sur 119 états, aucune erreur de console en dehors du 404 de la page volontairement inexistante, aucune image cassée, aucun défaut d'accessibilité relevé par axe, et les états vides ou introuvables sont propres. Cinq des sept constats du 22/11 sont corrigés ou ne se reproduisent plus.

Ce qui gêne vraiment aujourd'hui tient en quatre points.

1. **Prédictions est lente, et la base ne tient pas la charge.** Le serveur met 2,5 s en médiane à préparer la page, parce qu'un seul affichage lance plusieurs dizaines de requêtes. Et en fin de passage du robot, toute la base a ralenti pendant plus d'une minute : les quatre derniers chargements ont pris 13 à 33 s.
2. **Un compte sans dépôt voit « −1 000 F » en très gros** dès son premier pari, sur Coach, Bankroll et Réglages.
3. **Pendant un match en direct, et après, les pourcentages d'avant-match restent affichés au présent.** À la 41e minute, avec Lens mené 1-0, la fiche dit encore « Racing Club de Lens (58 fois sur 100) ».
4. **Le rappel quotidien parle de sélections « Sûr, Audacieux et Risqué »** — un mot que le projet s'interdit — et ouvre le Coach au lieu des coups du jour.

Viennent ensuite des défauts de lecture et de saisie : cinq blocs de pronostics qui se concurrencent sur 11 écrans, un formulaire « Nouveau pari » qui déborde, des noms d'équipes coupés dans les nouvelles cartes de paris, une analyse de match où le même résultat est répété cinq fois, des libellés ambigus sur Sources.

Enfin, l'application ne mesure rien de son usage. Tant que ce n'est pas le cas, on ne saura pas si une correction ramène des gens.

### Classement proposé

| | Constat | Effort |
|---|---|---|
| **P0** | C1 — Prédictions lente, base qui sature | moyen |
| **P0** | C2 — Bankroll négative dès le premier pari | petit |
| **P0** | C3 — Chiffres d'avant-match au présent pendant et après le match | petit |
| **P0** | C4 — Rappel quotidien : « Sûr », et mauvais lien | petit, mais touche la base |
| P1 | C5 — Prédictions : cinq blocs de pronostics, 11 écrans | moyen, maquette d'abord |
| P1 | C6 — Bas d'écran encombré : Betster et la barre « Parier » | petit à moyen |
| P1 | C7 — Saisir et suivre un pari : débordement, noms coupés, actions minuscules | petit |
| P1 | C8 — Détail d'un pari ouvert en modification | moyen |
| P1 | C9 — Analyse de match : longue, répétitive, deux défauts de fabrication | petit puis moyen |
| P1 | C10 — Sources : libellés ambigus et une faute | petit |
| P1 | C12 — Aucune mesure d'usage | petit |
| P2 | C11 — Compos : délai annoncé, tâche planifiée | petit |
| P2 | C13 — Vocabulaire, petits caractères, zones tactiles, textes coupés, pages longues | au fil de l'eau |
| P2 | C14 — Hygiène technique | petit |

ChatGPT classe en P0 la vitesse, les recouvrements, la hiérarchie de la carte et la bankroll. Je garde la vitesse et la bankroll. Je descends les recouvrements et la hiérarchie en P1, parce que la vérification montre qu'une bonne part est déjà corrigée (détail en C5 et C6). Et je monte C3 et C4, qu'aucun avis ne mentionnait, parce qu'ils touchent deux règles du projet : ne pas afficher une probabilité qui n'est plus vraie, et ne jamais présenter un pari comme sûr.

## 3. Ce qui a changé depuis l'audit du 22/11

La branche du robot est écrasée à chaque passage : du 22/11 il ne reste que les chiffres cités dans l'issue n°5. La comparaison porte donc sur ces chiffres.

| Constat du 22/11 | Mesure du 28/11 | Statut |
|---|---|---|
| 1. Contrôles imbriqués dans Matchs (règle `nested-interactive`) | 0 défaut relevé par axe sur 110 états | **Corrigé** |
| 2. Erreur React n°418 sur Prédictions, intermittente | 0 erreur de console sur 119 états et 16 rechargements, hors le 404 de la page volontairement inexistante | **Non reproduite** |
| 3. Libellés de marchés coupés : 27 sur un match à venir, 31 sur un match terminé | 2 sur l'analyse d'un match à venir (qui contient maintenant les marchés), 0 sur les marchés d'un match terminé | **Corrigé**. De nouvelles coupes sont apparues ailleurs : voir C7 et C13 |
| 4a. Débordement à 320 px : Prédictions 21 px, Analyse 12 px, Marchés 12 px, Nouveau pari 25 px | Prédictions 0, Analyse 0, Marchés 0, **Nouveau pari 49 px** ; et 8 px à 360 px sur Nouveau pari et Nouveau test | **Corrigé sur trois écrans, aggravé sur Nouveau pari** (C7) |
| 4b. Beaucoup de zones cliquables sous 44 px | 1 908 sur 4 211 en clair ; Prédictions 54 sur 82, Matchs 131 sur 300 | **Toujours présent** (C13) |
| 5. Betster recouvre « Parier sur ce match » et l'aide | Ne recouvre plus aucun élément fixe ; masqué quand l'aide est ouverte. Flotte encore sur le contenu | **Corrigé pour les boutons et l'aide**, gêne résiduelle (C6) |
| 6. 8 défauts de contraste en thème clair | 0 en clair, 0 en sombre | **Corrigé** |
| 7. Prédictions : environ 3,4 s, 342 Ko, 10,8 écrans | 4,9 s au premier chargement puis 2,7 à 2,9 s ; 350 Ko ; 11,3 écrans | **Toujours présent**, sans amélioration (C1, C5) |

Pour la ligne 7, l'issue ne dit pas ce que mesurait le « 3,4 s » du 22/11 : je ne peux pas affirmer que c'est pire, seulement que ce n'est pas mieux.

L'issue n°5 demandait aussi quatre vérifications de fond :

- **Prudent / Équilibré / Audacieux et les cotes.** Les écrans présentent ces niveaux comme des tranches de cotes (« Cotes de 1,30 à 1,54 : le compromis entre chance et cote ») et rappellent qu'« une probabilité reste une probabilité : à 75 %, un pari perd encore une fois sur quatre ». Le mot « Sûr » subsiste dans le rappel quotidien (C4) ; je ne l'ai pas trouvé ailleurs dans les textes du code de l'application.
- **Fiches de sources.** Elles distinguent bien le nombre de pronos justes et réglés (« 101 justes sur 127 »), la taille de l'échantillon, la période, le rendement, et le statut « Confirmé » ou « Provisoire ». Elles précisent même quand un rendement n'est « pas établi ».
- **Garde-fou du Coach quand un budget est atteint ou après une série de pertes.** Non vérifié : le compte de test n'a pas de budget, et la conversation avec Betster n'a pas été lancée (elle consomme une IA payante).
- **Confusion entre le tipster calculé et les tipsters IA.** Les libellés les distinguent : « Grok (IA) », « ChatGPT (IA) », « Modèle BETWISE — Modèle statistique BETWISE ». Un détail : « Coups du jour BETWISE » est rangé sous le type « Site de prédictions », ce qui ne dit pas que la source est interne.

## 4. Les constats

Chaque constat sépare ce qui est vérifié (mesuré, vu sur une capture, lu dans le code ou dans la base) de ce qui reste une hypothèse.

### C1 — Prédictions est lente, et la base sature vite — P0

**Où.** Route `/`. États `01-predictions`, `01b`, `01c` et les 16 rechargements. Détail chiffré dans [MESURES.md](MESURES.md).

**Vérifié — les temps.**

| Mesure | Résultat |
|---|---|
| Temps passé par le serveur à préparer la page (19 chargements normaux, journaux de Vercel) | médiane 2,5 s ; de 1,7 à 4,3 s |
| Navigateur neuf, rien en cache : jusqu'à l'événement `load` (12 rechargements normaux) | médiane 3,0 s ; de 2,2 à 4,8 s |
| Premier écran de la passe, code à télécharger (350 Ko) : document complet | 4,9 s |
| Code déjà en cache (58 Ko) : document complet | 2,7 et 2,9 s |
| Les 55 états en clair, tous écrans confondus : document complet | médiane 0,7 s ; 41 sous 1 s, 4 au-dessus de 2 s (les trois de Prédictions et Sources) |

Le cache du navigateur change peu de chose : avec ou sans, on attend à peu près le temps que met le serveur. Les images ne sont pas en cause (58 Ko par chargement une fois le code en cache, aucune image cassée). Le temps de réponse au premier octet et le moment où le premier contenu utile apparaît ne sont pas mesurés de façon fiable par le robot (voir § 8).

**Vérifié — où part le temps.** Sur les 2,5 s, 93 % sont passés dans `loadAccueil` : environ 1,0 s pour l'étape « jour » (matchs et coups du jour), 0,9 s pour « signaux » (cotes et probabilités), 0,3 s pour « pourquoi » (les raisons sous chaque match). Savoir qui est connecté, lire le profil, la bankroll et le tableau de bord prennent chacun autour de 0,1 s.

**Vérifié — pourquoi, à la lecture du code.**

- Les cotes des bookmakers sont demandées par paquets de trois matchs, tous lancés en même temps, et chaque paquet rapporte toutes les lignes de ces matchs : 236 lignes par match en moyenne (`src/lib/probs/signals.ts`, lignes 81 à 88). Pour 50 matchs, cela fait 17 requêtes simultanées et jusqu'à près de 12 000 lignes rapatriées, pour n'afficher que quelques cotes par carte. La table `bookmaker_odds` pèse 49 Mo pour environ 165 000 lignes, et sa lecture est la requête qui a coûté le plus de temps à la base depuis la remise à zéro des compteurs (15 152 appels, 70 ms en moyenne).
- Deux boucles interrogent la table `odds_observations` par paquets de 20 et de 40 matchs, et chacune **attend la réponse d'un paquet avant de demander le suivant** (`src/lib/accueil/load.ts`, lignes 60 à 83). Une des lectures de cette table prend 136 ms en moyenne.
- Les cotes de référence des matchs des coups du jour sont lues deux fois : une fois dans `src/lib/coach/today.ts` (ligne 52), une fois dans `load.ts` (ligne 173).
- Les étapes s'attendent : « signaux » ne démarre qu'après « jour », « pourquoi » qu'après « signaux ».
- Au total, en comptant dans le code : environ 45 allers-retours avec la base pour 50 matchs, environ 65 pour 100. Ce n'est pas un comptage mesuré.
- Rien de ce qui est commun à tous les utilisateurs (matchs, cotes, raisons) n'est gardé en mémoire d'une visite à l'autre, sauf les « options du jour ».
- L'écran affiche onze cartes de match (six pour aujourd'hui, cinq pour demain), mais le serveur prépare celles de tous les matchs : 35 pour aujourd'hui et 84 pour demain ce soir-là, avec leurs cotes de bookmaker (`src/lib/accueil/load.ts`, `src/app/(app)/page.tsx` ligne 107, `src/components/accueil.tsx` ligne 89). Constat ajouté le 28/11 à 19 h, en ouvrant le code pour le lot 1.

**Vérifié — la base a décroché.** Les quatre derniers rechargements, entre 17:04:10 et 17:05:32 UTC, ont demandé 15,0 s, 24,6 s, 12,8 s et 32,6 s au serveur. Toutes les étapes étaient lentes, y compris la simple lecture du profil (4,7 s). Au même moment, les deux tâches que la base exécute chaque minute, qui prennent d'habitude 0,07 s, ont pris 6,6 s et 8,0 s. Le même phénomène s'était produit le 27/11 de 08:52 à 09:09 UTC, pendant un autre passage du robot, qui s'est terminé annulé au bout de vingt minutes.

**Hypothèse.** C'est la charge du robot qui fait décrocher la base, hébergée sur l'offre gratuite de Supabase : 119 écrans puis 16 rechargements de la page la plus coûteuse en onze minutes. Aucune autre tâche ne tournait dans la fenêtre. Je n'ai pas accès aux courbes de charge de la base, donc c'est une corrélation observée deux fois, pas une preuve. Si elle est juste, quelques dizaines d'ouvertures rapprochées de l'accueil — avant un grand match, ou après un message dans un groupe WhatsApp — pourraient produire le même effet.

**Non mesuré.** Le temps réel sur un téléphone à Abidjan, en 3G ou 4G. Le robot tourne dans un centre de données aux États-Unis.

**Pour reproduire.** Lancer le robot (`audit-ecrans.yml`), puis lire les lignes `[perf]` dans les journaux d'exécution de Vercel dans l'heure qui suit (ils ne sont gardés qu'une heure).

**Piste.** Lot 1.

### C2 — Un compte sans dépôt voit « −1 000 F » dès son premier pari — P0

**Où.** `/coach` ([capture](rapports/ecrans/clair/07a-coach.jpg), [recadrage](preuves/07a-coach.jpg)), `/bankroll` ([capture](rapports/ecrans/clair/07c-bankroll.jpg), [recadrage](preuves/07c-bankroll.jpg)), `/reglages` ([capture](rapports/ecrans/clair/09c-reglages.jpg)).

**Vérifié.** Le compte de test n'a saisi aucun dépôt et a un pari réel de 1 000 F en cours. Coach affiche « Ta bankroll » puis « −1 000 F » en 32 px, « 0 F sur 7 jours », « En jeu 1000 F ». Bankroll affiche « Solde disponible, tous comptes — −1 000 F — Plus 1000 F en jeu sur 1 pari, déjà sortis du solde », puis le détail « Dépôts 0 F, Retraits 0 F, Gains moins pertes 0 F, Mises en jeu −1 000 F ». Réglages affiche « Solde -1000 F ».

Le calcul est juste : sans dépôt, une mise sortie du solde le rend négatif. C'est la présentation qui trompe : l'utilisateur n'a rien perdu, son pari attend son résultat. L'accueil sait déjà traiter le cas voisin : sa tuile affiche « À créer » tant qu'il n'y a ni pari réel ni source suivie (`src/components/accueil.tsx`, ligne 111). Les trois autres écrans ne le font pas.

**Pour reproduire.** Créer un compte, ne saisir aucun dépôt, enregistrer un pari réel de 1 000 F (Mes paris › Ajouter › Saisir un pari), ouvrir Coach.

**Effet probable.** Hypothèse, partagée par les quatre avis : un nouveau venu lit qu'il doit de l'argent ou qu'il a perdu.

**Piste.** Lot 3. Affichage seulement, ni le calcul ni la base ne changent.

### C3 — Pendant un match, et après, les chiffres d'avant-match restent au présent — P0

**Où.** Fiche d'un match en cours ([capture](rapports/ecrans/clair/03h-match-en-direct.jpg), [recadrage](preuves/03h-match-en-direct.jpg)) et d'un match terminé ([capture](rapports/ecrans/clair/03e-match-termine.jpg), [recadrage](preuves/03e-match-termine.jpg)).

**Vérifié — en direct.** Angers mène 1-0 contre Lens à la 41e minute. Sous le score, la barre affiche toujours « 1 · 18 % — N · 23 % — 2 · 58 % — D'après les cotes de référence, marge retirée ». Le résumé de Betster est celui d'avant le match : « Léger avantage pour Racing Club de Lens… Je pars sur Angers SCO : moins de 1,5 buts (passe 74 fois sur 100, risque de perte 26 %). Autres options : … Racing Club de Lens (58 fois sur 100)… ». Le bloc suivant répète « Passe 74 fois sur 100 · cote 1xBet 1,36 », avec une cote relevée quatre heures plus tôt. La barre « Parier sur ce match » est affichée : elle l'est pour les matchs à venir et en cours (`src/app/(app)/matchs/[id]/page.tsx`, ligne 59). Nulle part il n'est écrit que ces chiffres datent d'avant le coup d'envoi. Les boutons « + » des options, eux, sont retirés.

**Vérifié — après le match.** Manchester United a perdu 0-4. La fiche affiche encore « 1 · 42 % — N · 25 % — 2 · 32 % », « Qui l'emporte ? », « Issue la plus probable pour le modèle : Brentford à 38 % — très ouvert », et « cote relevée il y a 11 h, elle a pu bouger ». Rien ne met en regard ce qui était annoncé et ce qui s'est passé.

**Pourquoi c'est classé P0.** Les chiffres ne sont pas inventés, mais ils sont présentés hors de leur période de validité. « Lens passe 58 fois sur 100 » n'est plus vrai à la 41e minute quand Lens est mené. Pour une application qui s'interdit d'inventer une probabilité, c'est le défaut le plus facile à lui reprocher, et l'un des moins chers à corriger.

**Pour reproduire.** Ouvrir depuis Matchs › En direct un match dont le score a déjà bougé.

**Piste.** Lot 2 : une mention « Avant le match » sur ces blocs dès le coup d'envoi, les verbes au passé une fois le match fini, et un libellé de bouton qui dise ce qu'il fait (« Enregistrer un pari »). Plus tard, lot 5 : sur un match terminé, dire ce que l'analyse annonçait et si c'est passé.

### C4 — Le rappel quotidien dit « Sûr », et n'ouvre pas les coups du jour — P0

**Où.** Notification « coups du jour ». Fonction `betwise.enqueue_timed_notifications` dans la base de production ; texte d'origine dans `supabase/migrations/0025_notifications.sql`, ligne 109.

**Vérifié.** Le titre est « ⚡ Les coups du jour sont prêts », le texte « N sélections classées Sûr, Audacieux et Risqué », et le lien ouvre `/coach`. Trois problèmes :

- « Sûr » est un mot que le projet s'interdit pour parler d'un pari, et les niveaux s'appellent « Prudent, Équilibré, Audacieux » depuis le 21/11. Le reste de l'application a été mis à jour, pas cette phrase.
- Le lien arrive sur la synthèse du Coach, où les coups du jour ne sont pas affichés ([capture](rapports/ecrans/clair/07a-coach.jpg)). Ils sont sur l'accueil.
- Les notifications sont à activer dans Réglages (« désactivées » sur le compte de test). La base n'a enregistré que six rappels de ce type du 23 au 28/11, soit un par jour.

**Non vérifié.** La réception réelle sur un téléphone, et si l'activation est proposée à la première ouverture.

**Piste.** Lot 2. La correction change une fonction de la base de production : elle demande un accord explicite. Elle se défait en réappliquant l'ancienne définition.

### C5 — Prédictions : cinq blocs de pronostics, onze écrans — P1

**Où.** Route `/` ([capture](rapports/ecrans/clair/01-predictions.jpg), recadrages [haut](preuves/01-predictions-haut.jpg), [suite](preuves/01-predictions-suite.jpg), [bas avec « Demain »](preuves/01-predictions-bas-demain.jpg) et [fin de page](preuves/01-predictions-fin.jpg), [planche à 320 px](preuves/planche-320px.jpg)).

**Vérifié.** La page enchaîne cinq façons de proposer des paris :

1. le mot de Betster (« j'ai analysé 34 matchs à venir et retenu 5 propositions ») ;
2. « Les coups du jour », 5 propositions réparties sur trois onglets ;
3. « Chercher par probabilité », 16 choix ;
4. « Matchs du jour à venir » : six cartes portant jusqu'à trois propositions chacune, puis un bouton « Voir les 35 matchs du jour » ;
5. « Demain » (« 84 analysés sur 91 ») : cinq cartes avec une ou deux propositions chacune, puis un bouton « Tous les matchs ».

Suivent « Importer un ticket », « Ce que disent tes tipsters » et « À faire ».

Un même match revient d'un bloc à l'autre avec des paris différents : Torino – Lazio est proposé en « Mi-temps : Une équipe ne marque pas » et « SS Lazio : moins de 2,5 buts » dans le bloc 3, puis en « Moins de 4,5 buts », « SS Lazio ou nul » et « 2e mi-temps : Torino FC ou nul » dans le bloc 4. La page fait 11,3 écrans à 360 px, 15,7 à 320 px. À 320 × 640, la carte de Betster occupe environ un tiers de l'écran et la première proposition ne commence qu'aux trois quarts.

Sur l'ordre de lecture : la carte du coup du jour et les cartes de match donnent d'abord le match, puis la sélection, puis la cote et le pourcentage, puis l'accès à l'analyse. C'est l'ordre recommandé par ChatGPT. Seul le bloc 3 fait l'inverse, le pari en gras noir au-dessus du match. Depuis le 27/11, les noms d'équipes sont en vert et en gras dans les blocs 2, 3 et 5 ; dans les cartes de match du bloc 4, ils sont en noir, plus grands, à côté de l'écusson.

Autres détails vus : la carte du coup du jour ne donne aucune raison (elles sont plus bas, dans les cartes de match) ; les cotes affichées ont été relevées « il y a 8 h » pour un match du soir ; les premières lignes du bloc 3 sont des marchés peu courants à petite cote (« 2e mi-temps : Eintracht Frankfurt : moins de 1,5 buts », 1,22) ; et une puce dit « Une défaite pourrait lui coûter la première place » sans nommer l'équipe (`src/lib/matches/enjeux.ts`, ligne 55).

**Hypothèse.** Un nouveau venu ne sait pas lequel de ces blocs est « le » conseil du jour. Aucune mesure d'usage ne permet de le vérifier (C12).

**Piste.** Lot 2 pour l'ordre du bloc 3 et la puce. Lot 4 pour le premier écran, sur maquette.

### C6 — Le bas de l'écran est encombré : Betster et la barre « Parier sur ce match » — P1

**Où.** Tous les écrans avec Betster flottant ; fiche d'un match pour la barre. Exemples : [analyse](preuves/03a-analyse-haut.jpg), [compos](preuves/03c-compos.jpg), [bankroll](preuves/07c-bankroll.jpg), [détail d'un pari](preuves/05d-detail-pari.jpg), [planches](preuves/planche-coach-ajouter-source-sources.jpg).

**Vérifié — ce qui est déjà corrigé.** Betster ne recouvre plus aucun élément fixe (le robot n'en trouve aucun sur 119 états). Il disparaît quand l'aide est ouverte, remonte de 60 px quand la barre « Parier » est là, s'efface pendant qu'on fait défiler vers le bas et revient quand on remonte ou qu'on s'arrête en haut ou en bas (`src/components/betster-fab.tsx`). Il est absent de `/nouveau`, `/import`, `/reglages` et de la conversation du Coach. Chaque page garde 176 px de marge en bas, donc la fin du contenu reste atteignable, et les positions tiennent compte de la zone basse des iPhone (`env(safe-area-inset-bottom)`).

**Vérifié — ce qui reste.**

- Au repos, en haut de page, Betster couvre ce qui se trouve en bas à droite du premier écran. C'est justement là que sont alignés les montants, les scores et les pourcentages : le total « Solde −1… » sur Bankroll, « … dont à une sélection près » sur Coach, la pastille « 1 source » sur Sources, le bouton « Tester » sur Options, un nom de joueur absent sur Compos, la fin de deux lignes du résumé sur Analyse.
- Il est posé sur un champ dans deux formulaires : l'icône du champ « Date et heure du ticket » sur le détail d'un pari, et le champ « Note » sur « Nouvelle source ».
- Sur la fiche d'un match, la barre d'onglets et la barre « Parier » occupent en permanence environ 120 px. À 320 × 640, il reste environ 130 px pour lire l'analyse sur le premier écran.

**Non vérifié.** Le comportement quand le clavier du téléphone est ouvert, et le rendu sur un vrai iPhone.

**Pourquoi P1 et non P0.** Plus rien n'est inaccessible. Ce qui reste est une gêne de lecture, plus forte sur petit écran.

**Piste.** Lot 2 pour retirer Betster des deux formulaires. Lot 4 pour essayer, sur maquette, Betster rangé dans l'en-tête et un bouton « Parier » qui ne flotte plus sur le texte.

### C7 — Saisir et suivre un pari : débordement, noms coupés, actions minuscules — P1

**Où.** `/nouveau` ([360 px](preuves/06b-nouveau-pari-360.jpg), [320 px](preuves/06b-nouveau-pari-320.jpg)), `/paris` ([en cours](preuves/05a-paris-en-cours.jpg), [tests](preuves/05c-paris-test.jpg)).

**Vérifié — Nouveau pari.**

- La page dépasse de l'écran de 8 px à 360 px et de 49 px à 320 px. Le coupable est la rangée « Aujourd'hui / dimanche 29 / lundi 30 / Filtrer » : trois boutons et un champ de 96 px sur une seule ligne, sans retour à la ligne (`src/app/(app)/nouveau/new-bet-form.tsx`, lignes 224 à 230). C'était 25 px le 22/11.
- La liste déroulante « Marché » affiche « Résultat du n » : elle n'occupe qu'une demi-largeur, l'autre moitié étant réservée à un champ qui n'apparaît que pour certains marchés. Même défaut sur le détail d'un pari (« Double chan »).
- Le bandeau annonce « Trois champs, et l'origine de ton choix » ; le formulaire en compte davantage (match, marché, sélection, cote, origine).

**Vérifié — cartes de paris.**

- Dans l'encadré du match, les noms sont coupés : 12 fois à 360 px, 14 à 320 px (« Academico Vi… », « Renaissance … », et même « Hamburger SV »). L'encadré donne la même largeur aux deux équipes et coupe ce qui dépasse, alors que la place existe (`src/app/(app)/paris/bet-card.tsx`, lignes 74 et 75). Cette disposition date du 27/11.
- Les deux seules actions de la carte, « Analyser · modifier › » et « Supprimer », sont écrites en 11 px, sans marge autour (lignes 125 et 163). Sur l'onglet des tests, 45 zones cliquables sur 64 ont un côté de moins de 24 px.
- « Non, ce n'est pas ça », l'alternative à « Oui, c'est gagné », est un simple lien souligné.

**Pour reproduire.** Ouvrir `/nouveau` sur un écran de 360 px de large, faire glisser la page vers la gauche. Ouvrir Mes paris › Paris test avec des équipes au nom long.

**Piste.** Lot 2.

### C8 — Le détail d'un pari s'ouvre en modification — P1

**Où.** `/paris/<id>` ([capture](rapports/ecrans/clair/05d-detail-pari.jpg), [recadrage](preuves/05d-detail-pari.jpg)).

**Vérifié.** Après le bloc « Analyse du ticket », la page affiche directement des champs modifiables : mise, bookmaker, date, match, marché, sélection, cote, origine. Il n'y a pas de résumé à lire, ni de bouton « Modifier ». Le seul chemin pour y arriver depuis la liste s'appelle « Analyser · modifier › ». La cote s'affiche « 1.4 », avec un point, alors qu'elle est écrite « 1,40 » partout ailleurs. Pour un pari réglé, la mise et les cotes sont figées, mais les autres champs restent ouverts.

**À vérifier sur un téléphone.** La date apparaît en « 11/28/2026, 01:52 PM ». C'est un champ de date du navigateur, et celui du robot est en anglais. Sur un téléphone réglé en français, il s'affichera très probablement en « 28/11/2026 13:52 ». Les quatre avis ont compté cela comme un défaut de l'application ; je pense que c'est un effet du robot, mais je ne l'ai pas contrôlé.

**Piste.** Lot 5.

### C9 — L'analyse d'un match : longue, répétitive, avec deux défauts de fabrication — P1

**Où.** Fiche d'un match, onglet Analyse ([capture](rapports/ecrans/clair/03a-match-analyse.jpg), recadrages [haut](preuves/03a-analyse-haut.jpg) et [suite](preuves/03a-analyse-suite.jpg)).

**Vérifié.**

- La page fait 10,7 écrans à 360 px, 13,8 à 320 px.
- Le résultat du match y est donné cinq fois : la barre du haut (14 / 21 / 65 %), le résumé de Betster, « Ce que disent les chiffres », « Les issues les plus probables », « Qui l'emporte ? » — et une sixième fois en cotes dans « Marchés et cotes ».
- Deux séries de pourcentages se côtoient : le marché donne 65 % à l'Atlético, le modèle 61 %. Les deux sont légitimes ; rien ne dit simplement laquelle suivre.
- « Ce que disent les chiffres » répète, sous forme de liste, les quatre paris que le résumé vient de donner en phrases.
- Le gras tombe au mauvais endroit : c'est toujours le dernier paragraphe du résumé qui est mis en gras (`src/components/match-recit.tsx`, ligne 49). Depuis l'ajout de la phrase « Autres options », c'est elle qui ressort, et non le choix de Betster.
- « Elche CF : nombre de buts pair (59 fois sur 100) » est proposé en option. Le code écarte le pair/impair du match entier, pas celui d'une équipe (`src/lib/matches/recit.ts`, ligne 257).
- « Elche CF : moins de 2,5 buts » est proposé à la cote 1,04.
- Le vocabulaire demande un mode d'emploi : « estimation », « modèle », « marché », « médiane », « cote juste », « ≈ », « méd. ».

**Piste.** Lot 2 pour le gras, le pair/impair et la cote plancher. Lot 5 pour raccourcir.

### C10 — Sources : des libellés qui se lisent mal, et une faute — P1

**Où.** `/sources` ([capture](rapports/ecrans/clair/08a-sources.jpg), [recadrage](preuves/08a-sources.jpg)) et l'onglet Sources d'un match ([planche](preuves/planche-coach-ajouter-source-sources.jpg)).

**Vérifié.**

- « Le point de Betster » dit « Aucun pari n'est encore porté par au moins deux sources », et juste dessous des lignes portent « Grok (IA) · Betster d'accord ». Les deux sont vrais (Betster n'est pas une source, et les tipsters IA comptent ensemble pour une voix), mais il faut connaître la règle pour ne pas y voir une contradiction.
- Faute : « Betster retient « FC Internazionale Milano », et les tipsters IA va dans le même sens. » Le verbe s'accorde sur le nombre de voix, qui vaut 1 pour l'ensemble des IA, alors que le sujet écrit est au pluriel (`src/lib/sources/consensus.ts`, lignes 78 à 83).
- Répétition : chaque encadré commence par « Betster : Betster retient… ».
- « Aucune source ne s'est prononcée dans un sens ou dans l'autre » s'affiche sous une ligne qui montre le prono d'une source sur le même match : « Santa Clara ou nul — ChatGPT (IA) », puis l'encadré où Betster retient « Pas de nul ». La phrase veut dire qu'aucune source ne joue ce pari-là ni son contraire ; elle se lit comme « personne n'a rien dit ».

**Piste.** Lot 2.

### C11 — Compos : un délai annoncé trop long, une tâche planifiée qui ne tourne presque pas — P2

**Vérifié.** À 16:56 UTC, 34 minutes avant Elche – Atlético, l'onglet affichait « Elles sortent environ une heure avant le coup d'envoi et s'affichent ici d'elles-mêmes » et aucune composition ([recadrage](preuves/03c-compos.jpg)). À 17:02, elle était là ([planche à 320 px](preuves/planche-320px.jpg)). Sur ce match, elle est donc arrivée environ une demi-heure avant le coup d'envoi.

La fiche va chercher la composition quand quelqu'un l'ouvre dans les 75 minutes qui précèdent le match (`src/lib/api-football/extras.ts`, lignes 75 à 79). Une tâche GitHub devait en plus les précharger toutes les 15 minutes (`.github/workflows/compos.yml`) : l'historique montre 3 exécutions planifiées le 26/11, 3 le 27/11, 2 le 28/11, au lieu d'une centaine par jour.

**À sourcer.** De mémoire, la documentation d'API-Football annonce les compositions 20 à 40 minutes avant le match. À vérifier avant de changer la phrase.

**Effet.** Faible : la fiche se sert elle-même. La tâche GitHub ne sert presque à rien dans son état actuel.

**Piste.** Lot 7.

### C12 — L'application ne mesure rien de son usage — P1

**Vérifié.** Aucun outil de mesure n'est installé dans le code, et la base ne garde que la date de dernière connexion de chaque compte, pas ses visites. Ce qu'on sait des testeurs vient du décompte des comptes et des paris : trois inscrits, aucun revenu après le premier jour, d'après l'issue n°7.

**Conséquence.** On ne peut dire ni combien de personnes ouvrent une analyse, ni où elles s'arrêtent, ni si une correction change quelque chose. Trois testeurs ne permettent de toute façon aucune conclusion ; les avis de Gemini, DeepSeek et ChatGPT le disent aussi.

**Piste.** Lot 6.

### C13 — Vocabulaire, petits caractères, zones tactiles, textes coupés, pages longues — P2

Rien ici ne bloque quelqu'un ; c'est ce qui rend l'ensemble fatigant à lire sur un téléphone.

- **Vocabulaire.** « 1N 89 % » sur la liste des matchs, « % indicatif » et « juste 1,10 » sur Options, « non établi · 90 % entre -5 et 12 % », « −6,3 u » et « seuil de rentabilité » sur une fiche de source, « marge retirée », « Marché et modèle ».
- **Petits caractères.** Sur les 55 états en clair, 7 238 textes sont affichés en moins de 12 px, dont 1 834 en 10 px ou moins. La fiche d'un match en compte environ 600 à elle seule.
- **Zones tactiles.** 1 908 zones cliquables sur 4 211 ont un côté de moins de 44 px, et 298 de moins de 24 px. Ce sont des comptages bruts, liens de texte compris ; axe, qui applique la règle officielle avec ses exceptions, ne relève aucun défaut. Les plus petites : « Toutes les options › », « Tout le détail › », « Tester », « ⋯ », « Bilan détaillé › », « Changer ».
- **Textes coupés.** Cinq clubs sur le classement d'un championnat (« Brighton & Hove Albion », « Tottenham Hotspur »…), cinq à dix noms de joueurs sur Compos, « Club Atlético d… » sur Stats. Et sur Options, **le pari lui-même** est coupé : « Mi-temps : Torino FC : moins de 1,5… », « Real Madrid CF gagne au moins u… ». Le robot ne compte pas ces coupes-là, qui portent sur deux lignes ; je les ai vues sur la [capture](preuves/07f-options.jpg).
- **Pages longues.** Fiche du modèle : 14,4 écrans (20,9 à 320 px). Fiche des coups du jour : 13,4. Prédictions : 11,3. Analyse : 10,7.
- **Formats.** Dans le rendu du robot, « Mise 1000 F » et « Solde -1000 F » s'affichent sans espace visible entre les milliers, alors que « −1 000 F » en gros en a une ([zoom](preuves/zoom-montants.png)). L'application utilise une espace fine que la police du robot ne dessine peut-être pas : à contrôler sur un téléphone.
- **Connexion.** La phrase « Un compte Kehiwa fonctionne ici avec les mêmes identifiants » n'évoque rien pour un testeur qui ne connaît pas Kehiwa.

**Piste.** Au fil des lots, en commençant par les écrans les plus ouverts — qu'on ne connaîtra qu'après le lot 6.

### C14 — Hygiène technique — P2

- Chaque rapport poussé sur une branche du dépôt déclenche chez Vercel un déploiement d'aperçu qui échoue, faute de code à construire : dix le 28/11, relevé à 18:20 UTC (branches `audit-ecrans`, `audit-ux`, `rapports-tipster`, `rapports-tipsters-ia`). Sans effet sur le site, mais du bruit et des constructions gaspillées. La présente branche n'en a déclenché aucun : son fichier `vercel.json` demande à Vercel de ne pas la construire, et le réglage a été respecté.
- Le robot ralentit l'application pendant son passage (C1). À ne pas lancer avant un grand match tant que le lot 1 n'est pas fait.
- Un pari et une montante de test sont restés sur le compte d'audit après les essais du 25/11.
- Les conseils de performance de Supabase signalent 47 clés étrangères sans index, 27 règles d'accès qui recalculent l'identité de l'utilisateur à chaque ligne, et la table `bookmaker_odds` sans clé primaire.
- L'identité de l'utilisateur est vérifiée deux fois par navigation : une fois avant la page (`src/middleware.ts`), une fois dans la page. À confirmer avant d'y toucher.

**Piste.** Lot 7.

## 5. Ce qui va bien

À garder tel quel, et à ne pas casser en corrigeant le reste.

- Aucun défaut d'accessibilité relevé par axe, en clair comme en sombre. Les huit défauts de contraste du 22/11 ont disparu.
- Aucune erreur de console en dehors du 404 voulu, aucune image cassée, aucune page en échec sur 119 états.
- Les états vides disent quoi faire : recherche sans résultat, bilan vide, notifications vides, comparaison de sources, page introuvable.
- Les garde-fous de langage sont en place : « Une probabilité reste une probabilité : à 75 %, un pari perd encore une fois sur quatre », « Un accord n'est pas une certitude », « Ce choix est calculé d'après les cotes de référence… ils ne prouvent rien », « Non établi : l'échantillon ne permet pas de conclure », et la case d'inscription « il ne prend aucune mise et ne promet aucun gain ».
- L'application dit quand une cote est ancienne (« relevée il y a 8 h », « elle a pu bouger, ton coupon fait foi »).
- Elle montre ses propres échecs : le modèle maison est affiché à −13 % sur 122 pronos, à côté des autres sources.
- Les paris test sont clairement séparés des paris réels (« sans effet sur ta bankroll »).

## 6. Plan proposé

Un lot à la fois, chacun livré dans une branche à part et expliqué avant toute mise en ligne. Rien n'est lancé sans accord. Pour chaque tâche : l'écran, le constat, la correction, les fichiers, le risque, et le critère qui dira que c'est réussi.

### Lot 1 — La vitesse de Prédictions (C1)

| Tâche | Correction | Fichiers | Risque | Réussi si |
|---|---|---|---|---|
| 1a | Ne demander à la base que les cotes réellement affichées, en une ou deux requêtes au lieu de plusieurs dizaines. Deux façons : filtrer par marché et sélection dans la requête, ou écrire une fonction de lecture dans la base qui renvoie la dernière cote utile par match. | `src/lib/probs/signals.ts`, `src/lib/accueil/load.ts` ; éventuellement une migration `0062` (une fonction de lecture, ajoutée sans rien modifier d'existant, retirable par `drop function`) | Une carte qui perd sa cote si le filtre est trop étroit. Parade : un test qui compare l'ancien et le nouveau résultat sur les matchs du jour avant de basculer. | L'étape « signaux » passe sous 300 ms en médiane ; moins de 10 requêtes par affichage |
| 1b | Ne lire qu'une fois les cotes de référence, et lancer en même temps les étapes qui ne dépendent pas l'une de l'autre. | `src/lib/coach/today.ts`, `src/lib/accueil/load.ts` | Faible | Mêmes cartes qu'avant, à l'identique |
| 1c | Garder en mémoire 60 secondes ce qui est commun à tous (matchs, cotes, raisons), comme c'est déjà fait pour les options du jour. Ce qui est propre à l'utilisateur reste calculé à chaque visite. | `src/lib/accueil/load.ts` | Qu'une donnée personnelle entre dans la partie commune. Parade : un test dédié. Les cotes affichées auraient au plus une minute de retard, sur des relevés vieux de plusieurs heures. | Temps serveur médian sous 1 s, et aucun chargement au-dessus de 3 s sur 20 d'affilée |
| 1d | Ne préparer que les cartes affichées (six aujourd'hui, cinq demain) au lieu de celles de tous les matchs. Si le temps reste trop long : envoyer d'abord le haut de la page (Betster, coups du jour), puis la suite. | `src/lib/accueil/load.ts`, `src/app/(app)/page.tsx`, `src/components/accueil.tsx` | Une carte affichée qui perdrait ses propositions ou ses raisons. Parade : la même comparaison ancien/nouveau que pour 1a. | Mêmes onze cartes qu'avant, à l'identique |
| 1e | Refaire le test des 16 rechargements, et regarder si les tâches minute de la base ralentissent encore. | — | — | Aucune tâche minute au-dessus de 1 s pendant le passage du robot |

Les cibles chiffrées sont posées après mesure, comme le demandait ChatGPT. Elles valent pour le robot. Un contrôle sur un téléphone à Abidjan reste à faire, par le propriétaire ou un testeur.

Si la base sature encore après ces corrections, la seule réponse restante serait une offre payante chez Supabase. C'est un abonnement : la décision ne se prend pas ici.

### Lot 2 — Corrections courtes (C3, C4, C5, C6, C7, C9, C10)

| Tâche | Correction | Fichiers | Risque | Réussi si |
|---|---|---|---|---|
| 2a | Match en cours ou terminé : étiquette « Avant le match » sur la barre de probabilités, le résumé et les blocs chiffrés ; verbes au passé après le match ; bouton « Enregistrer un pari » pendant le direct. | `src/app/(app)/matchs/[id]/page.tsx`, `src/components/match-recit.tsx` | Faible | Sur `03h` et `03e`, aucun pourcentage d'avant-match n'apparaît sans cette étiquette |
| 2b | Rappel quotidien : « Prudent, Équilibré et Audacieux », lien vers l'accueil. | Migration `0062` ou `0063` qui redéfinit `betwise.enqueue_timed_notifications` | Touche la base de production ; se défait en réappliquant l'ancienne définition | Le prochain rappel porte le nouveau texte et ouvre les coups du jour |
| 2c | Nouveau pari : la rangée des jours passe à la ligne ; la liste « Marché » prend toute la largeur quand elle est seule ; le bandeau cesse d'annoncer « Trois champs ». | `src/app/(app)/nouveau/new-bet-form.tsx`, `src/app/(app)/paris/[id]/editor.tsx` | Faible | Débordement à 0 px à 320 et 360 px ; le nom du marché se lit en entier |
| 2d | Cartes de paris : noms d'équipes sur deux lignes au lieu d'être coupés ; « Analyser · modifier » et « Supprimer » deviennent de vrais boutons d'au moins 44 px. | `src/app/(app)/paris/bet-card.tsx` | La carte s'allonge un peu | 0 texte coupé sur `05c` à 320 et 360 px |
| 2e | Analyse : le gras revient sur le choix de Betster ; plus de pair/impair d'une équipe dans les options ; pas d'option sous une cote plancher. | `src/components/match-recit.tsx`, `src/lib/matches/recit.ts` et son test | Moins de trois options sur certains matchs | Aucune option « buts pair » ; le choix est la phrase en gras |
| 2f | Sources : accord du verbe, fin de « Betster : Betster retient », « Aucune source ne joue ce pari ni son contraire », pastille « 1 source + Betster ». | `src/lib/sources/consensus.ts` et son test ; l'écran Sources | Faible | Les quatre phrases relues sur `08a` et `03d` |
| 2g | Betster retiré des formulaires « détail d'un pari » et « nouvelle source ». | `src/components/betster-fab.tsx` | Aucun | Plus de Betster sur `05d` ni `08g` |
| 2h | « Chercher par probabilité » : le match au-dessus du pari ; la puce « Une défaite pourrait coûter la première place à … » nomme l'équipe. | `src/components/recherche-pourcentage.tsx`, `src/lib/matches/enjeux.ts` | Faible | Relecture sur `01` |

Une question à trancher avant 2e : la cote plancher des options. Je propose 1,15 ; c'est un choix de produit.

### Lot 3 — La bankroll (C2)

| Tâche | Correction | Fichiers | Risque | Réussi si |
|---|---|---|---|---|
| 3a | Tant qu'aucun dépôt n'est saisi : pas de solde négatif. Coach, Bankroll et Réglages affichent « Bankroll à créer », un bouton « Indiquer ma bankroll de départ », et la mise comme « 1 000 F en jeu ». | `src/app/(app)/coach/tableau-de-bord.tsx`, `src/app/(app)/bankroll/page.tsx`, `src/app/(app)/reglages/page.tsx` | Faible : affichage seulement | Un compte sans dépôt avec un pari en cours ne voit aucun montant négatif ; pour un compte avec dépôt, les montants restent les mêmes |
| 3b | Dès qu'un dépôt existe : trois lignes nommées, « Solde disponible », « En jeu », « Résultat net ». | les mêmes | Faible | Relecture sur un compte de test avec dépôt |

Le calcul et la base ne changent pas. Et la bankroll n'est pas de l'argent virtuel : ce sont les paris réels que l'utilisateur déclare (voir [AVIS-IA.md](AVIS-IA.md)).

### Lot 4 — Le premier écran (C5, C6)

Changement de fond, à valider sur maquette avant d'écrire une ligne de code. Proposition :

- en haut, **le** coup que Betster retient : le match en titre, le pari, « passe N fois sur 100, risque de perte M % », la cote et son âge, une raison, un bouton ; les trois niveaux Prudent, Équilibré et Audacieux restent à portée d'un geste juste dessous ;
- dessous, le résultat du coup de la veille, pour que revenir le lendemain ait un sens ;
- le bilan des coups du jour tel que l'écran Sources le donne, avec le nombre de pronos et la mention « non établi » quand elle s'applique ;
- le reste replié : « Les autres propositions », « Tous les matchs du jour », « Chercher par probabilité » ;
- Betster dans l'en-tête plutôt que flottant, et un bouton « Parier » qui ne recouvre plus le texte.

Fichiers probables : `src/app/(app)/page.tsx`, `src/components/accueil.tsx`, `src/components/betster-fab.tsx`, `src/app/(app)/matchs/[id]/page.tsx`. Risque : c'est l'écran le plus vu, et il a déjà été retouché plusieurs fois. Réussi si la première proposition est entièrement visible sans défiler à 320 × 640 et si la page tient en moins de 5 écrans.

### Lot 5 — Lire moins pour comprendre autant (C8, C9, C13)

- Analyse : trois points en tête (forme, absents et contexte, choix), deux ou trois options, tout le reste dans le volet « Toute l'analyse » qui existe déjà. Un seul pourcentage mis en avant ; l'écart entre marché et modèle dans le détail.
- Match terminé : ce que l'analyse annonçait, et si c'est passé.
- Détail d'un pari : lecture seule d'abord, avec un bouton « Modifier ».
- Fiches de sources : le bilan en tête, les tableaux repliés.

Fichiers probables : `src/app/(app)/matchs/[id]/page.tsx`, `src/components/match-recit.tsx`, `src/app/(app)/paris/[id]/page.tsx` et `editor.tsx`, `src/app/(app)/sources/[id]/page.tsx`. Réussi si l'analyse passe sous 4 écrans volet fermé.

### Lot 6 — Mesurer (C12)

- Compter les ouvertures et les écrans vus. Vercel propose un outil de mesure d'audience ; son quota gratuit est à vérifier avant de l'activer, et il ne sera pas activé s'il entraîne des frais.
- Garder la date de dernière visite de chaque compte : une colonne ajoutée par migration, retirable.
- Suivre cinq étapes : ouverture, analyse consultée, source consultée, pari ajouté, retour le lendemain et à sept jours.

Ce lot peut passer avant le lot 4 : il dira quels écrans méritent le travail.

### Lot 7 — Hygiène (C11, C14)

- Empêcher Vercel de construire les branches de rapports : le réglage `git.deploymentEnabled`, essayé sur cette branche-ci, fonctionne.
- Supprimer la tâche `compos.yml` ou la remplacer ; corriger la phrase sur le délai après vérification.
- Robot : ajouter 390 px et le bureau, les états de chargement, le masquage de l'adresse du compte, la détection des coupes sur plusieurs lignes, une vraie mesure du premier octet ; garder un dossier daté par audit ; espacer les rechargements.
- Supprimer le pari et la montante de test du compte d'audit.
- Traiter les conseils de Supabase par petites migrations.

## 7. Ce qui n'a pas été couvert

Rien de ce qui suit n'a été simulé.

- **La première ouverture avec un compte neuf** : la démo d'une minute trente, le message de bienvenue, la création de la bankroll, la demande d'autoriser les notifications. Le robot utilise un compte déjà rempli. C'est le parcours le plus important pour la question des retours, et le moins connu.
- **Se connecter et s'inscrire pour de vrai** : erreurs de saisie, mot de passe oublié, message de confirmation.
- **Les largeurs 390 px et bureau**, la tablette, le mode paysage.
- **Les états de chargement**, le réseau lent, le hors-ligne, l'économie de données.
- **Le clavier ouvert** sur les formulaires, le rendu sur un vrai iPhone, l'installation sur l'écran d'accueil, le partage d'une capture depuis Android.
- **L'import d'un ticket jusqu'au bout** (capture, vidéo, dictée, texte) et **la conversation avec Betster** : les deux consomment une IA payante.
- **Les états après action** : confirmation d'une suppression, message après enregistrement, pari réglé. Un autre robot (`audit-gestion`) vérifie que modifier et supprimer fonctionnent, sans prendre de capture.
- **Les notifications** : autorisation, réception, ouverture depuis la notification.
- **Lecteur d'écran, navigation au clavier, texte agrandi à 200 %.**
- **Retour arrière du navigateur, liens partagés, session expirée.**
- **Créer une montante, comparer deux sources réelles, suivre un pari de la saisie au règlement.**
- **Le thème sombre** : contrôlé par axe sur 55 états, regardé à l'œil sur quatre seulement.

## 8. Limites du robot

- Il tourne dans un centre de données aux États-Unis, sur un réseau rapide. Ses temps comparent les écrans entre eux ; ils ne disent pas ce que vit un téléphone à Abidjan.
- Sa mesure du premier octet vaut 4 à 33 ms sur toutes les pages, y compris celles que le serveur met plus de 2 s à préparer. Je ne sais pas l'expliquer, donc je ne m'en sers pas. Il ne mesure pas non plus le moment où le premier contenu utile apparaît.
- Ses captures prennent la page entière : la barre d'onglets, Betster et la barre « Parier » y apparaissent au milieu de l'image, à leur place du premier écran.
- Son navigateur affiche les champs de date à l'américaine et ne dessine peut-être pas l'espace fine des milliers. Ces deux points sont à contrôler sur un téléphone avant d'être traités comme des défauts.
- Il ne compte pas les textes coupés sur plusieurs lignes.
- Son comptage des zones tactiles est brut ; il inclut les liens de texte.
- Son compte de test contient peu de données : un pari réel, pas de dépôt, pas de budget.
- Il écrase ses résultats à chaque passage. Cette branche conserve ceux du 28/11.
- Sa propre charge a probablement provoqué le ralentissement mesuré en fin de passage.

## 9. Écarts par rapport aux consignes

La demande disait : audit uniquement, ne pas modifier le code, ne pas déployer, ne pas consommer d'API payante. Trois choses s'en écartent.

1. **Un commit a été poussé sur `main` pendant le passage du robot**, à 16:55 UTC (`1c631f3`). Il ne modifie que `scripts/conseil-ia.ts`, l'outil qui interroge les autres IA, pour pouvoir leur joindre des captures. Le code de l'application est identique, mais le site a été redéployé, et le robot a donc vu deux versions.
2. **0,098 $ ont été dépensés sur OpenRouter** pour recueillir les avis de Gemini, Grok et DeepSeek. Le propriétaire avait demandé de consulter les autres IA, ce qui prime, mais la consigne écrite dans l'issue disait l'inverse.
3. **Le conseil a été relancé une fois pour rien** vers ChatGPT, faute de crédit : 0 $, mais un commentaire vide de plus sur l'issue n°7.

Par ailleurs, le diagnostic de C1, C4 et C11 s'appuie sur des lectures dans la base de production. Aucune écriture n'a été faite.

Enfin, cette branche contient deux captures retouchées — un rectangle gris sur l'adresse du compte de test — et un fichier `vercel.json` qui demande à Vercel de ne pas la construire.

## 10. Corrections apportées à ce rapport

- **28/11, 19:00 UTC — C5, C1 et lot 1.** La première version disait que l'accueil affichait 35 cartes de match. C'est faux : il en affiche six pour aujourd'hui, suivies d'un bouton « Voir les 35 matchs du jour », puis cinq pour demain. J'avais regardé le haut de la capture et lu un compteur comme un nombre de cartes ; l'erreur est apparue en ouvrant le code pour le lot 1. La page compte donc cinq blocs de pronostics, pas quatre. La tâche 1d du plan, qui proposait de limiter la liste à dix matchs, n'avait pas lieu d'être et a été remplacée.

# Les avis des IA, point par point — 28/11/2026

Quatre avis ont été recueillis sur l'[issue n°7](https://github.com/monus1984/Betwise/issues/7) : Gemini, Grok et DeepSeek par le conseil automatique (17:08 UTC), puis ChatGPT, collé à la main par le propriétaire du dépôt (17:26 UTC). ChatGPT précise qu'il n'a pas pu ouvrir les images : son avis repose sur les constats écrits et sur les trois autres avis.

Ce fichier ne recopie pas les avis. Il dit, pour chaque point, qui le soutient, ce que la vérification a donné, et ce qui est retenu dans le plan. Les constats « C1 », « C2 »… renvoient à [RAPPORT.md](RAPPORT.md).

## Là où tout le monde est d'accord

| Point | Qui | Après vérification | Retenu |
|---|---|---|---|
| La lenteur de Prédictions passe avant tout le reste | Les quatre | Mesuré. Le serveur met 2,5 s en médiane à préparer la page, et la base ralentit fortement quand les chargements s'enchaînent (C1). Le « 4,9 s » cité dans l'issue est le premier chargement vu par le robot depuis les États-Unis ; les suivants prennent 2,7 à 2,9 s. Rien n'est mesuré depuis un téléphone à Abidjan. | Lot 1 |
| « −1 000 F » en gros sur Coach et Bankroll inquiète sans raison | Les quatre | Vérifié sur trois écrans (C2). Cause : sans dépôt saisi, la première mise fait passer le solde sous zéro. | Lot 3 |
| Le détail d'un pari ne devrait pas s'ouvrir en modification | Les quatre | Vérifié (C8). La date « 11/28/2026, 01:52 PM » vient en revanche d'un champ du navigateur, et celui du robot est en anglais : à contrôler sur un vrai téléphone avant de corriger quoi que ce soit. | Lot 5 |
| L'analyse d'un match est trop dense ; « nombre de buts pair » n'a rien à faire dans les options | Les quatre | Vérifié, avec la cause : seuls les marchés pair/impair du match entier sont écartés, pas ceux d'une équipe (C9). Trouvé en plus : le gras tombe sur « Autres options » au lieu du choix de Betster, et une option est proposée à la cote 1,04. | Lots 2 et 5 |
| Sur Sources, « Betster d'accord » se lit mal à côté de « aucun pari porté par deux sources » | Les quatre | Vérifié (C10). Ce n'est pas une contradiction, c'est un libellé ambigu : mon constat n°3 de l'issue était trop sévère, Gemini, Grok et DeepSeek ont raison. Trouvé en plus : la faute « les tipsters IA va », la répétition « Betster : Betster retient », et la phrase « Aucune source ne s'est prononcée » affichée sous un prono de source. | Lot 2 |
| Avec trois testeurs, on ne peut rien conclure sur les retours ; il faut d'abord mesurer | Gemini, DeepSeek, ChatGPT | Vérifié : l'application n'enregistre aucune mesure d'usage aujourd'hui (C12). | Lot 6 |

## Là où les avis divergent

**Betster flottant et la barre « Parier sur ce match ».**
Gemini veut supprimer le bouton flottant. Grok et ChatGPT veulent le déplacer dans l'en-tête et remettre le bouton « Parier » dans le fil de la page. DeepSeek juge le sujet cosmétique. ChatGPT le classe P0.
Ce que montre la vérification : depuis les correctifs du 22 au 25/11, Betster ne recouvre plus aucun bouton ni l'aide, il s'efface quand on fait défiler vers le bas, et chaque page garde une marge en bas pour que la fin reste lisible. Il reste trois gênes réelles : au repos il couvre le coin bas droit du premier écran, là où sont alignés les montants et les scores ; il est posé sur un champ dans deux formulaires ; et sur un petit téléphone les deux barres fixes mangent l'espace de lecture (C6).
Position retenue : P1, pas P0. On garde Betster (c'est aussi l'avis de ChatGPT), on le retire des formulaires tout de suite, et on teste sur maquette une version rangée dans l'en-tête.

**Les noms d'équipes.**
Le propriétaire les trouvait trop peu visibles ; ils sont en gras, en couleur et plus grands depuis le 27/11 dans les listes de propositions, et les captures du 28/11 le montrent. Gemini et Grok demandent le match au-dessus du pari. DeepSeek et ChatGPT disent que le problème est l'ordre de lecture, pas la taille.
Ce que montre la vérification : la carte du coup du jour et les cartes de match suivent déjà l'ordre demandé (match, sélection, cote et pourcentage, accès à l'analyse). Seule la liste « Chercher par probabilité » met le pari avant le match. Le vrai sujet est ailleurs : la page présente des pronostics dans quatre blocs différents, sur 11 écrans (C5).
Position retenue : inverser l'ordre dans cette liste (lot 2), et revoir le premier écran sur maquette (lot 4).

**Importer un ticket.**
Gemini propose de coller un code de coupon 1xBet. ChatGPT demande de ne pas promettre d'intégration avec 1xBet ou Betclic.
Position retenue : pas de lecture par code de coupon. Il faudrait interroger les serveurs de 1xBet, ce que les règles du projet excluent (pas de collecte automatique, pas d'identifiants de bookmaker). L'écran propose déjà la capture, la vidéo d'écran, la dictée et le texte partagé. Ce qui peut être allégé, c'est la quantité de texte à lire avant d'agir.

**L'argent « virtuel ».**
ChatGPT demande d'afficher « simulation / argent virtuel ». Ce n'est pas le cas de BETWISE : la bankroll suit les vrais paris que l'utilisateur déclare avoir placés chez son bookmaker ; les « paris test » sont à part et sans mise. L'application ne détient pas d'argent, et la case d'inscription le dit déjà (« il ne prend aucune mise et ne promet aucun gain »).
Position retenue : ne pas parler d'argent virtuel pour la bankroll. Garder la distinction existante entre pari réel déclaré et test sans mise, et la rendre plus visible sur le détail d'un pari.

**La preuve à mettre en avant.**
DeepSeek trouve le bilan des coups du jour « excellent » (+3 %, 101 justes sur 127) et veut le remonter sur Prédictions.
Ce que montre l'écran lui-même : la fiche précise « non établi · 90 % entre −5 et 12 % », c'est-à-dire que l'échantillon ne permet pas encore de conclure que le rendement est positif. Et le modèle maison, lui, affiche −13 % sur 122 pronos.
Position retenue : oui pour montrer le bilan sur l'accueil, à condition de garder le nombre de pronos, la période et la mention « non établi ». Pas de chiffre flatteur sorti de son contexte.

## Ce que les avis ont ajouté et que je n'avais pas vu

- La boucle du lendemain (Grok, DeepSeek, ChatGPT) : rien ne ramène l'utilisateur au résultat d'hier puis au choix du jour. En cherchant, j'ai trouvé que le rappel quotidien existe déjà mais qu'il est mal réglé : il dit « Sûr, Audacieux et Risqué » et ouvre le Coach au lieu des coups du jour (C4).
- Le vocabulaire (DeepSeek, ChatGPT) : « cote juste », « marge retirée », « modèle », « estimation », « % indicatif », « 1N ». Vérifié, liste dans C13.
- Les fautes et les formats (Gemini, ChatGPT) : « les tipsters IA va » est vérifiée ; l'espace des milliers est à contrôler sur téléphone.
- La première ouverture (tous) : personne ne peut la juger, et le robot non plus, puisqu'il utilise un compte déjà rempli. Elle figure dans les parcours non couverts.
- L'économie de données, l'installation sur l'écran d'accueil, le hors-ligne (DeepSeek) : non couverts.

## Ce que j'ajoute, et qu'aucun avis ne mentionne

- Pendant un match en direct, et après, les pourcentages d'avant-match restent affichés au présent (C3).
- « Nouveau pari » déborde de l'écran et sa liste des marchés est coupée (C7).
- Les nouvelles cartes de paris coupent les noms d'équipes, et leurs deux actions sont écrites en 11 px (C7).
- Le robot d'audit suffit à ralentir la base pendant plus d'une minute (C1).
- Chaque rapport poussé sur GitHub provoque un déploiement d'aperçu en échec chez Vercel : dix le 28/11 (C14).

## Idées notées, sans suite pour l'instant

- Un parcours d'accueil en trois écrans et un rappel WhatsApp à 17 h (DeepSeek). Le propriétaire partage déjà trois fiches dans son groupe WhatsApp : à décider par lui, ce n'est pas un sujet d'interface.
- Un objectif de 1,5 s pour Prédictions (Gemini). ChatGPT demande de ne pas fixer de cible avant d'avoir mesuré ; c'est fait, et des cibles sont proposées dans le lot 1.

## Ce que ces avis ont coûté

0,098 $ sur OpenRouter pour Gemini, Grok et DeepSeek. L'appel à ChatGPT par ce canal a échoué deux fois faute de crédit (0 $) ; son avis est arrivé à la main.

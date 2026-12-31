# PrinceA Studio — appli de gestion (fiche de départ pour Claude Code)

Appli web de gestion de **PrinceA Studio** (studio photo, vidéo, déco, make-up à Akpakpa Sénadé, Cotonou, Bénin).
Le responsable est **Prince AMOUSSOU**. Écris toujours « PrinceA Studio » (le A collé), jamais « PAS Studio ».
Version en ligne au moment de cette fiche : **1.18.2** (mise en ligne le 31/12/2026) (variable `VERSION` dans `index.html`).

## Règles de travail avec Prince (à respecter à chaque session)

1. **Toujours demander à Prince avant :**
   - de toucher aux règles Firebase (Firestore Rules) ;
   - de toucher aux données réelles (lecture massive, modification, effacement, migration) ;
   - de publier (commit/push sur `main` = mise en ligne immédiate pour toute l'équipe).
   Explique en une ou deux phrases ce que tu vas faire et attends son « oui, vas-y ».
2. Parle **français**, simplement, étape par étape. Prince travaille souvent à la voix et depuis son iPhone.
3. Pas d'essais à l'aveugle : trouve la cause, confirme-la, puis corrige. Il déteste tourner en rond.
4. **Anticipe** les réalités du terrain et les fonctions habituelles des bonnes applis (tirer pour actualiser,
   événements sur plusieurs jours, recherche, etc.) et propose-les toi-même.
5. L'appli doit rester **simple** pour l'équipe (assistante, chef technique, techniciens).
6. Avant chaque mise en ligne : augmente `VERSION`, teste en mode démo, puis dis à Prince ce qui change.
7. Une seule source de vérité : ce dépôt. Ne pas modifier l'appli ailleurs en parallèle.

## Sécurité — à ne JAMAIS mettre dans ce dépôt (il est public)

- l'adresse Gmail de Prince : `ADMIN_EMAIL` reste `""` dans `index.html` ;
- la clé secrète du raccourci MoMo (champ `cle` des documents `inbox`) ;
- les vrais codes à 6 chiffres de l'équipe (ne jamais les écrire dans le chat non plus) ;
- le fichier des règles Firebase complet (il contient l'email et la clé). Prince le garde à part.
  Si tu modifies les règles, donne-lui le texte complet à coller dans Firebase › Firestore › Règles › Publier.
La config Firebase web (`FIREBASE_CONFIG`) est publique par nature, c'est normal qu'elle soit dans le fichier.

## Technique

- **Un seul fichier** : `index.html` (HTML + CSS + JS vanilla en module, ~280 Ko). Pas de build, pas de dépendances.
- Hébergement : **GitHub Pages** — https://princeastudio-finance.github.io/princea-finance/
  (plus tard peut-être Firebase Hosting, depuis l'ordinateur de Prince).
- Données : **Firebase** projet `princea-studio`, Auth Google + Firestore (SDK 10.12.2 chargé depuis gstatic).
  Cache local IndexedDB, synchro incrémentale par champ `maj` (`syncColl`, `syncAll`, `merge`).
  ⚠ La synchro incrémentale ne voit pas les suppressions : après une remise à zéro, `params/general.resetAt`
  force chaque téléphone à vider son cache.
- Couche d'accès `DB` (all, get, set, update, add, since, where, recent, nextNum, delAll) avec deux
  implémentations : Firestore (`fireInit`) et **démo** (`demoDB`, localStorage `pf_demo`).
- **Mode démo** : mettre `const FIREBASE_CONFIG = null;` → données fictives, comptes de démo
  Prince 111111, Assistante 222222, Secrétaire 333333, Jean (chef technique) 444444, Marc 555555, Ines 666666.
  Toujours tester en démo (copie locale avec config à null), jamais sur les vraies données.
- Hooks de test en démo : `window.__S` (état) et `window.__T` (buildRecu, buildBon, recuData, livsOf, paieOf).

### Collections Firestore
`users` (rôle, actif, codeHash, drapeaux peutValider / peutLivrer / peutCreer / voitCote), `params` (`general` = réglages,
`equipe` = noms), `prestations` (liste, sans prix), `ops` (toutes les opérations d'argent), `journees`
(ouverture/clôture, pointage caisse et SIM), `journal` (historique), `inbox` (SMS MoMo envoyés par le
raccourci iPhone), `progs` (programmes / dossiers clients), `compteurs` (codes de reçu PA-année-0001),
`depots` (fiches de dépôt microfinance, une par journée clôturée : `DEP-<journée>`, 1.17).

### Rôles
- `admin` (Prince) : tout, dont réglages, stats, réserves, annulations, grâce, remise à zéro.
- `saisie` (assistante, secrétaire) : saisie d'argent, programmes, reçus. `staff()` = admin ou saisie.
- `depot` (personne qui fait les dépôts à la microfinance, 1.17) : voit seulement les fiches de dépôt à faire et « Dépôt fait ».
- `prog` (équipe technique : chef technique Jean, techniciens) : voit seulement les programmes où il est dans
  l'équipe, aucune finance. Drapeaux : `peutCreer` (créer des programmes), `peutValider`, `peutLivrer`.

## Règles métier (le cœur de l'appli)

- **Répartition** de chaque entrée (après frais inclus et prélèvements) : Studio 40 %, Dettes 25 %,
  Matériel 20 %, Personnel 15 % (réglable). Arrondi au 500 ; le Studio prend le reste.
- **Prélèvements** : 500 F par photo (`parPhoto`) + prélèvement manuel (500 F proposé dès qu'il y a des photos).
  Enveloppe « Prélèvements » pour abonnements, internet, dettes… Enveloppe « frais de retrait » MoMo à part.
  Le prélèvement manuel est envoyé sur un **numéro MTN à part** ; Prince ou l'assistante **confirme** chaque envoi (nom, heure).
- **Mise de côté** (10 %, maintenue : Prince a annulé le passage à 5 % du 01/01/2027) : argent de Prince, pris en premier sur chaque argent reçu. L'assistante
  (si Prince coche sa case) la voit, la lui remet et confirme ; la secrétaire et l'équipe technique ne la voient pas.
- **Suivi** : tout est dans Mon espace › « Dépôts et envois » (Prince seulement).
- **Frais MoMo** : inclus par le client / non inclus (le studio paie) / à ajouter au reste dû.
- **Types d'entrée** (`st`) : prestation (nouvelle), reste (paiement de reste / après séance, avec photos en
  plus possibles), evenement, simple, reprise (créance d'avant l'appli), remise (grâce accordée).
- **Réservation sans avance** (`sansAvance`) : 0 F reçu, aucun compte touché, programme créé, créance du total.
- **Créances** : calculées par client (clé = nom normalisé, `ckey`) à partir des opérations validées.
- **Grâce** (« Faire grâce », admin) : opération `remise`, baisse la créance sans mouvement d'argent.
- **Comptes** : SIM Prince, SIM Assistante, Caisse, Microfinance (+ « MoMo prélèvements » si réglé). Un dépôt = transfert vers Microfinance ;
  un retrait = transfert Microfinance → Caisse puis dépense avec son enveloppe. Retrait limité au solde.
- **Journée** : ouverte le matin, clôturée le soir avec pointage (caisse obligatoire, SIM facultatives) ;
  les écarts sont notés et expliqués (forfait, transport, nourriture…), « solde de départ » la 1re fois.
- **Opérations** : brouillon → validée (verrouillée). Annulation par Prince seulement (l'équipe demande).
- **Programmes** : prévu → séance faite → post-production → terminé → validé → livré ; événements sur plusieurs
  dates ; livrables par jour (photos, film, teaser, contenu, album…) ; « Qui a fait quoi » (séance, retouche) ;
  réclamations client (même après clôture) avec historique par personne (stats, admin seulement) ;
  « Clôturer le dossier » → **Bon de fin de prestation** à envoyer au client.
- **Reçus** : image/PDF générés dans le téléphone (canvas → JPEG → PDF), partage WhatsApp. Reçu après séance
  avec photos en plus (prix réduit possible), reçu événement (dates, « ce qui est compris », avances successives).
- **MoMo** : le raccourci iPhone ouvre l'appli avec le SMS (`#sim=prince&sms=…`) ; l'appli reconnaît le format,
  classe seule les forfaits, propose « Électricité (SBEE) », reconnaît les transferts de l'assistante
  (numéro dans Réglages). Les SMS reçus par l'ancienne méthode arrivent dans `inbox`.
- **Sauvegarde Excel** (Réglages) : .xlsx fait dans le téléphone (zip maison, sans librairie), 7 onglets.
- **Repartir de zéro** (Réglages, admin) : efface ops, progs, journees, inbox, journal, compteurs, depots ;
  garde users, params, prestations. Sauvegarde proposée d'abord, mot EFFACER, double confirmation.

## Historique récent
1.12 SMS MoMo tous formats · 1.13 chef technique crée des programmes · 1.14 reçus, livrables, bon de fin,
réclamations, tirer pour actualiser · 1.14.2 détail du reste corrigé · 1.14.3 grâce + pointage du soir
(autre conversation) · 1.14.4/1.14.5 microfinance (effet sur tous les comptes, argent sécurisé) ·
1.14.6 réservation sans avance, sauvegarde Excel, remise à zéro (règles Firebase mises à jour).
1.15.0 audit complet (en ligne depuis le 21/12/2026) : anti double appui, réglages qui gardent
`resetAt` (+ vérification toutes les 5 min), prélèvements jamais plus grands que l'argent reçu : la saisie est **bloquée**
(`prelevTrop`), rien n'est reporté tout seul — règle de Prince : pas de prélèvement à la réservation sans avance ni sur une
petite avance (cases à 0) ; au paiement après la séance l'équipe indique elle-même les « Photos à prélever sur ce paiement »
(proposées d'après le nombre noté par l'équipe dans « Après la séance », moins celles déjà prélevées : `photosRestantes`) et
le prélèvement manuel. Carte « Séances faites · paiement à faire » (staff, bouton « Plus tard » = `paieVu`).
Frais MoMo avancés rendus au Studio (`fraisRemb`),
« 25.000 » = 25000, dépenses possibles depuis les enveloppes prélèvements / frais (+ `fraisMomo` d'une dépense), paiement des
programmes par dossier (`paieOf`), avances des clients (trop-payé) signalées, journée au même numéro sur tous les téléphones
(`J-AAAA-MM-JJ`, jour de travail qui commence à 5 h), code de reçu donné au retour du réseau (`codeAttente`, `fixCodes`),
livraison qui demande `peutLivrer` et un travail validé, programme remis « à payer » quand son paiement est annulé,
conflit d'équipe vérifié à l'enregistrement, clé du raccourci effacée des SMS reçus, créances calculées une fois par affichage,
`sw.js` (ouverture sans réseau, réseau d'abord), reçu à hauteur variable et un seul numéro (code PA). Règles Firebase 1.15.0
nécessaires (code donné après coup, compteur qui ne descend pas, équipe technique limitée à son travail, grâce réservée à Prince).
Le solde de départ du 1er pointage reste dans « Écarts à imputer » (choix de Prince).
1.15.1 (22/12/2026) : saisie sur **plusieurs jours** (`jx`, `joursSaisie`), type d'événement et **lignes par jour**
(photos, vidéos, autres lignes avec nombre et détails : `jours[].ph/phD/vid/vidD/x`, `lignesJour`), « Prévu pour le client »
(`photosPrevues`/`videosPrevues`) séparé des « Photos à prélever », « Ce qui est compris » (`items`), reçu avec jours et lignes.
**Paiement d'un programme sans paiement** (souvent créé par Jean) : rattaché tout seul en tapant le nom (`F.progId`,
`_autoLie`, bouton « Non, c'est une autre prestation » = `stDelier`), affiché « Paiement du programme » (`stNom`),
« Paiement de reste » transformé en premier paiement si le programme n'a pas de prix. « Photos prévues au départ » enregistrées
dans le programme (`nbPhotos`) ; photos supplémentaires (`photosSel` − prévues) proposées dès le premier paiement (`spOk`).
Pas de nouveau champ de programme pour l'équipe technique (règles 1.15.0 inchangées).
1.15.2 (22/12/2026) : **un lieu par jour** (`jours[].lieu`, case « Lieu ce jour-là » dans le programme et la saisie,
`lieuJ`, `lieuxDe`), affiché dans le détail, le planning, la vérification, le reçu et le bon de fin (« Lieux : Plusieurs
(voir les dates) ») ; le programme créé depuis la saisie prend le lieu du jour 1 au lieu de « Studio ». Le reçu exige toujours
la case Téléphone : si le client n'a qu'un WhatsApp, recopier le numéro dans Téléphone (choix de Prince).
1.15.3 (22/12/2026) : **reçu détaillé par jour**. Les photos et vidéos du reçu viennent des jours du programme quand il en
a plusieurs (ou un événement), avant l'ancien nombre du paiement (`recuInfo`, `sJ`). « Vérifier le reçu » › « Son programme »
montre chaque jour ; « Corriger le programme (tous les jours) » ouvre le formulaire complet du programme et revient au reçu
(`progEdit` avec `data-ret`, `UI.pfRet`, `pfRetRecu`). Alerte quand un jour n'a pas de nombre de photos (programme : `pfPhWarn`,
saisie : total des jours). Cause trouvée : le total ne comptait que les jours où « Photos » est rempli.
1.15.4 (22/12/2026) : **devis** (s'ajoute au reçu, ne le remplace pas) : bouton « Faire le devis » dans le programme et
dans « Vérifier le reçu » (staff seulement), écran `devis` (`vDevis`, `devisDefaut` = somme de « ce qui est compris » sinon
prix du dossier, `buildDevis`, `drawDoc(d, false, true)`), numéro `DEV-année-xxxxx`, mention « ce n'est pas un reçu de
paiement », aucun argent enregistré et rien de stocké. Reçu, devis et bon : « PrinceA STUDIO » en haut ; plus de case
« Photos/Prévu » en haut, les quantités sont dans « Détail de la prestation » (« Prévu : … » si « ce qui est compris »).
Le grand logo pâle (image `LOGO_N`) garde « PrinceA Studio » tant que Prince n'envoie pas un logo en majuscules.
1.15.5 (22/12/2026) : **réservation sans avance** : « Type de répartition » caché (`data-av`), calcul « Argent reçu
aujourd'hui 0 / Créance enregistrée », vérification « Aucun argent reçu : rien n'est réparti ». Prélèvements et répartition
se font au paiement après la séance (« Paiement du programme » ou « Paiement de reste »). Boutons WhatsApp inchangés
(choix de Prince : le bouton avec le numéro envoie le texte, le bouton vert envoie le PDF).
1.15.6 (22/12/2026) : « Détail de la prestation » sur plusieurs lignes : la prestation et son prix sur la 1re ligne, puis
une ligne par quantité en dessous (`qL`, `bul`) : « • 10 photos prévues + 10 photos supplémentaires = 20 photos », « • 3 vidéos ».
Avant, tout tenait sur une ligne coupée par « … ». Avec « ce qui est compris » : ligne « Prévu » puis les mêmes lignes.
1.16.0 (27/12/2026) : **Mise de côté** (épargne de Prince). Sur chaque argent reçu, un pourcentage est pris **en premier**
(`coteP` : `params.cote` = 10, puis `cote2` = 5 dès `cote2Des` = 2027-01-01, réglable dans Réglages), arrondi à 100 F, rangé
dans `c.rep.cote` (enveloppe `BK.cote`, hors `RES`). Les prélèvements photos et manuel puis la répartition se font sur le reste
(`prelevTrop` compare au reste). L'équipe voit seulement « Prélèvement automatique » **sans montant** (`coteLbl`), rien dans
« Répartition du jour · à déposer » ; Prince voit le montant et le %. Carte « Mise de côté » (admin, Accueil + Mon espace) :
semaine, mois, total, déjà rangé, à ranger, détail par période de % et jour par jour (`coteStats`, `coteCard`).
« Mettre plus de côté » sur une entrée validée = opération `cotePlus` (refId, pc, montant) : pris sur les 4 réserves, aucun
argent ne bouge ; l'entrée et le reçu ne changent pas, son « Détail » inclut l'ajout (`coteEx`). « J'ai rangé … F à la maison » =
dépense `aff:'cote'`. Ces deux mouvements (`coteMv`) sont cachés de la liste de l'équipe mais comptés dans ses totaux (Accueils
identiques). Le « Détail » d'une opération validée montre maintenant son calcul enregistré (`o.c`), pas celui des réglages actuels.
Règles Firebase inchangées.
1.16.1 (27/12/2026) : le prélèvement automatique se calcule **toujours sur le montant exact reçu** (`recu`, avant les frais
MoMo), quel que soit le mode de frais (choix de Prince : « ne mélange plus »). « Mettre plus de côté » et le bilan aussi.

1.17.0 (27/12/2026) : **carnets microfinance et frais MoMo**. Grille MTN des retraits dans Réglages (`grille` : max, vrai
frais `f`, gardé `a` arrondi au-dessus ; `fraisRetrait`, `fraisArrondi`) : sur un paiement MoMo l'appli garde l'arrondi
pour le retrait ; en mode « ajouter au reste dû » le client paie le vrai frais (`c.fraisDu`). Retrait SIM → caisse : vrai
frais proposé + « retrait le moins cher » (`retraitMoinsCher`, 2 ou 3 fois aux limites des tranches). Carte « Frais MoMo »
(admin, `fraisStats`) : gardé ce mois, frais payés, frais à prévoir pour vider les SIM, surplus récupérable. Frais d'envoi :
case « Frais MoMo » des dépenses remplie par l'équipe. **Carnets** (`CPARTS` : c30_t Studio, c30_e Dettes+Matériel, c10_t
Personnel, c10_e libre, cph_t prélèvement photos, cph_e prélèvement manuel ; `carnetsDu`, dépenses du jour déduites, part
négative → 0). **Fonds de caisse** (`fondsCaisse` 5 000 F, `ficheDu`) gardé au studio s'il manque, pris d'abord sur c30_t.
**Fiche de dépôt** (`depots`, créée à la clôture ou par `ensureDepots` dans les 36 h, avant 11 h 30 le lendemain,
PDF `buildFiche` pour WhatsApp). Admin : épargne libre + surplus des frais sur la fiche (`depLibre`, le surplus déposé
quitte l'enveloppe frais vers Studio : `o.surplus`). **Rôle `depot`** : écran `vDepots` seulement, « Dépôt fait » avec montants
réels ; l'assistante peut aussi valider (nom enregistré : `faitNom`, `faitRole`, journal). Puis un téléphone de l'équipe crée
le transfert `T-DEP-…` Caisse → Microfinance avec `carnets`. Carte orange / rouge après 11 h 30 / verte, écart signalé.
**Microfinance par carnet** (`microParts`, `microCard`) : déposé, retiré, reste, « Sans carnet » pour l'argent d'avant ;
retrait de la microfinance avec carnet + motif obligatoires, plafonné au reste du carnet. « J'ai rangé » : espèces / retrait
MoMo / envoi sur le MoMo de Prince (`coteBase`, frais sur l'enveloppe frais). Mots : « gardé » pour les frais, « Mise de
côté » seulement pour l'épargne de Prince. **Tontine du jeudi** (`tontine` 20 000, `tontineFrais` 750, `tontineJour` 4) :
carte « Priorité de la semaine » (staff), orange la veille, rouge le jour, « Payer la tontine » = dépense préremplie
(`o.tontine` = lundi de la semaine), réserve choisie par l'équipe, verte avec le nom. Règles Firebase 1.17.0 nécessaires
(collection `depots`, rôle `depot`) : sans elles, le reste de l'appli marche mais pas les fiches de dépôt.

1.18.0 (29/12/2026) : **paiement en deux
moyens** (espèces + MoMo). Une seule opération : `mixte`, `espP` = part espèces (Caisse), `compte` = la SIM, `recu` = le total
(`espOf`, `momoOf`, `compteTxt`) ; frais MoMo calculés sur la part MoMo seulement ; un seul reçu avec le détail. « Après la
séance » : cases « En espèces » et « Par Mobile Money » + SIM (`decls[].esp/momo/sim`), « déjà payé selon le client » à part.
Déclarations en attente : « Corriger » (même rang, `modA`/`modPar`), « Retirer » (`ok:'ecarte'`, `retire`, jamais effacée du
tableau car `declIdx` = rang), par leur auteur ou la saisie ; alerte si de l'argent est déjà déclaré (remplacer ou ajouter).
Le programme est relu avant d'écrire (`progFrais`) ; la saisie est bloquée si la déclaration a changé entre-temps (`declMod`).
Photos en plus sur le reçu : ligne avec leur prix (`suppL`) ; alerte dans « Vérifier le reçu » quand le nombre prévu a été
augmenté sans prix (`suppOubli`, `rvSupp`, cas Geneviève 6 prévues + 6 en plus) ; fiche client : « + Photos en plus à payer »
même si le client est à jour ; « Annuler et ressaisir » garde les photos en plus.
Remise à zéro : le signal `resetAt` est aussi écrit dans `params/equipe`, car l'équipe technique et le rôle `depot` ne lisent
pas `general` (avant, leurs téléphones gardaient les anciens programmes et fiches de dépôt) ; `S.depots` vidé aussi.
Règles Firebase inchangées (1.17.0).

1.18.1 (29/12/2026) : Mon espace › **Dépôts et envois** (`eDepots`, admin, avec mise de côté et prélèvement manuel) : suivi des fiches (fait, en
retard, par qui, montants différents), qui a l'accès, et aperçu exact de l'écran de la personne des dépôts (`depApercu` appelle
`vDepots` avec le rôle `depot`, boutons retirés ; exemple s'il n'y a aucune fiche à faire). **Mise de côté ouverte à
l'assistante** (choix de Prince) : drapeau `voitCote` sur `users`, coché par Prince dans Équipe et accès (non par défaut, donc la
secrétaire ne voit rien) ; elle voit la carte, le % et les montants, et enregistre « J'ai remis … à Prince » (dépense `aff:'cote'`) ;
« Mettre plus de côté » reste à Prince (`voitCote()`). « Reste à répartir » reste visible (choix de Prince). Règles inchangées.
**Prélèvement manuel envoyé sur un numéro MoMo** (demande de Prince), avec confirmation par Prince ou l'assistante (nom, heure) :
Réglages `manVers` ('' = fiche de dépôt comme avant ; SIM ou compte à part `CPT_MAN`) et `manDes` (depuis quand) ; `manStats`,
`manCard`, confirmation = transfert `manEnvoi` ; retiré de `carnetsDu` ; l'argent reste dans l'enveloppe prélèvements
(abonnements, internet, dettes : « Payer avec cet argent »). Les deux cartes montrent « En attente depuis » et les confirmations.

1.18.2 (31/12/2026) : journal relu quand Prince l'ouvre (`syncJournal` ; avant, il était lu une
seule fois à l'ouverture de l'appli, donc les connexions suivantes ne se voyaient pas), appareil et version notés à la connexion,
« Appli rouverte » noté aussi, « Vu la dernière fois » dans Équipe. Déclaration changée pendant la saisie : bandeau et « Prendre ce
montant et continuer » (`declPb`, `declRepr`), rien n'est perdu. Messages affichés selon leur longueur. « Après la séance » :
« Photos prévues au départ » si inconnues (gardées dans `etapes[].prevues`, `prevDe`, car l'équipe technique ne modifie pas
`nbPhotos`), « x prévues + y en plus » affiché, champ manquant montré ; photos en plus proposées à la saisie (`ppForm`).
Mise de côté maintenue à 10 %. Règles Firebase inchangées. Prince trouve qu'il y a **trop de détails** : simplifier la saisie.

## À faire / en attente
- Audit complet : fait (1.15.0). Reste à faire plus tard : cacher aux techniciens les prix et montants des programmes
  (demande de mettre l'argent dans une collection à part, lisible par staff seulement) ; les dépenses perso de Prince sont
  lisibles par la saisie dans les données (même besoin d'une collection à part).
- Vérifier que le chef technique (Jean) peut bien créer un programme (règles 1.13).
- Règles Firebase 1.17.0 complètes données à Prince le 29/12/2026 (création dans `inbox` fermée : raccourci MoMo mis de côté).
  Reste à créer l'accès de la personne des dépôts
  (Mon espace › Équipe, rôle « Dépôts microfinance seulement »).
- Prince repart de zéro pour la nouvelle année 2027 (remise à zéro, puis saisies « de façon ponctuelle », au jour le jour).
- 1.18.3 en préparation (à montrer à Prince avant) : saisie simple avec « Plus de détails », Mon espace › Suivi des modifications.
  Même appli, mêmes calculs : Prince ne veut **pas** de nouvelle application.
- Réglages à faire par Prince après la 1.18.1 : `manVers` = « Un autre numéro MTN » (numéro à part, ni sa SIM ni celle de
  l'assistante ; demander s'il y a déjà un solde), case « Voit la mise de côté » de l'assistante.
- Tester la 1.18.1 sur une vraie journée (confirmations d'envoi, paiement espèces + MoMo, déclaration corrigée ou retirée, prix des photos en plus sur le reçu, carnets et fiche de dépôt, dépôt fait, retrait par carnet, grille des frais, tontine, mise de côté, « Mettre plus de côté », rangé à la maison, réservation sans avance, devis, reçu détaillé par jour, lieu de chaque jour, paiement d'un programme créé par Jean, photos en plus, événement sur plusieurs jours,
  paiement après séance, clôture du soir, « Après la séance » rempli par Jean) ;
  Jean a besoin de `peutValider` pour voir la carte « Après la séance ».
- Guides d'utilisation (chef technique, assistante de direction) faits le 21/12/2026 dans Claude Docs, hors dépôt.
- Raccourci MoMo iPhone : mis de côté pour l'instant par Prince ; Canal Box (SMS à ajouter quand Prince envoie
  une capture).
- 1.17.1 possible (proposée, pas faite) : préparer la tontine petit à petit (« Mettre pour la tontine » : montant + source
  Studio/Dettes/Matériel/Personnel/prélèvement manuel/photos, enveloppe « Tontine de la semaine », barre 5 000 / 20 000,
  fiche de dépôt baissée d'autant). Idée de Prince : un seul numéro MoMo pour toutes les entrées (essai d'un mois).
- Idées reportées : galerie client privée (photos débloquées après paiement), passage à Firebase Hosting.

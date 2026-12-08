> [Read in English](SETTLEMENT-SPEC.md)

# Spec de règlement — couverture sécheresse DJF, CHIRPS v3.0 final

Statut : spec de démonstration, 8 décembre 2026.
Réseau : Arbitrum Sepolia uniquement (chain id 421614).
Argent : zéro. Le jeton déployé par le script est `aUSD`, un jeton de démonstration à 6 décimales, pas de l'USDC, pas remboursable en quoi que ce soit.

Ce n'est pas une assurance régulée. C'est le règlement d'une mutuelle paramétrique de recherche.
La piste de prévision saisonnière est fermée (note du 8 décembre 2026 dans `STATUS.md`). Le tarif vient de la climatologie CHIRPS, pas d'une prévision.

Le contrat quotidien de température (`PolicyRegistry`, degrés Fahrenheit, grâce de 2 jours) ne sert pas cette saison. Il n'est pas modifié. L'oracle Reclaim du `oracle-poc/` lit une station NWS. Il ne lit pas CHIRPS, et il ne lie pas la valeur déclarée au contenu de la preuve (voir `oracle-poc/docs/POC-NOTES.md`, §2.1). On ne le réutilise pas ici.

## 1. Source

Produit : **CHIRPS v3.0 final, mensuel, quasi-global, GeoTIFF**. Pas la version préliminaire. Pas CHIRPS v2. La climatologie et le règlement sont le même produit. On ne raboutte pas v2 et v3.

Fichier d'un mois, octets tels que servis (pas de `.gz` : cette URL en `.tif.gz` répond 404) :

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.YYYY.MM.tif
```

Les trois fichiers de la démonstration :

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2026.12.tif
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2027.01.tif
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2027.02.tif
```

Le dossier préliminaire, qui n'est pas une source de règlement :

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/prelim/
```

README consulté le 8 décembre 2026 :

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/README-CHIRPSv3.0.txt
```

Page produit : <https://www.chc.ucsb.edu/data/chirps3>.
Portail des fichiers : <https://data.chc.ucsb.edu/>.
Article : Funk et al. 2026, *Scientific Data* 13, 718, <https://doi.org/10.1038/s41597-026-07096-4>.
Jeu de données : <https://doi.org/10.15780/G2JQ0P>.

### Pourquoi v3, et pas v2

Le README v2 dit que la production v2 s'arrête après décembre 2026. Janvier et février 2027 n'auraient alors pas de final v2, et la démo finirait en remboursement sans rien montrer. Le final v3.0 est un seul archive retraité, de janvier 1981 au quasi-temps réel (article 2026, table 5 : le préliminaire ne commence qu'en janvier 2025, le final est retraité depuis janvier 1981). La première saison DJF complète reste donc DJF 1981-82. Climatologie 1982-2026 et règlement DJF 2026-27 lisent la même version.

### Délai de publication du final v3

Le README v3.0, relu le 8 décembre 2026, dit : le préliminaire sort deux jours après la fin d'une pentade (le 2, le 7, le 12, le 17, le 22 et le 27). Le **final** est en général complet **dans la troisième semaine du mois suivant**. La page d'accès <https://data.chc.ucsb.edu/>, le même jour, est plus précise : les fichiers finals d'un mois apparaissent **autour du 12 au 18 du mois suivant**.

Contrôle le 8 décembre 2026 :

- `chirps-v3.0.1981.01.tif` répond 200, `Last-Modified` le 28 novembre 2024. L'archive retraitée couvre bien 1981.
- `chirps-v3.0.2026.10.tif` répond 200, `Last-Modified` le 13 novembre 2026, soit 13 jours après la fin d'octobre, dans la fenêtre 12-18.
- `chirps-v3.0.2026.11.tif` répond 404. Au 8 décembre, le final de novembre n'est pas encore dû. C'est cohérent avec une sortie vers le 12-18 décembre.

Le chiffre « environ 6 semaines » n'est pas la règle. Le calendrier plus bas garde une marge jusqu'au 30 mai 2027 pour un glissement, puis le remboursement.

### Ce qui est une seule méthode, et ce qui ne l'est pas

Une seule version, CHIRPS v3.0 final : même CHPclim2, même correction de sous-captation des pluviomètres, même mélange stations et satellite, de 1981 à maintenant. Ce n'est pas un collage v2 puis v3. v3 est plus humide que v2. On ne mélange pas les deux.

Deux limites, écrites par le CHC dans l'article 2026, qu'on ne cache pas :

- De 1981 à 2000, l'infrarouge vient de GridSat B1 (pas de 3 heures), ramené par un ratio publié sur la calibration CPC demi-horaire utilisée à partir de 2001. Le ratio moyen est 1,11. C'est un ajustement dans la version 3, pas une autre version.
- Jusqu'en 2022, l'infrarouge manquant est comblé avec ERA5 à 0,25°. À partir de 2023, le manque reste `-9999`. Notre moyenne exclut `-9999`. Une cellule comblée dans les années 1980 et absente en 2027 sort de la moyenne de règlement, alors qu'elle a pu entrer dans une année de climatologie. C'est une inhomogénéité de l'archive. Ce n'est pas une raison de rester sur v2, qui s'arrête.

Le préliminaire v3 n'est pas utilisé. Il ne commence qu'en janvier 2025, et son contrôle qualité n'est pas celui du final.

## 2. Boîte, grille, résolution

Boîte MED, ordre nord, ouest, sud, est : **[N45, W-10, S30, E40]**.
C'est le rectangle déjà utilisé pour les téléchargements Méditerranée du dépôt (45°N, 10°O, 30°N, 40°E).

| | |
|---|---|
| Produit | CHIRPS v3.0 final mensuel |
| Résolution | 0,05° × 0,05° |
| CRS | EPSG:4326 |
| Taille | 7 200 colonnes × 2 400 lignes |
| Emprise | 180°O–180°E, 60°S–60°N |
| Orientation | nord en haut. Ligne 0 = 60°N. Colonne 0 = 180°O |
| Unité du pixel | mm sur le mois calendaire |
| Sans donnée | `-9999` exactement. Le GeoTIFF de janvier 1981 inspecté le 8 décembre 2026 ne porte pas d'étiquette nodata : il faut masquer `-9999` soi-même |

Contrôle du 8 décembre 2026 sur `chirps-v3.0.1981.01.tif` : largeur 7200, hauteur 2400, flottant 32 bits, échelle 0,05°, point d'accroche du coin haut-gauche du pixel (0, 0) à (−180, 60).

Identifiant on-chain, octets exacts passés à `keccak256` :

```text
MED[N45,W-10,S30,E40]|CHIRPS-3.0-final|EPSG:4326|0.05deg|N60-S60|7200x2400|center|nodata=-9999|unweighted-mean|DJF-sum|mm
```

Centre du pixel `(col, row)`, `col` et `row` à partir de 0 :

```text
lon = -180 + (col + 0.5) * 0.05
lat =   60 - (row + 0.5) * 0.05
```

Une cellule est dans la boîte si son centre vérifie `30 <= lat <= 45` et `-10 <= lon <= 40`, bords inclus. Pas de reprojection. Pas de pondération par la surface. Pas de rééchantillonnage.

Fenêtre équivalente, bornes inclusives, pour contrôle : lignes 300 à 599, colonnes 3 400 à 4 399. Cela fait 300 × 1 000 = 300 000 cellules candidates. La règle du centre gagne si un jour les deux divergent. Beaucoup de ces cellules sont en mer (`-9999`) et sortent à l'agrégation. On ne fige pas ici leur nombre : il dépend des fichiers.

Si le geotransform du fichier n'est pas celui-ci, on ne poste pas.

## 3. Agrégation

Saison DJF : décembre, janvier, février. Total de saison, pas une moyenne mensuelle.

Pour chaque cellule candidate :

1. Lire les trois mois en `float32`, les passer en `float64` (binaire IEEE-754).
2. La cellule est valide sur un mois si la valeur est finie, `>= 0`, et différente de `-9999`. Zéro est une vraie pluie nulle, pas une absence.
3. Si un des trois mois est invalide, la cellule est exclue de la saison. On ne la remplace pas par zéro.
4. Sinon, total de la cellule = décembre + janvier + février, en mm.

L'indice de la saison est la moyenne arithmétique non pondérée de ces totaux. L'ordre de sommation est fixe, parce que l'addition flottante n'est pas associative : lignes du nord au sud, et dans une ligne colonnes de l'ouest à l'est.

Masque indépendant chaque saison. On ne réutilise pas le masque d'une année climatologique sur l'année à régler.

Arrondi, après la division, pour une valeur positive :

```text
index_milli_mm = floor(index_mm * 1000 + 0.5)
```

Le seuil est arrondi de la même façon. La comparaison se fait sur les entiers, pas sur les flottants.

Exemple (pas une valeur CHIRPS) : une cellule à 10, 20 et 30 mm compte pour 60. Une cellule sans donnée en janvier est exclue. Une cellule à 0, 0 et 0 compte pour 0. Moyenne de 60 et 0 = 30 mm = 30 000 milli-mm.

S'il n'y a aucune cellule valide, l'indice n'existe pas. Le keeper ne poste pas. L'échéance de source rembourse les primes.

## 4. Seuil, figé avant les couvertures

Déclencheur par défaut : **20e centile** (`percentileBps = 2000`, soit p = 0,20).
Variante : **33e centile** (`percentileBps = 3300`, soit p = 0,33, pas 1/3).
Toute autre valeur est refusée par le contrat. La variante est un autre déploiement, pas un paramètre qu'on change après coup. Le seuil publié doit être celui calculé pour le centile publié.

Climatologie : tous les DJF complets de CHIRPS, de **DJF 1981-82** (première saison complète : CHIRPS commence en janvier 1981) jusqu'à **la dernière saison complète avant la fin de souscription**.

Une saison DJF est étiquetée par l'année de son février. Février de l'année Y est complet le 1er mars Y à 00:00 UTC. Le contrat exige que ce 1er mars soit passé à la clôture, et que le 1er mars de Y+1 ne le soit pas. On ne choisit pas une sous-fenêtre.

Pour une clôture le 30 novembre 2026, la dernière saison complète est DJF 2025-26. Années de février : **1982 à 2026 inclus, soit 45 saisons**. Le même compte de 45 hivers est celui de la note du 8 décembre 2026. Ce n'est pas une valeur de pluie.

Centile, méthode Hyndman-Fan type 7 (défaut NumPy `quantile`, type 7 de R), en rationnels :

```text
p = percentileBps / 10000
h = (10000 + (n - 1) * percentileBps) / 10000
```

`x_(1) <= ... <= x_(n)` est la série triée des indices de saison, en mm, avant arrondi. Soit `h_floor = floor(h)` et `frac = h - h_floor` (indices à partir de 1). Si `frac = 0`, q = `x_(h_floor)`. Sinon :

```text
q = x_(h_floor) * (1 - frac) + x_(h_floor + 1) * frac
```

Puis `threshold_milli_mm = floor(q * 1000 + 0.5)`.

Pour n = 45 et p = 0,20 : h = 9,8, donc q = 0,2 * x_(9) + 0,8 * x_(10).
Pour n = 45 et p = 0,33 : h = 15,52, donc q = 0,48 * x_(15) + 0,52 * x_(16).

Contrôle sur 5 valeurs 10, 20, 30, 40, 50 mm et p = 0,20 : h = 1,8, q = 18 mm, seuil = 18 000 milli-mm.

**Déclenchement : indice publié <= seuil.** L'égalité déclenche. Au-dessus, la prime reste dans le contrat.

Le contrat ne recalcule pas le centile. Il fige, à la construction, la valeur, le centile, le hash de climatologie et les années. L'engagement est :

```text
thresholdCommitment = keccak256(abi.encode(
    thresholdMilliMm,          // uint256
    percentileBps,             // uint16
    climatologyHash,           // bytes32
    uint16(1982),              // première année de février
    climatologyLastFebruaryYear
))
```

`abi.encode`, pas `encodePacked`. L'événement `SeasonParametersFrozen` publie aussi le hash du script et l'identifiant de boîte.

Cette spec **ne contient pas le seuil en mm**. Le calculer est le travail de `predictor/scripts/med_index_pricing.py`, en cours dans une autre PR. Ce dépôt ne dépend pas de ce fichier. Tant que le script n'a pas produit le seuil, le hash de la table de climatologie et le hash du script, on ne déploie pas. Inventer un seuil pour « avoir un chiffre » est interdit.

`climatologyHash` est le keccak256 des octets du fichier de climatologie écrit par ce script pour cette saison (une ligne par DJF). `pinnedScriptHash` est le keccak256 des octets exacts de `predictor/scripts/med_index_pricing.py` au commit retenu. Si le script change, c'est une autre saison.

Le script doit implémenter les sections 2, 3 et 4. S'il diverge, on ne déploie pas.

La prime on-chain est un taux figé `premiumBps`, pas un appel au script. Le défaut du script de déploiement est **2 000** (20 % de la somme garantie). C'est un **placeholder de démonstration**, pas un tarif actuariel. Quand le script de tarif existe, on passe son résultat dans `PREMIUM_BPS` (1 à 5 000) avant de broadcaster. La somme garantie minimale est 10 aUSD (10e6). Prime = `somme * premiumBps / 10_000`.

## 5. Calendrier

Règle générale, pour une saison qui n'est pas la démonstration papier : la souscription ferme **au moins 30 jours** avant `seasonStartsAt` (`SUBSCRIPTION_LEAD`). Pour un DJF qui commence le 1er décembre 00:00 UTC, cela tombe le 1er novembre 00:00 UTC. Le contrat refuse une saison « live » plus courte. Il refuse aussi d'ouvrir une saison live dont la clôture est déjà passée.

Le règlement ne peut pas s'ouvrir avant `seasonStartsAt + 90 jours`. Pour un départ le 1er décembre, 90 jours tombent le 1er mars, donc après février. La démonstration ouvre plus tard que ce plancher.

| Instant | UTC | Unix |
|---|---|---:|
| Fin de souscription papier (démo) | 2026-11-30 23:59:59 | 1796083199 |
| Début de saison DJF 2026-27 | 2026-12-01 00:00:00 | 1796083200 |
| Fin d'enregistrement papier on-chain | 2026-12-31 23:59:59 | 1798761599 |
| Fin de février 2027 | 2027-02-28 23:59:59 | 1803859199 |
| Plus tôt où le keeper peut poster | 2027-04-15 00:00:00 | 1807747200 |
| Échéance de source : sinon, remboursement | 2027-05-30 00:00:00 | 1811635200 |
| Fenêtre de contestation | 14 jours après le post | |
| Délai pour trancher la contestation | 14 jours après l'objection | |

Le 15 avril 2027 est le plus tard de deux dates : le 15 avril, et la publication du final de février. Le contrat ne connaît pas la date de publication. Il interdit de poster avant le 15 avril. Le keeper ne poste que lorsque les trois finals existent. Si le final de février sort mi-mars, comme le dit le CHC, on attend quand même le 15 avril. S'il sort après le 15 avril, on poste à ce moment-là, au plus tard avant le 30 mai.

Du 15 avril au 30 mai, il y a 45 jours. Le contrat impose au moins ces 45 jours (`MIN_SOURCE_GRACE`). 91 jours après le 28 février, cela couvre la règle des trois semaines et les retards observés du type avril 2023 (final daté début juillet, environ dix semaines).

La fenêtre de 14 jours n'est pas la fenêtre de 7 jours des rounds `RoundRegistry`. Ce sont deux objets différents.

## 6. Si CHIRPS est en retard

Décision retenue :

1. **Attente.** Rien ne se poste avant le 15 avril 2027. Du 15 avril au 29 mai 2027 inclus (avant le 30 mai 00:00 UTC), le keeper poste seulement si décembre 2026, janvier 2027 et février 2027 existent en **final v3.0**. Le final de février est attendu vers le 12-18 mars 2027. Le 15 avril est après cette date.
2. **Pas de préliminaire.** Le préliminaire v3 n'a pas le même contrôle qualité, et il ne commence qu'en janvier 2025. La climatologie et le seuil sont calculés sur les finals. Le contrat n'a pas de fonction pour le préliminaire.
3. **Pas de v2, pas de report vers une autre saison, pas de nouveau seuil.** v2 s'arrête après décembre 2026 et n'a pas la même grille ni les mêmes stations. Changer de source après la souscription rouvre l'antisélection.
4. **Remboursement.** Au 30 mai 2027 00:00 UTC, si aucun final n'a été posté, n'importe qui appelle le remboursement. Chaque couverture active rend sa prime. Pas d'indemnité. À cette seconde précise, poster est déjà refusé.

Le keeper qui poste des hash de fichiers qui n'existent pas encore ment. Les hash sont publics. La contestation sert à le montrer. Elle ne remplace pas le fichier.

## 7. Contestation

Qui : le titulaire d'une couverture encore active. Une objection à la fois. `objectionHash` est le keccak256 d'un texte publié hors chaîne (fichier du dépôt, gist). Il ne peut pas être nul.

Durée : 14 jours après le post. À la seconde exacte de la fin, on ne peut plus contester, et le règlement non contesté peut être exécuté.

Comment cela se tranche :

1. Le contestataire peut soumettre un autre tuple `(indice, hash décembre, hash janvier, hash février)`, recalculé avec le script figé sur les fichiers finals.
2. Si le tuple est identique au post, le post est final tout de suite.
3. S'il diffère, il est stocké. Le keeper peut l'**adopter une fois**, sans pouvoir proposer un troisième chiffre : `acceptCorrection()` ne prend pas d'argument, il copie le tuple du contestataire. Cela ouvre une nouvelle fenêtre de 14 jours. Le même contestataire ne peut pas réouvrir.
4. Si le keeper n'adopte pas avant la fin des 14 jours de résolution, **le post d'origine devient final**. Le désaccord reste lisible (`dissentUnaccepted`, indice et hash). Une contestation ne rembourse pas la prime et ne bloque pas le paiement. Sinon, quelqu'un qui voit que la saison ne déclenche pas pourrait forcer le remboursement de sa prime.
5. Une objection sans chiffre tombe à l'échéance de résolution : le post d'origine devient final. Elle retarde de 14 jours. Elle ne change pas le montant.

À la seconde exacte de la fin du délai de résolution, on peut encore soumettre un chiffre ou adopter. La seconde d'après, le post tenu (l'original, ou la correction déjà adoptée) devient final.

Limite assumée de la démonstration : le contrat ne relit pas le GeoTIFF. Il ne peut pas départager deux chiffres. Le résultat économique suit le keeper, sauf si le keeper adopte le recalcul. Les deux chiffres et les hash sont on-chain, donc un mensonge est montrable par n'importe qui qui retélécharge les trois URL. Ce n'est pas encore la phrase de `docs/VISION.fr.md` qui dit que personne n'a à croire un oracle privé. Cette démonstration documente l'écart au lieu de le cacher. Un vérificateur qui lie les octets du fichier est un travail ultérieur, pas celui-ci.

## 8. Keeper, oracle, ce qui est publié

| Rôle | Qui | Fait quoi |
|---|---|---|
| Oracle `ChirpsSeasonOracle` | contrat | Garde le post, les hash, la phase. Ne télécharge rien |
| Keeper | EOA avec `KEEPER_ROLE` | Poste une fois. Peut adopter une correction. Script `contracts/script/KeeperPostChirpsFinal.s.sol`. Ce n'est pas le keeper NWS de `oracle-poc/keeper/` |
| Couverture `SeasonalDroughtCover` | contrat | Fige le seuil, encaisse la prime, paie, garde la prime, ou rembourse |
| Admin | EOA | Dépose le capital de démonstration, retire le surplus non réservé, enregistre les couvertures papier. Ne peut pas changer le seuil |
| Titulaire | adresse de la couverture | Conteste, soumet un recalcul |
| N'importe qui | | Finalise après la fenêtre, fait tomber une contestation échue, déclenche le remboursement de source, recalcule hors chaîne |

Publié on-chain au déploiement, avant toute couverture live, et à l'enregistrement papier pour la démo :

- seuil en milli-mm, centile, années 1982 → dernière année de février, hash de climatologie, `thresholdCommitment`
- hash du script, identifiant de boîte
- taux de prime, dates, drapeau papier

Publié au post du keeper :

- indice en milli-mm
- keccak256 de chaque `.tif` (octets du fichier tel que servi, sans décompression supplémentaire)
- `sourceFileHash = keccak256(abi.encode(decemberHash, januaryHash, februaryHash))`
- hash du script déjà figé (le post ne peut pas en fournir un autre)

Phase de l'oracle : attente du final, posté, contesté, contesté avec un chiffre différent, final, ou source expirée.

Règlement d'une couverture, une par une, par n'importe qui une fois la phase finale :

- indice <= seuil : état `Triggered`, versement de la somme garantie
- indice > seuil : état `NotTriggered`, la prime reste dans le contrat
- source expirée : état `Refunded`, la prime revient

La réserve exigée à l'ouverture est la somme garantie. La prime, au plus 50 %, ne suffit pas seule. L'admin dépose du `aUSD` de démonstration avant les ouvertures. Le retrait d'admin ne peut pas mordre sur les sommes encore réservées.

### Recalcul

Hash d'un fichier ou du script, keccak256 des octets (pas du chemin). `pycryptodome` :

```bash
python3 -c 'from Crypto.Hash import keccak; import pathlib,sys; h=keccak.new(digest_bits=256); h.update(pathlib.Path(sys.argv[1]).read_bytes()); print("0x"+h.hexdigest())' chirps-v3.0.2027.02.tif
```

Hash des trois mois, celui que le contrat stocke :

```bash
cast keccak "$(cast abi-encode 'f(bytes32,bytes32,bytes32)' "$DECEMBER_HASH" "$JANUARY_HASH" "$FEBRUARY_HASH")"
```

Ensuite : ouvrir le GeoTIFF (il est compressé en LZW à l'intérieur du fichier, pas en gzip externe), lire la bande 1, appliquer les sections 2 et 3, comparer l'entier au seuil, et comparer les hash aux URL retéléchargées. Si le CHC remplace un fichier, le hash ne colle plus : c'est un motif de contestation, pas un motif pour changer le seuil.

## 9. Démonstration DJF 2026-27

La souscription du **30 novembre 2026 est rétroactive et papier**.

Aujourd'hui, au moment où cette spec est écrite, on est le 8 décembre 2026. La saison a déjà commencé. Le seuil n'était pas sur une chaîne le 30 novembre. Le contrat, quand il sera déployé, publiera le seuil **à son déploiement**, pas le 30 novembre. L'enregistrement on-chain stocke deux dates : `subscribedAt` = 30 novembre 2026 23:59:59 UTC (la date papier), et `recordedAt` = l'horodatage du bloc. Les deux sont publics. Présenter l'enregistrement comme une souscription prise le 30 novembre on-chain serait faux.

Conséquences, dites clairement :

- Cette saison **ne respecte pas** la règle des 30 jours. La clôture papier est la veille du 1er décembre, pas le 1er novembre. Le contrat ne permet ça que si `paperRetroactive` est vrai, et seulement si la clôture est déjà dans le passé.
- `subscribe()` est désactivé. Seul l'admin peut `registerPaperCover`. La prime est tirée du titulaire, qui doit avoir approuvé `aUSD`. L'admin atteste l'existence du papier. Il ne paie pas à sa place.
- L'enregistrement on-chain doit avoir lieu au plus tard le **31 décembre 2026 23:59:59 UTC**, avant le 15 avril, et avant tout post. Après le 31 décembre, le constructeur ou la fonction refuseront. Déployer en janvier demanderait une nouvelle décision, pas un contournement.
- Huit jours de décembre 2026 sont déjà observables au 8 décembre. L'enregistrement tardif ne protège pas de l'antisélection. La protection, pour cette démo, est le papier du 30 novembre, pas la transaction. Une saison ultérieure utilisera la règle des 30 jours, sans drapeau papier.
- Le règlement reste avril 2027, sur le final CHIRPS, avec la contestation et le remboursement de la section 6. Rien de cela n'est de l'argent réel.

## 10. Déploiement testnet — commande, non exécutée

Script : `contracts/script/DeploySeasonalDroughtDemo.s.sol`.
Il refuse toute chaîne autre que 421614, donc Arbitrum One (42161) et Anvil. Il ne contient pas de clé. Le signataire vient du CLI Foundry (`--ledger` ou, si la personne le décide hors du dépôt, `--private-key`). Aucune clé n'est lue dans un fichier du dépôt par ce script.

Variables, aucune n'est un secret :

```bash
cd contracts
source .env   # RPC_ARBITRUM_SEPOLIA et ADMIN_ADDRESS seulement. Pas de clé dans .env.

export THRESHOLD_MILLI_MM=...        # sortie de med_index_pricing.py, pas une valeur inventée
export CLIMATOLOGY_HASH=0x...        # keccak256 du fichier de climatologie de ce script
export PINNED_SCRIPT_HASH=0x...      # keccak256 des octets de predictor/scripts/med_index_pricing.py
export KEEPER_ADDRESS=0x...          # optionnel, défaut = ADMIN_ADDRESS
export PERCENTILE_BPS=2000           # ou 3300, le même run que le seuil
export PREMIUM_BPS=2000              # placeholder, ou le tarif du script
```

Commande, à lancer par un humain qui a déjà les trois valeurs ci-dessus. **Elle n'a pas été lancée ici.**

```bash
forge script script/DeploySeasonalDroughtDemo.s.sol:DeploySeasonalDroughtDemo \
  --rpc-url "$RPC_ARBITRUM_SEPOLIA" \
  --ledger \
  --sender "$ADMIN_ADDRESS" \
  --hd-paths "m/44'/60'/0'/0/0" \
  --broadcast \
  -vv
```

Le script déploie `SepoliaDemoToken` (`aUSD`), `ChirpsSeasonOracle`, `SeasonalDroughtCover`, accorde `COVER_ROLE` à la couverture, et frappe 1 000 000 aUSD pour l'admin. Ce n'est pas de l'USDC.

Post du keeper, plus tard, seulement quand les trois finals existent et que le 15 avril 2027 est passé, avant le 30 mai 2027. Même règle : pas de clé dans le fichier, chain id 421614.

```bash
export ORACLE_ADDRESS=0x...
export INDEX_MILLI_MM=...
export DECEMBER_HASH=0x...
export JANUARY_HASH=0x...
export FEBRUARY_HASH=0x...

forge script script/KeeperPostChirpsFinal.s.sol:KeeperPostChirpsFinal \
  --rpc-url "$RPC_ARBITRUM_SEPOLIA" \
  --ledger \
  --sender "$KEEPER_ADDRESS" \
  --broadcast \
  -vv
```

## 11. Hors périmètre

- Pas de SEAS5, pas de C3S, pas de prévision à un mois.
- Pas de modification de la PR 260 ni de sa branche.
- Pas de dépendance au fichier `predictor/scripts/med_index_pricing.py` tant qu'il n'est pas dans `main`.
- Pas de preuve Reclaim sur un GeoTIFF de 14 Mo.
- Pas de déploiement dans cette livraison.
- Pas d'argent réel.

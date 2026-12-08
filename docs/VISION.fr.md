# Aratea — Vision & One-Pager

> v0.1 — Juin 2026
> Mise à jour 8 décembre 2026 : piste saisonnière close, prédicteur Kalshi en pause. La valeur est l'indice CHIRPS et le règlement on-chain.

---

## Le Problème

L'assurance paramétrique et les marchés de prédiction traditionnels reposent
sur des oracles centralisés, des valorisations opaques et des données en silos.
Les assurés ne peuvent pas vérifier qu'une formule de remboursement est juste,
les fournisseurs de données ne sont pas rémunérés équitablement pour leurs
mesures, et « la maison » fixe toujours les règles en coulisses.

---

## Ce que Construit Aratea

Aratea est un **projet de recherche vers une mutuelle climatique paramétrique**.
Ce n'est pas une assurance régulée. Trois couches interconnectées :

### 1 — Indice CHIRPS

La valeur d'Aratea est un indice de pluie lisible par tous, et un règlement
écrit dans le contrat. Le tarif d'une saison en Méditerranée vient de la
climatologie CHIRPS : à quelle fréquence cette pluie est arrivée dans le passé,
avec la source et le calcul publiés. Le règlement tourne on-chain. Personne
n'a à croire un oracle privé.

Kalshi a été un terrain d'entraînement. On y a comparé nos probabilités au
prix du marché, en argent fictif. Le champion est le prix du marché. Il n'y
a rien à gagner à continuer. Depuis le 8 décembre 2026, le prédicteur Kalshi
est en pause. La piste de prévision saisonnière est fermée : pas d'avance
quand on prévoit un mois ou plus à l'avance, donc la souscription ferme un
mois avant le début de saison.

### 2 — DAO Mutualiste

Une couche de gouvernance pondérée par les tokens où les contributeurs gagnent
des `AUG-POC` pour un travail vérifiable (prédictions correctes, données de
qualité, revue de code…). Le token n'a pas de calendrier de mint spéculatif :
chaque token est adossé à un travail validé à la Valeur Nette d'Inventaire.
Le mint est contrôlé par un contrat `RoundRegistry` ; les rounds sont proposés
mensuellement, ouverts à une fenêtre de challenge de 7 jours, et nécessitent
une super-majorité token-weighted pour être annulés. Le règlement d'une saison
se fait on-chain, à partir de l'indice de pluie CHIRPS, que chacun peut
recalculer. Tant que c'est une démonstration, il n'y a pas d'argent réel.

### 3 — Couche de Données DePIN (Phase 4)

Des nœuds d'infrastructure physique décentralisée (stations météo, capteurs
IoT) récompensés en `AUG-POC` pour la fourniture de données d'observation
vérifiables. Cela crée un marché de données transparent, auditable et résistant
à la défaillance d'un seul fournisseur — à l'opposé d'un oracle centralisé.

---

## Modèle de Token

- **Un seul token, une seule mécanique** : travail → contribution validée →
  mint à la VNI.
- **Pas de pré-mine, pas d'allocation VC** : chaque `AUG-POC` en circulation
  représente une contribution vérifiée, enregistrée on-chain.
- **Offre bornée par gouvernance** : le fonds mutuel détermine les montants de
  mint mensuels via la grille de valorisation ; les détenteurs de tokens peuvent
  rejeter tout round jugé sur-évalué.
- **Transparence radicale** : le ratio de couverture (engagements / capital) est
  visible on-chain en permanence.

---

## Phases

| Phase | Objectif | Statut |
|-------|----------|--------|
| 1 — Kalshi POC | Terrain d'entraînement. Le champion est le prix du marché | En pause (8 décembre 2026) |
| 2 — Token DAO | Déployer token + gouvernance on-chain (Arbitrum Sepolia) | Contrats prêts, testnet en attente |
| 3 — Mutuelle paramétrique | Indice CHIRPS transparent et règlement on-chain. Pas une assurance régulée | Prochaine étape |
| 4 — Couche DePIN | Infrastructure météo décentralisée | Planifié |

---

## État Actuel

- **162 tests passants** (unitaires + fuzz + invariants) sur `AugPocToken`,
  `RoundRegistry` et `MintGovernor`. 91 % de couverture branches sur la gouvernance.
- **Sécurité** : Slither CI (fail on medium), Gitleaks scan secrets, GitHub
  Actions SHA-fixées, writes oracle gardés par `KEEPER_ROLE`.
- **Kalshi** : terrain d'entraînement clos le 8 décembre 2026. Le prix du
  marché reste le champion. Le run quotidien est en pause.
- **Open source** : Apache-2.0. Contributions via workflow PR standard.

---

## Pour les Contributeurs

Le projet est conçu pour les bâtisseurs qui tiennent aux systèmes vérifiables.
Contributions bienvenues dans :

- **Smart contracts** (Solidity / Foundry) : couche de règlement, gouvernance, slashing.
- **Indice CHIRPS** (Python) : climatologie, tarif, calcul que chacun peut refaire.
- **Infrastructure données** : pipelines IPFS, feeds oracle on-chain.
- **Documentation** : bilingue FR/EN, spécifications de protocole.

Voir `CONTRIBUTING.md` et `STATUS.md` pour l'état actuel de chaque composant.

---

## Contact

Dépôt : https://github.com/Elladriel80/Aratea  
Licence : Apache-2.0

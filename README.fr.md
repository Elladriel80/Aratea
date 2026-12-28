> [Read in English](README.md)

# Aratea

**Recherche ouverte sur le vrai prix du risque météo, mis en face de la perte réelle par hectare.**

Aratea calcule au grand jour ce que coûte un risque météo, poste par poste, et le compare à ce que l'agriculteur perd vraiment. Le but est d'aider à décider si une couverture vaut le coup. Aucun argent réel n'est engagé et rien n'est à vendre.

- **Voir le prix d'une sécheresse** → [aratea.vercel.app/secheresse](https://aratea.vercel.app/secheresse)
- **Refaire le calcul** → [`predictor/scripts/risk_price.py`](predictor/scripts/risk_price.py)
- **Chantiers en cours et leurs limites** → [`ROADMAP.md`](ROADMAP.md) (en anglais)

> **Note importante** — Aratea n'est pas une assurance au sens du Code des assurances ni de Solvency II. Le but à long terme, pas encore lancé, est une **mutuelle discrétionnaire décentralisée** : les membres mutualisent un pool de capital, et l'exécution des indemnisations relève d'une mécanique paramétrique automatique adossée à des oracles, gouvernée par les holders. Cf. white paper, section 4.
>
> ---

> **Contributeurs bienvenus.** Aratea rémunère les contributeurs en tokens, valorisés en BTC via un rubric public, fact-only depuis Git.
> - **5 good-first-issues ouvertes maintenant** → [`docs/contributor-starter-issues.md`](docs/contributor-starter-issues.md)
> - **Comment marche le paiement** → [`docs/value_engine.md`](docs/value_engine.md)
> - **État actuel du projet** → [`STATUS.md`](STATUS.md)

---

## Structure du repo

Ce monorepo s'organise en quatre dossiers de premier niveau :

```
aratea/
├── predictor/      ← pluie et prix du risque (et le code de prévision archivé)
├── contracts/      ← smart contracts, réseau de test seulement
├── rounds/         ← mécanique d'émission de tokens (live : mint AUG-POC valeur travail)
└── docs/           ← documents transverses (modèle token, architecture)
```

### `predictor/`
Données de pluie, indice de sécheresse et prix du risque. Le prix part de la pluie passée (CHIRPS v3.0), pas d'une prévision : la fréquence de la sécheresse, puis la marge d'erreur, les frais et la réserve. Le dossier garde son nom car il contient aussi le code de prévision météo, arrêté le 8 décembre 2026 et conservé en archive.

### `contracts/`
Smart contracts Solidity. **Phase 1 en cours** (mai 2026) : couche de règlement on-chain pour la mécanique de mint valeur-travail — `AugPocToken` (ERC-20 + AccessControl + Pausable) et `RoundRegistry` (cycle de vie propose / challenge / execute / cancel). Aucun cap d'émission n'est appliqué on-chain ; la qualité est garantie off-chain par le rubric de valuation, le vote pondéré au-delà de 0,01 BTC, le cooldown nouveaux entrants, le slashing et l'audit annuel (white paper §7.7). Foundry, Solidity 0.8.24, OpenZeppelin v5, cible Arbitrum Sepolia testnet. Voir [`contracts/README.fr.md`](contracts/README.fr.md) pour le statut et les jalons.

### `rounds/`
La mécanique vivante d'émission des tokens AUG-POC à toute personne apportant de la valeur travail au projet (code, recherche, donnée, design, capital). Contient le rubric public, la grille de taux horaires, le prompt de l'agent de valuation, les scripts d'automatisation, et les rapports historiques de valuation.

### `docs/`
Documentation transverse : modèle économique du token, spec du moteur de valuation, architecture projet.

## Où en est le projet

1. **Chanvre dans l'Aube** *(en cours)* : pluie d'avril à juillet, contrôlée avec des pluviomètres, et prix mis en face de la perte par hectare.
2. **Blé d'hiver au Kansas, puis maïs de l'Iowa** *(en test seulement)* : la pluie suit-elle vraiment les pertes ? Rien n'est à vendre.
3. **Saison de démonstration en Méditerranée** *(en cours)* : de décembre 2026 à février 2027, sans argent réel. Règlement prévu en avril 2027. Le contrat est écrit, pas déployé.
4. **Mutuelle climatique** *(plus tard, pas lancée)* : des membres qui mettent leur capital en commun et votent les règles.

La prévision météo, dont les essais face aux prix de Kalshi, est arrêtée : elle ne faisait pas mieux que les moyennes du passé ni que le marché. Détails dans [`STATUS.md`](STATUS.md).

## Modèle de token en une phrase

Un seul token (AUG-POC, puis ARA après lancement DAO). Une seule mécanique : chaque apport — cash ou travail — est valorisé en équivalent BTC et minté à la NAV. Pas de buckets pré-attribués, pas de bonus founder, pas de catégorie privilégiée. La cap table émerge des valuations accumulées. Détail dans [`docs/token_model.md`](docs/token_model.md).

## Comment participer

Commence ici :

1. **Choisis une issue de démarrage** → [`docs/contributor-starter-issues.md`](docs/contributor-starter-issues.md) (5 ouvertes, scopées sur 1 module chacune, pas de credentials)
2. **Comprends comment tu es payé** → [`docs/value_engine.md`](docs/value_engine.md) (fact-only Git, valuation en BTC, rubric public)
3. **Enregistre ton wallet** quand tu es prêt pour le round mensuel suivant → [`rounds/WALLETS.md`](rounds/WALLETS.md)
4. **Process complet** → [`CONTRIBUTING.md`](CONTRIBUTING.md)

DMs ouverts sur X : [@jsl_augure](https://x.com/jsl_augure) (handle en migration vers @jsl_aratea).

## Licence

[Apache 2.0](LICENSE).

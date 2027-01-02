> [Read in English](README.md)

# Outils de calcul

Six petits calculs pour étudier soi-même une protection contre la sécheresse : combien de fois elle aurait payé, ce que vous perdriez, combien verser, et si la caisse aurait tenu.

**Vous choisissez tous les réglages.** Aratea ne fixe ici ni prix, ni seuil, ni marge. Ces outils montrent les conséquences de vos choix. Ils ne disent pas quoi choisir, rien n'est à vendre et il n'y a aucun argent réel.

| Outil | Fonction | Ce que vous calculez |
| --- | --- | --- |
| 1. Ma pluie | `myRain` | combien de saisons passées auraient franchi le seuil, et l'incertitude |
| 2. Ma perte | `myLoss` | ce que les saisons sèches ont coûté, par rapport à une récolte moyenne |
| 3. Ma cotisation | `myContribution` | le risque, puis la prudence, les frais et la réserve que vous ajoutez |
| 4. Notre caisse | `ourFund` | ce que la caisse du groupe aurait fait sur les saisons passées, avec ou sans emprunt |
| 5. Pluie ou perte ? | `rainOrLoss` | les années payées sans perte, et les pertes non payées |
| 6. Vérifier un versement | `checkPayment` | la même réponse que la caisse, à partir des mêmes chiffres de pluie |

## Essayer

Node 22, rien à installer, depuis la racine du dépôt :

```bash
node tools/example.mjs
node --test tools/test.mjs
```

L'exemple prend la pluie mesurée dans l'Aube depuis 1981 (CHIRPS v3.0). Ses réglages sont un exemple, pas un conseil : changez-les dans `example.mjs` et relancez. La pluie habituelle est la moyenne de 1981 à 2025. La [page sécheresse](https://aratea.vercel.app/secheresse) compte aussi 2026, son seuil est donc un peu plus bas.

Tout est dans [`calc.mjs`](calc.mjs), sans dépendance. Copiez-le où vous voulez, sous la licence du dépôt.

## Limites

- **Sécheresse seulement.** L'excès de pluie n'est pas encore couvert par ces outils.
- **Les années passées ne promettent pas l'avenir.** Avec 45 saisons, la vraie fréquence reste très incertaine. Le premier outil montre la fourchette.
- **Choisir le seuil sur les années qui servent à le tester** rend le résultat plus beau qu'il ne le sera.
- **La pluie n'explique pas toutes les pertes.** Le gel, les maladies ou les prix ne s'y voient pas. C'est le rôle du cinquième outil.
- **Les récoltes augmentent avec les années,** grâce à de meilleures méthodes. Le deuxième outil compare à une simple moyenne : corrigez d'abord cette tendance si votre série est longue.

Ces outils sont prévus pour la [saison d'essai](../docs/trial-season.fr.md).

# Règle de la caisse, version 1

Règle suivie par les deux programmes, `caisse.py` et `caisse.mjs`. Ils sont écrits séparément et doivent donner le même résultat au centime.

Tout est compté en centimes entiers. Les taux sont en pour mille.

**Avant la saison**, pour chaque entreprise :
cotisation = capital garanti x fréquence passée x (1 + prudence), arrondie au centime supérieur. La fréquence passée vaut au moins une année touchée sur la période.

**Chaque année, dans cet ordre :**

1. Tout le monde paie sa cotisation.
2. La dette augmente des intérêts, arrondis au centime supérieur.
3. On additionne le capital garanti des entreprises touchées : c'est la demande.
4. Si la caisse ne suffit pas et que l'emprunt est permis, elle emprunte ce qui manque, sans que la dette dépasse le plafond (une part du capital garanti total).
5. Chaque entreprise touchée reçoit la même part de son capital garanti, arrondie au centime inférieur. Jamais plus que la caisse.
6. Les prêteurs sont remboursés après, avec ce qui reste.

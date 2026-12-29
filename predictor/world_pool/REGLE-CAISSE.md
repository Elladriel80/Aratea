# Règle de la caisse, version 2

Règle suivie par les deux programmes, `caisse.py` et `caisse.mjs`. Ils sont écrits séparément et doivent donner le même résultat au centime.

Tout est compté en centimes entiers. Les taux sont en pour mille.

**Avant la saison**, le prix de chaque entreprise a quatre postes, sans marge fixe (`prix.py`) :

- **risque** : capital garanti x années touchées / années observées ;
- **prudence** : on remplace cette fréquence par une valeur plus haute, avec 3 chances sur 4 que la vraie fréquence soit en dessous. Elle baisse quand on a plus d'années ;
- **frais** : 20 % du risque, une hypothèse. Ils n'entrent pas dans la caisse ;
- **réserve** : 5 % par an du capital nécessaire, c'est-à-dire du pire trou que la caisse aurait connu sur les années observées. Elle n'entre pas dans la caisse.

Ce qui entre dans la caisse : capital garanti x fréquence prudente (en millionièmes, arrondie au-dessus), arrondi au centime supérieur.

**Chaque année, dans cet ordre :**

1. Tout le monde paie sa cotisation.
2. La dette augmente des intérêts, arrondis au centime supérieur.
3. On additionne le capital garanti des entreprises touchées : c'est la demande.
4. Si la caisse ne suffit pas et que l'emprunt est permis, elle emprunte ce qui manque, sans que la dette dépasse le plafond (une part du capital garanti total).
5. Chaque entreprise touchée reçoit la même part de son capital garanti, arrondie au centime inférieur. Jamais plus que la caisse.
6. Les prêteurs sont remboursés après, avec ce qui reste.

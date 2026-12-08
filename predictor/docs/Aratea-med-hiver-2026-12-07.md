# Aratea : la piste hiver en Méditerranée tient-elle ? (8 décembre 2026)

## La question

Le 24 novembre, une seule piste valait encore le coup d'être vérifiée. L'hiver (décembre, janvier, février) autour de la Méditerranée, avec la prévision du centre européen lancée le 1er décembre. Sur les hivers 1994 à 2017, le score était de 0,54. Lancée le 1er novembre, la même prévision était mauvaise.

Le 7 décembre, on a regardé des hivers que cette idée n'avait pas utilisés : 2018 à 2026, et aussi 1982 à 1993. Le seuil « hiver plus sec que d'habitude » est resté celui calculé sur 1994 à 2017. On ne l'a pas recalculé avec les nouveaux hivers.

La question : est-ce que la piste tient sur ces hivers-là ?

## La réponse courte

Non. La piste ne tient pas.

Le 0,54 de 1994 à 2017 est bien retrouvé. Sur les hivers jamais utilisés pour cette idée, la prévision fait moins bien que de dire seulement « un hiver sec arrive aussi souvent que d'habitude ».

## Les chiffres

Le score se lit ainsi. Au-dessus de zéro, la prévision aide un peu par rapport à « comme d'habitude ». En dessous de zéro, elle fait moins bien. La fourchette dit où le vrai score peut se trouver. Si elle passe sous zéro, le chiffre affiché peut n'être que de la chance.

Prévision lancée le 1er décembre. Le seuil est celui de 1994 à 2017.

| Hivers | Nombre | Oui ou non | Fourchette | Pourcentage | Fourchette |
|---|---:|---:|---|---:|---|
| 1994 à 2017 (ceux de novembre, retrouvés) | 24 | 0,5408 | | | |
| 2018 à 2026 (jamais utilisés) | 9 | -0,42 | -3,06 à 0,60 | +0,27 | -1,01 à 0,45 |
| 1982 à 1993 (jamais utilisés) | 12 | -1,30 | -3,54 à -0,44 | -0,23 | |
| Les deux groupes jamais utilisés | 21 | -1,12 | -2,36 à -0,39 | -0,11 | -0,70 à 0,17 |
| Tous les hivers, 1982 à 2026 | 45 | -0,28 | | +0,13 | -0,12 à 0,30 |

Oui ou non : la prévision dit seulement « sec » ou « pas sec ». Pourcentage : la part des scénarios du modèle qui voient un hiver sec.

Sur 2018 à 2026, 5 hivers sur 9 sont bien classés. Les hivers secs 2022, 2023 et 2024 n'ont pas été vus comme secs.

La prévision lancée le 1er novembre reste mauvaise.

Une relecture externe a vérifié un détail de calcul. Pour noter un hiver, la pluie « habituelle » était recalculée en enlevant cet hiver-là. Sur les 24 hivers de 1994 à 2017, cela gonfle le score d'environ 0,08. Cela ne change pas le verdict.

## Le verdict

La piste ne tient pas. Le bon chiffre de novembre ne se revoit pas sur les hivers d'avant ni sur les hivers d'après. Ce n'est pas une avance prouvée.

## La décision du 8 décembre 2026

La piste « prévision de saison » est fermée.

On ne fait plus de travail sur le modèle d'hiver européen (SEAS5), sur les fichiers Copernicus (C3S), sur les scénarios du modèle, sur d'autres centres météo, ni sur des morceaux plus petits de la région.

Le produit Aratea se tarife sur la pluie habituelle mesurée par CHIRPS. On n'a pas d'avance quand la prévision part un mois ou plus avant la saison. La fenêtre pour s'inscrire ferme donc un mois avant le début de la saison. Quelqu'un qui verrait déjà la saison tourner mal ne peut plus s'inscrire au dernier moment. C'est ce qui protège le groupe.

## Ce qui ne change pas

- Aucun argent réel.
- La modification du 7 octobre (PR 260) n'est pas fusionnée.
- Le code et les données restent en place.
- Pour les températures Kalshi, le champion reste le prix du marché. La machine qui tournait tous les jours est en pause. On peut encore la lancer à la main.

Chiffres complets : `predictor/data/truth/c3s_ab/MED_DJF_TEST.md` et `predictor/data/truth/c3s_ab/MED_DJF_TEST.json`.

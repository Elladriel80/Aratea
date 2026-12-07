# Test de la piste hiver en Méditerranée

Date : 7 décembre 2026 (heure de Paris).
Pour Jean-Sébastien. Texte simple, sans jargon.

## Ce qu'on voulait savoir

Le 24 novembre, une seule piste valait encore le coup d'être vérifiée : l'hiver (décembre, janvier, février), avec la prévision lancée le 1er décembre. Sur les hivers 1994 à 2017, cela avait l'air bon. Lancée le 1er novembre, la même prévision était mauvaise.

On a donc téléchargé ce qui manquait, y compris les hivers 2018 à 2026 et aussi les hivers plus anciens 1982 à 1993, qu'on n'avait pas utilisés pour former cette idée. On a aussi récupéré, pour chaque hiver, les différents scénarios du modèle européen (25 scénarios sur les anciennes années, 51 sur les années récentes). La pluie réellement tombée vient de la même source qu'avant (CHIRPS), complétée jusqu'à février 2026.

La question est simple : est-ce que cette piste tient quand on la teste sur des hivers qu'on n'avait pas encore regardés ?

## Réponse courte

Non, la piste ne tient pas.

Le bon résultat de novembre était vrai sur les années 1994 à 2017 (on a retrouvé exactement le même chiffre). Mais sur les autres hivers, la règle simple "hiver sec / hiver pas sec" fait moins bien que de dire seulement "un hiver sec arrive à peu près aussi souvent que d'habitude". Ce n'est donc pas un avantage prouvé. On ne doit pas s'en servir comme s'il l'était.

## Les chiffres utiles

On note la qualité ainsi : au-dessus de zéro, la prévision aide un peu par rapport à "comme d'habitude". En dessous de zéro, elle fait moins bien. Pour parler d'un vrai avantage, on voulait au moins 10 hivers, un score au-dessus de 0,05, et surtout un bon résultat sur les hivers jamais utilisés pour l'idée de départ, avec une marge d'erreur qui ne redescend pas sous zéro.

Prévision lancée le 1er décembre, règle simple oui/non :

- Hivers 1994 à 2017 (ceux de novembre) : 24 hivers, score 0,54. Déjà, la marge d'erreur allait de -0,07 à 1,0, donc ce n'était pas solide.
- Hivers 2018 à 2026 (vraies prévisions, jamais utilisées pour l'idée) : 9 hivers seulement, score -0,42. Cinq hivers sur neuf sont bien classés. Trois hivers secs d'affilée (2022, 2023, 2024) n'ont pas été vus comme secs.
- Hivers 1982 à 1993 (plus anciens, jamais regardés en novembre) : 12 hivers, score -1,30. La marge d'erreur est entièrement sous zéro. Seulement 4 hivers sur 12 sont bien classés.
- Les deux groupes ensemble : 21 hivers, score -1,12. Marge d'erreur de -2,36 à -0,39, entièrement sous zéro.
- Tous les hivers 1982 à 2026 : 45 hivers, score -0,28.

Si on remplace le oui/non par un pourcentage (part des scénarios du modèle qui voient un hiver sec) :

- 1994 à 2017 : score 0,43, marge d'erreur au-dessus de zéro (0,19 à 0,58). Cela reste limité à la fenêtre qui avait déjà l'air bonne.
- 2018 à 2026 : score 0,27, mais seulement 9 hivers, et la marge d'erreur va de -1,01 à 0,45 (donc cela peut n'être que du hasard).
- 1982 à 1993 : score -0,23.
- Les deux groupes ensemble : 21 hivers, score -0,11, marge d'erreur de -0,70 à 0,17.
- Tous les hivers : 45 hivers, score 0,13, marge d'erreur de -0,12 à 0,30 (elle traverse zéro).

Lancée le 1er novembre, la prévision reste mauvaise en oui/non, et à peu près nulle en pourcentages. Cela confirme ce qu'on avait déjà vu.

## Ce qui a été téléchargé

- Modèle européen SEAS5, pluie mensuelle, zone Méditerranée habituelle.
- Émissions du 1er novembre et du 1er décembre, années 1981 à 2025 (cela couvre les hivers 1982 à 2026).
- 25 scénarios par hiver pour 1982 à 2017, 51 scénarios pour 2018 à 2026.
- La pluie réelle de 2025 et 2026 a bien été ajoutée. L'hiver 2025-2026 (très arrosé) est inclus.

Le téléchargement a été long à cause de la file d'attente du service Copernicus (plusieurs essais après des coupures), mais les trois fichiers sont arrivés complets dans l'après-midi du 7 décembre.

## Fichiers sur la machine

- `/workspace/cds-test/c3s-monthly/med_djf_test.py` (le programme de calcul)
- `/workspace/cds-test/c3s-monthly/MED_DJF_TEST.json` (tous les chiffres)
- `/workspace/cds-test/c3s-monthly/MED_DJF_TEST.md` (compte-rendu détaillé)
- `/workspace/cds-test/c3s-monthly/Aratea-med-hiver-2026-12-07.md` (cette note)
- Fichiers de prévision : `/workspace/cds-test/c3s-monthly/raw_djf/`

Rien n'a été envoyé sur GitHub. La clé du service Copernicus n'a pas été recopiée.

## Conclusion

La piste de l'hiver ne tient pas. Le bel écart vu en novembre sur 1994-2017 ne se revoit pas sur les hivers d'avant ni sur les hivers d'après. Ce n'est pas un avantage prouvé. On n'y touche pas pour gagner de l'argent, et le champion Kalshi ne change pas.

> [Read in English](README.md)

# Preuve par saison

Chaque membre peut refaire le calcul d'une saison et vérifier que personne n'a changé les règles, les chiffres de pluie ou le résultat.

**Réseau de test seulement. Aucun argent réel.** Le contrat n'est pas encore déployé, et aucune saison n'a été votée ni inscrite.

## Vérifier soi-même

Python 3 suffit, sans rien installer :

```bash
python3 preuve.py verifier exemple-aube-2026
```

Le programme refait le calcul à partir du fichier de pluie et compare toutes les empreintes. Changez un seul chiffre dans `pluie.csv` et relancez : la différence se voit.

## Qui garde quoi

| Quoi | Dans ce dossier | Dans le contrat |
| --- | --- | --- |
| Les réglages votés | `reglages.json` | en clair, avec l'empreinte de la liste des régions |
| La règle de calcul | `regle.py` | empreinte |
| Les chiffres de pluie et leur source | `pluie.csv`, `sources.json` | empreinte |
| Le résultat | `preuve.json` | empreinte |

Une empreinte ne permet pas de retrouver les données : le contrat seul ne suffit pas. L'historique d'un dépôt peut être réécrit : les fichiers seuls ne suffisent pas. Ensemble, les fichiers sont lisibles par tous, et le contrat montre quand ils ont été inscrits et qu'ils n'ont pas changé.

## Deux moments

1. **Avant la saison,** `freeze` inscrit la règle et les réglages. Le contrat refuse si la saison a commencé.
2. **Après la saison,** `settle` inscrit les données et le résultat, une seule fois. Rien ne peut être corrigé ni effacé ensuite.

Un délai court ensuite avant tout versement, pour laisser à chacun le temps de vérifier. L'exemple utilise 14 jours, un réglage à voter comme les autres. `payableFrom` donne la date.

## L'exemple

Aube, avril à juillet 2026 : 117,5 mm de pluie, soit 46 % de l'habitude, 253,2 mm (1981 à 2025). Avec un seuil à 70 % de la pluie habituelle, l'aide serait versée. Ces réglages sont un exemple, jamais voté, et la saison était déjà finie : cela montre la méthode, ce n'est pas une preuve.

## Ce que cela ne prouve pas

- **La preuve ne dit pas que la pluie est juste.** Elle dit que personne n'a changé le fichier. La mesure elle-même est celle de CHIRPS v3.0.
- **Un seul compte écrit.** Il ne peut rien changer après coup, mais il pourrait inscrire un mauvais fichier. Chacun peut le voir en refaisant l'extrait depuis CHIRPS.
- **Le contrat ne paie pas.** Il n'est pas relié à la démonstration de la caisse commune.
- Les empreintes des fichiers complets de CHIRPS manquent : le programme actuel n'en lit que la partie utile.
- Le contrat n'a pas été relu par un expert extérieur.

## Déployer sur le réseau de test

Onglet Actions, « Démonstration », bouton « Run workflow », depuis `main`. Il faut un secret, `PROOF_KEY` : la clé d'un portefeuille de test neuf, réservé à cet usage, avec un peu d'ETH de test. La clé est acceptée avec ou sans le `0x` du début. « proof-check » lit le solde sans rien envoyer. « proof-deploy » crée le contrat et affiche son adresse. Chaque « proof-deploy » crée un nouveau contrat.

> [Read in English](README.md)

# Démonstration de la caisse commune

Cent clients **simulés** mettent en commun de faux dollars sur le réseau de test Arbitrum Sepolia. Un robot signe pour eux et rejoue la pluie mesurée de 2004 à 2025. Chaque année : cotisations, pluie, puis aides.

- **Aucun argent réel.** Les contrats refusent de démarrer ailleurs que sur le réseau de test.
- **L'aide part seule** dès que la pluie dépasse le seuil : 30 % de moins que d'habitude pour un champ, 30 % de plus pour un chantier ou un camping. Personne ne vote un paiement.
- **Si la caisse ne suffit pas,** chacun reçoit la même part de son aide.
- **À la fin,** le robot compare les comptes de la blockchain à ceux de la simulation, au centime près.

## Le prix, poste par poste

Aucune marge fixe. Chaque cotisation vient des 22 années de pluie mesurées avant le départ (1982 à 2003), à l'endroit du client. Pour 100 $ de montant protégé, en moyenne sur les 100 clients :

| Poste | D'où il vient | $ |
| --- | --- | --- |
| Risque | le nombre de fois où le seuil a été dépassé à cet endroit | 14,3 |
| Prudence | 22 années ne suffisent pas à connaître cette fréquence ; elle baisse quand les années s'ajoutent | 5,9 |
| Réserve | 5 % par an du capital nécessaire pour couvrir le pire trou passé de la caisse (12 % du montant protégé) | 0,6 |
| Frais | 20 % du risque dans le vrai prix, soit 2,9. Pas prélevés ici : personne n'est payé | 0 |

Ce sont les quatre mêmes postes que dans la simulation du site. Le calcul est dans `data/build_clients.py`.

## Ce que cela ne prouve pas

Aucun vrai client ne signe. Les montants sont simulés. La pluie est mesurée, mais notre robot la publie. L'emprunt des premières années n'y est pas. Le contrat n'a pas été relu par un expert extérieur : il ne doit jamais recevoir d'argent réel.

## Essayer sur sa machine

```bash
npm ci
npm test   # blockchain locale, rien n'est envoyé
```

## Lancer sur le réseau de test

Onglet Actions, « Démonstration », bouton « Run workflow ». Deux secrets sont nécessaires : `DEMO_ROBOT_KEY`, la clé d'un portefeuille neuf réservé à la démonstration, et `DEMO_CLIENTS_SEED`, une phrase d'au moins 20 caractères d'où viennent les clés des clients simulés. MetaMask donne la clé privée sans le `0x` du début : ce n'est pas grave, les deux formes sont acceptées. Cette clé se colle seulement dans les secrets GitHub, jamais dans un fichier ni dans un message.

Le choix « check » lit le tarif et le solde sans rien envoyer. Le choix « play » joue les années. Si le robot s'arrête en route, il suffit de le relancer : il reprend où la caisse en est.

## Preuve par saison

Comment un membre peut refaire le calcul d'une saison et vérifier que personne n'a changé les règles ni les chiffres de pluie : [`season-proof/`](season-proof/README.fr.md).

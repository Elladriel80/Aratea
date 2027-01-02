> [Read in English](README.md)

# Démonstration de la caisse commune

Cent clients **simulés** mettent en commun de faux dollars sur le réseau de test Arbitrum Sepolia. Un robot signe pour eux et rejoue la pluie mesurée de 2004 à 2025. Chaque année : cotisations, pluie, puis aides.

- **Aucun argent réel.** Les contrats refusent de démarrer ailleurs que sur le réseau de test.
- **L'aide part seule** dès que la pluie dépasse le seuil : 30 % de moins que d'habitude pour un champ, 30 % de plus pour un chantier ou un camping. Personne ne vote un paiement.
- **Si la caisse ne suffit pas,** chacun reçoit la même part de son aide.
- **Un membre qui ne paie pas** n'est pas protégé cette année-là. Il revient dès qu'il paie de nouveau, sans pénalité. La caisse continue pour les autres.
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

## Essai : des membres ne paient pas

Joué sur une blockchain locale, pas encore sur le réseau de test. Chaque année, environ 30 membres sur 100 retirent leur autorisation de paiement. Les 22 années se jouent sans blocage, 682 cotisations manquent, 80 fois un membre touché par la météo ne reçoit rien car il n'avait pas payé, et les comptes sont ceux du calcul fait à part, au centime près. Ce tirage a été choisi car la caisse n'y suffit pas en 2015 : chacun reçoit alors 96,7 % de son aide.

Le même calcul, refait 1 000 fois pour chaque part d'impayés, sans blockchain :

| Membres qui ne paient pas, chaque année | Tirages où l'aide est réduite au moins une fois | Aide versée dans le pire cas |
| --- | --- | --- |
| 10 % | 0 sur 1 000 | 100 % |
| 30 % | 63 sur 1 000 | 70 % |
| 50 % | 233 sur 1 000 | 40 % |

Les impayés sont tirés au hasard. Des membres qui cesseraient de payer pour une raison commune, comme une crise, ne sont pas testés ici. Le tirage et le calcul sont dans `unpaid.mjs`.

## Essayer sur sa machine

```bash
npm ci
npm test   # blockchain locale, rien n'est envoyé
```

## Lancer sur le réseau de test

Onglet Actions, « Démonstration », bouton « Run workflow ». Deux secrets sont nécessaires : `DEMO_ROBOT_KEY`, la clé d'un portefeuille neuf réservé à la démonstration, et `DEMO_CLIENTS_SEED`, une phrase d'au moins 20 caractères d'où viennent les clés des clients simulés. MetaMask donne la clé privée sans le `0x` du début : ce n'est pas grave, les deux formes sont acceptées. Cette clé se colle seulement dans les secrets GitHub, jamais dans un fichier ni dans un message.

Le choix « check » lit le tarif et le solde sans rien envoyer. Le choix « play » joue les années. Le choix « play-unpaid » les joue dans une caisse neuve, avec des membres qui ne paient pas. Il faut compter environ une demi-heure. Si le robot s'arrête en route, il suffit de le relancer : il reprend où la caisse en est.

À la fin, le fichier joint « journal » contient toutes les opérations, et un dossier `explorer/` avec de quoi montrer le code des contrats sur Arbiscan, à la main et sans clé.

## Preuve par saison

Comment un membre peut refaire le calcul d'une saison et vérifier que personne n'a changé les règles ni les chiffres de pluie : [`season-proof/`](season-proof/README.fr.md).

> [Read in English](README.md)

# Démonstration de la caisse commune

Dix clients **simulés** mettent en commun de faux dollars sur le réseau de test Arbitrum Sepolia. Un robot signe pour eux et rejoue la pluie mesurée de 2004 à 2025. Chaque année : cotisations, pluie, puis aides.

- **Aucun argent réel.** Les contrats refusent de démarrer ailleurs que sur le réseau de test.
- **L'aide part seule** dès que la pluie dépasse le seuil : 30 % de moins que d'habitude pour un champ, 30 % de plus pour un chantier ou un camping. Personne ne vote un paiement.
- **Si la caisse ne suffit pas,** chacun reçoit la même part de son aide.
- **À la fin,** le robot compare les comptes de la blockchain à ceux de la simulation, au centime près.

## Ce que cela ne prouve pas

Aucun vrai client ne signe. La pluie est mesurée, mais notre robot la publie. L'emprunt des premières années n'y est pas. Le contrat n'a pas été relu par un expert extérieur : il ne doit jamais recevoir d'argent réel.

## Essayer sur sa machine

```bash
npm ci
npm test   # blockchain locale, rien n'est envoyé
```

## Lancer sur le réseau de test

Onglet Actions, « Démonstration », bouton « Run workflow ». Deux secrets sont nécessaires : `DEMO_ROBOT_KEY`, la clé d'un portefeuille neuf réservé à la démonstration, et `DEMO_CLIENTS_SEED`, une phrase d'au moins 20 caractères d'où viennent les clés des clients simulés.

Le choix « check » lit le tarif et le solde sans rien envoyer. Le choix « play » joue les années. Si le robot s'arrête en route, il suffit de le relancer : il reprend où la caisse en est.

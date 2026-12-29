import type { Locale } from "./i18n";

/** Texte du livre blanc, en Markdown simple : titres, listes, tableaux, **gras** et liens. */
export const whitepaper: Record<Locale, { title: string; description: string; back: string; body: string }> = {
  fr: {
    title: "Aratea : une mutuelle internationale contre les risques météo",
    description: "Livre blanc : comment des entreprises de plusieurs pays pourraient s'entraider face à la météo, le prix, les tests et ce que nous ne savons pas encore.",
    back: "Projet",
    body: `*Livre blanc, version 1.0, 29 décembre 2026. En test, sans argent réel. Rien n'est à vendre.*

## L'essentiel

Une saison sans pluie peut ruiner un champ. Une saison trop pluvieuse peut vider un camping ou arrêter un chantier. Ces risques touchent rarement tous les pays la même année.

Aratea explore une idée simple : **des entreprises de plusieurs pays mettent en commun, et celles qui sont touchées sont aidées automatiquement.**

- Le prix vient de la pluie passée, pas d'une prévision.
- L'aide part toute seule quand la pluie passe un seuil connu d'avance.
- La mutuelle ne verse jamais plus que ce qu'elle a.
- Les règles, les calculs et les comptes sont ouverts à tous.

Aujourd'hui, tout est simulé. Aucun argent réel ne circule.

## 1. Le problème

Beaucoup de petites entreprises vivent de la météo sans protection adaptée. Quand une aide existe, elle demande souvent un dossier et une expertise. Dans certains pays, l'État aide l'assurance des récoltes. Ailleurs, ou dans d'autres métiers comme le camping et le petit bâtiment, il n'y a souvent rien d'équivalent.

Une mutuelle locale a une faiblesse : une même sécheresse frappe tous ses membres à la fois. C'est là que le mélange des pays et des métiers change tout.

## 2. Ce que nous avons appris

Aratea a commencé autrement. Nous voulions prévoir la météo mieux que les autres, et nous l'avons testé sur des paris fictifs.

**Cela n'a pas marché.** Nos prévisions n'ont pas battu le prix du marché. Une prévision d'hiver qui semblait bonne n'a pas tenu sur d'autres hivers. Nous avons arrêté la prévision le 8 décembre 2026. Les résultats, y compris les échecs, restent publics.

Nous en gardons une leçon : le prix d'un risque doit venir de ce qu'on peut vérifier.

## 3. Comment ça marche

1. **Une entreprise entre** avec son métier, son lieu et le montant qu'elle veut protéger.
2. **Son prix est calculé** d'après la pluie mesurée à cet endroit.
3. **Les membres votent les réglages** avant la saison. Ensuite, plus rien ne change.
4. **La saison passe.** La pluie est mesurée par une source publique.
5. **L'aide part toute seule** si le seuil est passé. Personne ne vote un paiement.

**Les seuils à l'essai :** 30 % de pluie en moins que d'habitude pour un champ. 30 % en plus pour un chantier ou un camping.

## 4. Le prix, poste par poste

Aucune marge n'est fixée au hasard. Pour 100 $ protégés, en moyenne sur nos 1 000 entreprises simulées :

| Poste | $ | D'où il vient |
|---|---|---|
| Risque | 14,4 | Le nombre d'années où c'est arrivé, à cet endroit |
| Prudence | 5,8 | Vingt-deux années ne suffisent pas à connaître la vraie fréquence |
| Frais | 2,9 | 20 % du risque. Hypothèse à vérifier avec de vrais comptes |
| Réserve | 0,1 | Le coût du capital à garder pour la pire série de mauvaises années |

**Total : 23,2 $ par an** pour 100 $ protégés.

La prudence baisse quand les années s'ajoutent. Chaque membre voit son prix, sa fourchette d'incertitude et le capital dont la mutuelle a besoin.

## 5. Pourquoi le monde entier

Nous avons rejoué la pluie mesurée de 2004 à 2025 sur des entreprises simulées, en faisant commencer la mutuelle à chacune de ces années.

D'abord à taille égale : 100 entreprises partout, trois métiers, 20 tirages.

| 100 entreprises, trois métiers | Capital nécessaire pour 100 $ protégés | Aide réduite, sans prêt | Avec prêt |
|---|---|---|---|
| Ouest de l'Europe, montants selon le pays | 19 $ | 39 % | 1 % |
| Monde, montants selon le pays | 21 $ | 48 % | 10 % |
| Ouest de l'Europe, montants égaux | 20 $ | 59 % | 1 % |
| Monde, montants égaux | 4 $ | 19 % | 0 % |

**Réunir le monde ne suffit donc pas.** Quand quelques grosses entreprises portent l'essentiel du montant, leur mauvaise année pèse sur tous. L'avantage du monde apparaît quand les montants sont proches, ou quand le groupe est grand. Limiter le montant par membre est une piste à étudier.

Avec un groupe dix fois plus grand, l'avantage devient net. Attention, ce second tableau ne compare pas des tailles égales :

| Groupe | Départs où l'aide a été réduite, sans prêt | Avec un prêt limité |
|---|---|---|
| Monde, trois métiers, 1 000 entreprises | 34 % | 0 % |
| Ouest de l'Europe, trois métiers, 100 entreprises | 43 % | 1 % |
| Ouest de l'Europe, champs seulement, 100 entreprises | 86 % | 62 % |

**Les premières années sont fragiles :** la caisse part de zéro. Un prêt limité, à 5 % par an, l'aide à démarrer. Les membres sont toujours aidés avant que les prêteurs soient remboursés.

## 6. Ce que la mutuelle promet, et ce qu'elle ne promet pas

- **L'aide est automatique,** dans la limite de ce que la caisse contient.
- **S'il manque de l'argent,** chacun reçoit la même part de son aide.
- **L'aide peut différer de la perte réelle.** Le seuil mesure la pluie, pas les dégâts. On peut perdre sans être aidé, ou être aidé en ayant peu perdu.
- **La mutuelle ne fait pas gagner d'argent.** En moyenne, on verse plus qu'on ne reçoit. Elle rend la mauvaise année supportable.

## 7. Qui décide

Les membres votent cinq réglages avant chaque saison : le seuil, la cotisation, les régions, le total protégé et le taux du prêt. Ils ne votent jamais une aide.

Le poids d'une voix suit ce que chacun apporte : ses cotisations, l'argent prêté et le temps donné. Nous voulons un système équitable, pas une voix égale pour tous. La règle exacte de ce calcul reste à écrire.

## 8. Simple en surface, ouvert en profondeur

Aratea est construit comme un artichaut. Au premier regard, on voit son risque, son prix et son aide. Ceux qui veulent comprendre ouvrent une feuille de plus : la caisse, les règles, le calcul, puis la technique.

La technique, c'est une **blockchain de test**, Arbitrum Sepolia. Chaque cotisation et chaque aide peut y être écrite et vérifiée par tous. La démonstration utilise un jeton sans aucune valeur. Personne n'a besoin de connaître cette technologie pour participer.

## 9. Où nous en sommes

| Étape | État |
|---|---|
| Simulation mondiale avec 1 000 entreprises | En ligne |
| Démonstration sur la blockchain de test, avec des clients simulés | Code prêt, pas encore lancée |
| Saison à blanc avec de vraies personnes, sans argent | Règle écrite, pas encore lancée |
| Argent réel | Pas prévu à ce stade |

## 10. Ce que nous ne savons pas encore

- **Le droit.** Le statut d'une telle mutuelle dépend de chaque pays. Un avis juridique est nécessaire avant tout argent réel.
- **Les pertes réelles.** Nous avons des données pour quelques cultures. Nous n'en avons aucune pour les campings et les chantiers.
- **La pluie sous les tropiques.** Les mesures par satellite y sont peu vérifiées.
- **Le climat change.** Les excès de pluie sont plus fréquents depuis 2004. Un prix tiré du passé peut être trop bas.
- **La confiance.** Aujourd'hui, c'est notre robot qui publie la pluie. Une vraie mutuelle devra s'en passer ou le faire contrôler.
- **La sécurité.** Les contrats n'ont pas été relus par un expert extérieur.

## 11. Participer

Le code, les données et les calculs sont ouverts : [dépôt GitHub](https://github.com/Elladriel80/Aratea). On peut aider en relisant un calcul, en partageant des données de pertes ou en proposant une amélioration.


*Aratea est en test, avec des entreprises simulées et sans argent réel. Ce document ne propose aucun investissement et aucun contrat. Pluie : CHIRPS.*
`,
  },
  en: {
    title: "Aratea: an international mutual against weather risks",
    description: "White paper: how businesses in several countries could help each other face the weather, the price, the tests and what we do not know yet.",
    back: "Project",
    body: `*White paper, version 1.0, 29 December 2026. In testing, no real money. Nothing is for sale.*

## In short

A season without rain can ruin a field. A season with too much rain can empty a campsite or stop a building site. These risks rarely hit every country in the same year.

Aratea explores a simple idea: **businesses in several countries pool money, and those that are hit get help automatically.**

- The price comes from past rain, not from a forecast.
- Aid starts by itself when rain passes a threshold known in advance.
- The mutual never pays out more than it holds.
- Rules, calculations and accounts are open to everyone.

Today, everything is simulated. No real money moves.

## 1. The problem

Many small businesses depend on the weather without suitable protection. Where help exists, it often takes a claim and an assessment. In some countries, the state supports crop insurance. Elsewhere, or in trades such as camping and small building work, there is often nothing similar.

A local mutual has one weakness: the same drought hits all its members at once. Mixing countries and trades changes that.

## 2. What we learned

Aratea started differently. We wanted to forecast the weather better than others, and tested it with paper bets.

**It did not work.** Our forecasts did not beat the market price. A winter forecast that looked good did not hold on other winters. We stopped forecasting on 8 December 2026. The results, failures included, remain public.

We kept one lesson: the price of a risk must come from what can be checked.

## 3. How it works

1. **A business joins** with its trade, its place and the amount it wants to protect.
2. **Its price is calculated** from the rain measured at that place.
3. **Members vote on the settings** before the season. After that, nothing changes.
4. **The season runs.** Rain is measured by a public source.
5. **Aid starts by itself** if the threshold is passed. Nobody votes on a payment.

**Thresholds being tested:** 30% less rain than usual for a field. 30% more for a building site or a campsite.

## 4. The price, item by item

No margin is picked at random. For $100 protected, on average across our 1,000 simulated businesses:

| Item | $ | Where it comes from |
|---|---|---|
| Risk | 14.4 | How many years it happened, at that place |
| Prudence | 5.8 | Twenty-two years are too few to know the true frequency |
| Fees | 2.9 | 20% of the risk. An assumption to check against real accounts |
| Reserve | 0.1 | The cost of the capital kept for the worst run of bad years |

**Total: $23.2 a year** for $100 protected.

Prudence shrinks as years add up. Each member sees their price, its range of uncertainty and the capital the mutual needs.

## 5. Why the whole world

We replayed the rain measured from 2004 to 2025 on simulated businesses, starting the mutual in each of those years.

First at equal size: 100 businesses everywhere, three trades, 20 draws.

| 100 businesses, three trades | Capital needed for $100 protected | Aid reduced, no loan | With a loan |
|---|---|---|---|
| Western Europe, amounts by country | $19 | 39% | 1% |
| World, amounts by country | $21 | 48% | 10% |
| Western Europe, equal amounts | $20 | 59% | 1% |
| World, equal amounts | $4 | 19% | 0% |

**So bringing the world together is not enough.** When a few large businesses carry most of the amount, their bad year weighs on everyone. The benefit of the world appears when amounts are similar, or when the group is large. Capping the amount per member is an option to study.

With a group ten times larger, the benefit becomes clear. Note that this second table does not compare equal sizes:

| Group | Starts where aid was reduced, no loan | With a limited loan |
|---|---|---|
| World, three trades, 1,000 businesses | 34% | 0% |
| Western Europe, three trades, 100 businesses | 43% | 1% |
| Western Europe, fields only, 100 businesses | 86% | 62% |

**The first years are fragile:** the pool starts empty. A limited loan, at 5% a year, helps it start. Members are always helped before lenders are repaid.

## 6. What the mutual promises, and what it does not

- **Aid is automatic,** within what the pool holds.
- **If money is short,** everyone gets the same share of their aid.
- **Aid can differ from the real loss.** The threshold measures rain, not damage. You can lose without being helped, or be helped after a small loss.
- **The mutual does not make you money.** On average, you pay in more than you get back. It makes the bad year bearable.

## 7. Who decides

Members vote on five settings before each season: the threshold, the contribution, the regions, the total protected and the loan rate. They never vote on a payment.

The weight of a vote follows what each person brings: contributions, money lent and time given. We want a fair system, not one equal vote for all. The exact rule is still to be written.

## 8. Simple on the surface, open underneath

Aratea is built like an artichoke. At first glance, you see your risk, your price and your aid. Those who want to understand peel one more leaf: the pool, the rules, the calculation, then the technology.

The technology is a **test blockchain**, Arbitrum Sepolia. Each contribution and each payment can be written there and checked by anyone. The demonstration uses a token with no value at all. Nobody needs to know this technology to take part.

## 9. Where we stand

| Step | Status |
|---|---|
| World simulation with 1,000 businesses | Online |
| Demonstration on the test blockchain, with simulated clients | Code ready, not run yet |
| Dry-run season with real people, no money | Rule written, not started yet |
| Real money | Not planned at this stage |

## 10. What we do not know yet

- **The law.** The status of such a mutual depends on each country. Legal advice is needed before any real money.
- **Real losses.** We have data for a few crops. We have none for campsites and building sites.
- **Rain in the tropics.** Satellite measurements there are poorly checked.
- **The climate is changing.** Excess rain has been more frequent since 2004. A price drawn from the past may be too low.
- **Trust.** Today, our own robot posts the rain. A real mutual will have to do without it, or have it audited.
- **Security.** The contracts have had no outside review.

## 11. Take part

Code, data and calculations are open: [GitHub repository](https://github.com/Elladriel80/Aratea). You can help by reviewing a calculation, sharing loss data or suggesting an improvement.


*Aratea is in testing, with simulated businesses and no real money. This document offers no investment and no contract. Rain: CHIRPS.*
`,
  },
};

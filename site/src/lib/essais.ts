import type { Locale } from "./i18n";
import { LINKS } from "./links";

/**
 * Page des essais. Elle vit dans le temps : un nouvel essai réalisé s'ajoute en haut de `done`,
 * un essai à venir passe de « planned » à « running », puis rejoint `done` avec son résultat.
 */
export type Progress = "planned" | "running";
type Link = { text: string; href: string };
type Done = { h: string; date?: string; outcome: "passed" | "partial" | "failed"; badge: string; situation: string; check: string; result: string; limits?: string; links?: Link[] };
type Next = { situation: string; check: string; status: Progress };
type Copy = {
  title: string; description: string; intro: string;
  words: { situation: string; check: string; result: string; limits: string; willCheck: string; status: string } & Record<Progress, string>;
  doneTitle: string; done: Done[]; nextTitle: string; next: Next[]; last: string;
};

const FUND = "https://sepolia.arbiscan.io/address/0x91d8A175552307C9Cea4BCDCEC03fB19b277231b";
const RUN = `${LINKS.github}/actions/runs/53283761711`;
const USD = "https://sepolia.arbiscan.io/address/0x584027579f4130e8c08Dd98E029FBfCd2D9C8f5d";
// Le code exact de chaque essai : une version figée, car la caisse continue d'évoluer.
const code = (version: string, file: string) => `${LINKS.github}/blob/${version}/demo/contracts/${file}`;
const PLAYED = "8e35bc4e9bcb95a06a591206073081fd0d501793";
const UNPAID = "d2fe80d6f00fb586fd5aef88cc65e742e3e2fd4d";

export const essais: Record<Locale, Copy> = {
  fr: {
    title: "Nos essais",
    description: "Ce qu'Aratea a déjà simulé et testé, ce que nous avons vérifié, ce que cela a donné, et les essais à venir.",
    intro: "Avant de parler d'argent réel, nous testons. Cette page dit ce qui a été essayé, ce que nous avons vérifié et ce que cela a donné, même quand le résultat est mauvais. Elle est complétée à chaque nouvel essai.",
    words: { situation: "Situation", check: "Ce qu'on vérifie", result: "Résultat", limits: "Ce que cela ne prouve pas", willCheck: "Ce qu'on vérifiera", status: "État", planned: "à venir", running: "en cours" },
    doneTitle: "Essais réalisés",
    done: [
      {
        h: "Des membres ne paient pas.", date: "2 janvier 2027", outcome: "partial", badge: "réussi sur un ordinateur",
        situation: "Chaque année, environ 30 entreprises simulées sur 100 ne paient pas leur cotisation.",
        check: "La caisse continue pour les autres, et la règle s'applique : pas de cotisation, pas de protection cette année-là.",
        result: "Réussi, sur un ordinateur seulement. Les comptes sont justes au centime près. Dans ce test, la caisse a manqué d'argent une année et chacun a reçu 96,7 % de son aide. À refaire sur le réseau de test.",
        links: [{ text: "Lire le code de la caisse pour cet essai", href: code(UNPAID, "MutualDemo.sol") }],
      },
      {
        h: "Une caisse commune qui paie seule.", date: "2 janvier 2027", outcome: "passed", badge: "réussi",
        situation: "100 entreprises simulées cotisent pendant 22 années, avec la pluie mesurée de 2004 à 2025. Tout se passe sur un réseau de test public, avec une monnaie fictive.",
        check: "L'aide part sans vote quand la pluie dépasse le seuil, et les comptes sont justes.",
        result: "Réussi. Les 22 années ont été jouées et les comptes sont identiques à la simulation, au centime près. La pire année, 2015, la caisse a versé 1 106 340 dollars fictifs, soit toute l'aide prévue.",
        limits: "Aucun vrai client n'a signé. La pluie est mesurée, mais c'est notre robot qui la publie. La caisse a toujours eu assez d'argent, donc le cas d'une caisse trop petite n'a pas été joué ici. Le programme n'a pas été relu par un expert extérieur.",
        links: [
          { text: "Voir la caisse et ses transactions", href: FUND },
          { text: "Lire le code de la caisse", href: code(PLAYED, "MutualDemo.sol") },
          { text: "Voir la monnaie fictive", href: USD },
          { text: "Lire le code de la monnaie fictive", href: code(PLAYED, "DemoUSD.sol") },
          { text: "Voir le déroulé", href: RUN },
        ],
      },
      {
        h: "Le robot s'arrête en pleine année.", outcome: "partial", badge: "réussi sur un ordinateur",
        situation: "Le robot qui fait avancer la caisse est coupé au milieu des cotisations, puis relancé.",
        check: "Personne ne paie deux fois et personne n'est oublié.",
        result: "Réussi, sur un ordinateur seulement. À refaire sur le réseau de test.",
      },
      {
        h: "1 000 entreprises dans le monde.", outcome: "partial", badge: "calcul fait, avec des limites",
        situation: "500 fermes, 250 chantiers et 250 campings simulés, avec la pluie mesurée de 2004 à 2025.",
        check: "Des pays éloignés peuvent-ils s'entraider ?",
        result: "La pire année, une région agricole seule verse 55 % de l'aide, le monde entier 100 %. Sans emprunt, les premières années restent fragiles : selon l'année de départ, l'aide est réduite au moins une fois dans 34 % des essais. C'est un calcul, pas une promesse.",
        links: [{ text: "Voir la simulation", href: "/simulation" }],
      },
      {
        h: "Prévoir les saisons à l'avance.", outcome: "failed", badge: "échec, arrêté",
        situation: "Annoncer une saison au moins un mois avant.",
        check: "Nos prévisions font-elles mieux que les moyennes du passé ?",
        result: "Non. Nous avons arrêté. Le prix repose sur ce qui a été mesuré.",
      },
    ],
    nextTitle: "Essais de résilience à venir",
    next: [
      { situation: "La caisse ne suffit pas", check: "Chacun reçoit la même part de son aide, et les comptes restent justes", status: "planned" },
      { situation: "Beaucoup de membres cessent de payer en même temps", check: "La caisse continue, et combien d'aide elle verse encore", status: "planned" },
      { situation: "Le réseau est coupé plusieurs jours", check: "La caisse reprend là où elle en était, sans double paiement", status: "planned" },
      { situation: "La pluie mesurée arrive en retard, ou elle est corrigée", check: "Aucun paiement ne part sur une mesure absente ou provisoire", status: "planned" },
      { situation: "Deux très mauvaises années de suite", check: "Combien d'aide la caisse verse encore", status: "planned" },
      { situation: "La moitié des membres part", check: "La caisse tient, ou nous disons à partir de quand elle ne tient plus", status: "planned" },
    ],
    last: "Aucun argent réel n'est utilisé. On ne peut pas adhérer aujourd'hui.",
  },
  en: {
    title: "Our tests",
    description: "What Aratea has already simulated and tested, what we checked, what came out, and the tests to come.",
    intro: "Before any real money is involved, we test. This page shows what we tried, what we checked and what came out, even when the result is bad. It is updated with each new test.",
    words: { situation: "Situation", check: "What we check", result: "Result", limits: "What it does not prove", willCheck: "What we will check", status: "Status", planned: "upcoming", running: "in progress" },
    doneTitle: "Completed tests",
    done: [
      {
        h: "Some members do not pay.", date: "2 January 2027", outcome: "partial", badge: "passed on one computer",
        situation: "Each year, about 30 simulated businesses in 100 do not pay their contribution.",
        check: "The fund keeps working for the others, and the rule applies: no contribution, no protection that year.",
        result: "Passed, on a single computer only. The accounts are correct to the cent. In this test the fund fell short one year and everyone received 96.7% of their aid. To be repeated on the test network.",
        links: [{ text: "Read the fund's code for this test", href: code(UNPAID, "MutualDemo.sol") }],
      },
      {
        h: "A shared fund that pays by itself.", date: "2 January 2027", outcome: "passed", badge: "passed",
        situation: "100 simulated businesses contribute for 22 years, using measured rainfall from 2004 to 2025. Everything runs on a public test network, with fictional money.",
        check: "Aid is paid without a vote when rainfall crosses the threshold, and the accounts are correct.",
        result: "Passed. All 22 years were played and the accounts match the simulation to the cent. In the worst year, 2015, the fund paid 1,106,340 fictional dollars, all of the aid due.",
        limits: "No real client signed. The rainfall is measured, but our own robot publishes it. The fund always had enough money, so a fund that runs short was not played here. The program has not been reviewed by an outside expert.",
        links: [
          { text: "See the fund and its transactions", href: FUND },
          { text: "Read the fund's code", href: code(PLAYED, "MutualDemo.sol") },
          { text: "See the fictional money", href: USD },
          { text: "Read the fictional money's code", href: code(PLAYED, "DemoUSD.sol") },
          { text: "See the run", href: RUN },
        ],
      },
      {
        h: "The robot stops in the middle of a year.", outcome: "partial", badge: "passed on one computer",
        situation: "The robot that runs the fund is cut off while contributions are being collected, then restarted.",
        check: "Nobody pays twice and nobody is skipped.",
        result: "Passed, on a single computer only. To be repeated on the test network.",
      },
      {
        h: "1,000 businesses around the world.", outcome: "partial", badge: "calculated, with limits",
        situation: "500 farms, 250 building sites and 250 campsites, all simulated, with measured rainfall from 2004 to 2025.",
        check: "Can distant countries help each other?",
        result: "In the worst year, one farming region alone pays 55% of the aid, the whole world pays 100%. Without a loan, the first years remain fragile: depending on the starting year, aid is reduced at least once in 34% of the runs. This is a calculation, not a promise.",
        links: [{ text: "See the simulation", href: "/simulation" }],
      },
      {
        h: "Forecasting seasons in advance.", outcome: "failed", badge: "failed, stopped",
        situation: "Announcing a season at least one month ahead.",
        check: "Do our forecasts beat past averages?",
        result: "No. We stopped. The price is based on what has been measured.",
      },
    ],
    nextTitle: "Upcoming resilience tests",
    next: [
      { situation: "The fund runs short", check: "Everyone receives the same share of their aid, and the accounts stay correct", status: "planned" },
      { situation: "Many members stop paying at the same time", check: "The fund keeps working, and how much aid it still pays", status: "planned" },
      { situation: "The network is down for several days", check: "The fund resumes where it stopped, with no double payment", status: "planned" },
      { situation: "Rainfall data arrives late, or is corrected", check: "No payment is made on missing or provisional data", status: "planned" },
      { situation: "Two very bad years in a row", check: "How much aid the fund still pays", status: "planned" },
      { situation: "Half of the members leave", check: "The fund holds, or we say at what point it no longer does", status: "planned" },
    ],
    last: "No real money is used. It is not possible to join today.",
  },
};

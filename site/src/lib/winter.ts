import type { Locale } from "./i18n";

const REPO = "https://github.com/Elladriel80/Aratea";
const NOTE = `${REPO}/blob/main/predictor/docs/Aratea-med-hiver-2026-12-07.md`;
const RESULT = `${REPO}/blob/main/predictor/data/truth/c3s_ab/MED_DJF_TEST.json`;
const SCRIPT = `${REPO}/blob/main/predictor/scripts/med_djf_test.py`;

/** Hivers justes (1) ou faux (0) avec la règle du 1er décembre. Source : MED_DJF_TEST.json. */
export const FOUND = { first: 1994, ok: "111111100111011111111111" };
export const TESTED: { first: number; ok: string }[] = [
  { first: 1982, ok: "011000110000" },
  { first: 2018, ok: "011100011" },
];

type Link = { text: string; href: string };
type Article = {
  title: string; description: string; date: string; lead: string;
  chart: { title: string; right: string; wrong: string; found: string; tested: string; score: string; caption: string };
  parts: { h: string; p?: string[]; list?: string[]; after?: string }[];
  changed: { h: string; items: { b: string; d: string }[] };
  check: { h: string; before: string; links: Link[]; after: string; error: string; errorLink: string; errorAfter: string };
  note: string;
};

export const winter: Record<Locale, Article> = {
  fr: {
    title: "Une prévision d'hiver juste 21 fois sur 24. Pourquoi nous l'avons abandonnée.",
    description: "Une prévision qui semblait marcher, le test qui l'a contredite, et ce que nous avons changé.",
    date: "29 décembre 2026",
    lead: "En novembre 2026, nous pensions avoir trouvé quelque chose. Une prévision lancée le 1er décembre semblait annoncer les hivers secs autour de la Méditerranée. Sur 24 hivers, elle tombait juste 21 fois. Nous l'avons ensuite testée sur 21 autres hivers. Elle n'est tombée juste que 9 fois, un peu moins bien qu'à pile ou face.",
    chart: {
      title: "Juste sur les hivers qui ont donné l'idée, pas sur les autres",
      right: "juste", wrong: "faux",
      found: "Les hivers qui ont donné l'idée", tested: "Les hivers jamais utilisés pour cette idée",
      score: "{n} sur {total}",
      caption: "Résultats publics du test, hivers 1982 à 2026.",
    },
    parts: [
      { h: "Pourquoi nous cherchions", p: [
        "Aratea est un projet de recherche ouvert vers une mutuelle climatique : des membres mettraient en commun de quoi aider ceux que la sécheresse touche, dans la limite de ce que contient la caisse. Une telle limite n'est honnête que si chacun connaît le risque avant d'entrer. Il faut donc savoir, et montrer, à quelle fréquence un hiver sec arrive. Si une prévision permettait de le voir venir, elle changerait le prix juste de l'entraide.",
        "Nous sommes donc partis des prévisions de saison du centre météo européen, gratuites et publiques. Nous les avons comparées à la pluie mesurée par CHIRPS, une base mondiale qui combine satellites et pluviomètres. Un hiver compte comme « sec » quand il pleut moins que la moyenne des hivers de 1982 à 2026.",
      ] },
      { h: "Le bon résultat qui aurait dû nous inquiéter", p: [
        "Ce 21 sur 24 n'est pas arrivé seul. Nous avions découpé les données de 29 façons : par saison, par période, par délai de prévision. L'hiver était le plus beau morceau.",
        "C'est là que se cache le piège. Sur un morceau aussi petit, nous avons calculé que le hasard seul donne un score qui paraît bon environ 4 fois sur 10. En cherchant assez longtemps, on finit toujours par trouver un morceau qui brille.",
        "Un autre signe aurait dû nous alerter : la même prévision, lancée un mois plus tôt, ne valait plus rien.",
      ] },
      { h: "Le test", p: [
        "Nous avons traité ce résultat comme une hypothèse, pas comme une découverte. La règle a été figée : même prévision, même date de départ, même seuil. Puis nous l'avons appliquée à des hivers qu'elle n'avait pas servi à choisir, 12 plus anciens et 9 plus récents.",
      ], list: [
        "Hivers 1982 à 1993 : 4 bonnes réponses sur 12.",
        "Hivers 2018 à 2026 : 5 bonnes réponses sur 9. Les hivers secs de 2022, 2023 et 2024 ont tous été manqués.",
      ], after: "Dire simplement « un hiver sec arrive aussi souvent que d'habitude » aurait fait mieux." },
      { h: "Ce que ce test ne dit pas", p: [
        "Il ne dit pas que les prévisions de saison sont inutiles. Nous avons testé un seul modèle, une seule région, une seule question. Quand on utilise les probabilités du modèle au lieu d'un oui ou non, le résultat n'est pas franchement mauvais : il est trop incertain pour conclure. Et 21 hivers, cela reste peu.",
        "Il dit une chose plus étroite, et elle nous suffit : nous n'avons pas de preuve assez solide pour y adosser l'argent de quelqu'un.",
      ] },
    ],
    changed: { h: "Ce que nous avons changé", items: [
      { b: "Le prix vient du passé, pas d'une prévision.", d: "Nous comptons combien de fois la sécheresse est arrivée, et nous publions le calcul." },
      { b: "Les inscriptions fermeraient un mois avant la saison.", d: "Personne ne pourrait rejoindre la caisse en voyant déjà la sécheresse arriver." },
      { b: "La piste est fermée.", d: "Nous ne chercherons pas un trentième découpage." },
    ] },
    check: {
      h: "Vérifiez vous-même", before: "Tout est public :",
      links: [{ text: "la note de décision", href: NOTE }, { text: "le résultat hiver par hiver", href: RESULT }, { text: "le programme du test", href: SCRIPT }],
      after: "Pour tout refaire depuis le début, il faut un compte gratuit chez Copernicus afin de télécharger les prévisions.",
      error: "Vous voyez une erreur ?", errorLink: "Dites-le nous",
      errorAfter: "Une erreur trouvée aujourd'hui coûte moins cher qu'une promesse non tenue demain.",
    },
    note: "Aratea est un projet de recherche. Rien n'est en vente, aucun argent réel ne circule, et ce n'est pas une assurance.",
  },
  en: {
    title: "A winter forecast that was right 21 times out of 24. Why we dropped it.",
    description: "A forecast that seemed to work, the test that contradicted it, and what we changed.",
    date: "29 December 2026",
    lead: "In November 2026, we thought we had found something. A forecast issued on 1 December seemed to announce dry winters around the Mediterranean. Over 24 winters, it was right 21 times. We then tested it on 21 other winters. It was right only 9 times, slightly worse than a coin toss.",
    chart: {
      title: "Right on the winters that gave us the idea, not on the others",
      right: "right", wrong: "wrong",
      found: "The winters that gave us the idea", tested: "The winters never used for this idea",
      score: "{n} out of {total}",
      caption: "Public results of the test, winters 1982 to 2026.",
    },
    parts: [
      { h: "Why we were looking", p: [
        "Aratea is an open research project towards a climate mutual: members would pool enough to help those hit by drought, within the limit of what the pool holds. Such a limit is only honest if everyone knows the risk before joining. So we need to know, and to show, how often a dry winter happens. If a forecast could see it coming, it would change the fair price of mutual aid.",
        "We therefore started from the seasonal forecasts of the European weather centre, which are free and public. We compared them with the rain measured by CHIRPS, a worldwide dataset that combines satellites and rain gauges. A winter counts as \"dry\" when it rains less than the average of the winters from 1982 to 2026.",
      ] },
      { h: "The good result that should have worried us", p: [
        "That 21 out of 24 did not come alone. We had cut the data in 29 ways: by season, by period, by forecast lead time. Winter was the best-looking slice.",
        "That is where the trap lies. On a slice this small, we calculated that chance alone gives a score that looks good about 4 times out of 10. Search long enough, and you always end up finding a slice that shines.",
        "Another sign should have alerted us: the same forecast, issued one month earlier, was worth nothing.",
      ] },
      { h: "The test", p: [
        "We treated this result as a hypothesis, not as a discovery. The rule was frozen: same forecast, same start date, same threshold. Then we applied it to winters that had not been used to choose it, 12 older and 9 more recent.",
      ], list: [
        "Winters 1982 to 1993: 4 right answers out of 12.",
        "Winters 2018 to 2026: 5 right answers out of 9. The dry winters of 2022, 2023 and 2024 were all missed.",
      ], after: "Simply saying \"a dry winter is as likely as usual\" would have done better." },
      { h: "What this test does not say", p: [
        "It does not say that seasonal forecasts are useless. We tested one model, one region, one question. When we use the model's probabilities instead of a yes or no, the result is not clearly bad: it is too uncertain to conclude. And 21 winters is still a small number.",
        "It says something narrower, and that is enough for us: we do not have evidence strong enough to back someone's money with it.",
      ] },
    ],
    changed: { h: "What we changed", items: [
      { b: "The price comes from the past, not from a forecast.", d: "We count how many times drought has happened, and we publish the calculation." },
      { b: "Sign-ups would close one month before the season.", d: "Nobody could join the pool while already seeing the drought coming." },
      { b: "This lead is closed.", d: "We will not look for a thirtieth slice." },
    ] },
    check: {
      h: "Check for yourself", before: "Everything is public:",
      links: [{ text: "the decision note", href: NOTE }, { text: "the result winter by winter", href: RESULT }, { text: "the test program", href: SCRIPT }],
      after: "To redo everything from the start, you need a free Copernicus account to download the forecasts.",
      error: "See a mistake?", errorLink: "Tell us",
      errorAfter: "A mistake found today costs less than a promise broken tomorrow.",
    },
    note: "Aratea is a research project. Nothing is for sale, no real money moves, and this is not insurance.",
  },
};

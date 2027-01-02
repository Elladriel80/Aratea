import type { Locale } from "@/lib/i18n";

/** Textes de la page d'accueil, blocs et schémas animés compris. */
const en = {
  eyebrow: "Climate risk DAO · Simulation phase, no real money",
  titleA: "Climate risk, shared",
  titleB: "by the businesses that face it.",
  lede: "One extreme season can erase a year of results. Aratea is building a shared protection fund, governed by its members, that releases financial support once a climate event has been measured.",
  cta: "Join the project",
  who: {
    question: "Does this concern my business?",
    title: "For every business whose results depend on the weather.",
    p: "From a family farm to an international group, climate exposure is now a financial risk. Aratea starts with three sectors: agriculture, construction and outdoor tourism.",
    today: { h: "In the model today", p: "Drought · Excess rain" },
    next: { h: "To be studied next", p: "Frost · Heat waves · Storms" },
    note: "A hazard is added only when public data can measure it and link it to actual losses.",
  },
  money: {
    question: "How is a business protected?",
    title: "Capital in, support out, accounts open.",
    p: "Contributions and loans build the fund's capital. Members set the maximum the fund may commit before each season. As capital grows, so does the amount it can protect.",
    rules: [
      { h: "Members come first", p: "Support to affected members is paid before any loan is repaid." },
      { h: "Never beyond the fund", p: "If capital falls short, every affected member receives the same share of the planned support." },
      { h: "Every movement visible", p: "Contributions, loans and payments are recorded in a public ledger that anyone can check." },
    ],
  },
  dao: {
    question: "What is a DAO, and who decides?",
    title: "A DAO: an organisation run by its members, under rules nobody can bend.",
    p: "DAO stands for decentralised autonomous organisation. There is no head office deciding case by case. Members vote on the rules, then software applies them exactly as voted, on a public ledger called a blockchain.",
    columns: [
      { h: "Members vote, before the season", items: ["The threshold that triggers support", "The level of contributions", "The regions covered", "The maximum total protected", "The interest rate on loans", "The review period before payment"] },
      { h: "The rules apply on their own", items: ["Measuring the event", "Calculating the support", "Paying affected members", "Paying everyone the same share if capital falls short"] },
      { h: "Nobody can", items: ["Change the rules mid-season", "Refuse a payment that is due", "Commit more than members voted"] },
    ],
    weights: { h: "How votes are weighted", p: "Influence follows commitment: contributions paid, capital lent and time given to the project. The exact formula is being written and will be published before the first vote." },
  },
  insurance: {
    question: "How is this different from insurance?",
    title: "A complement to insurance, built on different principles.",
    columns: ["Insurance", "Aratea"],
    rows: [
      ["Who decides", "The insurer, under its contract", "The members, by vote, before the season"],
      ["What triggers payment", "A claim, often with an assessment", "A measured climate event, with no claim to file"],
      ["What is paid", "What the contract guarantees", "The planned support, within the fund's capital"],
      ["Who sees the accounts", "The company and its regulator", "Everyone, at any time"],
    ],
    note: "The support follows the measured event, not an assessment of your damage. It can be higher or lower than your actual loss.",
  },
  game: {
    question: "How do you know it works?",
    title: "Farm for Real, our simulation tool.",
    p: "Before any real money, our assumptions must be tested. Farm for Real is a farm management simulation built on real weather and market data. Participants run a farm, choose whether to protect it and live with the result.",
    learn: { h: "What it helps us learn", items: ["Which level of contribution do managers accept?", "How do they decide after a bad year?", "Does the fund hold when several regions are hit together?"] },
    note: "Decisions are used for research only with the participant's consent.",
    button: "Farm for Real: not open yet",
  },
  stages: {
    question: "Where does the project stand, and what can I do?",
    title: "Three stages. Real money comes last.",
    steps: [
      { when: "Now", h: "Simulation", p: "Simulated businesses, measured weather. We test when the fund holds and when it does not.", link: "See our tests" },
      { when: "Next", h: "Trial season", p: "Real participants vote and decide, with fictional money." },
      { when: "Later", h: "Real money", p: "Only if the trial is conclusive and the legal framework is settled." },
    ],
    call: "Is your business exposed to the climate? Help us shape the trial season.",
  },
  schemas: {
    region: { title: "One region is hit, the whole group responds", steps: [
      "Businesses in several regions build a common fund.",
      "A climate event hits one region.",
      "The fund supports the affected businesses.",
      "They are ready for the next season.",
    ] },
    flows: { title: "How money moves", steps: [
      "Members pay contributions before the season.",
      "In the first years, loans can strengthen the fund.",
      "After an event, affected members are paid first.",
      "Loans are repaid afterwards.",
      "If capital falls short, everyone receives the same share.",
    ] },
    vote: { title: "From proposal to rule", steps: [
      "A setting is proposed for the coming season.",
      "Each vote is weighted by contributions, capital lent and time given.",
      "Votes are counted in public.",
      "The rule is locked until the end of the season.",
    ] },
    payment: { title: "From weather event to payment", steps: [
      "The weather is measured all season by a public source. Here, a drought.",
      "The measurement crosses the threshold set by vote.",
      "A review period lets anyone check the calculation.",
      "The payment is released, with no claim to file.",
    ] },
  },
  words: { fund: "Fund", members: "Members", lenders: "Lenders", hit: "Affected members", same: "Same share for all", paid: "paid", region: "Region hit", setting: "Trigger threshold", proposal: "Proposal", locked: "Locked for the season", contr: "Contributions", cap: "Capital lent", time: "Time given", yes: "For", no: "Against", normal: "Usual conditions", thr: "Threshold", meas: "Measured", review: "Review", pay: "Payment released", start: "Start of season", play: "Play", pause: "Pause", illu: "Illustration, not a forecast.", step: "Step" },
};

export type HomeText = typeof en;

const fr: HomeText = {
  eyebrow: "DAO du risque climatique · Phase de simulation, aucun argent réel",
  titleA: "Le risque climatique, partagé",
  titleB: "par les entreprises qui y font face.",
  lede: "Une seule saison extrême peut effacer une année de résultat. Aratea construit un fonds de protection commun, gouverné par ses membres, qui débloque un soutien financier dès que l'événement climatique est mesuré.",
  cta: "Rejoindre le projet",
  who: {
    question: "Mon entreprise est-elle concernée ?",
    title: "Pour toute entreprise dont le résultat dépend de la météo.",
    p: "De l'exploitation familiale au groupe international, l'exposition au climat est devenue un risque financier. Aratea commence par trois secteurs : l'agriculture, la construction et le tourisme de plein air.",
    today: { h: "Dans le modèle aujourd'hui", p: "Sécheresse · Excès de pluie" },
    next: { h: "À étudier ensuite", p: "Gel · Canicule · Tempête" },
    note: "Un aléa n'est ajouté que si des données publiques permettent de le mesurer et de le relier à de vraies pertes.",
  },
  money: {
    question: "Comment une entreprise est-elle protégée ?",
    title: "Du capital qui entre, un soutien qui sort, des comptes ouverts.",
    p: "Les cotisations et les prêts forment le capital du fonds. Avant chaque saison, les membres fixent le montant maximum que le fonds peut engager. Plus le capital grandit, plus le fonds peut protéger des montants importants.",
    rules: [
      { h: "Les membres d'abord", p: "Le soutien aux membres touchés est versé avant tout remboursement de prêt." },
      { h: "Jamais au-delà du fonds", p: "Si le capital ne suffit pas, chaque membre touché reçoit la même part du soutien prévu." },
      { h: "Chaque mouvement visible", p: "Cotisations, prêts et versements sont inscrits dans un registre public que chacun peut vérifier." },
    ],
  },
  dao: {
    question: "Qu'est-ce qu'une DAO, et qui décide ?",
    title: "Une DAO : une organisation dirigée par ses membres, avec des règles que personne ne peut contourner.",
    p: "DAO signifie organisation autonome décentralisée. Aucun siège ne décide au cas par cas. Les membres votent les règles, puis un programme les applique exactement comme elles ont été votées, sur un registre public appelé blockchain.",
    columns: [
      { h: "Les membres votent, avant la saison", items: ["Le seuil qui déclenche le soutien", "Le niveau des cotisations", "Les régions couvertes", "Le montant total protégé, au maximum", "Le taux d'intérêt des prêts", "Le délai de contrôle avant versement"] },
      { h: "Les règles s'appliquent seules", items: ["Mesurer l'événement", "Calculer le soutien", "Verser aux membres touchés", "Verser la même part à chacun si le capital manque"] },
      { h: "Personne ne peut", items: ["Changer les règles en cours de saison", "Refuser un versement dû", "Engager plus que ce que les membres ont voté"] },
    ],
    weights: { h: "Comment les voix sont pondérées", p: "L'influence suit l'engagement : cotisations versées, capital prêté et temps donné au projet. La formule exacte est en cours d'écriture. Elle sera publiée avant le premier vote." },
  },
  insurance: {
    question: "Quelle différence avec une assurance ?",
    title: "Un complément à l'assurance, fondé sur d'autres principes.",
    columns: ["Assurance", "Aratea"],
    rows: [
      ["Qui décide", "L'assureur, selon son contrat", "Les membres, par un vote, avant la saison"],
      ["Ce qui déclenche le versement", "Une déclaration, souvent une expertise", "Un événement climatique mesuré, sans dossier à remplir"],
      ["Ce qui est versé", "Ce que le contrat garantit", "Le soutien prévu, dans la limite du capital du fonds"],
      ["Qui voit les comptes", "La compagnie et son autorité de contrôle", "Tout le monde, à tout moment"],
    ],
    note: "Le soutien suit l'événement mesuré, pas une expertise de vos dégâts. Il peut être supérieur ou inférieur à votre perte réelle.",
  },
  game: {
    question: "Comment savez-vous que cela marche ?",
    title: "Farm for Real, notre outil de simulation.",
    p: "Avant tout argent réel, nos hypothèses doivent être testées. Farm for Real est une simulation de gestion agricole, construite sur de vraies données de météo et de marché. Les participants dirigent une ferme, choisissent de la protéger ou non, et vivent avec le résultat.",
    learn: { h: "Ce qu'elle nous apprend", items: ["Quel niveau de cotisation un dirigeant accepte-t-il ?", "Comment décide-t-il après une mauvaise année ?", "Le fonds tient-il quand plusieurs régions sont touchées ensemble ?"] },
    note: "Les décisions ne servent à la recherche qu'avec l'accord du participant.",
    button: "Farm for Real : pas encore ouvert",
  },
  stages: {
    question: "Où en est le projet, et que puis-je faire ?",
    title: "Trois étapes. L'argent réel vient en dernier.",
    steps: [
      { when: "Maintenant", h: "Simulation", p: "Des entreprises simulées, une météo mesurée. Nous testons quand le fonds tient, et quand il ne tient pas.", link: "Voir nos essais" },
      { when: "Ensuite", h: "Saison d'essai", p: "De vrais participants votent et décident, avec de l'argent fictif." },
      { when: "Plus tard", h: "Argent réel", p: "Seulement si l'essai est concluant et si le cadre juridique est réglé." },
    ],
    call: "Votre entreprise est exposée au climat ? Aidez-nous à construire la saison d'essai.",
  },
  schemas: {
    region: { title: "Une région est touchée, tout le groupe répond", steps: [
      "Des entreprises de plusieurs régions constituent un fonds commun.",
      "Un événement climatique touche une région.",
      "Le fonds soutient les entreprises touchées.",
      "Elles sont prêtes pour la saison suivante.",
    ] },
    flows: { title: "Comment l'argent circule", steps: [
      "Les membres versent leurs cotisations avant la saison.",
      "Les premières années, des prêts peuvent renforcer le fonds.",
      "Après un événement, les membres touchés sont payés en premier.",
      "Les prêts sont remboursés ensuite.",
      "Si le capital manque, chacun reçoit la même part.",
    ] },
    vote: { title: "De la proposition à la règle", steps: [
      "Un réglage est proposé pour la saison à venir.",
      "Chaque voix est pondérée par les cotisations, le capital prêté et le temps donné.",
      "Les voix sont comptées en public.",
      "La règle est verrouillée jusqu'à la fin de la saison.",
    ] },
    payment: { title: "De l'événement au versement", steps: [
      "La météo est mesurée toute la saison par une source publique. Ici, une sécheresse.",
      "La mesure franchit le seuil fixé par le vote.",
      "Un délai de contrôle permet à chacun de vérifier le calcul.",
      "Le versement part, sans dossier à remplir.",
    ] },
  },
  words: { fund: "Fonds", members: "Membres", lenders: "Prêteurs", hit: "Membres touchés", same: "Même part pour tous", paid: "versé", region: "Région touchée", setting: "Seuil de déclenchement", proposal: "Proposition", locked: "Verrouillée pour la saison", contr: "Cotisations", cap: "Capital prêté", time: "Temps donné", yes: "Pour", no: "Contre", normal: "Conditions habituelles", thr: "Seuil", meas: "Mesurée", review: "Contrôle", pay: "Versement parti", start: "Début de saison", play: "Lire", pause: "Pause", illu: "Illustration, pas une prévision.", step: "Étape" },
};

export const home: Record<Locale, HomeText> = { en, fr };

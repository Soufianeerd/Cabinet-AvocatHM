/**
 * PARCOURS — sources : CV et profil LinkedIn de Me Hager Mansouri.
 * Deux frises : expériences professionnelles et formation.
 * Ajouter une étape = ajouter un objet { period, title, place, detail? }.
 */
export const experiences = [
  { period: "Depuis décembre 2026", title: "Avocate au Barreau de Lyon", place: "Cabinet MANSOURI Avocat, Lyon", highlight: true },
  {
    period: "Mars – sept. 2026",
    title: "Contentieux commercial et droit des sociétés",
    place: "ALLARD NEKAA & Associés, Lyon",
    detail: "Dossiers de contentieux commercial et rédaction de conclusions ; statuts, procès-verbaux d'assemblées et actes de gestion courante ; consultations pour des clients professionnels.",
  },
  {
    period: "Sept. 2025 – mars 2026",
    title: "Droit des affaires et arbitrage commercial international",
    place: "SCP Gartoua & Mossadek, Casablanca",
    detail: "Analyse et mise en conformité de contrats commerciaux ; dossiers d'arbitrage international : clauses compromissoires, mémoires, échanges avec les tribunaux arbitraux.",
  },
  {
    period: "Sept. 2025 – mars 2026",
    title: "Arbitrage institutionnel",
    place: "Centre International de Médiation et d'Arbitrage de Casablanca (CIMAC)",
    detail: "Conduite administrative des procédures, travail avec des praticiens de différentes nationalités, veille sur les règlements d'arbitrage.",
  },
  { period: "Févr. – juin 2025", title: "Stage / Alternance en cabinet d'avocat", place: "Cabinet Méniri, Lyon" },
  {
    period: "2023 – 2024",
    title: "Présidente de MH Consulting",
    place: "Accompagnement d'entrepreneurs",
    detail: "Formalités de création, de vie et de radiation des sociétés, démarches INPI et protection des marques.",
  },
  {
    period: "2018 – 2019",
    title: "Actes et procédure commerciale",
    place: "Cabinet de Maître Planès, Lyon",
    detail: "Assignations, conclusions, mises en demeure et synthèses juridiques ; audiences et rendez-vous clients.",
  },
  {
    period: "2017 – 2018",
    title: "Juriste collaboratrice",
    place: "Cabinet de Maître Mossadek, Casablanca",
    detail: "Rédaction d'actes juridiques pour une clientèle d'entreprises ; rendez-vous clients sur des questions contractuelles et commerciales.",
  },
];

export const formation = [
  { period: "Décembre 2026", title: "Prestation de serment", place: "Cour d'appel de Lyon", highlight: true },
  { period: "Septembre 2026", title: "CAPA", place: "EDARA — École des Avocats Région Rhône-Alpes" },
  { period: "2023 – 2024", title: "CRFPA", place: "Université Grenoble Alpes" },
  { period: "2018 – 2019", title: "Master 2 Droit et éthique des affaires", place: "Université Lumière Lyon 2" },
  { period: "2011 – 2012", title: "Master 1 Droit privé / droit public", place: "Université de Lorraine" },
  { period: "2008 – 2011", title: "Licence en droit privé · DU de droit anglais", place: "Université Jean Moulin Lyon 3" },
];

export const engagementsAsso = ["Concours international d'arbitrage (CIAM), Montpellier", "Clinique juridique de l'Université Lyon 3"];

/** Moments de la journée (photos de Lyon) — dans l'ordre du jour. `from` = heure de début (heure de Paris). */
export const moments = [
  { id: "aube", label: "L'aube", place: "Pont sur la Saône", from: 5 },
  { id: "matin", label: "Le matin", place: "Place Bellecour", from: 8 },
  { id: "midi", label: "Le midi", place: "La Part-Dieu", from: 11 },
  { id: "apres-midi", label: "L'après-midi", place: "Rue de la République", from: 14 },
  { id: "debut-soiree", label: "Le début de soirée", place: "Quai Saint-Jean", from: 17 },
  { id: "soiree", label: "La soirée", place: "Place des Terreaux", from: 19 },
  { id: "crepuscule", label: "Le crépuscule", place: "Fourvière", from: 20.5 },
  { id: "nuit", label: "La nuit", place: "Confluence", from: 22 },
];

/** Crédits des photographies (licence Unsplash) — repris dans les mentions légales. */
export const credits = [
  ["Palais de justice historique de Lyon", "Florian K.", "https://unsplash.com/photos/A2IhqSuAlGU"],
  ["Arcades, Casablanca", "nouh loukili", "https://unsplash.com/photos/rhMhCH-AQMs"],
  ["Bibliothèque d'ouvrages anciens", "Thomas Bormans", "https://unsplash.com/photos/IHQHXj3jv6E"],
  ["Plume dorée", "Art Lasovsky", "https://unsplash.com/photos/8XddFc6NkBY"],
  ["Plume et encre", "Aaron Burden", "https://unsplash.com/photos/y02jEX_B0O0"],
  ["Statue de la Justice et sa balance", "Tingey Injury Law Firm", "https://unsplash.com/@tingeyinjurylawfirm"],
  ["Signature d'un contrat", "Unsplash", "https://images.unsplash.com/photo-1450101499163-c8848c66ca85"],
  ["Poignée de main", "Unsplash", "https://images.unsplash.com/photo-1521791136064-7986c2920216"],
];

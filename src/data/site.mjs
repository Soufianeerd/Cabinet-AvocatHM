/**
 * ============================================================
 *  INFORMATIONS DU CABINET — fichier à modifier en priorité
 * ============================================================
 *  Une valeur laissée vide ("") n'est simplement PAS affichée sur le site :
 *  rien n'est inventé, rien de « à compléter » n'apparaît à l'écran.
 *  Dès qu'une valeur est renseignée, elle s'affiche partout où elle sert
 *  (en-tête, contact, pied de page, mentions légales, données Google).
 */
export const site = {
  brand: "Cabinet MANSOURI Avocat",
  /** Thème de couleurs : "vert" (par défaut), "bleu", "rouge" ou "ivoire". */
  theme: "vert",
  /** Adresse définitive du site, sans « / » final (balises Google, sitemap). */
  url: process.env.SITE_URL || "https://avocat-mansouri.com",

  lawyer: {
    fullName: "Me Hager Mansouri",
    firstName: "Hager",
    lastName: "Mansouri",
    role: "Avocate au Barreau de Lyon",
    oath: "Décembre 2026",
    linkedin: "https://www.linkedin.com/in/hager-mansouri-23897932a/",
    /** Photo de Me Mansouri : déposer le fichier dans src/img/ (ex. "hager-mansouri.webp"). Vide = carte monogramme. */
    photo: "hager-mansouri-portrait",
    languages: "Français, arabe, anglais",
  },

  contact: {
    address: "55 rue Édouard Herriot",
    postalCode: "69002",
    city: "Lyon",
    phoneDisplay: "06 98 32 12 93",
    phoneE164: "+33698321293",
    /** E-mail provisoire : remplacer par l'adresse professionnelle (Zimbra) en janvier. */
    email: "mansourihager@gmail.com",
    hours: "", // ex. "Du lundi au vendredi, 9 h – 19 h"
  },

  legal: {
    structure: "", // ex. "Exercice individuel"
    siret: "",
    vat: "",
    insurer: "",
    host: "Netlify, Inc. — 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis — netlify.com",
    webDesigner: "",
    dataRetention: "", // ex. "3 ans à compter du dernier contact"
  },

  fees: {
    hourlyRate: "", // ex. "200 € HT"
    firstMeeting: "", // ex. "Premier échange téléphonique de 15 minutes offert"
    legalAid: "",
  },

  /** Bouton « Prendre RDV » : formulaire du site par défaut, ou lien externe (Calendly, Cal.com…)
   *  défini dans la variable d'environnement Netlify RDV_URL — aucune autre modification nécessaire. */
  rdvUrl: process.env.RDV_URL || "/#contact",
  get rdvAttrs() { return /^https?:/.test(this.rdvUrl) ? ' target="_blank" rel="noopener"' : ""; },

  /** Témoignages : section + onglet du menu. Interrupteur en 1 clic (true / false).
   *  Les avis eux-mêmes sont dans src/data/temoignages.mjs (uniquement des avis réels). */
  showTestimonials: true,
  /** Lien de la fiche Google (avis) : variable Netlify REVIEWS_URL ou valeur ici.
   *  Vide : le bouton mène à la recherche Google du cabinet. */
  reviewsUrl: process.env.REVIEWS_URL || "",

  batonnier: {
    name: "Bâtonnier de l'Ordre des avocats du Barreau de Lyon",
    url: "https://www.barreaulyon.com",
  },

  mediator: {
    name: "Médiateur national de la consommation de la profession d'avocat",
    address: "180 boulevard Haussmann, 75008 Paris",
    url: "https://mediateur-consommation-avocat.fr",
  },
};

/** Vrai si une valeur a été renseignée. */
export const has = (v) => typeof v === "string" && v.trim() !== "";

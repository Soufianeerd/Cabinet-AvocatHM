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
  brand: "Cabinet HM",
  /** Adresse définitive du site, sans « / » final (balises Google, sitemap). */
  url: process.env.SITE_URL || process.env.URL || "https://cabinet-hm.netlify.app",

  lawyer: {
    fullName: "Me Hager Mansouri",
    firstName: "Hager",
    lastName: "Mansouri",
    role: "Avocate au Barreau de Lyon",
    oath: "Décembre 2026",
    linkedin: "https://www.linkedin.com/in/hager-mansouri-23897932a/",
    /** Photo de Me Mansouri : déposer le fichier dans src/img/ (ex. "hager-mansouri.webp"). Vide = carte monogramme. */
    photo: "hager-mansouri-portrait",
    cutout: "hager-mansouri-detour", // photo détourée utilisée en ouverture du site
    languages: "Français, arabe, anglais",
  },

  contact: {
    address: "", // ex. "12 rue de la République"
    postalCode: "",
    city: "Lyon",
    phoneDisplay: "", // ex. "04 78 00 00 00"
    phoneE164: "", // ex. "+33478000000"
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

  mediator: {
    name: "Médiateur national de la consommation de la profession d'avocat",
    address: "180 boulevard Haussmann, 75008 Paris",
    url: "https://mediateur-consommation-avocat.fr",
  },
};

/** Vrai si une valeur a été renseignée. */
export const has = (v) => typeof v === "string" && v.trim() !== "";

/**
 * ============================================================
 *  FORMULAIRE DE CONTACT — Netlify Forms
 * ============================================================
 *  - Netlify détecte ce formulaire au déploiement grâce à data-netlify="true".
 *  - Chaque demande arrive dans Netlify (onglet Forms) et est envoyée par e-mail
 *    à l'adresse choisie dans : Netlify > Project configuration > Notifications >
 *    Emails and webhooks > Form submission notifications (voir README).
 *  - Anti-spam : champ piège « bot-field » + filtre Akismet intégré à Netlify.
 *  - Sans JavaScript, le formulaire s'envoie normalement et mène à /merci/.
 *  - Avec JavaScript (js/main.js, partie FORMULAIRE) : validation en direct,
 *    envoi sans rechargement et message de confirmation.
 */
/** Pastilles cliquables (boutons radio stylés) : l'internaute clique, il n'a presque rien à taper. */
export const OBJETS = ["Renseignements généraux", "Rendez-vous urgent", "Création / structuration d'entreprise", "Litige / contentieux", "Autre"];
export const DOMAINES = ["Droit des sociétés", "Contentieux commercial", "Recouvrement", "Arbitrage & médiation", "Franco-marocain", "Je ne sais pas encore"];

const field = (id, label, input, { hint = "", req = true } = {}) => `
  <div class="field" data-field="${id}">
    <label for="f-${id}">${label}${req ? ' <span aria-hidden="true">*</span>' : ' <span class="opt">(facultatif)</span>'}</label>
    ${input}
    ${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ""}
    <p class="err" id="${id}-err" hidden></p>
  </div>`;

/** Groupe de pastilles : un vrai groupe de boutons radio (clavier : flèches), présenté comme des puces cliquables. */
const chips = (id, legend, options, { req = true } = {}) => `
  <fieldset class="field chips-field" data-field="${id}">
    <legend id="${id}-legend">${legend}${req ? ' <span aria-hidden="true">*</span>' : ' <span class="opt">(facultatif)</span>'}</legend>
    <div class="chips" role="radiogroup" aria-labelledby="${id}-legend"${req ? ' aria-required="true"' : ""} data-chips="${id}">
      ${options.map((o, i) => `<label class="chip"><input type="radio" name="${id}" value="${o}" id="f-${id}${i ? `-${i}` : ""}"${req && !i ? " required" : ""}><span>${o}</span></label>`).join("")}
    </div>
    <p class="err" id="${id}-err" hidden></p>
  </fieldset>`;

export const CRENEAUX = ["Matin (9 h – 12 h)", "Midi (12 h – 14 h)", "Après-midi (14 h – 17 h)", "Fin de journée (17 h – 19 h)"];

/** Formulaire en 3 courtes étapes (une colonne, une question à la fois, progression visible).
 *  Sans JavaScript, les 3 étapes s'affichent l'une sous l'autre et le formulaire reste utilisable. */
export function contactForm() {
  const nav = (n, last = false) => `
    <div class="step-nav">
      ${n > 1 ? `<button type="button" class="btn-back" data-prev>← Précédent</button>` : "<span></span>"}
      ${last
        ? `<button class="btn btn-brass btn-submit" type="submit" data-magnetic><span data-submit-label>Envoyer ma demande</span><svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>`
        : `<button type="button" class="btn btn-dark btn-next" data-next><span>Continuer</span><svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>`}
    </div>`;
  return `
<form name="contact" method="POST" action="/merci/" data-netlify="true" netlify-honeypot="bot-field" class="form" novalidate data-form>
  <input type="hidden" name="form-name" value="contact">
  <p class="hidden-field" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
  <div class="form-head">
    <h3>Votre demande en 3 étapes</h3>
    <ol class="form-progress" data-progress>
      <li class="is-current" aria-current="step"><span>1</span> Votre besoin</li>
      <li><span>2</span> Vos coordonnées</li>
      <li><span>3</span> Votre rendez-vous</li>
    </ol>
  </div>
  <div class="form-summary" tabindex="-1" role="alert" hidden data-summary></div>
  <p class="sr-only" aria-live="polite" data-live></p>

  <fieldset class="form-step" data-step="1">
    <legend class="sr-only">Étape 1 sur 3 : votre besoin</legend>
    ${chips("objet", "Objet de votre demande", OBJETS)}
    ${chips("domaine", "Domaine concerné", DOMAINES, { req: false })}
    ${nav(1)}
  </fieldset>

  <fieldset class="form-step" data-step="2">
    <legend class="sr-only">Étape 2 sur 3 : vos coordonnées</legend>
    ${field("nom", "Nom et prénom", `<input id="f-nom" name="nom" autocomplete="name" required maxlength="120">`)}
    ${field("email", "E-mail", `<input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" required>`)}
    ${field("telephone", "Téléphone", `<input id="f-telephone" name="telephone" type="tel" inputmode="tel" autocomplete="tel" required>`, { hint: "Me Mansouri vous rappelle personnellement à ce numéro." })}
    ${nav(2)}
  </fieldset>

  <fieldset class="form-step" data-step="3">
    <legend class="sr-only">Étape 3 sur 3 : votre rendez-vous</legend>
    ${field("date_souhaitee", "Jour souhaité", `<input id="f-date_souhaitee" name="date_souhaitee" type="date" data-date-min>`, { req: false })}
    ${chips("creneau", "Moment de la journée", CRENEAUX, { req: false })}
    ${field("message", "Votre situation en quelques mots", `<textarea id="f-message" name="message" rows="3" maxlength="5000"></textarea>`, { req: false })}
    <div class="field field-check" data-field="consentement">
      <div class="check">
        <input id="f-consentement" name="consentement" type="checkbox" value="oui" required>
        <label for="f-consentement">J'accepte que ces informations soient utilisées par le Cabinet MANSOURI Avocat pour répondre à ma demande, comme décrit dans la <a href="/confidentialite/">politique de confidentialité</a>. <span aria-hidden="true">*</span></label>
      </div>
      <p class="err" id="consentement-err" hidden></p>
    </div>
    <p class="form-status" role="status" data-status></p>
    ${nav(3, true)}
    <p class="form-reassure">Le cabinet vous recontacte pour confirmer le rendez-vous. Vos informations restent confidentielles.</p>
  </fieldset>
</form>
<div class="form-done" tabindex="-1" hidden data-done>
  <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
  <h3>Votre demande a bien été envoyée</h3>
  <p>Merci. Me Mansouri a bien reçu votre demande et vous rappellera directement.</p>
  <div data-cal hidden>
    <div class="cal-add"><a class="btn btn-brass" data-cal-google target="_blank" rel="noopener">Ajouter à Google Agenda<span class="sr-only"> (nouvel onglet)</span></a><a class="btn btn-dark" data-cal-ics>Apple, Outlook (.ics)</a></div>
    <p class="cal-note">Créneau noté comme « à confirmer » : le cabinet vous confirmera l'horaire.</p>
  </div>
  <button type="button" class="link-arrow" data-again>Envoyer une autre demande</button>
</div>`;
}

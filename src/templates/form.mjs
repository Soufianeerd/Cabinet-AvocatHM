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

export function contactForm() {
  return `
<form name="contact" method="POST" action="/merci/" data-netlify="true" netlify-honeypot="bot-field" class="form" novalidate data-form>
  <input type="hidden" name="form-name" value="contact">
  <p class="hidden-field" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
  <div class="form-head">
    <h3>Votre demande en quelques clics</h3>
    <p>Les champs marqués d'un astérisque (<span aria-hidden="true">*</span><span class="sr-only">astérisque</span>) sont obligatoires.</p>
  </div>
  <div class="form-summary" tabindex="-1" role="alert" hidden data-summary></div>
  ${chips("objet", "Objet de votre demande", OBJETS)}
  ${chips("domaine", "Domaine concerné", DOMAINES, { req: false })}
  <div class="form-row form-row-3">
    ${field("nom", "Nom et prénom", `<input id="f-nom" name="nom" autocomplete="name" required maxlength="120">`)}
    ${field("email", "E-mail", `<input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" required>`)}
    ${field("telephone", "Téléphone", `<input id="f-telephone" name="telephone" type="tel" inputmode="tel" autocomplete="tel" required>`)}
  </div>
  <div class="form-row form-row-msg">
    ${field("message", "Message", `<textarea id="f-message" name="message" rows="3" maxlength="5000" placeholder="Quelques mots sur votre situation, si vous le souhaitez."></textarea>`, { req: false })}
    ${field("date_souhaitee", "Rendez-vous souhaité le", `<input id="f-date_souhaitee" name="date_souhaitee" type="date" data-date-min>`, { req: false })}
    ${field("heure_souhaitee", "Vers", `<select id="f-heure_souhaitee" name="heure_souhaitee"><option value="">Indifférent</option><option value="09:00">09 h 00</option><option value="09:30">09 h 30</option><option value="10:00">10 h 00</option><option value="10:30">10 h 30</option><option value="11:00">11 h 00</option><option value="11:30">11 h 30</option><option value="12:00">12 h 00</option><option value="12:30">12 h 30</option><option value="13:00">13 h 00</option><option value="13:30">13 h 30</option><option value="14:00">14 h 00</option><option value="14:30">14 h 30</option><option value="15:00">15 h 00</option><option value="15:30">15 h 30</option><option value="16:00">16 h 00</option><option value="16:30">16 h 30</option><option value="17:00">17 h 00</option><option value="17:30">17 h 30</option><option value="18:00">18 h 00</option></select>`, { req: false })}
  </div>
  <div class="sr-only" aria-live="polite" data-live></div>
  <p class="form-status" role="status" data-status></p>
  <div class="form-end">
  <div class="field field-check" data-field="consentement">
    <div class="check">
      <input id="f-consentement" name="consentement" type="checkbox" value="oui" required>
      <label for="f-consentement">J'accepte que ces informations soient utilisées par le Cabinet MANSOURI Avocat pour répondre à ma demande, comme décrit dans la <a href="/confidentialite/">politique de confidentialité</a>. <span aria-hidden="true">*</span></label>
    </div>
    <p class="err" id="consentement-err" hidden></p>
  </div>
  <div class="form-foot">
    <button class="btn btn-brass btn-submit" type="submit" data-magnetic><span data-submit-label>Envoyer ma demande</span><svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
  </div>
  </div>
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

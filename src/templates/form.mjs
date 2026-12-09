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
const OBJETS = ["Renseignement", "Rendez-vous", "Urgence", "Autre"];
const DOMAINES = [
  "Droit des sociétés",
  "Contrats et droit commercial",
  "Contentieux commercial et recouvrement",
  "Arbitrage et médiation commerciale",
  "Autre / je ne sais pas",
];

const field = (id, label, input, { hint = "", req = true } = {}) => `
  <div class="field" data-field="${id}">
    <label for="f-${id}">${label}${req ? ' <span aria-hidden="true">*</span>' : ' <span class="opt">(facultatif)</span>'}</label>
    ${input}
    ${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ""}
    <p class="err" id="${id}-err" hidden></p>
  </div>`;

export function contactForm() {
  return `
<form name="contact" method="POST" action="/merci/" data-netlify="true" netlify-honeypot="bot-field" class="form" novalidate data-form>
  <input type="hidden" name="form-name" value="contact">
  <p class="hidden-field" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
  <div class="form-head">
    <h3>Formulaire de contact</h3>
    <p>Les champs marqués d'un astérisque (<span aria-hidden="true">*</span><span class="sr-only">astérisque</span>) sont obligatoires.</p>
  </div>
  <div class="form-summary" tabindex="-1" role="alert" hidden data-summary></div>
  <div class="form-row">
    ${field("nom", "Nom et prénom", `<input id="f-nom" name="nom" autocomplete="name" required maxlength="120">`)}
    ${field("email", "E-mail", `<input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="email-hint">`, { hint: "Exemple : nom@domaine.fr" })}
  </div>
  <div class="form-row form-row-3">
    ${field("telephone", "Téléphone", `<input id="f-telephone" name="telephone" type="tel" inputmode="tel" autocomplete="tel">`, { req: false })}
    ${field("objet", "Objet", `<select id="f-objet" name="objet" required><option value="">Choisir…</option>${OBJETS.map((o) => `<option>${o}</option>`).join("")}</select>`)}
    ${field("domaine", "Domaine", `<select id="f-domaine" name="domaine"><option value="">Choisir…</option>${DOMAINES.map((o) => `<option>${o}</option>`).join("")}</select>`, { req: false })}
  </div>
  ${field("message", "Votre message", `<textarea id="f-message" name="message" rows="3" required maxlength="5000" aria-describedby="message-hint"></textarea>`, {
    hint: "La situation, l'échéance éventuelle, vos attentes (20 caractères minimum).",
  })}
  <div class="field field-check" data-field="consentement">
    <div class="check">
      <input id="f-consentement" name="consentement" type="checkbox" value="oui" required>
      <label for="f-consentement">J'accepte que ces informations soient utilisées par le Cabinet HM pour répondre à ma demande, comme décrit dans la <a href="/confidentialite/">politique de confidentialité</a>. <span aria-hidden="true">*</span></label>
    </div>
    <p class="err" id="consentement-err" hidden></p>
  </div>
  <div class="sr-only" aria-live="polite" data-live></div>
  <p class="form-status" role="status" data-status></p>
  <div class="form-foot">
    <p class="form-warn">N'envoyez aucune pièce ni information sensible par ce formulaire.</p>
    <button class="btn btn-brass btn-submit" type="submit" data-magnetic><span data-submit-label>Envoyer ma demande</span><svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
  </div>
</form>
<div class="form-done" tabindex="-1" hidden data-done>
  <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
  <h3>Votre demande a bien été envoyée</h3>
  <p>Merci. Me Mansouri a reçu votre message et vous répondra dans les meilleurs délais.</p>
  <button type="button" class="link-arrow" data-again>Envoyer une autre demande</button>
</div>`;
}

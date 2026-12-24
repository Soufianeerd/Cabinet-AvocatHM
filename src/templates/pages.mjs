/**
 * ============================================================
 *  PAGES INTÉRIEURES
 *  1. Page d'une expertise   4. Mentions légales
 *  2. Liste des actualités    5. Confidentialité / Cookies
 *  3. Article                 6. Merci / 404
 * ============================================================
 */
import { site, has } from "../data/site.mjs";
import { expertises } from "../data/expertises.mjs";
import { credits } from "../data/parcours.mjs";
import { esc, img, page, pageHero } from "./partials.mjs";

const arrow = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
const ctaBand = (t = "Un premier échange ?", d = "Décrivez votre situation en quelques lignes : le cabinet vous indique comment il peut vous aider.") => `
<section class="cta-band">
  <div class="wrap cta-band-in" data-reveal>
    <h2 class="h2">${esc(t)}</h2><p>${esc(d)}</p>
    <a class="btn btn-brass" href="/#contact" data-magnetic><span>Prendre RDV</span>${arrow}</a>
  </div>
</section>`;

/* ---------- 1. EXPERTISE ---------- */
export function expertisePage(e) {
  const i = expertises.indexOf(e);
  const next = expertises[(i + 1) % expertises.length];
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: e.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${e.title} — avocat à Lyon`,
      serviceType: e.title,
      provider: { "@id": `${site.url}/#cabinet` },
      areaServed: { "@type": "City", name: "Lyon" },
      url: `${site.url}/expertises/${e.slug}/`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${site.url}/` },
        { "@type": "ListItem", position: 2, name: "Expertises", item: `${site.url}/#expertises` },
        { "@type": "ListItem", position: 3, name: e.title, item: `${site.url}/expertises/${e.slug}/` },
      ],
    },
  ];
  const body = `
${pageHero({
  kicker: `Expertise 0${i + 1} / 04`,
  title: `${esc(e.title)} <em>avocate à Lyon</em>`,
  intro: e.benefit,
  image: e.image,
  crumbs: [{ href: "/", label: "Accueil" }, { href: "/#expertises", label: "Expertises" }, { label: e.title }],
})}
<section class="exp-detail">
  <div class="wrap exp-detail-grid">
    <div>
      <div class="exp-intro-text">${e.intro.map((p, k) => `<p${k === 0 ? ' class="lead"' : ""} data-reveal>${esc(p)}</p>`).join("")}</div>
      <h2 class="h3" data-reveal>Ce que le cabinet fait pour vous</h2>
      <ul class="services">${e.services.map((s, k) => `<li data-reveal><span>${String(k + 1).padStart(2, "0")}</span>${esc(s)}</li>`).join("")}</ul>
      <p class="for-whom" data-reveal><strong>Pour qui ?</strong> ${esc(e.forWhom)}</p>
      <h2 class="h3" data-reveal>Questions fréquentes</h2>
      <div class="faq">${e.faq
        .map(
          (f) => `<details data-reveal><summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary><div class="faq-a"><p>${esc(f.a)}</p></div></details>`,
        )
        .join("")}</div>
      <p class="small">Ces réponses sont des informations générales. Elles ne remplacent pas l'analyse de votre situation.</p>
    </div>
    <aside class="exp-aside" aria-label="Prendre contact">
      <div class="aside-card">
        <h2>Un premier échange ?</h2>
        <p>Décrivez votre situation : le cabinet vous indique comment il peut vous aider.</p>
        <a class="btn btn-brass" href="/#contact"><span>Prendre RDV</span>${arrow}</a>
      </div>
      <nav class="aside-nav" aria-label="Autres domaines"><h2>Autres domaines</h2><ul>${expertises
        .filter((x) => x !== e)
        .map((x) => `<li><a href="/expertises/${x.slug}/">${esc(x.title)} ${arrow}</a></li>`)
        .join("")}</ul></nav>
    </aside>
  </div>
</section>
<a class="next-exp" href="/expertises/${next.slug}/">
  <div class="next-bg">${img(next.image, "", { sizes: "100vw" })}</div>
  <div class="wrap"><span>Expertise suivante</span><strong>${esc(next.title)} ${arrow}</strong></div>
</a>`;
  return page({
    title: e.seoTitle,
    description: e.seoDescription,
    pathname: `/expertises/${e.slug}/`,
    heroImage: e.image,
    jsonld: ld,
    body,
  });
}

/* ---------- 2. ACTUALITÉS ---------- */
export function newsPage(articles) {
  const body = `
${pageHero({
  kicker: "Actualités",
  title: "Comprendre <em>le droit des affaires</em>",
  intro: "Des repères clairs pour les dirigeants et les entrepreneurs.",
  crumbs: [{ href: "/", label: "Accueil" }, { label: "Actualités" }],
})}
<section class="news news-page"><div class="wrap">
  ${
    articles.length
      ? `<ul class="news-grid">${articles
          .map(
            (a) => `<li><article class="news-card">
        <div class="news-img">${img(a.image, "", { sizes: "(min-width: 960px) 30vw, 90vw" })}</div>
        <p class="news-meta">${esc(a.category)} · <time datetime="${a.date}">${a.dateLabel}</time> · ${a.minutes} min${a.draft ? ' · <span class="tag">En relecture</span>' : ""}</p>
        <h2><a class="stretched" href="/actualites/${a.slug}/">${esc(a.title)}</a></h2>
        <p>${esc(a.excerpt)}</p></article></li>`,
          )
          .join("")}</ul>`
      : `<p class="lead">Les premiers articles du cabinet seront publiés prochainement.</p>`
  }
</div></section>${ctaBand()}`;
  return page({
    title: "Actualités du droit des affaires",
    description: "Articles du Cabinet MANSOURI Avocat, avocate à Lyon : droit des sociétés, contrats, contentieux commercial, arbitrage et médiation.",
    pathname: "/actualites/",
    body,
  });
}

/* ---------- 3. ARTICLE ---------- */
export function articlePage(a) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    inLanguage: "fr-FR",
    author: { "@id": `${site.url}/#avocate` },
    publisher: { "@id": `${site.url}/#cabinet` },
    mainEntityOfPage: `${site.url}/actualites/${a.slug}/`,
  };
  const body = `
${pageHero({
  kicker: a.category,
  title: esc(a.title),
  image: a.image,
  crumbs: [{ href: "/", label: "Accueil" }, { href: "/actualites/", label: "Actualités" }, { label: a.title }],
})}
<article class="article"><div class="wrap-narrow">
  <p class="article-meta"><time datetime="${a.date}">${a.dateLabel}</time> · ${a.minutes} min de lecture · ${esc(site.lawyer.fullName)}${a.draft ? ' · <span class="tag">En relecture</span>' : ""}</p>
  <div class="prose">${a.html}</div>
  <p><a class="link-arrow" href="/actualites/">Toutes les actualités ${arrow}</a></p>
</div></article>${ctaBand("Une question sur votre situation ?", "Chaque dossier est particulier. Le cabinet peut l'étudier avec vous.")}`;
  return page({ title: a.title, description: a.excerpt, pathname: `/actualites/${a.slug}/`, jsonld: [ld], body, ogType: "article", heroImage: a.image });
}

/* ---------- 4. MENTIONS LÉGALES (seules les informations renseignées s'affichent) ---------- */
const row = (label, v) => (has(v) ? `<div><dt>${label}</dt><dd>${esc(v)}</dd></div>` : "");
export function legalPage() {
  const c = site.contact,
    l = site.legal;
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const body = `
${pageHero({ title: "Mentions légales", crumbs: [{ href: "/", label: "Accueil" }, { label: "Mentions légales" }] })}
<div class="wrap-narrow prose legal">
  <h2>Éditeur du site</h2>
  <dl>
    ${row("Cabinet", "Cabinet MANSOURI Avocat")}
    ${row("Avocate", site.lawyer.fullName)}
    ${row("Structure d'exercice", l.structure)}
    ${row("Adresse", addr)}
    ${row("Téléphone", c.phoneDisplay)}
    ${row("E-mail", c.email)}
    ${row("SIRET", l.siret)}
    ${row("TVA intracommunautaire", l.vat)}
    ${row("Directrice de la publication", site.lawyer.fullName)}
  </dl>
  <h2>Profession réglementée</h2>
  <p>Titre professionnel : avocat, obtenu en France. Inscription au Barreau de Lyon (Ordre des avocats du Barreau de Lyon).</p>
  <p>La profession est régie par la loi n° 71-1130 du 31 décembre 1971, le décret n° 91-1197 du 27 novembre 1991, le décret n° 2005-790 du 12 juillet 2005 et le Règlement intérieur national de la profession d'avocat, consultables sur cnb.avocat.fr.</p>
  ${has(l.insurer) ? `<p>Assurance de responsabilité civile professionnelle : ${esc(l.insurer)}.</p>` : ""}
  <h2 id="mediation">Médiation de la consommation</h2>
  <p>Conformément aux articles L. 612-1 et suivants du Code de la consommation, en cas de litige avec un client consommateur relatif aux honoraires, et après une réclamation écrite adressée au cabinet restée sans réponse satisfaisante, le client peut saisir gratuitement le ${esc(site.mediator.name)} :</p>
  <ul><li>par courrier : ${esc(site.mediator.address)} ;</li><li>en ligne : <a href="${site.mediator.url}" target="_blank" rel="noopener">${site.mediator.url.replace("https://", "")}<span class="sr-only"> (nouvel onglet)</span></a>.</li></ul>
  <p>Le client peut également saisir le bâtonnier de l'Ordre des avocats du Barreau de Lyon.</p>
  <h2>Hébergement</h2><p>${esc(l.host)}</p>
  ${has(l.webDesigner) ? `<h2>Conception</h2><p>${esc(l.webDesigner)}</p>` : ""}
  <h2>Propriété intellectuelle</h2>
  <p>Les textes, le monogramme et l'identité visuelle du Cabinet MANSOURI Avocat sont protégés. Les articles ont une vocation d'information générale et ne constituent pas une consultation juridique.</p>
  <h2>Crédits photographiques</h2>
  <p>Portrait de Me Hager Mansouri : fourni par le cabinet. Photographies de Lyon aux différents moments de la journée : créations originales réalisées pour le site.</p>
  <p>Autres photographies Unsplash (licence Unsplash), retouchées aux couleurs du cabinet :</p>
  <ul>${credits.map(([s, a, u]) => `<li>${esc(s)} — <a href="${u}" target="_blank" rel="noopener">${esc(a)}<span class="sr-only"> (nouvel onglet)</span></a></li>`).join("")}</ul>
</div>`;
  return page({ title: "Mentions légales", description: "Mentions légales du site du Cabinet MANSOURI Avocat, avocate au Barreau de Lyon.", pathname: "/mentions-legales/", body });
}

/* ---------- 5. CONFIDENTIALITÉ & COOKIES ---------- */
export function privacyPage() {
  const body = `
${pageHero({ title: "Politique de confidentialité", crumbs: [{ href: "/", label: "Accueil" }, { label: "Confidentialité" }] })}
<div class="wrap-narrow prose">
  <p>Le respect de votre vie privée et le secret professionnel sont au cœur du métier d'avocat. Cette page explique quelles données sont collectées via ce site, pourquoi, et quels sont vos droits.</p>
  <h2>Responsable du traitement</h2><p>${esc(site.lawyer.fullName)}, Cabinet MANSOURI Avocat${has(site.contact.email) ? `, ${esc(site.contact.email)}` : ""}.</p>
  <h2>Données collectées</h2><p>Via le formulaire de contact uniquement : nom, adresse e-mail, téléphone (facultatif), objet, domaine concerné et message.</p>
  <h2>Finalité et base légale</h2><p>Répondre à votre demande et, le cas échéant, préparer une relation avocat-client. Base légale : votre consentement, exprimé en cochant la case prévue, et les mesures précontractuelles prises à votre demande.</p>
  <h2>Destinataires</h2><p>${esc(site.lawyer.fullName)}, seule destinataire des demandes, et l'hébergeur du site, Netlify, qui reçoit et transmet le formulaire (prestataire situé aux États-Unis ; transferts encadrés par les garanties prévues par le RGPD). Vos données ne sont jamais vendues ni utilisées à des fins publicitaires.</p>
  ${has(site.legal.dataRetention) ? `<h2>Durée de conservation</h2><p>${esc(site.legal.dataRetention)}</p>` : ""}
  <h2>Vos droits</h2><p>Accès, rectification, effacement, limitation, opposition, portabilité et retrait du consentement à tout moment, en écrivant au cabinet via le formulaire de contact${has(site.contact.email) ? ` ou à ${esc(site.contact.email)}` : ""}. Vous pouvez aussi saisir la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener">cnil.fr<span class="sr-only"> (nouvel onglet)</span></a>).</p>
  <h2>Météo affichée sur la page d'accueil</h2><p>La météo de Lyon est demandée par le serveur du site au service public Open-Meteo, pour la ville de Lyon uniquement. Votre navigateur ne contacte pas Open-Meteo et aucune donnée vous concernant (adresse IP, position) ne lui est transmise.</p>
  <h2>Sécurité</h2><p>Le formulaire est transmis de façon chiffrée (HTTPS). Il n'est pas conçu pour recevoir des documents ou des informations sensibles.</p>
  <h2>Cookies</h2><p>Voir la page <a href="/cookies/">Cookies</a>.</p>
</div>`;
  return page({ title: "Politique de confidentialité", description: "Comment le Cabinet MANSOURI Avocat traite les données personnelles transmises via son site.", pathname: "/confidentialite/", body });
}

export function cookiesPage() {
  const body = `
${pageHero({ title: "Cookies", crumbs: [{ href: "/", label: "Accueil" }, { label: "Cookies" }] })}
<div class="wrap-narrow prose">
  <p class="lead">Ce site ne dépose <strong>aucun cookie</strong> : ni mesure d'audience, ni publicité, ni réseaux sociaux.</p>
  <p>C'est pourquoi aucun bandeau de consentement ne s'affiche. Les polices, scripts et images sont servis directement par le site, sans service tiers. La météo de Lyon affichée sur l'accueil est obtenue par le serveur du site (service Open-Meteo), sans cookie et sans transmettre vos données.</p>
  <p>Si un outil de mesure d'audience ou une carte interactive était ajouté plus tard, il ne serait activé qu'après votre accord, conformément aux recommandations de la CNIL.</p>
</div>`;
  return page({ title: "Cookies", description: "Le site du Cabinet MANSOURI Avocat ne dépose aucun cookie.", pathname: "/cookies/", body });
}

/* ---------- 6. MERCI & 404 ---------- */
export function thanksPage() {
  const body = `
${pageHero({ title: "Merci, votre demande <em>a bien été envoyée.</em>", intro: "Me Mansouri a reçu votre message et vous répondra dans les meilleurs délais.", crumbs: [{ href: "/", label: "Accueil" }, { label: "Demande envoyée" }] })}
<div class="wrap-narrow prose"><p><a class="link-arrow" href="/">Retour à l'accueil ${arrow}</a></p></div>`;
  return page({ title: "Demande envoyée", description: "Votre demande a bien été transmise au Cabinet MANSOURI Avocat.", pathname: "/merci/", body, noindex: true });
}

export function notFoundPage() {
  const body = `
${pageHero({ kicker: "Erreur 404", title: "Cette page <em>est introuvable.</em>", intro: "Elle a peut-être été déplacée. Revenez à l'accueil ou écrivez au cabinet.", crumbs: [{ href: "/", label: "Accueil" }, { label: "Page introuvable" }] })}
<div class="wrap-narrow prose"><p><a class="link-arrow" href="/">Retour à l'accueil ${arrow}</a></p></div>`;
  return page({ title: "Page introuvable", description: "Cette page n'existe pas.", pathname: "/404.html", body, noindex: true });
}

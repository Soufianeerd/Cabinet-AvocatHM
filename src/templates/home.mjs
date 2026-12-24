/**
 * ============================================================
 *  PAGE D'ACCUEIL — sections dans l'ordre d'affichage
 *   1. Ouverture : Lyon au moment présent (une photo selon l'heure)
 *   2. Bandeau défilant           7. Parcours (expériences + formation)
 *   3. Manifeste                  8. Honoraires        (fond : la soirée)
 *   4. L'avocate                  9. Actualités
 *   5. Expertises (fond : le midi) 10. Contact          (fond : le crépuscule)
 *   6. Lyon ↔ Casablanca, puis Méthode (fond : l'après-midi)
 *  Les attributs data-… pilotent les animations (js/main.js).
 *  Direction artistique claire : seule l'ouverture porte une photo (Lyon au moment présent).
 * ============================================================
 */
import { site, has } from "../data/site.mjs";
import { expertises } from "../data/expertises.mjs";
import { experiences, formation, engagementsAsso } from "../data/parcours.mjs";
import { esc, img, monogram, page, momentImg } from "./partials.mjs";
import { contactForm } from "./form.mjs";
import { temoignages } from "../data/temoignages.mjs";

const arrow = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
/** Reflet lumineux des cartes inclinables (Tilt Card) */
const glare = `<span class="tilt-glare" aria-hidden="true"></span>`;
const phoneIco = `<svg class="ico-phone" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.6-.4 1.6 4-2 1.5a12 12 0 0 0 6.6 6.6l1.5-2 4 1.6-.4 2.6a2 2 0 0 1-2 1.7A16.5 16.5 0 0 1 4.9 5.5a2 2 0 0 1 1.7-2z"/></svg>`;


export function home({ articles }) {
  const c = site.contact;
  const tel = has(c.phoneE164) ? c.phoneE164 : "";

  /* ---------- 1. OUVERTURE : LYON AU MOMENT PRÉSENT ----------
     La photo de fond correspond au moment réel de la journée à Lyon (aube, matin, midi… nuit),
     calculé dans l'en-tête (partials.mjs, MOMENT_BOOT). Une seule photo est chargée.
     En bas : date du jour, moment de la journée et météo de Lyon (fonction /api/meteo). */
  const hero = `
<section class="hero" aria-labelledby="h1" data-day>
  <div class="day-stage" aria-hidden="true">
    ${momentImg("", { cls: "day-img", attrs: ' fetchpriority="high" id="day-img"' })}
    <script>hmMoment(document.getElementById("day-img"))</script>
    <noscript>${img("lyon-matin", "", { eager: true })}</noscript>
  </div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="kicker hero-kicker"><span class="dot" aria-hidden="true"></span>${esc(site.lawyer.fullName)} · ${esc(site.lawyer.role)}</p>
      <h1 id="h1" class="hero-title">
        <span class="line"><span>De Lyon à Casablanca,</span></span>
        <span class="line"><span><em>une vision sans frontières</em></span></span>
        <span class="line"><span>du droit des affaires.</span></span>
      </h1>
      <p class="hero-sub"><strong>Une double culture juridique française et marocaine</strong> au service des entreprises, de leurs dirigeants et de leurs associés.</p>
      <div class="hero-cta">
        <a class="btn btn-brass" href="${site.rdvUrl}"${site.rdvAttrs} data-magnetic><span>Prendre RDV</span>${arrow}</a>
        ${tel ? `<a class="btn btn-ghost" href="tel:${tel}">${phoneIco}<span>Appeler le cabinet</span></a>` : ""}
      </div>
    </div>
  </div>
  <div class="wrap day-bar">
    <p class="day-info"><span data-day-date></span><span class="day-sep" aria-hidden="true"></span><span data-day-moment>Lyon</span><span class="day-weather" data-day-weather hidden><span class="day-sep" aria-hidden="true"></span><span data-day-temp></span></span></p>
  </div>
</section>`;

  /* ---------- 2. BANDEAU DÉFILANT ---------- */
  const words = ["Droit des sociétés", "Contentieux commercial", "Recouvrement", "Arbitrage", "Médiation"];
  const marquee = `
<div class="marquee" aria-hidden="true">
  <div class="marquee-track" data-marquee>${[0, 1]
    .map(() => `<div class="marquee-group">${words.map((w) => `<span>${w}</span><i>✦</i>`).join("")}</div>`)
    .join("")}</div>
</div>`;

  /* ---------- 3. CONVICTION (texte à gauche, balance de la justice à droite) ---------- */
  const manifesto = `
<section class="manifesto" id="manifeste" aria-label="Conviction">
  <div class="wrap manifesto-grid">
    <div>
      <p class="kicker" data-reveal>Conviction</p>
      <p class="manifesto-text" data-words>Le droit des affaires n'a pas à être obscur. Vous méritez une avocate qui <em>explique</em>, qui <em>anticipe</em> et qui <em>défend</em> avec clarté, rigueur et loyauté.</p>
    </div>
    <figure class="manifesto-art" data-reveal="clip">${img("balance-justice", "La balance de la justice, tenue par une statue de la Justice en bronze", { sizes: "(min-width: 860px) 36vw, 90vw" })}</figure>
  </div>
</section>`;

  /* ---------- 4. L'AVOCATE : présentation + Vision / Engagement / Valeurs ---------- */
  const values = [
    ["Vision", "Rendre le droit lisible, pour que chaque décision de l'entreprise se prenne en connaissance de cause."],
    ["Engagement", "Un suivi personnel de chaque dossier, du premier échange à son issue, avec la même détermination que celle qui l'a menée à la robe."],
    ["Valeurs", "Dignité, conscience, indépendance, probité et humanité : les mots du serment d'avocat."],
  ];
  const cabinet = `
<section class="cabinet" id="cabinet" aria-labelledby="t-cabinet">
  <div class="wrap cabinet-grid">
    <figure class="cabinet-photo" data-reveal="clip">
      ${img(site.lawyer.photo, `Portrait de ${site.lawyer.fullName}`, { sizes: "(min-width: 960px) 36vw, 90vw" })}
      <figcaption><img class="signature" src="/signature.png" alt="Signature : Hager Mansouri" width="655" height="119" loading="lazy"></figcaption>
    </figure>
    <div class="cabinet-text">
      <p class="kicker" data-reveal>L'avocate</p>
      <h2 id="t-cabinet" class="h2" data-split>Hager Mansouri, une avocate qui <em>explique</em>, anticipe et défend.</h2>
      <p data-reveal>Titulaire du CAPA, Me Mansouri a prêté serment devant la cour d'appel de Lyon en ${esc(site.lawyer.oath.toLowerCase())}. Elle exerce en droit des sociétés, en droit des contrats et en contentieux commercial, avec une attention particulière pour l'arbitrage et la médiation.</p>
      <p data-reveal>Son chemin vers la profession s'est construit avec persévérance, entre deux pays et de nombreuses expériences de terrain. Cette détermination, elle la met aujourd'hui au service de ses clients.</p>
      <ul class="values" data-reveal>${values.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ul>
    </div>
  </div>
</section>`;

  /* ---------- 5. EXPERTISES — défilement horizontal + cartes inclinables (fond : le midi) ---------- */
  const expertisesSection = `
<section class="expertises sec-green" id="expertises" aria-labelledby="t-exp">
  <div class="exp-pin">
    <div class="exp-track">
      <div class="exp-intro">
        <p class="kicker">Expertises</p>
        <h2 id="t-exp" class="h2">Quatre domaines,<br><em>une même exigence.</em></h2>
        <p>Conseil et contentieux, pour les entreprises de toutes tailles et leurs dirigeants. Chaque carte ouvre le détail des prestations.</p>
      </div>
      ${expertises
        .map(
          (e, i) => `
      <article class="exp-card" data-tilt>
        <div class="exp-media">${img(e.image, "", { sizes: "(min-width: 960px) 30vw, 85vw" })}</div>
        <div class="exp-body">
          <span class="exp-num" aria-hidden="true">0${i + 1}</span>
          <h3><a href="/expertises/${e.slug}/" class="stretched">${esc(e.title)}</a></h3>
          <p>${esc(e.benefit)}</p>
          <ul>${e.services.slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          <span class="exp-more" aria-hidden="true">Découvrir ${arrow}</span>
        </div>${glare}
      </article>`,
        )
        .join("")}
    </div>
  </div>
</section>`;

  /* ---------- 6. LYON ↔ CASABLANCA : deux villes alignées, reliées par un arc ---------- */
  const bridge = `
<section class="bridge" aria-labelledby="t-bridge" data-bridge>
  <div class="wrap">
    <div class="bridge-head">
      <p class="kicker">Double culture juridique</p>
      <h2 id="t-bridge" class="h2" data-split>Deux cultures juridiques, <em>un même cap :</em> vos affaires.</h2>
    </div>
    <div class="bridge-stage">
      <figure class="city city-a">${momentImg("Lyon, les quais et la colline de Fourvière", { sizes: "(min-width: 960px) 30vw, 45vw", attrs: ' loading="lazy"' })}<figcaption><b>Lyon</b><span>Barreau de Lyon · conseil et contentieux</span></figcaption></figure>
      <svg class="bridge-arc" viewBox="0 0 600 220" aria-hidden="true" preserveAspectRatio="none">
        <path class="arc-base" d="M20 200 C 180 -40, 420 -40, 580 200"/>
        <path class="arc-draw" d="M20 200 C 180 -40, 420 -40, 580 200" data-arc/>
        <circle class="arc-dot" r="7" cx="20" cy="200" data-arc-dot/>
      </svg>
      <figure class="city city-b">${img("casablanca", "Arcades et zelliges à Casablanca", { sizes: "(min-width: 960px) 30vw, 45vw" })}<figcaption><b>Casablanca</b><span>Droit marocain des affaires · arbitrage</span></figcaption></figure>
    </div>
    <div class="bridge-points">
      <div data-reveal><h3>Arbitrage international</h3><p>Clauses compromissoires, mémoires et échanges avec les tribunaux arbitraux.</p></div>
      <div data-reveal><h3>Relations franco-marocaines</h3><p>Deux cultures juridiques maîtrisées pour les entreprises qui travaillent entre la France et le Maroc.</p></div>
      <div data-reveal><h3>Médiation</h3><p>Des voies discrètes et adaptées pour régler un différend commercial sans procès.</p></div>
    </div>
  </div>
</section>`;

  /* ---------- 6 bis. MÉTHODE — 4 étapes reliées par une ligne (fond : l'après-midi) ---------- */
  const steps = [
    ["Premier échange", "Vous exposez votre situation. Le cabinet vous indique s'il peut vous aider, comment, et à quel coût."],
    ["Analyse", "Étude de vos documents, des textes et de la jurisprudence applicables. Identification précise des risques."],
    ["Stratégie", "Les options possibles, leurs délais et leurs coûts. Vous décidez de la voie à suivre."],
    ["Suivi", "Mise en œuvre, points d'étape réguliers et réponses à vos questions jusqu'à l'issue du dossier."],
  ];
  const method = `
<section class="method sec-green" aria-labelledby="t-method" data-method>
  <div class="wrap">
    <div class="method-head"><p class="kicker" data-reveal>Méthode</p><h2 id="t-method" class="h2" data-split>Comment se déroule <em>votre accompagnement</em></h2></div>
    <ol class="steps">
      <span class="steps-line" aria-hidden="true"><span data-steps-fill></span></span>
      ${steps.map(([t, d], i) => `<li class="step-wrap" data-reveal><span class="step-dot" aria-hidden="true"></span><div class="step"><span class="step-num">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div></li>`).join("")}
    </ol>
  </div>
</section>`;

  /* ---------- 7. PARCOURS — deux frises qui se dessinent au défilement ---------- */
  const tlItems = (list) =>
    list
      .map(
        (s) => `<li class="tl-item${s.highlight ? " tl-hl" : ""}" data-tl>
        <p class="tl-period">${esc(s.period)}</p><h3>${esc(s.title)}</h3><p class="tl-place">${esc(s.place)}</p>${s.detail ? `<p class="tl-detail">${esc(s.detail)}</p>` : ""}
      </li>`,
      )
      .join("");
  const timeline = `
<section class="parcours" id="parcours" aria-labelledby="t-parcours">
  <div class="wrap">
    <div class="parcours-head">
      <div>
        <p class="kicker" data-reveal>Parcours</p>
        <h2 id="t-parcours" class="h2" data-split>Une expérience construite <em>entre Lyon et Casablanca</em></h2>
      </div>
      <div class="parcours-aside" data-reveal>
        <p>${esc(site.lawyer.role)} depuis ${esc(site.lawyer.oath.toLowerCase())}.</p>
        <p class="asso"><span>Engagements</span> ${engagementsAsso.map((a) => esc(a)).join(" · ")}</p>
        <a class="link-arrow" href="${site.lawyer.linkedin}" target="_blank" rel="noopener">Profil LinkedIn<span class="sr-only"> (nouvel onglet)</span> ${arrow}</a>
      </div>
    </div>
    <div class="tabs parcours-tabs" data-tabs data-reveal>
      <div class="tablist" role="tablist" aria-label="Parcours de Me Mansouri">
        <button role="tab" type="button" id="tab-exp" aria-controls="panel-exp" aria-selected="true" tabindex="0">Expérience professionnelle</button>
        <button role="tab" type="button" id="tab-form" aria-controls="panel-form" aria-selected="false" tabindex="-1">Formation</button>
        <span class="tab-ink" aria-hidden="true"></span>
      </div>
      <div class="tabpanel" role="tabpanel" id="panel-exp" aria-labelledby="tab-exp" tabindex="0"><ol class="tl-grid">${tlItems(experiences)}</ol></div>
      <div class="tabpanel" role="tabpanel" id="panel-form" aria-labelledby="tab-form" tabindex="0" hidden><ol class="tl-grid">${tlItems(formation)}</ol></div>
    </div>
  </div>
</section>`;

  /* ---------- 8. HONORAIRES : deux cartes, sans montant (modifiables plus tard) ---------- */
  const feeCards = [
    {
      t: "Honoraire au forfait",
      d: "Un prix global, convenu à l'avance, pour une prestation clairement définie.",
      pts: ["Montant fixé avant toute intervention", "Adapté aux actes : statuts, contrats, mises en demeure", "Pas de surprise en fin de dossier"],
      ico: `<path d="M7 3h10l3 3v15H4V3z"/><path d="M8 10h8M8 14h8M8 18h5"/>`,
    },
    {
      t: "Honoraire de résultat",
      tag: "En complément du forfait",
      d: "Une part complémentaire liée au résultat obtenu, toujours ajoutée à un honoraire fixe.",
      pts: ["Prévu et chiffré dans la convention", "Jamais seul : la loi interdit l'honoraire au seul résultat", "Aligne l'accompagnement sur vos objectifs"],
      ico: `<path d="M12 3v18M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>`,
    },
  ];
  const fees = `
<section class="fees" id="honoraires" aria-labelledby="t-fees">
  <div class="wrap">
    <div class="fees-head">
      <p class="kicker" data-reveal>Honoraires</p>
      <h2 id="t-fees" class="h2" data-split>Des honoraires <em>connus à l'avance.</em></h2>
      <p data-reveal>Fixés librement avec vous et formalisés dans une convention d'honoraires écrite, obligatoire avant toute intervention.</p>
    </div>
    <ul class="fee-cards">${feeCards
      .map(
        (f, i) => `<li class="fee-card" data-reveal>
        <div class="fee-top"><svg class="fee-ico" viewBox="0 0 24 24" aria-hidden="true">${f.ico}</svg><span class="fee-badge">Transparent &amp; défini à l'avance</span></div>
        <h3>${f.t}</h3>${f.tag ? `<p class="fee-tag">${f.tag}</p>` : ""}
        <p>${f.d}</p>
        <ul class="fee-points">${f.pts.map((x) => `<li>${x}</li>`).join("")}</ul>
      </li>`,
      )
      .join("")}</ul>
    <div class="fees-legal" data-reveal>
      <p><strong>En cas de différend sur les honoraires</strong>, vous pouvez saisir gratuitement le <a href="${site.mediator.url}" target="_blank" rel="noopener">Médiateur de la consommation de la profession d'avocat<span class="sr-only"> (nouvel onglet)</span></a>, ou le <a href="${site.batonnier.url}" target="_blank" rel="noopener">Bâtonnier de l'Ordre des avocats de Lyon<span class="sr-only"> (nouvel onglet)</span></a>. Les frais et débours (commissaire de justice, greffe, déplacements) s'ajoutent aux honoraires.</p>
    </div>
  </div>
</section>`;

  /* ---------- 8 bis. TÉMOIGNAGES — affichés seulement avec de vrais avis (site.showTestimonials) ---------- */
  const reviewsHref = site.reviewsUrl || "https://www.google.com/search?q=" + encodeURIComponent("Cabinet MANSOURI Avocat Lyon avis");
  const reviewsBtn = `<a class="link-arrow review-google" href="${reviewsHref}" target="_blank" rel="noopener">${temoignages.length ? "Voir les avis Google" : "Donner mon avis sur Google"}<span class="sr-only"> (nouvel onglet)</span> ${arrow}</a>`;
  const reviews = site.showTestimonials
    ? `
<section class="reviews" id="temoignages" aria-labelledby="t-reviews">
  <div class="wrap">
    <div class="news-head"><div><p class="kicker" data-reveal>Témoignages</p><h2 id="t-reviews" class="h2" data-split>Ils ont confié <em>leur dossier</em></h2></div>
      ${temoignages.length ? reviewsBtn : ""}</div>
    ${
      temoignages.length
        ? `<ul class="review-grid">${temoignages
            .map((t) => `<li class="review" data-reveal><span class="review-ini" aria-hidden="true">${esc(t.author.charAt(0))}</span><blockquote><p>${esc(t.quote)}</p></blockquote><p class="review-by"><b>${esc(t.author)}</b>${t.role ? ` · ${esc(t.role)}` : ""}${t.topic ? `<br><span>${esc(t.topic)}</span>` : ""}</p></li>`)
            .join("")}</ul>`
        : `<div class="review-empty" data-reveal><span class="review-ini" aria-hidden="true">“</span><p>Les premiers retours des clients du cabinet seront publiés ici, avec leur accord. Vous avez été accompagné par Me Mansouri ? Vous pouvez partager votre expérience sur Google.</p>${reviewsBtn}</div>`
    }
  </div>
</section>`
    : "";

  /* ---------- 9. ACTUALITÉS ---------- */
  const news = articles.length
    ? `
<section class="news" aria-labelledby="t-news">
  <div class="wrap">
    <div class="news-head"><div><p class="kicker" data-reveal>Actualités</p><h2 id="t-news" class="h2" data-split>Comprendre <em>le droit des affaires</em></h2></div>
      <a class="link-arrow" href="/actualites/" data-reveal>Tous les articles ${arrow}</a></div>
    <ul class="news-grid">${articles
      .slice(0, 3)
      .map(
        (a) => `<li data-reveal><article class="news-card" data-tilt>
        <div class="news-img">${img(a.image, "", { sizes: "(min-width: 960px) 30vw, 90vw" })}</div>
        <div class="news-body">
          <p class="news-meta">${esc(a.category)} · <time datetime="${a.date}">${a.dateLabel}</time>${a.draft ? ' · <span class="tag">En relecture</span>' : ""}</p>
          <h3><a class="stretched" href="/actualites/${a.slug}/">${esc(a.title)}</a></h3>
          <p>${esc(a.excerpt)}</p>
        </div>${glare}
      </article></li>`,
      )
      .join("")}</ul>
  </div>
</section>`
    : "";

  /* ---------- 10. CONTACT ---------- */
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const contact = `
<section class="contact sec-green" id="contact" aria-labelledby="t-contact">
  <div class="wrap contact-grid">
    <div class="contact-side">
      <p class="kicker" data-reveal>Contact</p>
      <h2 id="t-contact" class="h2 contact-title" data-split>Parlons de <em>votre situation.</em></h2>
      <p data-reveal>Choisissez l'objet de votre demande, laissez vos coordonnées : ${esc(site.lawyer.fullName)} vous rappelle personnellement.</p>
      <dl class="contact-list" data-reveal>
        ${has(addr) ? `<div><dt>Adresse</dt><dd>${esc(addr)}</dd></div>` : ""}
        ${has(c.email) ? `<div><dt>E-mail</dt><dd><a href="mailto:${c.email}">${esc(c.email)}</a></dd></div>` : ""}
        ${has(c.hours) ? `<div><dt>Horaires</dt><dd>${esc(c.hours)}</dd></div>` : ""}
        <div><dt>Langues</dt><dd>${esc(site.lawyer.languages)}</dd></div>
        <div><dt>LinkedIn</dt><dd><a href="${site.lawyer.linkedin}" target="_blank" rel="noopener">Hager Mansouri<span class="sr-only"> (nouvel onglet)</span></a></dd></div>
      </dl>
      ${tel ? `<a class="btn btn-dark contact-call" href="tel:${tel}">${phoneIco}<span>Appeler le cabinet</span></a>` : ""}
      <p class="contact-note" data-reveal>Rendez-vous au cabinet ou en visioconférence. N'envoyez aucune pièce par le formulaire : le cabinet vous indiquera comment les transmettre en toute confidentialité.</p>
    </div>
    <div class="contact-form" data-reveal>${contactForm()}</div>
  </div>
</section>`;

  return page({
    title: "Avocate à Lyon — droit des affaires, contentieux, arbitrage | Cabinet MANSOURI Avocat",
    description:
      "Cabinet MANSOURI Avocat, Me Hager Mansouri, avocate au Barreau de Lyon, 55 rue Édouard Herriot : droit des sociétés, contrats, contentieux commercial, recouvrement, arbitrage et médiation.",
    pathname: "/",
    bodyClass: "is-home",
    jsonld: [organizationLd()],
    body: hero + marquee + manifesto + cabinet + expertisesSection + bridge + method + timeline + fees + reviews + news + contact,
  });
}

/** Données structurées Google : cabinet (LegalService) + avocate (Person) */
export function organizationLd() {
  const c = site.contact;
  const legal = {
    "@type": "LegalService",
    "@id": `${site.url}/#cabinet`,
    name: "Cabinet MANSOURI Avocat",
    url: site.url,
    image: `${site.url}/og-image.png`,
    logo: `${site.url}/icon-512.png`,
    description: "Cabinet d'avocate à Lyon : droit des sociétés, contrats, contentieux commercial, arbitrage et médiation commerciale.",
    areaServed: { "@type": "City", name: "Lyon" },
    address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: "FR", ...(has(c.address) ? { streetAddress: c.address } : {}), ...(has(c.postalCode) ? { postalCode: c.postalCode } : {}) },
    founder: { "@id": `${site.url}/#avocate` },
    knowsAbout: expertises.map((e) => e.title),
    knowsLanguage: ["fr", "ar", "en"],
    ...(has(c.phoneE164) ? { telephone: c.phoneE164 } : {}),
    ...(has(c.email) ? { email: c.email } : {}),
  };
  const person = {
    "@type": "Person",
    "@id": `${site.url}/#avocate`,
    name: "Hager Mansouri",
    honorificPrefix: "Me",
    jobTitle: "Avocate",
    image: `${site.url}/img/${site.lawyer.photo}-640.webp`,
    worksFor: { "@id": `${site.url}/#cabinet` },
    memberOf: { "@type": "Organization", name: "Barreau de Lyon" },
    knowsLanguage: ["fr", "ar", "en"],
    alumniOf: ["Université Jean Moulin Lyon 3", "Université de Lorraine", "Université Lumière Lyon 2", "Université Grenoble Alpes", "EDARA — École des Avocats Région Rhône-Alpes"].map((n) => ({ "@type": "EducationalOrganization", name: n })),
    sameAs: [site.lawyer.linkedin],
  };
  return { "@context": "https://schema.org", "@graph": [legal, person] };
}

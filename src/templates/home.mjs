/**
 * ============================================================
 *  PAGE D'ACCUEIL — sections dans l'ordre d'affichage
 *  1. Hero            5. Lyon ↔ Casablanca     9. Actualités
 *  2. Bandeau défilant 6. Méthode (cartes empilées) 10. Contact + formulaire
 *  3. Manifeste       7. Parcours (frise)
 *  4. Le cabinet      8. Honoraires
 *  (4 bis. Expertises en défilement horizontal)
 *  Les attributs data-… pilotent les animations (js/main.js).
 * ============================================================
 */
import { site, has } from "../data/site.mjs";
import { expertises } from "../data/expertises.mjs";
import { parcours } from "../data/parcours.mjs";
import { esc, img, monogram, page } from "./partials.mjs";
import { contactForm } from "./form.mjs";

const arrow = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;

export function home({ articles }) {
  const c = site.contact;
  const tel = has(c.phoneE164) ? c.phoneE164 : "";

  /* ---------- 1. HERO ---------- */
  const hero = `
<section class="hero" aria-labelledby="h1">
  <div class="hero-grain" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="kicker hero-kicker"><span class="dot" aria-hidden="true"></span>Cabinet HM · ${esc(site.lawyer.role)}</p>
      <h1 id="h1" class="hero-title">
        <span class="line"><span>Avocate à Lyon,</span></span>
        <span class="line"><span><em>droit des affaires</em></span></span>
        <span class="line"><span>&amp; arbitrage.</span></span>
      </h1>
      <p class="hero-rotator" aria-hidden="true">Pour vos
        <span class="rotator" data-rotator><span>statuts</span><span>contrats</span><span>impayés</span><span>litiges entre associés</span><span>arbitrages</span></span>
      </p>
      <p class="hero-sub">${esc(site.lawyer.fullName)} conseille et défend les entreprises, leurs dirigeants et leurs associés, avec une double culture juridique, française et marocaine.</p>
      <div class="hero-cta">
        <a class="btn btn-brass" href="#contact" data-magnetic><span>Prendre rendez-vous</span>${arrow}</a>
        ${tel ? `<a class="btn btn-ghost" href="tel:${tel}"><span>Appeler le cabinet</span></a>` : `<a class="btn btn-ghost" href="#expertises"><span>Découvrir les expertises</span></a>`}
      </div>
    </div>
    <div class="hero-visual">
      <figure class="hero-frame" data-hero-frame>
        <div class="hero-img" data-parallax="0.12">${img("palais-justice", "Les colonnes du palais de justice historique de Lyon", { eager: true, sizes: "(min-width: 960px) 46vw, 100vw" })}</div>
        <figcaption>Palais des 24 colonnes, Lyon</figcaption>
      </figure>
      <div class="seal" aria-hidden="true">
        <svg viewBox="0 0 200 200" class="seal-text"><defs><path id="seal-c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
          <text><textPath href="#seal-c" textLength="488">BARREAU DE LYON · SERMENT ${esc(site.lawyer.oath.toUpperCase())} · CABINET HM ·</textPath></text></svg>
        ${monogram("seal-mono")}
      </div>
    </div>
  </div>
  <a class="scroll-cue" href="#manifeste" aria-label="Faire défiler vers la suite"><span></span></a>
</section>`;

  /* ---------- 2. BANDEAU DÉFILANT ---------- */
  const words = ["Droit des sociétés", "Contrats", "Contentieux commercial", "Recouvrement", "Arbitrage", "Médiation", "Lyon", "Casablanca"];
  const marquee = `
<div class="marquee" aria-hidden="true">
  <div class="marquee-track" data-marquee>${[0, 1]
    .map(() => `<div class="marquee-group">${words.map((w) => `<span>${w}</span><i>✦</i>`).join("")}</div>`)
    .join("")}</div>
</div>`;

  /* ---------- 3. MANIFESTE ---------- */
  const manifesto = `
<section class="manifesto" id="manifeste" aria-label="Notre conviction">
  <div class="wrap">
    <p class="kicker" data-reveal>Conviction</p>
    <p class="manifesto-text" data-words>Le droit des affaires n'a pas à être obscur. Vous méritez une avocate qui <em>explique</em>, qui <em>anticipe</em> et qui <em>défend</em>, avec clarté, rigueur et loyauté.</p>
  </div>
</section>`;

  /* ---------- 4. LE CABINET (onglets Vision / Engagements / Valeurs) ---------- */
  const tabs = [
    [
      "vision",
      "Vision",
      `<p class="lead">Le droit des affaires se complexifie et s'internationalise. Vous avez besoin d'un interlocuteur qui rende les choses simples.</p>
       <p>Chaque dossier commence par une écoute attentive de votre activité et de vos contraintes. Vous connaissez vos options, leurs risques et leurs coûts, sans jargon, pour décider en connaissance de cause.</p>`,
    ],
    [
      "engagements",
      "Engagements",
      `<ul class="pill-list">${[
        ["Clarté", "Une convention d'honoraires écrite et des points d'étape réguliers."],
        ["Disponibilité", "Une avocate qui suit personnellement votre dossier, du premier échange à son issue."],
        ["Confidentialité", "Tout ce que vous confiez est couvert par le secret professionnel."],
        ["Réalisme", "Une analyse honnête des chances et des risques. Jamais de promesse de résultat."],
      ]
        .map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`)
        .join("")}</ul>`,
    ],
    [
      "valeurs",
      "Valeurs",
      `<p class="lead">« Dignité, conscience, indépendance, probité et humanité. »</p>
       <p>Les cinq mots du serment d'avocat, prêté en ${esc(site.lawyer.oath.toLowerCase())} devant la cour d'appel de Lyon, guident chaque dossier du cabinet : écoute, rigueur, loyauté et indépendance.</p>`,
    ],
  ];
  const cabinet = `
<section class="cabinet" id="cabinet" aria-labelledby="t-cabinet">
  <div class="wrap cabinet-grid">
    <div class="cabinet-visual">
      <div class="cv-main" data-parallax="-0.06">${img("lyon-nuit", "La Saône de nuit à Lyon, la basilique de Fourvière illuminée", { sizes: "(min-width: 960px) 40vw, 90vw" })}</div>
      <div class="cv-small" data-parallax="0.1">${img("quais-saone", "", { sizes: "(min-width: 960px) 20vw, 45vw" })}</div>
      <div class="cv-badge">${monogram("cv-mono")}<span>Lyon</span></div>
    </div>
    <div class="cabinet-text">
      <p class="kicker" data-reveal>L'avocate</p>
      <h2 id="t-cabinet" class="h2" data-split>Hager Mansouri, une avocate qui <em>explique</em>, anticipe et défend.</h2>
      <p data-reveal>Titulaire du CAPA, formée à l'École des avocats Rhône-Alpes, Me Mansouri a prêté serment devant la cour d'appel de Lyon en ${esc(site.lawyer.oath.toLowerCase())}. Son parcours s'articule autour du droit des affaires, avec une attention particulière pour le règlement des conflits commerciaux.</p>
      <p data-reveal>À Casablanca, au sein d'un cabinet d'arbitrage et du Centre International de Médiation et d'Arbitrage, elle a pratiqué l'arbitrage international. À Lyon, elle a achevé sa formation au cabinet ALLARD NEKAA &amp; Associés.</p>
      <ul class="counters" data-reveal>
        <li><b data-count="4">4</b><span>domaines d'intervention</span></li>
        <li><b data-count="2">2</b><span>cultures juridiques</span></li>
        <li><b data-count="1">1</b><span>interlocutrice unique</span></li>
      </ul>
      <div class="tabs" data-tabs>
        <div class="tablist" role="tablist" aria-label="Présentation du cabinet">
          ${tabs.map(([id, l], i) => `<button role="tab" type="button" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l}</button>`).join("")}
          <span class="tab-ink" aria-hidden="true"></span>
        </div>
        ${tabs.map(([id, , html], i) => `<div class="tabpanel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" tabindex="0"${i ? " hidden" : ""}>${html}</div>`).join("")}
      </div>
    </div>
  </div>
</section>`;

  /* ---------- 4 bis. EXPERTISES — défilement horizontal épinglé (ordinateur) ---------- */
  const expertisesSection = `
<section class="expertises" id="expertises" aria-labelledby="t-exp" data-hscroll>
  <div class="exp-pin">
    <div class="exp-track" data-hscroll-track>
      <div class="exp-intro">
        <p class="kicker">Expertises</p>
        <h2 id="t-exp" class="h2">Quatre domaines,<br><em>une même exigence.</em></h2>
        <p>Conseil et contentieux, pour les entreprises de toutes tailles et leurs dirigeants.</p>
        <p class="exp-hint" aria-hidden="true">Faites défiler ${arrow}</p>
      </div>
      ${expertises
        .map(
          (e, i) => `
      <article class="exp-card">
        <div class="exp-media">${img(e.image, "", { sizes: "(min-width: 960px) 34vw, 90vw" })}</div>
        <div class="exp-body">
          <span class="exp-num" aria-hidden="true">0${i + 1}</span>
          <h3><a href="/expertises/${e.slug}/" class="stretched">${esc(e.title)}</a></h3>
          <p>${esc(e.benefit)}</p>
          <ul>${e.services.slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          <span class="exp-more" aria-hidden="true">Découvrir ${arrow}</span>
        </div>
      </article>`,
        )
        .join("")}
    </div>
    <div class="exp-progress" aria-hidden="true"><span data-hscroll-bar></span></div>
  </div>
</section>`;

  /* ---------- 5. LYON ↔ CASABLANCA ---------- */
  const bridge = `
<section class="bridge" aria-labelledby="t-bridge" data-bridge>
  <div class="wrap">
    <div class="bridge-head">
      <p class="kicker">Double culture juridique</p>
      <h2 id="t-bridge" class="h2" data-split>De Lyon à Casablanca, <em>une vision sans frontière</em> du droit des affaires.</h2>
    </div>
    <div class="bridge-stage">
      <figure class="city city-a">${img("saone-crepuscule", "La Saône au crépuscule, à Lyon", { sizes: "(min-width: 960px) 30vw, 80vw" })}<figcaption><b>Lyon</b><span>Barreau de Lyon · conseil et contentieux</span></figcaption></figure>
      <svg class="bridge-arc" viewBox="0 0 600 220" aria-hidden="true" preserveAspectRatio="none">
        <path class="arc-base" d="M20 200 C 180 -40, 420 -40, 580 200"/>
        <path class="arc-draw" d="M20 200 C 180 -40, 420 -40, 580 200" data-arc/>
        <circle class="arc-dot" r="7" cx="20" cy="200" data-arc-dot/>
      </svg>
      <figure class="city city-b">${img("casablanca", "Arcades et zelliges à Casablanca", { sizes: "(min-width: 960px) 30vw, 80vw" })}<figcaption><b>Casablanca</b><span>Arbitrage international · CIMAC</span></figcaption></figure>
    </div>
    <div class="bridge-points">
      <div data-reveal><h3>Arbitrage international</h3><p>Analyse de clauses compromissoires, rédaction de mémoires, échanges avec les tribunaux arbitraux.</p></div>
      <div data-reveal><h3>Relations franco-marocaines</h3><p>Une compréhension des deux cultures juridiques pour les entreprises qui travaillent entre la France et le Maroc.</p></div>
      <div data-reveal><h3>Médiation</h3><p>Des voies discrètes et adaptées pour régler un différend commercial sans procès.</p></div>
    </div>
  </div>
</section>`;

  /* ---------- 6. MÉTHODE — cartes qui s'empilent au défilement ---------- */
  const steps = [
    ["Premier échange", "Vous exposez votre situation. Le cabinet vous indique s'il peut vous aider, comment, et à quel coût.", "plume-or"],
    ["Analyse", "Étude de vos documents, des textes et de la jurisprudence applicables. Identification précise des risques.", "bibliotheque"],
    ["Stratégie", "Les options possibles, leurs délais et leurs coûts. Vous décidez, en connaissance de cause, de la voie à suivre.", "toits-lyon"],
    ["Suivi", "Mise en œuvre, points d'étape réguliers et réponses à vos questions jusqu'à l'issue du dossier.", "quais-saone"],
  ];
  const method = `
<section class="method" aria-labelledby="t-method">
  <div class="wrap">
    <div class="method-head"><p class="kicker" data-reveal>Méthode</p><h2 id="t-method" class="h2" data-split>Comment se déroule <em>votre accompagnement</em></h2></div>
    <ol class="stack">${steps
      .map(
        ([t, d, im], i) => `
      <li class="stack-card" style="--i:${i}">
        <div class="stack-text"><span class="stack-num">0${i + 1}<small>/04</small></span><h3>${t}</h3><p>${d}</p></div>
        <div class="stack-img">${img(im, "", { sizes: "(min-width: 960px) 36vw, 90vw" })}</div>
      </li>`,
      )
      .join("")}</ol>
  </div>
</section>`;

  /* ---------- 7. PARCOURS — frise qui se dessine au défilement ---------- */
  const timeline = `
<section class="parcours" id="parcours" aria-labelledby="t-parcours">
  <div class="wrap parcours-grid">
    <div class="parcours-side">
      <p class="kicker" data-reveal>Parcours</p>
      <h2 id="t-parcours" class="h2" data-split>${esc(site.lawyer.fullName)}</h2>
      <p data-reveal>${esc(site.lawyer.role)}.${has(site.lawyer.languages) ? ` Langues : ${esc(site.lawyer.languages)}.` : ""}</p>
      <div class="portrait" data-reveal>${
        has(site.lawyer.photo)
          ? `<img src="/img/${site.lawyer.photo}" alt="Portrait de ${esc(site.lawyer.fullName)}" loading="lazy">`
          : `<div class="portrait-mono">${monogram("pm")}<span>Cabinet HM</span></div>`
      }</div>
      <a class="link-arrow" href="${site.lawyer.linkedin}" target="_blank" rel="noopener" data-reveal>Profil LinkedIn<span class="sr-only"> (nouvel onglet)</span> ${arrow}</a>
    </div>
    <ol class="timeline" data-timeline>
      <span class="timeline-line" aria-hidden="true"><span data-timeline-fill></span></span>
      ${parcours
        .map(
          (s) => `<li class="tl-item${s.highlight ? " tl-hl" : ""}" data-tl>
        <p class="tl-period">${esc(s.period)}</p><h3>${esc(s.title)}</h3><p class="tl-place">${esc(s.place)}</p>${s.detail ? `<p class="tl-detail">${esc(s.detail)}</p>` : ""}
      </li>`,
        )
        .join("")}
    </ol>
  </div>
</section>`;

  /* ---------- 8. HONORAIRES ---------- */
  const f = site.fees;
  const feeFacts = [
    has(f.hourlyRate) ? `<li><b>Taux horaire</b>${esc(f.hourlyRate)}</li>` : "",
    has(f.firstMeeting) ? `<li><b>Premier échange</b>${esc(f.firstMeeting)}</li>` : "",
    has(f.legalAid) ? `<li><b>Aide juridictionnelle</b>${esc(f.legalAid)}</li>` : "",
  ].join("");
  const fees = `
<section class="fees" id="honoraires" aria-labelledby="t-fees">
  <div class="wrap">
    <div class="fees-head">
      <p class="kicker" data-reveal>Honoraires</p>
      <h2 id="t-fees" class="h2" data-split>Des honoraires <em>connus à l'avance.</em></h2>
      <p data-reveal>Fixés librement avec vous et formalisés dans une convention d'honoraires écrite, obligatoire avant toute intervention.</p>
    </div>
    <ul class="fee-cards">${[
      ["Forfait", "Un prix global, convenu à l'avance, pour une prestation définie : statuts, contrat, mise en demeure…"],
      ["Temps passé", "Le temps consacré à votre dossier, au taux horaire convenu, avec un relevé détaillé des diligences."],
      ["Honoraire de résultat", "En complément d'un honoraire fixe uniquement : la loi interdit de rémunérer l'avocat au seul résultat."],
    ]
      .map(([t, d], i) => `<li class="fee-card" data-tilt data-reveal><span class="fee-num">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`)
      .join("")}</ul>
    ${feeFacts ? `<ul class="fee-facts" data-reveal>${feeFacts}</ul>` : ""}
    <p class="fees-note" data-reveal>Les frais et débours (commissaire de justice, greffe, déplacements) s'ajoutent aux honoraires. En cas de différend, vous pouvez saisir le <a href="/mentions-legales/#mediation">médiateur de la consommation de la profession d'avocat</a>.</p>
  </div>
</section>`;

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
        (a) => `<li data-reveal><article class="news-card">
        <div class="news-img">${img(a.image, "", { sizes: "(min-width: 960px) 30vw, 90vw" })}</div>
        <p class="news-meta">${esc(a.category)} · <time datetime="${a.date}">${a.dateLabel}</time>${a.draft ? ' · <span class="tag">En relecture</span>' : ""}</p>
        <h3><a class="stretched" href="/actualites/${a.slug}/">${esc(a.title)}</a></h3>
        <p>${esc(a.excerpt)}</p>
      </article></li>`,
      )
      .join("")}</ul>
  </div>
</section>`
    : "";

  /* ---------- 10. CONTACT ---------- */
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const contact = `
<section class="contact" id="contact" aria-labelledby="t-contact">
  <div class="wrap contact-grid">
    <div class="contact-side">
      <p class="kicker" data-reveal>Contact</p>
      <h2 id="t-contact" class="h2 contact-title" data-split>Parlons de <em>votre situation.</em></h2>
      <p data-reveal>Décrivez votre besoin en quelques lignes. ${esc(site.lawyer.fullName)} vous répond personnellement.</p>
      <dl class="contact-list" data-reveal>
        ${has(addr) ? `<div><dt>Adresse</dt><dd>${esc(addr)}</dd></div>` : `<div><dt>Cabinet</dt><dd>${esc(c.city)}</dd></div>`}
        ${tel ? `<div><dt>Téléphone</dt><dd><a href="tel:${tel}">${esc(c.phoneDisplay)}</a></dd></div>` : ""}
        ${has(c.email) ? `<div><dt>E-mail</dt><dd><a href="mailto:${c.email}">${esc(c.email)}</a></dd></div>` : ""}
        ${has(c.hours) ? `<div><dt>Horaires</dt><dd>${esc(c.hours)}</dd></div>` : ""}
        <div><dt>LinkedIn</dt><dd><a href="${site.lawyer.linkedin}" target="_blank" rel="noopener">Hager Mansouri<span class="sr-only"> (nouvel onglet)</span></a></dd></div>
      </dl>
      <p class="contact-note" data-reveal>Rendez-vous au cabinet ou en visioconférence. Pour préserver la confidentialité de votre dossier, n'envoyez aucune pièce par le formulaire : le cabinet vous indiquera comment les transmettre.</p>
    </div>
    <div class="contact-form" data-reveal>${contactForm()}</div>
  </div>
</section>`;

  return page({
    title: "Avocate à Lyon — droit des affaires, contrats, arbitrage | Cabinet HM",
    description:
      "Cabinet HM, Me Hager Mansouri, avocate au Barreau de Lyon : droit des sociétés, contrats et droit commercial, contentieux commercial, arbitrage et médiation.",
    pathname: "/",
    bodyClass: "is-home",
    jsonld: [organizationLd()],
    body: hero + marquee + manifesto + cabinet + expertisesSection + bridge + method + timeline + fees + news + contact,
  });
}

/** Données structurées Google : cabinet (LegalService) + avocate (Person) */
export function organizationLd() {
  const c = site.contact;
  const legal = {
    "@type": "LegalService",
    "@id": `${site.url}/#cabinet`,
    name: "Cabinet HM",
    url: site.url,
    image: `${site.url}/og-image.png`,
    logo: `${site.url}/favicon.svg`,
    description: "Cabinet d'avocate à Lyon : droit des sociétés, contrats, contentieux commercial, arbitrage et médiation commerciale.",
    areaServed: { "@type": "City", name: "Lyon" },
    address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: "FR", ...(has(c.address) ? { streetAddress: c.address } : {}), ...(has(c.postalCode) ? { postalCode: c.postalCode } : {}) },
    founder: { "@id": `${site.url}/#avocate` },
    knowsAbout: expertises.map((e) => e.title),
    ...(has(c.phoneE164) ? { telephone: c.phoneE164 } : {}),
    ...(has(c.email) ? { email: c.email } : {}),
  };
  const person = {
    "@type": "Person",
    "@id": `${site.url}/#avocate`,
    name: "Hager Mansouri",
    honorificPrefix: "Me",
    jobTitle: "Avocate",
    worksFor: { "@id": `${site.url}/#cabinet` },
    memberOf: { "@type": "Organization", name: "Barreau de Lyon" },
    alumniOf: ["Université Jean Moulin Lyon 3", "Université de Lorraine", "Université Lumière Lyon 2", "EDARA — École des Avocats Région Rhône-Alpes"].map((n) => ({ "@type": "EducationalOrganization", name: n })),
    sameAs: [site.lawyer.linkedin],
  };
  return { "@context": "https://schema.org", "@graph": [legal, person] };
}

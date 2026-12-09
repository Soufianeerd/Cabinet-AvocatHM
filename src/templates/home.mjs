/**
 * ============================================================
 *  PAGE D'ACCUEIL — sections dans l'ordre d'affichage
 *   1. Ouverture : Lyon de l'aube à la nuit + photo de Me Mansouri
 *   2. Bandeau défilant           7. Parcours (expériences + formation)
 *   3. Manifeste                  8. Honoraires        (fond : la soirée)
 *   4. L'avocate                  9. Actualités
 *   5. Expertises (fond : le midi) 10. Contact          (fond : le crépuscule)
 *   6. Lyon ↔ Casablanca, puis Méthode (fond : l'après-midi)
 *  Les attributs data-… pilotent les animations (js/main.js).
 *  Images de fond : fonction `sectionBg` (une photo pleine largeur, assombrie).
 * ============================================================
 */
import { site, has } from "../data/site.mjs";
import { expertises } from "../data/expertises.mjs";
import { experiences, formation, engagementsAsso, moments } from "../data/parcours.mjs";
import { esc, img, monogram, page } from "./partials.mjs";
import { contactForm } from "./form.mjs";

const arrow = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
/** Fond photographique pleine largeur d'une section (décoratif) */
const sectionBg = (name) => `<div class="sec-bg" aria-hidden="true"><div class="sec-bg-img" data-parallax="0.1">${img(name, "")}</div></div>`;
/** Reflet lumineux des cartes inclinables (Tilt Card) */
const glare = `<span class="tilt-glare" aria-hidden="true"></span>`;

export function home({ articles }) {
  const c = site.contact;
  const tel = has(c.phoneE164) ? c.phoneE164 : "";

  /* ---------- 1. OUVERTURE : LYON DE L'AUBE À LA NUIT ---------- */
  const hero = `
<section class="hero" aria-labelledby="h1" data-day>
  <div class="day-stage" aria-hidden="true">
    ${moments
      .map(
        (m, i) =>
          `<div class="day-slide${i === 0 ? " is-on" : ""}" data-moment="${m.id}">${
            i === 0 ? img(`lyon-${m.id}`, "", { eager: true }) : `<img data-src="/img/lyon-${m.id}-1280.webp" data-srcset="/img/lyon-${m.id}-640.webp 640w, /img/lyon-${m.id}-1280.webp 1280w, /img/lyon-${m.id}-1672.webp 1672w" sizes="100vw" alt="" width="1280" height="720">`
          }</div>`,
      )
      .join("")}
  </div>
  <div class="hero-shade" aria-hidden="true"></div>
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
      <p class="hero-sub">${esc(site.lawyer.fullName)} conseille et défend les entreprises, leurs dirigeants et leurs associés. Entre Lyon et Casablanca depuis 2017, une double culture juridique, française et marocaine.</p>
      <div class="hero-cta">
        <a class="btn btn-brass" href="#contact" data-magnetic><span>Prendre rendez-vous</span>${arrow}</a>
        ${tel ? `<a class="btn btn-ghost" href="tel:${tel}"><span>Appeler le cabinet</span></a>` : `<a class="btn btn-ghost" href="#expertises"><span>Découvrir les expertises</span></a>`}
      </div>
    </div>
    <div class="hero-person">
      ${img(site.lawyer.cutout, `${site.lawyer.fullName}, avocate au Barreau de Lyon`, { eager: true, sizes: "(min-width: 960px) 34vw, 70vw" })}
    </div>
  </div>
  <div class="wrap day-bar">
    <p class="day-now" aria-live="off"><span class="day-label" data-day-label>${moments[0].label}</span> à Lyon · <span data-day-place>${moments[0].place}</span></p>
    <div class="day-dial" role="group" aria-label="Lyon aux différents moments de la journée">
      ${moments.map((m, i) => `<button type="button" class="day-tick" data-day-go="${i}" data-label="${esc(m.label)}" data-place="${esc(m.place)}" data-from="${m.from}" aria-pressed="${i === 0}"><span>${m.label.replace(/^(L'|Le |La )/, "")}</span></button>`).join("")}
      <span class="day-progress" aria-hidden="true"><span data-day-progress></span></span>
    </div>
    <button type="button" class="day-pause" data-day-pause aria-pressed="false"><span class="sr-only" data-day-pause-label>Mettre en pause le défilement des photos</span><i aria-hidden="true"></i></button>
  </div>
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
<section class="manifesto" id="manifeste" aria-label="Conviction">
  <div class="wrap">
    <p class="kicker" data-reveal>Conviction</p>
    <p class="manifesto-text" data-words>Le droit des affaires n'a pas à être obscur. Vous méritez une avocate qui <em>explique</em>, qui <em>anticipe</em> et qui <em>défend</em>, avec clarté, rigueur et loyauté.</p>
  </div>
</section>`;

  /* ---------- 4. L'AVOCATE (onglets Vision / Engagements / Valeurs) ---------- */
  const tabs = [
    [
      "vision",
      "Vision",
      `<p class="lead">Le droit des affaires se complexifie et s'internationalise. Vous avez besoin d'une interlocutrice qui rende les choses simples.</p>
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
       <p>Les cinq mots du serment d'avocat, prêté en ${esc(site.lawyer.oath.toLowerCase())} devant la cour d'appel de Lyon, guident chaque dossier du cabinet.</p>`,
    ],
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
      <p data-reveal>Depuis 2017, son parcours la mène de Casablanca à Lyon : rédaction d'actes pour des entreprises, contentieux commercial, arbitrage international au sein d'un cabinet et du CIMAC, et accompagnement d'entrepreneurs à la tête de sa propre société de conseil.</p>
      <ul class="counters" data-reveal>
        <li><b data-count="${experiences.length}">${experiences.length}</b><span>expériences professionnelles</span></li>
        <li><b data-count="2">2</b><span>pays d'exercice : France, Maroc</span></li>
        <li><b data-count="3">3</b><span>langues : français, arabe, anglais</span></li>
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

  /* ---------- 5. EXPERTISES — défilement horizontal + cartes inclinables (fond : le midi) ---------- */
  const expertisesSection = `
<section class="expertises has-bg" id="expertises" aria-labelledby="t-exp" data-hscroll>
  ${sectionBg("lyon-midi")}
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
    <div class="exp-progress" aria-hidden="true"><span data-hscroll-bar></span></div>
  </div>
</section>`;

  /* ---------- 6. LYON ↔ CASABLANCA ---------- */
  const bridge = `
<section class="bridge" aria-labelledby="t-bridge" data-bridge>
  <div class="wrap">
    <div class="bridge-head">
      <p class="kicker">Double culture juridique</p>
      <h2 id="t-bridge" class="h2" data-split>De Lyon à Casablanca, <em>une vision sans frontière</em> du droit des affaires.</h2>
    </div>
    <div class="bridge-stage">
      <figure class="city city-a">${img("lyon-debut-soiree", "Les quais de Saône et la cathédrale Saint-Jean, à Lyon", { sizes: "(min-width: 960px) 30vw, 45vw" })}<figcaption><b>Lyon</b><span>Barreau de Lyon · conseil et contentieux</span></figcaption></figure>
      <svg class="bridge-arc" viewBox="0 0 600 220" aria-hidden="true" preserveAspectRatio="none">
        <path class="arc-base" d="M20 200 C 180 -40, 420 -40, 580 200"/>
        <path class="arc-draw" d="M20 200 C 180 -40, 420 -40, 580 200" data-arc/>
        <circle class="arc-dot" r="7" cx="20" cy="200" data-arc-dot/>
      </svg>
      <figure class="city city-b">${img("casablanca", "Arcades et zelliges à Casablanca", { sizes: "(min-width: 960px) 30vw, 45vw" })}<figcaption><b>Casablanca</b><span>Arbitrage international · CIMAC</span></figcaption></figure>
    </div>
    <div class="bridge-points">
      <div data-reveal><h3>Arbitrage international</h3><p>Clauses compromissoires, mémoires, échanges avec les tribunaux arbitraux et pratique d'un centre d'arbitrage international.</p></div>
      <div data-reveal><h3>Relations franco-marocaines</h3><p>Deux cultures juridiques maîtrisées, en français et en arabe, pour les entreprises qui travaillent entre la France et le Maroc.</p></div>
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
<section class="method has-bg" aria-labelledby="t-method" data-method>
  ${sectionBg("lyon-apres-midi")}
  <div class="wrap">
    <div class="method-head"><p class="kicker" data-reveal>Méthode</p><h2 id="t-method" class="h2" data-split>Comment se déroule <em>votre accompagnement</em></h2></div>
    <ol class="steps">
      <span class="steps-line" aria-hidden="true"><span data-steps-fill></span></span>
      ${steps.map(([t, d], i) => `<li class="step" data-tilt data-reveal><span class="step-num">0${i + 1}</span><h3>${t}</h3><p>${d}</p>${glare}</li>`).join("")}
    </ol>
  </div>
</section>`;

  /* ---------- 7. PARCOURS — deux frises qui se dessinent au défilement ---------- */
  const tlItems = (list) =>
    list
      .map(
        (s) => `<li class="tl-item${s.highlight ? " tl-hl" : ""}" data-tl>
        <p class="tl-period">${esc(s.period)}</p><h4>${esc(s.title)}</h4><p class="tl-place">${esc(s.place)}</p>${s.detail ? `<p class="tl-detail">${esc(s.detail)}</p>` : ""}
      </li>`,
      )
      .join("");
  const timeline = `
<section class="parcours" id="parcours" aria-labelledby="t-parcours">
  <div class="wrap">
    <div class="parcours-head">
      <p class="kicker" data-reveal>Parcours</p>
      <h2 id="t-parcours" class="h2" data-split>Une expérience construite <em>entre Lyon et Casablanca</em></h2>
      <p data-reveal>${esc(site.lawyer.role)} · Langues : ${esc(site.lawyer.languages)}.</p>
    </div>
    <div class="parcours-grid">
      <div>
        <h3 class="tl-title" data-reveal>Expérience professionnelle</h3>
        <ol class="timeline" data-timeline><span class="timeline-line" aria-hidden="true"><span data-timeline-fill></span></span>${tlItems(experiences)}</ol>
      </div>
      <div>
        <h3 class="tl-title" data-reveal>Formation</h3>
        <ol class="timeline" data-timeline><span class="timeline-line" aria-hidden="true"><span data-timeline-fill></span></span>${tlItems(formation)}</ol>
        <div class="asso" data-reveal><h4>Engagements</h4><ul>${engagementsAsso.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>
        <a class="link-arrow" href="${site.lawyer.linkedin}" target="_blank" rel="noopener" data-reveal>Profil LinkedIn<span class="sr-only"> (nouvel onglet)</span> ${arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  /* ---------- 8. HONORAIRES (fond : la soirée) ---------- */
  const f = site.fees;
  const feeFacts = [
    has(f.hourlyRate) ? `<li><b>Taux horaire</b>${esc(f.hourlyRate)}</li>` : "",
    has(f.firstMeeting) ? `<li><b>Premier échange</b>${esc(f.firstMeeting)}</li>` : "",
    has(f.legalAid) ? `<li><b>Aide juridictionnelle</b>${esc(f.legalAid)}</li>` : "",
  ].join("");
  const fees = `
<section class="fees has-bg" id="honoraires" aria-labelledby="t-fees">
  ${sectionBg("lyon-soiree")}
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
      .map(([t, d], i) => `<li class="fee-card" data-tilt data-reveal><span class="fee-num">0${i + 1}</span><h3>${t}</h3><p>${d}</p>${glare}</li>`)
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

  /* ---------- 10. CONTACT (fond : le crépuscule) ---------- */
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const contact = `
<section class="contact has-bg" id="contact" aria-labelledby="t-contact">
  ${sectionBg("lyon-crepuscule")}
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
        <div><dt>Langues</dt><dd>${esc(site.lawyer.languages)}</dd></div>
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
      "Cabinet HM, Me Hager Mansouri, avocate au Barreau de Lyon : droit des sociétés, contrats et droit commercial, contentieux commercial, arbitrage et médiation. Français, arabe, anglais.",
    pathname: "/",
    bodyClass: "is-home",
    heroImage: "lyon-aube",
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

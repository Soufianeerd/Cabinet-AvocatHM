/**
 * ============================================================
 *  MORCEAUX COMMUNS À TOUTES LES PAGES
 *  1. Outils (échappement, images)
 *  2. Monogramme HM (SVG)
 *  3. <head> : titres, description, Open Graph, données structurées
 *  4. En-tête + menu mobile plein écran
 *  5. Pied de page
 *  6. Gabarit de page complet
 * ============================================================
 */
import fs from "node:fs";
import path from "node:path";
import { site, has } from "../data/site.mjs";
import { expertises } from "../data/expertises.mjs";
import { moments } from "../data/parcours.mjs";

/* ---------- 1. OUTILS ---------- */
export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
    .replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); // espaces insécables à la française

/** Lit largeur/hauteur d'un fichier WebP (pour éviter les sauts de mise en page). */
function webpSize(file) {
  const b = fs.readFileSync(file);
  const type = b.toString("ascii", 12, 16);
  if (type === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (type === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

const IMG_DIR = path.resolve("src/img");
/**
 * IMAGE : <img> responsive. `name` = nom de la photo dans src/img sans « -640.webp ».
 * Chaque photo existe en plusieurs largeurs (ex. -640, -1280, -2000) : elles sont détectées automatiquement.
 */
export function img(name, alt, { sizes = "100vw", cls = "", eager = false, attrs = "" } = {}) {
  const widths = fs.readdirSync(IMG_DIR).map((f) => f.match(new RegExp(`^${name}-(\\d+)\\.webp$`))).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
  if (!widths.length) throw new Error(`Image introuvable : src/img/${name}-<taille>.webp`);
  const main = widths.find((x) => x >= 1200) || widths[widths.length - 1];
  const { w, h } = webpSize(path.join(IMG_DIR, `${name}-${main}.webp`));
  const srcset = widths.map((x) => `/img/${name}-${x}.webp ${x}w`).join(", ");
  return `<img src="/img/${name}-${main}.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${
    eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'
  }${cls ? ` class="${cls}"` : ""}${attrs ? " " + attrs : ""}>`;
}

/** Liste srcset d'une photo (toutes ses largeurs disponibles) */
/** Photo de Lyon du moment présent (heure de Paris) : une seule photo pour tout le site.
 *  Le script de l'en-tête calcule le moment (aube, matin, midi… nuit) avant l'affichage ;
 *  chaque image marquée data-moment-img reçoit alors la photo correspondante. */
const MOMENT_BOOT = `(function(d){var M=${JSON.stringify(moments.map((m) => [m.id, m.from, m.label]))};
var p=new Intl.DateTimeFormat("fr-FR",{timeZone:"Europe/Paris",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date());
var h=+p.find(function(x){return x.type==="hour"}).value+(+p.find(function(x){return x.type==="minute"}).value)/60;
var m=M[M.length-1];for(var i=0;i<M.length;i++){if(h>=M[i][1])m=M[i]}if(h<M[0][1])m=M[M.length-1];
d.dataset.momentId=m[0];d.dataset.moment=m[2];
var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/webp";l.fetchPriority="high";l.href="/img/lyon-"+m[0]+"-1280.webp";l.setAttribute("imagesrcset","/img/lyon-"+m[0]+"-640.webp 640w, /img/lyon-"+m[0]+"-1280.webp 1280w, /img/lyon-"+m[0]+"-1672.webp 1672w");l.setAttribute("imagesizes","100vw");document.head.appendChild(l);
window.hmMoment=function(im){var n="/img/lyon-"+m[0]+"-";im.srcset=n+"640.webp 640w, "+n+"1280.webp 1280w, "+n+"1672.webp 1672w";im.src=n+"1280.webp"};
})(document.documentElement);`;

/** Image de fond liée au moment présent (sans src : rempli par hmMoment, sinon fond uni). */
export const momentImg = (alt = "", { sizes = "100vw", cls = "", attrs = "" } = {}) =>
  `<img data-moment-img${cls ? ` class="${cls}"` : ""} sizes="${sizes}" alt="${esc(alt)}" width="1672" height="941" decoding="async"${attrs}>`;

export function srcsetOf(name) {
  return fs.readdirSync(IMG_DIR).map((f) => f.match(new RegExp(`^${name}-(\\d+)\\.webp$`))).filter(Boolean)
    .map((m) => +m[1]).sort((a, b) => a - b).map((x) => `/img/${name}-${x}.webp ${x}w`).join(", ");
}

/* ---------- 2. MONOGRAMME : H et M entrelacés (la jambe droite du H = jambe gauche du M) ---------- */
const STEMS =
  "M16 24h14v2.6h-3.6v18.2h17.2V26.6H40V24h14v2.6h-3.6v46.8H54V76H40v-2.6h3.6V51.4H26.4v22h3.6V76H16v-2.6h3.6V26.6H16zM76.6 24H88v2.6h-3.6v46.8H88V76H74v-2.6h3.6V35.5z";
const DIAG = "M44 24h9.2l14 37.4L76.6 24h2L65.9 76h-2.5L50.4 41.4z";
export const monogram = (cls = "", label = "") =>
  `<svg class="mono ${cls}" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} focusable="false">
  <rect class="mono-frame" x="3" y="3" width="94" height="94"/><rect class="mono-frame mono-frame-in" x="8" y="8" width="84" height="84"/>
  <path class="mono-letters" fill-rule="evenodd" d="${STEMS}"/><path class="mono-letters" d="${DIAG}"/></svg>`;

/* ---------- 3. HEAD ---------- */
function head({ title, description, pathname, jsonld = [], noindex = false, ogType = "website", heroImage = "" }) {
  const url = site.url + pathname;
  const full = title.includes(site.brand) ? title : `${title} | ${site.brand}`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, follow">' : ""}
<meta name="theme-color" content="#12382B">
<meta property="og:type" content="${ogType}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Cabinet MANSOURI Avocat">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${heroImage ? `<link rel="preload" as="image" type="image/webp" href="/img/${heroImage}-1280.webp" imagesrcset="${srcsetOf(heroImage)}" imagesizes="100vw">` : ""}
<link rel="stylesheet" href="/css/site.css">
<script>
/* Active les animations seulement si JavaScript est là et si l'utilisateur ne demande pas moins de mouvement */
document.documentElement.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("motion");
/* Ouverture (≈ 1 s) : une seule fois par onglet, et seulement si la PREMIÈRE page vue est l'accueil.
   La clé est posée dès la première page, même interne : ensuite, plus jamais d'ouverture (accueil, logo,
   rechargement, historique). Stockage indisponible ou « mouvement réduit » : pas d'ouverture.
   Décidé ici, avant l'affichage : aucun flash. Sans JavaScript, l'ouverture n'existe pas. */
(function () { var d = document.documentElement, k = "mh_intro_seen_v1";
  try { var s = sessionStorage, seen = s.getItem(k); s.setItem(k, "1");
    if (!seen && s.getItem(k) === "1" && location.pathname === "/" && d.classList.contains("motion")) {
      d.classList.add("intro-on");
      ["voile", "typographie", "hm", "laurier", "tige", "feuilles"].forEach(function (n) { var l = document.createElement("link"); l.rel = "preload"; l.as = "image"; l.href = "/splash/" + n + ".webp"; document.head.appendChild(l); });
    } } catch (e) {}
  if (!d.classList.contains("intro-on")) d.classList.add("page-in"); })();
${MOMENT_BOOT}
</script>
<script defer src="/js/vendor/gsap.min.js"></script>
<script defer src="/js/vendor/ScrollTrigger.min.js"></script>
<script defer src="/js/vendor/lenis.min.js"></script>
${pathname === "/" ? '<script defer src="/js/intro.js"></script>\n' : ""}<script defer src="/js/main.js"></script>
${jsonld.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>`;
}

/* ---------- 4. EN-TÊTE ---------- */
/* « Témoignages » n'apparaît que lorsque la section est activée (vrais avis uniquement). */
const NAV = [
  ["/#cabinet", "Le cabinet"],
  ["/#expertises", "Expertises"],
  ["/#parcours", "Parcours"],
  ["/#honoraires", "Honoraires"],
  ...(site.showTestimonials ? [["/#temoignages", "Témoignages"]] : []),
  ["/actualites/", "Actualités"],
  ["/#contact", "Contact"],
];
/* En-tête d'ordinateur : « Contact » est porté par le bouton « Prendre RDV » (le menu mobile garde tout) */
const NAV_DESK = NAV.filter(([h]) => h !== "/#contact");
const PHONE_ICO = `<svg class="ico-phone" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.6-.4 1.6 4-2 1.5a12 12 0 0 0 6.6 6.6l1.5-2 4 1.6-.4 2.6a2 2 0 0 1-2 1.7A16.5 16.5 0 0 1 4.9 5.5a2 2 0 0 1 1.7-2z"/></svg>`;
/** Monogramme doré (logo détouré). Version « foncée » pour les fonds clairs. */
export const logoMono = (cls = "", deep = false) =>
  `<img class="${cls}" src="/logo/monogramme-or${deep ? "-fonce" : ""}-192.webp" srcset="/logo/monogramme-or${deep ? "-fonce" : ""}-96.webp 96w, /logo/monogramme-or${deep ? "-fonce" : ""}-192.webp 192w, /logo/monogramme-or${deep ? "-fonce" : ""}-384.webp 384w" sizes="96px" width="861" height="405" alt="">`;

function header(pathname) {
  const cur = (href) => (href === "/actualites/" && pathname.startsWith("/actualites") ? ' aria-current="page"' : "");
  const inExp = pathname.startsWith("/expertises/");
  /* Menu déroulant « Expertises » (Drop Down Menu) : bouton + liste, ouvert au survol, au clic ou au clavier */
  const dropdown = `<li class="dd" data-dropdown>
        <button class="nav-link dd-btn" type="button" aria-expanded="false" aria-controls="dd-exp"${inExp ? ' aria-current="true"' : ""}>Expertises<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>
        <div class="dd-panel" id="dd-exp" hidden>
          <ul>${expertises
            .map((e, i) => `<li><a href="/expertises/${e.slug}/"${pathname === `/expertises/${e.slug}/` ? ' aria-current="page"' : ""}><span class="dd-num">0${i + 1}</span><span><b>${esc(e.title)}</b><small>${esc(e.benefit)}</small></span></a></li>`)
            .join("")}</ul>
          <a class="dd-all" href="/#expertises">Vue d'ensemble des expertises</a>
        </div>
      </li>`;
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<div class="progress" aria-hidden="true"><span></span></div>
<header class="site-header" data-header>
  <div class="wrap header-in">
    <a class="brand" href="/" aria-label="${esc(site.brand)} — accueil">${logoMono("brand-mono")}<span class="brand-name">Cabinet <b>MANSOURI</b> Avocat</span></a>
    <nav class="nav" aria-label="Navigation principale">
      <ul>${NAV_DESK.map(([h, l]) => (h === "/#expertises" ? dropdown : `<li><a class="nav-link" href="${h}"${cur(h)}>${l}</a></li>`)).join("")}</ul>
    </nav>
    <div class="header-actions">
      ${has(site.contact.phoneE164) ? `<a class="header-call" href="tel:${site.contact.phoneE164}">${PHONE_ICO}<span>Appeler</span></a>` : ""}
      <a class="header-cta" href="${site.rdvUrl}"${site.rdvAttrs}>Prendre RDV <svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>
    ${has(site.contact.phoneE164) ? `<a class="header-call header-call-sm" href="tel:${site.contact.phoneE164}" aria-label="Appeler le cabinet">${PHONE_ICO}</a>` : ""}
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-burger>
      <span class="sr-only" data-burger-label>Ouvrir le menu</span><i></i><i></i>
    </button>
  </div>
</header>
<div class="menu" id="menu" hidden data-menu>
  <nav aria-label="Navigation principale (mobile)">
    <ol>${NAV.map(([h, l], i) => `<li><a href="${h}"${cur(h)}><small>0${i + 1}</small>${l}</a>${
      h === "/#expertises" ? `<ul class="menu-sub">${expertises.map((e) => `<li><a href="/expertises/${e.slug}/">${esc(e.title)}</a></li>`).join("")}</ul>` : ""
    }</li>`).join("")}</ol>
  </nav>
  <div class="menu-actions">
    <a class="btn btn-brass" href="${site.rdvUrl}"${site.rdvAttrs}><span>Prendre RDV</span></a>
    ${has(site.contact.phoneE164) ? `<a class="btn btn-ghost" href="tel:${site.contact.phoneE164}">${PHONE_ICO}<span>Appeler le cabinet</span></a>` : ""}
  </div>
  <p class="menu-foot">${esc(site.lawyer.fullName)} · ${esc(site.lawyer.role)}</p>
</div>`;
}

/* ---------- 5. PIED DE PAGE ---------- */
function footer() {
  const c = site.contact;
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const contactLines = [
    has(addr) ? `<li>${esc(addr)}</li>` : "",
    has(c.email) ? `<li><a href="mailto:${c.email}">${esc(c.email)}</a></li>` : "",
    `<li><a href="/#contact">Formulaire de contact</a></li>`,
    `<li><a href="${site.lawyer.linkedin}" target="_blank" rel="noopener">LinkedIn<span class="sr-only"> (nouvel onglet)</span></a></li>`,
  ].join("");
  return `<footer class="site-footer has-bg">
  <div class="sec-bg" aria-hidden="true"><div class="sec-bg-img">${momentImg("", { attrs: ' loading="lazy"' })}</div></div>
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">${logoMono("foot-mono")}<p><strong>${esc(site.brand)}</strong><br>${esc(site.lawyer.fullName)}<br>${esc(site.lawyer.role)}</p></div>
      <div><h2>Contact</h2><ul>${contactLines}</ul></div>
      <div><h2>Expertises</h2><ul>${expertises.map((e) => `<li><a href="/expertises/${e.slug}/">${esc(e.title)}</a></li>`).join("")}</ul></div>
      <div><h2>Informations</h2><ul>
        <li><a href="/mentions-legales/">Mentions légales</a></li>
        <li><a href="/confidentialite/">Confidentialité</a></li>
        <li><a href="/cookies/">Cookies</a></li>
        <li><a href="/mentions-legales/#mediation">Médiateur de la consommation</a></li>
      </ul></div>
    </div>
    <div class="foot-word" aria-hidden="true">Cabinet Mansouri</div>
    <div class="foot-bottom">
      <p>© ${new Date().getFullYear()} ${esc(site.brand)} — Avocate au Barreau de Lyon</p>
      <p>Médiation : <a href="${site.mediator.url}" target="_blank" rel="noopener">${site.mediator.url.replace("https://", "")}<span class="sr-only"> (nouvel onglet)</span></a></p>
    </div>
  </div>
</footer>
<script>document.querySelectorAll("img[data-moment-img]:not([src])").forEach(function(i){window.hmMoment&&hmMoment(i)})</script>
<nav class="dock" aria-label="Actions rapides">
  ${has(site.contact.phoneE164) ? `<a href="tel:${site.contact.phoneE164}">Appeler</a>` : ""}
  <a class="dock-main" href="${site.rdvUrl}"${site.rdvAttrs}>Prendre RDV</a>
</nav>`;
}

/* ---------- 6. GABARIT DE PAGE ---------- */
export function page({ title, description, pathname, body, jsonld = [], noindex = false, ogType, bodyClass = "", heroImage = "" }) {
  return `<!doctype html>
<html lang="fr" data-theme="${site.theme}">
${head({ title, description, pathname, jsonld, noindex, ogType, heroImage })}
<body class="${bodyClass}">
${pathname === "/" ? `<div class="intro" aria-hidden="true" data-intro>
  <div class="intro-panel intro-l" data-panel><div class="intro-scene"><div class="intro-logo"><img src="/splash/typographie.webp" width="1600" height="908" alt=""><img src="/splash/hm.webp" width="1600" height="908" alt=""></div></div></div>
  <div class="intro-panel intro-r" data-panel><div class="intro-scene"><div class="intro-logo"><img src="/splash/typographie.webp" width="1600" height="908" alt=""><img src="/splash/hm.webp" width="1600" height="908" alt=""></div></div></div>
  <div class="intro-logo intro-still"><img src="/splash/laurier.webp" width="1600" height="908" alt=""></div>
  <canvas class="intro-canvas"></canvas>
</div>` : ""}
${header(pathname)}
<main id="contenu" tabindex="-1">
${body}
</main>
${footer()}
</body>
</html>`;
}

/** Bandeau d'en-tête des pages intérieures */
export function pageHero({ kicker, title, intro = "", crumbs = [], image = "" }) {
  return `<section class="phero${image ? " phero-img" : ""}">
  ${image ? `<div class="phero-bg" data-parallax>${img(image, "", { eager: true })}</div>` : ""}
  <div class="wrap phero-in">
    <nav class="crumbs" aria-label="Fil d'Ariane"><ol>${crumbs
      .map((c, i) => (c.href ? `<li><a href="${c.href}">${esc(c.label)}</a></li>` : `<li><span aria-current="page">${esc(c.label)}</span></li>`))
      .join("")}</ol></nav>
    ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ""}
    <h1 class="phero-title" data-split>${title}</h1>
    ${intro ? `<p class="phero-intro">${esc(intro)}</p>` : ""}
  </div>
</section>`;
}

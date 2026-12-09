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
  const full = title.includes("Cabinet HM") ? title : `${title} | Cabinet HM`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, follow">' : ""}
<meta name="theme-color" content="#14213D">
<meta property="og:type" content="${ogType}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Cabinet HM">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${heroImage ? `<link rel="preload" as="image" type="image/webp" href="/img/${heroImage}-1280.webp" imagesrcset="${srcsetOf(heroImage)}" imagesizes="100vw">` : ""}
<link rel="stylesheet" href="/css/site.css">
<script>
/* Active les animations seulement si JavaScript est là et si l'utilisateur ne demande pas moins de mouvement */
document.documentElement.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("motion");
${MOMENT_BOOT}
</script>
<script defer src="/js/vendor/gsap.min.js"></script>
<script defer src="/js/vendor/ScrollTrigger.min.js"></script>
<script defer src="/js/vendor/lenis.min.js"></script>
<script defer src="/js/main.js"></script>
${jsonld.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>`;
}

/* ---------- 4. EN-TÊTE ---------- */
const NAV = [
  ["/#cabinet", "Le cabinet"],
  ["/#expertises", "Expertises"],
  ["/#parcours", "Parcours"],
  ["/#honoraires", "Honoraires"],
  ["/actualites/", "Actualités"],
  ["/#contact", "Contact"],
];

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
    <a class="brand" href="/" aria-label="Cabinet HM — accueil">${monogram("brand-mono")}<span class="brand-name">Cabinet HM</span></a>
    <nav class="nav" aria-label="Navigation principale">
      <ul>${NAV.map(([h, l]) => (h === "/#expertises" ? dropdown : `<li><a class="nav-link" href="${h}"${cur(h)}>${l}</a></li>`)).join("")}</ul>
    </nav>
    <a class="header-cta" href="/#contact">Écrire au cabinet <svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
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
  <p class="menu-foot">${esc(site.lawyer.fullName)} · ${esc(site.lawyer.role)}</p>
</div>`;
}

/* ---------- 5. PIED DE PAGE ---------- */
function footer() {
  const c = site.contact;
  const addr = [c.address, [c.postalCode, c.city].filter(has).join(" ")].filter(has).join(", ");
  const contactLines = [
    has(addr) ? `<li>${esc(addr)}</li>` : "",
    has(c.phoneE164) ? `<li><a href="tel:${c.phoneE164}">${esc(c.phoneDisplay)}</a></li>` : "",
    has(c.email) ? `<li><a href="mailto:${c.email}">${esc(c.email)}</a></li>` : "",
    `<li><a href="/#contact">Formulaire de contact</a></li>`,
    `<li><a href="${site.lawyer.linkedin}" target="_blank" rel="noopener">LinkedIn<span class="sr-only"> (nouvel onglet)</span></a></li>`,
  ].join("");
  return `<footer class="site-footer has-bg">
  <div class="sec-bg" aria-hidden="true"><div class="sec-bg-img">${momentImg("", { attrs: ' loading="lazy"' })}</div></div>
  <div class="wrap">
    <div class="foot-cta">
      <p>Une question, un projet, un différend ?</p>
      <a class="link-arrow foot-link" href="/#contact">Écrire au cabinet <svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="foot-grid">
      <div class="foot-brand">${monogram("foot-mono")}<p><strong>Cabinet HM</strong><br>${esc(site.lawyer.fullName)}<br>${esc(site.lawyer.role)}</p></div>
      <div><h2>Contact</h2><ul>${contactLines}</ul></div>
      <div><h2>Expertises</h2><ul>${expertises.map((e) => `<li><a href="/expertises/${e.slug}/">${esc(e.title)}</a></li>`).join("")}</ul></div>
      <div><h2>Informations</h2><ul>
        <li><a href="/mentions-legales/">Mentions légales</a></li>
        <li><a href="/confidentialite/">Confidentialité</a></li>
        <li><a href="/cookies/">Cookies</a></li>
        <li><a href="/mentions-legales/#mediation">Médiateur de la consommation</a></li>
      </ul></div>
    </div>
    <div class="foot-word" aria-hidden="true">Cabinet HM</div>
    <div class="foot-bottom">
      <p>© ${new Date().getFullYear()} Cabinet HM — Avocate au Barreau de Lyon</p>
      <p>Médiation : <a href="${site.mediator.url}" target="_blank" rel="noopener">${site.mediator.url.replace("https://", "")}<span class="sr-only"> (nouvel onglet)</span></a></p>
    </div>
  </div>
</footer>
<script>document.querySelectorAll("img[data-moment-img]:not([src])").forEach(function(i){window.hmMoment&&hmMoment(i)})</script>
<nav class="dock" aria-label="Actions rapides">
  ${has(site.contact.phoneE164) ? `<a href="tel:${site.contact.phoneE164}">Appeler</a>` : ""}
  <a class="dock-main" href="/#contact">Prendre rendez-vous</a>
</nav>`;
}

/* ---------- 6. GABARIT DE PAGE ---------- */
export function page({ title, description, pathname, body, jsonld = [], noindex = false, ogType, bodyClass = "", heroImage = "" }) {
  return `<!doctype html>
<html lang="fr">
${head({ title, description, pathname, jsonld, noindex, ogType, heroImage })}
<body class="${bodyClass}">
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

/**
 * Tests du site construit (dist/) dans un vrai Chrome :
 *  - aucune erreur JavaScript, aucune requête vers un service tiers
 *  - formulaire : attributs Netlify, validation en direct, envoi (réponse Netlify simulée)
 *  - clavier : lien d'évitement, menu mobile, onglets
 *  - mouvement réduit : contenu entièrement visible
 *  - accessibilité axe-core (WCAG 2.2 AA) sur toutes les pages, ordinateur + mobile
 *  - pas de débordement horizontal sur mobile
 * Lancer : npm run build && npm test   (variable CHROME=chemin de Chrome si besoin)
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const DIST = path.resolve("dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".yml": "text/yaml" };
const posts = [];
const server = http.createServer((req, res) => {
  if (req.method === "POST") {
    let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { posts.push(b); res.writeHead(200).end("ok"); });
    return;
  }
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  // Simule la fonction Netlify /api/meteo (météo de Lyon)
  if (p === "/api/meteo") { res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ temperature: 4, label: "couvert", code: 3, isDay: true })); return; }
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(DIST, p);
  if (!file.startsWith(DIST) || !fs.existsSync(file)) { res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(fs.readFileSync(path.join(DIST, "404.html"))); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

let pass = 0, fail = 0;
const ok = (c, l) => { if (c) pass++; else fail++; console.log(`${c ? "✔" : "✘"} ${l}`); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
/* Le sceau d'ouverture ne s'affiche qu'une fois par visite : on le considère déjà vu, sauf dans son propre test */
const _newContext = browser.newContext.bind(browser);
// Par défaut, l'onglet est considéré comme déjà visité (pas d'ouverture) ; { intro: true } = onglet neuf
browser.newContext = async (opts = {}) => { const { intro, ...o } = opts; const c = await _newContext(o); if (!intro) await c.addInitScript(() => { try { sessionStorage.setItem("mh_intro_seen_v1", "1"); } catch {} }); return c; };

const PAGES = ["/", "/expertises/droit-des-societes/", "/expertises/contrats-droit-commercial/", "/expertises/contentieux-commercial/", "/expertises/arbitrage-mediation/",
  "/actualites/", ...fs.readdirSync("content/actualites").filter((f) => f.endsWith(".md")).map((f) => `/actualites/${f.replace(".md", "")}/`),
  "/mentions-legales/", "/confidentialite/", "/cookies/", "/merci/", "/page-inexistante/"];

// ── 1. Erreurs JS, services tiers, débordement mobile ──
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errors = [], third = new Set();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
  page.on("request", (r) => { const h = new URL(r.url()).host; if (!h.startsWith("localhost")) third.add(h); });
  let overflow = [];
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "load" });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
    if (vp.width < 500) {
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > vp.width + 1) overflow.push(`${p} (${w}px)`);
    }
  }
  ok(errors.length === 0, `${vp.width}px — aucune erreur JavaScript sur ${PAGES.length} pages${errors.length ? " : " + errors.slice(0, 3).join(" | ") : ""}`);
  ok(third.size === 0, `${vp.width}px — aucune requête vers un service tiers${third.size ? " : " + [...third].join(", ") : ""}`);
  if (vp.width < 500) ok(overflow.length === 0, `390px — pas de défilement horizontal parasite${overflow.length ? " : " + overflow.join(", ") : ""}`);
  await ctx.close();
}

// ── 2. Formulaire (Netlify Forms) ──
{
  const html = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  ok(/<form name="contact"[^>]*data-netlify="true"[^>]*netlify-honeypot="bot-field"/.test(html) && html.includes('name="form-name" value="contact"'), "Formulaire déclaré pour Netlify Forms (data-netlify, form-name, champ piège)");
  ok(/action="\/merci\/"/.test(html) && fs.existsSync(path.join(DIST, "merci/index.html")), "Sans JavaScript : envoi classique vers la page /merci/");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/#contact", { waitUntil: "load" });
  ok(await page.locator(".form-step[data-step='1']").isVisible() && !(await page.locator(".form-step[data-step='2']").isVisible()), "Formulaire en 3 étapes : une seule étape visible à la fois");
  await page.getByRole("button", { name: "Continuer" }).first().click();
  ok((await page.locator('[data-chips="objet"]').getAttribute("aria-invalid")) === "true" && !(await page.locator(".form-step[data-step='2']").isVisible()), "Étape 1 : impossible de continuer sans choisir l'objet");
  await page.locator(".chip", { hasText: "Rendez-vous urgent" }).click();
  await page.locator(".chip", { hasText: "Droit des sociétés" }).click();
  ok((await page.locator('[data-chips="objet"]').getAttribute("aria-invalid")) === "false", "Pastille « Objet » cliquée : l'erreur disparaît");
  await page.locator("[data-step='1'] [data-next]").click();
  ok((await page.locator("[data-progress] li[aria-current='step']").innerText()).includes("Vos coordonnées"), "Progression : étape 2 indiquée (aria-current)");
  const email = page.getByLabel("E-mail");
  await email.fill("jeanne@"); await email.press("Tab");
  ok((await email.getAttribute("aria-invalid")) === "true" && (await email.getAttribute("aria-describedby")).includes("email-err"), "E-mail invalide signalé dès la sortie du champ (aria-invalid + message relié)");
  ok((await page.locator("[data-live]").innerText()).includes("E-mail"), "Erreur annoncée aux lecteurs d'écran (zone aria-live)");
  await email.fill("jeanne.test@exemple.fr");
  ok((await email.getAttribute("aria-invalid")) === "false", "Erreur retirée dès la correction");
  await page.getByLabel("Nom et prénom").fill("Jeanne Test");
  await page.getByLabel("Téléphone").fill("06 12 34 56 78");
  await page.locator("[data-step='2'] [data-next]").click();
  ok(await page.locator(".form-step[data-step='3']").isVisible(), "Étape 3 : rendez-vous, message et consentement");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  ok(await page.evaluate(() => document.activeElement?.matches("[data-summary]")), "Envoi sans consentement → récapitulatif des erreurs focalisé");
  ok(!(await page.getByRole("checkbox").isChecked()), "Case de consentement non pré-cochée");
  await page.locator(".chip", { hasText: "Après-midi" }).click();
  await page.getByLabel("Votre situation en quelques mots").fill("Création d'une SAS avec deux associés.");
  await page.getByRole("checkbox").check();
  const n0 = posts.length;
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await page.getByRole("heading", { name: "Votre demande a bien été envoyée" }).waitFor({ timeout: 5000 });
  const body = new URLSearchParams(posts[n0] || "");
  ok(posts.length === n0 + 1 && body.get("form-name") === "contact" && body.get("email") === "jeanne.test@exemple.fr" && body.get("objet") === "Rendez-vous urgent" && body.get("domaine") === "Droit des sociétés" && body.get("telephone") === "06 12 34 56 78" && body.get("consentement") === "oui" && body.get("bot-field") === "",
    "Envoi au format Netlify Forms (form-name, champs, consentement, champ piège vide)");
  ok(await page.evaluate(() => document.activeElement?.matches("[data-done]")), "Confirmation affichée et focalisée");
  await ctx.close();
}

// ── 2 bis. Contenus validés par la cliente ──
{
  const html = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  ok(/<html lang="fr" data-theme="vert">/.test(html), "Thème vert par défaut (data-theme, 4 thèmes prêts : vert, bleu, rouge, ivoire)");
  ok(text.includes("De Lyon à Casablanca, une vision sans frontières du droit des affaires.") && text.includes("Une double culture juridique française et marocaine"), "Ouverture : titre et mention de la double culture");
  ok(!/depuis 2017|Depuis 2017|7 ans d/.test(text), "Plus de « depuis 2017 » ni de « 7 ans d'expérience »");
  const marquee = html.match(/<div class="marquee"[\s\S]*?<\/div>\s*<\/div>/)[0];
  ok(!/Lyon|Casablanca/.test(marquee) && /Recouvrement/.test(marquee), "Bandeau : domaines seulement, sans Lyon ni Casablanca");
  ok(text.includes("Le droit des affaires n'a pas à être obscur. Vous méritez une avocate qui explique , qui anticipe et qui défend avec clarté, rigueur et loyauté.") || /Vous méritez une avocate qui\s*explique\s*, qui\s*anticipe\s*et qui\s*défend\s*avec clarté, rigueur et loyauté/.test(text), "Conviction : texte exact validé");
  ok(/class="manifesto-art"[^>]*>\s*<img src="\/img\/balance-justice-/.test(html), "Conviction : vraie balance de la justice (photo) à droite");
  ok(!/class="counters"/.test(html), "À propos : plus de chiffres clés");
  const bridge = html.match(/<section class="bridge"[\s\S]*?<\/section>/)[0];
  ok(!/CIMAC/.test(bridge) && !/en français et en arabe/.test(bridge) && bridge.includes("Deux cultures juridiques maîtrisées pour les entreprises qui travaillent entre la France et le Maroc"), "Double culture : sans CIMAC, texte franco-marocain validé");
  const fees = html.match(/<section class="fees"[\s\S]*?<\/section>/)[0];
  ok(!/Temps passé/.test(fees) && (fees.match(/class="fee-card"/g) || []).length === 2 && !/€/.test(fees), "Honoraires : 2 cartes (forfait, résultat), sans « temps passé » ni prix");
  ok(/mediateur-consommation-avocat\.fr/.test(fees) && /Bâtonnier/.test(fees), "Honoraires : lien Médiateur de la consommation + saisine du Bâtonnier");
  const langs = (text.match(/Français, arabe, anglais/g) || []).length;
  ok(langs === 1 && /Langues/.test(html.match(/<section class="contact[^"]*"[\s\S]*?<\/section>/)[0]), "Langues affichées une seule fois, dans Contact");
  ok(text.includes("55 rue Édouard Herriot, 69002 Lyon"), "Adresse du cabinet : 55 rue Édouard Herriot, 69002 Lyon");
  ok((html.match(/href="tel:\+33698321293"/g) || []).length >= 4, "Bouton « Appeler » (tel:+33698321293) : en-tête, ouverture, contact, barre mobile");
  ok(!text.includes("06 98 32 12 93") && !html.includes("06 98 32 12 93"), "Le numéro n'est jamais écrit : seuls les boutons « Appeler » y donnent accès");
  ok(!/class="foot-cta"/.test(html), "Pied de page : plus de bandeau « Une question, un projet… » (le formulaire suffit)");
  ok(/class="header-cta" href="\/#contact">Prendre RDV/.test(html), "Bouton « Prendre RDV » dans l'en-tête");
  ok(/id="temoignages"/.test(html) && /href="\/#temoignages"/.test(html) && !/class="review"/.test(html) && /Donner mon avis sur Google/.test(html), "Témoignages : section + onglet, aucun faux avis, bouton vers la fiche Google");
  ok(/name="date_souhaitee"/.test(html) && /data-cal-ics/.test(html) && /data-cal-google/.test(html), "Formulaire : créneau souhaité + ajout à l'agenda (Google, .ics)");
  ok(/Stage \/ Alternance en cabinet d(&#39;|')avocat/.test(html) && /Cabinet Méniri/.test(html), "Parcours : « Stage / Alternance en cabinet d'avocat — Cabinet Méniri »");
  ok(!/Cabinet HM/.test(html) && /Cabinet <b>MANSOURI<\/b> Avocat/.test(html), "Nom : Cabinet MANSOURI Avocat partout");
}

// ── 2 ter. Ouverture : ≈ 1 s, une seule fois par onglet, seulement si l'on arrive sur l'accueil, jamais bloquante ──
{
  const VIS = (p) => p.evaluate(() => { const h = document.querySelector("[data-intro]"); return !!h && getComputedStyle(h).display !== "none"; });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(BASE + "/", { waitUntil: "commit" });
  await page.waitForSelector("html.intro-on [data-intro]", { timeout: 3000 });
  ok(await VIS(page), "Ouverture : logo visible dès l'arrivée sur l'accueil (onglet neuf)");
  const st = await page.evaluate(() => { const h = document.querySelector("[data-intro]"); return { pe: getComputedStyle(h).pointerEvents, aria: h.getAttribute("aria-hidden") }; });
  ok(st.pe === "none" && st.aria === "true", "Ouverture décorative : aria-hidden, ne capte aucun clic");
  await page.waitForFunction(() => !document.querySelector("[data-intro]"), null, { timeout: 4000 });
  const gone = await page.evaluate(() => performance.now());
  ok(gone < 2600, `Ouverture : retirée d'elle-même (accueil découvert à ${Math.round(gone)} ms après le début de la navigation)`);
  ok((await page.evaluate(() => document.documentElement.classList.contains("intro-on"))) === false, "Ouverture : plus aucune trace après la fin");
  await page.reload({ waitUntil: "load" });
  ok(!(await VIS(page)), "Ouverture : jamais rejouée au rechargement");
  await page.goto(BASE + "/actualites/", { waitUntil: "load" });
  await page.goBack({ waitUntil: "load" });
  ok(!(await VIS(page)), "Ouverture : jamais rejouée au retour à l'accueil (historique)");
  await page.click(".brand"); await page.waitForLoadState("load");
  ok(!(await VIS(page)), "Ouverture : jamais rejouée par un clic sur le logo");
  await ctx.close();
  // arrivée sur une page interne : la visite est marquée, l'accueil ensuite n'a pas d'ouverture
  const c2 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true });
  const p2 = await c2.newPage();
  await p2.goto(BASE + "/actualites/", { waitUntil: "load" });
  ok((await p2.evaluate(() => sessionStorage.getItem("mh_intro_seen_v1"))) === "1" && !(await VIS(p2)), "Arrivée sur une page interne : visite marquée, pas d'ouverture");
  await p2.goto(BASE + "/", { waitUntil: "load" });
  ok(!(await VIS(p2)), "Puis accueil : pas d'ouverture");
  await c2.close();
  // mouvement réduit
  const c3 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true, reducedMotion: "reduce" });
  const p3 = await c3.newPage();
  await p3.goto(BASE + "/", { waitUntil: "load" });
  ok(!(await VIS(p3)), "Ouverture : jamais si l'utilisateur demande moins de mouvement");
  await c3.close();
  // interruption : un clic retire l'ouverture immédiatement ET atteint le site
  const c4 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true });
  const p4 = await c4.newPage();
  await p4.goto(BASE + "/", { waitUntil: "commit" });
  await p4.waitForSelector("[data-intro]");
  await p4.keyboard.press("Tab");
  ok((await p4.locator("[data-intro]").count()) === 0 && (await p4.evaluate(() => document.activeElement && document.activeElement !== document.body)), "Interruption clavier : ouverture retirée, la touche Tab atteint bien le site");
  await c4.close();
  const c5 = await browser.newContext({ viewport: { width: 390, height: 844 }, intro: true });
  const p5 = await c5.newPage();
  await p5.goto(BASE + "/", { waitUntil: "commit" });
  await p5.waitForSelector("[data-intro]");
  await p5.mouse.wheel(0, 400); await p5.waitForTimeout(60);
  ok((await p5.locator("[data-intro]").count()) === 0, "Interruption (défilement, mobile) : ouverture retirée immédiatement");
  await c5.close();
  // stockage indisponible : site direct
  const c6 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true });
  await c6.addInitScript(() => { Object.defineProperty(window, "sessionStorage", { get() { throw new Error("bloqué"); } }); });
  const p6 = await c6.newPage();
  await p6.goto(BASE + "/", { waitUntil: "load" });
  ok(!(await VIS(p6)), "Stockage indisponible : le site s'affiche directement");
  await c6.close();
  // ressources de l'animation en échec : site direct
  const c7 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true });
  await c7.route("**/splash/tige.webp", (r) => r.abort());
  const p7 = await c7.newPage();
  await p7.goto(BASE + "/", { waitUntil: "load" }); await p7.waitForTimeout(150);
  ok((await p7.locator("[data-intro]").count()) === 0, "Ressource de l'animation en échec : le site s'affiche directement");
  await c7.close();
  // sans JavaScript : contenu visible, aucune ouverture
  const c8 = await browser.newContext({ viewport: { width: 1280, height: 800 }, intro: true, javaScriptEnabled: false });
  const p8 = await c8.newPage();
  await p8.goto(BASE + "/", { waitUntil: "load" });
  ok(!(await VIS(p8)) && (await p8.locator("h1").isVisible()), "Sans JavaScript : contenu visible, pas d'ouverture");
  await c8.close();
  ok(["voile", "hm", "typographie", "laurier", "tige", "feuilles"].every((n) => fs.existsSync(path.join(DIST, "splash", n + ".webp"))) && !fs.readFileSync(path.join(DIST, "js/intro.js"), "utf8").includes("__LAURIER__ */ null"), "Ouverture : calques du logo, tige et feuilles découpées, données du laurier injectées");
}

// ── 2 quater. En-tête : jamais sur deux lignes, quelle que soit la largeur ──
for (const w of [1920, 1440, 1366, 1361, 1360, 1280, 1024, 768, 390, 360]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  const r = await page.evaluate(() => {
    const hd = document.querySelector(".header-in").getBoundingClientRect();
    const vis = [...document.querySelectorAll(".brand, .nav-link, .header-actions a, .header-call-sm, .burger")].filter((e) => e.offsetParent && e.getBoundingClientRect().width);
    const rects = vis.map((e) => e.getBoundingClientRect());
    const oneLine = vis.every((e) => { const rs = e.getClientRects(); return rs.length === 1 || e.classList.contains("brand"); }) && [...document.querySelectorAll(".nav-link, .brand-name")].filter((e) => e.offsetParent).every((e) => e.getBoundingClientRect().height < 50);
    const inside = rects.every((q) => q.top >= hd.top - 1 && q.bottom <= hd.bottom + 1 && q.right <= innerWidth + 1 && q.left >= -1);
    let overlap = false;
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], b = rects[j]; if (vis[i].contains(vis[j]) || vis[j].contains(vis[i])) continue; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap = true; }
    return { oneLine, inside, overlap };
  });
  ok(r.oneLine && r.inside && !r.overlap, `${w}px : en-tête sur une ligne, rien ne déborde ni ne se chevauche`);
  await ctx.close();
}

// ── 3. Clavier ──
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.keyboard.press("Tab");
  ok(await page.evaluate(() => document.activeElement?.textContent === "Aller au contenu"), "Premier Tab → « Aller au contenu »");
  const burger = page.locator("[data-burger]");
  await burger.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(400);
  ok((await burger.getAttribute("aria-expanded")) === "true" && (await page.evaluate(() => document.activeElement?.closest("[data-menu]") !== null)), "Menu mobile ouvert au clavier, focus dans le menu");
  await page.keyboard.press("Escape"); await page.waitForTimeout(800);
  ok((await burger.getAttribute("aria-expanded")) === "false" && (await page.evaluate(() => document.activeElement?.hasAttribute("data-burger"))) && (await page.locator("[data-menu]").isHidden()), "Échap ferme le menu et rend le focus au bouton");
  await page.getByRole("tab", { name: "Expérience professionnelle" }).focus(); await page.keyboard.press("ArrowRight");
  ok((await page.getByRole("tab", { name: "Formation" }).getAttribute("aria-selected")) === "true" && (await page.locator("#panel-form").isVisible()), "Onglets du parcours : flèche droite → « Formation » affiché");
  await page.locator('[data-chips="objet"] input').first().focus(); await page.keyboard.press("ArrowRight");
  ok(await page.evaluate(() => document.activeElement?.value === "Rendez-vous urgent" && document.activeElement.checked), "Pastilles du formulaire utilisables au clavier (flèches)");
  const box = await page.locator(".dock-main").boundingBox();
  ok(box && box.height >= 44, `Bouton d'action mobile ≥ 44 px (${box && Math.round(box.height)} px)`);
  await ctx.close();
}

// ── 3 bis. Animations demandées : Sticky Nav, Drop Down Menu, Tilt Card, Smooth Scrolling ; date / moment / météo ──
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => document.documentElement.classList.contains("lenis")), "Smooth Scrolling : défilement fluide actif (Lenis)");
  await page.evaluate(() => scrollTo(0, 4000)); await page.waitForTimeout(700);
  const hb = await page.locator("[data-header]").boundingBox();
  ok(hb.y >= -1 && (await page.locator("[data-header]").getAttribute("class")).includes("is-solid"), "Sticky Nav : l'en-tête reste visible et se resserre après défilement");
  const lignes = await page.$$eval(".nav > ul > li > .nav-link, .header-cta", (l) => l.map((el) => { const t = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); const rg = document.createRange(); rg.selectNodeContents(t); const q = rg.getBoundingClientRect(); return Math.round(q.top + q.height / 2); }));
  ok(new Set(lignes).size === 1, `Menu : tous les mots alignés sur la même ligne, « Expertises » compris (${lignes.join(", ")})`);
  const ddBtn = page.locator(".dd-btn");
  await ddBtn.focus(); await page.keyboard.press("Enter");
  ok((await ddBtn.getAttribute("aria-expanded")) === "true" && (await page.locator("#dd-exp").isVisible()), "Drop Down Menu : « Expertises » s'ouvre au clavier");
  await page.keyboard.press("ArrowDown");
  ok(await page.evaluate(() => document.activeElement?.closest("#dd-exp") !== null), "Drop Down Menu : flèche bas → premier lien");
  await page.keyboard.press("Escape");
  ok((await ddBtn.getAttribute("aria-expanded")) === "false" && (await page.evaluate(() => document.activeElement?.classList.contains("dd-btn"))), "Drop Down Menu : Échap ferme et rend le focus");
  await page.locator(".dd").hover(); await page.waitForTimeout(200);
  ok(await page.locator("#dd-exp").isVisible(), "Drop Down Menu : s'ouvre au survol de la souris");
  const dd = await page.locator("#dd-exp").evaluate((p) => { const r = p.getBoundingClientRect(); return [...p.querySelectorAll("a")].every((a) => { const q = a.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + 1 && q.bottom <= r.bottom + 1; }) && r.right <= innerWidth; });
  ok(dd, "Drop Down Menu : les 4 expertises tiennent dans le panneau (rien ne déborde)");
  await page.mouse.move(5, 500); await page.waitForTimeout(400);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  ok((await page.locator(".day-slide, .day-dial, [data-day-pause]").count()) === 0, "Ouverture : plus de défilement matin / midi / soir, ni cadran");
  const info = await page.locator(".day-info").innerText();
  ok(/\d{4}/.test(info) && /à Lyon/.test(info) && /4 °C, couvert/.test(info), `Ouverture : date, moment de la journée et météo (${info.replace(/\s+/g, " ")})`);
  await ctx.close();
}

// ── 3 ter. Une seule photo de Lyon, celle du moment présent, partout sur le site ──
for (const [heure, attendu] of [["2026-12-09T23:30:00+01:00", "nuit"], ["2026-12-09T12:10:00+01:00", "midi"], ["2026-12-09T06:00:00+01:00", "aube"], ["2026-12-09T03:00:00+01:00", "nuit"]]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(heure));
  const vus = new Set(); page.on("request", (r) => { const m = r.url().match(/lyon-([a-z-]+)-\d+\.webp/); if (m) vus.add(m[1]); });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
  await page.waitForTimeout(300);
  const srcs = await page.$$eval("img[data-moment-img]", (l) => [...new Set(l.map((i) => i.getAttribute("src")?.match(/lyon-([a-z-]+)-\d/)?.[1]))]);
  ok(srcs.length === 1 && srcs[0] === attendu && [...vus].join() === attendu, `${heure.slice(11, 16)} à Paris → photo « ${attendu} » partout (images : ${srcs.join()}, téléchargées : ${[...vus].join()})`);
  await ctx.close();
}

// ── 3 quater. Chaque section tient dans l'écran ; « Écrire au cabinet » mène au formulaire entier ──
for (const [w, h] of [[1440, 900], [1366, 768], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(400);
  const trop = await page.$$eval("main > section", (l, vh) => l.filter((s) => s.getBoundingClientRect().height > (s.classList.contains("hero") ? vh + 70 : vh) + 2).map((s) => s.id || s.className.split(" ")[0]), h - 70);
  ok(trop.length === 0, `${w}×${h} : chaque section tient dans l'écran${trop.length ? ` (trop hautes : ${trop.join(", ")})` : ""}`);
  const cards = await page.locator(".exp-card").evaluateAll((l) => l.map((c) => c.getBoundingClientRect()));
  ok(cards.length === 4 && cards.every((r) => r.right <= w && r.left >= 0) && new Set(cards.map((r) => Math.round(r.top))).size === 1, `${w}×${h} : les 4 cartes d'expertise visibles côte à côte`);
  await page.locator(".dd-btn").hover(); await page.waitForTimeout(300);
  await page.locator(".dd-all").click(); await page.waitForTimeout(2200);
  const op = await page.locator(".exp-card").evaluateAll((l) => l.map((c) => +getComputedStyle(c).opacity));
  const ex = await page.locator("#expertises").boundingBox();
  ok(op.every((o) => o === 1) && Math.abs(ex.y - 70) <= 3, `${w}×${h} : menu « Vue d'ensemble des expertises » → section entière, 4 cartes affichées`);
  await page.locator(".header-cta").click(); await page.waitForTimeout(2200);
  const c = await page.locator("#contact").boundingBox();
  ok(Math.abs(c.y - 70) <= 3 && c.y + c.height <= h + 2, `${w}×${h} : « Écrire au cabinet » (haut) → section contact entière, sous l'en-tête (haut ${Math.round(c.y)} px, bas ${Math.round(c.y + c.height)} px)`);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(400);
  await page.locator(".steps").scrollIntoViewIfNeeded(); await page.waitForTimeout(1600);
  const ecarts = await page.evaluate(() => { const l = document.querySelector(".steps-line").getBoundingClientRect(); return [...document.querySelectorAll(".step-dot")].map((d) => { const q = d.getBoundingClientRect(); return Math.abs(q.top + q.height / 2 - (l.top + l.height / 2)); }); });
  const hauts = await page.$$eval(".step", (l) => l.map((e) => Math.round(e.getBoundingClientRect().height)));
  ok(ecarts.every((e) => e <= 1.5) && new Set(hauts).size === 1, `Méthode : les 4 points centrés sur la ligne (écarts ${ecarts.map((e) => e.toFixed(1)).join(", ")} px), cartes de même hauteur`);
  const step4 = page.locator(".step").nth(3); const b4 = await step4.boundingBox();
  await page.mouse.move(b4.x + b4.width / 2, b4.y + b4.height / 2); await page.waitForTimeout(700);
  ok((await step4.evaluate((e) => getComputedStyle(e).transform)) !== "none", "Méthode : chaque carte réagit au survol (testé sur la 4e)");
  await page.locator(".fee-card").nth(1).scrollIntoViewIfNeeded(); await page.waitForTimeout(1500);
  const fb = await page.locator(".fee-card").nth(1).boundingBox(); await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await page.waitForTimeout(700);
  const recouvre = await page.evaluate(() => { const leg = document.querySelector(".fees-legal").getBoundingClientRect(); return [...document.querySelectorAll(".fee-card")].some((c) => c.getBoundingClientRect().bottom > leg.top - 4); });
  ok(!recouvre, "Honoraires : au survol, aucune carte ne déborde sur l'encadré « En cas de différend »");
  const card = page.locator(".exp-card").first();
  await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
  const bx = await card.boundingBox();
  await page.mouse.move(bx.x + bx.width * 0.85, bx.y + bx.height * 0.2); await page.waitForTimeout(700);
  const tr = await card.evaluate((e) => e.style.transform);
  ok(/rotate[XY]/.test(tr) || /matrix3d/.test(tr), `Tilt Card : la carte s'incline sous la souris (${tr.slice(0, 40)}…)`);
  await ctx.close();
}

// ── 4. Mouvement réduit ──
{
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal], .sw > span, .w")].filter((e) => getComputedStyle(e).opacity !== "1").length);
  ok(!(await page.evaluate(() => document.documentElement.classList.contains("motion"))) && hidden === 0, `Réduire les animations : aucune animation, tout le contenu visible (${hidden} élément masqué)`);
  await ctx.close();
}

// ── 5. Sans JavaScript : contenu lisible ──
{
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  ok((await page.locator("#t-cabinet").isVisible()) && (await page.locator(".exp-card").first().isVisible()), "Sans JavaScript : contenu visible");
  await ctx.close();
}

// ── 6. Accessibilité axe-core ──
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "load" });
    await page.waitForTimeout(150);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    const h1 = await page.locator("h1").count();
    const lang = await page.getAttribute("html", "lang");
    const noAlt = await page.locator("img:not([alt])").count();
    const v = r.violations.map((x) => `${x.id}(${x.nodes.length}) ${x.nodes[0]?.target}`);
    ok(!v.length && h1 === 1 && lang === "fr" && !noAlt, `axe ${vp.width}px ${p} — ${v.length} violation(s), ${h1} H1${v.length ? "\n     " + v.join("\n     ") : ""}`);
  }
  await ctx.close();
}

await browser.close();
server.close();
console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);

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
  const email = page.getByLabel("E-mail");
  await email.fill("jeanne@"); await email.press("Tab");
  ok((await email.getAttribute("aria-invalid")) === "true" && (await email.getAttribute("aria-describedby")).includes("email-err"), "E-mail invalide signalé dès la sortie du champ (aria-invalid + message relié)");
  ok((await page.locator("[data-live]").innerText()).includes("E-mail"), "Erreur annoncée aux lecteurs d'écran (zone aria-live)");
  await email.fill("jeanne.test@exemple.fr");
  ok((await email.getAttribute("aria-invalid")) === "false", "Erreur retirée dès la correction");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  ok(await page.evaluate(() => document.activeElement?.matches("[data-summary]")), "Envoi incomplet → récapitulatif des erreurs focalisé");
  ok((await page.locator("[data-summary] a").count()) === 4, "Récapitulatif : un lien par champ à corriger (4)");
  ok(!(await page.getByRole("checkbox").isChecked()), "Case de consentement non pré-cochée");
  await page.getByLabel("Nom et prénom").fill("Jeanne Test");
  await page.getByLabel("Objet").selectOption("Rendez-vous");
  await page.locator("#f-domaine").selectOption("Droit des sociétés");
  await page.getByLabel("Votre message").fill("Bonjour, je souhaite créer une SAS avec deux associés et rédiger un pacte.");
  await page.getByRole("checkbox").check();
  const n0 = posts.length;
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await page.getByRole("heading", { name: "Votre demande a bien été envoyée" }).waitFor({ timeout: 5000 });
  const body = new URLSearchParams(posts[n0] || "");
  ok(posts.length === n0 + 1 && body.get("form-name") === "contact" && body.get("email") === "jeanne.test@exemple.fr" && body.get("objet") === "Rendez-vous" && body.get("consentement") === "oui" && body.get("bot-field") === "",
    "Envoi au format Netlify Forms (form-name, champs, consentement, champ piège vide)");
  ok(await page.evaluate(() => document.activeElement?.matches("[data-done]")), "Confirmation affichée et focalisée");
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
  await page.getByRole("tab", { name: "Vision" }).focus(); await page.keyboard.press("ArrowRight");
  ok((await page.getByRole("tab", { name: "Engagements" }).getAttribute("aria-selected")) === "true" && (await page.locator("#panel-engagements").isVisible()), "Onglets : flèche droite → « Engagements » affiché");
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
  await page.locator('.hero-cta a[href="#expertises"]').click(); await page.waitForTimeout(2200);
  const op = await page.locator(".exp-card").evaluateAll((l) => l.map((c) => +getComputedStyle(c).opacity));
  const ex = await page.locator("#expertises").boundingBox();
  ok(op.every((o) => o === 1) && Math.abs(ex.y - 70) <= 3, `${w}×${h} : « Découvrir les expertises » → section entière, 4 cartes affichées`);
  await page.locator(".header-cta").click(); await page.waitForTimeout(2200);
  const c = await page.locator("#contact").boundingBox();
  ok(Math.abs(c.y - 70) <= 3 && c.y + c.height <= h + 2, `${w}×${h} : « Écrire au cabinet » (haut) → section contact entière, sous l'en-tête (haut ${Math.round(c.y)} px, bas ${Math.round(c.y + c.height)} px)`);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.locator(".foot-link").click(); await page.waitForTimeout(2200);
  const c2 = await page.locator("#contact").boundingBox();
  ok(Math.abs(c2.y - 70) <= 3, `${w}×${h} : « Écrire au cabinet » (pied de page) → section contact (haut ${Math.round(c2.y)} px)`);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(400);
  const card = page.locator(".fee-card").first();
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

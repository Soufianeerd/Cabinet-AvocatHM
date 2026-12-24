/**
 * ============================================================
 *  CONSTRUCTION DU SITE  —  `npm run build`  →  dossier dist/
 * ============================================================
 *  Netlify lance ce script à chaque mise à jour du dépôt GitHub.
 *  Il assemble les pages HTML à partir de src/templates et src/data,
 *  convertit les articles Markdown de content/actualites,
 *  puis copie styles, scripts, images et l'espace de publication /admin.
 */
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { site } from "./src/data/site.mjs";
import { expertises } from "./src/data/expertises.mjs";
import { home } from "./src/templates/home.mjs";
import { expertisePage, newsPage, articlePage, legalPage, privacyPage, cookiesPage, thanksPage, notFoundPage } from "./src/templates/pages.mjs";

const OUT = "dist";
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, content) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
const copyDir = (from, to) => fs.cpSync(from, path.join(OUT, to), { recursive: true });

/* ---------- Articles : content/actualites/*.md ---------- */
function frontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, content: raw };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^".*"$|^'.*'$/.test(v)) v = v.slice(1, -1);
    data[kv[1]] = v === "true" ? true : v === "false" ? false : v;
  }
  return { data, content: m[2] };
}
const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const IMAGES = new Set(fs.readdirSync("src/img").map((f) => f.replace(/-\d+\.webp$/, "")));

const articles = fs
  .readdirSync("content/actualites")
  .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
  .map((f) => {
    const { data, content } = frontmatter(fs.readFileSync(path.join("content/actualites", f), "utf8"));
    const date = String(data.date || "").slice(0, 10) || new Date().toISOString().slice(0, 10);
    return {
      slug: f.replace(/\.md$/, ""),
      title: data.title || "Sans titre",
      date,
      dateLabel: dateFmt.format(new Date(date + "T12:00:00Z")),
      category: data.category || "Droit des affaires",
      excerpt: data.excerpt || "",
      image: IMAGES.has(data.image) ? data.image : "bibliotheque",
      draft: data.draft === true,
      // espaces insécables avant : ; ? ! dans le texte (pas dans les balises)
      html: marked.parse(content).replace(/>([^<]+)</g, (m, t) => `>${t.replace(/ ([:;?!»])/g, "\u00a0$1")}<`),
      minutes: Math.max(1, Math.round(content.split(/\s+/).length / 220)),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

/* ---------- Pages ---------- */
write("index.html", home({ articles }));
for (const e of expertises) write(`expertises/${e.slug}/index.html`, expertisePage(e));
write("actualites/index.html", newsPage(articles));
for (const a of articles) write(`actualites/${a.slug}/index.html`, articlePage(a));
write("mentions-legales/index.html", legalPage());
write("confidentialite/index.html", privacyPage());
write("cookies/index.html", cookiesPage());
write("merci/index.html", thanksPage());
write("404.html", notFoundPage());

/* ---------- Styles : src/css/*.css assemblés dans l'ordre numérique ---------- */
const css = fs
  .readdirSync("src/css")
  .filter((f) => f.endsWith(".css"))
  .sort()
  .map((f) => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join("src/css", f), "utf8"))
  .join("\n");
write("css/site.css", css);

/* ---------- Scripts, bibliothèques, images, fichiers fixes ---------- */
copyDir("src/js", "js");
write("js/vendor/gsap.min.js", fs.readFileSync("node_modules/gsap/dist/gsap.min.js"));
write("js/vendor/ScrollTrigger.min.js", fs.readFileSync("node_modules/gsap/dist/ScrollTrigger.min.js"));
write("js/vendor/lenis.min.js", fs.readFileSync("node_modules/lenis/dist/lenis.min.js"));
// Écran d'ouverture 3D : Three.js réduit au strict nécessaire (tree-shaking) et minifié dans un seul fichier
{
  const { buildSync } = await import("esbuild");
  const out = buildSync({ entryPoints: ["src/js/splash.js"], bundle: true, minify: true, format: "esm", target: "es2019", write: false, legalComments: "none" });
  write("js/splash.js", out.outputFiles[0].text);
}
copyDir("src/img", "img");
copyDir("static", ".");
copyDir("admin", "admin");

/* ---------- Référencement ---------- */
const urls = ["/", ...expertises.map((e) => `/expertises/${e.slug}/`), "/actualites/", ...articles.map((a) => `/actualites/${a.slug}/`), "/mentions-legales/", "/confidentialite/", "/cookies/"];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${site.url}${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /merci/\n\nSitemap: ${site.url}/sitemap.xml\n`);

console.log(`✓ Site construit dans ${OUT}/ : ${urls.length + 3} pages, ${articles.length} article(s), adresse ${site.url}`);

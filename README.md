# Cabinet HM — site vitrine

Site de **Me Hager Mansouri, avocate au Barreau de Lyon** (Cabinet HM).
Site statique HTML / CSS / JavaScript, animé avec GSAP + ScrollTrigger et Lenis.

## Animations

| Animation | Où | Code |
|---|---|---|
| **Lyon de l'aube à la nuit** | Fond de l'ouverture : 8 photos de Lyon (aube, matin, midi, après-midi, début de soirée, soirée, crépuscule, nuit). Démarre sur le moment réel à Lyon, avance toutes les 6 s, bouton pause, clic sur un moment | `main.js` partie 3 bis · photos `src/img/lyon-*.webp` · libellés `src/data/parcours.mjs` (`moments`) |
| **Tilt Card** | Cartes expertises, méthode, honoraires, actualités : inclinaison 3D sous la souris + reflet lumineux | `main.js` partie 16 |
| **Scroll Reveal** | Titres mot à mot, paragraphes, photo de Me Mansouri dévoilée en rideau, frises, ligne des étapes | `main.js` parties 4, 5, 14, 15 |
| **Sticky Nav** | En-tête toujours visible, se resserre au défilement, souligne la section en cours | `main.js` partie 2 |
| **Drop Down Menu** | Menu « Expertises » : survol, clic ou clavier (Entrée, flèches, Échap) | `main.js` partie 2 bis |
| **Smooth Scrolling** | Défilement fluide de toute la page et des liens d'ancre | `main.js` partie 1 |

Toutes sont coupées si le système demande de réduire les animations ; le contenu reste complet.
Pas de base de données, pas de serveur à gérer : Netlify construit et héberge le site, et envoie les demandes du formulaire par e-mail.

## Mettre en ligne sur Netlify (5 minutes)

1. Netlify → **Add new project → Import an existing project → GitHub** → choisir `Soufianeerd/Cabinet-AvocatHM`.
2. Netlify lit `netlify.toml` tout seul : commande `npm run build`, dossier publié `dist`. Rien à changer → **Deploy**.
3. **Recevoir les demandes par e-mail** : Netlify → le projet → **Forms** → activer la détection des formulaires (*Enable form detection*) puis **redéployer une fois** (Deploys → Trigger deploy).
   Ensuite : **Project configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification → Email notification** → formulaire `contact` → adresse e-mail de Me Mansouri.
   Chaque demande arrive alors dans sa boîte mail (et reste consultable dans l'onglet Forms). Anti-spam inclus : champ piège + filtre Akismet de Netlify.
4. **Nom de domaine** : *Domain management → Add a domain*, puis suivre les indications DNS de Netlify. Ensuite, dans *Project configuration → Environment variables*, ajouter `SITE_URL = https://www.le-domaine.fr` et redéployer (balises Google et sitemap).

Chaque `git push` sur `main` redéploie le site automatiquement.

## Modifier le contenu

| Je veux changer… | Fichier |
|---|---|
| Téléphone, e-mail, adresse, horaires, SIRET, honoraires, photo de Me Mansouri | `src/data/site.mjs` — une valeur vide n'est **pas affichée** |
| Le parcours (frise) | `src/data/parcours.mjs` |
| Les 4 expertises et leurs FAQ | `src/data/expertises.mjs` |
| Les textes de l'accueil | `src/templates/home.mjs` (une partie commentée par section) |
| Les couleurs, tailles de texte | `src/css/01-tokens.css` |
| Une animation | `src/js/main.js` (sommaire numéroté en haut du fichier) |
| Un article | via `/admin` (voir plus bas) ou `content/actualites/*.md` |

Photos : `src/img/<nom>-640.webp`, `-1280.webp`, `-2000.webp` (trois tailles par photo). Pour la photo de Me Mansouri : déposer `src/img/hager-mansouri.webp` (portrait, format 4:5) et écrire `photo: "hager-mansouri.webp"` dans `src/data/site.mjs`.

## Travailler en local

```bash
npm install
npm run dev        # construit puis ouvre http://localhost:4173
npm test           # construit puis teste (Chrome requis) : formulaire, clavier, accessibilité, erreurs JS
```

## Espace de publication des articles (`/admin`)

Me Mansouri peut publier ses articles sans toucher au code (Decap CMS). Mise en place, une fois :
1. GitHub → *Settings → Developer settings → OAuth Apps → New OAuth App* : *Homepage URL* = l'adresse du site, *Authorization callback URL* = `https://api.netlify.com/auth/done`. Copier le *Client ID* et créer un *Client secret*.
2. Netlify → *Project configuration → Access & security → OAuth → Install provider* → GitHub → coller l'ID et le secret.
3. Ajouter le compte GitHub de Me Mansouri comme collaborateur du dépôt.

Guide d'utilisation d'une page : `docs/GUIDE-PUBLIER-UN-ARTICLE.md`.

## Structure

```
build.mjs            assemble le site dans dist/ (lancé par Netlify)
src/data/            informations du cabinet, parcours, expertises
src/templates/       pages HTML (accueil, expertises, articles, pages légales, formulaire)
src/css/             styles, numérotés dans l'ordre de chargement
src/js/main.js       animations et interactions, commentées
src/img/             photos (Unsplash, crédits dans les mentions légales)
content/actualites/  articles en Markdown
admin/               espace de publication Decap CMS
static/              favicon, image de partage
tests/               tests automatiques
docs/                guide de publication, informations à fournir
```

## Accessibilité, conformité

- WCAG 2.2 AA vérifié avec axe-core sur toutes les pages (ordinateur et mobile), navigation clavier complète, focus visible, un seul H1 par page.
- Les animations sont coupées si le système demande de réduire les animations ; sans JavaScript, tout le contenu reste lisible.
- Aucun cookie, aucun traceur, aucun service tiers chargé : pas de bandeau cookies nécessaire.
- Déontologie : pas de « spécialiste », pas de témoignage, pas de promesse de résultat ; médiateur de la consommation et règles de la profession dans les mentions légales.

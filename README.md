# Cabinet HM — site vitrine

Site de **Me Hager Mansouri, avocate au Barreau de Lyon** (Cabinet HM).
Site statique HTML / CSS / JavaScript, animé avec GSAP + ScrollTrigger et Lenis.

## Animations

| Animation | Où | Code |
|---|---|---|
| **Lyon au moment présent** | Une seule photo de Lyon pour tout le site (ouverture, fonds de sections, pied de page), choisie selon l'heure de Paris : aube (5 h), matin (8 h), midi (11 h), après-midi (14 h), début de soirée (17 h), soirée (19 h), crépuscule (20 h 30), nuit (22 h). Seule cette photo est téléchargée | `partials.mjs` (`MOMENT_BOOT`, `momentImg`) · horaires `src/data/parcours.mjs` (`moments`) · photos `src/img/lyon-*.webp` |
| **Date, moment et météo** | Bas de l'ouverture : « Mercredi 9 décembre 2026 · Le midi à Lyon · 4 °C, couvert ». Météo via la fonction Netlify `/api/meteo` (Open-Meteo, cache 15 min) ; masquée si indisponible | `main.js` partie 3 bis · `netlify/functions/meteo.mjs` |
| **Sections plein écran** | Sur ordinateur, chaque section occupe exactement l'écran sous l'en-tête (1366×768 à 1920×1080 testés) ; un clic dans le menu ou sur « Écrire au cabinet » l'amène juste sous l'en-tête | `05-home.css` (fin du fichier) · `02-base.css` (`scroll-padding-top`) |
| **Tilt Card** | Les 4 cartes expertises (côte à côte, cascade à l'apparition), méthode, honoraires, actualités : inclinaison 3D sous la souris + reflet lumineux | `main.js` partie 16 |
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

## Version « Cabinet MANSOURI Avocat » (décembre 2026)

Réglages rapides, tous dans `src/data/site.mjs` :

| Réglage | Où | Valeurs |
|---|---|---|
| Thème de couleurs | `theme` | `"vert"` (par défaut), `"bleu"`, `"rouge"`, `"ivoire"` — couleurs définies dans `src/css/01-tokens.css` |
| Bouton « Prendre RDV » | `rdvUrl` | `"/#contact"` (formulaire) ou un lien Calendly / Cal.com |
| Témoignages | `showTestimonials` + `src/data/temoignages.mjs` | `false` tant qu'il n'y a pas d'avis réels, spontanés et non sollicités (RIN). Le lien du menu et la section apparaissent dès que c'est `true` et qu'il y a au moins un avis |
| Avis Google | `reviewsUrl` | lien de la fiche Google, affiché avec les témoignages |
| Téléphone, adresse, e-mail | `contact` | e-mail provisoire à remplacer par l'adresse Zimbra en janvier |

- **Logo** : détouré depuis le fichier vert fourni, dans `static/logo/` (or clair pour fonds sombres, or foncé pour fonds clairs, monogramme seul pour l'en-tête et le favicon).
- **Ouverture** (`src/js/intro.js`, ≈ 2,4 s, mobile ≈ 2,1 s, avec une traînée qui s'estompe derrière le laurier) : une seule fois par onglet, et seulement si la première page vue est l'accueil (clé `sessionStorage` `mh_intro_seen_v1`, posée dès la première page). Jamais rejouée : rechargement, retour, clic sur le logo. Décision prise dans le `<head>` (aucun flash) ; sans JavaScript, mouvement réduit, stockage bloqué ou ressources en retard (> 300 ms) : site affiché directement. Décorative et non bloquante : `aria-hidden`, `pointer-events: none`, retirée au premier clic, toucher, défilement ou touche (sans annuler l'action), garde-fou 0,9 s après la fin prévue. Le laurier est redessiné sur un canvas : tige redressée posée en tranches le long d'une ligne centrale de longueur constante, feuilles attachées à leur point de la tige avec un léger retard de la pointe ; deux panneaux (velours + logo) s'ouvrent au centre. Découpe du laurier : `python3 tools/laurier-decoupe.py` (produit `tige.webp`, `feuilles.webp`, `laurier.json` à partir de `static/splash/laurier.webp`).
- **Sections vert roi** : Expertises, Méthode et Contact (classe `sec-green`), en alternance avec les sections ivoire. Pied de page : photo de Lyon du moment, assombrie, et « Cabinet Mansouri » en filigrane.
- **Conviction** : vraie photo de la balance de la justice (`src/img/balance-justice-*.webp`, Unsplash — Tingey Injury Law Firm).
- **Formulaire** : objet et domaine en pastilles cliquables, nom, e-mail et téléphone obligatoires, message facultatif. Envoi par Netlify Forms (inchangé).
- **À faire côté back-end (phase 2)** : rappels avec Resend (accusé de réception, e-mail à l'avocate avec les boutons « 30 min / 1 h / dans la journée », confirmation au prospect, fichier .ics), espace d'administration (thème, témoignages, honoraires), DNS OVH vers Netlify sans toucher aux MX Zimbra.

- **Téléphone** : le numéro n'est jamais écrit sur le site ; seuls les boutons « Appeler » y donnent accès (`tel:`).
- **Veille juridique hebdomadaire** : une tâche programmée prépare chaque semaine un article de veille (droit des affaires) sur une branche `veille/AAAA-MM-JJ` avec une Pull Request ; rien n'est publié sans relecture et accord de Me Mansouri (fusion de la PR).

## Prendre RDV, témoignages, agenda

- **Prendre RDV** : par défaut vers le formulaire (`/#contact`). Pour Calendly ou Cal.com, définir la variable Netlify `RDV_URL` (ex. `https://cal.com/…`) et redéployer : tous les boutons basculent et s'ouvrent dans un nouvel onglet.
- **Témoignages** : interrupteur `showTestimonials` dans `src/data/site.mjs`, avis réels dans `src/data/temoignages.mjs`. Tant que la liste est vide, la section invite sobrement à laisser un avis sur Google. Lien de la fiche : variable Netlify `REVIEWS_URL` (sinon recherche Google du cabinet).
- **Agenda** : champs facultatifs « Rendez-vous souhaité le / Vers ». Après l'envoi, le visiteur peut ajouter le créneau (marqué « à confirmer ») à Google Agenda ou via un fichier .ics (Apple, Outlook).

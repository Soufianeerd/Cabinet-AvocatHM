# Informations à fournir

Rien de manquant ne s'affiche sur le site : chaque information vide est simplement masquée.
Dès qu'elle est saisie dans `src/data/site.mjs`, elle apparaît automatiquement (contact, pied de page, mentions légales, données Google).

Déjà renseigné (CV et LinkedIn) : photo, langues, e-mail (mansourihager@gmail.com), parcours complet, formation.

## Obligatoires dans les mentions légales (à fournir rapidement)
- Adresse professionnelle (`contact.address`, `contact.postalCode`)
- Téléphone professionnel (`contact.phoneDisplay`, `contact.phoneE164`)
- Structure d'exercice, SIRET, n° de TVA (`legal.structure`, `legal.siret`, `legal.vat`)
- Assurance de responsabilité civile professionnelle (`legal.insurer`)
- Durée de conservation des demandes de contact (`legal.dataRetention`, ex. « 3 ans après le dernier contact »)

## Pour enrichir le site
- Horaires, taux horaire, conditions du premier échange, aide juridictionnelle
- Une adresse e-mail professionnelle sur le nom de domaine du cabinet (remplacera l'adresse Gmail)
- Nom de domaine définitif (variable `SITE_URL` sur Netlify)

## À valider avec Me Mansouri
- Positionnement : cabinet à son compte (« Cabinet HM ») — son LinkedIn indique qu'elle cherche aussi une collaboration à partir de janvier 2027
- Dates du parcours : le site suit son CV (M1 2011–2012, M2 2018–2019), LinkedIn indique d'autres dates
- Textes des 4 expertises et des FAQ, et les 3 articles « En relecture »
- Origine des photos de Lyon fournies (droits d'utilisation)
- Déclarer le site et son nom de domaine à l'Ordre des avocats de Lyon

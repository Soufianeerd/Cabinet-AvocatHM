# Informations à fournir

Rien de manquant ne s'affiche sur le site : chaque information vide est simplement masquée.
Dès qu'elle est saisie dans `src/data/site.mjs`, elle apparaît automatiquement (contact, pied de page, mentions légales, données Google).

## Obligatoires dans les mentions légales (à fournir rapidement)
- Adresse professionnelle (`contact.address`, `contact.postalCode`)
- Téléphone et e-mail professionnels (`contact.phoneDisplay`, `contact.phoneE164`, `contact.email`)
- Structure d'exercice, SIRET, n° de TVA (`legal.structure`, `legal.siret`, `legal.vat`)
- Assurance de responsabilité civile professionnelle (`legal.insurer`)
- Durée de conservation des demandes de contact (`legal.dataRetention`, ex. « 3 ans après le dernier contact »)

## Pour enrichir le site
- Photo professionnelle de Me Mansouri (remplace la carte monogramme dans « Parcours »)
- Horaires, langues de travail
- Taux horaire, conditions du premier échange, aide juridictionnelle
- Intitulés exacts des Master 1 et Master 2 (`src/data/parcours.mjs`)
- Nom de domaine définitif (variable `SITE_URL` sur Netlify)

## À relire par Me Mansouri
- Textes des 4 expertises et des FAQ (`src/data/expertises.mjs`)
- Les 3 articles marqués « En relecture »
- Mention des cabinets de stage dans son parcours
- Déclarer le site et son nom de domaine à l'Ordre des avocats de Lyon

/**
 * DOMAINES D'INTERVENTION — tirés des compétences LinkedIn de Me Mansouri.
 * Déontologie : jamais « spécialiste » (pas de certificat), jamais de promesse de résultat.
 * Chaque domaine génère sa page /expertises/<slug>/ avec sa FAQ.
 * image : nom d'une photo de src/img (sans taille ni extension).
 */
export const expertises = [
  {
    slug: "droit-des-societes",
    image: "plume-or",
    title: "Droit des sociétés",
    benefit: "Créer, organiser et faire évoluer votre société sur des bases solides.",
    seoTitle: "Avocat droit des sociétés à Lyon",
    seoDescription:
      "Création de société, statuts, pacte d'associés, assemblées et cessions de titres : Cabinet MANSOURI Avocat, avocate en droit des sociétés à Lyon.",
    intro: [
      "Les statuts et les accords entre associés fixent les règles du jeu pour des années. Une clause mal pensée se paie souvent au moment d'un désaccord ou d'une cession.",
      "Le cabinet vous aide à choisir une structure adaptée à votre projet, à rédiger des documents clairs et à sécuriser les grandes étapes de la vie de votre société.",
    ],
    forWhom: "Créateurs d'entreprise, dirigeants, associés de SAS, SARL et sociétés civiles.",
    services: [
      "Choix de la forme sociale et rédaction des statuts",
      "Pacte d'associés : gouvernance, agrément, sortie des associés",
      "Assemblées générales, approbation des comptes, procès-verbaux",
      "Modifications statutaires : transfert de siège, changement d'objet, de dirigeant",
      "Formalités de création, de modification et de radiation ; dépôt et protection de marques",
      "Cessions de parts sociales et d'actions",
      "Prévention et gestion des différends entre associés",
    ],
    faq: [
      {
        q: "SAS ou SARL : comment choisir ?",
        a: "La SAS offre une grande liberté de rédaction des statuts ; la SARL obéit à un cadre légal plus encadré. Le choix dépend aussi du régime social du dirigeant : le président de SAS est assimilé salarié, le gérant majoritaire de SARL relève du régime des indépendants. Le bon choix se fait au cas par cas, selon votre projet, vos associés et votre rémunération.",
      },
      {
        q: "Qu'est-ce qu'un pacte d'associés ?",
        a: "C'est un contrat conclu entre associés, en complément des statuts. Il n'est pas publié, ce qui permet d'y organiser confidentiellement la gouvernance, l'entrée et la sortie des associés ou la répartition des pouvoirs.",
      },
      {
        q: "Un avocat est-il obligatoire pour rédiger des statuts ?",
        a: "Non. En revanche, des statuts types couvrent rarement les situations propres à votre projet. Un accompagnement permet d'anticiper les points sensibles : arrivée d'un associé, départ, décès, désaccord, cession.",
      },
    ],
  },
  {
    slug: "contrats-droit-commercial",
    image: "plume-encre",
    title: "Contrats et droit commercial",
    benefit: "Des contrats clairs qui protègent votre activité et limitent les litiges.",
    seoTitle: "Avocat droit des contrats et droit commercial à Lyon",
    seoDescription:
      "Rédaction et négociation de contrats commerciaux, conditions générales de vente, contrats de prestation et de partenariat : Cabinet MANSOURI Avocat, avocate à Lyon.",
    intro: [
      "Un contrat bien rédigé dit ce qui se passe quand tout va bien, et surtout quand quelque chose se passe mal : retard, impayé, rupture, désaccord.",
      "Le cabinet rédige, relit et négocie vos contrats, en langage clair, pour qu'ils servent réellement votre activité.",
    ],
    forWhom: "Entreprises, commerçants, prestataires de services, start-up et professions indépendantes.",
    services: [
      "Conditions générales de vente et de prestation",
      "Contrats de prestation de services, de sous-traitance, de partenariat",
      "Contrats de distribution et accords commerciaux",
      "Accords de confidentialité",
      "Relecture et négociation des contrats proposés par vos partenaires",
      "Analyse des clauses sensibles : responsabilité, résiliation, pénalités, litiges",
    ],
    faq: [
      {
        q: "Mes conditions générales de vente sont-elles obligatoires ?",
        a: "Entre professionnels, le Code de commerce impose de communiquer vos conditions générales de vente à tout acheteur professionnel qui les demande, si vous en avez établi. Vos factures doivent par ailleurs mentionner notamment les pénalités de retard et l'indemnité forfaitaire pour frais de recouvrement.",
      },
      {
        q: "Un accord oral a-t-il une valeur ?",
        a: "Oui, en principe un contrat peut être conclu sans écrit. La difficulté est de prouver ce qui a été convenu. Un écrit, même simple, évite bien des discussions.",
      },
      {
        q: "Puis-je faire relire un contrat avant de le signer ?",
        a: "Oui, c'est même le meilleur moment. Une relecture permet d'identifier les clauses déséquilibrées et de proposer des modifications avant de vous engager.",
      },
    ],
  },
  {
    slug: "contentieux-commercial",
    image: "palais-justice",
    title: "Contentieux commercial et recouvrement",
    benefit: "Défendre vos intérêts lorsqu'un différend commercial ne se règle pas à l'amiable.",
    seoTitle: "Avocat contentieux commercial et recouvrement à Lyon",
    seoDescription:
      "Impayés, litiges clients et fournisseurs, rupture de contrat, conflits entre associés : Cabinet MANSOURI Avocat vous conseille et vous représente à Lyon.",
    intro: [
      "Un impayé ou un litige avec un partenaire pèse sur votre trésorerie et votre temps. Il faut d'abord évaluer la situation avec lucidité : vos preuves, vos chances, les coûts et les délais.",
      "Le cabinet privilégie une solution négociée lorsqu'elle est possible, et vous représente devant les juridictions lorsque c'est nécessaire.",
    ],
    forWhom: "Entreprises et dirigeants confrontés à un impayé, à un litige commercial ou à un conflit entre associés.",
    services: [
      "Analyse du dossier et évaluation des risques",
      "Mise en demeure et négociation amiable",
      "Recouvrement de créances, injonction de payer",
      "Litiges avec des clients, fournisseurs ou prestataires",
      "Rupture de contrat et de relations commerciales",
      "Représentation devant les juridictions commerciales et civiles",
    ],
    faq: [
      {
        q: "De combien de temps est-ce que je dispose pour agir ?",
        a: "Les obligations nées entre commerçants, ou entre commerçants et non-commerçants, se prescrivent en principe par cinq ans. Certains délais sont plus courts selon la nature du litige : mieux vaut faire vérifier rapidement votre situation.",
      },
      {
        q: "Qu'est-ce que l'injonction de payer ?",
        a: "C'est une procédure simplifiée pour recouvrer une créance certaine, liquide et exigible. Le juge statue sur dossier ; le débiteur peut ensuite former opposition, ce qui ouvre un débat contradictoire.",
      },
      {
        q: "L'avocat est-il obligatoire devant le tribunal ?",
        a: "Devant les juridictions commerciales, la représentation par avocat est en principe obligatoire, avec des exceptions, notamment pour les demandes d'un montant inférieur ou égal à 10 000 €. Le cabinet vous indique précisément ce qui s'applique à votre dossier.",
      },
    ],
  },
  {
    slug: "arbitrage-mediation",
    image: "casablanca",
    title: "Arbitrage et médiation commerciale",
    benefit: "Des voies discrètes et adaptées pour régler un différend commercial.",
    seoTitle: "Avocat arbitrage et médiation commerciale à Lyon",
    seoDescription:
      "Clauses compromissoires, médiation, arbitrage interne et international : Cabinet MANSOURI Avocat accompagne les entreprises à Lyon, avec une double culture juridique française et marocaine.",
    intro: [
      "Tous les litiges ne doivent pas finir devant un tribunal. La médiation et l'arbitrage permettent de choisir son interlocuteur, son calendrier et, souvent, la discrétion.",
      "Formée à l'arbitrage international à Casablanca, au sein d'un cabinet et du Centre International de Médiation et d'Arbitrage de Casablanca (CIMAC), Me Mansouri vous accompagne de la rédaction de la clause jusqu'à la procédure.",
    ],
    forWhom: "Entreprises en relation d'affaires en France ou à l'international, notamment entre la France et le Maroc.",
    services: [
      "Rédaction et analyse de clauses compromissoires et de clauses de médiation",
      "Assistance lors d'une médiation commerciale",
      "Accompagnement dans une procédure d'arbitrage interne ou international",
      "Rédaction de mémoires et préparation des audiences arbitrales",
      "Conseil sur le choix du règlement et de l'institution d'arbitrage",
    ],
    faq: [
      {
        q: "Quelle différence entre médiation et arbitrage ?",
        a: "Le médiateur aide les parties à trouver elles-mêmes un accord ; il ne tranche pas. L'arbitre, lui, rend une décision, la sentence, qui s'impose aux parties.",
      },
      {
        q: "Une clause compromissoire est-elle toujours valable ?",
        a: "Selon le Code civil, elle doit avoir été acceptée par la partie à laquelle on l'oppose. Elle ne peut pas être opposée à une partie qui n'a pas contracté dans le cadre de son activité professionnelle. Sa rédaction mérite donc une attention particulière.",
      },
      {
        q: "La procédure est-elle confidentielle ?",
        a: "La médiation est confidentielle. En arbitrage interne, la procédure est confidentielle sauf si les parties en décident autrement. En arbitrage international, la confidentialité doit en principe être prévue par les parties ou par le règlement choisi.",
      },
      {
        q: "Comment une sentence arbitrale est-elle exécutée ?",
        a: "Si la partie condamnée ne l'exécute pas spontanément, la sentence doit recevoir l'exequatur, c'est-à-dire être rendue exécutoire par le juge étatique.",
      },
    ],
  },
];

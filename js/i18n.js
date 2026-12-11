/* UNIE: settings and all French / English texts. Edit the two constants below to change the WhatsApp links. */
window.UNIE = window.UNIE || {};
(function (U) {
  "use strict";

  U.CATS = ["sport", "culture", "academic", "social", "wellbeing", "other"];

  /* WhatsApp group invite link used by the "Join the WhatsApp group" buttons. */
  U.GROUP_URL = "https://chat.whatsapp.com/JyCOjo8YJ9p5x02ZFrylzz?s=cl&p=i&iam=2";

  /* Committee WhatsApp number that receives application messages, country code first, digits only
     (for example "22890000000"). Empty means the applicant picks the contact in WhatsApp. */
  U.NOTIFY_NUMBER = "";

  U.PAGES = [
    { key: "home", href: "index.html", label: "navHome", title: null },
    { key: "rating", href: "rating.html", label: "navRate", title: "navRate" },
    { key: "ideas", href: "ideas.html", label: "navIdeas", title: "navIdeas" },
    { key: "feedback", href: "feedback.html", label: "navFeedback", title: "navFeedback" },
    { key: "join", href: "join.html", label: "navJoin", title: "navJoin" }
  ];

  U.T = {
    fr: {
      mast: "Comité général", navLabel: "Navigation principale",
      navHome: "Accueil", navRate: "Soutien", navIdeas: "Idées", navFeedback: "Avis", navJoin: "Rejoindre",
      eyebrow: "Consultation ouverte avant le vote",
      heroTitle: "Vous décidez des activités de l’année.",
      heroLead: "Le vote n’a pas encore eu lieu. D’ici là, dites ce que vous attendez, proposez des activités et montrez votre soutien au comité UNIE.",
      cardRateH: "Soutenir le comité", cardRateP: "Donnez une note de 1 à 5 étoiles.",
      cardIdeasH: "Idées d’activités", cardIdeasP: "Proposez et soutenez les activités de l’année.",
      cardFbH: "Donner son avis", cardFbP: "Dites ce qui marche et ce qui manque.",
      cardJoinH: "Rejoindre l’assemblée", cardJoinP: "Candidature et groupe WhatsApp.",
      joinH: "Rejoindre l’assemblée", joinLead: "Entrez dans le groupe WhatsApp pour suivre les décisions et participer.",
      joinBtn: "Rejoindre le groupe WhatsApp", joinSignup: "Déposer ma candidature",
      joinPageH: "Rejoindre l’assemblée", joinPageLead: "Deux étapes : entrer dans le groupe WhatsApp, puis déposer votre candidature.",
      suH: "Candidature à l’assemblée", suLead: "Remplissez ce formulaire. Le comité est prévenu sur WhatsApp.",
      suName: "Nom complet", suClass: "Filière et niveau", suPhone: "Numéro WhatsApp",
      suWhy: "Pourquoi voulez-vous rejoindre ? (facultatif)", suSend: "Envoyer ma candidature",
      suDoneH: "Candidature enregistrée",
      suDoneP: "Dernière étape : appuyez sur le bouton pour envoyer votre candidature au comité sur WhatsApp.",
      suNotify: "Prévenir le comité sur WhatsApp", suList: "Candidatures reçues", suMsgHead: "Nouvelle candidature UNIE",
      rateH: "Soutenez le comité UNIE", rateLead: "Donnez une note de 1 à 5 étoiles. Vous pouvez la changer à tout moment.",
      yourRating: "Votre note", outOf: "sur 5", clearRating: "Retirer ma note",
      ratingCount: function (n) { return n === 0 ? "Aucune note pour l’instant" : n === 1 ? "1 note" : n + " notes"; },
      starLabel: function (n) { return n + " sur 5"; },
      ideasH: "Idées d’activités", ideasLead: "Proposez une activité, puis soutenez celles que vous voulez voir au programme.",
      ideaLabel: "Votre idée", ideaPh: "Ex. : tournoi inter-classes", catLabel: "Catégorie", propose: "Proposer",
      all: "Toutes", sortVotes: "Les plus soutenues", sortNew: "Les plus récentes", sortLabel: "Trier",
      support: "Soutenir", supported: "Soutenue",
      supportCount: function (n) { return n === 0 ? "Aucun soutien" : n === 1 ? "1 soutien" : n + " soutiens"; },
      emptyIdeasH: "Aucune idée pour l’instant", emptyIdeasP: "Soyez la première personne à proposer une activité.",
      emptyFilter: "Aucune idée dans cette catégorie.",
      fbH: "Votre avis", fbLead: "Dites-nous ce que vous attendez de l’organisation des activités cette année.",
      nameLabel: "Nom (facultatif)", namePh: "Vide = anonyme", msgLabel: "Message",
      msgPh: "Ce qui marche, ce qui manque, ce que vous aimeriez voir…",
      send: "Envoyer", anon: "Anonyme", emptyFb: "Aucun message pour l’instant. Le vôtre sera le premier.", del: "Supprimer",
      thanks: "Merci, c’est enregistré.", failed: "Impossible d’enregistrer. Réessayez dans un instant.",
      demo: "Aperçu : rien n’est enregistré.",
      readonly: "Vous pouvez lire les contributions, mais ce compte ne peut pas en ajouter.",
      slow: "Les données ne répondent pas encore. Ce que vous voyez peut être incomplet.",
      loading: "Chargement…", foot: "UNIE · Consultation avant le vote du comité général", justNow: "à l’instant",
      chars: function (n) { return n + " / 500"; },
      cat: { sport: "Sport", culture: "Culture", academic: "Études", social: "Vie sociale", wellbeing: "Bien-être", other: "Autre" }
    },
    en: {
      mast: "General committee", navLabel: "Main navigation",
      navHome: "Home", navRate: "Support", navIdeas: "Ideas", navFeedback: "Feedback", navJoin: "Join",
      eyebrow: "Open consultation before the vote",
      heroTitle: "You decide the year’s activities.",
      heroLead: "The vote hasn’t happened yet. Until then, tell us what you expect, suggest activities and show your support for the UNIE committee.",
      cardRateH: "Support the committee", cardRateP: "Give a rating from 1 to 5 stars.",
      cardIdeasH: "Activity ideas", cardIdeasP: "Suggest and back the year’s activities.",
      cardFbH: "Give your feedback", cardFbP: "Say what works and what’s missing.",
      cardJoinH: "Join the assembly", cardJoinP: "Application and WhatsApp group.",
      joinH: "Join the assembly", joinLead: "Enter the WhatsApp group to follow decisions and take part.",
      joinBtn: "Join the WhatsApp group", joinSignup: "Apply to join",
      joinPageH: "Join the assembly", joinPageLead: "Two steps: enter the WhatsApp group, then send your application.",
      suH: "Assembly application", suLead: "Fill in this form. The committee is notified on WhatsApp.",
      suName: "Full name", suClass: "Programme and year", suPhone: "WhatsApp number",
      suWhy: "Why do you want to join? (optional)", suSend: "Send my application",
      suDoneH: "Application saved",
      suDoneP: "Last step: press the button to send your application to the committee on WhatsApp.",
      suNotify: "Notify the committee on WhatsApp", suList: "Applications received", suMsgHead: "New UNIE application",
      rateH: "Support the UNIE committee", rateLead: "Give a rating from 1 to 5 stars. You can change it at any time.",
      yourRating: "Your rating", outOf: "out of 5", clearRating: "Remove my rating",
      ratingCount: function (n) { return n === 0 ? "No ratings yet" : n === 1 ? "1 rating" : n + " ratings"; },
      starLabel: function (n) { return n + " out of 5"; },
      ideasH: "Activity ideas", ideasLead: "Suggest an activity, then support the ones you want on the programme.",
      ideaLabel: "Your idea", ideaPh: "E.g. inter-class tournament", catLabel: "Category", propose: "Suggest",
      all: "All", sortVotes: "Most supported", sortNew: "Newest", sortLabel: "Sort",
      support: "Support", supported: "Supported",
      supportCount: function (n) { return n === 0 ? "No support yet" : n === 1 ? "1 supporter" : n + " supporters"; },
      emptyIdeasH: "No ideas yet", emptyIdeasP: "Be the first to suggest an activity.",
      emptyFilter: "No ideas in this category.",
      fbH: "Your feedback", fbLead: "Tell us what you expect from how activities are organised this year.",
      nameLabel: "Name (optional)", namePh: "Leave empty to stay anonymous", msgLabel: "Message",
      msgPh: "What works, what’s missing, what you’d like to see…",
      send: "Send", anon: "Anonymous", emptyFb: "No messages yet. Yours will be the first.", del: "Delete",
      thanks: "Thank you, it’s saved.", failed: "Couldn’t save. Please try again in a moment.",
      demo: "Preview: nothing is saved.",
      readonly: "You can read contributions, but this account can’t add any.",
      slow: "The data isn’t responding yet. What you see may be incomplete.",
      loading: "Loading…", foot: "UNIE · Consultation before the general committee vote", justNow: "just now",
      chars: function (n) { return n + " / 500"; },
      cat: { sport: "Sports", culture: "Culture", academic: "Academics", social: "Social", wellbeing: "Wellbeing", other: "Other" }
    }
  };
})(window.UNIE);


/* ==========================================================
   CV – Emna Aloui : JavaScript
   1. Mode sombre / clair
   2. Menu hamburger + lien actif
   3. Compétences animées
   4. Bouton « retour en haut »
   5. Validation du formulaire de contact
   ========================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  initMenu();
  initCompetences();
  initRetourHaut();
  initFormulaire();
  document.getElementById("annee").textContent = new Date().getFullYear();
});

/* ---------- 1. Mode sombre / clair ---------- */
function initTheme() {
  const racine = document.documentElement;
  const bouton = document.getElementById("btn-theme");
  const icone = document.getElementById("icone-theme");

  // Lecture sécurisée du choix mémorisé (le stockage peut être bloqué)
  let choix = null;
  try { choix = localStorage.getItem("theme"); } catch (e) { /* ignoré */ }

  // Sans choix mémorisé, on suit la préférence du système
  if (!choix) {
    choix = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function appliquer(theme) {
    racine.setAttribute("data-theme", theme);
    const sombre = theme === "dark";
    icone.textContent = sombre ? "☀️" : "🌙";
    bouton.setAttribute("aria-label", sombre ? "Activer le mode clair" : "Activer le mode sombre");
  }

  appliquer(choix);

  bouton.addEventListener("click", function () {
    const nouveau = racine.getAttribute("data-theme") === "dark" ? "light" : "dark";
    appliquer(nouveau);
    try { localStorage.setItem("theme", nouveau); } catch (e) { /* ignoré */ }
  });
}

/* ---------- 2. Menu hamburger + lien actif ---------- */
function initMenu() {
  const bouton = document.getElementById("hamburger");
  const menu = document.getElementById("menu");

  function fermer() {
    menu.classList.remove("ouvert");
    bouton.setAttribute("aria-expanded", "false");
    bouton.setAttribute("aria-label", "Ouvrir le menu");
  }

  bouton.addEventListener("click", function () {
    const ouvert = menu.classList.toggle("ouvert");
    bouton.setAttribute("aria-expanded", String(ouvert));
    bouton.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });
  menu.querySelectorAll("a").forEach(function (lien) { lien.addEventListener("click", fermer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
  window.addEventListener("resize", function () { if (window.innerWidth > 860) fermer(); });

  // Met en surbrillance le lien de la section visible
  const liens = menu.querySelectorAll("a");
  const sections = Array.from(liens).map(function (l) { return document.querySelector(l.getAttribute("href")); });

  function majLienActif() {
    const position = window.scrollY + 120;
    let courant = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= position) courant = i; });
    liens.forEach(function (l, i) { l.classList.toggle("actif", i === courant); });
  }
  window.addEventListener("scroll", majLienActif, { passive: true });
  majLienActif();
}

/* ---------- 3. Compétences animées ---------- */
function initCompetences() {
  const barres = document.querySelectorAll(".remplissage");

  function remplir(barre) { barre.style.width = barre.dataset.niveau + "%"; }

  // Si le navigateur ne gère pas IntersectionObserver, on remplit directement
  if (!("IntersectionObserver" in window)) {
    barres.forEach(remplir);
    return;
  }

  const observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
      if (entree.isIntersecting) {
        remplir(entree.target);
        observateur.unobserve(entree.target); // une seule fois
      }
    });
  }, { threshold: 0.4 });

  barres.forEach(function (b) { observateur.observe(b); });
}

/* ---------- 4. Bouton « retour en haut » ---------- */
function initRetourHaut() {
  const bouton = document.getElementById("retour-haut");

  window.addEventListener("scroll", function () {
    bouton.classList.toggle("visible", window.scrollY > 400);
  }, { passive: true });

  bouton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------- 5. Validation du formulaire de contact ---------- */
function initFormulaire() {
  const form = document.getElementById("form-contact");
  const champNom = form.elements["nom"];
  const champEmail = form.elements["email"];
  const champMessage = form.elements["message"];

  function marquer(champ, texte) {
    const bloc = champ.closest(".champ");
    const zone = bloc.querySelector(".message-erreur");
    if (texte) {
      bloc.classList.add("erreur");
      bloc.classList.remove("valide");
      zone.textContent = texte;
      champ.setAttribute("aria-invalid", "true");
      return false;
    }
    bloc.classList.remove("erreur");
    bloc.classList.add("valide");
    zone.textContent = "";
    champ.removeAttribute("aria-invalid");
    return true;
  }

  function verifierNom() {
    const v = champNom.value.trim();
    if (v === "") return marquer(champNom, "Veuillez saisir votre nom.");
    if (v.length < 2) return marquer(champNom, "Le nom doit contenir au moins 2 caractères.");
    return marquer(champNom, "");
  }

  function verifierEmail() {
    const v = champEmail.value.trim();
    if (v === "") return marquer(champEmail, "Veuillez saisir votre adresse e-mail.");
    // Expression régulière simple : texte@texte.extension
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return marquer(champEmail, "L'adresse e-mail n'est pas valide.");
    return marquer(champEmail, "");
  }

  function verifierMessage() {
    const v = champMessage.value.trim();
    if (v === "") return marquer(champMessage, "Veuillez écrire un message.");
    if (v.length < 10) return marquer(champMessage, "Le message doit contenir au moins 10 caractères.");
    return marquer(champMessage, "");
  }

  // Validation en direct quand on quitte un champ
  champNom.addEventListener("blur", verifierNom);
  champEmail.addEventListener("blur", verifierEmail);
  champMessage.addEventListener("blur", verifierMessage);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const confirmation = document.getElementById("confirmation");
    confirmation.classList.remove("visible");

    // Les trois vérifications sont toutes exécutées pour afficher toutes les erreurs
    const ok = [verifierNom(), verifierEmail(), verifierMessage()].every(Boolean);
    if (!ok) {
      const premier = form.querySelector(".champ.erreur input, .champ.erreur textarea");
      if (premier) premier.focus();
      return;
    }

    confirmation.textContent = "Merci " + champNom.value.trim() + " ! Votre message a bien été validé. Je vous réponds très vite.";
    confirmation.classList.add("visible");
    form.reset();
    form.querySelectorAll(".champ").forEach(function (c) { c.classList.remove("valide", "erreur"); });
  });
}
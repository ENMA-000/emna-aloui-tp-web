document.addEventListener("DOMContentLoaded", function () {
  initMenu();
  initFiltres();
  initReservation();
  document.getElementById("annee").textContent = new Date().getFullYear();
});

/* 1. Menu hamburger */
function initMenu() {
  const bouton = document.querySelector(".hamburger");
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
  menu.querySelectorAll("a").forEach(function (l) { l.addEventListener("click", fermer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
  window.addEventListener("resize", function () { if (window.innerWidth > 768) fermer(); });
}

/* 2. Filtre de la carte */
function initFiltres() {
  const boutons = document.querySelectorAll(".filtre");
  const plats = document.querySelectorAll(".plat");
  boutons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const cat = btn.dataset.categorie;
      boutons.forEach(function (b) { b.classList.remove("actif"); });
      btn.classList.add("actif");
      plats.forEach(function (p) {
        p.classList.toggle("cache", !(cat === "tous" || p.dataset.categorie === cat));
      });
    });
  });
}

/* 3. Validation du formulaire de réservation */
function initReservation() {
  const form = document.getElementById("form-reservation");
  const champNom = form.elements["nom"];
  const champDate = form.elements["date"];
  const champPersonnes = form.elements["personnes"];

  // Date minimale = aujourd'hui
  const auj = new Date();
  champDate.min = auj.getFullYear() + "-" +
    String(auj.getMonth() + 1).padStart(2, "0") + "-" +
    String(auj.getDate()).padStart(2, "0");

  function marquer(champ, message) {
    const bloc = champ.closest(".champ");
    const zone = bloc.querySelector(".message-erreur");
    if (message) {
      bloc.classList.add("erreur");
      bloc.classList.remove("valide");
      zone.textContent = message;
      return false;
    }
    bloc.classList.remove("erreur");
    bloc.classList.add("valide");
    zone.textContent = "";
    return true;
  }

  function verifierNom() {
    const v = champNom.value.trim();
    if (v === "") return marquer(champNom, "Veuillez saisir votre nom.");
    if (v.length < 3) return marquer(champNom, "Le nom doit contenir au moins 3 caractères.");
    if (!/^[A-Za-zÀ-ÿ\u0600-\u06FF' -]+$/.test(v)) return marquer(champNom, "Le nom ne doit contenir que des lettres.");
    return marquer(champNom, "");
  }

  function verifierDate() {
    if (champDate.value === "") return marquer(champDate, "Veuillez choisir une date.");
    const [a, m, j] = champDate.value.split("-").map(Number);
    const choisie = new Date(a, m - 1, j);
    const aujourdhui = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    if (choisie < aujourdhui) return marquer(champDate, "La date ne peut pas être dans le passé.");
    if (choisie.getDay() === 1) return marquer(champDate, "Le restaurant est fermé le lundi.");
    return marquer(champDate, "");
  }

  function verifierPersonnes() {
    const n = Number(champPersonnes.value);
    if (champPersonnes.value === "") return marquer(champPersonnes, "Indiquez le nombre de personnes.");
    if (!Number.isInteger(n) || n < 1) return marquer(champPersonnes, "Au moins 1 personne.");
    if (n > 12) return marquer(champPersonnes, "Pour plus de 12 personnes, appelez-nous.");
    return marquer(champPersonnes, "");
  }

  champNom.addEventListener("blur", verifierNom);
  champDate.addEventListener("change", verifierDate);
  champPersonnes.addEventListener("blur", verifierPersonnes);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const confirmation = document.getElementById("confirmation");
    confirmation.classList.remove("visible");

    // Les 3 vérifications sont toutes exécutées pour afficher toutes les erreurs
    const ok = [verifierNom(), verifierDate(), verifierPersonnes()].every(Boolean);
    if (!ok) {
      const premier = form.querySelector(".champ.erreur input");
      if (premier) premier.focus();
      return;
    }

    const dateTexte = new Date(champDate.value + "T12:00:00").toLocaleDateString("fr-FR", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    confirmation.textContent = "Merci " + champNom.value.trim() + " ! Votre table pour " +
      champPersonnes.value + (Number(champPersonnes.value) > 1 ? " personnes" : " personne") +
      " est demandée pour le " + dateTexte + ". Nous vous confirmerons rapidement.";
    confirmation.classList.add("visible");
    form.reset();
    form.querySelectorAll(".champ").forEach(function (c) { c.classList.remove("valide", "erreur"); });
  });
}
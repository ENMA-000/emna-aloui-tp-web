/* ===== To-Do List ===== */

// Éléments de la page
const formAjout = document.getElementById("form-ajout");
const saisie = document.getElementById("saisie");
const erreur = document.getElementById("erreur");
const liste = document.getElementById("liste");
const vide = document.getElementById("vide");
const compteur = document.getElementById("compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

// Données : un tableau d'objets { id, texte, faite }
let taches = charger();
let filtre = "toutes";

/* ---------- localStorage ---------- */
function charger() {
  try {
    const donnees = JSON.parse(localStorage.getItem("taches"));
    return Array.isArray(donnees) ? donnees : [];
  } catch (e) {
    return []; // stockage bloqué ou contenu invalide
  }
}

function sauvegarder() {
  try {
    localStorage.setItem("taches", JSON.stringify(taches));
  } catch (e) {
    /* stockage indisponible : l'application continue sans sauvegarde */
  }
}

/* ---------- Ajouter ---------- */
formAjout.addEventListener("submit", function (e) {
  e.preventDefault(); // gère le bouton ET la touche Entrée

  const texte = saisie.value.trim();
  if (texte === "") {
    erreur.textContent = "Veuillez écrire une tâche avant de l'ajouter.";
    saisie.focus();
    return;
  }

  erreur.textContent = "";
  taches.push({ id: Date.now(), texte: texte, faite: false });
  saisie.value = "";
  saisie.focus();
  sauvegarder();
  afficher();
});

/* ---------- Terminer / Modifier / Supprimer ---------- */
function basculer(id) {
  const t = taches.find(function (x) { return x.id === id; });
  if (t) t.faite = !t.faite;
  sauvegarder();
  afficher();
}

function modifier(id) {
  const t = taches.find(function (x) { return x.id === id; });
  if (!t) return;
  const nouveau = prompt("Modifier la tâche :", t.texte);
  if (nouveau === null) return;            // annulé
  if (nouveau.trim() === "") return;       // on refuse une tâche vide
  t.texte = nouveau.trim();
  sauvegarder();
  afficher();
}

function supprimer(id) {
  taches = taches.filter(function (x) { return x.id !== id; });
  sauvegarder();
  afficher();
}

/* ---------- Filtres ---------- */
boutonsFiltre.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    filtre = bouton.dataset.filtre;
    boutonsFiltre.forEach(function (b) {
      const actif = b === bouton;
      b.classList.toggle("actif", actif);
      b.setAttribute("aria-pressed", String(actif));
    });
    afficher();
  });
});

/* ---------- Affichage ---------- */
function afficher() {
  liste.innerHTML = "";

  const visibles = taches.filter(function (t) {
    if (filtre === "actives") return !t.faite;
    if (filtre === "terminees") return t.faite;
    return true;
  });

  visibles.forEach(function (t) {
    const li = document.createElement("li");
    li.className = "tache" + (t.faite ? " faite" : "");

    const case_ = document.createElement("input");
    case_.type = "checkbox";
    case_.checked = t.faite;
    case_.setAttribute("aria-label", "Terminer : " + t.texte);
    case_.addEventListener("change", function () { basculer(t.id); });

    const span = document.createElement("span");
    span.className = "texte";
    span.textContent = t.texte; // textContent : pas d'injection de HTML

    const btnModifier = document.createElement("button");
    btnModifier.type = "button";
    btnModifier.className = "icone";
    btnModifier.textContent = "Modifier";
    btnModifier.setAttribute("aria-label", "Modifier la tâche : " + t.texte);
    btnModifier.addEventListener("click", function () { modifier(t.id); });

    const btnSupprimer = document.createElement("button");
    btnSupprimer.type = "button";
    btnSupprimer.className = "icone supprimer";
    btnSupprimer.textContent = "Supprimer";
    btnSupprimer.setAttribute("aria-label", "Supprimer la tâche : " + t.texte);
    btnSupprimer.addEventListener("click", function () { supprimer(t.id); });

    li.append(case_, span, btnModifier, btnSupprimer);
    liste.appendChild(li);
  });

  vide.hidden = visibles.length > 0;

  // Compteur de tâches restantes (non terminées)
  const restantes = taches.filter(function (t) { return !t.faite; }).length;
  compteur.textContent = restantes + (restantes > 1 ? " tâches restantes" : " tâche restante");
}

afficher();
/* ===== Pierre – Feuille – Ciseaux ===== */

const POINTS_POUR_GAGNER = 5;

// Les trois choix possibles
const choix = {
  pierre:  { nom: "Pierre",  emoji: "✊" },
  feuille: { nom: "Feuille", emoji: "✋" },
  ciseaux: { nom: "Ciseaux", emoji: "✌️" }
};

// Ce que chaque choix bat : la pierre bat les ciseaux, etc.
const bat = {
  pierre: "ciseaux",
  feuille: "pierre",
  ciseaux: "feuille"
};

// Éléments de la page
const boutonsChoix = document.querySelectorAll(".btn-choix");
const scoreJoueurEl = document.getElementById("score-joueur");
const scoreOrdiEl = document.getElementById("score-ordi");
const mainJoueurEl = document.getElementById("main-joueur");
const mainOrdiEl = document.getElementById("main-ordi");
const resultatEl = document.getElementById("resultat");
const historiqueEl = document.getElementById("historique");
const historiqueVideEl = document.getElementById("historique-vide");
const boutonRejouer = document.getElementById("rejouer");

// État du jeu
let scoreJoueur = 0;
let scoreOrdi = 0;
let manche = 0;
let partieTerminee = false;

/* ---------- Choix aléatoire de l'ordinateur ---------- */
function choixOrdinateur() {
  const cles = Object.keys(choix);                       // ["pierre", "feuille", "ciseaux"]
  return cles[Math.floor(Math.random() * cles.length)];
}

/* ---------- Résultat d'une manche ---------- */
function comparer(joueur, ordi) {
  if (joueur === ordi) return "egalite";
  return bat[joueur] === ordi ? "gagne" : "perdu";
}

/* ---------- Relancer une animation CSS ---------- */
function animer(element, classe) {
  element.classList.remove(classe);
  void element.offsetWidth;          // force le navigateur à "oublier" l'animation précédente
  element.classList.add(classe);
}

/* ---------- Jouer une manche ---------- */
function jouer(choixJoueur) {
  if (partieTerminee) return;

  const choixOrdi = choixOrdinateur();
  const issue = comparer(choixJoueur, choixOrdi);
  manche++;

  // Affichage des deux mains
  mainJoueurEl.textContent = choix[choixJoueur].emoji;
  mainOrdiEl.textContent = choix[choixOrdi].emoji;
  animer(mainJoueurEl, "secoue");
  animer(mainOrdiEl, "secoue");

  // Scores
  if (issue === "gagne") {
    scoreJoueur++;
    scoreJoueurEl.textContent = scoreJoueur;
    animer(scoreJoueurEl, "monte");
  } else if (issue === "perdu") {
    scoreOrdi++;
    scoreOrdiEl.textContent = scoreOrdi;
    animer(scoreOrdiEl, "monte");
  }

  // Message de la manche
  const messages = {
    gagne: "Gagné !",
    perdu: "Perdu !",
    egalite: "Égalité !"
  };
  afficherResultat(messages[issue], issue);

  ajouterHistorique(choixJoueur, choixOrdi, issue);

  // Fin de partie : premier à 5 points
  if (scoreJoueur === POINTS_POUR_GAGNER || scoreOrdi === POINTS_POUR_GAGNER) {
    terminerPartie();
  }
}

function afficherResultat(texte, classe) {
  resultatEl.textContent = texte;
  resultatEl.className = "resultat " + classe;
  animer(resultatEl, "anime");
}

/* ---------- Historique ---------- */
function ajouterHistorique(choixJoueur, choixOrdi, issue) {
  const libelle = { gagne: "Gagné", perdu: "Perdu", egalite: "Égalité" };

  const li = document.createElement("li");
  li.textContent = choix[choixJoueur].nom + " contre " + choix[choixOrdi].nom + " : ";

  const span = document.createElement("span");
  span.className = issue;
  span.textContent = libelle[issue];
  li.appendChild(span);

  historiqueEl.prepend(li);                  // la manche la plus récente en haut
  historiqueEl.setAttribute("start", manche);
  historiqueVideEl.hidden = true;
}

/* ---------- Fin de partie ---------- */
function terminerPartie() {
  partieTerminee = true;
  boutonsChoix.forEach(function (b) { b.disabled = true; });

  if (scoreJoueur === POINTS_POUR_GAGNER) {
    afficherResultat("🏆 Partie terminée : vous avez gagné " + scoreJoueur + " à " + scoreOrdi + " !", "gagne");
  } else {
    afficherResultat("Partie terminée : l'ordinateur gagne " + scoreOrdi + " à " + scoreJoueur + ".", "perdu");
  }
  boutonRejouer.focus();
}

/* ---------- Rejouer / Réinitialiser ---------- */
function reinitialiser() {
  scoreJoueur = 0;
  scoreOrdi = 0;
  manche = 0;
  partieTerminee = false;

  scoreJoueurEl.textContent = "0";
  scoreOrdiEl.textContent = "0";
  mainJoueurEl.textContent = "❔";
  mainOrdiEl.textContent = "❔";
  historiqueEl.innerHTML = "";
  historiqueVideEl.hidden = false;
  boutonsChoix.forEach(function (b) { b.disabled = false; });

  resultatEl.className = "resultat";
  resultatEl.textContent = "Faites votre choix !";
}

/* ---------- Événements ---------- */
boutonsChoix.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    jouer(bouton.dataset.choix);
  });
});

boutonRejouer.addEventListener("click", reinitialiser);
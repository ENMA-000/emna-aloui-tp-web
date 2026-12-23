/* ===== Convertisseur d'unités et de devises ===== */

/* ---------- Données ---------- */

// Pour les unités "proportionnelles" (longueur, masse, devises) :
// on convertit vers une unité de base grâce à un facteur.
function lineaire(nom, facteur) {
  return {
    nom: nom,
    versBase: function (v) { return v * facteur; },
    depuisBase: function (v) { return v / facteur; }
  };
}

// Taux de change : combien de TND vaut 1 unité de la devise.
// Valeurs INDICATIVES saisies à la main : à modifier selon le taux du jour.
const tauxEnTND = {
  TND: 1,
  EUR: 3.4,
  USD: 2.9
};

const categories = {
  longueur: {
    nom: "Longueur",
    unites: {                       // base : le mètre
      mm: lineaire("Millimètre (mm)", 0.001),
      cm: lineaire("Centimètre (cm)", 0.01),
      m:  lineaire("Mètre (m)", 1),
      km: lineaire("Kilomètre (km)", 1000),
      in: lineaire("Pouce (in)", 0.0254),
      ft: lineaire("Pied (ft)", 0.3048),
      mi: lineaire("Mile (mi)", 1609.344)
    }
  },
  masse: {
    nom: "Masse",
    unites: {                       // base : le kilogramme
      mg: lineaire("Milligramme (mg)", 0.000001),
      g:  lineaire("Gramme (g)", 0.001),
      kg: lineaire("Kilogramme (kg)", 1),
      t:  lineaire("Tonne (t)", 1000),
      lb: lineaire("Livre (lb)", 0.45359237),
      oz: lineaire("Once (oz)", 0.028349523125)
    }
  },
  temperature: {
    nom: "Température",
    unites: {                       // base : le degré Celsius
      C: {
        nom: "Celsius (°C)",
        versBase: function (v) { return v; },
        depuisBase: function (v) { return v; }
      },
      F: {
        nom: "Fahrenheit (°F)",
        versBase: function (v) { return (v - 32) * 5 / 9; },
        depuisBase: function (v) { return v * 9 / 5 + 32; }
      },
      K: {
        nom: "Kelvin (K)",
        versBase: function (v) { return v - 273.15; },
        depuisBase: function (v) { return v + 273.15; }
      }
    }
  },
  devises: {
    nom: "Devises",
    note: "Taux indicatifs saisis dans le code (script.js) : ils ne sont pas mis à jour automatiquement.",
    unites: {                       // base : le dinar tunisien
      TND: lineaire("Dinar tunisien (TND)", tauxEnTND.TND),
      EUR: lineaire("Euro (EUR)", tauxEnTND.EUR),
      USD: lineaire("Dollar américain (USD)", tauxEnTND.USD)
    }
  }
};

/* ---------- Éléments de la page ---------- */
const selCategorie = document.getElementById("categorie");
const champValeur = document.getElementById("valeur");
const selDepart = document.getElementById("depart");
const selArrivee = document.getElementById("arrivee");
const boutonInverser = document.getElementById("inverser");
const zoneErreur = document.getElementById("erreur");
const zoneResultat = document.getElementById("resultat");
const zoneDetail = document.getElementById("detail");
const zoneNote = document.getElementById("note");

/* ---------- Remplir les listes ---------- */
function remplirCategories() {
  Object.keys(categories).forEach(function (cle) {
    const option = document.createElement("option");
    option.value = cle;
    option.textContent = categories[cle].nom;
    selCategorie.appendChild(option);
  });
}

function remplirUnites() {
  const cat = categories[selCategorie.value];
  const cles = Object.keys(cat.unites);

  [selDepart, selArrivee].forEach(function (liste) {
    liste.innerHTML = "";
    cles.forEach(function (cle) {
      const option = document.createElement("option");
      option.value = cle;
      option.textContent = cat.unites[cle].nom;
      liste.appendChild(option);
    });
  });

  // Par défaut : première unité -> deuxième unité
  selDepart.value = cles[0];
  selArrivee.value = cles[1];
  zoneNote.textContent = cat.note || "";
}

/* ---------- Validation de la valeur ---------- */
// Retourne un nombre, ou null si la saisie est invalide (et affiche l'erreur).
function lireValeur() {
  const texte = champValeur.value.trim().replace(",", "."); // accepte 1,5 comme 1.5

  if (texte === "") {
    return erreur("Veuillez saisir une valeur.");
  }
  if (!/^-?\d+(\.\d+)?$/.test(texte)) {
    return erreur("La valeur doit être un nombre (exemple : 12,5).");
  }

  zoneErreur.textContent = "";
  champValeur.classList.remove("invalide");
  return Number(texte);
}

function erreur(message) {
  zoneErreur.textContent = message;
  champValeur.classList.add("invalide");
  zoneResultat.textContent = "—";
  zoneDetail.textContent = "";
  return null;
}

/* ---------- Affichage lisible ---------- */
function formater(nombre) {
  // Arrondi à 4 décimales, séparateur de milliers : 1 234,5678
  let texte = nombre.toLocaleString("fr-FR", { maximumFractionDigits: 4 });

  // Un très petit résultat ne doit pas s'afficher "0"
  if (Number(texte.replace(/\s/g, "").replace(",", ".")) === 0 && nombre !== 0) {
    texte = nombre.toLocaleString("fr-FR", { maximumSignificantDigits: 3 });
  }
  return texte;
}

/* ---------- Conversion ---------- */
function convertir() {
  const valeur = lireValeur();
  if (valeur === null) return;

  const cat = categories[selCategorie.value];
  const depart = cat.unites[selDepart.value];
  const arrivee = cat.unites[selArrivee.value];

  // 1) départ -> unité de base   2) unité de base -> arrivée
  const enBase = depart.versBase(valeur);
  const resultat = arrivee.depuisBase(enBase);

  zoneResultat.textContent = formater(resultat) + " " + selArrivee.value;
  zoneDetail.textContent = formater(valeur) + " " + selDepart.value + " = " + formater(resultat) + " " + selArrivee.value;
}

/* ---------- Événements ---------- */
selCategorie.addEventListener("change", function () {
  remplirUnites();
  convertir();
});

champValeur.addEventListener("input", convertir);   // résultat dynamique
selDepart.addEventListener("change", convertir);
selArrivee.addEventListener("change", convertir);

boutonInverser.addEventListener("click", function () {
  const memoire = selDepart.value;
  selDepart.value = selArrivee.value;
  selArrivee.value = memoire;
  convertir();
});

document.getElementById("form").addEventListener("submit", function (e) {
  e.preventDefault(); // Entrée ne recharge pas la page
  convertir();
});

/* ---------- Démarrage ---------- */
remplirCategories();
remplirUnites();
convertir();
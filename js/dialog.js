import { validate, validatetache } from "./validation.js";
import { modifierTache, supprimerTache, modifierProjet } from "./crud.js";

let projetCourant = null;
let tacheCourant = null;

export function setProjetCourant(projet) {
    projetCourant = projet;
}

let champsProjet = ["nom", "description", "duree", "nbDev", "techno", "brief", "niveau"];

let champsTache = [
    ["nom-tache", "title"],
    ["dec-tache", "description"],
    ["t-priority", "priority"],
    ["importance", "importance"],
    ["size", "size"],
    ["estimatedTime", "estimatedTime"],
    ["deadline", "deadline"],
    ["status", "status"]
];


function lire(id) {
    return document.getElementById(id).value.trim();
}

function ecrire(id, valeur) {
    document.getElementById(id).value = valeur;
}

function lireListe(id, separateur) {
    let morceaux = lire(id).split(separateur);
    let resultat = [];

    for (let i = 0; i < morceaux.length; i++) {
        let morceau = morceaux[i].trim();
        if (morceau !== "") {
            resultat.push(morceau);
        }
    }
    return resultat;
}

function ouvrirFenetre(idDialog) {
    let dialog = document.getElementById(idDialog);

    let erreurs = dialog.querySelectorAll(".erreur");
    for (let i = 0; i < erreurs.length; i++) {
        erreurs[i].remove();
    }
    dialog.showModal();
}

function brancherFermer(idBouton, dialog) {
    document.getElementById(idBouton).addEventListener("click", function () {
        dialog.close();
    });
}

export function ouvrirDialogTache(task) {
    tacheCourant = task;

    for (let i = 0; i < champsTache.length; i++) {
        let id = champsTache[i][0];
        let nom = champsTache[i][1];
        ecrire(id, task[nom]);
    }

    ecrire("userStories", (task.userStories || []).join("\n"));
    ecrire("acceptanceCriteria", (task.acceptanceCriteria || []).join("\n"));
    ecrire("dependencies", (task.dependencies || []).join(", "));

    ouvrirFenetre("update-dialog");
}

export function ouvrirDialogProjet() {
    for (let i = 0; i < champsProjet.length; i++) {
        let id = champsProjet[i];
        ecrire(id, projetCourant[id] || "");
    }
    ouvrirFenetre("update-projet-dialog");
}


export function initDialogs(afficher) {
    let dialogTache = document.getElementById("update-dialog");
    let dialogProjet = document.getElementById("update-projet-dialog");

    brancherFermer("clos-update", dialogTache);
    brancherFermer("btnanluer", dialogTache);
    brancherFermer("clos-update-projet", dialogProjet);
    brancherFermer("btnanluer-projet", dialogProjet);

    let formTache = document.getElementById("form-update");

    formTache.addEventListener("input", function (e) {
        validatetache(e.target.id);
    });

    formTache.addEventListener("submit", function (e) {
        e.preventDefault();

        if (validatetache() === false) {
            return;
        }

        let donnees = {};
        for (let i = 0; i < champsTache.length; i++) {
            let id = champsTache[i][0];
            let nom = champsTache[i][1];
            donnees[nom] = lire(id);
        }
        donnees.estimatedTime = Number(donnees.estimatedTime);
        donnees.userStories = lireListe("userStories", "\n");
        donnees.acceptanceCriteria = lireListe("acceptanceCriteria", "\n");
        donnees.dependencies = lireListe("dependencies", /[\s,;]+/);

        let erreur = modifierTache(projetCourant, tacheCourant, donnees);
        if (erreur !== "") {
            alert(erreur);
            return;
        }

        dialogTache.close();
        afficher(projetCourant);
    });

    let formProjet = document.getElementById("form-update-projet");

    formProjet.addEventListener("input", function (e) {
        validate(e.target.id);
    });

    formProjet.addEventListener("submit", function (e) {
        e.preventDefault();

        if (validate() === false) {
            return;
        }

        let donnees = {};
        for (let i = 0; i < champsProjet.length; i++) {
            let id = champsProjet[i];
            donnees[id] = lire(id);
        }

        modifierProjet(projetCourant, donnees);
        dialogProjet.close();
        afficher(projetCourant);
    });

    document.getElementById("supprimer").addEventListener("click", function () {
        if (confirm("Supprimer cette tache ?") === false) {
            return;
        }

        supprimerTache(projetCourant, tacheCourant.id);
        dialogTache.close();
        afficher(projetCourant);
    });
}
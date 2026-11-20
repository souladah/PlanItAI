import { validate, validatetache } from "./validation.js";
import { modifierTache, supprimerTache, modifierProjet } from "./crud.js";

let projetCourant = null;
let tacheCourant = null;

export function setProjetCourant(projet) {
    projetCourant = projet;
}

export function ouvrirDialogTache(task) {
    tacheCourant = task;

    document.getElementById("nom-tache").value = task.title;
    document.getElementById("dec-tache").value = task.description;
    document.getElementById("t-priority").value = task.priority;
    document.getElementById("importance").value = task.importance;
    document.getElementById("size").value = task.size;
    document.getElementById("estimatedTime").value = task.estimatedTime;
    document.getElementById("deadline").value = task.deadline;
    document.getElementById("status").value = task.status;

    document.getElementById("userStories").value =
        (task.userStories || []).join("\n");

    document.getElementById("acceptanceCriteria").value =
        (task.acceptanceCriteria || []).join("\n");

    document.getElementById("dependencies").value =
        (task.dependencies || []).join(", ");

    let dialog = document.getElementById("update-dialog");
    let erreurs = dialog.querySelectorAll(".erreur");

    for (let i = 0; i < erreurs.length; i++) {
        erreurs[i].remove();
    }

    dialog.showModal();
}

export function ouvrirDialogProjet() {
    document.getElementById("nom").value = projetCourant.nom || "";
    document.getElementById("description").value =
        projetCourant.description || "";
    document.getElementById("duree").value = projetCourant.duree || "";
    document.getElementById("nbDev").value = projetCourant.nbDev || "";
    document.getElementById("techno").value = projetCourant.techno || "";
    document.getElementById("brief").value = projetCourant.brief || "";
    document.getElementById("niveau").value = projetCourant.niveau || "";

    let dialog = document.getElementById("update-projet-dialog");
    let erreurs = dialog.querySelectorAll(".erreur");

    for (let i = 0; i < erreurs.length; i++) {
        erreurs[i].remove();
    }

    dialog.showModal();
}

export function initDialogs(afficher) {
    let dialogTache = document.getElementById("update-dialog");
    let dialogProjet = document.getElementById("update-projet-dialog");

    document.getElementById("clos-update").addEventListener("click", function () {
        dialogTache.close();
    });

    document.getElementById("btnanluer").addEventListener("click", function () {
        dialogTache.close();
    });

    document.getElementById("clos-update-projet").addEventListener("click", function () {
        dialogProjet.close();
    });

    document.getElementById("btnanluer-projet").addEventListener("click", function () {
        dialogProjet.close();
    });

    let formTache = document.getElementById("form-update");

    formTache.addEventListener("input", function (e) {
        validatetache(e.target.id);
    });

    formTache.addEventListener("submit", function (e) {
        e.preventDefault();

        if (validatetache() === false) {
            return;
        }

        let donnees = {
            title: document.getElementById("nom-tache").value.trim(),
            description: document.getElementById("dec-tache").value.trim(),
            priority: document.getElementById("t-priority").value.trim(),
            importance: document.getElementById("importance").value.trim(),
            size: document.getElementById("size").value.trim(),
            estimatedTime: Number(
                document.getElementById("estimatedTime").value.trim()
            ),
            deadline: document.getElementById("deadline").value.trim(),
            status: document.getElementById("status").value.trim()
        };

        let texteUserStories =
            document.getElementById("userStories").value.trim();
        let lignesUserStories = texteUserStories.split("\n");

        if (texteUserStories === "") {
            lignesUserStories = [];
        }

        donnees.userStories = lignesUserStories;

        let texteCriteres =
            document.getElementById("acceptanceCriteria").value.trim();
        let lignesCriteres = texteCriteres.split("\n");

        if (texteCriteres === "") {
            lignesCriteres = [];
        }

        donnees.acceptanceCriteria = lignesCriteres;

        let texteDependances =
            document.getElementById("dependencies").value.trim();
        let listeDependances = texteDependances.split(/[\s,;]+/);

        if (texteDependances === "") {
            listeDependances = [];
        }

        donnees.dependencies = listeDependances;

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

        let donnees = {
            nom: document.getElementById("nom").value.trim(),
            description: document.getElementById("description").value.trim(),
            duree: document.getElementById("duree").value.trim(),
            nbDev: document.getElementById("nbDev").value.trim(),
            techno: document.getElementById("techno").value.trim(),
            brief: document.getElementById("brief").value.trim(),
            niveau: document.getElementById("niveau").value.trim()
        };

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
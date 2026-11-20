import { getProjetDemo, getProjetai } from "./storage.js";
import { supprimerProjet } from "./crud.js";
import {
    setProjetCourant,
    ouvrirDialogTache,
    ouvrirDialogProjet
} from "./dialog.js";

const container = document.getElementById("projectsList");
const messageVide = document.getElementById("msgEmpty");

function modeDemoActif() {
    return localStorage.getItem("demoChecked") === "true";
}

function creerElement(balise, classes, texte) {
    let element = document.createElement(balise);
    element.className = classes;

    if (texte !== undefined) {
        element.textContent = texte;
    }

    return element;
}

function compterTachesTerminees(taches) {
    let nombre = 0;

    for (let i = 0; i < taches.length; i++) {
        if (taches[i].status === "Done") {
            nombre = nombre + 1;
        }
    }

    return nombre;
}

function calculerPourcentage(nombreTermine, nombreTotal) {
    if (nombreTotal === 0) {
        return 0;
    }

    return Math.floor((nombreTermine / nombreTotal) * 100);
}

function calculerHeures(taches) {
    let total = 0;

    for (let i = 0; i < taches.length; i++) {
        total = total + Number(taches[i].estimatedTime);
    }

    return total;
}

export function renderlist() {
    if (!container || !messageVide) {
        return;
    }

    container.innerHTML = "";

    let projets;

    if (modeDemoActif()) {
        projets = getProjetDemo();
    } else {
        projets = getProjetai();
    }

    if (projets.length === 0) {
        messageVide.classList.remove("hidden");
    } else {
        messageVide.classList.add("hidden");
    }

    for (let i = 0; i < projets.length; i++) {
        let projet = projets[i];
        let taches = projet.tasks || [];

        let terminees = compterTachesTerminees(taches);
        let pourcentage = calculerPourcentage(terminees, taches.length);

        let carte = creerElement(
            "article",
            "bg-white rounded-2xl shadow-sm p-6 border border-slate-200"
        );

        carte.innerHTML = `
            <h2 class="nom text-lg font-bold"></h2>
            <p class="desc text-sm text-slate-500"></p>
            <p class="text-sm">
                Total : ${taches.length} -
                Terminees : ${terminees} -
                Restantes : ${taches.length - terminees}
            </p>
            <div class="w-full bg-slate-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full"
                     style="width:${pourcentage}%"></div>
            </div>
            <p class="text-sm font-semibold">${pourcentage}%</p>
            <div class="flex justify-between mt-2">
                <a href="Detail-projet.html?id=${projet.id}"
                   class="text-blue-600 font-semibold">show detail</a>
                <button type="button"
                        class="btn-delete text-red-600 font-semibold cursor-pointer">
                    Supprimer
                </button>
            </div>
        `;

        carte.querySelector(".nom").textContent = projet.nom;
        carte.querySelector(".desc").textContent = projet.description;

        let boutonSupprimer = carte.querySelector(".btn-delete");

        boutonSupprimer.addEventListener("click", function () {
            if (confirm("Supprimer ce projet ?")) {
                supprimerProjet(projet.id);
                renderlist();
            }
        });

        container.appendChild(carte);
    }
}

export function initModeButton(load) {
    let bouton = document.getElementById("btnMode");

    if (!bouton) {
        return;
    }

    if (modeDemoActif()) {
        bouton.textContent = "Voir mes projets IA";
    } else {
        bouton.textContent = "Voir la demo";
    }

    bouton.addEventListener("click", async function () {
        if (modeDemoActif()) {
            localStorage.setItem("demoChecked", "false");
        } else {
            try {
                await load();
                localStorage.setItem("demoChecked", "true");
            } catch (error) {
                alert(error.message);
                return;
            }
        }

        if (modeDemoActif()) {
            bouton.textContent = "Voir mes projets IA";
        } else {
            bouton.textContent = "Voir la demo";
        }

        renderlist();
    });
}

export function initSettingsDialog({ getkey, saveKey }) {
    let dialog = document.getElementById("settingDialogue");
    let champCle = document.getElementById("token");

    document.getElementById("openSettings").addEventListener("click", function (e) {
        e.preventDefault();
        champCle.value = getkey();
        dialog.showModal();
    });

    document.getElementById("fermer").addEventListener("click", function () {
        dialog.close();
    });

    document.getElementById("anulerBTn").addEventListener("click", function () {
        dialog.close();
    });

    document.getElementById("enregistrerBtn").addEventListener("click", function () {
        let cle = champCle.value.trim();

        if (cle !== "") {
            saveKey(cle);
        }

        dialog.close();
    });
}

export function initDemo(load, redirectTo) {
    let boutonDemo = document.getElementById("btnDemo");

    if (!boutonDemo) {
        return;
    }

    boutonDemo.addEventListener("click", async function () {
        let texteInitial = boutonDemo.textContent;

        boutonDemo.disabled = true;
        boutonDemo.textContent = "Chargement ...";

        try {
            await load();

            localStorage.setItem("demoChecked", "true");
            window.location.href = redirectTo;
        } catch (error) {
            alert(error.message);

            boutonDemo.disabled = false;
            boutonDemo.textContent = texteInitial;
        }
    });
}

function creerCarteTache(tache) {
    let carte = creerElement(
        "div",
        "bg-gray-100 border border-slate-200 rounded-md p-2.5 shadow-sm hover:shadow-md mb-3 cursor-pointer"
    );

    carte.addEventListener("click", function () {
        ouvrirDialogTache(tache);
    });

    carte.appendChild(
        creerElement("p", "text-[10px] text-slate-400 font-medium", tache.id)
    );

    carte.appendChild(
        creerElement("h3", "text-xs font-semibold text-slate-800 leading-snug", tache.title)
    );

    let badges = creerElement("div", "flex flex-wrap gap-1 mt-1");

    let informations = [
        tache.priority,
        tache.size,
        tache.estimatedTime + " h",
        tache.deadline
    ];

    for (let i = 0; i < informations.length; i++) {
        let badge = creerElement(
            "span",
            "text-[10px] bg-slate-200 text-slate-600 rounded px-1.5 py-0.5",
            informations[i]
        );

        badges.appendChild(badge);
    }

    carte.appendChild(badges);

    let dependances = tache.dependencies || [];

    if (dependances.length > 0) {
        carte.appendChild(
            creerElement(
                "p",
                "text-[10px] text-slate-500 mt-1",
                "depend de : " + dependances.join(", ")
            )
        );
    }

    return carte;
}

export function showData(projet) {
    setProjetCourant(projet);

    let section = document.getElementById("details");

    if (!section) {
        return;
    }

    section.innerHTML = "";

    if (!projet.tasks) {
        projet.tasks = [];
    }

    let taches = projet.tasks;
    let tachesTerminees = [];

    for (let i = 0; i < taches.length; i++) {
        if (taches[i].status === "Done") {
            tachesTerminees.push(taches[i]);
        }
    }

    let pourcentage = calculerPourcentage(
        tachesTerminees.length,
        taches.length
    );

    let boutonModifier = creerElement(
        "button",
        "cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold",
        "Modifier le projet"
    );

    boutonModifier.type = "button";
    boutonModifier.addEventListener("click", ouvrirDialogProjet);

    let haut = creerElement("div", "flex justify-between items-center mb-3");

    haut.appendChild(
        creerElement("h1", "font-bold text-3xl text-slate-800", projet.nom)
    );

    haut.appendChild(boutonModifier);

    let description = creerElement(
        "p",
        "text-slate-600 mb-3",
        projet.description
    );

    let heuresTerminees = calculerHeures(tachesTerminees);
    let heuresTotales = calculerHeures(taches);

    let infos = creerElement(
        "p",
        "text-sm text-gray-500 border border-slate-200 rounded-xl p-4 mb-8 shadow-sm",
        projet.duree + " jours - " +
        projet.nbDev + " dev - " +
        heuresTerminees + "h/" +
        heuresTotales + "h - " +
        pourcentage + "% terminee"
    );

    let colonnes = [
        {
            nom: "To Do",
            bordure: "border-blue-200",
            couleurTitre: "text-blue-700"
        },
        {
            nom: "In Progress",
            bordure: "border-orange-200",
            couleurTitre: "text-orange-700"
        },
        {
            nom: "Done",
            bordure: "border-green-200",
            couleurTitre: "text-green-700"
        }
    ];

    let grille = creerElement(
        "div",
        "grid md:grid-cols-2 lg:grid-cols-3 gap-6 w-full items-start"
    );

    for (let i = 0; i < colonnes.length; i++) {
        let colonne = colonnes[i];
        let tachesColonne = [];

        for (let j = 0; j < taches.length; j++) {
            if (taches[j].status === colonne.nom) {
                tachesColonne.push(taches[j]);
            }
        }

        let elementColonne = creerElement(
            "div",
            "bg-slate-50 border " + colonne.bordure +
            " rounded-2xl p-5 shadow-sm h-fit min-h-40"
        );

        let titreColonne = creerElement(
            "h2",
            "text-lg font-bold mb-3 " + colonne.couleurTitre,
            colonne.nom + " (" + tachesColonne.length + ")"
        );

        elementColonne.appendChild(titreColonne);

        for (let j = 0; j < tachesColonne.length; j++) {
            elementColonne.appendChild(
                creerCarteTache(tachesColonne[j])
            );
        }

        grille.appendChild(elementColonne);
    }

    section.className = "max-w-7xl mx-auto px-4 sm:px-6 py-8";
    section.append(haut, description, infos, grille);
}
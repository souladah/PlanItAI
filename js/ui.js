import { getProjetDemo, getProjetai } from "./storage.js";
import { supprimerProjet } from "./crud.js";
import { setProjetCourant, ouvrirDialogTache, ouvrirDialogProjet } from "./dialog.js";

let container = document.getElementById("projectsList");
let empty = document.getElementById("msgEmpty");

function modeDemo() {
    return localStorage.getItem("demoChecked") === "true";
}

function creer(balise, classe, texte) {
    let element = document.createElement(balise);
    element.className = classe;
    if (texte !== undefined) {
        element.textContent = texte;
    }
    return element;
}

function compterFaites(tasks) {
    let nombre = 0;
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].status === "Done") {
            nombre = nombre + 1;
        }
    }
    return nombre;
}

function calculerPourcentage(faites, total) {
    if (total === 0) {
        return 0;
    }
    return Math.floor((faites / total) * 100);
}

function totalHeures(tasks) {
    let somme = 0;
    for (let i = 0; i < tasks.length; i++) {
        somme = somme + Number(tasks[i].estimatedTime);
    }
    return somme;
}


export function renderlist() {
    if (!container || !empty) return;

    container.innerHTML = "";

    let projets;
    if (modeDemo()) {
        projets = getProjetDemo();
    } else {
        projets = getProjetai();
    }

    if (projets.length > 0) {
        empty.classList.add("hidden");
    } else {
        empty.classList.remove("hidden");
    }

    for (let i = 0; i < projets.length; i++) {
        let p = projets[i];
        let tasks = p.tasks || [];
        let faites = compterFaites(tasks);
        let percent = calculerPourcentage(faites, tasks.length);

        let card = creer("article", "bg-white rounded-2xl shadow-sm p-6 border border-slate-200");
        card.innerHTML = `
            <h2 class="nom text-lg font-bold"></h2>
            <p class="desc text-sm text-slate-500"></p>
            <p class="text-sm">Total : ${tasks.length} - Terminees : ${faites} - Restantes : ${tasks.length - faites}</p>
            <div class="w-full bg-slate-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full" style="width:${percent}%"></div>
            </div>
            <p class="text-sm font-semibold">${percent}%</p>
            <div class="flex justify-between mt-2">
                <a href="Detail-projet.html?id=${p.id}" class="text-blue-600 font-semibold">show detail</a>
                <button type="button" class="btn-delete text-red-600 font-semibold cursor-pointer">Supprimer</button>
            </div>`;

        card.querySelector(".nom").textContent = p.nom;
        card.querySelector(".desc").textContent = p.description;

        card.querySelector(".btn-delete").addEventListener("click", function () {
            if (confirm("Supprimer ce projet ?")) {
                supprimerProjet(p.id);
                renderlist();
            }
        });

        container.appendChild(card);
    }
}

export function initModeButton(load) {
    let btn = document.getElementById("btnMode");
    if (!btn) return;

        if (modeDemo()) {
            btn.textContent = "Voir mes projets IA";
        } else {
            btn.textContent = "Voir la demo";
        }
    

    btn.addEventListener("click", async function () {
        if (modeDemo()) {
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
        if (modeDemo()) {
            btn.textContent = "Voir mes projets IA";
        } else {
            btn.textContent = "Voir la demo";
        }        renderlist();
    });
}


export function initSettingsDialog({ getkey, saveKey }) {
    let dialog = document.getElementById("settingDialogue");
    let input = document.getElementById("token");

    document.getElementById("openSettings").addEventListener("click", function (e) {
        e.preventDefault();
        input.value = getkey();
        dialog.showModal();
    });

    document.getElementById("fermer").addEventListener("click", function () {
        dialog.close();
    });
    document.getElementById("anulerBTn").addEventListener("click", function () {
        dialog.close();
    });

    document.getElementById("enregistrerBtn").addEventListener("click", function () {
        let valeur = input.value.trim();
        if (valeur !== "") {
            saveKey(valeur);
        }
        dialog.close();
    });
}


export function initDemo(load, redirectTo) {
    let btnDemo = document.getElementById("btnDemo");
    if (!btnDemo) return;

    btnDemo.addEventListener("click", async function () {
        let ancienTexte = btnDemo.textContent;
        btnDemo.disabled = true;
        btnDemo.textContent = "Chargement ...";

        try {
            await load();
            localStorage.setItem("demoChecked", "true");
            window.location.href = redirectTo;
        } catch (error) {
            alert(error.message);
            btnDemo.disabled = false;
            btnDemo.textContent = ancienTexte;
        }
    });
}

function creerCarte(t) {
    let card = creer("div", "bg-gray-100 border border-slate-200 rounded-md p-2.5 shadow-sm hover:shadow-md mb-3 cursor-pointer");

    card.addEventListener("click", function () {
        ouvrirDialogTache(t);
    });

    card.append(creer("p", "text-[10px] text-slate-400 font-medium", t.id));
    card.append(creer("h3", "text-xs font-semibold text-slate-800 leading-snug", t.title));

    let badges = creer("div", "flex flex-wrap gap-1 mt-1");
    let textes = [t.priority, t.size, t.estimatedTime + " h", t.deadline];
    for (let i = 0; i < textes.length; i++) {
        badges.append(creer("span", "text-[10px] bg-slate-200 text-slate-600 rounded px-1.5 py-0.5", textes[i]));
    }
    card.append(badges);

    let deps = t.dependencies || [];
    if (deps.length > 0) {
        card.append(creer("p", "text-[10px] text-slate-500 mt-1", "depend de : " + deps.join(", ")));
    }
    return card;
}

export function showData(projet) {
    setProjetCourant(projet);

    let section = document.getElementById("details");
    if (!section) return;
    section.innerHTML = "";

    if (!projet.tasks) {
        projet.tasks = [];
    }
    let tasks = projet.tasks;

    let faites = [];
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].status === "Done") {
            faites.push(tasks[i]);
        }
    }
    let percent = calculerPourcentage(faites.length, tasks.length);

    let btnModifier = creer("button", "cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold", "Modifier le projet");
    btnModifier.type = "button";
    btnModifier.addEventListener("click", ouvrirDialogProjet);

    let haut = creer("div", "flex justify-between items-center mb-3");
    haut.append(creer("h1", "font-bold text-3xl text-slate-800", projet.nom), btnModifier);

    let desc = creer("p", "text-slate-600 mb-3", projet.description);
    let infos = creer("p", "text-sm text-gray-500 border border-slate-200 rounded-xl p-4 mb-8 shadow-sm",
        projet.duree + " jours - " + projet.nbDev + " dev - " + totalHeures(faites) + "h/" + totalHeures(tasks) + "h - " + percent + "% terminee");

    let colonnes = [
        { nom: "To Do", bordure: "border-blue-200", titre: "text-blue-700" },
        { nom: "In Progress", bordure: "border-orange-200", titre: "text-orange-700" },
        { nom: "Done", bordure: "border-green-200", titre: "text-green-700" }
    ];
    let grille = creer("div", "grid md:grid-cols-2 lg:grid-cols-3 gap-6 w-full items-start");

    for (let i = 0; i < colonnes.length; i++) {
        let c = colonnes[i];

        let liste = [];
        for (let j = 0; j < tasks.length; j++) {
            if (tasks[j].status === c.nom) {
                liste.push(tasks[j]);
            }
        }

        let col = creer("div", "bg-slate-50 border " + c.bordure + " rounded-2xl p-5 shadow-sm h-fit min-h-40");
        col.append(creer("h2", "text-lg font-bold mb-3 " + c.titre, c.nom + " (" + liste.length + ")"));

        for (let j = 0; j < liste.length; j++) {
            col.append(creerCarte(liste[j]));
        }
        grille.append(col);
    }

    section.className = "max-w-7xl mx-auto px-4 sm:px-6 py-8";
    section.append(haut, desc, infos, grille);
}
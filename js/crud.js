import { updateprojet, getProjetDemo, getProjetai, setProjetDemo, setProjetai } from "./storage.js";

export function supprimerProjet(id) {
    setProjetDemo(getProjetDemo().filter((p) => p.id !== id));
    setProjetai(getProjetai().filter((p) => p.id !== id));
}

export function modifierProjet(projet, donnees) {
    Object.assign(projet, donnees);
    updateprojet(projet);
}

export function modifierTache(projet, tache, donnees) {
    const tasks = projet.tasks;
    for (const d of donnees.dependencies) {
        const dep = tasks.find((t) => t.id === d);
        if (d === tache.id || !dep) return "Dependance invalide : " + d;
        if (donnees.status === "Done" && dep.status !== "Done") {
            return "Impossible : terminer d'abord " + d;
        }
    }
    Object.assign(tache, donnees);
    updateprojet(projet);
    return "";
}

export function supprimerTache(projet, id) {
    projet.tasks = projet.tasks.filter((t) => t.id !== id);
    for (const t of projet.tasks) {
        t.dependencies = (t.dependencies || []).filter((d) => d !== id);
    }
    updateprojet(projet);
}
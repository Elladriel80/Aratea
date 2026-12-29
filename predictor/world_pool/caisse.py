"""Programme 1 de la caisse commune. Règle : REGLE-CAISSE.md. Usage : python caisse.py entree.json"""
import json
import sys


def plafond_sup(a, b):
    return -(-a // b)


def cotisation(membre):
    """Part de la cotisation qui entre dans la caisse."""
    return plafond_sup(membre["capital"] * membre["frequence"], 1_000_000)


def simuler(entree):
    p, membres = entree["reglages"], entree["membres"]
    garanti = sum(m["capital"] for m in membres)
    recettes = sum(cotisation(m) for m in membres)
    caisse = dette = 0
    lignes = []
    for rang, annee in enumerate(entree["annees"]):
        caisse += recettes
        dette += plafond_sup(dette * p["taux"], 1000)
        touches = [m["capital"] for m in membres if m["touche"][rang] == "1"]
        demande = sum(touches)
        emprunt = 0
        if caisse < demande:
            emprunt = min(demande - caisse, max(0, garanti * p["plafond_emprunt"] // 1000 - dette))
            caisse += emprunt
            dette += emprunt
        dispo = min(caisse, demande)
        verse = sum(c * dispo // demande for c in touches) if demande else 0
        caisse -= verse
        rembourse = min(caisse, dette)
        caisse -= rembourse
        dette -= rembourse
        lignes.append(dict(annee=annee, touches=len(touches), demande=demande, verse=verse, emprunt=emprunt,
                           rembourse=rembourse, caisse=caisse, dette=dette))
    return dict(garanti=garanti, recettes=recettes, annees=lignes)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        print(json.dumps(simuler(json.load(f))))

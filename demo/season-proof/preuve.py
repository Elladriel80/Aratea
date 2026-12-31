"""Preuve par saison : tout ce qu'il faut pour refaire un paiement, et ses empreintes SHA-256.

python3 preuve.py figer DOSSIER      avant la saison : empreintes de la règle et des réglages
python3 preuve.py conclure DOSSIER   après la saison : empreintes des données et du résultat
python3 preuve.py verifier DOSSIER   n'importe quel membre : refait le calcul et compare tout

Le dossier contient reglages.json, sources.json, pluie.csv, puis preuve.json. Python seul suffit.
"""
import hashlib
import json
import sys
from pathlib import Path

import regle

ICI = Path(__file__).resolve().parent


def empreinte(contenu):
    return hashlib.sha256(contenu).hexdigest()


def fixe(objet):  # la même écriture partout, donc la même empreinte
    return json.dumps(objet, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()


def lire(chemin):
    return json.loads(chemin.read_text(encoding="utf-8"))


def figer(d):
    r = lire(d / "reglages.json")
    return {"regle": empreinte((ICI / "regle.py").read_bytes()), "reglages": empreinte(fixe(r)),
            "regions": empreinte(fixe(r["regions"]))}


def conclure(d):
    s = lire(d / "sources.json")
    resultat = regle.calculer(d / "pluie.csv", lire(d / "reglages.json"))
    donnees = {"pluie.csv": empreinte((d / "pluie.csv").read_bytes()), "sources": s}
    return {"pluie_csv": donnees["pluie.csv"], "donnees": empreinte(fixe(donnees)),
            "resultat": empreinte(fixe(resultat))}, resultat


def main():
    action, d = sys.argv[1], Path(sys.argv[2])
    f = d / "preuve.json"
    p = lire(f) if f.exists() else {}
    if action == "figer":
        if "avant" in p:
            sys.exit("Déjà figé : on ne change rien.")
        p = {"avant": figer(d)}
    elif action == "conclure":
        if "avant" not in p or "apres" in p:
            sys.exit("Il faut figer avant, et une seule conclusion est possible.")
        if p["avant"] != figer(d):
            sys.exit("La règle ou les réglages ont changé depuis qu'ils ont été figés.")
        p["apres"], p["resultat"] = conclure(d)
    elif action == "verifier":
        apres, resultat = conclure(d)
        faux = [k for k, v in {**figer(d), **apres}.items() if {**p["avant"], **p["apres"]}.get(k) != v]
        if resultat != p["resultat"]:
            faux.append("résultat écrit")
        print("Différent : " + ", ".join(faux) if faux else "Tout est identique : règle, réglages, données et résultat.")
        for x in resultat:
            print(f"{x['region']} : {x['pluie_mm']} mm, {x['part_pour_cent']} % de l'habitude, aide : {'oui' if x['aide'] else 'non'}")
        sys.exit(bool(faux))
    else:
        sys.exit(__doc__)
    f.write_text(json.dumps(p, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(p, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()

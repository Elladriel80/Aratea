"""Étape 2 : fait tourner la caisse sur les 1 000 entreprises, avec les deux programmes.

Usage : python etape2_lancer.py DOSSIER_DONNEES   (après etape1_entreprises.py)
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pandas as pd

from caisse import simuler
from etape1_entreprises import APRES, choisir
from prix import frequence

ICI = Path(__file__).parent


def entree(f, prudence=0.75, plafond=0, taux=50):
    return dict(reglages=dict(taux=taux, plafond_emprunt=plafond), annees=APRES.tolist(),
                membres=[dict(capital=int(c) * 100, frequence=frequence(int(n), prudence), touche=t)
                         for c, n, t in zip(f.capital, f.touchees_avant, f.touche)])


def en_js(e):
    with tempfile.NamedTemporaryFile("w", suffix=".json") as h:
        json.dump(e, h)
        h.flush()
        return json.loads(subprocess.run(["node", ICI / "caisse.mjs", h.name], capture_output=True, text=True, check=True).stdout)


def resume(r):
    parts = [a["verse"] / a["demande"] if a["demande"] else 1.0 for a in r["annees"]]
    k = int(np.argmin(parts))
    return dict(cotisation=r["recettes"] / r["garanti"], pire=parts[k], annee=r["annees"][k]["annee"],
                reduites=sum(p < 0.9999 for p in parts), fin=r["annees"][-1]["caisse"] / r["garanti"],
                dette=r["annees"][-1]["dette"] / r["garanti"], max_touches=max(a["touches"] for a in r["annees"]),
                verse_sur_cotise=sum(a["verse"] for a in r["annees"]) / (22 * r["recettes"]))


ouest = lambda f: f[f.lat.between(41, 55) & f.lon.between(-6, 15)]
agri = lambda f: f[f.branche == "agricole"]
CAS = {"Ouest de l'Europe, agriculture": lambda f: agri(ouest(f)), "Ouest de l'Europe, trois activités": ouest,
       "Afrique, agriculture": lambda f: agri(f[f.continent == "Africa"]), "Afrique, trois activités": lambda f: f[f.continent == "Africa"],
       "Monde, agriculture": agri, "Monde, trois activités": lambda f: f, "Monde sans Afrique, trois activités": lambda f: f[f.continent != "Africa"]}

if __name__ == "__main__":
    d = Path(sys.argv[1])
    ev = pd.read_csv(d / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
    officiel, tirages = choisir(ev), [choisir(ev, g) for g in range(1, 41)]
    lignes, compares = [], 0
    for nom, filtre in CAS.items():
        for prudence, plafond in ((0.75, 0), (0.75, 200), (0.65, 0), (0.55, 0)):
            e = entree(filtre(officiel), prudence, plafond)
            r = simuler(e)
            assert r == en_js(e), "les deux programmes diffèrent"
            compares += 1
            t = pd.DataFrame([resume(simuler(entree(filtre(x), prudence, plafond))) for x in tirages])
            o = resume(r)
            lignes.append(dict(cas=nom, prudence=round(100 * prudence), emprunt=plafond / 10, membres=len(e["membres"]), **o,
                               pire_40_min=t.pire.min(), pire_40_milieu=t.pire.median(), reduites_40=t.reduites.median(), jamais_reduite_40=(t.reduites == 0).sum()))
    s = pd.DataFrame(lignes).round(3)
    s.to_csv(ICI / "resultats_etape2.csv", index=False)
    print(compares, "cas identiques au centime dans les deux programmes")
    print(s.to_string())
    r = simuler(entree(officiel))
    print(pd.DataFrame(r["annees"]).assign(part=lambda x: x.verse / x.demande, caisse=lambda x: x.caisse / r["garanti"])[["annee", "touches", "part", "caisse"]].round(3).to_string())

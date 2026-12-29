"""L'année de départ compte-t-elle ? La caisse part de zéro : on la fait démarrer chacune des 22 années, en boucle.

Usage : python etape2_depart.py DOSSIER_DONNEES
"""
import sys
from pathlib import Path

import pandas as pd

from caisse import simuler
from etape1_entreprises import choisir
from etape2_lancer import entree, ouest
from etape2_region import tirer

ev = pd.read_csv(Path(sys.argv[1]) / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
bons = ev[ev.ecarte == ""].drop_duplicates(["branche", "i", "j"])
A, T = {"agricole": 100}, {"agricole": 50, "chantier": 25, "camping": 25}
CAS = {"Ouest Europe, agriculture (100)": lambda g: tirer(ouest(bons), A, g), "Ouest Europe, trois activités (100)": lambda g: tirer(ouest(bons), T, g),
       "Monde, agriculture (100)": lambda g: tirer(bons, A, g), "Monde, trois activités (100)": lambda g: tirer(bons, T, g),
       "Monde, trois activités (1000)": lambda g: choisir(ev, g + 1)}
for nom, tirage in CAS.items():
    for plafond in (0, 200):
        pires, debut, apres = [], 0, 0
        for g in range(10):
            f = tirage(g)
            for d in range(22):
                e = entree(f.assign(touche=f.touche.str[d:] + f.touche.str[:d]), plafond=plafond)
                p = [a["verse"] / a["demande"] if a["demande"] else 1.0 for a in simuler(e)["annees"]]
                pires.append(min(p))
                debut += min(p[:3]) < 0.9999
                apres += min(p[3:]) < 0.9999
        s = pd.Series(pires)
        print(f"{nom:36s} emprunt {plafond // 10:2d} %  aide réduite au moins une fois {(s < .9999).mean():4.0%}  dont 3 premières années {debut / 220:4.0%}, ensuite {apres / 220:4.0%}  pire année, moyenne {s.mean():.0%}")

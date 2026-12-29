"""Même mélange qu'au niveau mondial (moitié champs, un quart chantiers, un quart campings), dans une seule région.

Les 200 entreprises viennent de tous les candidats valables de la région, pas seulement des 1 000 retenues.
Usage : python etape2_region.py DOSSIER_DONNEES
"""
import sys
from pathlib import Path

import pandas as pd

from caisse import simuler
from etape2_lancer import entree, ouest, resume

def tirer(f, plan, graine):
    return pd.concat([f[f.branche == b].sample(min(n, (f.branche == b).sum()), random_state=graine) for b, n in plan.items()])


if __name__ == "__main__":
    ev = pd.read_csv(Path(sys.argv[1]) / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
    bons = ev[ev.ecarte == ""].drop_duplicates(["branche", "i", "j"])
    REGIONS = {"Ouest de l'Europe": ouest, "Afrique": lambda f: f[f.continent == "Africa"], "Monde": lambda f: f}

    for nom, filtre in REGIONS.items():
        f = filtre(bons)
        print(nom, "candidats :", f.branche.value_counts().to_dict())
        n = min((f.branche == "agricole").sum(), 100)
        for titre, plan in (("agriculture", {"agricole": n}), ("trois activités", {"agricole": n // 2, "chantier": n // 4, "camping": n // 4})):
            t = pd.DataFrame([resume(simuler(entree(tirer(f, plan, g)))) for g in range(40)])
            print(f"  {titre:16s} membres {sum(plan.values())}  pire année, milieu {t.pire.median():.2f} (de {t.pire.min():.2f} à {t.pire.max():.2f})  années réduites {t.reduites.median()}")

"""Capital garanti de chaque entreprise simulée, selon ce que son métier produit dans son pays.

Usage : python etape1_capital.py DOSSIER_DONNEES PAYS.shp   (après etape1_entreprises.py, réécrit ses deux fichiers)
Capital = personnes au travail x valeur produite par personne et par an dans ce pays x part de l'année en jeu.
- valeur par personne : data/valeur_par_personne.csv (Banque mondiale, 2019), « champ » ou « hors_champ » ;
- personnes au travail et part de l'année : nos hypothèses, les mêmes dans tous les pays ;
- la taille varie d'une entreprise à l'autre avec le même tirage partout.
La pluie n'intervient pas ici : les années touchées et la fréquence passée ne changent pas.
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

from etape1_entreprises import GRAINE, choisir

ICI = Path(__file__).parent
# personnes au travail (milieu), part de l'année en jeu
METIERS = {"agricole": (2, 1 / 3), "chantier": (8, 1 / 12), "camping": (6, 1 / 12)}
ECART = 0.7  # dispersion des tailles : 9 entreprises sur 10 entre un tiers et trois fois le milieu
# Pays absents de la source : un voisin de niveau proche, choisi à la main. Territoires : le pays qui les administre.
PROCHES = {"ARG": "URY", "TWN": "KOR", "LBY": "DZA", "SLB": "PNG", "VEN": "COL", "PRK": "KHM", "ERI": "ETH", "SSD": "SDN", "SAH": "MAR", "NCL": "FRA", "SOL": "ETH", "SOM": "ETH", "KOS": "ALB", "GRL": "DNK", "FLK": "GBR", "CUB": "DOM", "SYR": "JOR", "YEM": "SDN", "PSX": "PSE", "CYN": "CYP"}


def codes_pays(cand, chemin):
    import shapefile
    import shapely
    from shapely.geometry import Point, shape

    lus = [(shape(p.shape.__geo_interface__), p.record) for p in shapefile.Reader(chemin, encoding="utf8").iterShapeRecords()
           if p.record["ADMIN"] != "Antarctica"]
    arbre = shapely.STRtree([p for p, _ in lus])
    trouves = [lus[arbre.nearest(Point(x.lon, x.lat))][1] for x in cand.itertuples()]
    return [(r["ISO_A3_EH"] if r["ISO_A3_EH"] != "-99" else r["ADM0_A3"]) for r in trouves]


def capitaux(cand, codes, valeurs):
    taille = np.exp(np.random.default_rng(GRAINE).normal(0, ECART, len(cand)))
    sortie, manque = [], set()
    for n, (branche, code) in enumerate(zip(cand.branche, codes)):
        colonne = "champ" if branche == "agricole" else "hors_champ"
        if np.isnan(valeurs[colonne].get(code, np.nan)):
            code = PROCHES.get(code, code)
        valeur = valeurs[colonne].get(code, np.nan)
        if np.isnan(valeur):
            manque.add(code)
            continue
        gens, part = METIERS[branche]
        brut = gens * taille[n] * part * valeur
        pas = 10 ** (np.floor(np.log10(brut)) - 1)  # deux chiffres utiles : la précision s'arrête là
        sortie.append(int(round(brut / pas) * pas))
    if manque:
        raise SystemExit(f"Pays sans valeur : {sorted(manque)}")
    return sortie


if __name__ == "__main__":
    d = Path(sys.argv[1])
    ev = pd.read_csv(d / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
    codes = codes_pays(ev, sys.argv[2])
    ev["capital"] = capitaux(ev, codes, pd.read_csv(ICI / "data" / "valeur_par_personne.csv", index_col="code"))
    ev.to_csv(d / "candidats_evalues.csv", index=False)
    f = choisir(ev)
    f.drop(columns=["ordre", "voulu", "ecarte", "i", "j"]).round(3).to_csv(d / "entreprises.csv", index=False)
    print("remplacés :", sorted({c for c in codes if c in PROCHES}))
    print(f.groupby(["branche", "continent"]).capital.median().unstack().astype(int))

"""Étape 3 : prépare les données de la carte du site.

Usage : python etape3_site.py DOSSIER_DONNEES PAYS.shp VILLES.shp sortie.json   (après etape1_entreprises.py)
PAYS : Natural Earth ne_50m_admin_0_countries. VILLES : ne_10m_populated_places. Domaine public.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import shapefile
import shapely
from shapely.geometry import Point, shape

from caisse import simuler
from etape1_entreprises import AVANT, choisir, saison
from etape2_lancer import entree
from prix import postes

BRANCHES = ["agricole", "chantier", "camping"]
DUREE = {"agricole": 4, "chantier": 3, "camping": 3}
CONTINENTS = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]
COURTS = {"République populaire de Chine": "Chine", "People's Republic of China": "China", "United States of America": "United States"}


def trace(formes, tolerance, surface):
    """Côtes et frontières simplifiées ensemble, pour que les pays voisins restent collés."""
    morceaux = []
    for f in shapely.coverage_simplify(np.array(formes), tolerance):
        for p in getattr(f, "geoms", [f]):
            if p.area >= surface:
                for bord in (p.exterior, *p.interiors):
                    # déplacements relatifs, au centième de degré : fichier plus léger
                    c = np.round(np.array(bord.coords)[:-1] * [100, -100]).astype(int)
                    d = np.diff(c, axis=0)
                    d = d[(d != 0).any(axis=1)]
                    if len(d) > 2:
                        morceaux.append(f"M{c[0][0]} {c[0][1]}l" + " ".join(f"{x} {y}" for x, y in d) + "z")
    return "".join(morceaux)


if __name__ == "__main__":
    d = Path(sys.argv[1])
    ev = pd.read_csv(d / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
    f = choisir(ev)
    e = entree(f)
    r = simuler(e)
    parts = postes(f)[:4]  # risque, prudence, frais, réserve
    du = sum(parts)  # ce que paie chaque entreprise ; seuls le risque et la prudence entrent dans la caisse

    D = dict(np.load(d / "pluie_mensuelle.npz"))
    rang = {tuple(c): n for n, c in enumerate(D["cases"])}
    ecarts = []
    for x in f.itertuples():
        t = saison(D["mm"][:, rang[x.i, x.j]].astype(float), x.mois_debut - 1, DUREE[x.branche])
        n = t[:len(AVANT)].mean()
        assert abs(n - x.normale_mm) < 0.01
        ecarts.append(np.round(100 * (t[len(AVANT):] / n - 1)).astype(int).tolist())

    pays = shapefile.Reader(sys.argv[2], encoding="utf8")
    pays = [(shape(p.shape.__geo_interface__), p.record) for p in pays.iterShapeRecords() if p.record["ADMIN"] != "Antarctica"]
    arbre = shapely.STRtree([p for p, _ in pays])
    villes = [v.record for v in shapefile.Reader(sys.argv[3], encoding="utf8").iterShapeRecords()]
    vy, vx = np.array([v["LATITUDE"] for v in villes]), np.array([v["LONGITUDE"] for v in villes])
    va3 = np.array([v["ADM0_A3"] for v in villes])

    noms_pays, noms_villes, lignes = [], [], []

    def numero(table, nom):
        if nom not in table:
            table.append(nom)
        return table.index(nom)

    for k, x in enumerate(f.itertuples()):
        q = pays[arbre.nearest(Point(x.lon, x.lat))][1]
        km = 111.2 * np.hypot(vy - x.lat, (vx - x.lon) * np.cos(np.radians(x.lat)))
        km = np.where(va3 == q["ADM0_A3"], km, np.inf)  # une ville du même pays
        v = int(np.argmin(km))
        ville = (villes[v]["NAME_FR"] or villes[v]["NAME"], villes[v]["NAME_EN"] or villes[v]["NAME"])
        noms = tuple(COURTS.get(q[c], q[c]) for c in ("NAME_FR", "NAME_EN"))
        lignes.append([round(x.lon, 2), round(x.lat, 2), BRANCHES.index(x.branche), int(x.capital), round(du.iloc[k]),
                       CONTINENTS.index(x.continent), numero(noms_pays, noms), numero(noms_villes, ville),
                       int(km[v]) if np.isfinite(km[v]) else -1, int(x.mois_debut), round(x.normale_mm), x.touche, ecarts[k]])

    annees = []
    for k, a in enumerate(r["annees"]):
        t = f[f.touche.str[k] == "1"]
        sec = int((t.branche == "agricole").sum())
        annees.append(dict(year=a["annee"], dry=sec, wet=len(t) - sec, paid=round(100 * a["verse"] / a["demande"], 1), aid=round(a["verse"] / 100)))
    sortie = dict(
        contributionPct=round(100 * du.sum() / f.capital.sum(), 1), collected=round(du.sum()),
        # risque, prudence, frais, réserve, pour 100 $ garantis
        price=[round(100 * p.sum() / f.capital.sum(), 1) for p in parts], years=annees,
        countries=noms_pays, towns=noms_villes,
        # lon, lat, activité (0 champ, 1 chantier, 2 camping), capital garanti $, cotisation $, continent, pays, ville, km,
        # mois de début (1 à 12), pluie habituelle mm, années touchées (binaire, 2004 en premier), écart de pluie par année %
        firms=lignes,
        land=trace([p for p, _ in pays], 0.12, 0.12),
    )
    Path(sys.argv[4]).write_text(json.dumps(sortie, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(sortie["contributionPct"], sortie["collected"], "terre", len(sortie["land"]), "pays", len(noms_pays), "villes", len(noms_villes))
    print("sans ville", sum(l[8] < 0 for l in lignes), "plus de 100 km", sum(l[8] > 100 for l in lignes))
    print(annees[19])

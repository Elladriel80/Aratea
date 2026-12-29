"""Contrôle du seuil de sécheresse en Afrique.

Usage : python etape3_afrique.py DOSSIER_DONNEES INVENTAIRE_GHCN DOSSIER_STATIONS
1. variation de la pluie de saison et fréquence de sécheresse par continent, selon le seuil ;
2. satellite (CHIRPS) contre pluviomètres (NOAA GHCN-Daily), mêmes années, même saison ;
3. caisse mondiale si les champs africains sont touchés plus souvent.
"""
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

from caisse import simuler
from etape1_entreprises import ANNEES, AVANT, choisir, saison
from etape2_lancer import entree, resume

BASE = "https://noaa-ghcn-pds.s3.amazonaws.com/csv.gz/by_station/"
d, inventaire, stations = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
stations.mkdir(exist_ok=True)
D = dict(np.load(d / "pluie_mensuelle.npz"))
rang = {tuple(c): n for n, c in enumerate(D["cases"])}
ev = pd.read_csv(d / "candidats_evalues.csv", dtype={"touche": str, "touche_avant": str}, keep_default_na=False)
f = choisir(ev)
A = f[f.branche == "agricole"].copy()
tot = np.array([saison(D["mm"][:, rang[c.i, c.j]].astype(float), c.mois_debut - 1, 4) for c in A.itertuples()])
rap = tot / tot[:, :len(AVANT)].mean(1, keepdims=True)

print("1. Champs, toutes années 1982-2025")
A["variation"] = tot.std(1) / tot.mean(1)
for s in (30, 25, 20, 15):
    A[f"-{s} %"] = (rap <= 1 - s / 100).mean(1)
print(A.groupby("continent")[["variation", "-30 %", "-25 %", "-20 %", "-15 %"]].mean().round(3).to_string())

# 2. pluviomètres proches d'une case de champ connue
r = [l.split() for l in open(inventaire) if " PRCP " in l]
S = pd.DataFrame(r, columns="id lat lon el a b".split()).astype({"lat": float, "lon": float, "a": int, "b": int})
S = S[(S.a <= 1990) & (S.b >= 2005)]
champs = ev[(ev.branche == "agricole") & (ev.ecarte == "")].drop_duplicates(["i", "j"])


def lire(i):
    p = stations / f"{i}.csv.gz"
    if not p.exists():
        try:
            urllib.request.urlretrieve(BASE + i + ".csv.gz", p)
        except OSError:
            return None
    t = pd.read_csv(p, header=None, usecols=[1, 2, 3, 5], names=["date", "el", "v", "q"], dtype={"q": str})
    t = t[(t.el == "PRCP") & t.q.isna()]
    k = (t.date // 10000 - 1981) * 12 + t.date // 100 % 100 - 1
    g = t.groupby(k).v.agg(["sum", "count"])
    m = np.full(540, np.nan)
    ok = g[(g["count"] >= 26) & (g.index >= 0) & (g.index < 540)]  # mois presque complets seulement
    m[ok.index] = ok["sum"] / 10
    return m


paires = []
for cont in ("Africa", "Europe"):
    for c in champs[champs.continent == cont].itertuples():
        e = np.hypot(S.lat - c.lat, (S.lon - c.lon) * np.cos(np.radians(c.lat)))
        k = e.idxmin()
        if e[k] <= 0.5:
            paires.append((cont, c, S.id[k], e[k]))
print("\n2. Paires champ et pluviomètre à moins de 55 km environ :", len(paires))
ids = sorted({p[2] for p in paires})
with ThreadPoolExecutor(16) as ex:
    M = dict(zip(ids, ex.map(lire, ids)))
L = []
for cont, c, i, _ in paires:
    if M[i] is None:
        continue
    g = saison(M[i], c.mois_debut - 1, 4)
    s = saison(D["mm"][:, rang[c.i, c.j]].astype(float), c.mois_debut - 1, 4)
    ok = ~np.isnan(g)
    if ok.sum() < 10 or g[ok].mean() < 100:
        continue
    g, s = g[ok], s[ok]
    tg, ts = g <= .7 * g.mean(), s <= .7 * s.mean()
    L.append((cont, i, len(g), g.std() / g.mean(), s.std() / s.mean(), np.corrcoef(g, s)[0, 1], tg.sum(), ts.sum(), (tg & ts).sum()))
L = pd.DataFrame(L, columns="cont id n var_pluvio var_sat corr sec_pluvio sec_sat communes".split()).drop_duplicates(["cont", "id"])
af = L[L.cont == "Africa"].merge(S[["id", "lat", "lon"]], on="id")
print(af.round(2).to_string())
R = L.groupby("cont").agg(stations=("id", "size"), saisons=("n", "sum"), var_pluvio=("var_pluvio", "median"), var_sat=("var_sat", "median"),
                          corr=("corr", "median"), sec_pluvio=("sec_pluvio", "sum"), sec_sat=("sec_sat", "sum"), communes=("communes", "sum"))
R["freq_pluvio"], R["freq_sat"], R["retrouvees"] = R.sec_pluvio / R.saisons, R.sec_sat / R.saisons, R.communes / R.sec_pluvio
print(R.round(3).T.to_string())

c = ev[(ev.branche == "agricole")]
print("\nChamps candidats écartés, par motif")
print(c.groupby(["continent", "ecarte"]).size().unstack(fill_value=0).to_string())

print("\n3. Caisse mondiale selon le seuil des champs africains (prudence 75 %, sans emprunt)")
af = (A.continent == "Africa").to_numpy()
for s in (30, 25, 20, 15):
    g = f.copy()
    t = rap[af] <= 1 - s / 100
    g.loc[A.index[af], "touchees_avant"] = t[:, :22].sum(1)
    g.loc[A.index[af], "touche"] = ["".join("1" if x else "0" for x in y) for y in t[:, 22:]]
    for nom, x in (("monde", g), ("Afrique, champs", g.loc[A.index[af]])):
        q = resume(simuler(entree(x)))
        print(f"-{s} % {nom:16s} cotisation {q['cotisation']:.3f}  pire année {q['pire']:.3f} ({q['annee']})  années réduites {q['reduites']}")

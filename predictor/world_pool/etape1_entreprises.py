"""Étape 1 : choisit 1 000 entreprises simulées et dit, chaque année, lesquelles sont touchées.

Usage : python etape1_entreprises.py DOSSIER_DONNEES   (fichiers produits par etape1_collecte.py)
Règles :
- champ : pluie des 4 mois de culture, 30 % sous la normale. Au-delà de 40 degrés de latitude :
  avril à juillet (nord) ou octobre à janvier (sud). Ailleurs : les 4 mois les plus pluvieux ;
- chantier : pluie des 3 mois les plus pluvieux, 30 % au-dessus de la normale ;
- camping : pluie de la haute saison, 30 % au-dessus. Juin à août (nord), décembre à février (sud),
  les 3 mois les plus secs sous les tropiques ;
- normale, mois et fréquence : seulement 1982 à 2003. Une saison porte l'année où elle finit ;
- capital : tirage provisoire, remplacé par etape1_capital.py selon le métier et le pays ;
- lieux écartés : trop secs pour que la règle ait un sens, ou touchés plus d'une année sur trois.
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

AVANT, APRES = np.arange(1982, 2004), np.arange(2004, 2026)
ANNEES = np.r_[AVANT, APRES]
MIN_MM = {"agricole": 150, "chantier": 100, "camping": 60}
GRAINE = 2026


def saison(pluie, debut, duree):
    """Total par année de fin. pluie : 540 mois depuis janvier 1981. debut : 0 = janvier."""
    fin = debut + duree - 1
    decalage = -12 if fin >= 12 else 0
    base = (ANNEES - 1981) * 12 + debut + decalage
    return sum(pluie[base + k] for k in range(duree))


def fenetre(branche, lat, pluie):
    duree = 4 if branche == "agricole" else 3
    if branche == "agricole" and abs(lat) >= 40:
        return (3 if lat > 0 else 9), duree
    if branche == "camping" and abs(lat) >= 23.5:
        return (5 if lat > 0 else 11), duree
    clim = pluie[12:12 + 12 * len(AVANT)].reshape(-1, 12).mean(0)
    totaux = [sum(clim[(m + k) % 12] for k in range(duree)) for m in range(12)]
    return int(np.argmin(totaux) if branche == "camping" else np.argmax(totaux)), duree


def evaluer(cand, donnees):
    rang = {tuple(c): n for n, c in enumerate(donnees["cases"])}
    rng = np.random.default_rng(GRAINE)
    capital = np.clip(rng.lognormal(np.log(40_000), 0.9, len(cand)), 5_000, 500_000)
    lignes = []
    for n, c in enumerate(cand.itertuples()):
        pluie = donnees["mm"][:, rang[c.i, c.j]].astype(float)
        motif, touche, debut, normale = "", "", -1, np.nan
        if np.isnan(pluie).any():
            motif = "pluie absente"
        else:
            debut, duree = fenetre(c.branche, c.lat, pluie)
            total = saison(pluie, debut, duree)
            normale = total[:len(AVANT)].mean()
            t = total <= 0.7 * normale if c.branche == "agricole" else total >= 1.3 * normale
            touche = "".join("1" if x else "0" for x in t)
            if normale < MIN_MM[c.branche]:
                motif = "trop sec"
            elif t[:len(AVANT)].mean() > 1 / 3:
                motif = "touché trop souvent"
        lignes.append((debut + 1, normale, int(round(capital[n], -3)), touche[:len(AVANT)].count("1"), touche[:len(AVANT)], touche[len(AVANT):], motif))
    return pd.concat([cand.reset_index(drop=True), pd.DataFrame(lignes, columns=["mois_debut", "normale_mm", "capital", "touchees_avant", "touche_avant", "touche", "ecarte"])], axis=1)


def choisir(ev, graine=None):
    """Les premiers candidats valables de chaque groupe, une seule entreprise par case et par branche."""
    bons = ev[ev.ecarte == ""]
    if graine is not None:
        bons = bons.sample(frac=1, random_state=graine)
    bons = bons.drop_duplicates(["branche", "i", "j"])
    return bons[bons.groupby(["branche", "continent"]).cumcount() < bons.voulu]


if __name__ == "__main__":
    d = Path(sys.argv[1])
    ev = evaluer(pd.read_csv(d / "candidats.csv"), dict(np.load(d / "pluie_mensuelle.npz")))
    ev.to_csv(d / "candidats_evalues.csv", index=False)
    print(ev.assign(ecarte=ev.ecarte.replace("", "gardé")).groupby(["branche", "ecarte"]).size())
    f = choisir(ev)
    print(f.groupby(["branche", "continent"]).size().unstack(), len(f))
    f.drop(columns=["ordre", "voulu", "ecarte", "i", "j"]).round(3).to_csv(d / "entreprises.csv", index=False)

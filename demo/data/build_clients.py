"""Prépare les clients simulés de la démonstration, avec un prix actuariel poste par poste.

Usage : python build_clients.py pluie_mensuelle.npz [100]
La pluie vient de predictor/world_pool (etape1_collecte.py). Les entreprises et leurs montants aussi.

Prix annuel d'un client, pour k années touchées sur les 22 années 1982-2003 :
  risque     aide garantie x k / 22
  prudence   ce qu'il faut ajouter parce que 22 années ne suffisent pas à connaître k / 22 :
             3e quartile de la loi Beta(k + 1/2, 22 - k + 1/2), moins k / 22 (risk_price.py)
  réserve    5 % par an du capital nécessaire, c'est-à-dire du pire trou cumulé de la caisse sur 1982-2003
Pas de frais ici : personne n'est payé dans la démonstration. Tout ce qui est versé reste dans la caisse.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "predictor/world_pool"), str(ROOT / "predictor/scripts")]
from etape1_entreprises import APRES, AVANT, choisir, saison  # noqa: E402
from risk_price import prudent_probability  # noqa: E402

KINDS = ["agricole", "chantier", "camping"]
N, RATE = len(AVANT), 0.05


def worst_gap(net):
    """Pire trou cumulé de la caisse, quelle que soit l'année de départ."""
    high = total = worst = 0.0
    for x in net:
        total += x
        high = max(high, total)
        worst = max(worst, high - total)
    return worst


def main():
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 100
    rain = dict(np.load(sys.argv[1]))
    row = {tuple(c): n for n, c in enumerate(rain["cases"])}
    firms = choisir(pd.read_csv(ROOT / "predictor/world_pool/data/candidats_evalues.csv", dtype={"touche": str}, keep_default_na=False))
    clients, hits = [], []
    for i in range(0, len(firms), len(firms) // count):
        f = firms.iloc[i]
        kind = KINDS.index(f.branche)
        total = saison(rain["mm"][:, row[f.i, f.j]].astype(float), f.mois_debut - 1, 4 if kind == 0 else 3)
        normal, mm = round(total[:N].mean() * 100), [round(v * 100) for v in total]
        hit = [v * 10 <= normal * 7 if kind == 0 else v * 10 >= normal * 13 for v in mm]
        assert "".join("01"[h] for h in hit[N:]) == f.touche, i
        hits.append(hit)
        clients.append(dict(id=i, kind=kind, normal=normal, cover=int(f.capital) * 100, k=sum(hit[:N]), rain=mm[N:]))
    cover = np.array([c["cover"] for c in clients], float)
    hits = np.array(hits)
    risk = np.array([c["cover"] * c["k"] / N for c in clients])
    fair = np.array([c["cover"] * prudent_probability(c["k"], N) for c in clients])
    capital = worst_gap(fair.sum() - (cover[:, None] * hits[:, :N]).sum(0))
    reserve = RATE * capital * fair / fair.sum()
    for c, r, f, s in zip(clients, risk, fair, reserve):
        c["price"] = dict(risk=round(r), prudence=round(f) - round(r), reserve=round(s))
        c["dues"] = sum(c["price"].values())

    pool, expected, income = 0, [], sum(c["dues"] for c in clients)
    for y, year in enumerate(APRES):
        need = sum(c["cover"] for c, h in zip(clients, hits) if h[N + y])
        pool += income
        share = min(pool, need)
        paid = sum(c["cover"] * share // need for c, h in zip(clients, hits) if h[N + y]) if need else 0
        pool -= paid
        expected.append(dict(year=int(year), need=need, paid=paid, pool=pool))
    out = Path(__file__).with_name(f"clients-{count}.json")
    out.write_text(json.dumps(dict(firstYear=int(APRES[0]), lastYear=int(APRES[-1]), capital=round(capital), clients=clients, expected=expected),
                              separators=(",", ":")) + "\n")
    total = cover.sum()
    print(f"{len(clients)} clients, aide garantie {total / 1e8:.2f} M$, cotisations {income / total:.1%} "
          f"(risque {risk.sum() / total:.1%}, prudence {(fair - risk).sum() / total:.1%}, réserve {reserve.sum() / total:.1%}), "
          f"capital nécessaire {capital / total:.0%}, pire année {min(e['paid'] / e['need'] for e in expected if e['need']):.0%}, "
          f"cotisation moyenne {income / len(clients) / 100:,.0f} $")


if __name__ == "__main__":
    main()

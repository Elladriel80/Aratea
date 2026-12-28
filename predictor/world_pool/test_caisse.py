"""Compare les deux programmes et vérifie la règle. Usage : python -m pytest test_caisse.py"""
import json
import random
import subprocess
from pathlib import Path

from caisse import cotisation, simuler

ICI = Path(__file__).parent


def en_js(entree, tmp_path):
    f = tmp_path / "entree.json"
    f.write_text(json.dumps(entree))
    return json.loads(subprocess.run(["node", ICI / "caisse.mjs", f], capture_output=True, text=True, check=True).stdout)


def hasard(graine):
    r = random.Random(graine)
    n = r.randint(1, 22)
    risque = r.choice([0.05, 0.2, 0.6])
    return dict(reglages=dict(prudence=r.choice([0, 100, 300]), taux=r.choice([0, 50, 73]), plafond_emprunt=r.choice([0, 200, 1000])),
                annees=list(range(2004, 2004 + n)),
                membres=[dict(capital=r.randint(1, 50_000_000), touchees_avant=r.randint(0, 7), annees_avant=23,
                              touche="".join("1" if r.random() < risque else "0" for _ in range(n))) for _ in range(r.randint(1, 60))])


def test_deux_programmes_identiques(tmp_path):
    for graine in range(60):
        e = hasard(graine)
        assert simuler(e) == en_js(e, tmp_path), graine


def test_argent_conserve_et_jamais_negatif():
    for graine in range(300):
        e = hasard(graine)
        r = simuler(e)
        avant = 0
        for a in r["annees"]:
            assert a["caisse"] == avant + r["recettes"] + a["emprunt"] - a["verse"] - a["rembourse"]
            assert min(a.values()) >= 0 and a["verse"] <= a["demande"]
            avant = a["caisse"]


def test_membres_avant_preteurs():
    for graine in range(300):
        for a in simuler(hasard(graine))["annees"]:
            if a["rembourse"] > 60:  # 60 centimes : arrondis possibles, un par membre
                assert a["demande"] == a["verse"]


def test_caisse_insuffisante_partagee_au_prorata():
    # 550 000 en caisse pour 1 100 000 demandés : chacun reçoit 50 %.
    m = [dict(capital=100_000_000, touchees_avant=1, annees_avant=2, touche="1"), dict(capital=10_000_000, touchees_avant=1, annees_avant=2, touche="1")]
    r = simuler(dict(reglages=dict(prudence=0, taux=0, plafond_emprunt=0), annees=[1], membres=m))
    assert r["annees"][0]["verse"] == 55_000_000 and r["annees"][0]["caisse"] == 0


def test_cotisation_a_la_main():
    assert cotisation(dict(capital=1_000_000, touchees_avant=0, annees_avant=23), 300) == 56522  # 10 000 x 1/23 x 1,3 = 565,217...

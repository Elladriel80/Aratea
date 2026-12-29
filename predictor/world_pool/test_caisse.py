"""Compare les deux programmes et vérifie la règle. Usage : python -m pytest test_caisse.py"""
import json
import random
import subprocess
from pathlib import Path

from caisse import cotisation, simuler
from prix import frequence, trou

ICI = Path(__file__).parent


def en_js(entree, tmp_path):
    f = tmp_path / "entree.json"
    f.write_text(json.dumps(entree))
    return json.loads(subprocess.run(["node", ICI / "caisse.mjs", f], capture_output=True, text=True, check=True).stdout)


def hasard(graine):
    r = random.Random(graine)
    n = r.randint(1, 22)
    risque = r.choice([0.05, 0.2, 0.6])
    return dict(reglages=dict(taux=r.choice([0, 50, 73]), plafond_emprunt=r.choice([0, 200, 1000])),
                annees=list(range(2004, 2004 + n)),
                membres=[dict(capital=r.randint(1, 50_000_000), frequence=r.randint(0, 400_000),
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
    m = [dict(capital=100_000_000, frequence=500_000, touche="1"), dict(capital=10_000_000, frequence=500_000, touche="1")]
    r = simuler(dict(reglages=dict(taux=0, plafond_emprunt=0), annees=[1], membres=m))
    assert r["annees"][0]["verse"] == 55_000_000 and r["annees"][0]["caisse"] == 0


def test_cotisation_a_la_main():
    assert cotisation(dict(capital=1_000_000, frequence=195_123)) == 195123
    assert cotisation(dict(capital=1_001, frequence=28_567)) == 29  # 28,595... arrondi au-dessus


def test_prudence_toujours_au_dessus_du_risque_et_baisse_avec_les_annees():
    marges = [frequence(k) / 1e6 - k / 22 for k in range(8)]
    assert all(m > 0 for m in marges)
    assert all(frequence(k) < frequence(k + 1) for k in range(8))
    assert frequence(6, n=44) / 1e6 - 6 / 44 < frequence(3, n=22) / 1e6 - 3 / 22


def test_trou_a_la_main():
    assert trou([5, -8, 2, -4, 20]) == 10  # de 5 à -5
    assert trou([1, 2, 3]) == 0

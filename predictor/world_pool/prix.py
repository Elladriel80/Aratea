"""Prix d'une entreprise, poste par poste. Aucune marge fixe. Règle : REGLE-CAISSE.md."""
import sys
from functools import lru_cache
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1] / "scripts"))
from risk_price import FEES, PRUDENCE_Q, prudent_probability  # noqa: E402

N, TAUX = 22, 0.05  # années observées (1982 à 2003), taux annuel du capital


@lru_cache(None)
def frequence(k, q=PRUDENCE_Q, n=N):
    """Fréquence prudente, en millionièmes, arrondie au-dessus."""
    return int(-(-prudent_probability(k, n, q) * 1_000_000 // 1))


def trou(soldes):
    """Pire trou cumulé, quelle que soit l'année où l'on commence."""
    cumul = haut = pire = 0
    for x in soldes:
        cumul += x
        haut = max(haut, cumul)
        pire = max(pire, haut - cumul)
    return pire


def postes(f):
    """Risque, prudence, frais et réserve de chaque entreprise, et capital nécessaire au groupe. En dollars.

    f : colonnes capital, touchees_avant et touche_avant (22 chiffres, 1982 en premier).
    """
    risque = f.capital * f.touchees_avant / N
    en_caisse = f.capital * f.touchees_avant.map(frequence) / 1_000_000
    demande = [f.capital[f.touche_avant.str[y] == "1"].sum() for y in range(N)]
    capital = trou(en_caisse.sum() - d for d in demande)
    return risque, en_caisse - risque, FEES * risque, TAUX * capital * en_caisse / en_caisse.sum(), capital

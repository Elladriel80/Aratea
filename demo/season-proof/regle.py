"""La règle de calcul, seule dans ce fichier : son empreinte est figée avant la saison.

Aide versée si la pluie de la saison est au plus à « seuil » % de la pluie habituelle.
Pluie habituelle : moyenne de la même saison sur les années de référence.
Calcul en nombres entiers (millionièmes de mm) : même résultat sur toutes les machines.
"""
import csv


def calculer(chemin_pluie, reglages):
    with open(chemin_pluie, encoding="utf-8", newline="") as f:
        lignes = list(csv.DictReader(f))
    mois, (de, a) = reglages["mois"], reglages["reference"]
    resultat = []
    for region in reglages["regions"]:
        pluie = {}
        for x in lignes:
            if x["region"] == region:
                entier, _, reste = x["tp_mean_mm"].partition(".")
                pluie[int(x["year"]), int(x["month"])] = int(entier) * 10**6 + int((reste + "000000")[:6])
        total = lambda an: sum(pluie[an, m] for m in mois)  # un mois absent arrête le calcul
        annees = range(de, a + 1)
        somme, n, saison = sum(total(an) for an in annees), len(annees), total(reglages["annee"])
        resultat.append({
            "region": region,
            "pluie_mm": f"{saison / 1e6:.3f}",
            "habituelle_mm": f"{somme / n / 1e6:.3f}",
            "part_pour_cent": f"{100 * saison * n / somme:.2f}",
            "aide": saison * n * 100 <= somme * reglages["seuil_pour_cent"],
        })
    return resultat

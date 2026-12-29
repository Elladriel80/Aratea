"""Valeur produite par personne et par an dans chaque pays, 2019, en dollars.

Usage : python etape1_valeur_pays.py DOSSIER_BANQUE_MONDIALE PAYS.shp sortie.csv
Source : Banque mondiale, World Development Indicators, licence CC BY 4.0. Fichiers repris de la copie
https://github.com/light-and-salt/World-Bank-Data-by-Indicators (téléchargement direct bloqué ici).
- champ : valeur ajoutée agricole / personnes employées dans l'agriculture ;
- hors_champ : le reste du PIB / le reste des personnes employées. La Banque mondiale ne publie ni la
  construction ni les campings à part.
Argentine : la source ne compte que 0,06 % d'emploi agricole, ce qui donnerait 2,4 millions de dollars par
personne. Sa valeur « champ » est laissée vide.
"""
import sys
from pathlib import Path

import pandas as pd

CLE = ["Country Name", "Country Code", "Year"]
P = "average_value_"
COLONNES = {
    "agriculture-and-rural-development": {
        P + "Agriculture, forestry, and fishing, value added (current US$)": "agri",
        P + "Employment in agriculture (% of total employment) (modeled ILO estimate)": "part_agri",
    },
    "economy-and-growth": {P + "GDP (current US$)": "pib"},
    "social-protection-and-labor": {
        P + "Labor force, total": "actifs",
        P + "Unemployment, total (% of total labor force) (modeled ILO estimate)": "chomage",
    },
}

if __name__ == "__main__":
    t = None
    for nom, cols in COLONNES.items():
        d = pd.read_csv(Path(sys.argv[1]) / f"{nom}.csv", usecols=CLE + list(cols)).rename(columns=cols)
        t = d if t is None else t.merge(d, on=CLE, how="outer")
    # Même année partout ; si 2019 manque, la dernière année connue depuis 2010.
    t = t[t.Year.between(2010, 2019)].sort_values("Year").dropna(subset=["agri", "part_agri", "pib", "actifs", "chomage"])
    t = t.groupby("Country Code").tail(1)
    emploi = t.actifs * (1 - t.chomage / 100)
    t["champ"] = t.agri / (emploi * t.part_agri / 100)
    t["hors_champ"] = (t.pib - t.agri) / (emploi * (1 - t.part_agri / 100))
    t = t.rename(columns={"Country Code": "code", "Country Name": "pays", "Year": "annee"}).sort_values("code")
    t.loc[t.code == "ARG", "champ"] = None
    import shapefile
    lus = {r[c] for r in shapefile.Reader(sys.argv[2], encoding="utf8").iterRecords() for c in ("ISO_A3_EH", "ADM0_A3")}
    t = t[t.code.isin(lus)]  # sans les groupes de pays
    t[["code", "pays", "annee", "champ", "hors_champ"]].round(0).to_csv(sys.argv[3], index=False)
    print(len(t), "pays, dont", int((t.annee < 2019).sum()), "avant 2019")

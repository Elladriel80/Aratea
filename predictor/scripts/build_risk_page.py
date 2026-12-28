"""Construit la page « Prix du manque de pluie » à partir de RISK_PRICE.json.

Tous les prix sont calculés ici, pour 1 € à recevoir ; la page ne fait que
multiplier. Le prix affiché pour l'Aube vient des pluviomètres de Météo-France ;
``--source chirps`` le remplace par CHIRPS.

Depuis ``predictor/`` : ``python scripts/build_risk_page.py ../site/public/secheresse.html``
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import crop_prices  # noqa: E402
from risk_price import (  # noqa: E402
    DROPS, LOCAL_SEASON, LOCAL_ZONE, OTHER_ZONES_FILL, OUT_DIR, SEASONS, ZONES, price)

TEMPLATE = Path(__file__).resolve().parent.parent / "pages" / "prix-manque-de-pluie.html"
MARKER = "/*DATA*/null"


def page_data(result: dict, source: str = "gauges") -> dict:
    chirps = {"cell": result["cells"][f"{LOCAL_ZONE}|{LOCAL_SEASON}"],
              "corr": result["corr"][LOCAL_SEASON], "backtest": result["backtest_local"]}
    shown, other = (result["gauges"], chirps) if source == "gauges" else (chirps, result["gauges"])
    zone = result["zones"].index(LOCAL_ZONE)

    def quote(data: dict, key: str, fill: float = OTHER_ZONES_FILL) -> dict:
        case = data["cell"]["cases"][key]
        return price(case["k"], case["n"], zone, np.array(data["corr"]), fill)

    levels = {}
    for i, drop in enumerate(DROPS):
        pct = int(round(drop * 100))
        test = shown["backtest"][i]
        levels[pct] = {
            "mm": (1.0 - drop) * shown["cell"]["normal"],
            "k": shown["cell"]["cases"][f"none|{pct}"]["k"],
            "parts": quote(shown, f"none|{pct}"),
            "april": {m: quote(shown, f"{m}|{pct}")["total"] for m in ("dry", "normal", "wet")},
            "empty": quote(shown, f"none|{pct}", 0.0)["total"],
            "full": quote(shown, f"none|{pct}", 1.0)["total"],
            "other": {"total": quote(other, f"none|{pct}")["total"],
                      "k": other["cell"]["cases"][f"none|{pct}"]["k"]},
            "test": {"back": test["claims_to_premiums"], "losing": test["losing_years"],
                     "years": test["years"]},
        }
    elsewhere = {}
    for z, name in enumerate(ZONES):
        for season in SEASONS:
            corr = np.array(result["corr"][season])
            cases = result["cells"][f"{name}|{season}"]["cases"]
            elsewhere[f"{name}|{season}"] = {
                int(round(d * 100)): price(cases[f"none|{int(round(d * 100))}"]["k"],
                                           cases[f"none|{int(round(d * 100))}"]["n"],
                                           z, corr, OTHER_ZONES_FILL)["total"] for d in DROPS}
    rain = dict(zip(shown["cell"]["years"], shown["cell"]["mm"]))
    crop = [row for row in crop_prices.read() if row["year"] in rain]
    if [row["year"] for row in crop] != shown["cell"]["years"]:
        raise ValueError("wheat_annual.csv et la pluie ne couvrent pas les mêmes années")
    wheat = {"eur": [row["eur"] for row in crop],
             "link": {pct: crop_prices.link(crop, rain, level["mm"]) for pct, level in levels.items()}}
    return {"source": source, "wheat": wheat, "years": shown["cell"]["years"], "rain": shown["cell"]["mm"],
            "normal": shown["cell"]["normal"], "levels": levels, "elsewhere": elsewhere}


def rounded(value):
    if isinstance(value, dict):
        return {key: rounded(item) for key, item in value.items()}
    return round(value, 5) if isinstance(value, float) else value


def render(source: str = "gauges") -> str:
    result = json.loads((OUT_DIR / "RISK_PRICE.json").read_text(encoding="utf-8"))
    html = TEMPLATE.read_text(encoding="utf-8")
    if html.count(MARKER) != 1:
        raise ValueError(f"{TEMPLATE} : marqueur {MARKER} attendu une fois")
    data = json.dumps(rounded(page_data(result, source)), separators=(",", ":"))
    return html.replace(MARKER, data)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--source", choices=("gauges", "chirps"), default="gauges")
    args = parser.parse_args()
    args.output.write_text(render(args.source), encoding="utf-8")
    print(f"écrit : {args.output}")


if __name__ == "__main__":
    main()

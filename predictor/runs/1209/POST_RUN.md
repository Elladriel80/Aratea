**Run 1209 — résolu YES · Multi-model A/B**

Event : Lowest temperature in Chicago on Nov 29, 2026?
Bin cible : `KXLOWTCHI-26NOV29-B33.5` · Outcome : YES · Low observée (bin gagnant) : 33-34°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.123, Brier=0.7683, P&L réel=$-143.81
- `learned_v2` (challenger) — p_yes=0.102, Brier=0.8066, P&L théorique=$-143.81
- `kalshi_mid_baseline` (baseline) — p_yes=0.270, Brier=0.5329, P&L théorique=$-143.81 ⭐

Verdict run 1209 : Challenger `kalshi_mid_baseline` ahead this run.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1209/report.json

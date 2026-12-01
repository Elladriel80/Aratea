**Run 1207 — résolu YES · Multi-model A/B**

Event : Lowest temperature in Los Angeles on Nov 29, 2026?
Bin cible : `KXLOWTLAX-26NOV29-B52.5` · Outcome : YES · Low observée (bin gagnant) : 52-53°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.148, Brier=0.7266, P&L réel=$+3972.90 ⭐
- `learned_v2` (challenger) — p_yes=0.126, Brier=0.7646, P&L théorique=$+3972.90
- `kalshi_mid_baseline` (baseline) — p_yes=0.035, Brier=0.9312, P&L théorique=$+3972.90

Verdict run 1207 : Champion best ✓.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1207/report.json

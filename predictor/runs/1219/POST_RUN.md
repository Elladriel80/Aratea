**Run 1219 — résolu YES · Multi-model A/B**

Event : Highest temperature in Washington DC on Nov 29, 2026?
Bin cible : `KXHIGHTDC-26NOV29-B63.5` · Outcome : YES · Low observée (bin gagnant) : 63-64°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.039, Brier=0.9232, P&L réel=$-26.50
- `learned_v2` (challenger) — p_yes=0.054, Brier=0.8940, P&L théorique=$-26.50
- `kalshi_mid_baseline` (baseline) — p_yes=0.145, Brier=0.7310, P&L théorique=$-26.50 ⭐

Verdict run 1219 : Challenger `kalshi_mid_baseline` ahead this run.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1219/report.json

**Run 1225 — résolu NO · Multi-model A/B**

Event : Highest temperature in Washington DC on Dec 3, 2026?
Bin cible : `KXHIGHTDC-26DEC03-B57.5` · Outcome : NO · Low observée (bin gagnant) : 61-62°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.340, Brier=0.1156, P&L réel=$-220.85
- `learned_v2` (challenger) — p_yes=0.684, Brier=0.4685, P&L théorique=$-220.85
- `kalshi_mid_baseline` (baseline) — p_yes=0.175, Brier=0.0306, P&L théorique=$-220.85 ⭐

Verdict run 1225 : Challenger `kalshi_mid_baseline` ahead this run.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1225/report.json

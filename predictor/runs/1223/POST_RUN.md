**Run 1223 — résolu YES · Multi-model A/B**

Event : Highest temperature in Washington DC on Dec 3, 2026?
Bin cible : `KXHIGHTDC-26DEC03-B61.5` · Outcome : YES · Low observée (bin gagnant) : 61-62°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.077, Brier=0.8511, P&L réel=$-220.32
- `learned_v2` (challenger) — p_yes=0.180, Brier=0.6716, P&L théorique=$-220.32
- `kalshi_mid_baseline` (baseline) — p_yes=0.320, Brier=0.4624, P&L théorique=$-220.32 ⭐

Verdict run 1223 : Challenger `kalshi_mid_baseline` ahead this run.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1223/report.json

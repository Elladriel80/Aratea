**Run 1226 — résolu YES · Multi-model A/B**

Event : Highest temperature in Boston on Dec 3, 2026?
Bin cible : `KXHIGHTBOS-26DEC03-B56.5` · Outcome : YES · Low observée (bin gagnant) : 56-57°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.193, Brier=0.6506, P&L réel=$-220.55
- `learned_v2` (challenger) — p_yes=0.331, Brier=0.4478, P&L théorique=$-220.55
- `kalshi_mid_baseline` (baseline) — p_yes=0.565, Brier=0.1892, P&L théorique=$-220.55 ⭐

Verdict run 1226 : Challenger `kalshi_mid_baseline` ahead this run.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1226/report.json

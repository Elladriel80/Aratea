**Run 1230 — résolu NO · Multi-model A/B**

Event : Highest temperature in Phoenix on Dec 3, 2026?
Bin cible : `KXHIGHTPHX-26DEC03-B65.5` · Outcome : NO · Low observée (bin gagnant) : 67-68°F

Modèles en course (⭐ = best Brier sur ce run) :
- `vendor_ensemble` (champion) — p_yes=0.270, Brier=0.0731, P&L réel=$+124.20 ⭐
- `learned_v2` (challenger) — p_yes=0.432, Brier=0.1863, P&L théorique=$+124.20
- `kalshi_mid_baseline` (baseline) — p_yes=0.360, Brier=0.1296, P&L théorique=$+124.20

Verdict run 1230 : Champion best ✓.

Champion actuel : `vendor_ensemble` (la ligne réelle du ledger paper_bets.csv = celle de ce modèle).
Challengers et baselines : positions shadow, P&L théorique, pas d'exposition réelle.

Compteur Phase 1 : voir `dashboard/public/predictor_manifest.json` après rebuild.

Règle de promotion : un challenger n'est pas promoté sur un seul win. Il faut N>=10 résolus avec rolling-mean Brier strictement inférieur ET sign test 1-sided p<0.10. Cf. `predictor/runs_learning/CHAMPION.json`.

Log complet : https://github.com/Elladriel80/aratea/blob/main/predictor/runs/1230/report.json

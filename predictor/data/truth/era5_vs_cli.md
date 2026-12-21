# ERA5 vs CLI — audit de la vérité terrain / ground-truth audit

Période / span : 2020-01-01 → 2026-12-20. Généré / generated : 2026-12-21T14:01:01Z.

FR : ERA5 est ce que la climatologie du predictor a utilisé comme « observation ». CLI est ce qui résout les marchés Kalshi. Un biais non nul ou une part de jours à ≥ 2 °F d'écart élevée signifie que le modèle apprend à corriger la mauvaise cible.

EN : ERA5 is what the predictor's climatology has used as 'observation'. CLI is what settles Kalshi markets. A non-zero bias or a high share of days off by ≥ 2 °F means the model has been learning to correct the wrong target.

| Station | Var | n | biais ERA5−CLI (°F) | MAE (°F) | sd (°F) | jours exacts | ≥ 2 °F |
|---|---|---|---|---|---|---|---|
| KATL | high | 2543 | -2.45 | 2.89 | 2.32 | 8% | 68% |
| KATL | low | 2542 | -2.30 | 2.44 | 1.79 | 9% | 57% |
| KAUS | high | 2546 | -1.41 | 2.42 | 2.65 | 11% | 53% |
| KAUS | low | 2546 | +3.83 | 4.27 | 3.85 | 9% | 68% |
| KBOS | high | 2543 | -1.01 | 2.06 | 2.41 | 15% | 44% |
| KBOS | low | 2543 | -1.37 | 2.07 | 2.25 | 15% | 44% |
| KDCA | high | 2538 | -1.44 | 2.28 | 2.43 | 12% | 50% |
| KDCA | low | 2538 | -2.32 | 2.56 | 2.05 | 11% | 59% |
| KDEN | high | 2546 | -1.81 | 2.80 | 3.06 | 10% | 59% |
| KDEN | low | 2546 | +2.17 | 3.27 | 3.66 | 12% | 60% |
| KDFW | high | 2542 | -1.43 | 2.34 | 2.56 | 14% | 51% |
| KDFW | low | 2542 | -0.08 | 1.46 | 1.95 | 25% | 27% |
| KHOU | high | 2542 | -2.87 | 3.19 | 2.42 | 8% | 70% |
| KHOU | low | 2542 | -1.45 | 1.92 | 1.93 | 15% | 42% |
| KLAS | high | 2544 | -0.39 | 1.20 | 1.58 | 30% | 19% |
| KLAS | low | 2543 | -2.28 | 2.72 | 2.34 | 9% | 62% |
| KLAX | high | 2544 | -1.21 | 2.23 | 2.56 | 14% | 48% |
| KLAX | low | 2544 | -1.35 | 1.85 | 1.97 | 18% | 38% |
| KMDW | high | 2545 | -1.67 | 2.23 | 2.16 | 12% | 50% |
| KMDW | low | 2545 | -2.92 | 3.07 | 2.34 | 8% | 65% |
| KMIA | high | 2536 | -2.10 | 2.34 | 1.82 | 10% | 56% |
| KMIA | low | 2536 | -2.33 | 2.66 | 2.16 | 9% | 60% |
| KMSP | high | 2546 | -1.21 | 2.10 | 2.37 | 16% | 46% |
| KMSP | low | 2546 | -2.04 | 2.44 | 2.47 | 15% | 50% |
| KNYC | high | 2544 | -0.99 | 1.98 | 2.34 | 17% | 42% |
| KNYC | low | 2544 | -3.13 | 3.40 | 2.95 | 9% | 65% |
| KPHL | high | 2546 | -1.00 | 1.86 | 2.13 | 17% | 40% |
| KPHL | low | 2546 | -1.87 | 2.27 | 2.14 | 13% | 50% |
| KPHX | high | 2542 | -2.04 | 2.22 | 1.8 | 11% | 50% |
| KPHX | low | 2542 | -2.85 | 3.18 | 2.44 | 7% | 69% |
| KSAT | high | 2544 | -1.72 | 2.47 | 2.51 | 11% | 55% |
| KSAT | low | 2546 | +0.07 | 1.89 | 2.44 | 16% | 39% |
| KSEA | high | 2542 | -1.82 | 2.60 | 2.66 | 10% | 56% |
| KSEA | low | 2541 | -1.66 | 2.03 | 1.91 | 14% | 45% |
| KSFO | high | 2532 | -1.10 | 2.50 | 2.91 | 12% | 56% |
| KSFO | low | 2539 | -1.40 | 1.92 | 1.89 | 15% | 44% |

Détail mensuel dans `era5_vs_cli.json` / monthly detail in `era5_vs_cli.json`.

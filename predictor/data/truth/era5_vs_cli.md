# ERA5 vs CLI — audit de la vérité terrain / ground-truth audit

Période / span : 2020-01-01 → 2026-12-27. Généré / generated : 2026-12-28T15:22:39Z.

FR : ERA5 est ce que la climatologie du predictor a utilisé comme « observation ». CLI est ce qui résout les marchés Kalshi. Un biais non nul ou une part de jours à ≥ 2 °F d'écart élevée signifie que le modèle apprend à corriger la mauvaise cible.

EN : ERA5 is what the predictor's climatology has used as 'observation'. CLI is what settles Kalshi markets. A non-zero bias or a high share of days off by ≥ 2 °F means the model has been learning to correct the wrong target.

| Station | Var | n | biais ERA5−CLI (°F) | MAE (°F) | sd (°F) | jours exacts | ≥ 2 °F |
|---|---|---|---|---|---|---|---|
| KATL | high | 2550 | -2.44 | 2.89 | 2.32 | 8% | 68% |
| KATL | low | 2549 | -2.29 | 2.43 | 1.79 | 9% | 57% |
| KAUS | high | 2553 | -1.41 | 2.42 | 2.65 | 11% | 53% |
| KAUS | low | 2553 | +3.84 | 4.27 | 3.85 | 9% | 68% |
| KBOS | high | 2550 | -1.01 | 2.06 | 2.41 | 15% | 44% |
| KBOS | low | 2550 | -1.37 | 2.07 | 2.25 | 15% | 44% |
| KDCA | high | 2545 | -1.44 | 2.28 | 2.42 | 12% | 50% |
| KDCA | low | 2545 | -2.31 | 2.56 | 2.05 | 11% | 58% |
| KDEN | high | 2553 | -1.81 | 2.80 | 3.06 | 10% | 59% |
| KDEN | low | 2553 | +2.18 | 3.28 | 3.67 | 12% | 60% |
| KDFW | high | 2549 | -1.42 | 2.34 | 2.56 | 14% | 51% |
| KDFW | low | 2549 | -0.07 | 1.46 | 1.95 | 25% | 27% |
| KHOU | high | 2549 | -2.87 | 3.19 | 2.42 | 8% | 70% |
| KHOU | low | 2549 | -1.44 | 1.92 | 1.91 | 15% | 42% |
| KLAS | high | 2551 | -0.39 | 1.20 | 1.58 | 30% | 19% |
| KLAS | low | 2550 | -2.28 | 2.71 | 2.34 | 9% | 62% |
| KLAX | high | 2551 | -1.21 | 2.23 | 2.56 | 14% | 48% |
| KLAX | low | 2551 | -1.35 | 1.85 | 1.97 | 18% | 38% |
| KMDW | high | 2552 | -1.67 | 2.22 | 2.15 | 12% | 50% |
| KMDW | low | 2552 | -2.91 | 3.07 | 2.34 | 9% | 65% |
| KMIA | high | 2543 | -2.09 | 2.34 | 1.82 | 10% | 56% |
| KMIA | low | 2543 | -2.32 | 2.66 | 2.16 | 9% | 60% |
| KMSP | high | 2553 | -1.21 | 2.10 | 2.37 | 16% | 46% |
| KMSP | low | 2553 | -2.04 | 2.44 | 2.47 | 15% | 50% |
| KNYC | high | 2551 | -0.99 | 1.98 | 2.34 | 17% | 42% |
| KNYC | low | 2551 | -3.13 | 3.40 | 2.95 | 9% | 65% |
| KPHL | high | 2553 | -1.00 | 1.86 | 2.13 | 17% | 40% |
| KPHL | low | 2553 | -1.87 | 2.27 | 2.14 | 13% | 50% |
| KPHX | high | 2549 | -2.04 | 2.22 | 1.8 | 11% | 50% |
| KPHX | low | 2549 | -2.85 | 3.17 | 2.44 | 7% | 69% |
| KSAT | high | 2551 | -1.72 | 2.47 | 2.51 | 11% | 56% |
| KSAT | low | 2553 | +0.08 | 1.89 | 2.44 | 16% | 39% |
| KSEA | high | 2549 | -1.82 | 2.60 | 2.66 | 10% | 56% |
| KSEA | low | 2548 | -1.66 | 2.03 | 1.91 | 14% | 45% |
| KSFO | high | 2539 | -1.09 | 2.50 | 2.91 | 12% | 56% |
| KSFO | low | 2546 | -1.40 | 1.92 | 1.88 | 15% | 44% |

Détail mensuel dans `era5_vs_cli.json` / monthly detail in `era5_vs_cli.json`.

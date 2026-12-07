# ERA5 vs CLI — audit de la vérité terrain / ground-truth audit

Période / span : 2020-01-01 → 2026-12-06. Généré / generated : 2026-12-07T18:10:08Z.

FR : ERA5 est ce que la climatologie du predictor a utilisé comme « observation ». CLI est ce qui résout les marchés Kalshi. Un biais non nul ou une part de jours à ≥ 2 °F d'écart élevée signifie que le modèle apprend à corriger la mauvaise cible.

EN : ERA5 is what the predictor's climatology has used as 'observation'. CLI is what settles Kalshi markets. A non-zero bias or a high share of days off by ≥ 2 °F means the model has been learning to correct the wrong target.

| Station | Var | n | biais ERA5−CLI (°F) | MAE (°F) | sd (°F) | jours exacts | ≥ 2 °F |
|---|---|---|---|---|---|---|---|
| KATL | high | 2529 | -2.28 | 2.77 | 2.33 | 9% | 66% |
| KATL | low | 2528 | -2.13 | 2.29 | 1.78 | 10% | 53% |
| KAUS | high | 2532 | -1.57 | 2.51 | 2.65 | 10% | 56% |
| KAUS | low | 2532 | +3.66 | 4.15 | 3.85 | 10% | 67% |
| KBOS | high | 2529 | -1.01 | 2.06 | 2.42 | 15% | 44% |
| KBOS | low | 2529 | -1.37 | 2.07 | 2.25 | 15% | 44% |
| KDCA | high | 2524 | -1.96 | 2.59 | 2.43 | 10% | 59% |
| KDCA | low | 2524 | -2.85 | 3.00 | 2.06 | 7% | 68% |
| KDEN | high | 2532 | -1.72 | 2.75 | 3.06 | 11% | 58% |
| KDEN | low | 2532 | +2.24 | 3.30 | 3.66 | 11% | 60% |
| KDFW | high | 2528 | -1.16 | 2.23 | 2.56 | 15% | 49% |
| KDFW | low | 2528 | +0.18 | 1.47 | 1.95 | 24% | 27% |
| KHOU | high | 2528 | -2.94 | 3.25 | 2.42 | 7% | 71% |
| KHOU | low | 2528 | -1.50 | 1.96 | 1.93 | 15% | 43% |
| KLAS | high | 2530 | -0.44 | 1.21 | 1.58 | 29% | 19% |
| KLAS | low | 2529 | -2.33 | 2.75 | 2.33 | 9% | 63% |
| KLAX | high | 2530 | -1.23 | 2.23 | 2.56 | 14% | 48% |
| KLAX | low | 2530 | -1.38 | 1.86 | 1.97 | 18% | 38% |
| KMDW | high | 2531 | -1.74 | 2.27 | 2.16 | 11% | 51% |
| KMDW | low | 2531 | -2.99 | 3.14 | 2.35 | 8% | 66% |
| KMIA | high | 2522 | -2.19 | 2.40 | 1.82 | 9% | 57% |
| KMIA | low | 2522 | -2.41 | 2.73 | 2.16 | 9% | 62% |
| KMSP | high | 2532 | -1.24 | 2.11 | 2.37 | 15% | 46% |
| KMSP | low | 2532 | -2.08 | 2.46 | 2.48 | 15% | 50% |
| KNYC | high | 2530 | -0.82 | 1.93 | 2.35 | 17% | 41% |
| KNYC | low | 2530 | -2.96 | 3.28 | 2.96 | 9% | 63% |
| KPHL | high | 2532 | -1.08 | 1.90 | 2.14 | 16% | 42% |
| KPHL | low | 2532 | -1.94 | 2.32 | 2.14 | 12% | 52% |
| KPHX | high | 2528 | -2.18 | 2.33 | 1.81 | 10% | 54% |
| KPHX | low | 2528 | -2.99 | 3.29 | 2.45 | 6% | 71% |
| KSAT | high | 2530 | -1.96 | 2.62 | 2.51 | 10% | 59% |
| KSAT | low | 2532 | -0.19 | 1.91 | 2.43 | 15% | 40% |
| KSEA | high | 2528 | -1.56 | 2.46 | 2.67 | 12% | 53% |
| KSEA | low | 2527 | -1.41 | 1.88 | 1.91 | 16% | 40% |
| KSFO | high | 2518 | -1.10 | 2.50 | 2.92 | 12% | 56% |
| KSFO | low | 2525 | -1.42 | 1.92 | 1.88 | 15% | 44% |

Détail mensuel dans `era5_vs_cli.json` / monthly detail in `era5_vs_cli.json`.

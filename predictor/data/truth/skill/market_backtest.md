# Correction station vs marché Kalshi / Station bias vs Kalshi market

Généré / generated : 2026-12-07T18:14:05Z. Captures live `forward_*.json`, bins centraux cotés deux côtés, première capture par (ticker, lead). Issue des bins : vérité CLI. Biais station appris point-in-time (cibles < date de capture, ≥ 20 paires). Skips : {'no_bias_yet': 152, 'no_cli_truth': 20}.

FR : `raw` = politique de production recalculée à l'identique sur toutes les captures. `station` = raw + biais station, sigma résiduel. `kalshi_mid` = prix marché à la capture. Négatif dans la dernière colonne = on bat le marché.
EN : raw = production policy recomputed uniformly; station = raw + point-in-time station bias and residual sigma; kalshi_mid = market mid at capture. Negative last column = beats the market.

### Global / overall

| groupe | n bins | n dates | base rate | Brier raw | Brier station | Brier kalshi_mid | station − marché |
|---|---|---|---|---|---|---|---|
| all | 19462 | 145 | 0.198 | 0.1543 | 0.1387 | 0.0853 | +0.0534 |

### Par lead / by lead (jours entre capture et cible)

| lead | n bins | n dates | base rate | Brier raw | Brier station | Brier kalshi_mid | station − marché |
|---|---|---|---|---|---|---|---|
| 0 | 9933 | 127 | 0.199 | 0.1535 | 0.1369 | 0.0475 | +0.0894 |
| 1 | 9529 | 126 | 0.198 | 0.1552 | 0.1406 | 0.1248 | +0.0159 |

### Par mois de cible / by target month

| mois | n bins | n dates | base rate | Brier raw | Brier station | Brier kalshi_mid | station − marché |
|---|---|---|---|---|---|---|---|
| 2026-06 | 3132 | 20 | 0.179 | 0.1313 | 0.1250 | 0.0839 | +0.0411 |
| 2026-07 | 4524 | 31 | 0.196 | 0.1490 | 0.1380 | 0.0964 | +0.0416 |
| 2026-08 | 1757 | 11 | 0.191 | 0.1404 | 0.1320 | 0.0881 | +0.0440 |
| 2026-09 | 3808 | 23 | 0.208 | 0.1595 | 0.1444 | 0.0848 | +0.0596 |
| 2026-10 | 4256 | 31 | 0.202 | 0.1643 | 0.1411 | 0.0769 | +0.0642 |
| 2026-11 | 1725 | 23 | 0.213 | 0.1804 | 0.1524 | 0.0782 | +0.0743 |
| 2026-12 | 260 | 6 | 0.215 | 0.2030 | 0.1488 | 0.0844 | +0.0643 |

### Par station / by station

| station/variable | n bins | n dates | base rate | Brier raw | Brier station | Brier kalshi_mid | station − marché |
|---|---|---|---|---|---|---|---|
| KATL/temp_max | 1009 | 145 | 0.219 | 0.1666 | 0.1593 | 0.0993 | +0.0600 |
| KATL/temp_min | 900 | 127 | 0.208 | 0.1482 | 0.1350 | 0.0809 | +0.0541 |
| KAUS/temp_min | 892 | 127 | 0.216 | 0.1853 | 0.1646 | 0.0805 | +0.0841 |
| KBOS/temp_max | 1008 | 145 | 0.194 | 0.1743 | 0.1437 | 0.0731 | +0.0706 |
| KBOS/temp_min | 892 | 127 | 0.123 | 0.0890 | 0.0888 | 0.0565 | +0.0323 |
| KDCA/temp_min | 892 | 127 | 0.165 | 0.1025 | 0.1036 | 0.0662 | +0.0375 |
| KDEN/temp_min | 604 | 115 | 0.199 | 0.1877 | 0.1481 | 0.0726 | +0.0756 |
| KDFW/temp_max | 1008 | 145 | 0.215 | 0.1793 | 0.1645 | 0.0900 | +0.0745 |
| KDFW/temp_min | 892 | 127 | 0.196 | 0.1298 | 0.1311 | 0.0709 | +0.0603 |
| KHOU/temp_max | 1001 | 145 | 0.216 | 0.1659 | 0.1575 | 0.0847 | +0.0729 |
| KHOU/temp_min | 400 | 79 | 0.237 | 0.1524 | 0.1528 | 0.0916 | +0.0612 |
| KLAS/temp_max | 1000 | 145 | 0.227 | 0.2050 | 0.1247 | 0.0946 | +0.0301 |
| KLAS/temp_min | 392 | 78 | 0.102 | 0.0900 | 0.0862 | 0.0361 | +0.0501 |
| KLAX/temp_min | 396 | 78 | 0.169 | 0.1053 | 0.1063 | 0.0516 | +0.0547 |
| KMDW/temp_min | 892 | 127 | 0.186 | 0.1285 | 0.1280 | 0.0769 | +0.0510 |
| KMIA/temp_min | 384 | 77 | 0.195 | 0.1406 | 0.1354 | 0.0838 | +0.0516 |
| KMSP/temp_max | 1000 | 145 | 0.209 | 0.1663 | 0.1555 | 0.0978 | +0.0577 |
| KMSP/temp_min | 352 | 72 | 0.159 | 0.1104 | 0.1117 | 0.0572 | +0.0545 |
| KNYC/temp_min | 340 | 71 | 0.226 | 0.1675 | 0.1589 | 0.1127 | +0.0462 |
| KPHL/temp_min | 292 | 61 | 0.110 | 0.0745 | 0.0673 | 0.0567 | +0.0106 |
| KPHX/temp_max | 984 | 142 | 0.228 | 0.2082 | 0.1509 | 0.1081 | +0.0428 |
| KPHX/temp_min | 264 | 56 | 0.110 | 0.0829 | 0.0809 | 0.0632 | +0.0177 |
| KSAT/temp_max | 992 | 143 | 0.220 | 0.1765 | 0.1636 | 0.0960 | +0.0675 |
| KSAT/temp_min | 268 | 57 | 0.194 | 0.1134 | 0.1337 | 0.0528 | +0.0809 |
| KSEA/temp_max | 980 | 140 | 0.217 | 0.1773 | 0.1550 | 0.1272 | +0.0277 |
| KSEA/temp_min | 268 | 57 | 0.220 | 0.1250 | 0.1233 | 0.0892 | +0.0341 |
| KSFO/temp_max | 900 | 127 | 0.200 | 0.1606 | 0.1557 | 0.1229 | +0.0327 |
| KSFO/temp_min | 260 | 57 | 0.231 | 0.1314 | 0.1333 | 0.0717 | +0.0616 |

### Challenger ensemble_members (lignes où il est capturé)

| lead | n bins | n dates | Brier raw | Brier station | Brier members | Brier kalshi_mid |
|---|---|---|---|---|---|---|
| 0 | 5036 | 69 | 0.1659 | 0.1434 | 0.1580 | 0.0381 |
| 1 | 4789 | 68 | 0.1671 | 0.1461 | 0.1549 | 0.1247 |

### Sign tests par date

| comparaison | dates | victoires a | p unilatéral |
|---|---|---|---|
| station_vs_raw (p_station < p_raw) | 145 | 123 | 0.0000 |
| raw_vs_market (p_raw < p_mkt) | 145 | 1 | 1.0000 |
| station_vs_market (p_station < p_mkt) | 145 | 1 | 1.0000 |
| members_vs_station (p_members < p_station) | 82 | 24 | 1.0000 |
| members_vs_market (p_members < p_mkt) | 82 | 0 | 1.0000 |

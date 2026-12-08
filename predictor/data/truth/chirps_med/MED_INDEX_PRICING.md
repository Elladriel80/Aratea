Légende : série tarifée CHIRPS v3.0 final mensuel ; moyenne non pondérée des cellules terre (trou = mer) ; centres de cellule dans la boîte fermée [N45, W-10, S30, E40].

| version | premier_mois | dernier_mois | n_mois | trous | n_lat_boite | n_lon_boite | lat_centre | lon_centre | n_land_MED |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CHIRPS v3.0 final | 1981-01 | 2026-10 | 550 | aucun | 300 | 1000 | 30.025–44.975 | -9.975–39.975 | 183792 |

Légende : saisons complètes seulement ; DJF = décembre N−1 + janvier–février N, étiqueté par N ; total = somme des trois moyennes mensuelles.

| saison | N | première | dernière |
| --- | --- | --- | --- |
| DJF | 45 | 1982 | 2026 |
| MAM | 46 | 1981 | 2026 |
| JJA | 46 | 1981 | 2026 |
| SON | 45 | 1981 | 2025 |

Légende : centile linéaire sur toute la période ; déclencheur si le total est strictement sous le seuil ; écart LOO = fréquence leave-one-out moins fréquence in-sample ; bascules = années dont le déclencheur change.

| saison | contrat | N | seuil_mm | freq | freq_loo | écart_freq | écart_seuil_moyen_mm | écart_seuil_max_mm | bascules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | 45 | 154.17 | 0.2000 | 0.2000 | +0.0000 | 0.937 | 1.101 | 0 |
| DJF | P33 | 45 | 164.80 | 0.3333 | 0.3556 | +0.0222 | 0.358 | 0.864 | 1 |
| MAM | P20 | 46 | 126.86 | 0.1957 | 0.2174 | +0.0217 | 0.228 | 0.331 | 1 |
| MAM | P33 | 46 | 132.01 | 0.3261 | 0.3478 | +0.0217 | 0.276 | 0.732 | 1 |
| JJA | P20 | 46 | 51.23 | 0.1957 | 0.1957 | +0.0000 | 0.323 | 0.395 | 0 |
| JJA | P33 | 46 | 56.81 | 0.3261 | 0.3478 | +0.0217 | 0.402 | 1.050 | 1 |
| SON | P20 | 45 | 135.06 | 0.2000 | 0.2222 | +0.0222 | 0.444 | 1.066 | 1 |
| SON | P33 | 45 | 139.61 | 0.3333 | 0.3333 | +0.0000 | 0.346 | 0.566 | 0 |

Légende : freq = k/N sur la boîte MED ; 20 ans = les 20 dernières saisons complètes ; p_binom = test binomial exact bilatéral de k20 contre le taux des saisons antérieures, non chevauchantes.

| saison | contrat | N | k | freq | N20 | k20 | freq20 | N_avant | k_avant | freq_avant | p_binom |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | 45 | 9 | 0.2000 | 20 | 3 | 0.1500 | 25 | 6 | 0.2400 | 0.4408 |
| DJF | P33 | 45 | 15 | 0.3333 | 20 | 7 | 0.3500 | 25 | 8 | 0.3200 | 0.8119 |
| MAM | P20 | 46 | 9 | 0.1957 | 20 | 3 | 0.1500 | 26 | 6 | 0.2308 | 0.5953 |
| MAM | P33 | 46 | 15 | 0.3261 | 20 | 5 | 0.2500 | 26 | 10 | 0.3846 | 0.2565 |
| JJA | P20 | 46 | 9 | 0.1957 | 20 | 3 | 0.1500 | 26 | 6 | 0.2308 | 0.5953 |
| JJA | P33 | 46 | 15 | 0.3261 | 20 | 5 | 0.2500 | 26 | 10 | 0.3846 | 0.2565 |
| SON | P20 | 45 | 9 | 0.2000 | 20 | 5 | 0.2500 | 25 | 4 | 0.1600 | 0.3530 |
| SON | P33 | 45 | 15 | 0.3333 | 20 | 6 | 0.3000 | 25 | 9 | 0.3600 | 0.6486 |

Légende : Mann-Kendall sur le total de saison MED (pas sur le déclencheur) ; tau-b ; p bilatéral avec correction d'ex-aequo ; pente de Sen en mm/an.

| saison | N | tau_b | p_mk | pente_mm_an |
| --- | --- | --- | --- | --- |
| DJF | 45 | -0.010 | 0.9298 | -0.040 |
| MAM | 46 | 0.016 | 0.8796 | 0.036 |
| JJA | 46 | -0.042 | 0.6909 | -0.070 |
| SON | 45 | -0.024 | 0.8220 | -0.067 |

Légende : indemnité = 1 ; prime pure = fréquence ; prime 30 % = pure × 1,30 ; prime 50 % = pure × 1,50 ; base historique ou 20 dernières saisons.

| saison | contrat | base | N | prime_pure | prime_30 | prime_50 |
| --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | historique | 45 | 0.2000 | 0.2600 | 0.3000 |
| DJF | P20 | 20ans | 20 | 0.1500 | 0.1950 | 0.2250 |
| DJF | P33 | historique | 45 | 0.3333 | 0.4333 | 0.5000 |
| DJF | P33 | 20ans | 20 | 0.3500 | 0.4550 | 0.5250 |
| MAM | P20 | historique | 46 | 0.1957 | 0.2543 | 0.2935 |
| MAM | P20 | 20ans | 20 | 0.1500 | 0.1950 | 0.2250 |
| MAM | P33 | historique | 46 | 0.3261 | 0.4239 | 0.4891 |
| MAM | P33 | 20ans | 20 | 0.2500 | 0.3250 | 0.3750 |
| JJA | P20 | historique | 46 | 0.1957 | 0.2543 | 0.2935 |
| JJA | P20 | 20ans | 20 | 0.1500 | 0.1950 | 0.2250 |
| JJA | P33 | historique | 46 | 0.3261 | 0.4239 | 0.4891 |
| JJA | P33 | 20ans | 20 | 0.2500 | 0.3250 | 0.3750 |
| SON | P20 | historique | 45 | 0.2000 | 0.2600 | 0.3000 |
| SON | P20 | 20ans | 20 | 0.2500 | 0.3250 | 0.3750 |
| SON | P33 | historique | 45 | 0.3333 | 0.4333 | 0.5000 |
| SON | P33 | 20ans | 20 | 0.3000 | 0.3900 | 0.4500 |

Légende : 5 années consécutives au nombre maximal de déclenchements sur tout l'historique ; déficit = sinistres − 5 × prime chargée ; réserve = max(0, déficit) ; le tarif 20 ans est appliqué comme prix constant sur tout l'historique.

| saison | contrat | base | charge | k_max | fenêtres | sinistres | primes | déficit | réserve |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | historique | 30% | 3 | 1989–1993 | 3 | 1.3000 | 1.7000 | 1.7000 |
| DJF | P20 | historique | 50% | 3 | 1989–1993 | 3 | 1.5000 | 1.5000 | 1.5000 |
| DJF | P20 | 20ans | 30% | 3 | 1989–1993 | 3 | 0.9750 | 2.0250 | 2.0250 |
| DJF | P20 | 20ans | 50% | 3 | 1989–1993 | 3 | 1.1250 | 1.8750 | 1.8750 |
| DJF | P33 | historique | 30% | 4 | 1989–1993 | 4 | 2.1667 | 1.8333 | 1.8333 |
| DJF | P33 | historique | 50% | 4 | 1989–1993 | 4 | 2.5000 | 1.5000 | 1.5000 |
| DJF | P33 | 20ans | 30% | 4 | 1989–1993 | 4 | 2.2750 | 1.7250 | 1.7250 |
| DJF | P33 | 20ans | 50% | 4 | 1989–1993 | 4 | 2.6250 | 1.3750 | 1.3750 |
| MAM | P20 | historique | 30% | 2 | 1983–1987; 1984–1988; 1985–1989; 1986–1990; 1993–1997; 1994–1998; 2001–2005; 2002–2006; 2003–2007; 2013–2017; 2014–2018; 2015–2019; 2017–2021 | 2 | 1.2717 | 0.7283 | 0.7283 |
| MAM | P20 | historique | 50% | 2 | 1983–1987; 1984–1988; 1985–1989; 1986–1990; 1993–1997; 1994–1998; 2001–2005; 2002–2006; 2003–2007; 2013–2017; 2014–2018; 2015–2019; 2017–2021 | 2 | 1.4674 | 0.5326 | 0.5326 |
| MAM | P20 | 20ans | 30% | 2 | 1983–1987; 1984–1988; 1985–1989; 1986–1990; 1993–1997; 1994–1998; 2001–2005; 2002–2006; 2003–2007; 2013–2017; 2014–2018; 2015–2019; 2017–2021 | 2 | 0.9750 | 1.0250 | 1.0250 |
| MAM | P20 | 20ans | 50% | 2 | 1983–1987; 1984–1988; 1985–1989; 1986–1990; 1993–1997; 1994–1998; 2001–2005; 2002–2006; 2003–2007; 2013–2017; 2014–2018; 2015–2019; 2017–2021 | 2 | 1.1250 | 0.8750 | 0.8750 |
| MAM | P33 | historique | 30% | 4 | 1986–1990 | 4 | 2.1196 | 1.8804 | 1.8804 |
| MAM | P33 | historique | 50% | 4 | 1986–1990 | 4 | 2.4457 | 1.5543 | 1.5543 |
| MAM | P33 | 20ans | 30% | 4 | 1986–1990 | 4 | 1.6250 | 2.3750 | 2.3750 |
| MAM | P33 | 20ans | 50% | 4 | 1986–1990 | 4 | 1.8750 | 2.1250 | 2.1250 |
| JJA | P20 | historique | 30% | 3 | 1997–2001; 1998–2002; 1999–2003; 2000–2004 | 3 | 1.2717 | 1.7283 | 1.7283 |
| JJA | P20 | historique | 50% | 3 | 1997–2001; 1998–2002; 1999–2003; 2000–2004 | 3 | 1.4674 | 1.5326 | 1.5326 |
| JJA | P20 | 20ans | 30% | 3 | 1997–2001; 1998–2002; 1999–2003; 2000–2004 | 3 | 0.9750 | 2.0250 | 2.0250 |
| JJA | P20 | 20ans | 50% | 3 | 1997–2001; 1998–2002; 1999–2003; 2000–2004 | 3 | 1.1250 | 1.8750 | 1.8750 |
| JJA | P33 | historique | 30% | 4 | 1990–1994 | 4 | 2.1196 | 1.8804 | 1.8804 |
| JJA | P33 | historique | 50% | 4 | 1990–1994 | 4 | 2.4457 | 1.5543 | 1.5543 |
| JJA | P33 | 20ans | 30% | 4 | 1990–1994 | 4 | 1.6250 | 2.3750 | 2.3750 |
| JJA | P33 | 20ans | 50% | 4 | 1990–1994 | 4 | 1.8750 | 2.1250 | 2.1250 |
| SON | P20 | historique | 30% | 3 | 2017–2021; 2018–2022; 2019–2023; 2020–2024 | 3 | 1.3000 | 1.7000 | 1.7000 |
| SON | P20 | historique | 50% | 3 | 2017–2021; 2018–2022; 2019–2023; 2020–2024 | 3 | 1.5000 | 1.5000 | 1.5000 |
| SON | P20 | 20ans | 30% | 3 | 2017–2021; 2018–2022; 2019–2023; 2020–2024 | 3 | 1.6250 | 1.3750 | 1.3750 |
| SON | P20 | 20ans | 50% | 3 | 2017–2021; 2018–2022; 2019–2023; 2020–2024 | 3 | 1.8750 | 1.1250 | 1.1250 |
| SON | P33 | historique | 30% | 4 | 2020–2024 | 4 | 2.1667 | 1.8333 | 1.8333 |
| SON | P33 | historique | 50% | 4 | 2020–2024 | 4 | 2.5000 | 1.5000 | 1.5000 |
| SON | P33 | 20ans | 30% | 4 | 2020–2024 | 4 | 1.9500 | 2.0500 | 2.0500 |
| SON | P33 | 20ans | 50% | 4 | 2020–2024 | 4 | 2.2500 | 1.7500 | 1.7500 |

Légende : trois sous-boîtes de même latitude ; longitude du centre de cellule ; bornes internes semi-ouvertes, est inclus jusqu'à 40 ; n_land = cellules terre.

| boîte | nom | lat | lon | n_land |
| --- | --- | --- | --- | --- |
| W | ouest | [30, 45] | [-10, 3) | 57292 |
| C | centre | [30, 45] | [3, 20) | 51395 |
| E | est | [30, 45] | [20, 40] | 75105 |

Légende : seuils et fréquences propres à chaque sous-boîte (même règle que MED).

| boîte | saison | contrat | N | seuil_mm | freq | freq20 |
| --- | --- | --- | --- | --- | --- | --- |
| W | DJF | P20 | 45 | 128.90 | 0.2000 | 0.1500 |
| W | DJF | P33 | 45 | 154.88 | 0.3333 | 0.3000 |
| W | MAM | P20 | 46 | 129.11 | 0.1957 | 0.2500 |
| W | MAM | P33 | 46 | 140.51 | 0.3261 | 0.3000 |
| W | JJA | P20 | 46 | 46.51 | 0.1957 | 0.1500 |
| W | JJA | P33 | 46 | 53.52 | 0.3261 | 0.3000 |
| W | SON | P20 | 45 | 136.17 | 0.2000 | 0.1000 |
| W | SON | P33 | 45 | 141.94 | 0.3333 | 0.3000 |
| C | DJF | P20 | 45 | 128.95 | 0.2000 | 0.2500 |
| C | DJF | P33 | 45 | 140.48 | 0.3333 | 0.3500 |
| C | MAM | P20 | 46 | 112.55 | 0.1957 | 0.1000 |
| C | MAM | P33 | 46 | 120.03 | 0.3261 | 0.3000 |
| C | JJA | P20 | 46 | 52.02 | 0.1957 | 0.2000 |
| C | JJA | P33 | 46 | 60.10 | 0.3261 | 0.3000 |
| C | SON | P20 | 45 | 143.36 | 0.2000 | 0.2000 |
| C | SON | P33 | 45 | 155.93 | 0.3333 | 0.4000 |
| E | DJF | P20 | 45 | 157.10 | 0.2000 | 0.2500 |
| E | DJF | P33 | 45 | 177.24 | 0.3333 | 0.4000 |
| E | MAM | P20 | 46 | 121.04 | 0.1957 | 0.2000 |
| E | MAM | P33 | 46 | 125.76 | 0.3261 | 0.3500 |
| E | JJA | P20 | 46 | 47.75 | 0.1957 | 0.1500 |
| E | JJA | P33 | 46 | 58.50 | 0.3261 | 0.2500 |
| E | SON | P20 | 45 | 102.49 | 0.2000 | 0.2500 |
| E | SON | P33 | 45 | 119.23 | 0.3333 | 0.4500 |

Légende : Pearson sur les années communes de la boîte MED ; r_P20 et r_P33 portent sur les déclencheurs 0/1.

| saison_a | saison_b | N | r_total | r_P20 | r_P33 |
| --- | --- | --- | --- | --- | --- |
| DJF | MAM | 45 | 0.053 | -0.250 | -0.100 |
| DJF | JJA | 45 | -0.008 | 0.167 | 0.100 |
| DJF | SON | 44 | 0.165 | 0.053 | 0.229 |
| MAM | JJA | 46 | -0.045 | -0.105 | -0.187 |
| MAM | SON | 45 | -0.020 | 0.028 | 0.100 |
| JJA | SON | 45 | 0.119 | -0.111 | -0.170 |

Légende : Pearson entre sous-boîtes, par saison, années communes.

| saison | boîte_a | boîte_b | N | r_total | r_P20 | r_P33 |
| --- | --- | --- | --- | --- | --- | --- |
| DJF | W | C | 45 | 0.684 | 0.444 | 0.600 |
| DJF | W | E | 45 | 0.276 | 0.028 | 0.200 |
| DJF | C | E | 45 | 0.578 | 0.167 | 0.600 |
| MAM | W | C | 46 | 0.455 | 0.171 | 0.110 |
| MAM | W | E | 46 | -0.058 | -0.105 | -0.088 |
| MAM | C | E | 46 | 0.170 | 0.171 | 0.011 |
| JJA | W | C | 46 | 0.521 | 0.171 | 0.406 |
| JJA | W | E | 46 | 0.449 | 0.309 | 0.308 |
| JJA | C | E | 46 | 0.686 | 0.586 | 0.505 |
| SON | W | C | 45 | 0.372 | 0.028 | 0.300 |
| SON | W | E | 45 | 0.025 | -0.250 | -0.300 |
| SON | C | E | 45 | -0.007 | 0.028 | -0.000 |

Légende : écart-type échantillon (ddof=1) du sinistre annuel, exposition ramenée à 1 par moyenne équipondérée ; gain = 1 − σ_portefeuille / σ_1boîte ; N4 = années où les quatre saisons sont complètes ; σ_1 de la colonne N4 est calculé sur ces mêmes années.

| saison | contrat | N | std_1 | std_3 | gain_3 | N4 | std_1_N4 | std_4 | gain_4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | 45 | 0.4045 | 0.2789 | 0.311 | 44 | 0.4080 | 0.1912 | 0.531 |
| DJF | P33 | 45 | 0.4767 | 0.3827 | 0.197 | 44 | 0.4795 | 0.2397 | 0.500 |
| MAM | P20 | 46 | 0.4011 | 0.2492 | 0.379 | 44 | 0.4080 | 0.1912 | 0.531 |
| MAM | P33 | 46 | 0.4740 | 0.2766 | 0.416 | 44 | 0.4795 | 0.2397 | 0.500 |
| JJA | P20 | 46 | 0.4011 | 0.3029 | 0.245 | 44 | 0.4080 | 0.1912 | 0.531 |
| JJA | P33 | 46 | 0.4740 | 0.3684 | 0.223 | 44 | 0.4712 | 0.2397 | 0.491 |
| SON | P20 | 45 | 0.4045 | 0.2179 | 0.461 | 44 | 0.3902 | 0.1912 | 0.510 |
| SON | P33 | 45 | 0.4767 | 0.2752 | 0.423 | 44 | 0.4712 | 0.2397 | 0.491 |

Légende : réserve du livre équipondéré (exposition 1) ; prime du livre = moyenne des primes pures des composantes, puis chargement ; même règle de 5 ans ; base = fréquence historique de chaque composante.

| livre | saison | contrat | charge | N | fenêtres | sinistres | déficit | réserve |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3_sous_boites | DJF | P20 | 30% | 45 | 1989–1993 | 3 | 1.7000 | 1.7000 |
| 3_sous_boites | DJF | P20 | 50% | 45 | 1989–1993 | 3 | 1.5000 | 1.5000 |
| 3_sous_boites | DJF | P33 | 30% | 45 | 1989–1993 | 3.6667 | 1.5000 | 1.5000 |
| 3_sous_boites | DJF | P33 | 50% | 45 | 1989–1993 | 3.6667 | 1.1667 | 1.1667 |
| 3_sous_boites | MAM | P20 | 30% | 46 | 1993–1997 | 2 | 0.7283 | 0.7283 |
| 3_sous_boites | MAM | P20 | 50% | 46 | 1993–1997 | 2 | 0.5326 | 0.5326 |
| 3_sous_boites | MAM | P33 | 30% | 46 | 2020–2024 | 2.6667 | 0.5471 | 0.5471 |
| 3_sous_boites | MAM | P33 | 50% | 46 | 2020–2024 | 2.6667 | 0.2210 | 0.2210 |
| 3_sous_boites | JJA | P20 | 30% | 46 | 1999–2003; 2000–2004 | 2.6667 | 1.3949 | 1.3949 |
| 3_sous_boites | JJA | P20 | 50% | 46 | 1999–2003; 2000–2004 | 2.6667 | 1.1993 | 1.1993 |
| 3_sous_boites | JJA | P33 | 30% | 46 | 2000–2004 | 3.3333 | 1.2138 | 1.2138 |
| 3_sous_boites | JJA | P33 | 50% | 46 | 2000–2004 | 3.3333 | 0.8877 | 0.8877 |
| 3_sous_boites | SON | P20 | 30% | 45 | 1981–1985; 2019–2023; 2020–2024 | 2 | 0.7000 | 0.7000 |
| 3_sous_boites | SON | P20 | 50% | 45 | 1981–1985; 2019–2023; 2020–2024 | 2 | 0.5000 | 0.5000 |
| 3_sous_boites | SON | P33 | 30% | 45 | 2019–2023; 2020–2024; 2021–2025 | 3.3333 | 1.1667 | 1.1667 |
| 3_sous_boites | SON | P33 | 50% | 45 | 2019–2023; 2020–2024; 2021–2025 | 3.3333 | 0.8333 | 0.8333 |
| 4_saisons | toutes | P20 | 30% | 44 | 1999–2003; 2000–2004 | 1.7500 | 0.4641 | 0.4641 |
| 4_saisons | toutes | P20 | 50% | 44 | 1999–2003; 2000–2004 | 1.7500 | 0.2663 | 0.2663 |
| 4_saisons | toutes | P33 | 30% | 44 | 1989–1993; 1990–1994 | 3 | 0.8569 | 0.8569 |
| 4_saisons | toutes | P33 | 50% | 44 | 1989–1993; 1990–1994 | 3 | 0.5272 | 0.5272 |

Légende : contrat DJF févr. 1982–févr. 2026 (45 saisons) sur la série tarifée ; totaux en milli-mm arrondis half-up ; centile Hyndman-Fan type 7, seuil arrondi half-up ; déclencheur si total strictement sous le seuil ; CLIMATOLOGY_HASH = keccak256 de 45 uint256 big-endian dans l'ordre chronologique (abi.encode d'un uint256[45]).

| champ | valeur |
| --- | --- |
| version | CHIRPS v3.0 final |
| saisons | 1982–2026 |
| N | 45 |
| CLIMATOLOGY_HASH | 0xee767bab4ee7a901f42ce8c01f0f8cf986d4c0cf4a8b85f2a2cf1e587557ecce |
| P20 THRESHOLD_MILLI_MM | 154168 |
| P33 THRESHOLD_MILLI_MM | 164800 |
| P20 k | 9 |
| P33 k | 15 |

Légende : comparaison des totaux MED, v3.0 final moins v2.0, années communes ; r = Pearson.

| saison | N | moy_v3_mm | moy_v2_mm | écart_mm | r_total |
| --- | --- | --- | --- | --- | --- |
| DJF | 45 | 191.46 | 159.98 | +31.48 | 0.987 |
| MAM | 46 | 140.87 | 128.59 | +12.28 | 0.921 |
| JJA | 46 | 63.73 | 58.86 | +4.87 | 0.971 |
| SON | 45 | 151.25 | 136.18 | +15.07 | 0.966 |

Légende : seuils et fréquences MED, v3.0 final (série tarifée) à côté de v2.0 ; chaque fréquence est celle des saisons complètes de sa version.

| saison | contrat | seuil_v3_mm | seuil_v2_mm | freq_v3 | freq_v2 | freq20_v3 | freq20_v2 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DJF | P20 | 154.17 | 135.94 | 0.2000 | 0.2000 | 0.1500 | 0.2000 |
| DJF | P33 | 164.80 | 141.08 | 0.3333 | 0.3333 | 0.3500 | 0.3500 |
| MAM | P20 | 126.86 | 117.70 | 0.1957 | 0.1957 | 0.1500 | 0.1000 |
| MAM | P33 | 132.01 | 122.93 | 0.3261 | 0.3261 | 0.2500 | 0.1500 |
| JJA | P20 | 51.23 | 51.36 | 0.1957 | 0.1957 | 0.1500 | 0.1000 |
| JJA | P33 | 56.81 | 54.57 | 0.3261 | 0.3261 | 0.2500 | 0.2000 |
| SON | P20 | 135.06 | 121.00 | 0.2000 | 0.2000 | 0.2500 | 0.2500 |
| SON | P33 | 139.61 | 131.03 | 0.3333 | 0.3333 | 0.3000 | 0.3000 |

Légende : contrôle v2 seulement ; moyenne DJF v2 = total/3 (mm), contre les djf_mm publiés le 7 décembre 2026 (arrondis à 0,01 mm). Ce n'est pas la série tarifée.

| n_hivers | écart_max_mm | tolérance_mm |
| --- | --- | --- |
| 45 | 0.0050 | 0.006 |

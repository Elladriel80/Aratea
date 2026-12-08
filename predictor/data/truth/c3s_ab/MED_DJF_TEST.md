# MED winter (DJF) test: ECMWF SEAS5 members vs CHIRPS (2026-12-07)

Hypothesis from MED_ROBUSTNESS (2026-11-24): a true seasonal forecast of a dry Mediterranean winter, issued on 1 December (leads 1-3), had BSS 0.5408, N=24 (DJF 1994-2017), CI95 [-0.07, 1.0]. The same product issued on 1 November scored -0.53. That slice was treated as a hypothesis, not an edge. This test downloads per-member ECMWF system 51 data, scores 0/1 and member-fraction probabilities, and checks winters that were not used to form the hypothesis.

Script: `/workspace/cds-test/c3s-monthly/med_djf_test.py`. Numbers: `MED_DJF_TEST.json`. Simple French note: `Aratea-med-hiver-2026-12-07.md`. No GitHub, no repo clone. CDS key stayed in `~/.cdsapirc` only.

## Data

- Forecast: CDS `seasonal-monthly-single-levels`, originating_centre `ecmwf`, system `51`, variable `total_precipitation`, product_type `monthly_mean` (individual members), area MED [45, -10, 30, 40], leadtime_month 1-4, inits November and December, init years 1981-2025.
- Files: `raw_djf/ecmwf51_med_nov_dec_1981_1992.nc` (4.1 Mo, 25 members, 24 inits), `..._1993_2016.nc` (8.1 Mo, 25 members, 48 inits), `..._2017_2025.nc` (5.1 Mo, 51 members, 18 inits). All Nov+Dec inits present. No missing cells in the 2017-2025 file.
- Members used: 25 for DJF 1982-2017 (hindcast), 51 for DJF 2018-2026 (real-time). Season year = year of January.
- 1 December product: leads 1-3 (December, January, February). 1 November product: leads 2-4 (same three months).
- Units: `tprate` (m/s) times seconds in the target calendar month times 1000, then unweighted mean of finite grid cells, then mean of the three monthly totals. Same recipe as `aggregate.py`. Ensemble-mean seasons for 1993-2016 match `c3s_tp_monthly.csv` exactly (48 compared months, max abs diff 0.0 mm).
- Truth: CHIRPS v2 monthly, same MED box as the repo series (`chirps_monthly.csv`, 176612 land cells). Repo ended in December 2024. Years 2025 and 2026 (through October) were added from UCSB yearly NetCDFs (`products/CHIRPS/v2.0/.../byYear/`). Overlap on 2024 matches (max abs diff 4e-6 mm). DJF 2026 (December 2025 + January and February 2026) is complete.
- Event: CHIRPS DJF below the leave-one-out mean of all CHIRPS DJF 1982-2026 (same rule as 24 November, with the longer series).
- 0/1 forecast: ensemble-mean DJF below the threshold. Probabilistic forecast: fraction of members below the same threshold.
- Out-of-sample threshold: frozen at the 1994-2017 hindcast ensemble-mean (the years that produced the hypothesis). No peeking at 1982-1993 or 2018-2026 to set the cut.
- Reference: leave-one-out base rate of the scored winters (repo `skill_block`). Also reported vs the 1994-2017 event rate for frozen-threshold slices.
- Uncertainty: 5000 year bootstraps (CI95), leave-one-year-out, 5000 permutations.
- Gate for a real edge: N >= 10 and BSS > 0.05, with a reasonable CI and a positive out-of-sample result.

CDS notes: first chunk (1981-1992) finished in 83 s. Later chunks sat in the queue with repeated 60 s read timeouts and 120 s retries. 1993-2016 finished at 12:06 Paris (~51 min). 2017-2025 finished at 13:01 Paris (~90 min). A leftover CDS job created at 12:07 Paris (from a duplicate client later killed) was still `accepted` when scoring finished; it was not used.

## Reproduction of 24 November

1 December, 0/1, DJF 1994-2017, leave-one-out threshold, events on CHIRPS through 2024: BSS **0.5408**, N=24. Exact match.

## Results

Init = forecast issue date. 01 = dry/not-dry call. prob = member fraction. CI95 = bootstrap over winters. Gate* = narrow numeric gate only (N>=10 and BSS>0.05); the full rule also needs a CI that does not swallow zero and a positive out-of-sample score.

| Init | Kind | Slice | N | BSS | vs train rate | CI95 | LOYO | p_perm | hit % | dry when fc dry | dry when not | gate* |
|---|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|---|
| 1 Dec | 01 | 1994-2017 (hypothesis years), LOO | 24 | 0.5408 |  | [-0.0715, 1.0] | [0.5217, 0.6812] | 0.0006 | 87.5 | 0.846 | 0.091 | yes |
| 1 Dec | 01 | 2018-2026 out-of-sample, frozen | 9 | -0.4222 | -0.7778 | [-3.0635, 0.6049] | [-0.6333, -0.1484] | 0.5843 | 55.6 | 0.667 | 0.500 | no (N=9) |
| 1 Dec | 01 | 1982-1993 out-of-sample, frozen | 12 | -1.3048 | -1.6667 | [-3.5375, -0.4405] | [-1.5974, -1.1212] | 0.9726 | 33.3 | 0.429 | 0.800 | no |
| 1 Dec | 01 | all out-of-sample, frozen | 21 | -1.1164 | -1.2857 | [-2.3613, -0.3853] | [-1.2563, -1.0056] | 0.8518 | 42.9 | 0.500 | 0.636 | no |
| 1 Dec | 01 | all 1982-2026, LOO | 45 | -0.2804 |  | [-0.893, 0.2162] | [-0.3132, -0.2181] | 0.024 | 66.7 | 0.696 | 0.364 | no |
| 1 Dec | prob | 1994-2017, LOO | 24 | 0.4299 |  | [0.1902, 0.5754] | [0.4064, 0.4888] | 0.0002 | 83.3 | 0.900 | 0.214 | yes |
| 1 Dec | prob | 2018-2026 out-of-sample, frozen | 9 | 0.2706 | 0.0882 | [-1.0053, 0.4477] | [0.1888, 0.3848] | 0.1052 | 55.6 | 0.667 | 0.500 | no (N=9) |
| 1 Dec | prob | 1982-1993 out-of-sample, frozen | 12 | -0.2271 | -0.4197 | [-1.2968, 0.1683] | [-0.3699, -0.0967] | 0.7996 | 33.3 | 0.429 | 0.800 | no |
| 1 Dec | prob | all out-of-sample, frozen | 21 | -0.1130 | -0.2020 | [-0.7004, 0.1656] | [-0.179, -0.0339] | 0.6053 | 42.9 | 0.500 | 0.636 | no |
| 1 Dec | prob | all 1982-2026, LOO | 45 | 0.1271 |  | [-0.1211, 0.3016] | [0.1049, 0.1717] | 0.0156 | 64.4 | 0.700 | 0.400 | yes* (CI includes 0; OOS negative) |
| 1 Nov | 01 | 1994-2017, LOO | 24 | -0.5307 |  | [-1.4491, 0.0816] | [-0.5942, -0.4348] | 0.3437 | 58.3 | 0.583 | 0.417 | no |
| 1 Nov | 01 | all out-of-sample, frozen | 21 | -0.5873 | -0.7143 | [-1.7211, 0.1182] | [-0.6922, -0.4586] | 0.4209 | 57.1 | 0.636 | 0.500 | no |
| 1 Nov | prob | 1994-2017, LOO | 24 | 0.0642 |  | [-0.1911, 0.1624] | [0.046, 0.0907] | 0.4949 | 45.8 | 0.455 | 0.538 | yes* (CI includes 0) |
| 1 Nov | prob | all out-of-sample, frozen | 21 | 0.0813 | 0.0078 | [-0.2821, 0.2388] | [0.0353, 0.1181] | 0.3167 | 61.9 | 0.667 | 0.444 | yes* (CI includes 0; vs train rate ~0) |

### 2018-2026 winters, 1 December, frozen threshold

Year, CHIRPS DJF mean (mm), dry in truth, 0/1 call, member fraction:

- 2018: 57.55, wet, said dry (1.0), p=0.529 (wrong)
- 2019: 53.64, wet, said not dry, p=0.471 (right)
- 2020: 45.85, dry, said dry, p=0.549 (right)
- 2021: 59.77, wet, said not dry, p=0.275 (right)
- 2022: 45.34, dry, said not dry, p=0.529 if rounded at 0.5 this is a 0/1 miss under the ensemble-mean rule (ensemble mean was above the frozen cut, even though 52.9 % of members were below it)
- 2023: 47.40, dry, said not dry, p=0.490 (miss)
- 2024: 47.64, dry, said not dry, p=0.333 (miss)
- 2025: 43.74, dry, said dry, p=0.471 (0/1 hit; fraction below 0.5)
- 2026: 80.75, wet, said not dry, p=0.255 (right)

0/1 hits: 5 out of 9. Three dry winters in a row (2022, 2023, 2024) were missed by the 0/1 rule.

## Verdict

**The winter track does not hold.**

The 0.54 score is real on the 1994-2017 window and was reproduced exactly, but it does not survive winters that were not used to form the hypothesis.

- After the hypothesis (DJF 2018-2026, N=9, below the N>=10 gate): 0/1 BSS -0.42; probabilities +0.27 but CI95 [-1.01, 0.45] includes 0.
- Before the hypothesis (DJF 1982-1993, N=12): 0/1 BSS -1.30, CI95 entirely below 0; probabilities -0.23.
- Combined out-of-sample (N=21): 0/1 BSS -1.12, CI95 [-2.36, -0.39] entirely below 0; probabilities -0.11, CI95 [-0.70, 0.17].
- All years (N=45): 0/1 BSS -0.28; probabilities +0.13, CI95 [-0.12, 0.30] includes 0.
- Issued on 1 November stays poor for 0/1 and near climatology for probabilities.

A real edge needed N >= 10, BSS > 0.05, a reasonable CI, and a positive out-of-sample result. The proper tests fail that rule. Do not treat this as a proven advantage, and do not change the Kalshi champion.

## Limits

- N=9 on 2018-2026 is one short of the N>=10 gate; that window alone cannot pass, even if probabilities look mildly positive.
- Hindcast uses 25 members, real-time uses 51. Fractions are still honest proportions, but they are not the same ensemble size.
- The frozen threshold uses the 1994-2017 ensemble-mean climatology. A different cut could change a few 2018-2026 0/1 calls (several probabilities sit near 0.5).
- CHIRPS 2025-2026 comes from the same official v2 yearly files and the same box, but it is an extension of the repo CSV, not a file already in the repo.
- Forecast grid is 1 degree (750 cells). Truth is 0.05 degree (176612 cells) on the same rectangle. Same as 24 November.
- No money, no live betting, PR 260 not touched.

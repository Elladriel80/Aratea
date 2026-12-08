> [Lire en français](SETTLEMENT-SPEC.fr.md)

# Settlement spec — DJF drought cover, CHIRPS v3.0 final

Status: demonstration spec, 8 December 2026.
Network: Arbitrum Sepolia only (chain id 421614).
Money: none. The token the deploy script creates is `aUSD`, a 6-decimal demonstration token. It is not USDC and it is not redeemable for anything.

This is not regulated insurance. It is the settlement of a research parametric mutual.
The seasonal-forecast track is closed (8 December 2026 note in `STATUS.md`). The price comes from CHIRPS climatology, not from a forecast.

The daily temperature contract (`PolicyRegistry`, degrees Fahrenheit, 2-day grace) does not settle this season. It is unchanged. The Reclaim oracle in `oracle-poc/` reads an NWS station. It does not read CHIRPS, and it does not bind the declared value to the proof body (see `oracle-poc/docs/POC-NOTES.md`, §2.1). It is not reused here.

## 1. Source

Product: **CHIRPS v3.0 final, monthly, quasi-global GeoTIFF**. Not the preliminary product. Not CHIRPS v2. Climatology and settlement are the same product. v2 and v3 are not spliced.

One month, bytes as served (there is no `.gz`: that URL returns 404):

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.YYYY.MM.tif
```

The three demonstration files:

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2026.12.tif
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2027.01.tif
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/chirps-v3.0.2027.02.tif
```

Preliminary directory, which is not a settlement source:

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/prelim/
```

README read on 8 December 2026:

```text
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/README-CHIRPSv3.0.txt
```

Product page: <https://www.chc.ucsb.edu/data/chirps3>.
File portal: <https://data.chc.ucsb.edu/>.
Paper: Funk et al. 2026, *Scientific Data* 13, 718, <https://doi.org/10.1038/s41597-026-07096-4>.
Dataset: <https://doi.org/10.15780/G2JQ0P>.

### Why v3, not v2

The v2 README says v2 production ends after December 2026. January and February 2027 would then have no v2 final, and the demonstration would refund without showing a settlement. CHIRPS v3.0 final is one back-processed archive, from January 1981 to near-real time (2026 paper, Table 5: preliminary starts only in January 2025; final is back-processed from January 1981). The first complete DJF season is still DJF 1981-82. Climatology 1982-2026 and the DJF 2026-27 settlement read the same version.

### Publication delay of the v3 final

The v3.0 README, read on 8 December 2026, says: the preliminary product is out two days after the end of a pentad (the 2nd, 7th, 12th, 17th, 22nd and 27th). The **final** is typically complete **during the third week of the following month**. The access page <https://data.chc.ucsb.edu/>, the same day, is more precise: final files for a month appear **around the 12th to the 18th of the next month**.

Checks on 8 December 2026:

- `chirps-v3.0.1981.01.tif` returns 200, `Last-Modified` 28 November 2024. The back-processed archive does cover 1981.
- `chirps-v3.0.2026.10.tif` returns 200, `Last-Modified` 13 November 2026, 13 days after the end of October, inside the 12th–18th window.
- `chirps-v3.0.2026.11.tif` returns 404. On 8 December the November final is not yet due. That matches a release around 12–18 December.

"About six weeks" is not the rule. The calendar below still waits until 30 May 2027 for a slip, then refunds.

### What is one method, and what is not

One version, CHIRPS v3.0 final: the same CHPclim2, the same gauge-undercatch correction, the same station-and-satellite blend, from 1981 to the present. This is not a v2-then-v3 splice. v3 is wetter than v2. The two are not mixed.

Two limits, written by CHC in the 2026 paper, stated here:

- From 1981 to 2000 the infrared is GridSat B1 (3-hourly), scaled by a published ratio onto the half-hourly CPC calibration used from 2001. The mean ratio is 1.11. That is an adjustment inside version 3, not another version.
- Through 2022, missing infrared is filled with 0.25° ERA5. From 2023, the gap stays `-9999`. Our mean drops `-9999`. A cell filled in the 1980s and missing in 2027 leaves the settlement mean, while it may have entered a climatology year. That is an inhomogeneity of the archive. It is not a reason to stay on v2, which stops.

The v3 preliminary product is not used. It starts only in January 2025, and its quality control is not the final's.

## 2. Box, grid, resolution

MED box, order north, west, south, east: **[N45, W-10, S30, E40]**.
This is the Mediterranean download rectangle already used in the repo (45°N, 10°W, 30°N, 40°E).

| | |
|---|---|
| Product | CHIRPS v3.0 final monthly |
| Resolution | 0.05° × 0.05° |
| CRS | EPSG:4326 |
| Size | 7,200 columns × 2,400 rows |
| Extent | 180°W–180°E, 60°S–60°N |
| Orientation | north up. Row 0 = 60°N. Column 0 = 180°W |
| Pixel unit | mm over the calendar month |
| Missing | exactly `-9999`. The January 1981 GeoTIFF inspected on 8 December 2026 carries no nodata tag: the reader masks `-9999` |

Check on 8 December 2026 of `chirps-v3.0.1981.01.tif`: width 7200, height 2400, 32-bit float, scale 0.05°, tie point of the upper-left corner of pixel (0, 0) at (−180, 60).

On-chain id, the exact bytes passed to `keccak256`:

```text
MED[N45,W-10,S30,E40]|CHIRPS-3.0-final|EPSG:4326|0.05deg|N60-S60|7200x2400|center|nodata=-9999|unweighted-mean|DJF-sum|mm
```

Centre of pixel `(col, row)`, both 0-based:

```text
lon = -180 + (col + 0.5) * 0.05
lat =   60 - (row + 0.5) * 0.05
```

A cell is inside the box when its centre satisfies `30 <= lat <= 45` and `-10 <= lon <= 40`, edges included. No reprojection. No area weights. No resampling.

Equivalent inclusive window, as a check: rows 300 through 599, columns 3,400 through 4,399. That is 300 × 1,000 = 300,000 candidate cells. The centre rule wins if the two ever disagree. Many of those cells are ocean (`-9999`) and drop out at aggregation. Their count is not frozen here: it depends on the files.

If the file's geotransform is not this one, do not post.

## 3. Aggregation

DJF season: December, January, February. Season total, not a mean of monthly means.

For each candidate cell:

1. Read the three months as `float32` and promote them to `float64` (IEEE-754 binary64).
2. A cell-month is valid when the value is finite, `>= 0`, and not `-9999`. Zero is a real dry month, not a missing value.
3. If any of the three months is invalid, the cell is out of the season. It is not filled with zero.
4. Otherwise the cell total is December + January + February, in mm.

The season index is the unweighted arithmetic mean of those totals. Summation order is fixed, because floating-point addition is not associative: rows from north to south, and within a row columns from west to east.

The mask is independent each season. A climatology year's mask is not reused on the settlement year.

Rounding, after the division, for a positive value:

```text
index_milli_mm = floor(index_mm * 1000 + 0.5)
```

The threshold is rounded the same way. Comparison uses the integers, not the floats.

Example (not a CHIRPS value): a cell at 10, 20 and 30 mm counts as 60. A cell missing January is excluded. A cell at 0, 0 and 0 counts as 0. The mean of 60 and 0 is 30 mm = 30,000 milli-mm.

If no cell is valid, the index does not exist. The keeper does not post. The source deadline refunds the premiums.

## 4. Threshold, frozen before any cover

Default trigger: **20th percentile** (`percentileBps = 2000`, so p = 0.20).
Variant: **33rd percentile** (`percentileBps = 3300`, so p = 0.33, not 1/3).
Any other value is rejected. The variant is a separate deployment, not a parameter changed later. The published threshold must be the one computed for the published percentile.

Climatology: every complete CHIRPS DJF from **DJF 1981-82** (first complete season: CHIRPS starts in January 1981) through **the last complete season before subscription closes**.

A DJF season is labelled by its February year. February of year Y is complete at 1 March Y 00:00 UTC. The contract requires that 1 March to have passed by the close, and 1 March of Y+1 not to have passed. A shorter window cannot be chosen.

For a close on 30 November 2026, the last complete season is DJF 2025-26. February years: **1982 through 2026 inclusive, 45 seasons**. The same count of 45 winters is the one in the 8 December 2026 note. It is not a rainfall value.

Percentile, Hyndman-Fan type 7 (NumPy default `quantile`, R type 7), in rationals:

```text
p = percentileBps / 10000
h = (10000 + (n - 1) * percentileBps) / 10000
```

`x_(1) <= ... <= x_(n)` is the sorted series of season indexes, in mm, before rounding. Let `h_floor = floor(h)` and `frac = h - h_floor` (1-based indexes). If `frac = 0`, q = `x_(h_floor)`. Otherwise:

```text
q = x_(h_floor) * (1 - frac) + x_(h_floor + 1) * frac
```

Then `threshold_milli_mm = floor(q * 1000 + 0.5)`.

For n = 45 and p = 0.20: h = 9.8, so q = 0.2 * x_(9) + 0.8 * x_(10).
For n = 45 and p = 0.33: h = 15.52, so q = 0.48 * x_(15) + 0.52 * x_(16).

Check on the five values 10, 20, 30, 40, 50 mm at p = 0.20: h = 1.8, q = 18 mm, threshold = 18,000 milli-mm.

**Trigger: posted index <= threshold.** Equality triggers. Above it, the premium stays in the contract.

The contract does not recompute the percentile. At construction it freezes the value, the percentile, the climatology hash and the years. The commitment is:

```text
thresholdCommitment = keccak256(abi.encode(
    thresholdMilliMm,          // uint256
    percentileBps,             // uint16
    climatologyHash,           // bytes32
    uint16(1982),              // first February year
    climatologyLastFebruaryYear
))
```

`abi.encode`, not `encodePacked`. The `SeasonParametersFrozen` event also publishes the script hash and the box id.

This spec **does not contain the threshold in mm**. Computing it is the job of `predictor/scripts/med_index_pricing.py`, in progress on another PR. This repo does not depend on that file. Until the script has produced the threshold, the climatology-table hash and the script hash, do not deploy. Inventing a threshold to "have a number" is not allowed.

`climatologyHash` is the keccak256 of the bytes of the climatology file that script writes for this season (one row per DJF). `pinnedScriptHash` is the keccak256 of the exact bytes of `predictor/scripts/med_index_pricing.py` at the commit that is adopted. A changed script is a different season.

The script must implement sections 2, 3 and 4. If it diverges, do not deploy.

The on-chain premium is a frozen rate `premiumBps`, not a call to the script. The deploy script's default is **2,000** (20% of the sum assured). That is a **demonstration placeholder**, not an actuarial price. When the pricing script exists, pass its result as `PREMIUM_BPS` (1 to 5,000) before broadcasting. The minimum sum assured is 10 aUSD (10e6). Premium = `sum * premiumBps / 10_000`.

## 5. Calendar

General rule, for a season that is not the paper demonstration: subscription closes **at least 30 days** before `seasonStartsAt` (`SUBSCRIPTION_LEAD`). For a DJF season starting 1 December 00:00 UTC, that is 1 November 00:00 UTC. The contract rejects a shorter live season. It also rejects opening a live season whose close is already past.

Settlement cannot open before `seasonStartsAt + 90 days`. For a 1 December start, 90 days is 1 March, so February has ended. The demonstration opens later than that floor.

| Instant | UTC | Unix |
|---|---|---:|
| Paper subscription close (demo) | 2026-11-30 23:59:59 | 1796083199 |
| DJF 2026-27 season start | 2026-12-01 00:00:00 | 1796083200 |
| Last on-chain paper record | 2026-12-31 23:59:59 | 1798761599 |
| End of February 2027 | 2027-02-28 23:59:59 | 1803859199 |
| Earliest keeper post | 2027-04-15 00:00:00 | 1807747200 |
| Source deadline: otherwise, refund | 2027-05-30 00:00:00 | 1811635200 |
| Dispute window | 14 days after the post | |
| Time to resolve a dispute | 14 days after the objection | |

15 April 2027 is the later of two dates: 15 April, and publication of the February final. The contract does not know the publication time. It forbids a post before 15 April. The keeper posts only once all three finals exist. If the February final is out in mid-March, as the CHC describes, the post still waits until 15 April. If it is out after 15 April, the post happens then, and not on or after 30 May.

15 April to 30 May is 45 days. The contract requires at least those 45 days (`MIN_SOURCE_GRACE`). Ninety-one days after 28 February covers the three-week rule and observed slips of the April 2023 kind (final dated early July, about ten weeks).

The 14-day window is not the 7-day window of `RoundRegistry` rounds. They are different objects.

## 6. If CHIRPS is late

Decision:

1. **Wait.** Nothing is posted before 15 April 2027. From 15 April through 29 May 2027, the keeper posts only if December 2026, January 2027 and February 2027 exist as **v3.0 finals**. The February final is expected around 12–18 March 2027. 15 April is after that date.
2. **No preliminary product.** The v3 preliminary product does not have the same quality control, and it starts only in January 2025. Climatology and the threshold are computed on finals. The contract has no function for the preliminary product.
3. **No v2, no move to another season, no new threshold.** v2 stops after December 2026 and does not share the grid or the station set. Changing the source after subscription reopens adverse selection.
4. **Refund.** At 30 May 2027 00:00 UTC, if no final was posted, anyone calls the refund. Each active cover returns its premium. No payout. At that same second, a post is already rejected.

A keeper who posts hashes of files that do not exist yet is lying. The hashes are public. A challenge is how that lie is shown. It does not replace the file.

## 7. Dispute

Who: the holder of a cover that is still active. One objection at a time. `objectionHash` is the keccak256 of a text published off-chain (a file in the repo, a gist). It cannot be zero.

Duration: 14 days after the post. At the exact second the window ends, a new challenge is rejected, and an unchallenged settlement can be executed.

How it is resolved:

1. The challenger may submit another tuple `(index, December hash, January hash, February hash)`, recomputed with the pinned script on the final files.
2. If the tuple equals the post, the post becomes final immediately.
3. If it differs, it is stored. The keeper may **adopt it once**, and cannot propose a third number: `acceptCorrection()` takes no argument, it copies the challenger's tuple. That opens a fresh 14-day window. The same challenger cannot reopen.
4. If the keeper does not adopt it before the 14-day resolution deadline, **the original post becomes final**. The disagreement stays readable (`dissentUnaccepted`, index and hashes). A challenge does not refund the premium and does not block payment. Otherwise someone who can see that the season will not trigger could force their premium back.
5. An objection with no number lapses at the resolution deadline: the original post becomes final. It delays settlement by 14 days. It does not change the amount.

At the exact second the resolution deadline is reached, a number can still be submitted or adopted. One second later, the standing post (the original, or the correction already adopted) becomes final.

Stated limit of the demonstration: the contract does not reread the GeoTIFF. It cannot decide which of two numbers is right. The economic result follows the keeper, unless the keeper adopts the recomputation. Both numbers and the hashes are on-chain, so a lie can be shown by anyone who downloads the three URLs again. This is not yet the sentence in `docs/VISION.md` that says nobody has to trust a private oracle. The demonstration records the gap. A verifier that binds the file bytes is later work, not this work.

## 8. Keeper, oracle, what is published

| Role | Who | What they do |
|---|---|---|
| Oracle `ChirpsSeasonOracle` | contract | Stores the post, the hashes, the phase. Downloads nothing |
| Keeper | EOA with `KEEPER_ROLE` | Posts once. May adopt one correction. Script `contracts/script/KeeperPostChirpsFinal.s.sol`. This is not the NWS keeper in `oracle-poc/keeper/` |
| Cover `SeasonalDroughtCover` | contract | Freezes the threshold, takes the premium, pays, keeps the premium, or refunds |
| Admin | EOA | Deposits demonstration capital, withdraws unreserved surplus, records paper covers. Cannot change the threshold |
| Holder | the cover's address | Challenges, submits a recomputation |
| Anyone | | Finalizes after the window, lapses an expired challenge, starts the late-source refund, recomputes off-chain |

Published on-chain at deployment, before any live cover, and at the paper record for the demo:

- threshold in milli-mm, percentile, years 1982 → last February year, climatology hash, `thresholdCommitment`
- script hash, box id
- premium rate, dates, paper flag

Published when the keeper posts:

- index in milli-mm
- keccak256 of each `.tif` (bytes of the file as served, with no extra decompression)
- `sourceFileHash = keccak256(abi.encode(decemberHash, januaryHash, februaryHash))`
- the script hash already pinned (the post cannot supply a different one)

Oracle phase: waiting for the final, posted, challenged, challenged with a different number, final, or source expired.

Settlement of one cover at a time, by anyone once the phase is final:

- index <= threshold: state `Triggered`, sum assured paid out
- index > threshold: state `NotTriggered`, premium stays in the contract
- source expired: state `Refunded`, premium returned

The reserve required at opening is the sum assured. The premium, at most 50%, is not enough on its own. The admin deposits demonstration `aUSD` before covers open. An admin withdrawal cannot take sums that are still reserved.

### Recomputation

Hash of a file or of the script: keccak256 of the bytes (not of the path). With `pycryptodome`:

```bash
python3 -c 'from Crypto.Hash import keccak; import pathlib,sys; h=keccak.new(digest_bits=256); h.update(pathlib.Path(sys.argv[1]).read_bytes()); print("0x"+h.hexdigest())' chirps-v3.0.2027.02.tif
```

Hash of the three months, the one the contract stores:

```bash
cast keccak "$(cast abi-encode 'f(bytes32,bytes32,bytes32)' "$DECEMBER_HASH" "$JANUARY_HASH" "$FEBRUARY_HASH")"
```

Then: open the GeoTIFF (it is LZW-compressed inside the file, not an external gzip), read band 1, apply sections 2 and 3, compare the integer to the threshold, and compare the hashes to the URLs downloaded again. If CHC replaces a file, the hash no longer matches: that is a reason to challenge, not a reason to change the threshold.

## 9. DJF 2026-27 demonstration

The subscription of **30 November 2026 is retroactive and on paper**.

On the day this spec is written, it is 8 December 2026. The season has already started. The threshold was not on a chain on 30 November. When the contract is deployed, it will publish the threshold **at deployment**, not on 30 November. The on-chain record stores two dates: `subscribedAt` = 30 November 2026 23:59:59 UTC (the paper date), and `recordedAt` = the block timestamp. Both are public. Treating the record as a subscription taken on-chain on 30 November would be false.

Consequences, stated plainly:

- This season **does not follow** the 30-day rule. The paper close is the day before 1 December, not 1 November. The contract allows that only when `paperRetroactive` is true, and only when the close is already in the past.
- `subscribe()` is disabled. Only the admin can call `registerPaperCover`. The premium is pulled from the holder, who must have approved `aUSD`. The admin attests that the paper exists. The admin does not pay in the holder's place.
- The on-chain record must happen by **31 December 2026 23:59:59 UTC**, before 15 April, and before any post. After 31 December the constructor or the function will refuse. Deploying in January would need a new decision, not a workaround.
- Eight days of December 2026 are already observable on 8 December. A late record does not itself protect against adverse selection. For this demo, the protection is the paper of 30 November, not the transaction. A later season uses the 30-day rule, with no paper flag.
- Settlement is still April 2027, on final CHIRPS, with the challenge and the refund of section 6. None of this is real money.

## 10. Testnet deployment — command, not run

Script: `contracts/script/DeploySeasonalDroughtDemo.s.sol`.
It reverts on every chain other than 421614, so it reverts on Arbitrum One (42161) and on Anvil. It contains no key. The signer comes from the Foundry CLI (`--ledger` or, if the person decides that outside the repo, `--private-key`). This script does not read a key from a file in the repo.

Variables, none of them secrets:

```bash
cd contracts
source .env   # RPC_ARBITRUM_SEPOLIA and ADMIN_ADDRESS only. No key in .env.

export THRESHOLD_MILLI_MM=...        # output of med_index_pricing.py, not an invented value
export CLIMATOLOGY_HASH=0x...        # keccak256 of that script's climatology file
export PINNED_SCRIPT_HASH=0x...      # keccak256 of the bytes of predictor/scripts/med_index_pricing.py
export KEEPER_ADDRESS=0x...          # optional, default = ADMIN_ADDRESS
export PERCENTILE_BPS=2000           # or 3300, the same run as the threshold
export PREMIUM_BPS=2000              # placeholder, or the script's price
```

Command, to be run by a person who already has those three values. **It was not run here.**

```bash
forge script script/DeploySeasonalDroughtDemo.s.sol:DeploySeasonalDroughtDemo \
  --rpc-url "$RPC_ARBITRUM_SEPOLIA" \
  --ledger \
  --sender "$ADMIN_ADDRESS" \
  --hd-paths "m/44'/60'/0'/0/0" \
  --broadcast \
  -vv
```

The script deploys `SepoliaDemoToken` (`aUSD`), `ChirpsSeasonOracle`, `SeasonalDroughtCover`, grants `COVER_ROLE` to the cover, and mints 1,000,000 aUSD to the admin. That is not USDC.

Keeper post, later, only once the three finals exist and 15 April 2027 has passed, and before 30 May 2027. Same rule: no key in the file, chain id 421614.

```bash
export ORACLE_ADDRESS=0x...
export INDEX_MILLI_MM=...
export DECEMBER_HASH=0x...
export JANUARY_HASH=0x...
export FEBRUARY_HASH=0x...

forge script script/KeeperPostChirpsFinal.s.sol:KeeperPostChirpsFinal \
  --rpc-url "$RPC_ARBITRUM_SEPOLIA" \
  --ledger \
  --sender "$KEEPER_ADDRESS" \
  --broadcast \
  -vv
```

## 11. Out of scope

- No SEAS5, no C3S, no one-month forecast.
- No change to PR 260 or its branch.
- No dependency on `predictor/scripts/med_index_pricing.py` until that file is on `main`.
- No Reclaim proof over a 14 MB GeoTIFF.
- No deployment in this delivery.
- No real money.

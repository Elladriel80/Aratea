> [Lire en français](SETTLEMENT-SPEC.fr.md)

# Settlement spec — DJF drought cover, CHIRPS v2.0 final

Status: demonstration spec, 8 December 2026.
Network: Arbitrum Sepolia only (chain id 421614).
Money: none. The token the deploy script creates is `aUSD`, a 6-decimal demonstration token. It is not USDC and it is not redeemable for anything.

This is not regulated insurance. It is the settlement of a research parametric mutual.
The seasonal-forecast track is closed (8 December 2026 note in `STATUS.md`). The price comes from CHIRPS climatology, not from a forecast.

The daily temperature contract (`PolicyRegistry`, degrees Fahrenheit, 2-day grace) does not settle this season. It is unchanged. The Reclaim oracle in `oracle-poc/` reads an NWS station. It does not read CHIRPS, and it does not bind the declared value to the proof body (see `oracle-poc/docs/POC-NOTES.md`, §2.1). It is not reused here.

## 1. Source

Product: **CHIRPS v2.0 final, monthly, quasi-global, gzipped GeoTIFF**. Not the preliminary product. Not CHIRPS v3.

One month:

```text
https://data.chc.ucsb.edu/products/CHIRPS-2.0/global_monthly/tifs/chirps-v2.0.YYYY.MM.tif.gz
```

The three demonstration files:

```text
https://data.chc.ucsb.edu/products/CHIRPS-2.0/global_monthly/tifs/chirps-v2.0.2026.12.tif.gz
https://data.chc.ucsb.edu/products/CHIRPS-2.0/global_monthly/tifs/chirps-v2.0.2027.01.tif.gz
https://data.chc.ucsb.edu/products/CHIRPS-2.0/global_monthly/tifs/chirps-v2.0.2027.02.tif.gz
```

Preliminary directory, which is not a settlement source:

```text
https://data.chc.ucsb.edu/products/CHIRPS-2.0/prelim/global_monthly/
```

README read on 8 December 2026:

```text
https://data.chc.ucsb.edu/products/CHIRPS/v2.0/README-CHIRPS.txt
```

Product page: <https://www.chc.ucsb.edu/data/chirps>.
FAQ: <https://wiki.chc.ucsb.edu/CHIRPS_FAQ>.

### Publication delay

"About six weeks" does not match the CHC text.

The CHIRPS v2.0 README, read on 8 December 2026, says: the preliminary product is available for the whole domain two days after the end of a pentad (the 2nd, 7th, 12th, 17th, 22nd and 27th), using only GTS and Conagua (Mexico) stations. The **final** product uses the other station sources and is complete **sometime in the third week of the following month**. Funk et al. 2015 (*Scientific Data*, <https://www.nature.com/articles/sdata201566>) gives an average latency of about three weeks.

On the public `global_monthly/tifs/` index, file dates usually match that rule (February 2026 dated 14 March 2026, December 2025 dated 15 January 2026, February 2024 dated 13 March 2024). Longer slips exist: the April 2023 final is dated 7 July 2023, the July 2025 final 27 August 2025. The calendar below covers those slips. Six weeks is not the rule.

### v2 production ends

The same README says CHIRPS v2 production ends after December 2026. CHIRPS v3 exists, its grid runs from 60°S to 60°N, and the two series must not be spliced (different station set, v3 wetter). **v2 and v3 are not mixed.** If the v2 final for January 2027 or February 2027 does not exist, the response is not a switch to v3. It is the late-source case, which ends in a premium refund (section 6).

## 2. Box, grid, resolution

MED box, order north, west, south, east: **[N45, W-10, S30, E40]**.
This is the Mediterranean download rectangle already used in the repo (45°N, 10°W, 30°N, 40°E).

| | |
|---|---|
| Product | CHIRPS v2.0 final monthly |
| Resolution | 0.05° × 0.05° |
| CRS | EPSG:4326 |
| Size | 7,200 columns × 2,000 rows |
| Extent | 180°W–180°E, 50°S–50°N |
| Orientation | north up. Row 0 = 50°N. Column 0 = 180°W |
| Pixel unit | mm over the calendar month |
| Missing | exactly `-9999`. The GeoTIFF usually declares no nodata tag, so the reader masks it |

On-chain id, the exact bytes passed to `keccak256`:

```text
MED[N45,W-10,S30,E40]|EPSG:4326|0.05deg|center|nodata=-9999|unweighted-mean|DJF-sum|mm
```

Centre of pixel `(col, row)`, both 0-based:

```text
lon = -180 + (col + 0.5) * 0.05
lat =  50 - (row + 0.5) * 0.05
```

A cell is inside the box when its centre satisfies `30 <= lat <= 45` and `-10 <= lon <= 40`, edges included. No reprojection. No area weights. No resampling.

Equivalent inclusive window, as a check: rows 100 through 399, columns 3,400 through 4,399. That is 300 × 1,000 = 300,000 candidate cells. The centre rule wins if the two ever disagree. Many of those cells are ocean (`-9999`) and drop out at aggregation. Their count is not frozen here: it depends on the files.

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

1. **Wait.** Nothing is posted before 15 April 2027. From 15 April through 29 May 2027, the keeper posts only if December 2026, January 2027 and February 2027 exist as **v2.0 finals**.
2. **No preliminary product.** Preliminary data is GTS and Conagua only. Climatology and the threshold are computed on finals. Settling on preliminary would compare two products. The contract has no function for it.
3. **No v3, no move to another season, no new threshold.** Changing the source after subscription reopens adverse selection.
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
- keccak256 of each `.tif.gz` (gzipped bytes, **before** decompression)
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
python3 -c 'from Crypto.Hash import keccak; import pathlib,sys; h=keccak.new(digest_bits=256); h.update(pathlib.Path(sys.argv[1]).read_bytes()); print("0x"+h.hexdigest())' chirps-v2.0.2027.02.tif.gz
```

Hash of the three months, the one the contract stores:

```bash
cast keccak "$(cast abi-encode 'f(bytes32,bytes32,bytes32)' "$DECEMBER_HASH" "$JANUARY_HASH" "$FEBRUARY_HASH")"
```

Then: gunzip, read band 1, apply sections 2 and 3, compare the integer to the threshold, and compare the hashes to the URLs downloaded again. If CHC replaces a file (it has, March 2015), the hash no longer matches: that is a reason to challenge, not a reason to change the threshold.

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

# Status

## Vérité unique — 8 décembre 2026

La piste de prévision saisonnière est close. Aucun travail supplémentaire
sur SEAS5, C3S, les membres, d'autres centres ou des sous-régions.
Le test hors échantillon de l'hiver Méditerranée (prévision du 1er décembre)
ne tient pas. Note : [`predictor/docs/Aratea-med-hiver-2026-12-07.md`](predictor/docs/Aratea-med-hiver-2026-12-07.md).

Aratea se tarife sur la climatologie CHIRPS v3.0 final. Il n'y a pas d'avance à un
délai d'un mois ou plus, donc la fenêtre de souscription ferme un mois
avant le début de saison. Cela protège de l'antisélection.

Le prédicteur Kalshi est en pause. Kalshi était un terrain d'entraînement.
Le champion est le prix du marché. Rien à gagner à continuer. Le cron
de `.github/workflows/daily-trading.yml` est retiré. Un lancement manuel
(`workflow_dispatch`) reste possible. Aucun code ni aucune donnée n'a été
supprimé. Aucun argent réel. Ce n'est pas une assurance régulée : c'est
un projet personnel de R&D vers une mutuelle climatique paramétrique.

Prochaines étapes, dans cet ordre :

1. Indice et tarif CHIRPS pour la Méditerranée
   (`predictor/scripts/med_index_pricing.py`, pas encore dans ce dépôt).
2. Spec de règlement on-chain : écrite
   ([`docs/SETTLEMENT-SPEC.fr.md`](docs/SETTLEMENT-SPEC.fr.md)).
   Le contrat de démonstration est dans `contracts/` et n'est pas déployé.
3. Saison de démonstration DJF 2026-27. Souscription papier close le
   30 novembre 2026. Règlement en avril 2027 sur le CHIRPS v3.0 final.
   Testnet uniquement. Zéro argent réel.

## Current truth — 8 December 2026

The seasonal-forecast track is closed. No further work on SEAS5, C3S,
members, other centres, or sub-regions. The out-of-sample test of the
Mediterranean winter (forecast issued on 1 December) does not hold.
Note: [`predictor/docs/Aratea-med-hiver-2026-12-07.md`](predictor/docs/Aratea-med-hiver-2026-12-07.md).

Aratea is priced on CHIRPS v3.0 final climatology. There is no lead at a lag of
one month or more, so the subscription window closes one month before
the season starts. That protects against adverse selection.

The Kalshi predictor is paused. Kalshi was a training ground. The
champion is the market price. There is nothing to gain by continuing.
The cron in `.github/workflows/daily-trading.yml` is removed. A manual
`workflow_dispatch` remains possible. No code and no data were deleted.
No real money. This is not regulated insurance: it is a personal R&D
project toward a parametric climate mutual.

Next steps, in this order:

1. CHIRPS index and price for the Mediterranean
   (`predictor/scripts/med_index_pricing.py`, not in this repo yet).
2. On-chain settlement spec: written
   ([`docs/SETTLEMENT-SPEC.md`](docs/SETTLEMENT-SPEC.md)).
   The demonstration contract is in `contracts/` and is not deployed.
3. DJF 2026-27 demonstration season. Paper subscription closed on
   30 November 2026. Settlement in April 2027 on CHIRPS v3.0 final.
   Testnet only. Zero real money.

---

## Historical snapshot — 12 September 2026

*The September snapshot below is kept as historical detail. It is not the current truth.*

## Vérité historique — 12 septembre 2026

Aratea cherche encore à établir des probabilités d'événements climatiques
meilleures que celles d'un marché prédictif. Pas trouvé à ce jour.
Pas d'argent réel tant que cet edge de probabilités n'est pas prouvé.

Kalshi est un terrain d'entraînement, pas le but. Le but : acquérir
l'expérience pour un edge **prouvable** sur la probabilité d'événements
climatiques, au service de la mutuelle future. Battre ce marché n'est
pas le même exercice que tarifer des probabilités climatiques, mais
c'est une expérience utile et une crédibilité publique, parce que c'est
auditable.

On juge les progrès à la qualité des probabilités (score de Brier),
pas au P&L papier. 680 paris papier résolus. P&L papier +3 225 $ —
ce n'est pas le score. Les prévisions du marché restent un peu
meilleures que les nôtres (Brier modèle 0,197 vs marché 0,178 sur
ces 680 paris).

La machine quotidienne a été silencieuse 29 jours (10 août – 7 septembre 2026).
Elle a repris.

La Phase 2 (tokens, règles) a avancé exprès pendant que les données
s'accumulent. Ce n'est pas la preuve. La mutuelle (phase 3) n'est pas lancée.

White paper : Notion (liens en pied de site). Discord : https://discord.gg/dgu6w3sbya

Continuer à chercher (pas de gel). Revoir ville par ville. Reprendre le
signal continental mis de côté en août, avec une règle d'arrêt.

Le pari sélectif (seulement quand les modèles divergent clairement du
marché) est une piste d'argent **optionnelle et séparée**, si quelqu'un
veut essayer de gagner de l'argent. Ce n'est pas le but du projet.

## Historical truth — 12 September 2026

Aratea is still trying to establish better probabilities for climate
events than a prediction market. Not found yet. No real money until
that probability edge is proven.

Kalshi is a training ground, not the goal. The goal: gain the experience
to establish a **provable** edge on the probability of climate events,
for the future mutual. Beating that market is not the same exercise as
pricing climate-event probabilities, but it is useful experience and
public credibility, because it is auditable.

Progress is judged by whether our probabilities beat the market in a
stable, provable way (Brier) — not by paper P&L. 680 paper bets resolved.
Paper P&L +$3,225. That is not the score. Market forecasts are still a
bit better than ours (model Brier 0.197 vs market 0.178 on those 680 bets).

The daily machine was silent 29 days (10 August to 7 September 2026).
It has resumed.

Phase 2 (tokens, rules) moved forward on purpose while data is collected.
That is not the proof. The mutual (phase 3) is not launched.

White paper lives on Notion (site footer links). Discord: https://discord.gg/dgu6w3sbya

Keep searching (no freeze). Look city by city. Revisit the continental
signal parked in August, with a stop rule.

Selective betting (only when models clearly disagree with the market) is
an optional, separate money track if someone wants to try to make money.
It is not the project goal.

---

## Historical snapshot — 2 July 2026 (B77)

*The July snapshot below is kept as historical detail. It is not the current truth.*

Snapshot of where Aratea stood across its three live tracks
(predictor, contracts, dashboard) and the infrastructure around them.
Every numeric claim below has a source file in this repo — paths are
quoted inline so anything can be verified without trusting this page.

For the phased plan that frames these tracks, see [`ROADMAP.md`](ROADMAP.md).

---

## Project arc — 4 phases

| Phase | Scope | Status |
|---|---|---|
| **Phase 1** | POC — predictor edge + settlement layer (RoundRegistry, MintGovernor) | ✅ **live** |
| **Phase 2** | DAO — governance collective on-chain (MintGovernor Phase 2, testnet) | ✅ **live** (2026-06-23) |
| **Phase 3** | Parametric mutual — premium engine, policy lifecycle, auto-payout | 🔨 **in progress** — contracts complete (248 tests, branch coverage 97-99%, 2026-06-26), gated on testnet deployment |
| **Phase 4** | Mainnet & scale — external audit, Safe multisig, real members + capital | 🔮 future (post-Phase 3 testnet validated) |

**Current focus:** Phase 3 testnet deployment (RUNBOOK-DEPLOIEMENT-PHASE3.fr.md, pending USDC address + Ledger broadcast). Security hardening (B77 correctifs 2026-07-02). M5 genesis round ✅ confirmed on-chain (hash 0x0f68dc33…, 34 039 500 AUG-POC minted to 0x9a94).

---

## Predictor — Phase 1 Kalshi POC

Mode: **paper trading only**. No real-money position has been opened.

### Live model lineup

Registry: [`predictor/runs_learning/CHAMPION.json`](predictor/runs_learning/CHAMPION.json).

| Role | Model | Feature set | Status |
|---|---|---|---|
| Champion | `learned_v3` | v3 — p_consensus, forecast_spread, days_ahead | Active since 2026-06-04 (sigma-bascule) |
| Baseline | `kalshi_mid_baseline` | — | Floor the model must beat |

### Training — backfill dataset (2026-06-20)

| Metric | Value |
|---|---|
| Total rows | 1 467 |
| Distinct `target_date` | **62** (G1 target: 60 ✅) |
| Series covered | KXLOWTNYC, KXHIGHTSFO, KXLOWTCHI, KXLOWTBOS, KXLOWTMIA, KXLOWTLAX |
| Feature set built | v3 + interaction features |

### Latest learning loop results (2026-06-22, B44)

62 dates, chronological split TRAIN 38 / VALID 12 / HOLDOUT 12. Two independent
runs on the same dataset (shifted holdout windows) both show model below market:

| Run | HOLDOUT dates | Model Brier | Market Brier | Gap |
|---|---|---|---|---|
| loop_20260622T063316Z | 2026-06-02..06-13 | **0.1172** | 0.1173 | −0.0001 |
| loop_20260622T070606Z | 2026-06-04..06-15 | **0.1155** | 0.1208 | −0.0053 |

Best config: v3fa + forest_pct_5km (C=0.1).

**Key finding (B44):** Pipeline fix (fold-aware injection) unlocked the geo feature
`forest_pct_5km` as an additive term. Both independent holdout windows show model
below market — consistent signal. Gap ranges from 0.0001 to 0.0053 depending on
period; not yet statistically robust (need >= 20 dates, sign-test p < 0.05).

**Power analysis (B54, `scripts/power_analysis.py`):**
- At theta=65% win rate (observed 8/12=67% on VALID): need **30 HOLDOUT dates**.
- At theta=70%: need **18 HOLDOUT dates** (6 more than current).
- Run: `python scripts/power_analysis.py --current-wins 8 --current-n 12`

NO-GO hypotheses tested (62-date dataset):
`GBM depth=2`, `consensus×spread`, `is_hightemp (p=0.117)`, `month_sin/cos (p=0.102)`,
`p_consensus×series_bias_fa (p=0.912)`, `days_ahead×series_bias_fa (p=0.633)`,
`v3fb interactions (p=0.912/0.633)`.

**Current verdict:** consistent below-market signal across two holdout windows.
Not statistically significant yet (12 dates). **Next lever:** expand Kalshi universe
to 10-12 series (B45) — target >= 20 HOLDOUT dates for robust sign-test.

### Feature sets

| Key | Features | Holdout | Status |
|---|---|---|---|
| `v3` | p_consensus, forecast_spread, days_ahead | 0.1369 | Committed champion |
| `v3b` | v3 + series_bias_prior (global lookup) | 0.1170 | Experimental (leakage) |
| `v3fa` | v3 + series_bias_fa (TRAIN-only) | 0.1173 = market | Clean tie |
| **`v3fa + forest_pct_5km`** | **v3fa + C=0.1 + forest geo** | **0.1172 < market** | **Best result (B44)** |
| `v4` | v3fa + forecast_revision | pending | Activates with ≥2 captures/ticker |

### Control-group tracking (PR #170, 2026-06-21)

`PaperBet.algo_signal: "bet" | "no_bet"`. Control-group positions are
tracked at zero stake to measure counterfactual P&L. Dashboard P&L
filters to `algo_signal == "bet"` rows only.

### G2 target reached — ensemble sigma update (2026-06-26, PR #160)

The inter-model sigma in the vendor ensemble was changed by default (commit `efe7088`).
Measured on 7 / 7 validation dates: ensemble Brier **0.116 → 0.098** (Wilcoxon p = 0.0078).

| Metric | Before | After | Target |
|---|---|---|---|
| Ensemble Brier (7-date holdout) | 0.116 | **0.098** | 0.098 ✅ |

**G2 status: DONE.** Change is reversible via env var (see PR #160).
Live confirmation in progress (target: ~1200 forward predictions).

Next steps (JS):
- **B45** — backfill 11 Kalshi series (accélère la confirmation live)
- **B70** — push cap heat 95 % + algo_signal on main

---

## Contracts — Phase 1+2 settlement layer

### Milestones

| Milestone | Scope | Status |
|---|---|---|
| **M0** | Foundry scaffold, CI, threat model, bilingual docs | ✅ done |
| **M1** | `AugPocToken` — ERC-20 + Permit + AccessControl + Pausable | ✅ done |
| **M2** | ~~`MonthlyMintCap`~~ — removed (quality gated off-chain) | — |
| **M3** | `RoundRegistry` — propose / challenge / execute / cancel | ✅ done |
| **M3b** | `MintGovernor` — Phase 2 auto-mint, token-weighted vote | ✅ done (PR #163) |
| **M4** | Deploy scripts + dry-run forge anvil validated | ✅ done (PR #164) |
| **M5** | Testnet Arbitrum Sepolia — live deploy | ✅ done (2026-06-23 — Phase 2 live, 17 Ledger confirmations) |
| **M6** | Governance UI `/governance` — wallet + on-chain vote | ✅ done (PR #166) |

### Test coverage (as of 2026-06-21)

| Contract | Line | Branch | Function |
|---|---|---|---|
| `AugPocToken` | 100% | 100% | 100% |
| `RoundRegistry` | 100% | 100% | 100% |
| `MintGovernor` | 100% | ≥91% | 100% |
| **Full suite** | — | — | **248 tests** (182 Phase 1+2 + 39 Phase 3 unit + 7 Phase 3 E2E + 20 Phase 3 coverage) |

> Branch coverage: last measured on 162-test suite (91.49% MintGovernor). B46 added 12 more tests (challengeWindow seconds refactor) — re-run `forge coverage` to refresh branch numbers.

### Phase 3 contracts (2026-06-24, B59-B62)

First implementation of the parametric mutual (Phase 3) contracts. Gated on G2 confirmation + funding.

| Contract | Scope | Status |
|---|---|---|
| `IWeatherOracle` | Interface oracle (ReclaimWeatherSource abstraction) | ✅ done |
| `PricingEngine` | Actuarial pricing formula (B48 spec) | ✅ done |
| `PremiumPool` | USDC reserves + MCR floor (Art. R334-6 CA) | ✅ done |
| `PolicyRegistry` | Policy lifecycle subscribe→settle→payout | ✅ done |
| `MockWeatherOracle` | Testnet oracle — keeper posts results manually | ✅ done (B63) |
| `DeployPhase3.s.sol` | Deploy script (PricingEngine+PremiumPool+PolicyRegistry) | ✅ done (B63) |
| `KeeperSettlePolicy.s.sol` | Keeper script — settle a policy post-oracle | ✅ done (B64) |
| `VerifyDeploymentPhase3.s.sol` | Post-deploy wiring check (9 assertions) | ✅ done (B68) |
| `FullStackPhase3E2E.t.sol` | E2E integration tests — full lifecycle (7 tests) | ✅ done (B67) |
| Dashboard `/insurance` | Read-only page — pool solvency, contract links, guide | ✅ done (B65) |

**Deployment:** NOT YET (requires G2 gate confirmation + 200k€ MCR seed capital).

### Security (internal audit 2026-06-21 + revue 2026-07-02)

Full report: [`contracts/docs/SECURITY-AUDIT-2026-06-21.md`](contracts/docs/SECURITY-AUDIT-2026-06-21.md) (~620 SLOC, 7 findings).
Revue sécurité complète (3 volets) : `REVUE-SECURITE-2026-07-02.md` — aucun finding CRITIQUE, 2 findings ÉLEVÉ Phase 3 bloquants avant USDC réels.

**Testnet: GO. Mainnet: NO-GO** (requires external audit + Safe multisig + Timelock + GOV-1 fix).

Key open items for mainnet: GOV-1 (param changes no Timelock — Safe + TimelockController), TOK-2 (admin EOA → Safe).
Phase 3 pre-USDC: H4 (pricing source — D-h4-pricing-source à décider), H3 (reserve model — D-h3-reserve-model à décider).
✅ Resolved (2026-06-21): GOV-2 (`forceResolveStuck()` B40), REG-1 (test `DeployArateaPhase2.t.sol` B41), INFRA-1 (Slither CI).
✅ Resolved (2026-07-02, B77): predictor quotes isfinite guard, Discord `allowed_mentions`, MockWeatherOracle `onlyKeeper`, DeployPhase3 anti-mock-mainnet guard.

### Deployment state

- **Dry-run:** validated on `forge anvil` — Phase 1 + Phase 2 + ProposeGenesisRound — see [`contracts/docs/DRY-RUN-ANVIL.md`](contracts/docs/DRY-RUN-ANVIL.md).
- **Testnet (Arbitrum Sepolia):** ✅ **live since 2026-06-23** — Phase 1 + Genesis + Phase 2 deployed (17 Ledger confirmations, VerifyDeploymentPhase2 11/11). **M5 genesis round ✅ confirmed on-chain 2026-07-02** (hash `0x0f68dc33…`, 34 039 500 AUG-POC minted). Canonical addresses:
  - `TOKEN` — `0x0d8b96f84d3a8fe9d4b28b703c89d34c810fb6ec`
  - `REGISTRY` — `0xbb25c0adf2fc9e0ae2dc47882f3b314e53e4570c`
  - `GOVERNOR` — `0x3126edc0baaaac75802aea086a0cb713fa7ad598`
  - `KEEPER` — `0xcE4900f254c6DDE560DdB76751f6882c7D418598`
  - Old Phase 1 addresses (obsolete): `TOKEN=0x56a754…`, `REGISTRY=0xA2324…`
- **Dashboard wiring (pending JS):** set `NEXT_PUBLIC_TOKEN_ADDRESS`, `NEXT_PUBLIC_REGISTRY_ADDRESS`, `NEXT_PUBLIC_GOVERNOR_ADDRESS` in Vercel env vars + `KEEPER_PRIVATE_KEY` in GitHub Secrets.
- **Mainnet:** blocked — external audit required.

---

## Dashboard

Live: **[aratea-app.vercel.app](https://aratea-app.vercel.app/)**.

| Page | What it shows |
|---|---|
| `/` | ERC-20 state, total supply, Arbiscan links |
| `/rounds` | Round registry, lifecycle, challenge window |
| `/round/[hash]` | Per-round metadata, IPFS link, beneficiary breakdown |
| `/predictor` | Training run card, feature registry, Brier trajectory |
| `/governance` | Propose/vote/finalize via MetaMask — shows "not deployed" until `NEXT_PUBLIC_GOVERNOR_ADDRESS` set |

Stack: Next.js 15 + React 19, TypeScript strict, viem 2.x, Tailwind. No backend, no database.

---

## CI

| Workflow | Trigger | Purpose |
|---|---|---|
| `daily-trading.yml` | manual `workflow_dispatch` only (cron paused 2026-12-08) | Predictor + Kalshi paper bets, on demand |
| `contracts-ci.yml` | push/PR on `contracts/**` | forge build + test + coverage + Slither |
| `dashboard-ci.yml` | push/PR on `dashboard/**` | typecheck + Next.js build |
| `security-scan.yml` | push/PR | gitleaks secret scan, SHA-pinned (PR #161) |
| `announce-release.yml` | `run-*` tags | Discord announcements |
| `weekly-recap.yml` | weekly | Weekly summary |
| `codeql.yml` | push/PR + schedule | GitHub security scanning |

---

## Recent changes (since 2026-06-10)

- **2026-12-08** — **Seasonal track closed, Kalshi predictor paused.** Mediterranean winter (1 December) does not hold out of sample (N=21, yes/no BSS -1.12, CI95 entirely below 0). No further SEAS5 / C3S / member / other-centre work. Product priced on CHIRPS climatology. Subscription closes one month before the season. `daily-trading.yml` schedule removed (manual dispatch only). Note: `predictor/docs/Aratea-med-hiver-2026-12-07.md`.
- **2026-07-02** — **Security fixes B77 (commit `f1da14f`)** — 4 hardening patches: (1) `daily_auto.py` — `math.isfinite` + bounds [0,1] on Kalshi quotes; (2) `post_to_discord.py` — `allowed_mentions:{parse:[]}` to block accidental @everyone; (3) `MockWeatherOracle.sol` — `onlyKeeper` modifier (deployer = keeper) on `postResult`; (4) `DeployPhase3.s.sol` — anti-mock-mainnet guard (`chainid != 42161`). 248/248 forge tests green.
- **2026-07-02** — **M5 genesis round confirmed on-chain** — hash `0x0f68dc33e21cd265c83d8c9842d1dd5647671a857ee6e5669119e012f6674026`, status Executed, 34 039 500 AUG-POC minted to `0x9a94`. `ARATEA_ROUND_HASH` documented in `TODO-HUMAIN.md`.
- **2026-06-26** — **G2 reached ✅ (sigma-bascule PR #160)** — ensemble inter-model sigma updated by default (commit `efe7088`). Brier 0.116 → **0.098** on 7/7 validation dates (Wilcoxon p=0.0078). G2 target met. Reversible via env var. Live confirmation in progress.
- **2026-06-26** — **Phase 3 E2E tests (B67)** — `contracts/test/unit/FullStackPhase3E2E.t.sol`: 7 integration tests covering claimed/expired/permissionless-expiry/two-concurrent-policies/exact-threshold/MCR/G2-gate paths. 228/228 tests green. Audit extended with INS-1..INS-4 findings.
- **2026-06-26** — **VerifyDeploymentPhase3.s.sol (B68)** — post-deploy sanity script (9 assertions): PricingEngine.admin, PremiumPool roles, POLICY_REGISTRY_ROLE wiring, cross-contract references, optional KEEPER_ROLE check. Parity with Phase 2 verify script.
- **2026-06-24** — **Keeper CI fix (B52)** — `aratea-keeper.yml`: `window_days` input renamed `window_seconds` (default 604800s = 7d), env var `ROUND_WINDOW_DAYS` → `ROUND_WINDOW_SECONDS` — syncs with `KeeperProposeRound.s.sol` post-B46 refactor.
- **2026-06-24** — **Power analysis tool (B54)** — `predictor/scripts/power_analysis.py`: sign-test sample size for G2. At theta=65% win rate, need 30 HOLDOUT dates for p<0.05; at theta=70%, need 18.
- **2026-06-24** — **G2 update** — second independent loop run confirms below-market signal on different holdout window (0.1155 < 0.1208, gap 0.0053). Both runs show consistent edge.
- **2026-06-23** — **Phase 3 interfaces scaffolded (B51)** — `contracts/src/interfaces/`: `IPricingEngine.sol` (actuarial quote), `IPolicyRegistry.sol` (policy lifecycle PENDING→ACTIVE→CLAIMED/EXPIRED), `IPremiumPool.sol` (USDC capital pool, MCR, reserves). Pre-implementation; gated on D-capital + D-réglementation decisions.
- **2026-06-23** — **Phase 3 design notes (B47-B49)** — Aratea-Vault/Design-Phase3/: 01-modele-mutualiste, 02-moteur-tarification, 03-schema-contrats-police. Capital pilot ~13 k$ (C2 paramétrique pur). Pending D-capital + D-réglementation.
- **2026-06-23** — **Phase 2 LIVE on Arbitrum Sepolia** — full redeploy (17 Ledger confirmations): Phase 1 → Genesis mint → Phase 2 (MintGovernor). VerifyDeploymentPhase2 11/11 ✅. REG-1 confirmed: admin no longer holds ROUND_EXECUTOR_ROLE. Canonical addresses in `contracts/.env`. `challengeWindow` refactored to seconds (B46, 182 tests) — one-session testnet deploy now possible.
- **2026-06-21** — GOV-2 escape hatch `forceResolveStuck()` + Phase 2 wiring test (REG-1) — 170 tests — PR #173.
- **2026-06-21** — v3fb interaction features (B38 NO-GO): p_consensus×bias, days_ahead×bias both rejected (p=0.912/0.633). 160 tests. Universe expansion B39 documented. — PR #172 + housekeeping.
- **2026-06-21** — v3fa (fold-aware series bias), HOLDOUT ties market; v4 revision feature; algo_signal control group — PR #170.
- **2026-06-21** — Internal security audit (B33) — 7 findings, testnet GO, mainnet NO-GO — PR #167.
- **2026-06-21** — Governance UI `/governance` with MetaMask + on-chain vote — PR #166.
- **2026-06-20** — gitleaks CI secret scanning (SHA-pinned) — PR #161.
- **2026-06-20** — MintGovernor Phase 2 (+28 tests, >91% branch coverage) — PR #163.
- **2026-06-20** — Dry-run forge anvil validated + bilingual runbook — PR #164.
- **2026-06-20** — VISION.md + VISION.fr.md (one-pager FR/EN) — PR #165.
- **2026-06-20** — v3b series_bias_prior (calibration hiérarchique).
- **2026-06-20** — sigma bascule merged (Brier 0.137 on 62-date backfill).
- **2026-06-10** — Code review pass — 7 findings, all resolved.

---

## Where to read next

- **Décision du 8 décembre 2026** : [`predictor/docs/Aratea-med-hiver-2026-12-07.md`](predictor/docs/Aratea-med-hiver-2026-12-07.md).
- **Vision**: [`docs/VISION.md`](docs/VISION.md), [`docs/VISION.fr.md`](docs/VISION.fr.md), [`ROADMAP.md`](ROADMAP.md).
- **Security audit**: [`contracts/docs/SECURITY-AUDIT-2026-06-21.md`](contracts/docs/SECURITY-AUDIT-2026-06-21.md).
- **Feature engineering**: [`predictor/src/learning/FEATURES.md`](predictor/src/learning/FEATURES.md).
- **Token model**: [`docs/token_model.md`](docs/token_model.md).
- **Dry-run guide**: [`contracts/docs/DRY-RUN-ANVIL.md`](contracts/docs/DRY-RUN-ANVIL.md).

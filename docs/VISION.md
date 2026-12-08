# Aratea — Vision & One-Pager

> v0.1 — June 2026
> Updated 8 December 2026: seasonal track closed, Kalshi predictor paused. The value is the CHIRPS index and on-chain settlement.

---

## The Problem

Traditional parametric insurance and prediction markets rely on centralized
oracles, opaque valuations, and siloed data. Policyholders cannot verify that
a payout formula is correct, data providers cannot be rewarded fairly for
their measurements, and the "house" always controls the rules.

---

## What Aratea Builds

Aratea is a **research project toward a parametric climate mutual**.
It is not regulated insurance. Three interconnected layers:

### 1 — CHIRPS index

Aratea's value is a rainfall index anyone can read, and a settlement written
in the contract. The price of a Mediterranean season comes from CHIRPS
climatology: how often that rain fell in the past, with the source and the
calculation published. Settlement runs on-chain. Nobody has to trust a
private oracle.

Kalshi was a training ground. We compared our probabilities to the market
price, with play money. The champion is the market price. There is nothing
to gain by continuing. Since 8 December 2026 the Kalshi predictor is paused.
The seasonal-forecast track is closed: there is no lead at a lag of one
month or more, so subscription closes one month before the season starts.

### 2 — Mutualist DAO

A token-weighted governance layer where contributors earn `AUG-POC` tokens for
verifiable work (correct predictions, quality data, code review…). The token
has no speculative mint schedule: every token is backed by validated work at
Net Asset Value. Mint is controlled by a `RoundRegistry` contract; rounds are
proposed monthly, open to a 7-day challenge window, and require a token-weighted
super-majority to cancel. A season settles on-chain from the CHIRPS rainfall
index, which anyone can recompute. While this is a demonstration, there is
no real money.

### 3 — DePIN Data Layer (Phase 4)

Decentralized physical infrastructure nodes (weather stations, IoT sensors)
rewarded in `AUG-POC` for supplying verifiable observation data. This creates a
data market that is transparent, auditable, and resistant to single-provider
failure — the opposite of a centralized oracle.

---

## Token Model

- **One token, one mechanic**: work → validated contribution → mint at NAV.
- **No pre-mine, no VC allocation**: every `AUG-POC` token in circulation
  represents a verified contribution logged on-chain.
- **Bounded supply via governance**: the mutual fund determines monthly mint
  amounts through the valuation rubric; token holders can reject any round they
  deem over-valued.
- **Radical transparency**: coverage ratio (commitments / capital) is visible
  on-chain at all times.

---

## Phases

| Phase | Goal | Status |
|-------|------|--------|
| 1 — Kalshi POC | Training ground. The champion is the market price | Paused (8 December 2026) |
| 2 — DAO Token | Deploy token + governance on-chain (Arbitrum Sepolia) | Contracts ready, testnet pending |
| 3 — Parametric mutual | Transparent CHIRPS index and on-chain settlement. Not regulated insurance | Next step |
| 4 — DePIN Data Layer | Decentralized weather data infrastructure | Planned |

---

## Current Traction

- **162 passing tests** (unit + fuzz + invariant) across `AugPocToken`,
  `RoundRegistry`, and `MintGovernor`. 91% branch coverage on governance.
- **Security**: Slither CI (fail on medium), Gitleaks secret scanning, SHA-pinned
  GitHub Actions, gated oracle writes (KEEPER_ROLE).
- **Kalshi**: training ground closed on 8 December 2026. The market price
  remains the champion. The daily run is paused.
- **Open source**: Apache-2.0. Contributions via standard PR workflow.

---

## For Contributors

The project is designed for builders who care about verifiable systems. We
welcome contributions in:

- **Smart contracts** (Solidity / Foundry): settlement layer, governance, slashing.
- **CHIRPS index** (Python): climatology, pricing, a calculation anyone can re-run.
- **Data infrastructure**: IPFS pipelines, on-chain oracle feeds.
- **Documentation**: bilingual FR/EN, protocol specifications.

See `CONTRIBUTING.md` and `STATUS.md` for the current state of each component.

---

## Contact

Project repository: https://github.com/Elladriel80/Aratea  
License: Apache-2.0

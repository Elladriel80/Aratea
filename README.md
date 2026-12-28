> [Lire en français](README.fr.md)

# Aratea

**Open research on the true price of weather risk, set against the real loss per hectare.**

Aratea works out in the open what a weather risk costs, item by item, and compares it with what a farmer really loses. The goal is to help decide whether cover is worth it. No real money is involved and nothing is for sale.

- **See the price of a drought** → [aratea.vercel.app/secheresse](https://aratea.vercel.app/secheresse) (in French)
- **Redo the calculation** → [`predictor/scripts/risk_price.py`](predictor/scripts/risk_price.py)
- **Active tracks and their limits** → [`ROADMAP.md`](ROADMAP.md)

> **Important note** — Aratea is not insurance in the meaning of the French Code des assurances or of Solvency II. The long-term goal, not launched yet, is a **decentralized discretionary mutual**: members pool capital, and indemnification follows automatic parametric execution backed by oracles, governed by token holders. See white paper, section 4.
>
> ---

> **Contributors welcome.** Aratea pays contributors in tokens, valued in BTC via a public rubric, fact-only from Git.
> - **5 good-first-issues open right now** → [`docs/contributor-starter-issues.md`](docs/contributor-starter-issues.md)
> - **How payment works** → [`docs/value_engine.md`](docs/value_engine.md)
> - **Current status** → [`STATUS.md`](STATUS.md)

---

## Repository structure

This is a monorepo organized in four top-level concerns:

```
aratea/
├── predictor/      ← rainfall data and risk price (and the archived forecasting code)
├── contracts/      ← smart contracts, test network only
├── rounds/         ← token issuance mechanics (live: AUG-POC labor-value mint)
└── docs/           ← project-wide documents (token model, architecture)
```

### `predictor/`
Rainfall data, drought index and risk price. The price starts from past rainfall (CHIRPS v3.0), not from a forecast: how often the drought happened, then the margin of error, fees and reserve. The folder keeps its name because it also holds the weather forecasting code, stopped on 8 December 2026 and kept as an archive.

### `contracts/`
Solidity smart contracts. **Phase 1 in progress** (May 2026): on-chain settlement layer for the labor-value mint mechanism — `AugPocToken` (ERC-20 + AccessControl + Pausable) and `RoundRegistry` (propose / challenge / execute / cancel lifecycle). No on-chain emission cap is enforced; quality is gated off-chain by the valuation rubric, the token-weighted vote above 0.01 BTC, the new-entrant cooldown, slashing, and the annual audit (white paper §7.7). Foundry, Solidity 0.8.24, OpenZeppelin v5, Arbitrum Sepolia testnet target. See [`contracts/README.md`](contracts/README.md) for status and milestones.

### `rounds/`
The live mechanics for issuing AUG-POC tokens to anyone bringing labor value to the project (code, research, data, design, capital). Contains the public rubric, hourly rate sheet, valuation agent prompt, automation scripts, and historical valuation reports.

### `docs/`
Cross-cutting documentation: token economic model, valuation engine spec, project architecture.

## Where the project stands

1. **Hemp in the Aube, France** *(in progress)*: April to July rainfall, checked against rain gauges, with the price set against the loss per hectare.
2. **Winter wheat in Kansas, then corn in Iowa** *(test only)*: does rainfall really track losses? Nothing is for sale.
3. **Mediterranean demonstration season** *(running)*: December 2026 to February 2027, with no real money. Settlement planned for April 2027. The contract is written, not deployed.
4. **Climate mutual** *(later, not launched)*: members who pool capital and vote on the rules.

Weather forecasting, including the tests against Kalshi prices, has stopped: it did no better than past averages or the market. Details in [`STATUS.md`](STATUS.md).

## Token model in one sentence

A single token (AUG-POC, then ARA post-DAO). One unified mechanism: every contribution — cash or labor — is valued in BTC-equivalent and minted at NAV. No pre-allocated buckets, no founder bonus, no privileged categories. The cap table emerges organically from accumulated valuations. Read [`docs/token_model.md`](docs/token_model.md) for detail.

## How to participate

Start here:

1. **Pick a starter issue** → [`docs/contributor-starter-issues.md`](docs/contributor-starter-issues.md) (5 open, each scoped to one module, no credentials needed)
2. **Understand how you're paid** → [`docs/value_engine.md`](docs/value_engine.md) (fact-only Git, BTC valuation, public rubric)
3. **Register your wallet** when ready for the next monthly round → [`rounds/WALLETS.md`](rounds/WALLETS.md)
4. **Full process** → [`CONTRIBUTING.md`](CONTRIBUTING.md)

DMs open on X: [@jsl_augure](https://x.com/jsl_augure) (handle migrating to @jsl_aratea).

## License

[Apache 2.0](LICENSE).

> [Lire en français](README.fr.md)

# Calculation tools

Six small calculators to work out a drought cover yourself: how often it would pay, what you would lose, what to contribute, and whether the fund would hold.

**You choose every setting.** Aratea does not fix a price, a threshold or a margin here. These tools show the consequences of your choices. They do not tell you what to choose, nothing is for sale and no real money is involved.

| Tool | Function | What you work out |
| --- | --- | --- |
| 1. My rain | `myRain` | how many past seasons would have passed the threshold, and how uncertain that is |
| 2. My loss | `myLoss` | what dry seasons cost, compared with an average harvest |
| 3. My contribution | `myContribution` | risk, then the prudence, fees and reserve you add |
| 4. Our fund | `ourFund` | what the group's fund would have done on past seasons, with or without a loan |
| 5. Rain or loss? | `rainOrLoss` | years paid without a loss, and losses left unpaid |
| 6. Check a payment | `checkPayment` | the same answer as the fund, from the same rain figures |

## Try it

Node 22, nothing to install, from the root of the repository:

```bash
node tools/example.mjs
node --test tools/test.mjs
```

The example uses the rain measured in the Aube, France, since 1981 (CHIRPS v3.0). Its settings are an example, not advice: change them in `example.mjs` and run it again. The usual rain is the 1981 to 2025 average. The [drought page](https://aratea.vercel.app/secheresse) also counts 2026, so its threshold is slightly lower.

Everything is in [`calc.mjs`](calc.mjs), with no dependency. Copy it wherever you like, under the repository's licence.

## Limits

- **Drought only.** Too much rain is not covered by these tools yet.
- **Past years do not promise the future.** With 45 seasons, the true frequency stays very uncertain. The first tool shows the range.
- **Choosing the threshold on the same years you test it on** makes the result look better than it will be.
- **Rain does not explain every loss.** Frost, disease or prices do not show in it. That is what the fifth tool is for.
- **Harvests grow over the years** with better methods. The second tool compares with a plain average, so correct for that trend first if your series is long.

These tools are meant for the [trial season](../docs/trial-season.md).

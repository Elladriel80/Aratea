> [Lire en français](README.fr.md)

# Season proof

Any member can redo the calculation of a season and check that nobody changed the rules, the rain figures or the result.

**Test network only. No real money.** The contract is not deployed yet, and no season has been voted on or recorded.

## Check it yourself

Python 3 is enough, nothing to install:

```bash
python3 preuve.py verifier exemple-aube-2026
```

It redoes the calculation from the rain file and compares every fingerprint. Change one digit in `pluie.csv` and run it again: the difference shows.

## Who keeps what

| What | In this folder | In the contract |
| --- | --- | --- |
| The voted settings | `reglages.json` | in clear, plus the fingerprint of the list of regions |
| The calculation rule | `regle.py` | fingerprint |
| The rain figures and where they come from | `pluie.csv`, `sources.json` | fingerprint |
| The result | `preuve.json` | fingerprint |

A fingerprint cannot give the data back, so the contract alone is not enough. A repository's history can be rewritten, so the files alone are not enough. Together, the files can be read by all, and the contract shows when they were recorded and that they have not changed.

## Two moments

1. **Before the season,** `freeze` records the rule and the settings. The contract refuses once the season has started.
2. **After the season,** `settle` records the data and the result, once. Nothing can be corrected or erased afterwards.

Then comes a waiting period before any payment, so that everyone has time to check. The example uses 14 days, a setting to be voted on like the others. `payableFrom` gives the date.

## The example

Aube, France, April to July 2026: 117.5 mm of rain, 46% of the usual 253.2 mm (1981 to 2025). With a threshold at 70% of usual rain, support would be paid. These settings are an example, never voted on, and the season was already over: this shows the method, it is not a proof.

## What this does not prove

- **It does not say the rain figure is right.** It says nobody changed the file. The measurement itself is CHIRPS v3.0.
- **One account writes.** It cannot change anything afterwards, but it could record a wrong file. Anyone can spot that by extracting the figures from CHIRPS again.
- **The contract does not pay.** It is not connected to the shared pool demonstration.
- The fingerprints of the full CHIRPS files are missing: today's program reads only the part it needs.
- The contract has had no outside review.

## Deploy on the test network

Actions tab, "Démonstration", "Run workflow" button, from `main`. It needs a secret, `PROOF_KEY`: the key of a new test wallet used only for this, with a little test ETH. The key is accepted with or without the leading `0x`. "proof-check" reads the balance and sends nothing. "proof-deploy" creates the contract and prints its address. Each "proof-deploy" creates a new contract.

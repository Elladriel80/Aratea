> [Lire en français](README.fr.md)

# Shared pool demonstration

Ten **simulated** clients pool fake dollars on the Arbitrum Sepolia test network. A robot signs for them and replays the rain measured from 2004 to 2025. Each year: contributions, rain, then aid.

- **No real money.** The contracts refuse to start anywhere but on the test network.
- **Aid is automatic** once rain passes the threshold: 30% less than usual for a field, 30% more for a building site or a campsite. Nobody votes on a payment.
- **If the pool falls short,** everyone gets the same share of their aid.
- **At the end,** the robot checks the on-chain accounts against the simulation, to the cent.

## What this does not prove

No real client signs. The rain is measured, but our robot posts it. The loan for the first years is not included. The contract has had no outside review: it must never hold real money.

## Try it locally

```bash
npm ci
npm test   # local chain, nothing is sent
```

## Run it on the test network

Actions tab, "Démonstration", "Run workflow" button. It needs two secrets: `DEMO_ROBOT_KEY`, the key of a new wallet used only for this, and `DEMO_CLIENTS_SEED`, a phrase of at least 20 characters from which the simulated clients' keys are derived.

"check" reads the network fee and the balance and sends nothing. "play" plays the years. If the robot stops midway, run it again: it resumes where the pool stands.

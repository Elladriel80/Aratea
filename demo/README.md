> [Lire en français](README.fr.md)

# Shared pool demonstration

One hundred **simulated** clients pool fake dollars on the Arbitrum Sepolia test network. A robot signs for them and replays the rain measured from 2004 to 2025. Each year: contributions, rain, then aid.

- **No real money.** The contracts refuse to start anywhere but on the test network.
- **Aid is automatic** once rain passes the threshold: 30% less than usual for a field, 30% more for a building site or a campsite. Nobody votes on a payment.
- **If the pool falls short,** everyone gets the same share of their aid.
- **At the end,** the robot checks the on-chain accounts against the simulation, to the cent.

## The price, item by item

No fixed margin. Each contribution comes from the 22 years of rain measured before the start (1982 to 2003), at that client's own place. For $100 of protected amount, on average across the 100 clients:

| Item | Where it comes from | $ |
| --- | --- | --- |
| Risk | how often the threshold was passed there | 14.3 |
| Prudence | 22 years are too few to know that frequency exactly; it shrinks as years add up | 5.9 |
| Reserve | 5% a year on the capital needed to cover the pool's worst past gap (12% of the protected amount) | 0.6 |
| Fees | 20% of the risk in the real price, that is 2.9. Not charged here: nobody is paid | 0 |

These are the same four items as in the site simulation. The calculation is in `data/build_clients.py`.

## What this does not prove

No real client signs. The amounts are simulated. The rain is measured, but our robot posts it. The loan for the first years is not included. The contract has had no outside review: it must never hold real money.

## Try it locally

```bash
npm ci
npm test   # local chain, nothing is sent
```

## Run it on the test network

Actions tab, "Démonstration", "Run workflow" button. It needs two secrets: `DEMO_ROBOT_KEY`, the key of a new wallet used only for this, and `DEMO_CLIENTS_SEED`, a phrase of at least 20 characters from which the simulated clients' keys are derived. MetaMask exports the private key without the leading `0x`: that is fine, both forms are accepted. Paste the key only into GitHub secrets, never into a file or a message.

"check" reads the network fee and the balance and sends nothing. "play" plays the years. If the robot stops midway, run it again: it resumes where the pool stands.

## Season proof

How a member can redo a season's calculation and check that nobody changed the rules or the rain figures: [`season-proof/`](season-proof/README.md).

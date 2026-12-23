# Scam Shield × Terminal 3

A private-data AI agent by **Lordgrim Labs** (Odiwuor Zacharia Omollo / Omolloh Zack).
Scam Shield checks a suspicious SMS/WhatsApp message for scam signals **locally** —
the private message never leaves the device. Only its SHA-256 hash and the verdict
are associated with the agent's Terminal 3 identity (`did:t3n`).

## Terminal 3 integration (`@terminal3/t3n-sdk` 5.50.0, testnet)
- Authenticated `T3nClient` session (trust-anchor verified, SIWE-style EthSign)
- Organisation created once (guarded), agent minted through it with its own DID
- Agent funded with test credits from the developer balance (`fundAgent`, `toBaseUnits`)
- Balance read via `getBalance()` / `formatTokens()`

## Run
```bash
npm install
npm test          # offline unit tests
npm run demo      # offline verdict demo, no key needed
# Live T3N agent (key from https://www.terminal3.io/claim-page, shown once):
T3N_API_KEY=... npm run agent -- "paste a suspicious message"
```
Save `ORG_DID` / `AGENT_DID` from the first live run into `.env` (see `.env.example`)
so re-runs create nothing new. Never commit keys.

## Honest status
Built 23 Dec 2026 for the Terminal 3 Build+Scale Agent Micro Grant.
Live run 23 Dec 2026: organisation `did:t3n:166f787a7ff39b3916b13012d1776d97a77ed075`,
agent `did:t3n:622a58aa36cfbd19ce0c96753ada162d840ef631`, funded with 5 test credits,
first check verdict likely scam 90/100. Adoption is real and thin: developer-run
checks only so far. No fake users, no inflated metrics.

# Scam Shield × Terminal 3

A private-data AI agent by **Lordgrim Labs** (Odiwuor Zacharia Omollo / Omolloh Zack).
Scam Shield checks a suspicious SMS/WhatsApp message for scam signals **locally** —
the private message never leaves the device. Its SHA-256 hash and verdict are
computed locally; Terminal 3 provides the agent identity (`did:t3n`) and credits.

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

## How messages, numbers and PII are managed

Scam Shield is local-first. The private message is the thing being protected,
so it never becomes the thing being sent.

```mermaid
flowchart LR
    A["User pastes suspicious<br/>SMS / WhatsApp message"] --> B["On-device check<br/>src/scam-check.ts"]
    B --> C["Score + verdict +<br/>matched signals"]
    B --> D["SHA-256 hash of<br/>the message"]
    C --> E["Shown to the user<br/>locally"]
    D --> E
    F["Terminal 3 testnet<br/>@terminal3/t3n-sdk"] --> G["Agent identity<br/>did:t3n + credits"]
    G -. "identity / balance only —<br/>no message, number or PII" .-> E
```

| Data | Where it goes |
|---|---|
| Message text | Stays on the device. Scored locally by `checkMessage()`; never stored, logged to a server, or sent. |
| Phone numbers / paybill / till numbers inside the message | Never extracted or transmitted. The checker only matches signal patterns (e.g. "asks for money movement"); it does not parse or keep the numbers themselves. |
| OTP / PIN mentioned in the message | Same: pattern-matched as a signal ("asks for a code/PIN"), never read out, stored or sent. |
| SHA-256 hash | Computed locally so a check can be referenced without revealing the message. In the current build it is printed with the verdict locally — it is **not** transmitted to Terminal 3. |
| Score, verdict, matched signals | Computed and shown locally. Not transmitted in the current build. |
| Terminal 3 calls | Identity and credits only: handshake, authentication, balance, organisation/agent lookup and funding. No message content, hash, verdict or PII is included in any SDK call. |

Honest status: the privacy guarantee today is stronger than "hash-only
sharing" — nothing about the message leaves the device at all. If a future
version anchors a check to the agent DID for provable usage, the only fields
that would leave are the SHA-256 hash and the verdict, never the message,
numbers or any other PII.

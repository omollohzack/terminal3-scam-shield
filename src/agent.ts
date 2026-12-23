/**
 * Scam Shield × Terminal 3 — a private-data agent.
 * The user's message is checked locally; only its SHA-256 hash + verdict are
 * associated with the agent's T3N DID. Terminal 3 provides the agent identity
 * (did:t3n), organisation, and credit-metered calls via @terminal3/t3n-sdk.
 *
 * Usage:
 *   T3N_API_KEY=... npm run agent -- "paste a suspicious message"
 *   npm run demo            # offline demo, no key needed
 * First run with a key also creates (once, guarded by ORG_DID/AGENT_DID env)
 * the organisation + agent and funds the agent with 5 test credits.
 */
import { checkMessage } from "./scam-check.js";

const message = process.argv.slice(2).join(" ") ||
  "URGENT: your account will be blocked. Send your OTP and deposit to paybill now";
const result = checkMessage(message);
console.log("Scam Shield verdict:", JSON.stringify(result, null, 2));

const key = process.env.T3N_API_KEY;
if (!key) {
  console.log("\n[offline] Set T3N_API_KEY (claim page: https://www.terminal3.io/claim-page) to run as a T3N agent.");
  process.exit(0);
}

const sdk = await import("@terminal3/t3n-sdk");
const { T3nClient, setEnvironment, loadWasmComponent, resolveTrustAnchor,
        eth_get_address, metamask_sign, createEthAuthInput, toBaseUnits, formatTokens } = sdk as any;

setEnvironment("testnet");
const address = eth_get_address(key);
const t3n = new T3nClient({
  trustAnchor: await resolveTrustAnchor("testnet"),
  wasmComponent: await loadWasmComponent(),
  handlers: { EthSign: metamask_sign(address, undefined, key) },
});
await t3n.handshake();
const tenantDid = (await t3n.authenticate(createEthAuthInput(address))).value;
console.log("Connected as tenant:", tenantDid);
console.log("Balance (credits):", formatTokens((await t3n.getBalance()).available));

let orgDid = process.env.ORG_DID;
if (!orgDid) {
  const mine = (await t3n.myOrgs()).map((d: any) => d.value);
  orgDid = mine[0] ?? (await t3n.createOrganisation("Lordgrim Labs")).value;
  console.log("Organisation:", orgDid, "— save as ORG_DID");
}
let agentDid = process.env.AGENT_DID;
if (!agentDid) {
  const agent = await t3n.createAgent(orgDid, "Scam Shield");
  agentDid = agent.agentDid.value;
  console.log("Agent created:", agentDid, "— save as AGENT_DID; store AGENT_API_KEY from the secure vault (shown once, not printed here)");
  await t3n.fundAgent(agentDid, toBaseUnits(5));
  console.log("Funded agent with 5 test credits");
}
console.log(JSON.stringify({ agentDid, orgDid, ...result }, null, 2));

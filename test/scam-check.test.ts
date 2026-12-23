import assert from "node:assert";
import { checkMessage } from "../src/scam-check.js";
const scam = checkMessage("URGENT account blocked, send OTP and deposit to paybill");
assert.equal(scam.verdict, "likely scam");
assert.match(scam.messageHash, /^[a-f0-9]{64}$/);
const ok = checkMessage("Hi, lunch tomorrow at noon?");
assert.equal(ok.verdict, "no strong signals");
console.log("2 tests passed");

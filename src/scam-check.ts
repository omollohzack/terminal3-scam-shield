import { createHash } from "node:crypto";
const SIGNALS: [RegExp,string,number][] = [
 [/otp|verification code|pin\b/i,"asks for a code/PIN",40],
 [/urgent|immediately|account (will be )?(closed|blocked|suspended)/i,"urgency/threat",25],
 [/send money|mpesa|paybill|till number|deposit/i,"asks for money movement",25],
 [/https?:\/\/(bit\.ly|tinyurl|t\.co)/i,"shortened link",20],
 [/you have won|prize|lottery|free money/i,"prize bait",20],
];
export function checkMessage(text:string){
  const hits=SIGNALS.filter(([r])=>r.test(text)).map(([,label,pts])=>({label,pts}));
  const score=Math.min(100,hits.reduce((a,h)=>a+h.pts,0));
  return {score, verdict: score>=60?"likely scam":score>=30?"suspicious":"no strong signals",
    signals:hits.map(h=>h.label),
    // Only a hash ever leaves the device — the private message itself is never stored or sent.
    messageHash:createHash("sha256").update(text).digest("hex")};
}

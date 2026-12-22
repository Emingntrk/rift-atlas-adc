import { readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { aggregate } from "./aggregate.mjs";

const [idsFile, region = "europe"] = process.argv.slice(2);
const allowedRegions = new Set(["europe","americas","asia","sea"]);
if (!idsFile || !allowedRegions.has(region) || !process.env.RIOT_API_KEY) {
  console.error("Usage: set RIOT_API_KEY, then node scripts/collect.mjs match-ids.txt [europe|americas|asia|sea]");
  process.exit(1);
}
const ids = [...new Set((await readFile(idsFile,"utf8")).split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith("#")))];
if (!ids.length || ids.some(id => !/^[A-Z0-9]+_\d+$/.test(id))) throw Error("Use one valid Riot match ID per line.");
const sandbox = {window:{}};
await runInNewContext(await readFile(new URL("../guides.js",import.meta.url),"utf8"),sandbox);
const championIds = new Set(sandbox.window.ADC_GUIDES.map(g => g.id));
const delay = ms => new Promise(r => setTimeout(r,ms));
const matches = [];
for (const id of ids) {
  let response;
  for (let attempt = 0; attempt < 4; attempt++) {
    response = await fetch("https://" + region + ".api.riotgames.com/lol/match/v5/matches/" + encodeURIComponent(id), {
      headers: {"X-Riot-Token":process.env.RIOT_API_KEY}
    });
    if (response.status !== 429) break;
    if (attempt < 3) await delay(Math.max(1000, Number(response.headers.get("Retry-After") || 5) * 1000));
  }
  if (!response.ok) throw Error("Riot API returned HTTP " + response.status + ". No output was written.");
  matches.push(await response.json());
  await delay(1300);
}
const samples = aggregate(matches,championIds);
const output = {schema:1, generatedAt:new Date().toISOString(), source:"Riot Match-V5 · ranked solo · supplied match IDs", samples};
const target = fileURLToPath(new URL("../data/matchups.json",import.meta.url));
await writeFile(target,JSON.stringify(output,null,2) + "\n","utf8");
console.log("Wrote " + samples.length + " matchup rows to " + resolve(target));

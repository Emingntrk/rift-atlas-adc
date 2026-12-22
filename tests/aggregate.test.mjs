import test from "node:test";
import assert from "node:assert/strict";
import { aggregate } from "../scripts/aggregate.mjs";

const ids = new Set(["Jinx","Caitlyn"]);
const match = (id="EUW1_1") => ({
  metadata:{matchId:id},
  info:{queueId:420,gameMode:"CLASSIC",gameVersion:"16.24.123",participants:[
    {teamId:100,teamPosition:"BOTTOM",championName:"Jinx",win:true},
    {teamId:200,teamPosition:"BOTTOM",championName:"Caitlyn",win:false}
  ]}
});
test("counts both perspectives and ignores duplicate match IDs",() => {
  const rows = aggregate([match(),match()],ids);
  assert.equal(rows.length,2);
  assert.deepEqual(rows.find(r => r.champion === "Jinx"),{patch:"16.24",champion:"Jinx",opponent:"Caitlyn",games:1,wins:1});
  assert.equal(rows.find(r => r.champion === "Caitlyn").wins,0);
});
test("excludes other queues, unknown champions and mirror matches",() => {
  const a = match(); a.info.queueId = 450;
  const b = match("EUW1_2"); b.info.participants[1].championName = "Unknown";
  const c = match("EUW1_3"); c.info.participants[1].championName = "Jinx";
  assert.deepEqual(aggregate([a,b,c],ids),[]);
});

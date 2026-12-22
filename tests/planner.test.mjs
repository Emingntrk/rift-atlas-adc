import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const read = name => readFileSync(new URL("../" + name,import.meta.url),"utf8");
const ctx = {window:{}};
for(const file of ["catalog.js","guides.js","atlas-names.js","atlas-planner.js"])
  runInNewContext(read(file),ctx,{filename:file});
const w = ctx.window, planner = w.AtlasPlanner, guides = w.ADC_GUIDES || w.ROLE_GUIDES;
const role = read("index.html").match(/data-role="([^"]+)"/)[1];

test("filters preserve recommended and complete catalogs",() => {
  assert.ok(guides.some(g => planner.matches(g,"recommended","")));
  assert.ok(guides.filter(g => planner.matches(g,"recommended","")).length < guides.length);
  assert.equal(guides.filter(g => planner.matches(g,"all","")).length,173);
  for(const [key] of planner.filters.slice(1,-1)){
    const count = guides.filter(g => planner.matches(g,key,"")).length;
    assert.ok(count > 0,key);
  }
  assert.ok(guides.some(g => planner.matches(g,"recommended",g.name)));
});

test("each guide has rune alternatives, situational items and full inventories",() => {
  for(const g of guides){
    const pages = planner.runePages(g,role), options = planner.options(g,role,null);
    assert.ok(pages.length >= 4,g.id);
    assert.ok(options.length >= 5,g.id);
    for(const page of pages){
      assert.equal(page.runes.length,8,g.id);
      for(const id of page.runes) assert.ok(w.ATLAS_RUNE_NAMES[id],g.id + " rune " + id);
    }
    for(const option of options) for(const id of option.items)
      assert.ok(w.ATLAS_ITEM_NAMES[id],g.id + " item " + id);
    const normal = planner.complete(g,role,null,null,"boots");
    const full = planner.complete(g,role,options.at(-1),null,role === "adc" ? "quest" : "sell");
    assert.equal(new Set(full).size,full.length,g.id);
    assert.equal(full.length,role === "adc" && g.boots ? 7 : 6,g.id);
    assert.ok(normal.length >= 5,g.id);
    for(const id of full) assert.ok(w.ATLAS_ITEM_NAMES[id],g.id + " item " + id);
  }
});

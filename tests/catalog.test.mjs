import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const read = name => readFileSync(new URL("../" + name,import.meta.url),"utf8");
function load(files){
  const context = {window:{}};
  for(const file of files) runInNewContext(read(file),context,{filename:file});
  return context.window;
}

test("every catalog champion has a complete guide",() => {
  const w = load(["catalog.js","guides.js","atlas-names.js"]);
  const guides = w.ADC_GUIDES || w.ROLE_GUIDES;
  const catalog = w.CHAMPION_CATALOG;
  assert.equal(catalog.length,173);
  assert.equal(guides.length,catalog.length);
  assert.equal(new Set(catalog.map(c => c.id)).size,catalog.length);
  assert.deepEqual([...guides.map(g => g.id)].sort(),[...catalog.map(c => c.id)].sort());
  for(const g of guides){
    assert.ok(g.name && g.description && g.style,g.id);
    assert.ok(g.start.length && g.core.length === 3 && g.runes.length === 8,g.id);
    assert.ok(g.options.length >= 3,g.id);
    assert.ok(["common","experimental"].includes(g.fit),g.id);
    for(const id of [...g.start,...g.core,g.boots,...g.options.flatMap(o => o.items)].filter(Boolean))
      assert.ok(w.ATLAS_ITEM_NAMES[id],"Missing item name " + id + " for " + g.id);
    for(const id of g.runes) assert.ok(w.ATLAS_RUNE_NAMES[id],"Missing rune name " + id + " for " + g.id);
  }
});

test("new champion templates work for all five roles",() => {
  const w = load(["atlas-guides.js"]);
  for(const role of ["adc","support","mid","jungle","top"]){
    const g = w.createAtlasGuide({id:"Example",name:"Example",tags:["Mage"]},role);
    assert.equal(g.id,"Example");
    assert.equal(g.fit,"unknown");
    assert.equal(g.runes.length,8);
    assert.equal(g.options.length,3);
    assert.equal(g.core.length,3);
  }
  assert.equal(w.createAtlasGuide({id:"Cassiopeia",name:"Cassiopeia",tags:["Mage"]},"mid").boots,null);
});

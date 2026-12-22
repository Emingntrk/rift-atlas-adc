import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = name => readFileSync(new URL("../" + name,import.meta.url),"utf8");
class MockElement {
  constructor(tag="div"){
    this.tag = tag; this.children = []; this.dataset = {}; this.style = {};
    this.attributes = {}; this.events = {}; this.className = ""; this._text = ""; this._value = "";
    this.classList = {add:name => {this.className += " " + name;}};
  }
  set textContent(v){this._text = String(v); this.children = [];}
  get textContent(){return this._text + this.children.map(c => c.textContent).join("");}
  set value(v){this._value = v;}
  get value(){return this._value;}
  get options(){return this.children;}
  get selectedOptions(){return this.children.filter(c => c.value === this.value);}
  append(...nodes){this.children.push(...nodes); if(this.tag === "select" && !this._value && this.children.length) this._value = this.children[0].value;}
  replaceChildren(...nodes){this.children = []; this._value = ""; this._text = ""; this.append(...nodes);}
  setAttribute(k,v){this.attributes[k] = v;}
  addEventListener(k,fn){(this.events[k] ||= []).push(fn);}
  click(){for(const fn of this.events.click || []) fn({target:this});}
  focus(){}
  animate(){}
  querySelectorAll(selector){
    const cls = selector.includes("scenario") ? "scenario" : selector.slice(1);
    const found = [];
    const visit = node => {for(const c of node.children){if(c.className.split(" ").includes(cls)) found.push(c); visit(c);}};
    visit(this); return found;
  }
}
test("all profiles render, expose matchup data and switch scenarios",() => {
  const elements = {};
  for(const m of read("index.html").matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)) elements[m[2]] = new MockElement(m[1]);
  const document = {getElementById:id => elements[id],createElement:tag => new MockElement(tag)};
  const context = {window:{},document,matchMedia:() => ({matches:true}),fetch:() => Promise.reject(Error("offline"))};
  context.document.currentScript = {dataset:{role:"adc"}};
  for(const file of ["guides.js","published.js","catalog.js","atlas-names.js","atlas-guides.js","atlas-bootstrap.js","atlas-planner.js","app.js"]) runInNewContext(read(file),context,{filename:file});
  assert.ok(elements["champion-grid"].children.length < 173);
  elements["class-filters"].children.find(b => b.textContent === "Tümü").click();
  const guides = context.window.ADC_GUIDES, snapshots = context.window.PUBLISHED_MATCHUPS;
  assert.equal(guides.length,173); assert.equal(snapshots.length,22);
  assert.equal(new Set(guides.map(g => g.id)).size,173);
  for(const g of guides){
    const snapshot = snapshots.find(p => p.champion === g.id.toLowerCase());
    if(snapshot) assert.ok(snapshot.matchups.every(m => m.rate >= 0 && m.rate <= 100 && m.games > 0));
    const button = elements["champion-grid"].children.find(b => b.dataset.id === g.id);
    assert.ok(button); button.click();
    assert.match(elements["guide-content"].textContent,new RegExp(g.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));
    assert.match(elements["match-result"].textContent,snapshot ? /kazanma oranı/ : /Veri bulunamadı/);
    const scenarios = elements["guide-content"].querySelectorAll(".scenario").filter(b => b.textContent === g.options.at(-1).label);
    assert.ok(scenarios.length >= 1); scenarios[scenarios.length-1].click();
    assert.match(elements["guide-content"].textContent,/Örnek eşya sırası/);
  }
});

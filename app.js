(() => {
  const atlasRole = "adc";
  const guides = window.ADC_GUIDES;
  const published = window.PUBLISHED_MATCHUPS || [];
  const $ = id => document.getElementById(id);
  const fitText = g => (g.fit === "common" ? "Yaygın rol" : g.fit === "experimental" ? "Rol dışı · Deneysel" : "Rol bilgisi bekleniyor") + " · " + (g.generated ? "Sınıf temelli öneri" : "Editoryal rehber");
  const fallbackItems = {...window.ATLAS_ITEM_NAMES,1054:"Doran’s Shield",1055:"Doran’s Blade",1056:"Doran’s Ring",1086:"Doran’s Bow",2003:"Health Potion",1036:"Long Sword",3070:"Tear of the Goddess",2523:"Hexoptics C44",3085:"Runaan’s Hurricane",3031:"Infinity Edge",3046:"Phantom Dancer",6676:"The Collector",3036:"Lord Dominik’s Regards",3033:"Mortal Reminder",6673:"Immortal Shieldbow",3026:"Guardian Angel",3153:"Blade of the Ruined King",3124:"Guinsoo’s Rageblade",3091:"Wit’s End",3078:"Trinity Force",3004:"Manamune",6694:"Serylda’s Grudge",3508:"Essence Reaver",6672:"Kraken Slayer",3072:"Bloodthirster",3006:"Berserker’s Greaves",3158:"Ionian Boots of Lucidity"};
  const fallbackRunes = {...window.ATLAS_RUNE_NAMES,8000:"Precision",8008:"Lethal Tempo",8009:"Presence of Mind",9103:"Legend: Bloodline",8017:"Cut Down",8300:"Inspiration",8345:"Biscuit Delivery",8347:"Cosmic Insight",8005:"Press the Attack",8021:"Fleet Footwork",9111:"Triumph",9104:"Legend: Alacrity",8014:"Coup de Grace",8400:"Resolve",8473:"Bone Plating",8444:"Second Wind",8010:"Conqueror",8299:"Last Stand",8451:"Revitalize",8369:"First Strike",8304:"Magical Footwear",8313:"Triple Tonic"};
  const state = {filter:"recommended",runePage:0,inventory:"",champion:"Jinx", hero:null, scenario:-1, starter:null, version:"16.24.1", items:null, runes:{}, samples:[], imported:false};
  const cdn = () => "https://ddragon.leagueoflegends.com/cdn/" + state.version;
  const champIcon = id => cdn() + "/img/champion/" + id + ".png";
  const image = (src,alt="") => {
    const el = document.createElement("img");
    el.src = src; el.alt = alt; el.loading = "lazy";
    el.addEventListener("error", () => {el.src = "assets/portrait.svg";}, {once:true});
    return el;
  };
  const element = (tag,cls,text) => {
    const el = document.createElement(tag);
    if(cls) el.className = cls;
    if(text !== undefined) el.textContent = text;
    return el;
  };
  const current = () => guides.find(g => g.id === state.champion);
  const normalize = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f’']/g,"").replace(/ı/g,"i");
  function renderFilters(){
    window.AtlasPlanner.filterBar($("class-filters"),state.filter,key => {
      state.filter = key; renderFilters(); renderChampions();
    });
  }
  function renderChampions(){
    const q = normalize($("search").value.trim());
    const list = guides.filter(g => window.AtlasPlanner.matches(g,state.filter,q));
    const grid = $("champion-grid"); grid.replaceChildren();
    list.forEach(g => {
      const b = element("button","champion"); b.type = "button";
      b.setAttribute("aria-pressed",String(g.id === state.champion));
      b.append(image(champIcon(g.id)),element("span","",g.name));
      b.addEventListener("click",() => {
        state.champion = g.id; state.scenario = -1; state.starter = null; state.runePage = 0; state.inventory = "";
        renderChampions(); renderGuide(); renderMatchControls();
        [...grid.children].find(el => el.dataset.id === g.id)?.focus({preventScroll:true});
      });
      b.dataset.id = g.id; b.dataset.fit = g.fit;
      grid.append(b);
    });
    $("search-empty").hidden = list.length > 0;
    $("roster-count").textContent = list.length + " / " + guides.length + " şampiyon";
  }
  function itemName(id){return state.items?.[id]?.name || fallbackItems[id] || ("Eşya #" + id);}
  function itemList(ids, ordered=false){
    const list = element("div","item-list");
    ids.filter(Boolean).forEach((id,index) => {
      const item = state.items?.[id];
      const unavailable = state.items && (!item || item.maps?.["11"] === false || item.gold?.purchasable === false);
      const box = element("div","item");
      if(ordered) box.append(element("b","item-step",String(index+1)));
      box.append(image(cdn() + "/img/item/" + id + ".png"),element("span","",itemName(id) + (unavailable ? " · Yamadan kaldırılmış olabilir" : "")));
      list.append(box);
    });
    return list;
  }
  function block(title,child){
    const b = element("div","guide-block");
    b.append(element("h4","subhead",title),child); return b;
  }
  function renderGuide(){
    const g = current(), host = $("guide-content"); host.replaceChildren();
    $("hero-art").style.backgroundImage = 'url("https://ddragon.leagueoflegends.com/cdn/img/champion/splash/' + g.id + '_0.jpg"), url("assets/atlas.svg")';
    if(state.hero !== g.id && !matchMedia("(prefers-reduced-motion: reduce)").matches){
      $("hero-art").animate([{opacity:.4,transform:"scale(1.015)"},{opacity:1,transform:"scale(1)"}],{duration:450,easing:"ease-out"});
    }
    state.hero = g.id;
    $("hero-name").textContent = g.name;
    const head = element("div","guide-head");
    const intro = element("div"); intro.append(element("h3","",g.name),element("p","",g.style),element("p","fit-label",fitText(g)));
    head.append(image(champIcon(g.id)),intro);
    const body = element("div","guide-body enter");
    const desc = element("p","reason",g.description); desc.style.marginTop = "0"; desc.style.marginBottom = "22px";
    const starter = element("div");
    const canChooseStart = [1055,1086].includes(g.start[0]);
    if(canChooseStart){
      const choices = [
        {label:"Dengeli",items:[1055,2003],note:"Can ve saldırı gücüyle dengeli bir başlangıç."},
        {label:"Saldırı hızı",items:[1086,2003,2003],note:"Saldırı hızını öne çıkarır. Ek can sağlamaz."},
        {label:"Dürtme baskısı",items:[1054,2003],note:"Sık dürtme hasarı aldığın koridorlarda dayanıklılığı destekler."}
      ];
      const defaultIndex = g.start[0] === 1086 ? 1 : 0;
      const selected = state.starter ?? defaultIndex;
      const tabs = element("div","scenarios");
      choices.forEach((choice,i) => {
        const b = element("button","scenario",choice.label); b.type = "button";
        b.setAttribute("aria-pressed",String(i === selected));
        b.addEventListener("click",() => {
          state.starter = i; renderGuide();
          host.querySelectorAll(".starter-tabs .scenario")[i]?.focus({preventScroll:true});
        });
        tabs.append(b);
      });
      tabs.classList.add("starter-tabs");
      starter.append(tabs,itemList(choices[selected].items),element("p","reason",choices[selected].note));
    } else starter.append(itemList(g.start));
    body.append(desc,block("Başlangıç eşyaları",starter),block("Çekirdek dizilim",itemList([g.core[0],g.boots,...g.core.slice(1)],true)));
    const options = window.AtlasPlanner.options(g,atlasRole,state.items);
    const scenario = element("div");
    const buttons = element("div","scenarios");
    ["Standart",...options.map(o => o.label)].forEach((label,i) => {
      const b = element("button","scenario",label); b.type = "button";
      b.setAttribute("aria-pressed",String(state.scenario === i-1));
      b.addEventListener("click",() => {
        state.scenario = i-1; renderGuide();
        host.querySelectorAll(".scenario")[i]?.focus({preventScroll:true});
      });
      buttons.append(b);
    });
    scenario.append(buttons);
    if(state.scenario < 0){
      scenario.append(element("p","reason","Çekirdek dizilimi temel al. Sonraki eşyalar için rakip takımın hasarını ve dayanıklılığını değerlendir."));
    } else {
      const option = options[state.scenario];
      const detail = element("div","enter");
      detail.append(element("p","muted","Duruma göre değerlendirilecek alternatifler"),itemList(option.items),element("p","reason",option.reason));
      const example = [...new Set([g.core[0],g.boots,g.core[1],option.items[0],g.core[2]])];
      detail.append(element("p","example-label","Örnek eşya sırası"),itemList(example,true));
      scenario.append(detail);
    }
    body.append(block("Durumsal eşyalar",scenario));
    const inventory = element("div");
    window.AtlasPlanner.inventory(inventory,g,atlasRole,state,options[state.scenario],state.items,itemList,renderGuide);
    body.append(block("Geç oyun envanteri",inventory));
    const runeInfo = element("div"), runeTabs = element("div","scenarios");
    const pages = window.AtlasPlanner.runePages(g,atlasRole), page = pages[state.runePage] || pages[0];
    pages.forEach((p,i) => {
      const b = element("button","rune-tab",p.label); b.type = "button";
      b.setAttribute("aria-pressed",String(i === state.runePage));
      b.addEventListener("click",() => {state.runePage = i; renderGuide();}); runeTabs.append(b);
    });
    runeInfo.append(runeTabs);
    function runeGroup(label,ids){
      const group = element("div","rune-group"), row = element("div","rune-row");
      ids.forEach(id => {
        const r = state.runes[id], chip = element("span","rune");
        if(r?.icon) chip.append(image("https://ddragon.leagueoflegends.com/cdn/img/" + r.icon));
        chip.append(element("span","",r?.name || window.ATLAS_RUNE_NAMES[id] || "Rün #" + id)); row.append(chip);
      });
      group.append(element("p","example-label",label),row); return group;
    }
    runeInfo.append(runeGroup("Ana yol",page.runes.slice(0,5)),runeGroup("İkincil yol",page.runes.slice(5)),element("p","reason",page.reason));
        body.append(block("Önerilen rünler",runeInfo));
    host.append(head,body);
  }
  function validSamples(data){
    if(!data || data.schema !== 1 || !Array.isArray(data.samples)) throw new Error("Geçersiz veri biçimi.");
    const ids = new Set(guides.map(g => g.id));
    if(!data.samples.every(s => s && ids.has(s.champion) && ids.has(s.opponent) && s.champion !== s.opponent && /^\d+\.\d+$/.test(s.patch) && Number.isSafeInteger(s.games) && s.games > 0 && Number.isSafeInteger(s.wins) && s.wins >= 0 && s.wins <= s.games)) throw new Error("Geçersiz eşleşme kaydı.");
    const keys = data.samples.map(s => [s.patch,s.champion,s.opponent].join("|"));
    if(new Set(keys).size !== keys.length) throw new Error("Tekrarlanan eşleşme kaydı.");
    return data.samples;
  }
  function renderMatchControls(){
    $("match-champion").textContent = current().name + " · Rakip eşleşmeleri";
    const opponent = $("opponent"), old = opponent.value;
    opponent.replaceChildren();
    const snapshot = published.find(p => p.champion === state.champion.toLowerCase());
    const choices = new Map();
    if(snapshot) snapshot.matchups.forEach(m => {
      const known = guides.find(g => normalize(g.name) === normalize(m.opponent));
      if(known?.id === state.champion) return;
      choices.set(normalize(m.opponent),{name:known?.name || m.opponent,value:known?.id || "external:" + m.opponent});
    });
    guides.filter(g => g.id !== state.champion).forEach(g => {
      if(!choices.has(normalize(g.name))) choices.set(normalize(g.name),{name:g.name,value:g.id});
    });
    choices.forEach(c => {
      const o = element("option","",c.name); o.value = c.value; opponent.append(o);
    });
    if([...opponent.options].some(o => o.value === old)) opponent.value = old;
    if(snapshot && !snapshot.matchups.some(m => normalize(m.opponent) === normalize(opponent.selectedOptions[0]?.textContent || ""))){
      const first = choices.get(normalize(snapshot.matchups[0].opponent));
      if(first) opponent.value = first.value;
    }
    const patches = [...new Set(state.samples.filter(s => s.champion === state.champion).map(s => s.patch))].sort((a,b) => b.localeCompare(a,undefined,{numeric:true}));
    const select = $("match-patch"); const previous = select.value; select.replaceChildren();
    if(snapshot){const o = element("option","","LUM.GG · " + snapshot.patch); o.value = "published"; select.append(o);}
    patches.forEach(p => {const o = element("option","","Yüklenen veri · " + p); o.value = "local:" + p; select.append(o);});
    if(!select.options.length){const o = element("option","","Veri yok"); o.value = ""; select.append(o);}
    if([...select.options].some(o => o.value === previous)) select.value = previous;
    renderMatch();
  }
  function renderMatch(){
    window.AtlasPlanner.portraits($("match-portraits"),current(),$("opponent"),guides,state.version);
    const opponent = $("opponent").value, source = $("match-patch").value;
    const result = $("match-result"); result.replaceChildren();
    if(source === "published"){
      const snapshot = published.find(p => p.champion === state.champion.toLowerCase());
      const name = $("opponent").selectedOptions[0]?.textContent || "";
      const row = snapshot?.matchups.find(m => normalize(m.opponent) === normalize(name));
      if(row){
        const rate = row.rate.toLocaleString("tr-TR",{maximumFractionDigits:1});
        const link = element("a","source-link","Kaynağı aç ↗");
        link.href = snapshot.source; link.target = "_blank"; link.rel = "noopener noreferrer";
        result.append(element("strong","","%" + rate + " kazanma oranı"),element("p","muted","LUM.GG · Yama " + snapshot.patch + " · Ranked Solo/Duo · Emerald+ · " + row.games.toLocaleString("tr-TR") + " maç."),rateBar(row.rate),link);
        renderPicks(snapshot,source);
        return;
      }
    }
    const patch = source.startsWith("local:") ? source.slice(6) : "";
    const row = state.samples.find(s => s.champion === state.champion && s.opponent === opponent && s.patch === patch);
    if(!row){
      result.append(element("strong","","Veri bulunamadı"),element("p","muted","Bu seçim için kayıt yok. Başka bir rakip veya kaynak seçebilirsin."));
      const link = element("a","source-link","LUM.GG eşleşmelerini kontrol et ↗");
      link.href = "https://lum.gg/lol/champions/" + state.champion.toLowerCase() + "/counters/adc"; link.target = "_blank"; link.rel = "noopener noreferrer"; result.append(link);
      renderPicks(published.find(p => p.champion === state.champion.toLowerCase()),source);
      return;
    }
    const rate = (100 * row.wins / row.games).toLocaleString("tr-TR",{maximumFractionDigits:1});
    result.append(element("strong","","%" + rate + " kazanma oranı"),element("p","muted",row.wins + " galibiyet / " + row.games + " maç · Yama " + patch + (row.games < 30 ? " · Küçük örneklem" : "") + ". Yalnızca yüklenen maçları kapsar."),rateBar(100 * row.wins / row.games));
    renderPicks(null,source);
  }
  function rateBar(rate){
    const bar = element("div","rate-bar"); bar.setAttribute("aria-hidden","true");
    const fill = element("span"); fill.style.width = rate + "%"; bar.append(fill); return bar;
  }
  function renderPicks(snapshot,source){
    const host = $("match-picks"); host.replaceChildren();
    let rows = [];
    if(source === "published" && snapshot) rows = [...snapshot.matchups].sort((a,b) => b.games-a.games).slice(0,6);
    else if(source.startsWith("local:")) rows = state.samples.filter(s => s.champion === state.champion && s.patch === source.slice(6)).sort((a,b) => b.games-a.games).slice(0,6).map(s => ({opponent:guides.find(g => g.id === s.opponent).name,rate:100*s.wins/s.games}));
    rows.forEach(row => {
      const b = element("button","match-pick"); b.type = "button";
      b.append(element("span","",row.opponent),element("b","","%" + row.rate.toLocaleString("tr-TR",{maximumFractionDigits:1})));
      b.addEventListener("click",() => {
        const option = [...$("opponent").options].find(o => normalize(o.textContent) === normalize(row.opponent));
        if(option){$("opponent").value = option.value; renderMatch();}
      });
      host.append(b);
    });
  }
  $("search").addEventListener("input",renderChampions);
  $("opponent").addEventListener("change",renderMatch);
  $("match-patch").addEventListener("change",renderMatch);
  $("import-file").addEventListener("change",async e => {
    const file = e.target.files[0]; if(!file) return;
    try {
      state.samples = validSamples(JSON.parse(await file.text())); state.imported = true;
      $("import-status").textContent = "Dosya yüklendi · " + state.samples.length + " eşleşme";
      renderMatchControls();
      const first = state.samples.find(s => s.champion === state.champion);
      if(first){$("match-patch").value = "local:" + first.patch; $("opponent").value = first.opponent; renderMatch();}
    } catch(err){$("import-status").textContent = err.message || "Dosya okunamadı.";}
    e.target.value = "";
  });
  renderFilters(); renderChampions(); renderGuide(); renderMatchControls();
  window.addEventListener?.("roster:updated",renderChampions);
  async function loadRiotData(){
    try {
      const versions = await fetch("https://ddragon.leagueoflegends.com/api/versions.json").then(r => {if(!r.ok) throw Error(); return r.json();});
      if(!Array.isArray(versions) || !versions.length) throw Error();
      state.version = versions[0];
      $("patch-label").textContent = "Yama " + state.version;
      const base = cdn() + "/data/tr_TR/";
      const [items,runes] = await Promise.all(["item.json","runesReforged.json"].map(p => fetch(base+p).then(r => {if(!r.ok) throw Error(); return r.json();})));
      state.items = items.data;
      runes.forEach(tree => {
        state.runes[tree.id] = tree;
        tree.slots.forEach(slot => slot.runes.forEach(r => {state.runes[r.id] = r;}));
      });
      renderChampions(); renderGuide();
    } catch(e){$("patch-label").textContent = "Yama " + state.version + " · sınırlı veri";}
  }
  async function loadSamples(){
    try {
      const response = await fetch("data/matchups.json"); if(!response.ok) return;
      const samples = validSamples(await response.json());
      if(!state.imported){state.samples = samples; renderMatchControls();}
    } catch(e){}
  }
  loadRiotData(); loadSamples();
})();

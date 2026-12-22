(() => {
  const filters = [
    ["recommended","Önerilen"],["Tank","Tank"],["Mage","Büyücü"],
    ["Assassin","Suikastçi"],["Support","Destek"],["Marksman","Nişancı"],
    ["Fighter","Dövüşçü"],["all","Tümü"]
  ];
  const catalog = new Map(window.CHAMPION_CATALOG.map(c => [c.id,c]));
  const tags = g => catalog.get(g.id)?.tags || g.tags || [];
  const normalize = s => String(s).toLocaleLowerCase("tr").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]/g,"");
  function matches(g,filter,query){
    if(query && !normalize(g.name + " " + g.id).includes(normalize(query))) return false;
    if(filter === "recommended") return !!query || g.fit === "common" || g.fit === "unknown";
    return filter === "all" || tags(g).includes(filter);
  }
  const has = (ids,values) => ids.some(id => values.includes(id));
  function kind(g,role){
    const c = g.core, t = tags(g);
    if(has(c,[6617,6616,3504,6620,3107])) return "enchant";
    if(has(c,[3068,6664,6665,3075,3110,3190,3109,3050,6662]) ||
      (t.includes("Tank") && !has(c,[3031,3078,3074,6631,3153,4633,3115,3089]))) return "tank";
    if(has(c,[3115,3124]) && has(c,[6653,3089,4645,3116])) return "apOnhit";
    if(has(c,[4633,3115,6653]) && !t.includes("Mage")) return "apFighter";
    if(has(c,[6655,2503,3118,3100,3152,3089,4645,6653,6657,3116])) return "mage";
    if(has(c,[3153,3124,6672]) && !has(c,[3031,3508])) return "onhit";
    if(t.includes("Marksman") || has(c,[3031,3085,3508,2523])) return "crit";
    if(has(c,[3142,6698,6692,6694,6676]) || t.includes("Assassin")) return "assassin";
    return "fighter";
  }
  const pages = {
    tempo:[8000,8008,8009,9103,8017,8400,8473,8451],
    pta:[8000,8005,9111,9104,8017,8400,8473,8451],
    fleet:[8000,8021,8009,9103,8017,8400,8444,8451],
    conqueror:[8000,8010,9111,9104,8299,8400,8473,8451],
    grasp:[8400,8437,8446,8473,8451,8300,8345,8347],
    after:[8400,8439,8463,8473,8451,8300,8345,8347],
    guardian:[8400,8465,8463,8473,8451,8300,8345,8347],
    comet:[8200,8229,8226,8210,8237,8300,8345,8347],
    aery:[8200,8214,8226,8210,8237,8400,8473,8451],
    phase:[8200,8230,8226,8210,8236,8300,8304,8347],
    electro:[8100,8112,8139,8140,8106,8200,8226,8210],
    harvest:[8100,8128,8139,8140,8106,8200,8210,8236],
    first:[8300,8369,8304,8313,8347,8200,8210,8236]
  };
  const alternatives = {
    crit:[["tempo","Sürekli saldırı"],["pta","Kısa takas"],["fleet","Koridor dayanıklılığı"],["first","Yetenek ve ekonomi"]],
    onhit:[["tempo","Vuruş etkisi"],["pta","Kısa takas"],["fleet","Koridor dayanıklılığı"],["conqueror","Uzayan çatışma"]],
    assassin:[["electro","Ani hasar"],["first","Ekonomi"],["conqueror","Uzayan çatışma"],["harvest","Skor odaklı"]],
    fighter:[["conqueror","Uzayan takas"],["grasp","Koridor takası"],["pta","Kısa takas"],["fleet","Dayanıklılık"]],
    tank:[["grasp","Koridor dayanıklılığı"],["after","Giriş ve kontrol"],["guardian","Takımı koruma"],["conqueror","Uzayan takas"]],
    enchant:[["aery","Güçlendirme"],["guardian","Koruma"],["comet","Dürtme"],["first","Ekonomi"]],
    mage:[["comet","Dürtme"],["aery","Sürekli baskı"],["electro","Ani hasar"],["phase","Hareket"]],
    apOnhit:[["tempo","Sürekli saldırı"],["conqueror","Uzayan çatışma"],["pta","Kısa takas"],["fleet","Dayanıklılık"]],
    apFighter:[["conqueror","Uzayan çatışma"],["grasp","Koridor takası"],["phase","Hareket"],["electro","Ani hasar"]]
  };
  function runePages(g,role){
    const result = [{label:"Ana öneri",runes:g.runes,reason:"Şampiyonun temel dizilimiyle uyumlu başlangıç sayfası."}];
    for(const [key,label] of alternatives[kind(g,role)]){
      const runes = pages[key];
      if(result.some(p => p.runes[1] === runes[1])) continue;
      result.push({label,runes,reason:"Bu sayfayı " + label.toLocaleLowerCase("tr") + " ihtiyacına göre değerlendir."});
    }
    return result;
  }
  const pools = {
    crit:[3036,3033,6673,3026,3072,3046,3085,3091,3153,6676,6694],
    onhit:[3153,3124,3091,3046,3036,3033,6673,3026,3072,6672],
    assassin:[6694,3071,3026,6333,3142,6698,6692,3072,3153],
    fighter:[6333,3065,3053,3071,3153,3074,3078,3047,3111,6665],
    tank:[3068,6664,3065,3110,6665,3075,3190,3109,3102,3083],
    enchant:[3107,6617,6616,3504,3222,3190,4005,6620,3109],
    mage:[3135,4645,3157,3102,6653,4633,3089,3116,3100,3165,6655,2503],
    apOnhit:[3115,6653,3089,4645,3157,3135,3124,4633,3100],
    apFighter:[4633,6653,3115,3157,3065,3102,3089,3135,3116]
  };
  const situations = {
    crit:[[3036,"Yüksek zırh","Zırhlı hedeflere karşı yüzde zırh delme."],[3033,"Yüksek iyileşme","Rakibin iyileşmesi belirleyiciyse ağır yara."],[6673,"Ani hasar","Kısa hasar pencerelerinde kalkan."],[3091,"Büyü hasarı","Büyü hasarına karşı direnç."],[3072,"Uzun savaş","Hasar verirken can yenileme."],[3026,"Geç oyun güvenliği","Ölüm riskinin yüksek olduğu savaşlar."]],
    onhit:[[3153,"Yüksek can","Can miktarı yüksek hedeflere karşı vuruş etkisi."],[3124,"Vuruş etkisi","Sık saldırılarda vuruş etkilerini güçlendir."],[3091,"Büyü hasarı","Büyü hasarına karşı direnç."],[3033,"Yüksek iyileşme","Rakibin iyileşmesine karşı ağır yara."],[6673,"Ani hasar","Kalkanla hasar verme süreni uzat."],[3026,"Geç oyun güvenliği","Ölüm riskinin yüksek olduğu savaşlar."],[3072,"Can yenileme","Saldırılarla can yenileyerek savaşta kal."],[3036,"Fiziksel zırh delme","Fiziksel hasar payın yüksekse zırh delmeyi değerlendir."]],
    assassin:[[6694,"Yüksek zırh","Yüzde zırh delme ile zırhlı hedefleri değerlendir."],[3071,"Uzayan fiziksel savaş","Zırh azaltma ve dayanıklılık."],[6333,"Fiziksel hasar","Fiziksel hasara karşı korunma."],[3026,"Geç oyun güvenliği","Giriş sonrası hayatta kalma şansı."],[3142,"Harita baskısı","Hareket ve kısa hasar pencereleri."],[3072,"Süreklilik","Can çalma ihtiyacını değerlendir."]],
    fighter:[[6333,"Fiziksel hasar","Fiziksel hasara karşı dayanıklılık."],[3065,"Büyü hasarı","Büyü direnci ve iyileştirme uyumu."],[3053,"Ani hasar","Kalkan ve can ile girişlerde dayanıklılık."],[3071,"Zırhlı hedef","Fiziksel hasarla zırh azaltma."],[3153,"Yüksek can","Saldırı tabanlı dizilimlerde cana bağlı hasar."],[3074,"Dalga temizliği","Yan koridorda dalga ve can yenileme."]],
    tank:[[3068,"Fiziksel hasar","Zırh ve yakın mesafe dayanıklılığı."],[6664,"Büyü hasarı","Büyü direnci ve dalga temizliği."],[3110,"Saldırı hızı","Sık saldırılara karşı zırh."],[3065,"İyileştirme","Büyü direnci ve iyileştirme uyumu."],[3075,"Yüksek iyileşme","Uygun saldırılarda ağır yara etkisi."],[6665,"Uzayan takım savaşı","İki hasar türüne karşı direnç."]],
    enchant:[[3107,"Takım koruması","Takım genelinde iyileştirme."],[3504,"Saldırı taşıyıcısı","Saldırı hızı kullanan takım arkadaşlarını güçlendir."],[6616,"Büyü taşıyıcısı","Büyü hasarı kullanan takım arkadaşlarını güçlendir."],[3222,"Kontrol baskısı","Arındırılabilir kontrol etkilerine karşı koruma."],[3190,"Alan hasarı","Takım kalkanı ile ani hasarı karşıla."],[6620,"Dürtme ve iyileştirme","Hasar ve iyileştirme döngülerini değerlendir."]],
    mage:[[3135,"Büyü direnci","Yüksek büyü direncine karşı yüzde delme."],[4645,"Düşük canlı hedef","Ani büyü hasarı ve düz delme."],[3157,"Fiziksel giriş","Zırh ve etkin korunma."],[3102,"Kontrol baskısı","Önemli büyülere karşı kalkan."],[6653,"Yüksek can","Uzayan çatışmalarda sürekli büyü hasarı."],[3165,"Yüksek iyileşme","Rakip iyileşmesi baskınsa ağır yara."]],
    apOnhit:[[3115,"Sürekli saldırı","Saldırı tabanlı büyü hasarı."],[6653,"Yüksek can","Uzayan savaşlarda sürekli hasar."],[3157,"Fiziksel giriş","Zırh ve etkin korunma."],[3135,"Büyü direnci","Yüksek büyü direncine karşı delme."],[4645,"Düşük canlı hedef","Ani büyü hasarını güçlendir."],[4633,"Uzayan çatışma","Yakın mesafede sürekli hasarı değerlendir."]],
    apFighter:[[4633,"Uzayan çatışma","Yakın mesafede sürekli büyü hasarı."],[6653,"Yüksek can","Canı yüksek hedeflere karşı hasar."],[3157,"Fiziksel giriş","Zırh ve etkin korunma."],[3065,"Büyü hasarı","Büyü direnci ve iyileştirme uyumu."],[3135,"Büyü direnci","Yüksek büyü direncine karşı delme."],[3102,"Kontrol baskısı","Önemli büyülere karşı kalkan."]]
  };
  function available(id,items){
    if(!items) return true;
    const item = items[id];
    return !!item && item.maps?.["11"] !== false && item.gold?.purchasable !== false;
  }
  function options(g,role,items){
    const k = kind(g,role), result = g.options.map(o => ({...o,items:o.items.slice()}));
    const used = new Set([...g.core,g.boots]);
    for(const [id,label,reason] of situations[k]){
      if(used.has(id) || !available(id,items) || result.some(o => o.label === label)) continue;
      result.push({label,items:[id],reason}); used.add(id);
    }
    return result;
  }
  function conflict(a,b){
    const groups = [[3036,3033,6694],[6673,3053],[3078,3100],[3068,6664]];
    return groups.some(group => group.includes(a) && group.includes(b));
  }
  function complete(g,role,option,items,mode){
    const k = kind(g,role), result = [];
    const add = (id,core=false) => {
      if(!id || id === g.boots || result.includes(id) || (!core && !available(id,items)) || result.some(x => conflict(x,id))) return;
      result.push(id);
    };
    g.core.forEach(id => add(id,true));
    if(option) add(option.items.find(id => !result.includes(id) && available(id,items)));
    const target = mode === "sell" || mode === "quest" || !g.boots ? 6 : 5;
    for(const id of pools[k]){if(result.length >= target) break; add(id);}
    return [...result.slice(0,target),...(mode === "sell" ? [] : [g.boots])].filter(Boolean);
  }
  function filterBar(host,active,select){
    host.replaceChildren();
    for(const [key,label] of filters){
      const b = document.createElement("button"); b.type = "button"; b.className = "scenario class-filter";
      b.textContent = label; b.setAttribute("aria-pressed",String(key === active));
      b.addEventListener("click",() => select(key)); host.append(b);
    }
  }
  function inventory(host,g,role,state,option,items,renderItems,refresh){
    const modes = !g.boots ? [["noBoots","Çizmesiz"]] : role === "adc" ?
      [["quest","Görev tamamlandı"],["boots","Normal yuvalar"],["sell","Ayakkabıyı sat"]] :
      [["boots","Ayakkabılı"],["sell","Ayakkabıyı sat"]];
    const selected = state.inventory || modes[0][0];
    const tabs = document.createElement("div"); tabs.className = "scenarios inventory-tabs";
    for(const [key,label] of modes){
      const b = document.createElement("button"); b.type = "button"; b.className = "scenario";
      b.textContent = label; b.setAttribute("aria-pressed",String(selected === key));
      b.addEventListener("click",() => {state.inventory = key; refresh();}); tabs.append(b);
    }
    const note = document.createElement("p"); note.className = "reason";
    note.textContent = selected === "quest" ? "ADC görevi tamamlandığında ayakkabı görev yuvasına taşınır. Altı eşya ve ayakkabı kullanılabilir." :
      selected === "sell" ? "Ayakkabıyı satıp altıncı eşyayı alabilirsin. Hareket hızı kaybını dikkate al." :
      selected === "noBoots" ? "Bu şampiyon ayakkabı satın alamaz." : "Altı normal yuvadan biri ayakkabıya ayrılır.";
    host.append(tabs,renderItems(complete(g,role,option,items,selected),true),note);
  }
  function portraits(host,champion,opponent,guides,version){
    host.replaceChildren();
    const enemy = guides.find(g => g.id === opponent.value) ||
      guides.find(g => normalize(g.name) === normalize(opponent.selectedOptions?.[0]?.textContent || ""));
    function portrait(g,label,name){
      const box = document.createElement("div"); box.className = "match-portrait";
      const img = document.createElement("img"); img.alt = ""; img.src = g ?
        "https://ddragon.leagueoflegends.com/cdn/" + version + "/img/champion/" + g.id + ".png" : "assets/portrait.svg";
      img.addEventListener("error",() => {img.src = "assets/portrait.svg";},{once:true});
      const title = document.createElement("strong"); title.textContent = name || "Rakip";
      const caption = document.createElement("small"); caption.textContent = label;
      box.append(img,title,caption); return box;
    }
    const vs = document.createElement("span"); vs.className = "match-vs"; vs.textContent = "VS";
    host.append(portrait(champion,"Seçilen",champion.name),vs,
      portrait(enemy,"Rakip",enemy?.name || opponent.selectedOptions?.[0]?.textContent));
  }
  Object.assign(window.ATLAS_ITEM_NAMES,{3075:"Thornmail",3083:"Warmog’s Armor",3165:"Morellonomicon",6662:"Iceborn Gauntlet"});
  Object.assign(window.ATLAS_RUNE_NAMES,{8128:"Dark Harvest",8230:"Phase Rush"});
  window.AtlasPlanner = {filters,matches,runePages,options,complete,portraits,filterBar,inventory};
})();

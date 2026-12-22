(() => {
  const role = document.currentScript.dataset.role;
  const guides = window.ADC_GUIDES || window.ROLE_GUIDES;
  const roleNames = {Top:"top",Jungler:"jungle",Mid:"mid",Bottom:"adc",Support:"support"};
  const catalog = window.CHAMPION_CATALOG;
  const ids = new Set(guides.map(g => g.id));
  function addChampion(c){
    if(!c || !c.id || ids.has(c.id)) return false;
    guides.push({...window.createAtlasGuide(c,role),tags:c.tags});
    ids.add(c.id);
    return true;
  }
  catalog.forEach(addChampion);
  async function refresh(){
    try {
      const versions = await fetch("https://ddragon.leagueoflegends.com/api/versions.json").then(r => {
        if(!r.ok) throw Error();
        return r.json();
      });
      if(!Array.isArray(versions) || !versions.length) return;
      const data = await fetch("https://ddragon.leagueoflegends.com/cdn/" + versions[0] + "/data/en_US/champion.json").then(r => {
        if(!r.ok) throw Error();
        return r.json();
      });
      let changed = false;
      for(const c of Object.values(data.data || {})){
        changed = addChampion({id:c.id,name:c.name,tags:c.tags}) || changed;
      }
      if(changed) window.dispatchEvent(new Event("roster:updated"));
    } catch(e){}
  }
  refresh();
})();

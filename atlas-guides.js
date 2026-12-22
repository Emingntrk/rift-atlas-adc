(() => {
  const runes = {
    after:[8400,8439,8463,8473,8451,8300,8345,8347],
    enchant:[8200,8214,8226,8210,8237,8400,8473,8451],
    comet:[8200,8229,8226,8210,8237,8300,8345,8347],
    electro:[8100,8112,8139,8140,8106,8200,8226,8210],
    conq:[8000,8010,9111,9104,8299,8400,8473,8451],
    tempo:[8000,8008,8009,9103,8017,8400,8473,8451],
    fleet:[8000,8021,8009,9103,8017,8400,8444,8451],
    grasp:[8400,8437,8446,8473,8451,8300,8345,8347]
  };
  const variants = {
    tank:[
      ["Fiziksel hasar",[3068,3110],"Zırhı rakibin fiziksel hasarına ve saldırı hızına göre seç."],
      ["Büyü hasarı",[6664,3065],"Büyü direnci ihtiyacına göre dayanıklılığı artır."],
      ["Takım savaşı",[6665,3190],"Takım savaşında direnç ve takım korumasını değerlendir."]],
    enchant:[
      ["Taşıyıcıyı koru",[3107,6620],"İyileştirme ve kalkan ihtiyacına göre seç."],
      ["Saldırı hızı",[3504,6616],"Güçlendirmeleri takım arkadaşlarının hasar türüne göre seç."],
      ["Kontrol baskısı",[3222,3190],"Kritik kontrol ve ani hasara karşı takım korumasını değerlendir."]],
    mage:[
      ["Büyü direnci",[3135,4645],"Yüksek büyü direncine karşı yüzde delmeyi değerlendir."],
      ["Ani hasar",[3157,3102],"Rakibin hasar türüne göre zırh veya büyü kalkanı seç."],
      ["Uzayan çatışma",[6653,4633],"Dayanıklı hedeflere karşı sürekli hasarı değerlendir."]],
    apFighter:[
      ["Fiziksel hasar",[3157,3068],"Fiziksel baskıya karşı zırh seçeneğini değerlendir."],
      ["Büyü hasarı",[3065,3102],"Büyü hasarı ve kontrol baskısına göre direnç seç."],
      ["Uzayan çatışma",[4633,6653],"Uzayan çatışmalarda sürekli hasarı değerlendir."]],
    assassin:[
      ["Zırhlı rakip",[6694,3071],"Rakibin zırhına göre delme veya azaltma seç."],
      ["Hayatta kalma",[3026,6333],"Giriş sonrası korunmak için hasar türüne uygun eşya seç."],
      ["Harita baskısı",[3142,6698],"Hareket ve dalga temizleme ihtiyacını değerlendir."]],
    fighter:[
      ["Fiziksel hasar",[6333,3047],"Fiziksel hasar baskısına göre zırh seç."],
      ["Büyü hasarı",[3065,3111],"Büyü hasarı ve kontrol etkilerine karşı direnç seç."],
      ["Dayanıklı rakip",[3071,3153],"Zırh azaltma ve cana bağlı hasar seçeneklerini değerlendir."]],
    marksman:[
      ["Zırhlı rakip",[3036,3033],"Yüksek zırha karşı delme, yoğun iyileşmeye karşı ağır yara değerlendir."],
      ["Ani hasar",[6673,3026],"Tehdit türüne göre kalkan veya savunma seç."],
      ["Büyü hasarı",[3091,3111],"Büyü hasarı baskınsa direnç ihtiyacını değerlendir."]],
    onhit:[
      ["Dayanıklı rakip",[3153,3124],"Vuruş etkilerini ve rakibin can miktarını değerlendir."],
      ["Ani hasar",[6673,3026],"Hasar fırsatı bulabilmek için savunma seç."],
      ["Büyü hasarı",[3091,3111],"Büyü hasarı ve kontrol baskısına karşı direnç değerlendir."]]
  };
  const sets = {
    enchant:"Janna Lulu Nami Soraka Sona Milio Yuumi Renata Karma Seraphine Zilean Ivern",
    apFighter:"Gwen Mordekaiser Sylas Swain Volibear",
    apOnhit:"Teemo Kayle",
    marksman:"Yasuo Yone",
    apAssassin:"Akali Ekko Evelynn Fizz Katarina Kassadin Leblanc Diana Elise",
    assassin:"Kayn Khazix Naafiri Qiyana Rengar Talon Zed Shaco Pyke",
    onhit:"KogMaw Vayne Varus Kalista Twitch MasterYi",
    tank:"Alistar Blitzcrank Braum Leona Malphite Sion Ornn Nautilus Rell Sejuani Amumu Rammus Zac Maokai Shen Thresh TahmKench Galio Chogath Skarner",
    mage:"Annie Ahri Anivia AurelionSol Azir Cassiopeia Hwei Lissandra Lux Malzahar Mel Orianna Syndra Veigar Viktor Xerath Zoe"
  };
  const classes = new Map();
  Object.entries(sets).forEach(([kind,ids]) => ids.split(" ").forEach(id => classes.set(id,kind)));
  function archetype(c){
    if(classes.has(c.id)) return classes.get(c.id);
    const t = c.tags || [];
    if(t.includes("Marksman")) return "marksman";
    if(t.includes("Assassin")) return "assassin";
    if(t.includes("Tank")) return "tank";
    if(t.includes("Mage")) return "mage";
    return "fighter";
  }
  const labels = {
    tank:"Tank · Dayanıklılık",enchant:"Destek · Güçlendirme",mage:"Büyü · Yetenek",
    apFighter:"Büyü · Yakın dövüş",assassin:"Fiziksel · Hareket",
    fighter:"Dövüşçü · Süreklilik",marksman:"Menzil · Kritik",onhit:"Vuruş etkisi · Süreklilik",
    apOnhit:"Büyü · Vuruş etkisi",apAssassin:"Büyü · Kısa hasar"
  };
  const plans = {
    tank:{core:[3068,6665,3065],boots:3111,rune:"grasp"},
    enchant:{core:[6617,3107,6616],boots:3158,rune:"enchant"},
    mage:{core:[6655,4645,3089],boots:3020,rune:"comet"},
    apFighter:{core:[4633,3115,3089],boots:3111,rune:"conq"},
    apAssassin:{core:[3152,3100,4645],boots:3020,rune:"electro"},
    assassin:{core:[3142,6698,6694],boots:3158,rune:"electro"},
    fighter:{core:[3078,3053,6333],boots:3047,rune:"conq"},
    apOnhit:{core:[3115,6653,3089],boots:3020,rune:"tempo"},
    marksman:{core:[6672,3031,3036],boots:3006,rune:"tempo"},
    onhit:{core:[3153,3124,3046],boots:3006,rune:"tempo"}
  };
  const roleNotes = {
    adc:"Güvenli hasar alanını ve destek eşinin kontrolünü takip et.",
    support:"Görüş ve takım arkadaşlarının ihtiyaçlarına göre giriş veya koruma zamanlamasını seç.",
    mid:"Dalga önceliğini ve nehir geçişlerini değerlendirerek yan koridorlara etki et.",
    jungle:"Kamp zamanlarını, koridor önceliğini ve objektif hazırlığını birlikte takip et.",
    top:"Dalga konumunu ve rakibin önemli yeteneklerini izleyerek takaslarını planla."
  };
  const classNotes = {
    tank:"Dirençlerini rakibin hasar dağılımına göre uyarla.",
    enchant:"Güçlendirmelerini takımın hasar ve korunma ihtiyacına göre zamanla.",
    mage:"Yetenek menzilini ve mana kullanımını gözeterek hasar fırsatı ara.",
    apFighter:"Uzayan çatışmalarda yeteneklerini ve dayanıklılığını birlikte yönet.",
    apAssassin:"Kısa hasar pencerelerini değerlendir ve çıkış yolunu hazır tut.",
    assassin:"Hareket ve kısa hasar pencereleriyle savunmasız hedefleri değerlendir.",
    fighter:"Uzayan takaslarda hasar ve dayanıklılık dengesini koru.",
    apOnhit:"Güçlendirilmiş saldırıları ve yeteneklerini birlikte kullan.",
    marksman:"Güvenli mesafeden düzenli saldırı fırsatları oluştur.",
    onhit:"Saldırı aralıklarını koruyarak vuruş etkilerinden yararlan."
  };
  const details = {
    Teemo:{core:[3115,6653,3089],note:"Zehir etkisini saldırılarla sürdür. Mantarlarını görüş ve alan kontrolü için kullan."},
    Kayle:{core:[3115,3089,4645],boots:3006,note:"Seviye eşiklerini takip et. Dönüşümlerinden sonra güvenli mesafeden saldır."},
    Cassiopeia:{core:[6655,6653,3089],boots:null,note:"Cassiopeia çizme satın alamaz. Zehir uyguladıktan sonra E ile hasarı sürdür."},
    Ryze:{core:[6657,3003,3089],note:"Mana kaynaklarını ve rün yüklerini yöneterek kısa yetenek zincirleri kur."},
    Vladimir:{core:[6653,3089,3157],note:"Q güçlenmesini takip et. Havuzunu tehlikeli girişlerden çıkmak için sakla."},
    Azir:{core:[3115,6655,3089],note:"Asker menzilini koru ve saldırılarını askerlerle yönlendir."},
    AurelionSol:{core:[3116,6653,3089],note:"Yıldız tozu biriktir ve uzun süreli hasar için alan kontrolünü kullan."},
    Brand:{core:[6653,2503,4645],note:"Yeteneklerini yakma yüklerini tetikleyecek sırayla kullan."},
    Malzahar:{core:[2503,3118,3089],note:"E ile dalgayı yönet ve ulti için rakibin kontrol araçlarını takip et."},
    Karthus:{core:[2503,6653,3089],note:"Q isabetlerini ve mana kullanımını yönet. Ulti için harita durumunu izle."},
    Diana:{core:[3115,4633,3089],note:"Q sonrasında E yenilenmesini kullanarak giriş zamanlamanı seç."},
    Kassadin:{core:[6657,3100,3089],note:"Mana rezervini ve ulti maliyetini takip ederek giriş planla."},
    Yasuo:{core:[6673,3031,3046],boots:3006,note:"Minyonlar arasında hareket et ve rüzgâr duvarını önemli mermiler için sakla."},
    Yone:{core:[6673,3031,3046],boots:3006,note:"E ile giriş ve dönüş zamanını planla. Q yüklerini çatışma öncesinde hazırla."},
    Ezreal:{core:[3078,3004,6694],boots:3158,note:"Q isabetleriyle hasar üret. E yeteneğini güvenli çıkış için değerlendir."},
    Smolder:{core:[3508,3031,3004],boots:3158,note:"Q yüklerini biriktir ve güç eşiklerine göre çatışma mesafeni ayarla."}
  };
  function create(c,role){
    const kind = archetype(c), p = plans[kind], planKind = ["apAssassin","apOnhit"].includes(kind) ? "mage" : kind;
    let start = kind === "tank" ? [1054,2003] :
      ["mage","enchant","apAssassin","apFighter","apOnhit"].includes(kind) ? [1056,2003,2003] : [1055,2003];
    let core = p.core.slice(), boots = p.boots, rune = p.rune, optionKind = planKind;
    const detail = details[c.id];
    if(detail){
      core = detail.core.slice();
      if(Object.hasOwn(detail,"boots")) boots = detail.boots;
    }
    if(role === "support"){
      start = [3865,2003,2003];
      if(kind === "tank"){core=[3190,3109,3050];boots=3158;optionKind="tank";rune="after";}
      else if(kind === "enchant"){core=[6617,3107,6616];boots=3158;}
      else if(["mage","apAssassin","apFighter","apOnhit"].includes(kind)){
        core=[4005,6655,4645];boots=3020;optionKind="mage";
      } else {core=[3142,6698,6694];boots=3158;optionKind="assassin";}
    }
    if(role === "jungle"){
      start=[kind==="tank" ? 1102 : kind==="assassin" ? 1103 : 1101,2003];
      if(kind==="tank"){core=[3068,6665,3065];rune="after";}
      if(kind==="mage"){core=[2503,6653,3089];}
    }
    if(c.id === "Cassiopeia") boots = null;
    const guide = {
      id:c.id,name:c.name,style:labels[kind] || "Büyü · Hareket",
      description:roleNotes[role] + " " + (detail?.note || classNotes[kind]),
      start,core,boots,runes:runes[rune].slice(),
      options:variants[optionKind].map(([label,items,reason]) => ({label,items:items.slice(),reason})),
      generated:true,fit:c.roles ? (c.roles.includes(role) ? "common" : "experimental") : "unknown"
    };
    if(role === "jungle"){
      const pets = [
        {label:"Hareket",items:[1101,2003],note:"Hareket hızı haritada geçişleri destekler."},
        {label:"Dayanıklılık",items:[1102,2003],note:"Kalkan ağırlıklı seçenek girişlerde dayanıklılık sağlar."},
        {label:"Düello",items:[1103,2003],note:"Rakip şampiyonlarla düellolarda hasar ve yavaşlatma sağlar."}
      ];
      guide.startChoices = [...pets.filter(p => p.items[0] === start[0]),...pets.filter(p => p.items[0] !== start[0])];
    }
    if(role === "mid" || role === "top"){
      const alternatives = [
        {label:"Dengeli saldırı",items:[1055,2003],note:"Saldırı gücüyle birlikte koridorda dayanıklılık sağlar."},
        {label:"Dürtme baskısı",items:[1054,2003],note:"Sık dürtme hasarı aldığın eşleşmelerde dayanıklılığı destekler."},
        {label:"Büyü ve mana",items:[1056,2003,2003],note:"Mana kullanan büyücüler için yetenek kullanımını destekler."}
      ];
      guide.startChoices = alternatives.filter(a => a.items[0] !== start[0]);
      const first = alternatives.find(a => a.items[0] === start[0]);
      if(first) guide.startChoices.unshift(first);
    }
    return guide;
  }
  window.createAtlasGuide = create;
})();

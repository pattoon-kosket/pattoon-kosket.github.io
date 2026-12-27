'use strict';
/* Luostarikauppa ja Koskirahasto: tuotteet, valmistus, myynti ja osto.
   Rahat ovat kokonaisia euroja (kokonaislukuja), joten pyöristysvirheitä ei synny. */

/* Valumon viski on aina single malt. Tuotetunnus 'viski' säilyy, jotta vanhat tallennukset toimivat.
   - Pattoon Kohina: perusviski.
   - Koskenkuohu 12 v: juhlapullo tärkeisiin maistajaisiin. Haetaan kellarista pullo kerrallaan.
   - Patokellari: rajoitettu, numeroitu erä padon purun kunniaksi (12 pulloa). */
const PATOKELLARI_ERA=12;
const PRODUCTS={
  viski: {name:"Valumo Single Malt – Pattoon Kohina",short:'Pattoon Kohina',icon:'🥃',price:25,part:"whisky"},
  kuohu: {name:"Valumo Single Malt – Koskenkuohu, aged 12",short:"Koskenkuohu, aged 12",icon:'🍾',price:60,part:"special whisky",
          batch:1,wait:120,verb:"Fetch from the cellar"},
  patokellari:{name:"Valumo Single Malt – Patokellari",short:'Patokellari',icon:'🛢️',price:50,part:"Patokellari",
          avail:()=>S.f.damDown&&(S.f.patoMade||0)<PATOKELLARI_ERA,soldOut:()=>S.f.damDown&&(S.f.patoMade||0)>=PATOKELLARI_ERA},
  viini: {name:"Monastery wine", icon:'🍷',price:15,part:"wine"},
  tuohus:{name:"Church candle",  icon:'🕯️',price:5, part:'candles'},
  tee:   {name:"Herbal tea",      icon:'🍵',price:8, part:"herbal tea"},
};
const BATCH=3;          // kuinka monta kappaletta yksi valmistuskerta tuottaa
const BREW_WAIT=30;     // sekuntia ennen kuin samassa työpisteessä voi valmistaa uudelleen
const CUST_WAIT=45;     // sekuntia ennen kuin sama asiakas ostaa uudelleen

// Luostarien työpisteet. Oman luostarin pisteessä valmistetaan, toisen luostarin pisteestä ostetaan.
const J_STATIONS=[
  {id:'tislaamo',  owner:'munkki',label:"Valumo distillery",  shopLabel:"Valumo shop", products:['viski','kuohu','patokellari','viini'],
   seller:"Brother Ilarion",sellerLine:"The brothers sell single malt and wine in aid of the Rapids Fund."},
  {id:'yrttitarha',owner:'nunna', label:"Tuikkula herb garden",shopLabel:"Tuikkula shop",products:['tuohus','tee'],
   seller:"Sister Ksenia",sellerLine:"The sisters sell candles and herbal tea in aid of the Rapids Fund."},
];

// Kyläläiset ja matkailijat, jotka ostavat tuotteita.
const CUSTOMERS={
  hilja:  {wants:['tee','tuohus','viini'],greet:"Lovely day, isn't it? Come over for coffee some time."},
  matti:  {wants:['viski','kuohu','viini'],       greet:"Peace and quiet. That's what I come to the cottage for."},
  aino:   {wants:['tee','tuohus'],        greet:"Hello! You can see the whole lake from this island."},
  turisti:{wants:['viski','kuohu','patokellari','viini','tuohus','tee'],greet:"I came here to fish, but there's nothing but a dam. I'll buy some souvenirs, at least."},
};
const BUY_LINES={
  viski: "Pattoon Kohina! Single malt, no blend. They say it flows from the still straight to the heart.",
  kuohu: "Koskenkuohu, aged 12! This bottle is only opened at important tastings.",
  patokellari:"Patokellari! A numbered bottle in honour of the dam's removal. This one is not for drinking, it's for looking at.",
  viini: "Monastery wine for the Sunday table. Thank you!",
  tuohus:"A Tuikkula candle. That'll light up a dark autumn evening.",
  tee:   "Herbal tea! More soothing than the minutes of the town council.",
};

const stock=p=>S.stock[p]||0;
function orList(words){return words.length<2?words.join(''):words.slice(0,-1).join(', ')+" or "+words[words.length-1];}
function fundText(){
  if(!S.f.intro)return '';
  const items=Object.keys(PRODUCTS).filter(p=>stock(p)>0).map(p=>`${PRODUCTS[p].icon}${stock(p)}`).join(' ');
  return `💰 ${S.fund} €`+(items?`  ${items}`:'');
}

/* ---------------- Työpisteet ---------------- */
function stationTalk(st){
  if(st.owner===S.hero)return brewTalk(st);
  shopTalk(st);
}
function brewTalk(st){
  if(!S.f.intro)return say(hn(),[S.hero==='munkki'?"I have to see the abbot first.":"I have to see the abbess first."]);
  const wait=Math.ceil(BREW_WAIT-(S.time-(S.brew[st.id]??-1e9)));
  // kun erä on kesken, vain kellarista haettavat pullot ovat saatavilla
  if(wait>0&&!st.products.some(p=>PRODUCTS[p].wait))return say(hn(),[`The previous batch isn't finished yet. You can start the next one in about ${wait} seconds.`]);
  choose(st.label,"What shall we make?",[
    ...st.products.filter(p=>!PRODUCTS[p].avail||PRODUCTS[p].avail()||(PRODUCTS[p].soldOut&&PRODUCTS[p].soldOut())).map(p=>{
      const d=PRODUCTS[p],n=Math.min(d.batch||BATCH,d.avail?PATOKELLARI_ERA-(S.f.patoMade||0):99);
      const own=d.wait?Math.ceil(d.wait-(S.time-(S.brew[p]??-1e9))):wait;   // juhlapullolla oma odotus, muilla työpisteen
      if(d.soldOut&&d.soldOut())return{label:`${d.icon} ${d.name}`,disabled:true,note:"sold out"};
      const bl=d.block&&d.block();   // raaka-aine loppu (ks. js/vaha.js)
      if(bl)return{label:`${d.icon} ${d.name}`,disabled:true,note:bl};
      return{label:`${d.icon} ${d.verb?d.verb+': ':''}${d.name} × ${n}`,disabled:own>0,note:own>0?`next one in about ${own} s`:'',onPick:()=>{
        if(d.gate&&d.gate(st))return;
        S.stock[p]=stock(p)+n;if(d.wait)S.brew[p]=S.time;else S.brew[st.id]=S.time;
        if(p==='patokellari')S.f.patoMade=(S.f.patoMade||0)+n;
        toast(`${d.icon} ${d.verb?"Fetched":"You made"} ${n} × ${d.short||d.name}`);
        if(p==='viski'||p==='kuohu'){S.f.maltSaid=(S.f.maltSaid||0)+1;if(S.f.maltSaid===1||S.f.maltSaid%3===0)setTimeout(()=>say(hn(),["Single malt, my brother. No blend."]),400);}
        if(p==='patokellari')setTimeout(()=>say(hn(),[`Patokellari, bottles ${(S.f.patoMade-n)+1}–${S.f.patoMade}/${PATOKELLARI_ERA}. Single malt, my brother. No blend.`]),400);
      }};
    }),
    {label:"Not now"},
  ]);
}
function shopTalk(st){
  if(!S.f.intro)return say(st.seller,["The shop opens once the project is under way. First go and see the head of your own monastery."]);
  choose(st.seller,`${st.sellerLine} There is €${S.fund} in the Rapids Fund.`,[
    ...st.products.filter(p=>!PRODUCTS[p].avail||PRODUCTS[p].avail()).map(p=>{const d=PRODUCTS[p],bl=d.block&&d.block();
      if(bl)return{label:`Buy ${d.icon} ${d.name} – €${d.price}`,disabled:true,note:bl};
      return{label:`Buy ${PRODUCTS[p].icon} ${PRODUCTS[p].name} – €${PRODUCTS[p].price}`,
      disabled:S.fund<PRODUCTS[p].price,note:S.fund<PRODUCTS[p].price?"not enough money":'',
      onPick:()=>{if(d.gate&&d.gate(st))return;S.fund-=PRODUCTS[p].price;S.stock[p]=stock(p)+1;toast(`${PRODUCTS[p].icon} You bought: ${PRODUCTS[p].short||PRODUCTS[p].name}`);
        if(p==='patokellari')S.f.patoMade=(S.f.patoMade||0)+1;   // nunnan ostot kuuluvat samaan numeroituun erään
        if(p==='viski'||p==='kuohu'||p==='patokellari')setTimeout(()=>say(st.seller,["Single malt, Sister. No blend. That's what Brother Paavali always says."]),400);}};}),
    {label:"No thanks"},
  ]);
}

/* ---------------- Myynti asiakkaille ---------------- */
function sellTalk(id){
  const c=CUSTOMERS[id];
  if(!S.f.intro)return say(NAMES[id],[c.greet]);
  if(S.time-(S.cust[id]??-1e9)<CUST_WAIT)return say(NAMES[id],[c.greet,"I just bought some. Come back later!"]);
  const have=c.wants.filter(p=>stock(p)>0);
  if(!have.length)return say(NAMES[id],[c.greet,`I'd gladly buy some ${orList(c.wants.map(p=>PRODUCTS[p].part))}, if the monastery had any.`]);
  choose(NAMES[id],`${c.greet} What do you have for sale?`,[
    ...have.map(p=>({label:`Sell ${PRODUCTS[p].icon} ${PRODUCTS[p].name} – €${PRODUCTS[p].price}`,onPick:()=>sell(id,p)})),
    {label:"Not this time"},
  ]);
}
function sell(id,p){
  const price=PRODUCTS[p].price;
  S.stock[p]=stock(p)-1;S.fund+=price;S.cust[id]=S.time;
  say(NAMES[id],[BUY_LINES[p]],()=>toast(`💰 +€${price} to the Rapids Fund`));
}

'use strict';
/* Luostarikauppa ja Koskirahasto: tuotteet, valmistus, myynti ja osto.
   Rahat ovat kokonaisia euroja (kokonaislukuja), joten pyöristysvirheitä ei synny. */

/* Valumon viski on aina single malt. Tuotetunnus 'viski' säilyy, jotta vanhat tallennukset toimivat.
   - Pattoon Kohina: perusviski.
   - Koskenkuohu 12 v: juhlapullo tärkeisiin maistajaisiin. Haetaan kellarista pullo kerrallaan.
   - Patokellari: rajoitettu, numeroitu erä padon purun kunniaksi (12 pulloa). */
const PATOKELLARI_ERA=12;
const PRODUCTS={
  viski: {name:'Valumon Single Malt – Pattoon Kohina',short:'Pattoon Kohina',icon:'🥃',price:25,part:'viskiä'},
  kuohu: {name:'Valumon Single Malt – Koskenkuohu 12 v',short:'Koskenkuohu 12 v',icon:'🍾',price:60,part:'juhlaviskiä',
          batch:1,wait:120,verb:'Hae kellarista'},
  patokellari:{name:'Valumon Single Malt – Patokellari',short:'Patokellari',icon:'🛢️',price:50,part:'Patokellaria',
          avail:()=>S.f.damDown&&(S.f.patoMade||0)<PATOKELLARI_ERA,soldOut:()=>S.f.damDown&&(S.f.patoMade||0)>=PATOKELLARI_ERA},
  viini: {name:'Luostariviini', icon:'🍷',price:15,part:'viiniä'},
  tuohus:{name:'Kirkkotuohus',  icon:'🕯️',price:5, part:'tuohuksia'},
  tee:   {name:'Yrttitee',      icon:'🍵',price:8, part:'yrttiteetä'},
};
const BATCH=3;          // kuinka monta kappaletta yksi valmistuskerta tuottaa
const BREW_WAIT=30;     // sekuntia ennen kuin samassa työpisteessä voi valmistaa uudelleen
const CUST_WAIT=45;     // sekuntia ennen kuin sama asiakas ostaa uudelleen

// Luostarien työpisteet. Oman luostarin pisteessä valmistetaan, toisen luostarin pisteestä ostetaan.
const J_STATIONS=[
  {id:'tislaamo',  owner:'munkki',label:'Valumon tislaamo',  shopLabel:'Valumon myymälä', products:['viski','kuohu','patokellari','viini'],
   seller:'Veli Ilarion',sellerLine:'Veljet myyvät single maltia ja viiniä Koskirahaston hyväksi.'},
  {id:'yrttitarha',owner:'nunna', label:'Tuikkulan yrttitarha',shopLabel:'Tuikkulan myymälä',products:['tuohus','tee'],
   seller:'Sisar Ksenia',sellerLine:'Sisaret myyvät tuohuksia ja yrttiteetä Koskirahaston hyväksi.'},
];

// Kyläläiset ja matkailijat, jotka ostavat tuotteita.
const CUSTOMERS={
  hilja:  {wants:['tee','tuohus','viini'],greet:'Kaunis päivä, eikö? Tule joskus kahville.'},
  matti:  {wants:['viski','kuohu','viini'],       greet:'Rauhaa ja hiljaisuutta. Sitä minä mökiltä haen.'},
  aino:   {wants:['tee','tuohus'],        greet:'Tervehdys! Tältä saarelta näkee koko selän.'},
  turisti:{wants:['viski','kuohu','patokellari','viini','tuohus','tee'],greet:'Tulin kalastamaan, mutta täällä on vain pato. Ostan edes tuliaisia.'},
};
const BUY_LINES={
  viski: 'Pattoon Kohinaa! Single malt, ei mikään sekoitus. Sanotaan, että se valuu tislaimesta suoraan sydämeen.',
  kuohu: 'Koskenkuohu 12 v! Tämä pullo avataan vasta tärkeissä maistajaisissa.',
  patokellari:'Patokellari! Numeroitu pullo padon purun kunniaksi. Tätä ei juoda, tätä katsellaan.',
  viini: 'Luostariviiniä sunnuntaipöytään. Kiitos!',
  tuohus:'Tuikkulan tuohus. Tällä valaisee pimeän syysillan.',
  tee:   'Yrttiteetä! Tämä rauhoittaa paremmin kuin kunnanvaltuuston pöytäkirjat.',
};

const stock=p=>S.stock[p]||0;
function orList(words){return words.length<2?words.join(''):words.slice(0,-1).join(', ')+' tai '+words[words.length-1];}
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
  if(!S.f.intro)return say(hn(),[S.hero==='munkki'?'Ensin minun pitää käydä igumenin luona.':'Ensin minun pitää käydä igumenian luona.']);
  const wait=Math.ceil(BREW_WAIT-(S.time-(S.brew[st.id]??-1e9)));
  // kun erä on kesken, vain kellarista haettavat pullot ovat saatavilla
  if(wait>0&&!st.products.some(p=>PRODUCTS[p].wait))return say(hn(),[`Edellinen erä on vielä kesken. Seuraavan voi aloittaa noin ${wait} sekunnin päästä.`]);
  choose(st.label,'Mitä valmistetaan?',[
    ...st.products.filter(p=>!PRODUCTS[p].avail||PRODUCTS[p].avail()||(PRODUCTS[p].soldOut&&PRODUCTS[p].soldOut())).map(p=>{
      const d=PRODUCTS[p],n=Math.min(d.batch||BATCH,d.avail?PATOKELLARI_ERA-(S.f.patoMade||0):99);
      const own=d.wait?Math.ceil(d.wait-(S.time-(S.brew[p]??-1e9))):wait;   // juhlapullolla oma odotus, muilla työpisteen
      if(d.soldOut&&d.soldOut())return{label:`${d.icon} ${d.name}`,disabled:true,note:'erä loppuunmyyty'};
      const bl=d.block&&d.block();   // raaka-aine loppu (ks. js/vaha.js)
      if(bl)return{label:`${d.icon} ${d.name}`,disabled:true,note:bl};
      return{label:`${d.icon} ${d.verb?d.verb+': ':''}${d.name} (${n} kpl)`,disabled:own>0,note:own>0?`seuraava noin ${own} s päästä`:'',onPick:()=>{
        if(d.gate&&d.gate(st))return;
        S.stock[p]=stock(p)+n;if(d.wait)S.brew[p]=S.time;else S.brew[st.id]=S.time;
        if(p==='patokellari')S.f.patoMade=(S.f.patoMade||0)+n;
        toast(`${d.icon} ${d.verb?'Haettu':'Valmistit'} ${n} kpl: ${d.short||d.name}`);
        if(p==='viski'||p==='kuohu'){S.f.maltSaid=(S.f.maltSaid||0)+1;if(S.f.maltSaid===1||S.f.maltSaid%3===0)setTimeout(()=>say(hn(),['Single malt, veljeni. Ei mikään sekoitus.']),400);}
        if(p==='patokellari')setTimeout(()=>say(hn(),[`Patokellari, pullot ${(S.f.patoMade-n)+1}–${S.f.patoMade}/${PATOKELLARI_ERA}. Single malt, veljeni. Ei mikään sekoitus.`]),400);
      }};
    }),
    {label:'Ei nyt'},
  ]);
}
function shopTalk(st){
  if(!S.f.intro)return say(st.seller,['Myymälä avataan, kun hanke on käynnissä. Käy ensin oman luostarisi johtajan luona.']);
  choose(st.seller,`${st.sellerLine} Koskirahastossa on ${S.fund} €.`,[
    ...st.products.filter(p=>!PRODUCTS[p].avail||PRODUCTS[p].avail()).map(p=>{const d=PRODUCTS[p],bl=d.block&&d.block();
      if(bl)return{label:`Osta ${d.icon} ${d.name} – ${d.price} €`,disabled:true,note:bl};
      return{label:`Osta ${PRODUCTS[p].icon} ${PRODUCTS[p].name} – ${PRODUCTS[p].price} €`,
      disabled:S.fund<PRODUCTS[p].price,note:S.fund<PRODUCTS[p].price?'rahat eivät riitä':'',
      onPick:()=>{if(d.gate&&d.gate(st))return;S.fund-=PRODUCTS[p].price;S.stock[p]=stock(p)+1;toast(`${PRODUCTS[p].icon} Ostit: ${PRODUCTS[p].short||PRODUCTS[p].name}`);
        if(p==='patokellari')S.f.patoMade=(S.f.patoMade||0)+1;   // nunnan ostot kuuluvat samaan numeroituun erään
        if(p==='viski'||p==='kuohu'||p==='patokellari')setTimeout(()=>say(st.seller,['Single malt, sisar. Ei mikään sekoitus. Niin veli Paavali aina sanoo.']),400);}};}),
    {label:'Ei kiitos'},
  ]);
}

/* ---------------- Myynti asiakkaille ---------------- */
function sellTalk(id){
  const c=CUSTOMERS[id];
  if(!S.f.intro)return say(NAMES[id],[c.greet]);
  if(S.time-(S.cust[id]??-1e9)<CUST_WAIT)return say(NAMES[id],[c.greet,'Ostin jo äsken. Tule myöhemmin uudestaan!']);
  const have=c.wants.filter(p=>stock(p)>0);
  if(!have.length)return say(NAMES[id],[c.greet,`Ostaisin mielelläni ${orList(c.wants.map(p=>PRODUCTS[p].part))}, jos luostarista sellaista saisi.`]);
  choose(NAMES[id],`${c.greet} Mitä sinulla on myytävänä?`,[
    ...have.map(p=>({label:`Myy ${PRODUCTS[p].icon} ${PRODUCTS[p].name} – ${PRODUCTS[p].price} €`,onPick:()=>sell(id,p)})),
    {label:'Ei tällä kertaa'},
  ]);
}
function sell(id,p){
  const price=PRODUCTS[p].price;
  S.stock[p]=stock(p)-1;S.fund+=price;S.cust[id]=S.time;
  say(NAMES[id],[BUY_LINES[p]],()=>toast(`💰 +${price} € Koskirahastoon`));
}

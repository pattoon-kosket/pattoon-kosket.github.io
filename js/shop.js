'use strict';
/* Luostarikauppa ja Koskirahasto: tuotteet, valmistus, myynti ja osto.
   Rahat ovat kokonaisia euroja (kokonaislukuja), joten pyöristysvirheitä ei synny. */

const PRODUCTS={
  viski: {name:'Valumon viski', icon:'🥃',price:25,part:'viskiä'},
  viini: {name:'Luostariviini', icon:'🍷',price:15,part:'viiniä'},
  tuohus:{name:'Kirkkotuohus',  icon:'🕯️',price:5, part:'tuohuksia'},
  tee:   {name:'Yrttitee',      icon:'🍵',price:8, part:'yrttiteetä'},
};
const BATCH=3;          // kuinka monta kappaletta yksi valmistuskerta tuottaa
const BREW_WAIT=30;     // sekuntia ennen kuin samassa työpisteessä voi valmistaa uudelleen
const CUST_WAIT=45;     // sekuntia ennen kuin sama asiakas ostaa uudelleen

// Luostarien työpisteet. Oman luostarin pisteessä valmistetaan, toisen luostarin pisteestä ostetaan.
const J_STATIONS=[
  {id:'tislaamo',  owner:'munkki',label:'Valumon tislaamo',  shopLabel:'Valumon myymälä', products:['viski','viini'],
   seller:'Veli Ilarion',sellerLine:'Veljet myyvät viskiä ja viiniä Koskirahaston hyväksi.'},
  {id:'yrttitarha',owner:'nunna', label:'Tuikkulan yrttitarha',shopLabel:'Tuikkulan myymälä',products:['tuohus','tee'],
   seller:'Sisar Ksenia',sellerLine:'Sisaret myyvät tuohuksia ja yrttiteetä Koskirahaston hyväksi.'},
];

// Kyläläiset ja matkailijat, jotka ostavat tuotteita.
const CUSTOMERS={
  hilja:  {wants:['tee','tuohus','viini'],greet:'Kaunis päivä, eikö? Tule joskus kahville.'},
  matti:  {wants:['viski','viini'],       greet:'Rauhaa ja hiljaisuutta. Sitä minä mökiltä haen.'},
  aino:   {wants:['tee','tuohus'],        greet:'Tervehdys! Tältä saarelta näkee koko selän.'},
  turisti:{wants:['viski','viini','tuohus','tee'],greet:'Tulin kalastamaan, mutta täällä on vain pato. Ostan edes tuliaisia.'},
};
const BUY_LINES={
  viski: 'Valumon viskiä! Sanotaan, että se valuu tislaimesta suoraan sydämeen.',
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
  if(wait>0)return say(hn(),[`Edellinen erä on vielä kesken. Seuraavan voi aloittaa noin ${wait} sekunnin päästä.`]);
  choose(st.label,'Mitä valmistetaan?',[
    ...st.products.map(p=>({label:`${PRODUCTS[p].icon} ${PRODUCTS[p].name} (${BATCH} kpl)`,onPick:()=>{
      S.stock[p]=stock(p)+BATCH;S.brew[st.id]=S.time;
      toast(`${PRODUCTS[p].icon} Valmistit ${BATCH} kpl: ${PRODUCTS[p].name}`);
    }})),
    {label:'Ei nyt'},
  ]);
}
function shopTalk(st){
  if(!S.f.intro)return say(st.seller,['Myymälä avataan, kun hanke on käynnissä. Käy ensin oman luostarisi johtajan luona.']);
  choose(st.seller,`${st.sellerLine} Koskirahastossa on ${S.fund} €.`,[
    ...st.products.map(p=>({label:`Osta ${PRODUCTS[p].icon} ${PRODUCTS[p].name} – ${PRODUCTS[p].price} €`,
      disabled:S.fund<PRODUCTS[p].price,note:S.fund<PRODUCTS[p].price?'rahat eivät riitä':'',
      onPick:()=>{S.fund-=PRODUCTS[p].price;S.stock[p]=stock(p)+1;toast(`${PRODUCTS[p].icon} Ostit: ${PRODUCTS[p].name}`);}})),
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

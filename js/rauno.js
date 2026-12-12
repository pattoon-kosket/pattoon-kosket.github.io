'use strict';
/* Raju-Rauno aikoo räjäyttää padon. Munkit estävät sen viskillä.

   - Kun Pieleksa on kääntynyt, Raju-Rauno ilmestyy padolle dynamiittilaatikon kanssa.
     Kokoukset, kirjeet ja kahvikupit kestävät hänen mielestään liian kauan.
   - Räjähdys tappaisi kalat ja kaataisi koko hankkeen, joten se on estettävä.
   - Munkki: hae Valumon kellarista Koskenkuohu 12 v ja järjestä maistajaiset.
   - Nunna: hae Valumon veli Ilarion avuksi. Hän tuo juhlapullon mukanaan.
   - Maistajaisten jälkeen Raju-Rauno nukahtaa dynamiittilaatikon päälle. Laatikko viedään turvaan. */

LOOKS.rauno={robe:'#6a4a2a',hat:'helmet',hatC:'#e07a2a',beard:'#8a5a2a'};
LOOKS.ilarion={robe:'#1d1d22',hat:'kalimavkion',beard:'#a0a0a0'};
Object.assign(NAMES,{rauno:'Raju-Rauno',ilarion:'Veli Ilarion'});
Object.assign(J_SPOTS,{rauno:[59,26],ilarion:[57,27]});

const raunoVisible=()=>!!(S&&S.turned.pieleksa&&!S.f.damDown);
const hasKuohu=()=>stock('kuohu')>0;

J_NPCS.push({id:'rauno',look:LOOKS.rauno,dir:'left',visible:raunoVisible,important:()=>!S.f.rauno,
  draw:(c,n,f,time)=>drawRauno(c,n,f,time),talk:raunoTalk});
J_NPCS.push({id:'ilarion',look:LOOKS.ilarion,dir:'right',visible:()=>raunoVisible()&&!!S.f.raunoIlarion,important:()=>false,
  talk:()=>say(NAMES.ilarion,[S.f.rauno?'Hän nukkuu kuin vauva. Single malt, sisar. Ei mikään sekoitus.':'Minulla on pullo valmiina. Puhu Raunolle, niin aloitetaan maistajaiset.'])});

function raunoTalk(){
  const f=S.f;
  if(f.rauno)return say(NAMES.rauno,['*Kuorsaa dynamiittilaatikon päällä.*','…koski… kuohuu… single malt…']);
  const intro=f.raunoSeen?['Taas sinä. Sytytyslanka on jo melkein suorana.']:[
    'Raju-Rauno! Kokouksia, kirjeitä, kahvikuppeja ja hallituksia. Minä hoidan tämän kerralla.',
    'Laatikko dynamiittia padon juurelle, pam, ja kosket on vapaat!',
    [hn(),'Räjähdys tappaisi taimenet ja kaataisi koko hankkeen. Pato puretaan luvan kanssa ja turvallisesti.'],
    'Luvat! Kahvit! Te odottakaa, minä en odota.',
  ];
  f.raunoSeen=true;
  // munkki tai nunna, jolla on juhlapullo valmiina
  if(hasKuohu())return say(NAMES.rauno,intro,()=>choose(hn(),'Raju-Rauno on tosissaan. Ehkä hänet saa rauhoittumaan maistajaisilla.',[
    {label:'🍾 Tarjoa Koskenkuohu 12 v -maistajaiset',onPick:()=>tasting(hn(),true)},
    {label:'Ei vielä'},
  ]));
  // nunnalla Valumon veli on jo paikalla
  if(S.hero==='nunna'&&f.raunoIlarion)return say(NAMES.rauno,intro,()=>choose(hn(),'Veli Ilarion odottaa pullon kanssa.',[
    {label:'🍾 Anna veli Ilarionin aloittaa maistajaiset',onPick:()=>tasting(NAMES.ilarion,false)},
    {label:'Ei vielä'},
  ]));
  say(NAMES.rauno,intro,()=>say(hn(),[S.hero==='munkki'
    ?'Tähän tarvitaan juhlapulloa. Koskenkuohu 12 v on Valumon kellarissa. Haen sen tislaamolta.'
    :'Tähän tarvitaan Valumon veljiä ja heidän juhlapulloaan. Haen veli Ilarionin Valumon myymälästä.']));
}

function tasting(server,fromStock){
  if(fromStock)S.stock.kuohu=stock('kuohu')-1;
  say(server,[
    'Ennen pamausta pidetään maistajaiset. Valumon Single Malt, Koskenkuohu 12 vuotta.',
    [NAMES.rauno,'Single malt? No… yksi maistiainen. Sitten räjäytetään.'],
    [NAMES.rauno,'Pehmeä. Savuinen. Kuin koski ennen patoa…'],
    [NAMES.rauno,'Vielä yksi tilkka. Ihan pieni. Pato ei karkaa…'],
    '*Raju-Rauno istuu dynamiittilaatikolle, huokaisee tyytyväisenä ja nukahtaa.*',
    [server,S.hero==='munkki'&&server===hn()?'Single malt, veljeni. Ei mikään sekoitus.':'Single malt, sisar. Ei mikään sekoitus. Niin veli Paavali aina sanoo.'],
  ],()=>{
    S.f.rauno=true;sfx.win();
    toast(`🍾 Räjähdys vältetty! · ${addSupport(3)}`);
    setTimeout(()=>say(NAMES.insinoori,['Kuulin, mitä tapahtui. Vien dynamiitit turvaan, kun Rauno herää. Siihen menee hetki.']),700);
    save();updateHud();
  });
}

// Valumon myymälä: nunna hakee veli Ilarionin avuksi
const baseStationTalk=stationTalk;
stationTalk=function(st){
  if(st.id==='tislaamo'&&S.hero==='nunna'&&S.f.raunoSeen&&!S.f.rauno&&!S.f.raunoIlarion&&!hasKuohu())
    return say(NAMES.ilarion,[
      'Raju-Rauno ja dynamiittia? Voi hyvänen aika.',
      'Tämä vaatii Koskenkuohua. Otan juhlapullon kellarista ja tulen padolle.',
    ],()=>{S.f.raunoIlarion=true;toast('🍾 Veli Ilarion lähtee padolle juhlapullon kanssa');save();updateHud();});
  return baseStationTalk(st);
};

// Tehtävä: lisätään kuntakierroksen jälkeen, ennen väittelyä
function raunoObjective(){
  const f=S.f;
  if(!raunoVisible()||f.rauno||f.lupa)return null;
  if(f.raunoSeen&&!hasKuohu()){
    if(S.hero==='munkki')return{t:'Hae Koskenkuohu 12 v Valumon kellarista tislaamolta',g:'tislaamo'};
    if(!f.raunoIlarion)return{t:'Hae veli Ilarion avuksi Valumon myymälästä',g:'tislaamo'};
  }
  return{t:'Raju-Rauno aikoo räjäyttää padon! Estä hänet',g:'rauno'};
}

// Ilmoitus, kun pelaaja palaa Jukovedelle
let raunoT=0;
function raunoUpdate(dt){
  if(AREA.id!=='jukonen'||!raunoVisible()||S.f.raunoNews)return;
  raunoT+=dt;if(raunoT<1.5)return;
  S.f.raunoNews=true;toast('💥 Padolla liikkuu joku dynamiittilaatikon kanssa!');updateHud();
}

// Raju-Rauno, dynamiittilaatikko ja sytytyslanka, tai nukkuva Rauno laatikon päällä
function drawRauno(c,n,f,time){
  const bx=f.x+16,by=f.y;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(bx,by,12,3.5,0,0,7);c.fill();
  c.fillStyle='#8a3a22';c.fillRect(bx-14,by-14,28,14);c.fillStyle='#6a2a18';c.fillRect(bx-14,by-14,28,3);
  c.fillStyle='#f3efe4';c.font='bold 5px sans-serif';c.textAlign='center';c.fillText('RÄJÄYTE',bx,by-5);
  if(!S.f.rauno){
    // sytytyslanka kiemurtelee laatikosta
    c.strokeStyle='#d8c8a0';c.lineWidth=1.2;c.beginPath();c.moveTo(bx+8,by-14);c.quadraticCurveTo(bx+18,by-24,bx+26,by-16);c.stroke();
    drawPerson(c,f.x,f.y,n.look,n.dir,0);
  } else {
    // nukkuu laatikon päällä
    c.save();c.translate(bx,by-16);c.rotate(-Math.PI/2);drawPerson(c,0,8,n.look,'down',0);c.restore();
    c.fillStyle='#f3efe4';c.font='bold 9px sans-serif';c.textAlign='left';
    const k=(time*0.7)%1;c.globalAlpha=1-k;c.fillText('z',bx+8+k*6,by-26-k*12);c.fillText('Z',bx+14+k*8,by-34-k*14);c.globalAlpha=1;
  }
}

Object.assign(AREAS.jukonen,(()=>{const u=AREAS.jukonen.update;return{update:dt=>{u(dt);raunoUpdate(dt);}};})());

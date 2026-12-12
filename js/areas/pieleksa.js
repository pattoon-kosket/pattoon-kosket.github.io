'use strict';
/* Pieleksa – kunta, jossa kaikki menee pieleen.
   Valtuuston ongelma: "Osinkomme! Puoli miljoonaa vuodessa!"
   Valtuuston kokous (laskupeli) on tiedostossa js/minigames/pieleksa.js. */

const P_BUILDINGS=[
  {x:14,y:6, w:7,h:3,style:'hall',   label:'Pieleksan kunnantalo'},
  {x:28,y:6, w:4,h:2,style:'plant',  label:'PKV:n sähköasema'},
  {x:25,y:11,w:3,h:2,style:'house',  label:'Torikioski'},
  {x:4, y:10,w:3,h:2,style:'cottage',label:''},
  {x:7, y:22,w:3,h:2,style:'house',  label:''},
  {x:27,y:22,w:3,h:2,style:'cottage',label:''},
];
const P_SPOTS={
  bussi:[18,21], puheenjohtaja:[17,10], raili:[22,13], pertti:[9,15], jonna:[9,7], toimittaja:[26,15],
};

function buildPieleksa(){
  const w=36,h=26,rnd=mulberry32(4242);
  const m=Array.from({length:h},()=>new Array(w).fill(G));
  const inb=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  // Järvenranta pohjoisessa
  for(let x=0;x<w;x++){
    const shore=4+Math.round(Math.sin(x*0.5)*0.8);
    for(let y=0;y<shore;y++)m[y][x]=WA;
    m[shore][x]=SA;
  }
  // Puut ja kukat
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y][x]===G){const r=rnd();if(r<0.1)m[y][x]=TR;else if(r<0.14)m[y][x]=FL;}
  const clear=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)&&(m[y][x]===TR||m[y][x]===FL))m[y][x]=G;};
  P_BUILDINGS.forEach(b=>clear(b.x-1,b.y-1,b.x+b.w,b.y+b.h));
  Object.values(P_SPOTS).forEach(([x,y])=>clear(x-1,y-1,x+1,y+1));
  clear(21,20,25,23);                                    // tervetulokyltin paikka
  // Tori ja tiet
  for(let y=10;y<=16;y++)for(let x=12;x<=23;x++)m[y][x]=RO;
  for(let x=1;x<w-1;x++)m[20][x]=RO;
  for(let y=9;y<=20;y++)m[y][17]=RO;
  // Reunat: metsää, paitsi järven puolella
  for(let x=0;x<w;x++)m[h-1][x]=TR;
  for(let y=0;y<h;y++){if(m[y][0]!==WA)m[y][0]=TR;if(m[y][w-1]!==WA)m[y][w-1]=TR;}
  P_BUILDINGS.forEach(b=>{for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)m[y][x]=BU;});
  return m;
}

// Tervetulokyltti, josta on pudonnut kirjain
function drawPieleksa(c){
  const x=22*T,y=22*T+6;
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+2,y,60,4);
  c.fillStyle='#5a3d22';c.fillRect(x+6,y-30,4,30);c.fillRect(x+52,y-30,4,30);
  c.fillStyle='#2f6b3f';c.fillRect(x,y-44,62,24);
  c.strokeStyle='#e8e2c8';c.lineWidth=1.5;c.strokeRect(x+2,y-42,58,20);
  c.fillStyle='#f3efe4';c.textAlign='center';
  c.font='bold 7px sans-serif';c.fillText('TERVETULOA',x+31,y-34);
  c.font='bold 8px sans-serif';c.fillText('PI  LEKSAAN',x+31,y-25);
  c.save();c.translate(x+42,y+3);c.rotate(0.9);c.fillText('E',0,0);c.restore();
}

Object.assign(LOOKS,{
  puheenjohtaja:{robe:'#2a2d3a',hat:'hair',hatC:'#8a8a8a',pin:true},
  raili:        {robe:'#b0503a',hat:'scarf',hatC:'#3a6aa8'},
  pertti:       {robe:'#5a5a5a',hat:'cap',hatC:'#2a2a2a',beard:'#bbbbbb'},
  jonna:        {robe:'#3a8a5a',hat:'hair',hatC:'#7a3a1a'},
  toimittaja:   {robe:'#c9b38a',hat:'hair',hatC:'#2a2a2a'},
});
Object.assign(NAMES,{puheenjohtaja:'Valtuuston puheenjohtaja',raili:'Torimyyjä Raili',pertti:'Eläkeläinen Pertti',jonna:'Yrittäjä Jonna',toimittaja:'Karjalan Kaiun toimittaja'});
CUSTOMERS.raili={wants:['viini','tee','tuohus'],greet:'Tervetuloa Pieleksan torille! Uusi kivetys meni pieleen jo kahdesti.'};

const P_NPCS=[
  {id:'puheenjohtaja',important:()=>!S.f.pieleksaMet||(hasCard('siirto')&&!S.turned.pieleksa)||(S.turned.pieleksa&&!S.f.myllykirje),talk:()=>{
    if(S.turned.pieleksa&&!S.f.myllykirje)return giveLetter();
    if(S.turned.pieleksa)return say(NAMES.puheenjohtaja,['Pieleksa kannattaa myyntiä. Tietysti. Minähän sanoin sen alusta asti.']);
    if(S.f.pieleksaMet&&!(hasCard('siirto')&&hasCard('v16')))return say(NAMES.puheenjohtaja,['Ilman todisteita en kutsu valtuustoa koolle. Karjalan Kaiun toimittaja pyörii torilla, kysy vaikka häneltä.']);
    if(S.f.pieleksaMet)return choose(NAMES.puheenjohtaja,'Valtuusto on koolla ja kahvit on keitetty. Aloitetaanko kokous?',[
      {label:'🏛️ Aloita valtuuston kokous',onPick:()=>startMinigame('pieleksa')},
      {label:'Ei vielä'},
    ]);
    say(NAMES.puheenjohtaja,[
      'Ahaa, luostarin väkeä. Tulitteko puhumaan voimalan myynnistä?',
      [hn(),'Pattoon kosket pitäisi vapauttaa. Valtio maksaa voimalasta reilusti.'],
      'Ja Pieleksa menettää osinkonsa! Puoli miljoonaa vuodessa! Sillä pidetään tämä kunta pystyssä.',
      [hn(),'Mistä ne osingot oikeastaan tulevat?'],
      'Voimalasta tietenkin. Tai… yhtiöltä. Samahan se on. Toimitusjohtaja Osinkonen sanoi niin, ja hän on asiantuntija.',
      'Valtuusto ei käännä kantaansa ilman kunnon laskelmia. Tuo faktat pöytään, niin kutsun valtuuston koolle. Kahvit on jo keitetty.',
    ],()=>{S.f.pieleksaMet=true;});
  }},
  {id:'raili',important:()=>false,talk:()=>sellTalk('raili')},
  {id:'toimittaja',important:()=>S.f.pieleksaMet&&!hasCard('siirto'),talk:()=>{
    if(hasCard('siirto')&&hasCard('v16'))return say(NAMES.toimittaja,[S.turned.pieleksa?'Juttu Pieleksasta meni etusivulle. Kiitos vinkeistä!':'Kerro sitten, miten kokous meni. Juttu on jo puoliksi kirjoitettu.']);
    say(NAMES.toimittaja,[
      'Karjalan Kaiku, päivää. Teen juttua Pieleksan osingoista.',
      [hn(),'Valtuusto luulee, että osingot tulevat Pattoon voimalasta.'],
      'Kävin läpi yhtiön tilinpäätökset. Osingot maksetaan sähkönsiirrosta, eli verkosta. Pikkuvoimalan tuotolla ei ole niiden kanssa juuri tekemistä.',
      'Ja toinen juttu: osinkoja ei ole korotettu yli kymmeneen vuoteen. Ota nämä muistiinpanot, saat käyttää niitä.',
    ],()=>{giveCard('siirto',true);giveCard('v16',true);toast('🃏 Sait 2 faktakorttia osingoista');});
  }},
  {id:'pertti',important:()=>false,talk:()=>say(NAMES.pertti,[
    'Täällä kaikki menee pieleen. Ensin lähti pankki, sitten posti, ja nyt uhataan vielä osinkoja.',
    'Mutta jos joku näyttäisi mustaa valkoisella, että osingot tulevat sähkönsiirrosta eikä siitä pikkuvoimalasta, niin kyllä minä kuuntelisin.',
  ])},
  {id:'jonna',important:()=>false,talk:()=>say(NAMES.jonna,[
    'Jos Pattoon kosket vapautuvat, perustan koskiretkiyrityksen. Kalastusmatkailijat tarvitsevat oppaita!',
    'Valtuusto pelkää muutosta. Kolille ja Ruunaallekin naurettiin aikanaan, ja nyt ne ovat maakunnan ykköskohteita.',
  ])},
];
P_NPCS.forEach(n=>{n.look=LOOKS[n.id];n.dir='down';});

AREAS.pieleksa={id:'pieleksa',name:'Pieleksa',w:36,h:26,build:buildPieleksa,
  buildings:P_BUILDINGS,spots:P_SPOTS,npcs:P_NPCS,draw:drawPieleksa,
  objective:()=>{
    if(S.turned.pieleksa)return S.f.myllykirje?null:{t:'Valtuuston puheenjohtajalla on sinulle vielä asiaa',g:'puheenjohtaja'};
    if(!S.f.pieleksaMet)return{t:'Puhu Pieleksan valtuuston puheenjohtajalle',g:'puheenjohtaja'};
    if(!hasCard('siirto'))return{t:'Mistä osingot tulevat? Kysy Karjalan Kaiun toimittajalta torilla',g:'toimittaja'};
    return{t:'Vie faktat valtuuston kokoukseen',g:'puheenjohtaja'};
  },
  arrive:()=>say(hn(),['Pieleksa. Tervetulokyltistä on pudonnut kirjain jo ennen kuin bussi ehti pysähtyä.'])};

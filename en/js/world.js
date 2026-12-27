'use strict';
/* Maailma: kartta, rakennukset ja henkilöiden paikat */

const T = 32;                               // laatan koko px
let W = 64, H = 48;                         // nykyisen alueen leveys/korkeus laattoina (vaihtuu alueen mukana)
const G=0, WA=1, SA=2, RO=3, TR=4, BU=5, RK=6, DA=7, DO=8, FL=9; // laattatyypit

/* ---------------- Alueet ----------------
   Jokainen alue (Jukovesi, Pieleksa, ...) on oma karttansa. Alue rekisteröidään AREAS-olioon,
   ja setArea vaihtaa nykyisen alueen. Muu koodi käyttää aina nykyisen alueen tietoja. */
const AREAS={};
let AREA=null, BUILDINGS=[], SPOTS={}, NPCS=[], ITEMS=[], STATIONS=[];
// Hahmolla voi olla visible-ehto: silloin se näkyy vain, kun ehto on tosi.
const activeNpcs=()=>NPCS.filter(n=>!n.visible||n.visible());
function setArea(id){
  const a=AREAS[id];AREA=a;W=a.w;H=a.h;
  BUILDINGS=a.buildings;SPOTS=a.spots;NPCS=a.npcs;ITEMS=a.items||[];STATIONS=a.stations||[];
  world=a.build();if(a.apply)a.apply();
}

/* ---------------- Jukovesi ja Pattoo ---------------- */
// ==WORLD-START==
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}

// Rakennukset (laattakoordinaatit)
const J_BUILDINGS = [
  {x:7, y:29,w:6,h:3,style:'church', label:"Valumo monastery"},
  {x:44,y:36,w:5,h:3,style:'church', label:"Tuikkula convent"},
  {x:27,y:36,w:5,h:3,style:'hall',   label:"Town hall"},
  {x:34,y:38,w:2,h:2,style:'house',  label:''},
  {x:19,y:30,w:2,h:2,style:'cottage',label:"Matti's cottage"},
  {x:40,y:29,w:3,h:2,style:'house',  label:'Pattoo'},
  {x:53,y:25,w:5,h:2,style:'plant',  label:"Power station"},
  {x:2, y:39,w:3,h:2,style:'shed',   label:"Old storehouse"},
  {x:29,y:11,w:2,h:1,style:'hut',    label:"Hermit's cabin"},
];

// Henkilöiden ja esineiden paikat
const J_SPOTS = {
  monkStart:[12,34], nunStart:[48,34],
  igumeni:[10,33], igumenia:[46,35], eero:[40,27], verkko:[22,27],
  erakko:[31,13], sanna:[62,26], johtaja:[29,35], hilja:[34,40],
  matti:[21,32], aino:[18,18], metsuri:[13,42], rock:[10,43],
  arkku:[5,42], insinoori:[55,27], osinkonen:[51,29],
  tislaamo:[14,32], yrttitarha:[50,38], turisti:[37,31], bussi:[45,33],
};

function buildJukonen(){
  const rnd = mulberry32(20261210);
  const m = Array.from({length:H},()=>new Array(W).fill(G));
  const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const set=(x,y,v)=>{if(inb(x,y))m[y][x]=v;};
  const inE=(x,y,e,k=1)=>((x-e[0])/(e[2]*k))**2+((y-e[1])/(e[3]*k))**2<=1;

  // Jukovesi: kolmen ellipsin yhdistelmä
  const lake=[[30,15,22,11],[14,20,9,6],[44,20,10,6]];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const wob=1+0.06*Math.sin(x*0.9+y*0.5)+0.05*Math.cos(y*1.3-x*0.2);
    if(lake.some(e=>inE(x,y,e,wob)))m[y][x]=WA;
  }
  // Pattoon kosket (virta) itään
  for(let x=50;x<W;x++){const cy=Math.floor(20+(x-50)*0.3);for(let y=cy-1;y<=cy+1;y++)set(x,y,WA);}
  // Saaret
  // erakon saari, Ainon pikkusaari, Putin saari ja Saapon pikkusaari
  const islands=[[30,12,3.6,2.6],[18,18,2.2,1.6],[41,9,3.2,2.1],[9,21,1.9,1.4]];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(islands.some(e=>inE(x,y,e)))m[y][x]=G;
  // Joutsenen lampi kaakossa
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inE(x,y,[57,42,2.6,1.7]))m[y][x]=WA;
  // Hiekkarannat
  const sand=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(m[y][x]!==G)continue;
    let near=false;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&m[y+dy][x+dx]===WA)near=true;
    if(near)sand.push([x,y]);
  }
  sand.forEach(([x,y])=>m[y][x]=SA);
  // Metsä ja kukat
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(m[y][x]!==G)continue;
    const r=rnd();
    if(y<=5?r<0.75:r<0.09)m[y][x]=TR; else if(r<0.12)m[y][x]=FL;
  }
  // Raivaa paikat
  const clear=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)&&(m[y][x]===TR||m[y][x]===FL))m[y][x]=G;};
  J_BUILDINGS.forEach(b=>clear(b.x-1,b.y-1,b.x+b.w,b.y+b.h));
  Object.entries(J_SPOTS).forEach(([k,[x,y]])=>{x=Math.floor(x);y=Math.floor(y);if(k!=='rock')clear(x-1,y-1,x+1,y+1);});   // veneiden paikat voivat olla desimaalilukuja
  // Varaston aitaus (metsävyö), sisään vain kiven kohdalta
  for(let y=37;y<=46;y++)for(let x=1;x<=9;x++)m[y][x]=G;
  for(let y=36;y<=46;y++)m[y][10]=TR;
  for(let x=0;x<=10;x++)m[36][x]=TR;
  [[7,45],[2,45],[8,38],[6,38]].forEach(([x,y])=>m[y][x]=TR);
  // Reunat
  for(let x=0;x<W;x++){m[0][x]=TR;m[H-1][x]=TR;}
  for(let y=0;y<H;y++){m[y][0]=TR;if(m[y][W-1]!==WA)m[y][W-1]=TR;}
  // Tiet
  const road=(pts)=>{for(let i=0;i<pts.length-1;i++){let [x,y]=pts[i];const [x2,y2]=pts[i+1];
    while(x!==x2){if(m[y][x]!==WA)m[y][x]=RO;x+=Math.sign(x2-x);}
    while(y!==y2){if(m[y][x]!==WA)m[y][x]=RO;y+=Math.sign(y2-y);}
    if(m[y][x]!==WA)m[y][x]=RO;}};
  road([[6,34],[58,34]]);
  road([[12,34],[12,43],[3,43]]);
  road([[22,34],[22,32]]);
  road([[33,34],[33,40]]);
  road([[39,34],[39,26]]);
  road([[56,34],[56,28],[61,28],[61,26]]);
  // Rakennukset
  J_BUILDINGS.forEach(b=>{for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)m[y][x]=BU;});
  // Laituri
  for(let y=20;y<=27;y++)if(m[y][39]===WA)m[y][39]=DO;
  // Pato (muistetaan mitä alla oli)
  const damOrig=[];
  for(let y=20;y<=24;y++)for(let x=58;x<=59;x++){damOrig.push([x,y,m[y][x]===WA?WA:SA]);m[y][x]=DA;}
  m.damOrig=damOrig;
  // Kivi tiellä
  m[43][10]=RK;
  return m;
}
// ==WORLD-END==

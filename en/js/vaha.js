'use strict';
/* Tuikkulan mehiläisvaha ja linko.

   Kun tuohuksia valmistetaan tai ostetaan, käy satunnaisesti jompikumpi:
   - Mehiläisvaha on loppu. Sisaret linkoavat vahaa poltettujen tuohusten jämistä, ja sen jälkeen
     tehdään uusi erä. Tuohuksia saa pienen viiveen jälkeen.
   - Mehiläisvaha on loppu ja linkokin on rikki. Sisaret soittavat koneen keksijä Hemmo Piirakalle.
     Hän korjaa lingon, ja vasta sitten jämät lingotaan. Viive on pidempi.
   Useimmiten tuohuksia saa kuitenkin normaalisti. Uuden vahan jälkeen ensimmäinen erä onnistuu aina.
   Viive kulkee peliajassa, joten se kuluu myös, kun pelaaja on muualla. */

const VAHA={LINKO:40,KORJAUS:60,P_LINKO:0.25,P_KORJAUS:0.15};

LOOKS.piirakka={robe:'#3a5a8a',hat:'cap',hatC:'#e0b43a',beard:'#b8b8b8'};
NAMES.piirakka="Hemmo Piirakka, inventor of the machine";
J_SPOTS.piirakka=[53,38];

const vahaState=()=>S.vaha??={phase:null,t:0,n:0,fresh:false};
const vahaLeft=()=>Math.max(0,Math.ceil(vahaState().t-S.time));
// Aikaa siihen, että tuohuksia saa taas: korjauksen aikana korjaus ja linkous yhteensä
const vahaTotal=()=>{const v=vahaState();return v.phase==='korjaus'?vahaLeft()+VAHA.LINKO:vahaLeft();};

// Vaiheiden vaihtuminen. Kutsutaan joka ruudunpäivityksellä ja aina ennen tuohusten valmistusta tai ostoa.
function vahaCheck(){
  const v=vahaState(),here=AREA&&AREA.id==='jukonen';
  if(v.phase==='korjaus'&&S.time>=v.t){
    v.phase='linko';v.t+=VAHA.LINKO;   // linkous alkaa heti korjauksen jälkeen, vaikka pelaaja olisi muualla
    if(here){toast("🔧 Hemmo Piirakka repaired the spinner. Now wax is being spun from the stubs.");sfx.ok();}
    save();
  }
  if(v.phase==='linko'&&S.time>=v.t){
    v.phase=null;v.fresh=true;
    if(here){toast("🕯️ Fresh beeswax has been spun. You can make candles again!");sfx.win();}
    save();
  }
}

// Valintaruudun huomautus, kun tuohuksia ei saa
PRODUCTS.tuohus.block=()=>{
  vahaCheck();const v=vahaState();
  if(v.phase==='korjaus')return`spinner broken · about ${vahaTotal()} s`;
  if(v.phase==='linko')return`out of wax · about ${vahaTotal()} s`;
  return null;
};

// Arpa tuohusten valmistuksessa tai ostossa. Palauttaa true, jos vaha loppui juuri nyt.
PRODUCTS.tuohus.gate=st=>{
  const v=vahaState();
  v.n++;
  if(v.fresh||v.n===1){v.fresh=false;return false;}   // uusi vaha ja aivan ensimmäinen erä onnistuvat aina
  const r=Math.random();
  const ph=r<VAHA.P_KORJAUS?'korjaus':r<VAHA.P_KORJAUS+VAHA.P_LINKO?'linko':null;
  if(!ph)return false;
  v.phase=ph;v.t=S.time+(ph==='korjaus'?VAHA.KORJAUS:VAHA.LINKO);save();
  const own=S.hero==='nunna',who=own?hn():st.seller;
  const lines=[
    own?"Oh no, we're out of beeswax! No wax, no candles."
       :"Oh dear, we're out of candles, and out of beeswax too.",
    "Let's spin wax from the stubs of burnt candles. Then we can make a new batch.",
  ];
  if(ph==='korjaus')lines.push(
    "*The spinner whirrs, coughs up smoke and stops.*",
    "The spinner is broken again. Let's call Hemmo Piirakka, the inventor of the machine.",
  );
  lines.push(`You can make candles again in about ${vahaTotal()} seconds.`);
  say(who,lines,()=>{if(ph==='korjaus'){toast("📞 Calling Hemmo Piirakka, the inventor of the machine");}else sfx.tick();});
  return true;
};

/* ---------------- Hemmo Piirakka ---------------- */
J_NPCS.push({id:'piirakka',look:LOOKS.piirakka,dir:'left',important:()=>false,
  visible:()=>!!(S&&S.vaha&&S.vaha.phase==='korjaus'),
  draw:(c,n,f,time)=>drawPiirakka(c,n,f,time),talk:piirakkaTalk});

function piirakkaTalk(){
  const first=!S.f.piirakkaSeen;S.f.piirakkaSeen=true;
  const half=vahaLeft()<VAHA.KORJAUS/2;
  say(NAMES.piirakka,[
    ...(first?["Hemmo Piirakka, inventor of the machine. This spinner is my invention, so it also breaks down in ways that I invented."]:[]),
    half?"Found it! It was this belt. Or that screw. I'll fix both to be on the safe side."
        :"Still looking for the fault. The machine knows what's wrong with it, but it won't say.",
    `The spinner will be running again in about ${vahaLeft()} seconds.`,
  ]);
}

function drawPiirakka(c,n,f,time){
  drawPerson(c,f.x,f.y,n.look,n.dir,0);
  // haalarin henkselit ja jakoavain, joka heiluu lingon suuntaan
  c.fillStyle='#e0b43a';c.fillRect(f.x-5,f.y-16,2,9);c.fillRect(f.x+3,f.y-16,2,9);
  const a=-0.6+Math.sin(time*7)*0.5;
  c.save();c.translate(f.x-8,f.y-11);c.rotate(a);c.fillStyle='#9a9a9a';c.fillRect(-12,-1.5,12,3);c.fillRect(-15,-3,4,6);c.restore();
  // työkalulaatikko
  c.fillStyle='#c0262a';c.fillRect(f.x+8,f.y-7,12,7);c.fillStyle='#7a1a1a';c.fillRect(f.x+11,f.y-9,6,2);
}

/* ---------------- Linko ---------------- */
// Linko seisoo yrttitarhan vieressä. Linkouksen aikana rumpu pyörii ja vahaa valuu ämpäriin,
// rikkinäisenä kansi on auki ja siitä nousee savua.
function drawLinko(c,time){
  const v=S.vaha||{},x=(52+.5)*T,y=38*T+24;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x,y,12,4,0,0,7);c.fill();
  c.fillStyle='#5a5a5a';c.fillRect(x-9,y-4,3,4);c.fillRect(x+6,y-4,3,4);   // jalat
  c.fillStyle='#b8bcc0';c.fillRect(x-10,y-20,20,17);
  c.fillStyle='#d8dce0';c.fillRect(x-10,y-20,4,17);
  c.fillStyle='#8a8e92';c.beginPath();c.ellipse(x,y-20,10,3.5,0,0,7);c.fill();
  if(v.phase==='korjaus'){
    // kansi auki, savua ja kipinöitä
    c.save();c.translate(x+10,y-21);c.rotate(-1.1);c.fillStyle='#8a8e92';c.beginPath();c.ellipse(-10,0,10,3,0,0,7);c.fill();c.restore();
    for(let i=0;i<3;i++){const k=(time*0.7+i/3)%1;c.fillStyle=`rgba(90,90,90,${0.5*(1-k)})`;c.beginPath();c.arc(x-2+Math.sin(k*6+i)*4,y-24-k*22,2.5+k*5,0,7);c.fill();}
    if(Math.sin(time*13)>0.7){c.fillStyle='#ffd040';for(let i=0;i<4;i++)c.fillRect(x-6+Math.random()*12,y-26-Math.random()*6,1.5,1.5);}
  } else {
    // kampi; linkouksen aikana se pyörii ja rumpu hurisee
    const spin=v.phase==='linko'?time*10:0,cx=x+12,cy=y-12;
    c.strokeStyle='#5a5a5a';c.lineWidth=2;c.beginPath();c.moveTo(x+10,cy);c.lineTo(cx,cy);c.lineTo(cx+Math.cos(spin)*5,cy+Math.sin(spin)*5);c.stroke();
    if(v.phase==='linko'){
      c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;
      for(let i=0;i<3;i++){const a=spin*0.7+i*2.1;c.beginPath();c.ellipse(x,y-12,7,2.5,0,a,a+1.2);c.stroke();}
    }
  }
  // ämpäri ja vahavirta
  c.fillStyle='#c8a050';c.fillRect(x-16,y-7,7,7);c.fillStyle='#e8d090';c.fillRect(x-16,y-7,7,2);
  if(v.phase==='linko'){c.fillStyle='#f0d070';c.fillRect(x-12.5,y-12+((time*20)%4),1.5,5);}
  c.fillStyle='#2a2418';c.font='bold 6px sans-serif';c.textAlign='center';
  if(v.phase==='linko')c.fillText("SPINNING",x,y-27);
}
function drawLinkoTop(c){
  const v=S.vaha;if(!v||!v.phase)return;
  const x=(54+.5)*T,y=38*T-30;   // oikealla ylhäällä, jottei kupla peitä yrttitarhan nimeä
  drawBubble(c,v.phase==='korjaus'?`🔧 Spinner broken · ${vahaTotal()} s`:`🕯️ Wax being spun · ${vahaTotal()} s`,x,y);
}

Object.assign(AREAS.jukonen,(()=>{
  const u=AREAS.jukonen.update,d=AREAS.jukonen.draw,t=AREAS.jukonen.drawTop;
  return{update:dt=>{u(dt);vahaCheck();},draw:(c,time)=>{d(c,time);drawLinko(c,time);},drawTop:c=>{t(c);drawLinkoTop(c);}};
})());

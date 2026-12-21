'use strict';
/* =========================================================================
   Tubettaja Etsijä Man avannossa (talvella)
   - Luhuvaisten lahden rannassa on uintiavanto tikkaineen. Etsijä Man ui siinä
     ja kuvaa videota jalustalla olevalla puhelimella (punainen nauhoitusvalo).
   - Hän pulahtaa välillä pinnan alle ja nousee puhkuen. Puhekuplat puhuvat kameralle.
   - Puhuessa voi tervehtiä kameralle: ensimmäisellä kerralla pääsee videolle (+1 kannatus).
   ========================================================================= */
J_SPOTS.etsija=[50,15];
NAMES.etsija='Tubettaja Etsijä Man';
LOOKS.etsija={robe:'#c0262a',hat:'cap',hatC:'#1a1a1a'};
PLACES.jukonen.push({id:'etsija',name:'Uintiavanto',x:50,y:15});

const ETSIJA_CAM=['Moikka kaikki!','Nolla astetta!','Brrr!','Muistakaa tilata!','Vesi on lämmintä!','Tykkää videosta!'];
const ETSIJA={t:0,bubble:null,bubbleT:0,next:3,dive:0,wasUnder:false};

J_NPCS.push({id:'etsija',look:LOOKS.etsija,dir:'down',important:()=>false,
  visible:()=>WINTER_ON&&!(typeof festOn==='function'&&festOn()),
  draw:(c,n,f,time)=>drawEtsija(c,n,f,time),talk:etsijaTalk});

function etsijaTalk(){
  const f=S.f,first=!f.etsijaSeen;f.etsijaSeen=true;
  ETSIJA.bubble=null;ETSIJA.dive=0;
  const lines=first?[
    'Moikka kaikki, täällä Etsijä Man! Tänään uidaan Jukoveden avannossa.',
    'Ai, hei! Olet just kuvassa. Ei haittaa, katsojat tykkää yllätyksistä.',
  ]:[];
  lines.push(f.damDown?'Kuulin, että Pattoon pato purettiin. Seuraava video kuvataan koskella. Siellä vesi ainakin liikkuu.'
    :pick(['Vesi on nolla astetta ja ilma miinus viisitoista. Vesi tuntuu lämpimältä, kun sinne pääsee.',
           'Joka uinnin jälkeen sanon saman: tämä oli viimeinen kerta. Sitten tulen huomenna uudestaan.',
           'Kamera jäätyi kerran kesken videon. Minä en. Se oli hyvä video.']));
  say(NAMES.etsija,lines,()=>choose(NAMES.etsija,'Mitä teet?',[
    {label:'📹 Tervehdi kameralle',onPick:etsijaCamera},
    {label:'Ei mitään'},
  ]));
}
function etsijaCamera(){
  const h=S.hero==='munkki'?'veli':'sisar';
  if(S.f.etsijaVideo)return say(NAMES.etsija,[`Olit jo edellisellä videolla, ${h}! Katsojat kyselee sinusta kommenteissa.`]);
  say(NAMES.etsija,[
    [hn(),'Terveisiä kaikille! Vapaat kosket!'],
    'Vapaat kosket! Kuulitte sen, kaikki. Laitan tämän videon alkuun.',
  ],()=>{S.f.etsijaVideo=true;sfx.win();toast(`📹 Pääsit Etsijä Manin videolle · ${addSupport(1)}`);save();updateHud();});
}

function etsijaUpdate(dt){
  if(AREA.id!=='jukonen'||!WINTER_ON)return;
  ETSIJA.t+=dt;
  if(ETSIJA.bubbleT>0)ETSIJA.bubbleT-=dt;
  if(ETSIJA.dive>0)ETSIJA.dive=Math.max(0,ETSIJA.dive-dt);
  ETSIJA.next-=dt;
  if(ETSIJA.next<=0&&!dlg){
    ETSIJA.next=4+Math.random()*4;
    if(Math.random()<0.35)ETSIJA.dive=2.2;            // pulahdus pinnan alle
    else{ETSIJA.bubble=pick(ETSIJA_CAM);ETSIJA.bubbleT=2.4;}
  }
  const under=ETSIJA.dive>0.5&&ETSIJA.dive<1.8,f=feet('etsija');
  if(under!==ETSIJA.wasUnder){
    ETSIJA.wasUnder=under;burst(f.x,f.y-6,'#dcecf6',under?8:5);
    if(!under){ETSIJA.bubble='BRRR!';ETSIJA.bubbleT=1.6;}
    if(Math.hypot(f.x-P.x,f.y-P.y)<10*T&&sndReady())noiseBurst(under?0.3:0.18,{vol:0.1,type:'lowpass',f:900});
  }
}

function drawEtsija(c,n,f,time){
  const hx=f.x,hy=f.y-6;
  // avanto lumireunoineen, tikkaat ja höyry
  c.fillStyle='#f3f7fa';c.beginPath();c.ellipse(hx,hy+1,20,9,0,0,7);c.fill();
  c.fillStyle='#cfdde6';c.beginPath();c.ellipse(hx,hy+2,16,7,0,0,7);c.fill();
  c.fillStyle='#173246';c.beginPath();c.ellipse(hx,hy+2,13,5.2,0,0,7);c.fill();
  c.strokeStyle='#9aa4aa';c.lineWidth=1.5;
  c.beginPath();c.moveTo(hx+9,hy+4);c.lineTo(hx+11,hy-10);c.moveTo(hx+14,hy+3);c.lineTo(hx+16,hy-10);c.stroke();
  c.lineWidth=1;for(let k=0;k<3;k++){c.beginPath();c.moveTo(hx+9.5+k*0.5,hy+1-k*4);c.lineTo(hx+14.5+k*0.5,hy+0-k*4);c.stroke();}
  for(let i=0;i<3;i++){const s=(time*0.35+i/3)%1;
    c.fillStyle=`rgba(255,255,255,${0.35*(1-s)})`;c.beginPath();c.arc(hx-6+i*6+Math.sin(time+i)*3,hy-4-s*22,3+s*4,0,7);c.fill();}
  // jalusta ja puhelin, punainen nauhoitusvalo vilkkuu
  const px=hx-26,py=hy+4;
  c.strokeStyle='#2a2a2a';c.lineWidth=1.2;c.beginPath();
  c.moveTo(px,py-14);c.lineTo(px-5,py);c.moveTo(px,py-14);c.lineTo(px+5,py);c.moveTo(px,py-14);c.lineTo(px,py+1);c.stroke();
  c.fillStyle='#1a1a1a';c.fillRect(px-4,py-22,8,9);c.fillStyle='#5a8ab0';c.fillRect(px-3,py-21,6,7);
  if(Math.sin(time*5)>0){c.fillStyle='#e02020';c.beginPath();c.arc(px+3,py-23,1.5,0,7);c.fill();}
  // Etsijä Man: pää ja hartiat vedessä; pulahtaessa painuu pinnan alle
  const d=ETSIJA.dive,sink=d>0?Math.sin(Math.min(1,(2.2-d)/2.2)*Math.PI)*16:0,bob=Math.sin(time*2.2)*1.2;
  c.save();c.beginPath();c.rect(hx-16,hy-50,32,52);c.clip();
  drawPerson(c,hx,hy+14+sink+bob,n.look,n.dir,0);
  c.restore();
  if(sink>12){c.fillStyle='rgba(220,240,255,.8)';for(let i=0;i<3;i++){c.beginPath();c.arc(hx-3+i*3,hy+1-((time*2+i*.3)%1)*2,1.2,0,7);c.fill();}}
  else if(d===0&&Math.sin(time*0.9)>0.6){const sw=Math.sin(time*10)*3;   // vilkuttaa kameralle
    c.strokeStyle=n.look.robe;c.lineWidth=3;c.beginPath();c.moveTo(hx-6,hy-2);c.lineTo(hx-11+sw,hy-12);c.stroke();
    c.fillStyle='#f0c8a0';c.beginPath();c.arc(hx-11+sw,hy-13,2.3,0,7);c.fill();}
}
function drawEtsijaTop(c){
  if(!WINTER_ON||(typeof festOn==='function'&&festOn())||!(ETSIJA.bubbleT>0)||!ETSIJA.bubble||dlg)return;
  const f=feet('etsija');if(Math.hypot(f.x-P.x,f.y-P.y)<60)return;   // vieressä näkyy Puhu-teksti
  drawBubble(c,ETSIJA.bubble,f.x,f.y-40);
}

Object.assign(AREAS.jukonen,(()=>{
  const u=AREAS.jukonen.update,t=AREAS.jukonen.drawTop;
  return{update:(dt)=>{u(dt);etsijaUpdate(dt);},drawTop:(c,time)=>{t(c,time);drawEtsijaTop(c);}};
})());

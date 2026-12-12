'use strict';
/* Äänet. Kaikki äänet tehdään koodilla Web Audio -rajapinnalla, eikä äänitiedostoja tarvita.
   Kantele: Karplus–Strong-kielisynteesi (kohinapurske, joka kiertää lyhyessä viivesilmukassa).
   Kellot: useita sinisävyjä, joiden taajuudet eivät ole harmonisia, ja pitkä häivytys.
   Kohina: valkoista kohinaa suodatettuna (koski, rapina, räsähdys).
   Selain sallii äänet vasta, kun pelaaja on painanut jotain, joten ääni herätetään ensimmäisestä painalluksesta. */

const SND={ctx:null,master:null,on:localStorage.getItem('pattoon-kosket-aani')!=='0',
  strings:{},noise:null,river:null,riverGain:null,nextCoo:20,beepT:0};

function sndInit(){
  if(SND.ctx){if(SND.ctx.state==='suspended')SND.ctx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=SND.ctx=new AC();
  const comp=c.createDynamicsCompressor();comp.connect(c.destination);
  SND.master=c.createGain();SND.master.gain.value=SND.on?0.8:0;SND.master.connect(comp);
  // valkoinen kohina 2 sekunnin puskuriin, jota käytetään monessa äänessä
  const n=SND.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // kosken kohina: kohina silmukkana suotimien läpi, voimakkuutta säädetään pelaajan sijainnin mukaan
  const src=c.createBufferSource();src.buffer=n;src.loop=true;
  const bp=c.createBiquadFilter();bp.type='lowpass';bp.frequency.value=900;
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;
  SND.riverGain=c.createGain();SND.riverGain.gain.value=0;
  src.connect(bp);bp.connect(hp);hp.connect(SND.riverGain);SND.riverGain.connect(SND.master);src.start();
}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,sndInit,{capture:true,passive:true}));

function setSound(on){
  SND.on=on;localStorage.setItem('pattoon-kosket-aani',on?'1':'0');
  if(SND.master)SND.master.gain.setTargetAtTime(on?0.8:0,SND.ctx.currentTime,0.05);
  const b=$('muteBtn');if(b){b.textContent=on?'🔊':'🔇';b.title=on?'Mykistä äänet (M)':'Äänet päälle (M)';}
}
const sndReady=()=>SND.ctx&&SND.on&&SND.ctx.state==='running';
const sndNow=()=>SND.ctx.currentTime;

/* ---------------- Rakennuspalikat ---------------- */
// Yksi kantelen kielen näppäys. Kielen ääni lasketaan kerran ja tallennetaan.
function pluck(freq,when=0,vol=0.35,len=1.6){
  if(!sndReady())return;
  const c=SND.ctx,key=Math.round(freq);
  if(!SND.strings[key]){
    const sr=c.sampleRate,N=Math.round(sr/freq),buf=c.createBuffer(1,Math.floor(sr*len),sr),d=buf.getChannelData(0);
    const ring=new Float32Array(N);for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;
    for(let i=0,p=0;i<d.length;i++){const nx=(p+1)%N;d[i]=ring[p];ring[p]=0.497*(ring[p]+ring[nx]);p=nx;}
    SND.strings[key]=buf;
  }
  const s=c.createBufferSource(),g=c.createGain();s.buffer=SND.strings[key];g.gain.value=vol;
  s.connect(g);g.connect(SND.master);s.start(sndNow()+when);
}
function tone(freq,dur,{type='sine',vol=0.2,when=0,to=null,attack=0.005}={}){
  if(!sndReady())return;
  const c=SND.ctx,o=c.createOscillator(),g=c.createGain(),t=sndNow()+when;
  o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(SND.master);o.start(t);o.stop(t+dur+0.05);
}
function noiseBurst(dur,{vol=0.3,type='lowpass',f=1000,f2=null,q=1,when=0}={}){
  if(!sndReady())return;
  const c=SND.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain(),t=sndNow()+when;
  s.buffer=SND.noise;s.loop=true;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);
  if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(SND.master);s.start(t);s.stop(t+dur+0.05);
}
// Kirkonkello: epäharmoniset osasävelet ja pitkä soiminen
function bell(freq,when=0,vol=0.12){
  [[0.5,1],[1,0.8],[1.19,0.5],[1.56,0.4],[2,0.35],[2.74,0.2],[3.76,0.12]].forEach(([m,a])=>tone(freq*m,4.5/m+0.6,{vol:vol*a,when,attack:0.003}));
}

/* ---------------- Pelin äänet ---------------- */
const KANTELE=[293.66,329.63,349.23,392,440];   // viisikielinen kantele: D E F G A
const sfx={
  bells(){[0,1.3,2.6].forEach((w,i)=>bell(i===1?220:196,w));},
  talk(){pluck(KANTELE[Math.floor(Math.random()*5)],0,0.12,0.8);},
  tick(){tone(1400,0.04,{vol:0.05,type:'triangle'});},
  kantele(){[0,2,4,3,4].forEach((k,i)=>pluck(KANTELE[k]*(i===4?2:1),i*0.11,0.3));},
  win(){[0,2,4].forEach((k,i)=>pluck(KANTELE[k],i*0.09,0.32));pluck(KANTELE[0]*2,0.3,0.35);},
  ok(){pluck(KANTELE[2],0,0.3);pluck(KANTELE[4],0.08,0.3);},
  cup(){tone(2637,0.35,{vol:0.12});tone(3951,0.25,{vol:0.07});tone(1760,0.2,{vol:0.06,when:0.09});},   // kahvikupin kilahdus
  fail(){pluck(KANTELE[3],0,0.3);pluck(KANTELE[1],0.18,0.3);pluck(KANTELE[0]/2,0.36,0.35);},
  coin(){tone(988,0.09,{type:'square',vol:0.06});tone(1319,0.3,{type:'square',vol:0.06,when:0.08});},
  paper(){noiseBurst(0.25,{vol:0.25,type:'bandpass',f:3000,q:0.8});noiseBurst(0.2,{vol:0.18,type:'bandpass',f:5000,q:0.8,when:0.18});},
  bus(){tone(220,0.35,{type:'square',vol:0.05});tone(277,0.5,{type:'square',vol:0.05,when:0.38});},
  bubble(){tone(260+Math.random()*120,0.09,{vol:0.08,to:900});},
  pike(){noiseBurst(0.45,{vol:0.35,type:'bandpass',f:900,f2:150,q:2});tone(90,0.3,{vol:0.25,to:45});},
  beep(){tone(660,0.12,{type:'triangle',vol:0.07});},
  crash(){noiseBurst(2.8,{vol:0.6,f:1600,f2:80});tone(55,2.5,{vol:0.4,to:30});noiseBurst(1.2,{vol:0.3,type:'highpass',f:2000,when:0.15});},
  // Joutsenen sähkökitara: särötetty kvinttisointu ja lyhyt riffi
  riff(){[[82.4,0,.16],[82.4,.18,.16],[98,.36,.16],[110,.54,.3],[82.4,.9,.5]].forEach(([f,w,d])=>{tone(f,d,{type:'sawtooth',vol:0.05,when:w});tone(f*1.5,d,{type:'sawtooth',vol:0.035,when:w});tone(f*2,d,{type:'square',vol:0.02,when:w});});},
  thunder(){noiseBurst(2.6,{vol:0.5,f:400,f2:60,q:0.7});noiseBurst(1.2,{vol:0.3,f:900,f2:120,when:0.1});tone(45,2.2,{vol:0.25,to:30});},
  coo(){[[0,0.45],[0.55,0.25],[0.85,0.5]].forEach(([w,d])=>tone(430,d,{vol:0.06,when:w,to:360,attack:0.08}));},   // kyyhky: huu-hu-huu
};

// Ilmoitukset saavat äänen sisältönsä mukaan, joten jokaista kohtaa ei tarvitse muuttaa erikseen
function toastSound(text){
  if(text.includes('💰'))sfx.coin();
  else if(text.includes('🚌'))sfx.bus();
  else if(/🃏|🏛️|📋|📣|🛒/.test(text))sfx.kantele();
  else sfx.tick();
}

// Kutsutaan joka ruudunpäivityksellä: kosken kohina ja satunnaiset kyyhkyt Jukovedellä
function soundUpdate(dt){
  if(!SND.ctx||!S)return;
  let g=0;
  if(AREA&&AREA.id==='jukonen'){
    const dx=P.x-60.5*T,dy=P.y-22*T,d=Math.hypot(dx,dy)/T;   // koski on padon kohdalla
    g=(S.f.damDown?0.22:0.06)*Math.max(0,1-d/22);
    if(!uiBlocked()){SND.nextCoo-=dt;if(SND.nextCoo<=0){SND.nextCoo=25+Math.random()*30;sfx.coo();}}
  }
  if(ML.open)g=0;
  SND.riverGain.gain.setTargetAtTime(g,SND.ctx.currentTime,0.3);
}

// Mykistysnappi HUDissa (myös M-näppäin, ks. main.js)
$('muteBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sndInit();setSound(!SND.on);});
setSound(SND.on);

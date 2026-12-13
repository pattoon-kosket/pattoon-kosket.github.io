'use strict';
/* Äänet. Kaikki äänet tehdään koodilla Web Audio -rajapinnalla, eikä äänitiedostoja tarvita.
   Kantele: Karplus–Strong-kielisynteesi (kohinapurske, joka kiertää lyhyessä viivesilmukassa).
   Kellot: useita sinisävyjä, joiden taajuudet eivät ole harmonisia, ja pitkä häivytys.
   Kohina: valkoista kohinaa suodatettuna (koski, rapina, räsähdys).
   Selain sallii äänet vasta, kun pelaaja on painanut jotain, joten ääni herätetään ensimmäisestä painalluksesta. */

const SND={ctx:null,master:null,on:localStorage.getItem('pattoon-kosket-aani')!=='0',
  strings:{},noise:null,river:null,riverGain:null,nextCoo:20,beepT:0};

const SND_VOL=1,SND_BOOST=2.6;
// iPhone: soita äänet median tavoin, jolloin äänetön tila ei mykistä peliä (Safari 16.4 ->)
try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
function sndInit(){
  if(SND.ctx){if(SND.ctx.state!=='running')SND.ctx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=SND.ctx=new AC();
  // Äänet vahvistetaan ja kulkevat rajoittimen läpi: hiljaiset äänet kuuluvat myös puhelimen
  // kaiuttimesta, mutta kovat äänet eivät säry.
  const comp=SND.comp=c.createDynamicsCompressor();
  comp.threshold.value=-14;comp.knee.value=8;comp.ratio.value=12;comp.attack.value=0.003;comp.release.value=0.2;
  const boost=c.createGain();boost.gain.value=SND_BOOST;
  boost.connect(comp);comp.connect(c.destination);
  SND.master=c.createGain();SND.master.gain.value=SND.on?SND_VOL:0;SND.master.connect(boost);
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
// iPhonessa ääni herää vasta sormen nostosta (touchend) tai napautuksesta, joten kuunnellaan kaikkia.
['pointerdown','pointerup','touchstart','touchend','click','keydown'].forEach(ev=>addEventListener(ev,sndInit,{capture:true,passive:true}));
// Kun peli palaa taustalta (esim. puhelun jälkeen), ääni herätetään uudelleen seuraavasta kosketuksesta
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SND.ctx&&SND.ctx.state!=='running')SND.ctx.resume().catch(()=>{});});

function setSound(on){
  SND.on=on;localStorage.setItem('pattoon-kosket-aani',on?'1':'0');
  if(SND.master)SND.master.gain.setTargetAtTime(on?SND_VOL:0,SND.ctx.currentTime,0.05);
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

/* ---------------- Sähkökitara ----------------
   Kielen ääni tehdään samalla Karplus–Strong-tavalla kuin kanteleessa, mutta pidemmällä soinnilla.
   Sen jälkeen ääni kulkee särön (waveshaper) ja kaappisuotimen läpi, jolloin se kuulostaa
   vahvistimesta soitetulta kitaralta. Sävelet ovat niin korkealla, että ne kuuluvat myös
   puhelimen kaiuttimesta. */
function gtrBus(){
  if(SND.gtr)return SND.gtr;
  const c=SND.ctx,ws=c.createWaveShaper(),cv=new Float32Array(1024);
  for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(x*6)/Math.tanh(6);}
  ws.curve=cv;ws.oversample='2x';
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=110;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.Q.value=0.9;
  const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=900;mid.gain.value=5;
  const out=c.createGain();out.gain.value=0.3;
  ws.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(out);out.connect(SND.master);
  return SND.gtr=ws;
}
function gtrString(freq){
  const c=SND.ctx,key='g'+Math.round(freq);
  if(!SND.strings[key]){
    const sr=c.sampleRate,N=Math.round(sr/freq),buf=c.createBuffer(1,Math.floor(sr*1.4),sr),d=buf.getChannelData(0);
    const ring=new Float32Array(N);for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;
    for(let i=0,p=0;i<d.length;i++){const nx=(p+1)%N;d[i]=ring[p];ring[p]=0.4995*(ring[p]+ring[nx]);p=nx;}
    SND.strings[key]=buf;
  }
  return SND.strings[key];
}
// Yksi kitaran näppäys. mute = kämmenellä vaimennettu lyhyt "tsunk".
function gtrNote(freq,when,dur,vol,mute){
  const c=SND.ctx,s=c.createBufferSource(),g=c.createGain(),t=sndNow()+when;
  s.buffer=gtrString(freq);
  g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0.0001,t+(mute?0.03:dur*0.8),mute?0.03:0.08);
  s.connect(g);g.connect(gtrBus());s.start(t);s.stop(t+dur+0.5);
}
const E3=164.81,gtrSemi=n=>E3*Math.pow(2,n/12);
// Fraasit: [puolisävel E3:sta, alkuaika iskuina, kesto iskuina, laji] (p = kvinttisointu, m = vaimennettu, n = yksittäinen sävel)
const GTR_BEAT=0.19;
const GTR_PHRASES=[
  [[0,0,1,'p'],[0,1,1,'p'],[3,2,1,'p'],[5,3,2,'p'],[0,5,0.5,'m'],[0,5.5,0.5,'m'],[0,6,2,'p']],
  [[0,0,.5,'m'],[0,.5,.5,'m'],[0,1,.5,'m'],[0,1.5,.5,'m'],[7,2,1,'p'],[5,3,1,'p'],[0,4,.5,'m'],[0,4.5,.5,'m'],[3,5,1,'p'],[0,6,2,'p']],
  [[12,0,1,'n'],[15,1,1,'n'],[17,2,1,'n'],[19,3,.5,'n'],[17,3.5,.5,'n'],[15,4,1,'n'],[12,5,1,'n'],[10,6,1,'n'],[12,7,2,'n']],
  [[5,0,1,'p'],[5,1,.5,'m'],[5,1.5,.5,'m'],[3,2,1,'p'],[3,3,.5,'m'],[3,3.5,.5,'m'],[0,4,1,'p'],[-2,5,1,'p'],[0,6,3,'p']],
];
// Soittaa fraasin ja palauttaa sen keston sekunteina
function gtrPhrase(ph,vol=1){
  if(!sndReady())return 0;
  let end=0;
  ph.forEach(([n,w,d,k])=>{
    const t=w*GTR_BEAT,dur=d*GTR_BEAT,f=gtrSemi(n);end=Math.max(end,t+dur);
    if(k==='n')gtrNote(f,t,dur+0.2,0.55*vol,false);
    else {gtrNote(f,t,dur,0.4*vol,k==='m');gtrNote(f*1.5,t+0.008,dur,0.3*vol,k==='m');if(k==='p')gtrNote(f*2,t+0.016,dur,0.2*vol,false);}
  });
  return end;
}

/* ---------------- Pelin äänet ---------------- */
const KANTELE=[293.66,329.63,349.23,392,440];   // viisikielinen kantele: D E F G A
const sfx={
  bells(){[0,1.3,2.6].forEach((w,i)=>bell(i===1?220:196,w));},
  talk(){pluck(KANTELE[Math.floor(Math.random()*5)],0,0.2,0.8);},
  tick(){tone(1400,0.05,{vol:0.1,type:'triangle'});},
  kantele(){[0,2,4,3,4].forEach((k,i)=>pluck(KANTELE[k]*(i===4?2:1),i*0.11,0.3));},
  win(){[0,2,4].forEach((k,i)=>pluck(KANTELE[k],i*0.09,0.32));pluck(KANTELE[0]*2,0.3,0.35);},
  ok(){pluck(KANTELE[2],0,0.3);pluck(KANTELE[4],0.08,0.3);},
  cup(){tone(2637,0.35,{vol:0.22});tone(3951,0.25,{vol:0.12});tone(1760,0.2,{vol:0.12,when:0.09});},   // kahvikupin kilahdus
  fail(){pluck(KANTELE[3],0,0.3);pluck(KANTELE[1],0.18,0.3);pluck(KANTELE[0]/2,0.36,0.35);},
  coin(){tone(988,0.09,{type:'square',vol:0.14});tone(1319,0.3,{type:'square',vol:0.14,when:0.08});},
  paper(){noiseBurst(0.25,{vol:0.5,type:'bandpass',f:3000,q:0.8});noiseBurst(0.2,{vol:0.35,type:'bandpass',f:5000,q:0.8,when:0.18});},
  bus(){tone(440,0.35,{type:'square',vol:0.12});tone(554,0.5,{type:'square',vol:0.12,when:0.38});},
  bubble(){tone(260+Math.random()*120,0.09,{vol:0.08,to:900});},
  pike(){noiseBurst(0.45,{vol:0.35,type:'bandpass',f:900,f2:150,q:2});tone(90,0.3,{vol:0.25,to:45});},
  beep(){tone(660,0.12,{type:'triangle',vol:0.15});},
  crash(){noiseBurst(2.8,{vol:0.6,f:1600,f2:80});tone(55,2.5,{vol:0.4,to:30});noiseBurst(1.2,{vol:0.3,type:'highpass',f:2000,when:0.15});},
  // Joutsenen sähkökitara: lyhyt riffi vilkutuksen ja juttelun yhteydessä
  riff(vol=1){gtrPhrase(GTR_PHRASES[0],vol);},
  thunder(){noiseBurst(2.6,{vol:0.5,f:400,f2:60,q:0.7});noiseBurst(1.2,{vol:0.3,f:900,f2:120,when:0.1});tone(45,2.2,{vol:0.25,to:30});},
  coo(){[[0,0.45],[0.55,0.25],[0.85,0.5]].forEach(([w,d])=>tone(430,d,{vol:0.12,when:w,to:360,attack:0.08}));},   // kyyhky: huu-hu-huu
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
    g=(S.f.damDown?0.3:0.1)*Math.max(0,1-d/22);
    if(!uiBlocked()){SND.nextCoo-=dt;if(SND.nextCoo<=0){SND.nextCoo=25+Math.random()*30;sfx.coo();}}
  }
  if(ML.open)g=0;
  SND.riverGain.gain.setTargetAtTime(g,SND.ctx.currentTime,0.3);
}

// Mykistysnappi HUDissa (myös M-näppäin, ks. main.js)
$('muteBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sndInit();setSound(!SND.on);if(SND.on)setTimeout(()=>sfx.ok(),60);});
setSound(SND.on);

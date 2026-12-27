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
  const b=$('muteBtn');if(b){b.textContent=on?'🔊':'🔇';b.title=on?"Mute sound (M)":"Turn sound on (M)";}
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
// Joulurockin kitara: rajumpi särö ja kirkkaampi kaappi
function gtrRockBus(){
  if(SND.gtrR)return SND.gtrR;
  const c=SND.ctx,ws=c.createWaveShaper(),cv=new Float32Array(2048);
  for(let i=0;i<2048;i++){const x=i/1023.5-1;cv[i]=Math.tanh(x*22)/Math.tanh(22);}
  ws.curve=cv;ws.oversample='4x';
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=80;
  const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=1400;mid.gain.value=6;mid.Q.value=0.8;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;lp.Q.value=0.8;
  const out=c.createGain();out.gain.value=0.2;
  ws.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(out);out.connect(SND.master);
  return SND.gtrR=ws;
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
// Yksi kitaran näppäys. mute = kämmenellä vaimennettu lyhyt "tsunk", bend = venytys puolisävelinä.
function gtrNote(freq,when,dur,vol,mute,bend){
  const c=SND.ctx,s=c.createBufferSource(),g=c.createGain(),t=sndNow()+Math.max(0,when);
  s.buffer=gtrString(freq);
  if(bend){s.playbackRate.setValueAtTime(1,t+0.04);s.playbackRate.linearRampToValueAtTime(Math.pow(2,bend/12),t+0.16);}
  g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0.0001,t+(mute?0.03:dur*0.8),mute?0.03:0.08);
  s.connect(g);g.connect(BL.rock?gtrRockBus():gtrBus());s.start(t);s.stop(t+dur+0.5);
}
const E3=164.81,gtrSemi=n=>E3*Math.pow(2,n/12);

/* ---------------- Joutsenen blues ----------------
   Shuffle-komppi: jokainen isku jaetaan kolmeen osaan (triolikahdeksasosat), ja komppi soittaa
   pitkä–lyhyt-parin. Komppi on klassinen boogie: pohjasävel ja kvintti, seksti ja pieni septimi.
   Soolot käyttävät pentatonista bluesasteikkoa ja venytettyjä "sinisiä säveliä".
   - Osinkoblues (patoaikana): vain yksi sointu, E. "Eikä sitä ole korotettu kymmeneen vuoteen."
   - Koskiblues (padon purkamisen jälkeen): oikea 12 tahdin blues, E–A–B. */
const BLUES_U=0.18;                               // yksi triolikahdeksasosa sekunteina (noin 110 iskua minuutissa)
const BLUES_BAR=12*BLUES_U;
const BLUES_SONGS={
  osinko:{name:"Dividend Blues",bars:[0,0,0,0,0,0,0,0,0,0,0,0]},
  koski: {name:"Rapids Blues", bars:[0,0,0,0,5,5,0,0,7,5,0,7]},
  // Joulun aikaan: vanha kansainvälinen joululaulu (Jingle Bells, 1857, tekijänoikeus vapaa) shuffle-bluesina E-duurissa.
  // Melodia: [puolisävel E3:sta, alku triolikahdeksasosina, kesto]
  kulkuset:{name:"Jingle Bells",kello:true,bars:[0,0,0,0,5,0,2,7, 0,0,0,0,5,0,7,0],melody:[
    [[16,0,3],[16,3,3],[16,6,6]],[[16,0,3],[16,3,3],[16,6,6]],[[16,0,3],[19,3,3],[12,6,5],[14,11,1]],[[16,0,12]],
    [[17,0,3],[17,3,3],[17,6,5],[17,11,1]],[[17,0,3],[16,3,3],[16,6,3],[16,9,2],[16,11,1]],[[16,0,3],[14,3,3],[14,6,3],[16,9,3]],[[14,0,6],[19,6,6]],
    [[16,0,3],[16,3,3],[16,6,6]],[[16,0,3],[16,3,3],[16,6,6]],[[16,0,3],[19,3,3],[12,6,5],[14,11,1]],[[16,0,12]],
    [[17,0,3],[17,3,3],[17,6,5],[17,11,1]],[[17,0,3],[16,3,3],[16,6,3],[16,9,2],[16,11,1]],[[19,0,3],[19,3,3],[17,6,3],[14,9,3]],[[12,0,9]],
  ]},
};
// [puolisävel E3:sta, alku triolikahdeksasosina, kesto, venytys]
const BLUES_LICKS={
  a:[[19,0,2],[22,2,1],[24,3,3],[22,6,2],[19,8,1],[17,9,3]],                  // H D E D H A
  b:[[15,0,2,1],[12,2,1],[15,3,2,1],[12,5,1],[10,6,3],[12,9,3]],               // venytetty G kohti G#:tä
  c:[[12,0,1],[15,1,2,1],[17,3,1],[18,4,1],[19,5,3],[22,8,1],[24,9,3,2]],      // nousu sinisen sävelen B♭ kautta
  turn:[[24,0,2],[23,2,1],[22,3,2],[21,5,1],[19,6,3]],                          // kromaattinen käännös alas
};
function bluesLick(l,t0,vol){l.forEach(([n,w,d,bd])=>gtrNote(gtrSemi(n),t0+w*BLUES_U,d*BLUES_U+0.15,0.6*vol,false,bd||0));}
// Yksi tahti boogie-komppia soinnulle r (puolisävelinä E:stä)
function bluesComp(r,t0,vol,half){
  const iv=[7,7,9,9,10,10,9,9];
  for(let q=0;q<(half?2:4);q++)[0,1].forEach(k=>{
    const w=t0+(q*3+k*2)*BLUES_U,d=(k?1:2)*BLUES_U,i=iv[q*2+k];
    gtrNote(gtrSemi(r),w,d,0.42*vol,false);gtrNote(gtrSemi(r+i),w+0.006,d,0.3*vol,false);
  });
}
const BL={on:false,next:0,bar:0,song:'osinko',rock:false};
// Kutsutaan joka ruudunpäivityksellä, kun Joutsen soittaa. Tahdit ajastetaan äänikellon mukaan,
// joten rytmi pysyy tasaisena, vaikka ruudunpäivitys nykisi.
function bluesTick(song,vol){
  if(!sndReady()){BL.on=false;return;}
  const now=sndNow();
  if(!BL.on||BL.song!==song){BL.on=true;BL.song=song;BL.bar=0;BL.next=now+0.15;}
  if(BL.next<now)BL.next=now+0.05;                // ruudunpäivitys pysähtyi hetkeksi: jatketaan tästä
  while(BL.next-now<1.2){
    if(BLUES_SONGS[song].melody){                 // laulumelodia ja komppi, kulkuset neljäsosilla
      const S_=BLUES_SONGS[song],i=BL.bar%S_.bars.length,w=BL.next-now;
      bluesComp(S_.bars[i],w,vol*0.4,false);bluesLick(S_.melody[i],w,vol*1.35);
      if(S_.kello)for(let q=0;q<4;q++)noiseBurst(0.07,{vol:0.07*vol,type:'highpass',f:6500,when:w+q*3*BLUES_U});
      BL.next+=BLUES_BAR;BL.bar++;continue;
    }
    const S_=BLUES_SONGS[song],i=BL.bar%12,chorus=Math.floor(BL.bar/12)%2,r=S_.bars[i],w=BL.next-now;
    const lick=i===11?'turn':chorus===0?{3:'a',7:'b'}[i]:{1:'c',5:'a',9:'b'}[i];
    if(i===11){bluesLick(BLUES_LICKS.turn,w,vol);gtrNote(gtrSemi(7),w+9*BLUES_U,3*BLUES_U,0.42*vol,false);gtrNote(gtrSemi(17),w+9*BLUES_U+0.006,3*BLUES_U,0.3*vol,false);}
    else if(lick){bluesComp(r,w,vol*0.7,true);bluesLick(BLUES_LICKS[lick],w,vol);}
    else bluesComp(r,w,vol,false);
    BL.next+=BLUES_BAR;BL.bar++;
  }
}
function bluesStop(){BL.on=false;}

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
  riff(vol=1){if(sndReady())bluesLick(BLUES_LICKS.c,0.02,vol);},
  thunder(){noiseBurst(2.6,{vol:0.5,f:400,f2:60,q:0.7});noiseBurst(1.2,{vol:0.3,f:900,f2:120,when:0.1});tone(45,2.2,{vol:0.25,to:30});},
  slap(){noiseBurst(0.12,{vol:0.7,type:'bandpass',f:1600,q:0.6});tone(150,0.2,{vol:0.3,to:55});noiseBurst(0.35,{vol:0.18,type:'highpass',f:3500,when:0.06});},   // märkä lätsähdys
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

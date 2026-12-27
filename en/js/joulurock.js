'use strict';
/* =========================================================================
   Joutsenin joulurock: Kulkuset (Jingle Bells, 1857, tekijänoikeudeton)
   - Kova sähköinen versio: rajumpi särö, palm mute -voimasoinnut, rummut ja kulkuset.
     Tempo on noin 154 iskua minuutissa, ja kahdeksasosat ovat suoria (rock, ei shuffle).
   - Joutsen laulaa englanniksi mikrofonitelineeseen. Laulu on formanttisyntetisaattori:
     vokaalit muodostetaan suodattimilla, ja sanat näkyvät puhekuplassa tahdissa.
   - 24 tahdin kierto: 16 tahtia laulua (kertosäe kahdesti), sitten 8 tahdin soolo,
     jonka ajan Joutsen soittaa kitara niskan takana.
   ========================================================================= */
const RU=0.13;                       // yksi tahdin kahdestoistaosa sekunteina
const RBAR=12*RU;

// Laulun sanat (julkista, vuoden 1857 tekstiä) ja tavujen vokaalit tahdeittain
const ROCK_SYL=[
  ['i','uh','e'],['i','uh','e'],['i','uh','o','uh'],['e'],
  ['o','a','uh','i'],['i','u','a','i','uh'],['uh','o','o','e'],['e','e'],
  ['i','uh','e'],['i','uh','e'],['i','uh','o','uh'],['e'],
  ['o','a','uh','i'],['i','u','a','i','uh'],['uh','o','o','e'],['e'],
];
const ROCK_LINES=['Jingle bells, jingle bells,','jingle all the way!','Oh, what fun it is to ride in a','one-horse open sleigh, hey!',
                  'Jingle bells, jingle bells,','jingle all the way!','Oh, what fun it is to ride in a','one-horse open sleigh!'];
const FORMANTS={a:[730,1090,2440],e:[530,1840,2480],i:[390,1990,2550],o:[570,840,2410],u:[320,870,2240],uh:[640,1190,2390]};
// Kulkusten melodia suorina kahdeksasosina (shuffle-version kolmosjaosta: kohta 11 -> 10.5)
const ROCK_MEL=BLUES_SONGS.kulkuset.melody.map(bar=>{
  const b=bar.map(([n,p,d])=>[n,p%3===2?p-0.5:p,d]);
  return b.map(([n,p,d],k)=>[n,p,Math.min(d,(k+1<b.length?b[k+1][1]:12)-p)]);
});
const ROCK_CHORDS=[0,0,0,0,5,0,2,7, 0,0,0,0,5,0,7,0];
const ROCK={ev:[]};

/* ---------------- Rummut ---------------- */
function rKick(w,v){tone(150,0.2,{vol:0.55*v,when:w,to:42,attack:0.002});noiseBurst(0.015,{vol:0.15*v,type:'highpass',f:3000,when:w});}
function rSnare(w,v){noiseBurst(0.17,{vol:0.32*v,type:'bandpass',f:2200,q:0.6,when:w});tone(200,0.09,{vol:0.18*v,when:w,to:150});}
function rHat(w,v,open){noiseBurst(open?0.2:0.035,{vol:0.07*v,type:'highpass',f:8500,when:w});}
function rCrash(w,v){noiseBurst(1.4,{vol:0.13*v,type:'highpass',f:5000,when:w});}
function rBells(w,v){noiseBurst(0.08,{vol:0.06*v,type:'bandpass',f:7000,q:3,when:w});noiseBurst(0.06,{vol:0.04*v,type:'bandpass',f:9500,q:3,when:w+0.03});}

/* ---------------- Laulu ---------------- */
function sing(semi,when,dur,vow,vol){
  const c=SND.ctx,t=sndNow()+Math.max(0,when),f0=gtrSemi(semi-12),F=FORMANTS[vow]||FORMANTS.a;
  const g=c.createGain(),pre=c.createGain();pre.gain.value=1;
  const oscs=[0,7].map(cent=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.detune.value=cent;o.connect(pre);return o;});
  // vibrato pitkissä sävelissä
  const lfo=c.createOscillator(),ld=c.createGain();lfo.frequency.value=5.6;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(f0*0.012,t+Math.min(dur,0.5));
  lfo.connect(ld);oscs.forEach(o=>ld.connect(o.frequency));
  F.forEach((fr,k)=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=[4,6,8][k];
    const fg=c.createGain();fg.gain.value=[1.6,0.9,0.5][k];pre.connect(bp);bp.connect(fg);fg.connect(g);});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.035);
  g.gain.setValueAtTime(vol,t+Math.max(0.04,dur-0.06));g.gain.linearRampToValueAtTime(0,t+dur);
  g.connect(SND.master);
  [...oscs,lfo].forEach(o=>{o.start(t);o.stop(t+dur+0.05);});
  noiseBurst(0.03,{vol:0.05*vol/0.5,type:'bandpass',f:3500,q:1.5,when});     // konsonantin alku
}

/* ---------------- Tahti kerrallaan ---------------- */
function rockBar(i,w,vol,abs){
  ROCK.ev.push({t:abs,bar:i});
  const solo=i>=16,k=solo?i-16:i,r=ROCK_CHORDS[k];
  // rummut: bassorumpu 1, 2+ ja 3, virveli 2 ja 4, hi-hat kahdeksasosina
  for(let e=0;e<8;e++)rHat(w+e*1.5*RU,vol,e===7&&(i%4===3));
  [0,4.5,6].forEach(p=>rKick(w+p*RU,vol));[3,9].forEach(p=>rSnare(w+p*RU,vol));
  if(i%8===7)[9,10,10.5,11,11.5].forEach(p=>rSnare(w+p*RU,vol*0.8));   // fillit
  if(i%8===0)rCrash(w,vol);
  for(let q=0;q<4;q++)rBells(w+q*3*RU,vol);
  // voimasoinnut: matala pohjasävel, kvintti ja oktaavi; iskun alut soivat, välit vaimennettuina
  for(let e=0;e<8;e++){const ww=w+e*1.5*RU,acc=e===0||e===4||e===6,m=!acc;
    [r-12,r-5,r].forEach((n,j)=>gtrNote(gtrSemi(n),ww+j*0.004,acc?1.4*RU:0.6*RU,(acc?0.34:0.26)*vol*(j?0.8:1)*(solo?1:0.6),m));}
  if(!solo){
    // laulu ja kitara tuplaa melodiaa hiljaa
    ROCK_MEL[k].forEach(([n,p,d],j)=>{
      sing(n,w+p*RU,d*RU*0.95,ROCK_SYL[k][j]||'a',1.3*vol);
      gtrNote(gtrSemi(n),w+p*RU,d*RU,0.12*vol,false);
    });
  } else {
    // soolo oktaavia ylempänä, venytykset pitkiin säveliin ja bluesnuolet väliin
    if(k===3)bluesLick(BLUES_LICKS.c.map(([n,p,d,b])=>[n+12,p,d,b]),w,vol*0.9);
    else if(k===7)bluesLick(BLUES_LICKS.turn.map(([n,p,d,b])=>[n+12,p,d,b]),w,vol*0.9);
    else ROCK_MEL[k].forEach(([n,p,d])=>gtrNote(gtrSemi(n+12),w+p*RU,d*RU+0.1,0.55*vol,false,d>=5?2:0));
  }
}
function rockTick(vol){
  if(!sndReady()){BL.on=false;BL.rock=false;return;}
  const now=sndNow();
  if(!BL.on||BL.song!=='kulkuset'){BL.on=true;BL.song='kulkuset';BL.bar=0;BL.next=now+0.15;ROCK.ev=[];}
  BL.rock=true;
  if(BL.next<now)BL.next=now+0.05;
  while(BL.next-now<1.2){rockBar(BL.bar%24,BL.next-now,vol,BL.next);BL.next+=RBAR;BL.bar++;}
  while(ROCK.ev.length>2&&ROCK.ev[1].t<now)ROCK.ev.shift();
}
const baseBluesTick=bluesTick,baseBluesStop=bluesStop;
bluesTick=function(song,vol){if(song==='kulkuset')return rockTick(vol);BL.rock=false;baseBluesTick(song,vol);};
bluesStop=function(){BL.rock=false;baseBluesStop();};

// Missä kohtaa kappaletta ollaan nyt (tahti 0–23). Ilman ääntä kuva kulkee kellon mukaan.
function rockBarNow(time){
  if(sndReady()&&BL.rock&&ROCK.ev.length){const now=sndNow();let b=null;for(const e of ROCK.ev)if(e.t<=now)b=e.bar;return b;}
  return Math.floor(time/RBAR)%24;
}
function rockOn(n){return typeof XMAS_ON!=='undefined'&&XMAS_ON&&n&&n.playing;}

/* ---------------- Piirto ---------------- */
const baseDrawMokki=drawMokki;
drawMokki=function(c,n,f,time){
  if(n.id!=='joutsen'||!rockOn(n))return baseDrawMokki(c,n,f,time);
  const bar=rockBarNow(performance.now()/1000),solo=bar!==null&&bar>=16;
  const bob=-Math.abs(Math.sin(time*Math.PI/(3*RU)))*2.2,g={x:f.x,y:f.y+bob};
  if(!solo){
    baseDrawMokki(c,n,g,time);
    // mikrofoniteline: Joutsen laulaa siihen
    const mx=f.x-10,hy=g.y-21;
    c.strokeStyle='#222';c.lineWidth=1.3;c.beginPath();c.moveTo(mx,f.y);c.lineTo(mx,hy+6);c.lineTo(f.x-5,hy+3);c.stroke();
    c.beginPath();c.moveTo(mx-5,f.y);c.lineTo(mx+5,f.y);c.stroke();
    c.fillStyle='#333';c.beginPath();c.arc(f.x-4,hy+2.5,1.8,0,7);c.fill();
    return;
  }
  // soolo kitara niskan takana: kitara piirretään ennen hahmoa, kädet nostetaan ylös
  const fest=typeof festOn==='function'&&festOn(),hy=g.y-21,gy=hy+6,sw=Math.sin(time*24)*1.5;
  const ax=fest?f.x+18:53.6*T+6,ay=fest?f.y-3:42*T+17;
  c.strokeStyle='#111';c.lineWidth=1.2;c.beginPath();c.moveTo(f.x+12,gy+1);c.quadraticCurveTo((f.x+ax)/2,Math.max(gy,ay)+10,ax,ay);c.stroke();
  c.save();c.translate(f.x,gy);c.rotate(0.12+Math.sin(time*5)*0.05);
  c.fillStyle='#5a3a1a';c.fillRect(-22,-1.5,16,3);c.fillStyle='#e0d8c8';for(let i=-20;i<-7;i+=3)c.fillRect(i,-1.5,0.8,3);
  c.fillStyle='#2a2a2a';c.fillRect(-26,-2.5,5,5);
  c.fillStyle='#c0262a';c.beginPath();c.ellipse(8,0,7,5,0,0,7);c.fill();c.beginPath();c.ellipse(1,0,4,3.8,0,0,7);c.fill();
  c.fillStyle='#f3efe4';c.fillRect(5,-2.5,1.6,5);
  c.restore();
  drawPerson(c,g.x,g.y,{...n.look,noArms:true},n.dir,0);
  // kädet ylhäällä kitaran päällä: vasen otelaudalla, oikea näppää kaikukopan kohdalla
  c.strokeStyle=n.look.robe;c.lineWidth=3;c.beginPath();
  c.moveTo(g.x-7,g.y-14);c.lineTo(g.x-13,gy+1);c.moveTo(g.x+7,g.y-14);c.lineTo(g.x+9,gy+2+sw);c.stroke();
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(g.x-13,gy+0.5,2.1,0,7);c.fill();c.beginPath();c.arc(g.x+9,gy+1.5+sw,2.1,0,7);c.fill();
  // kipinät vahvistimesta ja kitarasta
  if(Math.random()<0.05)burst(f.x+8,gy,'#ffd84a',2);
};
function drawRockTop(c,time){
  const jn=NPCS.find(n=>n.id==='joutsen');
  if(!rockOn(jn)||jn.waveT>0)return;
  const near=!dlg&&!uiBlocked()?nearest():null;if(near&&near.ref===jn)return;
  const bar=rockBarNow(time);if(bar===null)return;
  const f=feet('joutsen');
  drawBubble(c,bar>=16?(bar<18?'🎸 YEAH!':'🎸 ♪♫♪'):'🎤 '+ROCK_LINES[Math.floor(bar/2)],f.x,f.y-46);
}
Object.assign(AREAS.jukonen,(()=>{
  const t=AREAS.jukonen.drawTop;
  return{drawTop:(c,time)=>{t(c,time);drawRockTop(c,performance.now()/1000);}};
})());

// Joulun aikaan Joutsenen tervehdys kertoo joulurockista
Object.defineProperty(WINTER_GREET,'joutsen',{enumerable:true,get:()=>XMAS_ON?["Hello, Brother! Christmas rock, nice and loud!","Hello, Sister! This song is for you!"]:null});

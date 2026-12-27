'use strict';
/* Sää. Sää vaihtuu muutaman minuutin välein.

   - Aurinko:      mökkiläiset menevät laitureilleen, ja Joutsen soittaa tavallista enemmän.
   - Sade:         kalat syövät ja hyppivät järvellä. Huiska ja Saappo ovat innoissaan.
   - Sumu:         näkyvyys on huono, ja soutaessa eksyy helposti (vene ajelehtii).
                   Nunnan tuohus näyttää tien: hän näkee pidemmälle eikä eksy.
   - Tuuli:        soutu hidastuu, ja myllykirjeet lentävät tuulessa.
   - Ukkonen:      salama katkaisee Pattoon voimalan sähköt, eikä mitään tapahdu.
                   Pelaaja saa faktakortin "Huoltovarmuus?".
   - Ilta-aurinko: saunat lämpiävät, ja piipuista nousee savua.
   Koskijuhlissa on aina aurinko (weatherForce). */

const WEATHERS={
  aurinko:{icon:'☀️',name:"Sun",     msg:"☀️ The sun is out. The cottagers head for their piers.",w:3},
  sade:   {icon:'🌧️',name:"Rain",        msg:"🌧️ It's raining. The fish are biting!",w:2},
  sumu:   {icon:'🌫️',name:"Fog",        msg:"🌫️ Fog is rising. It's easy to lose your way on the water.",w:2},
  tuuli:  {icon:'💨',name:"Wind",       msg:"💨 It's windy. Rowing is slower.",w:2},
  ukkonen:{icon:'⛈️',name:"Thunder",     msg:"⛈️ Thunder is coming.",w:1},
  ilta:   {icon:'🌇',name:"Evening sun",msg:"🌇 Evening sun. The saunas are warming up.",w:2},
};
const WX={flash:0,thunderT:6,strikeT:0,smokeT:0,fishT:0,spotT:0,letters:[]};

function weather(){return WX.forced||(S&&S.weather&&S.weather.kind)||'aurinko';}
function weatherForce(kind){WX.forced=kind||null;}
function setWeather(kind,quiet){
  S.weather={kind,t:0,next:150+Math.random()*120};
  WX.flash=0;WX.thunderT=4;WX.letters.length=0;
  if(!quiet&&!WX.forced)toast(WEATHERS[kind].msg);
  $('wxBtn').textContent=WEATHERS[weather()].icon;
  save();
}
function nextWeather(){
  const cur=weather(),opts=Object.keys(WEATHERS).filter(k=>k!==cur);
  // ukkosta vain kerran pelin alkuvaiheen jälkeen, ja harvoin
  let sum=0;const ws=opts.map(k=>{const w=(k==='ukkonen'&&!S.f.paper_act1)?0:WEATHERS[k].w;sum+=w;return w;});
  let r=Math.random()*sum;for(let i=0;i<opts.length;i++){r-=ws[i];if(r<=0)return opts[i];}
  return opts[0];
}

/* ---------------- Päivitys ---------------- */
function weatherUpdate(dt){
  if(!S.weather)setWeather('aurinko',true);
  const w=S.weather;w.t+=dt;
  if(!WX.forced&&w.t>w.next&&!dlg&&!uiBlocked())setWeather(nextWeather());
  const k=weather();
  const ic=WEATHERS[k].icon;if($('wxBtn').textContent!==ic)$('wxBtn').textContent=ic;
  WX.flash=Math.max(0,WX.flash-dt*2.5);
  const jukonen=AREA.id==='jukonen';
  // ukkonen: välähdyksiä ja jyrinää, ja ensimmäinen salama iskee voimalaan
  if(k==='ukkonen'){
    WX.thunderT-=dt;
    if(WX.thunderT<=0){WX.thunderT=8+Math.random()*9;WX.flash=1;sfx.thunder();
      if(jukonen&&!S.f.damDown&&!S.f.salama&&!dlg)lightningStrike();}
  }
  if(WX.strikeT>0)WX.strikeT-=dt;
  // sade: kalat hyppivät järvellä
  if((k==='sade'||k==='ukkonen')&&jukonen){WX.fishT-=dt;if(WX.fishT<=0){WX.fishT=k==='sade'?0.9:2;lakeFish();}}
  // ilta: savua piipuista
  if(k==='ilta'){WX.smokeT-=dt;if(WX.smokeT<=0){WX.smokeT=0.35;chimneySmoke();}}
  // tuuli: myllykirjeitä (tai lehtiä) lentää ruudun poikki
  if(k==='tuuli'&&WX.letters.length<3&&Math.random()<dt*0.5){
    WX.letters.push({x:CAM.x-40,y:CAM.y+Math.random()*vh/zoom*0.8,vx:140+Math.random()*80,ph:Math.random()*6,
      letter:!!S.f.myllykirje&&Math.random()<0.6});
  }
  for(let i=WX.letters.length-1;i>=0;i--){const l=WX.letters[i];l.x+=l.vx*dt;l.ph+=dt*5;l.y+=Math.sin(l.ph)*30*dt;if(l.x>CAM.x+vw/zoom+60)WX.letters.splice(i,1);}
  if(jukonen){WX.spotT-=dt;if(WX.spotT<=0){WX.spotT=1;sunSpots(k==='aurinko');}}
}

// Soudun nopeuskerroin ja sumussa ajelehtiminen (main.js käyttää)
function rowFactor(){const k=weather();return k==='tuuli'?0.55:k==='ukkonen'?0.7:1;}
function fogDrift(time){
  if(weather()!=='sumu'||S.hero==='nunna')return 0;      // nunnan tuohus näyttää tien
  return Math.sin(time*0.8)*0.55+Math.sin(time*2.3)*0.25;
}

/* ---------------- Ukkonen ja huoltovarmuus ---------------- */
CARDS.huolto={title:"Supply security? The station went dark in a thunderstorm and nobody noticed",from:"Thunder"};
function lightningStrike(){
  S.f.salama=true;WX.strikeT=25;WX.flash=1.4;shake=6;setTimeout(()=>{shake=0;},400);
  const v=BUILDINGS.find(b=>b.style==='plant');
  if(v)for(let i=0;i<3;i++)burst((v.x+v.w/2)*T,v.y*T,'#fff6a0',10);
  toast("⚡ Lightning struck the power station! The power is out.");
  setTimeout(()=>toast("…In the village the lights are on as usual. Nobody noticed a thing."),3200);
  setTimeout(()=>{giveCard('huolto');save();updateHud();},6400);
}

/* ---------------- Sade: kalat ---------------- */
function lakeFish(){
  for(let tries=0;tries<12;tries++){
    const x=CAM.x+Math.random()*vw/zoom,y=CAM.y+Math.random()*vh/zoom;
    if(tileAt(Math.floor(x/T),Math.floor(y/T))!==WA)continue;
    fishes.push({x,y,t:0,dur:0.8,h:14+Math.random()*10,dx:(Math.random()<.5?-1:1)*(12+Math.random()*12)});
    return;
  }
}

/* ---------------- Ilta: savu piipuista ---------------- */
const CHIMNEY_STYLES=['cottage','house','hut','hall'];
function chimneySmoke(){
  BUILDINGS.forEach(b=>{
    if(!CHIMNEY_STYLES.includes(b.style))return;
    const x=(b.x+b.w*0.75)*T,y=b.y*T-4;
    if(x<CAM.x-20||x>CAM.x+vw/zoom+20||y<CAM.y-40||y>CAM.y+vh/zoom+40)return;
    particles.push({x:x+(Math.random()-.5)*4,y,vx:6+Math.random()*10,vy:-14-Math.random()*12,g:-6,life:2.2+Math.random(),col:Math.random()<.5?'#d8d4cc':'#b8b4ac',s:3+Math.random()*3});
  });
}

/* ---------------- Aurinko: mökkiläiset laitureille ----------------
   Laituripaikka on lähin hiekkaranta mökin lähellä. Siirto tehdään vain, kun pelaaja ei ole lähellä. */
const PIERS={};   // id -> {spot:[x,y], dir:[dx,dy]} (dir osoittaa veteen)
const HOME_SPOT={};
function pierFor(id){
  if(PIERS[id]!==undefined)return PIERS[id];
  const [hx,hy]=HOME_SPOT[id];let best=null,bd=1e9;
  for(let y=hy-7;y<=hy+7;y++)for(let x=hx-7;x<=hx+7;x++){
    if(tileAt(x,y)!==SA)continue;
    const dirs=[[0,-1],[0,1],[-1,0],[1,0]].filter(([dx,dy])=>tileAt(x+dx,y+dy)===WA&&tileAt(x+2*dx,y+2*dy)===WA);
    if(!dirs.length)continue;
    const d=Math.hypot(x-hx,y-hy);if(d<bd){bd=d;best={spot:[x,y],dir:dirs[0]};}
  }
  return PIERS[id]=best;
}
function sunSpots(sunny){
  if(typeof MOKKI==='undefined'||(typeof festOn==='function'&&festOn()))return;
  MOKKI_IDS.forEach(id=>{
    if(BOATS[id])return;
    HOME_SPOT[id]??=J_SPOTS[id].slice();
    const pier=pierFor(id);if(!pier)return;
    const want=sunny?pier.spot:HOME_SPOT[id],cur=J_SPOTS[id];
    if(cur[0]===want[0]&&cur[1]===want[1])return;
    const far=([x,y])=>Math.hypot((x+.5)*T-P.x,(y+.5)*T-P.y)>10*T;
    if(far(cur)&&far(want)){cur[0]=want[0];cur[1]=want[1];const n=NPCS.find(n=>n.id===id);if(n)n.dir=sunny?['up','down','left','right'][[[0,-1],[0,1],[-1,0],[1,0]].findIndex(([a,b])=>a===pier.dir[0]&&b===pier.dir[1])]:'down';}
  });
}
// Laiturit piirretään aina (mökkiläiset menevät niille aurinkoisella säällä)
function drawPiers(c){
  if(typeof MOKKI==='undefined'||AREA.id!=='jukonen')return;
  MOKKI_IDS.forEach(id=>{
    if(BOATS[id])return;
    HOME_SPOT[id]??=J_SPOTS[id].slice();
    const p=pierFor(id);if(!p)return;
    const [x,y]=p.spot,[dx,dy]=p.dir;
    const x0=(x+.5)*T,y0=(y+.5)*T,x1=x0+dx*T*1.6,y1=y0+dy*T*1.6;
    const wdt=10,hor=dx!==0;
    c.fillStyle='#7a5532';
    if(hor)c.fillRect(Math.min(x0,x1),y0-wdt/2+8,Math.abs(x1-x0),wdt);else c.fillRect(x0-wdt/2,Math.min(y0,y1)+8,wdt,Math.abs(y1-y0));
    c.fillStyle='#9a6e42';
    for(let i=0;i<5;i++){const k=i/5;
      if(hor)c.fillRect(x0+(x1-x0)*k-1,y0-wdt/2+8,2,wdt);else c.fillRect(x0-wdt/2,y0+(y1-y0)*k+7,wdt,2);}
  });
}

/* ---------------- Piirto ---------------- */
// Kutsutaan render.js:stä maailmakoordinaateissa, ennen nimiä ja merkkejä
function drawWeather(c,time){
  const k=weather(),x0=CAM.x,y0=CAM.y,sw=vw/zoom,sh=vh/zoom;
  if(k==='sade'||k==='ukkonen'){
    c.fillStyle=k==='ukkonen'?'rgba(10,15,35,.42)':'rgba(20,30,50,.22)';c.fillRect(x0-10,y0-10,sw+20,sh+20);
    // renkaat vedessä
    c.strokeStyle='rgba(220,235,250,.45)';c.lineWidth=1;
    for(let i=0;i<40;i++){const ph=(time*0.9+i*0.37)%1,rx=x0+hash(i,Math.floor(time*0.9+i*0.37))*sw,ry=y0+hash(i+99,Math.floor(time*0.9+i*0.37))*sh;
      if(tileAt(Math.floor(rx/T),Math.floor(ry/T))!==WA)continue;
      c.globalAlpha=1-ph;c.beginPath();c.ellipse(rx,ry,2+ph*9,1+ph*4,0,0,7);c.stroke();}
    c.globalAlpha=1;
    // pisarat
    c.strokeStyle='rgba(200,215,235,.55)';c.lineWidth=1;c.beginPath();
    const n=k==='ukkonen'?170:120;
    for(let i=0;i<n;i++){const rx=x0+((i*137.5+time*(k==='ukkonen'?160:60))%sw),ry=y0+((i*91.3+time*520)%sh);c.moveTo(rx,ry);c.lineTo(rx-(k==='ukkonen'?5:2),ry+10);}
    c.stroke();
  }
  if(k==='tuuli'){
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();
    for(let i=0;i<26;i++){const rx=x0+((i*173.3+time*320)%(sw+80))-40,ry=y0+((i*67.7)%sh)+Math.sin(time*3+i)*6;c.moveTo(rx,ry);c.lineTo(rx+26+(i%3)*8,ry);}
    c.stroke();
    WX.letters.forEach(l=>{
      c.save();c.translate(l.x,l.y);c.rotate(Math.sin(l.ph)*0.6);
      if(l.letter){c.fillStyle='#f1e6c8';c.fillRect(-7,-5,14,10);c.fillStyle='#3fae4a';c.beginPath();c.arc(3,-1,1.6,0,7);c.arc(1,1.5,1.6,0,7);c.arc(5,1.5,1.6,0,7);c.fill();
        c.fillStyle='#8a7a5a';c.fillRect(-5,-2,5,1);c.fillRect(-5,1,4,1);}
      else{c.fillStyle='#c9a03a';c.beginPath();c.ellipse(0,0,4,2,0,0,7);c.fill();}
      c.restore();
    });
  }
  if(k==='sumu'){
    const nun=S.hero==='nunna',water=P.onWater,r0=nun?140:(water?55:80),r1=nun?250:(water?140:170);
    const g=c.createRadialGradient(P.x,P.y-10,r0,P.x,P.y-10,r1);
    const a=water?0.9:0.78;
    g.addColorStop(0,'rgba(225,230,235,0)');g.addColorStop(1,`rgba(225,230,235,${a})`);
    c.fillStyle=g;c.fillRect(x0-10,y0-10,sw+20,sh+20);
    // nunnan tuohukset loistavat sumun läpi
    if(nun&&typeof areaPlaces==='function')areaPlaces().forEach(p=>{if(!placeVisited(p))return;const cp=candlePos(p);
      const gg=c.createRadialGradient(cp.x,cp.y-12,1,cp.x,cp.y-12,26);gg.addColorStop(0,'rgba(255,210,100,.9)');gg.addColorStop(1,'rgba(255,210,100,0)');
      c.fillStyle=gg;c.fillRect(cp.x-26,cp.y-38,52,52);});
    if(nun){const gg=c.createRadialGradient(P.x+8,P.y-18,1,P.x+8,P.y-18,30);gg.addColorStop(0,'rgba(255,210,100,.5)');gg.addColorStop(1,'rgba(255,210,100,0)');c.fillStyle=gg;c.fillRect(P.x-22,P.y-48,60,60);}
  }
  if(k==='ilta'){c.fillStyle='rgba(255,120,40,.17)';c.fillRect(x0-10,y0-10,sw+20,sh+20);c.fillStyle='rgba(40,20,60,.1)';c.fillRect(x0-10,y0-10,sw+20,sh+20);}
  if(k==='aurinko'){c.fillStyle='rgba(255,240,180,.06)';c.fillRect(x0-10,y0-10,sw+20,sh+20);}
  // pimeä voimala salaman jälkeen
  if(WX.strikeT>0&&AREA.id==='jukonen'){const v=BUILDINGS.find(b=>b.style==='plant');
    if(v){c.fillStyle='rgba(10,10,20,.45)';c.fillRect(v.x*T,v.y*T-16,v.w*T,v.h*T+16);c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle='#fff6a0';c.fillText('⚡',(v.x+v.w/2)*T,v.y*T-18+Math.sin(time*8)*2);}}
}
// Salaman välähdys koko ruudulle (näyttökoordinaateissa)
function drawFlash(c){if(WX.flash>0){c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=`rgba(240,245,255,${Math.min(.85,WX.flash*.6)})`;c.fillRect(0,0,vw,vh);}}

/* ---------------- Mökkiläisten sääkommentit ---------------- */
const WEATHER_LINES={
  aurinko:{joutsen:"The sun is out and the amp is warm. Today we play loud!",putti:"Sunshine! We'll sit on the pier until the pier gets too hot."},
  sade:{huiska:"Rain! Now the fish will bite. Nets out, green boat away!",saappo:"Rainy weather! The fish are biting, and I drive faster so I don't get wet."},
  sumu:{putti:"In fog you can't see the mainland from the island. My partner claims there is no mainland.",jussi:"In fog I troll in circles. Twice I ended up at my own pier."},
  tuuli:{marski:"The wind is tearing at the banner, but FREE RAPIDS stays up!",outilainen:"The wind blew somebody's letter into my yard. It had a clover on it. I used it to light the sauna."},
  ukkonen:{jussi:"I don't go trolling in thunder. Lightning likes metal, and I've got a lure.",savolainen:"The dog is afraid of thunder. I'm afraid of her being afraid."},
  ilta:{tikari:"The sauna is heating up. A perfectly ordinary evening.",luhuvaiset:"An evening sauna and then a swim. Diving can wait till morning."},
};

$('wxBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(S)toast(WEATHERS[weather()].msg);});

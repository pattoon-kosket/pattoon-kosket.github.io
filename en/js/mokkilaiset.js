'use strict';
/* Mökkiläiset: Jukoveden rantojen sivuroolit. Kaikki ovat padon purun puolella.

   - Mökkiläinen vilkuttaa ohi kulkevalle tai soutavalle munkille tai nunnalle, ja puhekupla tervehtii.
     Tervehdys on eri munkille ja nunnalle.
   - Napautus (tai A-nappi): lyhyt repliikki, joka muuttuu juonen edetessä.
   - Saavutus "Kylän tuttu": kaikki kymmenen ovat vilkuttaneet (10/10).
   - Saappo Hullonen ja Jussi Ulappa liikkuvat välillä järvellä veneellä. Saappo ajelee lujaa,
     Jussi uistelee hitaasti. Kun pelaaja ei ole lähellä, he vaihtavat mökin ja järven välillä. */

/* ---------------- Mökit ja paikat ---------------- */
J_BUILDINGS.push(
  {x:41,y:9, w:2,h:1,style:'cottage',label:"Putti's cottage"},
  {x:8, y:21,w:2,h:1,style:'hut',    label:"Saappo's cabin"},
  {x:1, y:12,w:2,h:2,style:'cottage',label:"Huiska's cottage"},
  {x:50,y:39,w:2,h:2,style:'cottage',label:"Joutsen's cottage"},
  {x:55,y:6, w:2,h:2,style:'cottage',label:"Savolainen's cabin"},
  {x:3, y:6, w:2,h:2,style:'cottage',label:"Marski's cottage"},
  {x:58,y:13,w:2,h:2,style:'cottage',label:"The Luhuvainens' cottage"},
  {x:1, y:24,w:2,h:2,style:'cottage',label:"Ulappa's cottage"},
  {x:13,y:27,w:2,h:2,style:'cottage',label:"Tikari's cottage"},
  {x:45,y:27,w:2,h:2,style:'cottage',label:"Outilainen's cottage"},
);
Object.assign(J_SPOTS,{
  putti:[41,10], saappo:[9,22], huiska:[4,14], joutsen:[52,42], savolainen:[54,9],
  marski:[5,9], luhuvaiset:[55,15], jussi:[4,27], tikari:[15,29], outilainen:[47,29],
});

/* ---------------- Ulkoasut ja nimet ---------------- */
Object.assign(LOOKS,{
  putti:     {robe:'#d06a8a',hat:'hair',hatC:'#e0c070'},
  saappo:    {robe:'#e0a030',hat:'cap',hatC:'#2a4a8a',beard:'#7a5a3a'},
  huiska:    {robe:'#3a7a4a',hat:'cap',hatC:'#2f5a3a'},
  joutsen:   {robe:'#1d1d22',hat:'hair',hatC:'#1a1a1a'},
  savolainen:{robe:'#c86a2a',hat:'cap',hatC:'#e05a2a',beard:'#8a6a40'},
  marski:    {robe:'#3a5a8a',hat:'cap',hatC:'#f3efe4'},
  luhuvaiset:{robe:'#1a2a3a',hat:'helmet',hatC:'#2a2a2a'},
  jussi:     {robe:'#7a6a4a',hat:'cap',hatC:'#a8322d',beard:'#d6d6d6'},
  tikari:    {robe:'#6a8aa8',hat:'hair',hatC:'#5b4230'},
  outilainen:{robe:'#a8a040',hat:'scarf',hatC:'#5a8a3a'},
});
Object.assign(NAMES,{
  putti:'Putti', saappo:'Saappo Hullonen', huiska:'Huiska', joutsen:'Joutsen', savolainen:'Savolainen',
  marski:'Marski', luhuvaiset:"The Luhuvainens", jussi:'Jussi Ulappa', tikari:'Tikari', outilainen:'Outilainen',
});

/* ---------------- Tervehdykset ja repliikit ----------------
   g: tervehdys [munkille, nunnalle]. lines: repliikit juonen vaiheittain
   (0 alku, 1 kuntakierros, 2 purkulupa saatu, 3 pato purettu). */
const MOKKI={
  putti:{g:["Hello, Brother! Row carefully!","Afternoon, Sister! Come to the island for coffee!"],lines:[
    "We live here on this island, me and my partner. The dam took the fish, but the peace stayed.",
    "My partner says that if even Pieleksa comes round, he'll swim to the mainland for joy. Let's hope it doesn't come to that.",
    "A demolition permit! He's already making the party coffee, though the party is still to come.",
    "Can you hear it? The roar carries all the way to the island. My partner sits on the pier and says nothing. That's a good sign."]},
  saappo:{g:["Ahoy, Brother! Out of the way, coming through!","Hey, Sister! Hop in, if you dare!"],lines:[
    "Saappo Hullonen, afternoon! Just out for a spin. No fish, but the petrol goes down nicely.",
    "I went all the way to the Pieleksa shore. Everything goes wrong there. Even my engine died.",
    "When the dam goes, I'll be the first one out to see the rapids. Slowly. Maybe.",
    "I drove below the rapids! A trout jumped over the boat. Or maybe it was me."]},
  huiska:{g:["Hello, Brother! The nets are out.","Afternoon, Sister! You'll know me by the green boat."],lines:[
    "Huiska, net fisherman. The nets come up empty, but at least they're clean.",
    "Fish bite when it rains. Or would, if there were any.",
    "I heard about the permit. I'm mending my nets already.",
    "Yesterday there was whitefish and perch in the net. A trout swam past and stuck its tongue out. I don't mind."]},
  joutsen:{g:["Hello, Brother! Listen to this blues!","Hello, Sister! This one's for the rapids!"],lines:[
    "Joutsen. I play the blues by the pond. The rapids are silent, so I'm not.",
    "I wrote a song called Dividend Blues. It has only one chord, and it hasn't been raised in ten years.",
    "A demolition permit! I'm tuning up for the Rapids Festival.",
    "Hear that? The rapids are on bass now, and I play the solo. I wrote a new song, Rapids Blues. It has three chords, because the river changes direction too."]},
  savolainen:{g:["Afternoon, Brother! She barks, but she don't bite.","Hello, Sister! The dog likes you."],lines:[
    "Savolainen. I hunt birds with my spitz, and fish when the dog's asleep.",
    "The dog barked at Osinkonen yesterday as if he were a wood grouse. She knows something.",
    "When the dam goes, the dog can bark at trout. They're easier to find than grouse.",
    "The spitz barks at jumping trout as if they were wood grouse. I haven't had the heart to tell her they're fish."]},
  marski:{g:["Free rapids, Brother!","Free rapids, Sister!"],lines:[
    "Marski. I come to the cottage every weekend, and every weekend I hoist that banner. FREE RAPIDS!",
    "Ilottomantsi takes no position? I'll take one for everybody. And so does the banner.",
    "A demolition permit! I've ordered another banner. A bigger one.",
    "I told you so! The rapids are free! Every weekend I said it!"]},
  luhuvaiset:{g:["Hello, Brother! We've just been diving!","Afternoon, Sister! The water's clear today!"],lines:[
    "We're the Luhuvainens. We dive and we fish. There are plenty of stones on the bottom of the lake, and not many fish.",
    "We dived to the foot of the dam. The trout are waiting there, but the door is shut.",
    "When the dam goes, we'll be the first to dive in the rapids. We've already bought the helmets.",
    "We dived in the rapids! A trout looked at us as if we were tourists."]},
  jussi:{g:["Afternoon, Brother! Haven't had a trout on me lure in decades, but when that dam goes…",
            "Afternoon, Sister! Haven't had a trout on me lure in decades, but when that dam goes…"],lines:[
    "Jussi Ulappa, pensioner. Summers I do forest work and go trolling. I get firewood, but no fish.",
    "Trolled all morning. Caught two leaves and a rubber boot.",
    "I sharpened my chainsaw and my lure on the same day. Both are ready.",
    "The rapids are free. I fish below them every day. That trout will bite yet."]},
  tikari:{g:["Good afternoon, Brother!","Good afternoon, Sister!"],lines:[
    "Tikari. A perfectly ordinary cottager. I support taking down the dam, as ordinary people generally do.",
    "I read about it in Karjalan Kaiku. Good that someone is dealing with it.",
    "A demolition permit, well now! I'll heat the sauna.",
    "The rapids are free. Very nice. Perfectly ordinarily nice."]},
  outilainen:{g:["Hello, Brother! Lovely day!","Hello, Sister! Lovely day!"],lines:[
    "Outilainen, from the next cottage. If you need help, shout. I'll hear you, the rapids aren't roaring yet.",
    "I bought whisky and tea from you. The money goes to the Rapids Fund, they said.",
    "I heard the board approved the sale. How odd, something going right.",
    "Now that the rapids are roaring, I can't hear the neighbours. Perfect."]},
};
const MOKKI_IDS=Object.keys(MOKKI);
const mokkiStage=()=>S.f.damDown?3:S.f.lupa?2:S.f.paper_act1?1:0;

/* ---------------- Veneet ----------------
   Reitit laattakoordinaatteina järven vedessä. Vene kiertää reittiä ympäri. */
const BOATS={
  saappo:{path:[[11,16],[20,14],[26,20],[16,24],[10,20]],speed:2.6,col:'#d6503a',lakeFor:50,homeFor:25},
  jussi: {path:[[44,13],[50,16],[46,22],[36,17]],        speed:0.55,col:'#7a5a3a',lakeFor:70,homeFor:40,lure:true},
};
const BOAT={};   // tila: {mode,t,seg,k,x,y,dir}
function boatInit(id){
  const b=BOATS[id],home=J_SPOTS[id].slice();
  BOAT[id]={mode:'home',home,t:Math.random()*b.homeFor,seg:0,k:0,x:home[0],y:home[1],dir:'down'};
}
function boatUpdate(id,dt){
  const st=BOAT[id],n=NPCS.find(n=>n.id===id),fest=typeof festOn==='function'&&festOn()&&BOATS[id].fest;
  const b=fest?{...BOATS[id],...BOATS[id].fest,lakeFor:1e9}:BOATS[id];
  st.t+=dt;st.seg%=b.path.length;
  if(fest&&st.mode!=='lake'){st.mode='lake';st.t=0;st.seg=0;st.k=0;[st.x,st.y]=b.path[0];}
  const far=(x,y)=>Math.hypot((x+.5)*T-P.x,(y+.5)*T-P.y)>11*T;
  // tila vaihtuu vain, kun pelaaja ei näe vaihtoa
  if(st.mode==='home'&&st.t>b.homeFor&&far(st.x,st.y)&&far(b.path[st.seg][0],b.path[st.seg][1])){
    st.mode='lake';st.t=0;[st.x,st.y]=b.path[st.seg];
  } else if(st.mode==='lake'&&st.t>b.lakeFor&&far(st.x,st.y)&&far(st.home[0],st.home[1])){
    st.mode='home';st.t=0;[st.x,st.y]=st.home;st.dir='down';
  }
  if(st.mode==='lake'&&!(dlg&&dlg.name===NAMES[id])&&!(n&&n.waveT>0&&b.speed<1)){
    const a=b.path[st.seg],c=b.path[(st.seg+1)%b.path.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);
    st.k+=b.speed*dt/len;
    if(st.k>=1){st.k=0;st.seg=(st.seg+1)%b.path.length;}
    const a2=b.path[st.seg],c2=b.path[(st.seg+1)%b.path.length];
    st.x=a2[0]+(c2[0]-a2[0])*st.k;st.y=a2[1]+(c2[1]-a2[1])*st.k;
    const dx=c2[0]-a2[0],dy=c2[1]-a2[1];st.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
    if(b.speed>2&&Math.random()<dt*8)burst((st.x+.5)*T-dx*6,(st.y)*T+30,'#e8f4ff',2);
  }
  J_SPOTS[id][0]=st.x;J_SPOTS[id][1]=st.y;
  if(n)n.dir=st.dir;
}

/* ---------------- Vilkutus ja saavutus ---------------- */
function mokkiUpdate(dt){
  if(AREA.id!=='jukonen')return;
  S.waved??={};
  MOKKI_IDS.forEach(id=>{if(BOATS[id]){if(!BOAT[id])boatInit(id);boatUpdate(id,dt);}});
  NPCS.forEach(n=>{
    if(!MOKKI[n.id])return;
    if(n.waveT>0)n.waveT-=dt;
    if(n.cool>0)n.cool-=dt;
    const f=feet(n.id),d=Math.hypot(f.x-P.x,f.y-P.y);
    if(d<5*T&&d>1.2*T&&!(n.cool>0)&&!dlg&&!uiBlocked()){
      n.waveT=3.2;n.cool=30;n.bubble=((talvella()&&WINTER_GREET[n.id])||MOKKI[n.id].g)[S.hero==='munkki'?0:1];
      if(!S.waved[n.id]){
        S.waved[n.id]=true;
        const k=MOKKI_IDS.filter(i=>S.waved[i]).length;
        toast(`👋 ${NAMES[n.id]} waves (${k}/${MOKKI_IDS.length})`);
        if(k===MOKKI_IDS.length&&!S.f.kylanTuttu){S.f.kylanTuttu=true;setTimeout(()=>{sfx.win();toast("🏅 Achievement: Friend of the village!");},2800);}
        save();
      }
    }
  });
  // Joutsen soittaa pihallaan, kun pelaaja on lähellä. Ääni hiljenee etäisyyden mukaan.
  // Ukkosella hän pitää tauon: sähkökitara ja salamat eivät sovi yhteen.
  const j=feet('joutsen'),jd=Math.hypot(j.x-P.x,j.y-P.y),jn=NPCS.find(n=>n.id==='joutsen');
  const talking=dlg&&dlg.name===NAMES.joutsen;
  const plays=jd<14*T&&weather()!=='ukkonen'&&!talking;
  if(jn)jn.playing=plays;
  const song=typeof XMAS_ON!=='undefined'&&XMAS_ON?'kulkuset':S.f.damDown?'koski':'osinko';
  if(plays&&!S.f['blues_'+song]){S.f['blues_'+song]=true;toast(`🎸 Joutsen is playing ${BLUES_SONGS[song].name} by the pond`);}
  if(plays)bluesTick(song,Math.min(1,1.3-jd/(14*T)));else bluesStop();
}

function mokkiTalk(id){
  const n=NPCS.find(n=>n.id===id);if(n){n.waveT=0;n.bubble=null;}
  if(id==='joutsen')sfx.riff();
  const wl=talvella()?null:WEATHER_LINES[weather()];
  const fest=typeof festOn==='function'&&festOn()?FEST_LINES[id]:null;
  const epi=S.epi&&EPI_LINES[S.epi]?EPI_LINES[S.epi][id]:null;
  if(id==='jussi'&&typeof festOn==='function'&&festOn())return say(NAMES[id],[S.f.taimen?"A TROUT! First one in decades! This big! Well, a little smaller. But a trout!":"My lure is below the rapids. Today it'll bite, I can feel it."]);
  const wst=talvella()&&WINTER_STAGE[id]&&WINTER_STAGE[id][mokkiStage()];
  say(NAMES[id],[fest||epi||(wl&&wl[id])||wst||MOKKI[id].lines[mokkiStage()]]);
}

/* ---------------- Piirto ---------------- */
// Henkilö (tai veneilijä) ja vilkuttava käsi
function drawMokki(c,n,f,time){
  const st=BOAT[n.id];
  if(st&&st.mode==='lake'){
    const b=BOATS[n.id],horiz=n.dir==='left'||n.dir==='right';
    c.fillStyle=b.col;c.beginPath();c.ellipse(f.x,f.y-4,horiz?18:9,horiz?8:15,0,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(f.x,f.y-5,horiz?14:6,horiz?5:11,0,0,7);c.fill();
    if(b.lure){                                                   // uistin perässä
      const bx=n.dir==='left'?f.x+40:n.dir==='right'?f.x-40:f.x,by=n.dir==='up'?f.y+30:n.dir==='down'?f.y-40:f.y;
      c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=0.8;c.beginPath();c.moveTo(f.x,f.y-20);c.lineTo(bx,by);c.stroke();
      c.fillStyle='#e0b43a';c.fillRect(bx-1.5,by-1.5,3,3);
    } else { c.fillStyle='#333';c.fillRect(n.dir==='left'?f.x+14:n.dir==='right'?f.x-18:f.x-2,f.y-8,4,6); }   // perämoottori
    c.save();c.beginPath();c.rect(f.x-20,f.y-40,40,34);c.clip();drawPerson(c,f.x,f.y-4,n.look,n.dir,0);c.restore();
  } else {
    if(n.id==='luhuvaiset'&&typeof festOn==='function'&&festOn())return;   // juhlissa Luhuvaiset sukeltavat koskessa
    drawPerson(c,f.x,f.y,n.look,n.dir,0);
    if(n.id==='joutsen')drawGuitar(c,n,f,time);
    if(n.id==='luhuvaiset'){if(talvella())drawAvantoDive(c,f,time);else drawPerson(c,f.x+16,f.y+2,{robe:'#1a2a3a',hat:'helmet',hatC:'#e0b43a'},n.dir,0);}   // pariskunnan toinen (talvella avannossa)
  }
  if(n.waveT>0){                                                   // vilkuttava käsi
    const y0=st&&st.mode==='lake'?f.y-4:f.y,sw=Math.sin(time*14)*4;
    c.strokeStyle=n.look.robe;c.lineWidth=3;c.beginPath();c.moveTo(f.x+7,y0-14);c.lineTo(f.x+11+sw,y0-26);c.stroke();
    c.fillStyle='#f0c8a0';c.beginPath();c.arc(f.x+11+sw,y0-27,2.4,0,7);c.fill();
  }
}

// Joutsenen punainen sähkökitara, johto vahvistimeen ja näppäilevä käsi
function drawGuitar(c,n,f,time){
  const back=n.dir==='up',fest=typeof festOn==='function'&&festOn();
  const ax=fest?f.x+18:53.6*T+6,ay=fest?f.y-3:42*T+17;          // vahvistimen liitin
  const bx=f.x-2,by=f.y-8;                                         // kitaran kaikukoppa
  c.strokeStyle='#111';c.lineWidth=1.2;c.beginPath();c.moveTo(bx-4,by+2);c.quadraticCurveTo((bx+ax)/2,Math.max(by,ay)+8,ax,ay);c.stroke();
  if(back)return;                                                  // selkä päin kitara jää vartalon taakse
  const rock=n.playing?Math.sin(time*6)*0.08:0;
  c.save();c.translate(bx,by);c.rotate(-0.45+rock);
  c.fillStyle='#5a3a1a';c.fillRect(2,-1.5,15,3);                   // kaula
  c.fillStyle='#e0d8c8';for(let i=4;i<16;i+=3)c.fillRect(i,-1.5,0.8,3);   // nauhat
  c.fillStyle='#2a2a2a';c.fillRect(16,-2.5,5,5);                   // lapa
  c.fillStyle='#c0262a';c.beginPath();c.ellipse(-2,0,6,4.6,0,0,7);c.fill();c.beginPath();c.ellipse(2,0,3.6,3.4,0,0,7);c.fill();
  c.fillStyle='#f3efe4';c.fillRect(-3,-2.5,1.6,5);                 // mikrofoni
  c.fillStyle='#111';c.fillRect(-6,-1,1.4,2);
  c.restore();
  // näppäilevä käsi heiluu, kun Joutsen soittaa
  const sw=n.playing?Math.sin(time*22)*2.2:0;
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(bx-1,by-1+sw,2.2,0,7);c.fill();
  c.beginPath();c.arc(bx+11,by-6,2,0,7);c.fill();                  // otelauta-käsi
}

// Puhekupla vilkuttavan pään yläpuolella
function drawBubble(c,text,x,y){
  c.font='bold 10px system-ui,sans-serif';
  const words=text.split(' '),lines=[];let cur='';
  words.forEach(w=>{const t=cur?cur+' '+w:w;if(c.measureText(t).width>150&&cur){lines.push(cur);cur=w;}else cur=t;});
  lines.push(cur);
  const w=Math.max(...lines.map(l=>c.measureText(l).width))+12,h=lines.length*12+8,bx=x-w/2,by=y-h-8;
  c.fillStyle='rgba(255,252,240,.96)';c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;
  c.beginPath();c.roundRect?c.roundRect(bx,by,w,h,6):c.rect(bx,by,w,h);c.fill();c.stroke();
  c.beginPath();c.moveTo(x-5,by+h);c.lineTo(x,by+h+7);c.lineTo(x+5,by+h);c.closePath();c.fill();
  c.fillStyle='#2a2418';c.textAlign='center';
  lines.forEach((l,i)=>c.fillText(l,x,by+14+i*12));
}
function drawMokkiTop(c){
  const near=!dlg&&!uiBlocked()?nearest():null;   // kupla ei peitä Puhu-tekstiä
  NPCS.forEach(n=>{if(MOKKI[n.id]&&n.waveT>0&&n.bubble&&!(near&&near.ref===n)){const f=feet(n.id);drawBubble(c,n.bubble,f.x,f.y-(BOAT[n.id]&&BOAT[n.id].mode==='lake'?40:46));}});
}

// Mökkien pihat: Huiskan vihreä vene, Marskin banderolli, Jussin halkopino ja moottorisaha,
// Joutsenen vahvistin ja Savolaisen pystykorva
function drawMokkiProps(c,time){
  // Huiskan vihreä vene rannassa
  let x=7.5*T,y=15*T;
  c.fillStyle='#2f8a4a';c.beginPath();c.ellipse(x,y,16,7,0.2,0,7);c.fill();c.fillStyle='#5cb46a';c.beginPath();c.ellipse(x,y-1,12,4.5,0.2,0,7);c.fill();
  c.strokeStyle='rgba(240,240,230,.7)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-8+i*4,y-2);c.lineTo(x-6+i*4,y+3);c.stroke();}   // verkot
  // Marskin lipputanko ja banderolli
  x=7.5*T;y=8.5*T;
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y,5,2,0,0,7);c.fill();
  c.fillStyle='#d8d8d8';c.fillRect(x-1,y-62,2.5,62);
  const wv=Math.sin(time*3)*2;
  c.fillStyle='#f3efe4';c.beginPath();c.moveTo(x+1,y-60);c.lineTo(x+58,y-58+wv);c.lineTo(x+58,y-44+wv);c.lineTo(x+1,y-46);c.closePath();c.fill();
  c.strokeStyle='#3a7ac0';c.lineWidth=1;c.stroke();
  c.fillStyle='#3a7ac0';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText("FREE RAPIDS",x+29,y-49+wv/2);
  // Jussin halkopino ja moottorisaha
  x=3.5*T;y=26.3*T;
  for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const hx=x-14+i*7+r*3.5,hy=y-4-r*6;c.fillStyle='#9a6a3a';c.beginPath();c.arc(hx,hy,3.4,0,7);c.fill();c.fillStyle='#e0c080';c.beginPath();c.arc(hx,hy,1.8,0,7);c.fill();}
  c.fillStyle='#e05a2a';c.fillRect(x+14,y-8,9,6);c.fillStyle='#bbb';c.fillRect(x+22,y-7,10,3);c.fillStyle='#333';c.fillRect(x+15,y-10,4,2);
  // Joutsenen vahvistin
  x=53.6*T;y=42*T+20;
  c.fillStyle='#1a1a1a';c.fillRect(x,y-14,12,14);c.fillStyle='#555';c.fillRect(x+2,y-12,8,8);c.fillStyle='#e0b43a';c.fillRect(x+2,y-3,8,1.5);
  const jn=NPCS.find(n=>n.id==='joutsen');
  if(jn&&jn.playing){c.fillStyle='#2a2a2a';c.font='bold 10px sans-serif';c.fillText('♪',x+16,y-18+Math.sin(time*6)*3);c.fillText('♫',x+22,y-26+Math.cos(time*5)*3);}
  // Savolaisen pystykorva
  const sv=feet('savolainen'),dx=sv.x+16,dy=sv.y;
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(dx,dy,8,2.5,0,0,7);c.fill();
  c.fillStyle='#c8782a';c.fillRect(dx-7,dy-8,12,5);c.fillRect(dx-6,dy-3,2,3);c.fillRect(dx+2,dy-3,2,3);
  c.fillRect(dx+3,dy-12,5,5);c.beginPath();c.moveTo(dx+3,dy-12);c.lineTo(dx+4,dy-15);c.lineTo(dx+5,dy-12);c.fill();c.beginPath();c.moveTo(dx+6,dy-12);c.lineTo(dx+7,dy-15);c.lineTo(dx+8,dy-12);c.fill();
  c.fillStyle='#f3efe4';c.fillRect(dx+6,dy-9,2,2);
  const tw=Math.sin(time*10)*2;c.fillStyle='#c8782a';c.beginPath();c.arc(dx-8,dy-10+tw*0.3,3,0,7);c.fill();   // kippurahäntä heiluu
}

/* ---------------- Rekisteröinti ---------------- */
MOKKI_IDS.forEach(id=>J_NPCS.push({id,look:LOOKS[id],dir:'down',important:()=>false,talk:()=>mokkiTalk(id),
  draw:(c,n,f,time)=>drawMokki(c,n,f,time)}));
Object.assign(AREAS.jukonen,{update:mokkiUpdate,draw:drawMokkiProps,drawTop:drawMokkiTop});

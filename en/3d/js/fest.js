'use strict';
/* Koskijuhlat: juhlapaikka kosken partaalla, juhlijat, Joutsenen blues, nauhan leikkaus ja Jussin taimen */
const DECK={x0:23.5,x1:33.2,z0:30.6,z1:37.4,y:12.86};
const onDeck=(x,z)=>game.stage===3&&x>DECK.x0+.35&&x<DECK.x1+.3&&z>DECK.z0+.35&&z<DECK.z1-.35;
const festOn=()=>game.stage===3&&game.quest>10&&!ST.epi;
/* Koskifestivaalit viisi vuotta myöhemmin (folk.js: kf). Talvella lava on tyhjä */
const rockOn=()=>game.stage===3&&ST.epi===5&&!season.winter&&!!kf.g,partyOn=()=>festOn()||rockOn();
const fest={g:null,cut:0,letter:null,conf:null,beat:0,fish:0,extra:{},home:new Map(),dancers:new Set()};
Object.assign(CAST,{
  ylipaimen:{robe:'#33473a',suit:1,pants:'#2c3a31',hairdo:1,hair:'#b5b3ae',brow:1.3,nose:1.15,old:1,ruddy:1.3,belly:1.18,jaw:1.2,eye:'#5d6b52',skin:'#dba786'},
  joutsen:{robe:'#26262b',pants:'#1c1c20',boots:'#121214',hairdo:1,pony:1,hair:'#1d1a19',brow:1.5,nose:1.05,jaw:.95,stubble:.6,shades:1,skin:'#d6a07e',size:1.02},
  marski:{robe:'#3a5a8a',pants:'#3f4347',boots:'#26241f',hat:'cap',hatC:'#ece8dc',hair:'#8b8177',hairdo:1,brow:1.6,nose:1.15,old:1,jaw:1.25,ruddy:1.5,stubble:.25,eye:'#4f83a5',skin:'#d39a78',size:1.03},
  savolainen:{robe:'#c86a2a',pants:'#4c4a34',bib:0,boots:'#2f3a28',hat:'cap',hatC:'#e05a2a',beard:'#8a6a40',beardLen:.065,hair:'#7a5c38',hairdo:1,brow:1.3,nose:1.2,belly:1.2,eye:'#6b8a5a',skin:'#cf9672'},
  outilainen:{robe:'#a8a040',pants:'#5a4a5e',hat:'veil2',hatC:'#5a8a3a',hair:'#a07850',brow:.7,nose:.85,jaw:.9,lip:'#b9645a',ruddy:1.5,eye:'#5b7f58',skin:'#e2b092',size:.94},
  jussi:{robe:'#7a6a4a',plaid:1,pants:'#4a4c3a',boots:'#2d3628',hat:'cap',hatC:'#a8322d',beard:'#d6d6d0',beardLen:.08,hair:'#cfcdc6',hairdo:1,brow:1.7,nose:1.2,old:1,ruddy:1.6,eye:'#6f9ab0',skin:'#cc9270',size:.97}});
const FEST_POS={ylipaimen:[34.6,34.6,1.5],joutsen:[46.2,45.6,-2.75],marski:[40.6,28.2,.1],savolainen:[36.4,40.2,-1.2],outilainen:[48.8,35.4,-1.5],jussi:[24.35,36.0,-1.75]};
const GUESTS={kaarina:[39.2,31.6,.9],osinkonen:[45.2,30.2,-.3],eero:[41.0,40.6,.6],matti:[43.6,38.4,.3],sanna:[36.6,30.0,.5],sergei:[42.4,33.4,.2],marina:[44.6,34.6,.1],ilarion:[47.4,40.6,-.2]};
const FEST_TALK={
  joutsen:['Joutsen',"Welcome to the festival! This riff is dedicated to the trout. It isn't listening, but it's jumping in time."],
  marski:['Marski',"FREE RAPIDS! The banner finally tells the truth. It used to be wishful thinking."],
  savolainen:['Savolainen',"The dog barks at jumping trout as if they were wood grouse. I haven't the heart to tell her they're fish."],
  outilainen:['Outilainen',"The rapids roar so loudly that I can't hear Ylipaimen's speech. Perfect. Coffee?"],
  kaarina:["Kaarina the engineer","Everything went according to my calculations. Except that I cried a little."],
  osinkonen:["CEO Osinkonen","Pihi-Karjalan Voima has always been a friend of the rapids. We already have badges that say so."],
  eero:["Eero the fisherman","Thirty years I waited for that sound. The nets can rest now."],
  matti:["Matti from the cottage","The waterline moved two metres. I got a sandy beach for free."],
  sanna:["Sanna the biologist","I've counted three trout already. The fourth one jumped before I could write it down."],
  ilarion:["Brother Ilarion","Rauno is still asleep. I saved him a drop, in case he wakes up before next week."]};
const festPeople=()=>Object.values(fest.extra);

/* ---- Joutsenen koskiblues: 12 tahtia E–A–B, sama kuin 2D-pelissä, mukana rumpukone ---- */
const BLU=.18,BBAR=12*BLU,BBARS=[0,0,0,0,5,5,0,0,7,5,0,7],BLICK={a:[[19,0,2],[22,2,1],[24,3,3],[22,6,2],[19,8,1],[17,9,3]],b:[[15,0,2,1],[12,2,1],[15,3,2,1],[12,5,1],[10,6,3],[12,9,3]],c:[[12,0,1],[15,1,2,1],[17,3,1],[18,4,1],[19,5,3],[22,8,1],[24,9,3,2]],turn:[[24,0,2],[23,2,1],[22,3,2],[21,5,1],[19,6,3]]};
const blues={on:false,next:0,bar:0,str:{},t0:0,
  bus(){if(this.in)return;const c=sound.ctx,w=c.createWaveShaper(),v=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;v[i]=Math.tanh(x*7)/Math.tanh(7);}w.curve=v;w.oversample='2x';const f=(t,q,g,k)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=q;if(g)b.gain.value=g;if(k)b.Q.value=k;return b;};
    const h=f('highpass',110),m=f('peaking',900,5),l=f('lowpass',3400,0,.9);this.vol=c.createGain();this.vol.gain.value=0;this.gt=c.createGain();this.gt.gain.value=.34;w.connect(h);h.connect(m);m.connect(l);l.connect(this.gt);this.gt.connect(this.vol);this.vol.connect(sound.out);this.in=w;},
  note(n,w,d,vol,bend){const c=sound.ctx,fr=164.81*Math.pow(2,n/12),k=Math.round(fr);if(!this.str[k]){const sr=c.sampleRate,N=Math.round(sr/fr),b=c.createBuffer(1,sr*1.4|0,sr),a=b.getChannelData(0),r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=Math.random()*2-1;for(let i=0,p=0;i<a.length;i++){const x=(p+1)%N;a[i]=r[p];r[p]=.4995*(r[p]+r[x]);p=x;}this.str[k]=b;}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=this.str[k];if(bend){s.playbackRate.setValueAtTime(1,w+.04);s.playbackRate.linearRampToValueAtTime(Math.pow(2,bend/12),w+.16);}g.gain.setValueAtTime(vol,w);g.gain.setTargetAtTime(.0001,w+d*.8,.08);s.connect(g);g.connect(this.in);s.start(w);s.stop(w+d+.5);},
  hit(w,f,len,vol,hp){const c=sound.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=sound.noise;b.type=hp?'highpass':'lowpass';b.frequency.value=f;g.gain.setValueAtTime(vol,w);g.gain.exponentialRampToValueAtTime(.001,w+len);s.connect(b);b.connect(g);g.connect(this.vol);s.start(w,Math.random()*2,len+.05);},
  tick(vol){const c=sound.ctx;if(!c||c.state!=='running')return;if(vol<.01&&!this.on)return;this.bus();const now=c.currentTime;this.vol.gain.setTargetAtTime(vol,now,.25);if(vol<.01){if(this.on&&now>this.next)this.on=false;return;}
    if(!this.on){this.on=true;this.bar=0;this.next=now+.15;}if(this.next<now)this.next=now+.05;
    while(this.next-now<.9){const i=this.bar%12,ch=Math.floor(this.bar/12)%2,r=BBARS[i],w=this.next,L=i===11?'turn':ch?{1:'c',5:'a',9:'b'}[i]:{3:'a',7:'b'}[i],iv=[7,7,9,9,10,10,9,9];this.t0=w;
      if(L)BLICK[L].forEach(([n,a,d,b])=>this.note(n,w+a*BLU,d*BLU+.15,.6,b||0));
      for(let q=0;q<(L?2:4);q++)for(const k of[0,1]){const t=w+(q*3+k*2)*BLU,d=(k?1:2)*BLU;this.note(r,t,d,.40);this.note(r+iv[q*2+k],t+.006,d,.28);}
      for(let q=0;q<4;q++){const t=w+q*3*BLU;if(q%2)this.hit(t,1600,.13,.30,1);else{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);g.gain.setValueAtTime(.65,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(this.vol);o.start(t);o.stop(t+.22);}this.hit(t,7000,.05,.12,1);this.hit(t+2*BLU,7000,.04,.09,1);}
      this.next+=BBAR;this.bar++;}}};
function bark(){if(!sound.ctx||!sound.on)return;const c=sound.ctx;[0,.17].forEach(w=>{const t=c.currentTime+w,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(330,t+.09);f.type='bandpass';f.frequency.value=1100;f.Q.value=1.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(f);f.connect(g);g.connect(sound.out);o.start(t);o.stop(t+.14);});}

/* ---- Rekvisiitta ---- */
function electricGuitar(col='#1f7fa8'){const g=new THREE.Group(),s=new THREE.Shape();s.moveTo(-.20,.02);s.bezierCurveTo(-.22,.15,-.10,.17,-.03,.115);s.bezierCurveTo(.02,.08,.05,.09,.10,.15);s.bezierCurveTo(.15,.17,.15,.10,.115,.045);s.lineTo(.115,-.035);s.bezierCurveTo(.16,-.09,.12,-.13,.08,-.115);s.bezierCurveTo(.03,-.08,.0,-.09,-.05,-.13);s.bezierCurveTo(-.13,-.18,-.21,-.12,-.20,.02);
  const b=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:18});mesh(g,b,std(col,{roughness:.18,metalness:.25}));box(g,.15,.10,.004,std('#efe9da'),-.03,-.01,.047);
  box(g,.60,.045,.022,std('#5a3820'),.38,.005,.05);const hd=box(g,.13,.075,.02,std(col,{roughness:.2}),.73,.015,.045);hd.rotation.z=.12;for(const x of[-.07,.0])box(g,.022,.075,.012,std('#17171a'),x,0,.052);box(g,.035,.08,.014,std('#c9c9c6',{metalness:.8,roughness:.25}),-.125,0,.05);
  for(let i=0;i<6;i++)box(g,.80,.0016,.0016,std('#e8e6da',{metalness:.6,roughness:.3}),.28,-.016+i*.0075,.066);for(let i=0;i<9;i++)box(g,.003,.043,.003,std('#cfcfc6'),.14+i*.055,.005,.062);return g;}
function flagMesh(){const c=document.createElement('canvas');c.width=768;c.height=320;const k=c.getContext('2d');k.fillStyle='#f6f1e4';k.fillRect(0,0,768,320);k.fillStyle='#2f6fb5';k.fillRect(0,0,768,34);k.fillRect(0,286,768,34);k.textAlign='center';k.font='700 104px Georgia,serif';k.fillText("FREE",384,146);k.fillText("RAPIDS",384,250);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.8,22,8),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.8}));m.geometry.translate(.95,0,0);m.castShadow=true;m.base=m.geometry.attributes.position.array.slice();m.material.side=THREE.FrontSide;const t2=t.clone();t2.wrapS=THREE.RepeatWrapping;t2.repeat.x=-1;t2.needsUpdate=true;m.add(new THREE.Mesh(m.geometry,new THREE.MeshStandardMaterial({map:t2,side:THREE.BackSide,roughness:.8})));return m;}
function spitz(){ // Savolaisen pystykorva
  const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),fur='#b8682a',lt='#e0a868',B=new Bone(),fz=(x,y,z)=>rgb(y<.27&&z>.0?lt:fur).multiplyScalar(.75+.45*hash2(x*190|0,(y+z)*170|0));
  const sp=(rx,ry,rz)=>new THREE.SphereGeometry(1,22,16).scale(rx,ry,rz);B.add(sp(.125,.135,.24),fz,{p:[0,.36,0]}).add(sp(.135,.155,.135),fz,{p:[0,.385,.15]}).add(sp(.115,.125,.12),fz,{p:[0,.36,-.17]});
  for(const x of[-.075,.075])for(const z of[.17,-.19]){B.add(new THREE.CylinderGeometry(.034,.024,.28,10),fz,{p:[x,.15,z]}).add(sp(.032,.022,.046),lt,{p:[x,.02,z+.015]});}
  const b=B.build(m);g.add(b);const h=g.head=new THREE.Group();h.position.set(0,.50,.24);const H=new Bone().add(sp(.088,.085,.095),fz,{p:[0,.05,.03]}).add(new THREE.CylinderGeometry(.026,.052,.115,14),lt,{r:[Math.PI/2,0,0],p:[0,.025,.135]}).add(sp(.019,.015,.014),'#141010',{p:[0,.036,.195]}).add(sp(.115,.10,.09),fz,{p:[0,-.03,-.03]});
  for(const s of[-1,1])H.add(new THREE.ConeGeometry(.036,.095,10),fur,{s:[1,1,.55],r:[-.1,0,-s*.12],p:[s*.052,.148,.01]}).add(sp(.013,.013,.008),'#0f0c0a',{p:[s*.038,.07,.108]});h.add(H.build(m));g.add(h);
  const t=g.tail=new THREE.Group();t.position.set(0,.45,-.24);t.add(new Bone().add(surf(14,16,(u,v)=>{const a=u*6.283,q=v*4.4,R=.095,r=.052*Math.sin(Math.PI*(.12+v*.82));return[Math.cos(a)*r*1.05,R-Math.cos(q)*(R+Math.sin(a)*r),-Math.sin(q)*(R+Math.sin(a)*r)*.9];},true),fz).build(m));m.side=THREE.DoubleSide;g.add(t);return g;}
function makeFest(scene){const k0=SOLID.length;
  const g=fest.g=new THREE.Group();scene.add(g);const wood=std('#fff',{map:boardTex('#a98a63','rgba(28,18,8,.7)')}),post=std('#7a6247'),Y=(x,z)=>meshY(x,z);
  // koskilaituri: kansi, tolpat ja kaiteet
  const D=DECK,w=D.x1-D.x0,l=D.z1-D.z0,mx=(D.x0+D.x1)/2,mz=(D.z0+D.z1)/2;box(g,w,.14,l,wood,mx,D.y-.07,mz).material.map.repeat.set(3,3);for(const z of[D.z0+.4,mz,D.z1-.4]){box(g,w,.2,.16,post,mx,D.y-.23,z);for(const x of[D.x0+.5,D.x0+3.6,D.x0+6.8]){const y=Math.min(Y(x,z),D.y-.4)-.4;box(g,.2,D.y-y,.2,post,x,(D.y+y)/2-.1,z);}}
  const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),n=Math.round(L/1.5);for(const y of[.55,1.02]){const r=box(g,.06,.07,L,post,(x0+x1)/2,D.y+y,(z0+z1)/2);r.rotation.y=a;}for(let i=0;i<=n;i++)box(g,.08,1.06,.08,post,lerp(x0,x1,i/n),D.y+.5,lerp(z0,z1,i/n));};
  rail(D.x0+.08,D.z0+.08,D.x0+.08,D.z1-.08);rail(D.x0+.08,D.z0+.08,D.x1-.1,D.z0+.08);rail(D.x0+.08,D.z1-.08,D.x1-.1,D.z1-.08);
  // portti ja nauha
  for(const z of[D.z0+.1,D.z1-.1])box(g,.14,4.9,.14,std('#ece6d8'),D.x1+.1,D.y+2.3,z);box(g,.1,.75,l+.2,signTex(["RIVER DECK"],'#2f6fb5','#fbf6e8',900,110),D.x1+.1,D.y+4.45,mz);
  const rm=new THREE.MeshStandardMaterial({color:'#c8281e',side:THREE.DoubleSide,roughness:.35,emissive:'#300402'});fest.rib=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(l/2-.1,.13,20,1),rm);m.castShadow=true;m.s=s;g.add(m);return m;});const bow=fest.bow=new THREE.Group();for(const s of[-1,1]){const o=mesh(bow,new THREE.TorusGeometry(.11,.035,8,18),rm,0,.02,s*.12);o.rotation.set(0,Math.PI/2,0);o.scale.set(1,.7,1);}mesh(bow,new THREE.SphereGeometry(.045,10,8),rm);bow.position.set(D.x1+.14,D.y+.98,mz);g.add(bow);
  // lava, vahvistimet ja kyltti
  const sx=47.4,sz=46.8,sy=Y(sx,sz)+.42,st=new THREE.Group();st.position.set(sx,sy,sz);st.rotation.y=-2.62;g.add(st);fest.stageY=sy;fest.st=st;box(st,6,.16,3.6,wood,0,-.08,0);box(st,5.9,.75,3.5,std('#4a3a2c'),0,-.5,0);
  const blk=std('#1b1b1e'),gr=std('#54524d',{roughness:1});for(const x of[-2.1,2.1]){box(st,.95,.85,.5,blk,x,.43,-1.1);box(st,.85,.7,.02,gr,x,.42,-.84);box(st,.95,.32,.45,blk,x,1.03,-1.1);box(st,.85,.07,.02,std('#d7a93a',{metalness:.5}),x,1.08,-.865);for(let i=0;i<5;i++)mesh(st,new THREE.CylinderGeometry(.018,.018,.02,10),std('#e8e4d8'),x-.28+i*.14,.98,-.86).rotation.x=Math.PI/2;}
  for(const x of[-2.85,2.85])box(st,.12,3.5,.12,post,x,1.7,-1.5);box(st,5.9,.85,.08,signTex(["RAPIDS FESTIVAL"],'#c8481f','#fff4dc',900,130),0,3.0,-1.5);SOLID.push([sx,sz,2.7],[sx-1.9,sz+1,1.7],[sx+1.9,sz-1.1,1.7]);
  const ms=box(st,.025,1.45,.025,std('#8f8f8c',{metalness:.7}),.25,.72,1.25);mesh(st,new THREE.SphereGeometry(.045,12,10),std('#3a3a3c',{metalness:.5}),.25,1.47,1.25);
  // kahvipöytä
  const kx=50.2,kz=35.2,ky=Y(kx,kz),k=new THREE.Group();k.position.set(kx,ky,kz);k.rotation.y=-Math.PI/2;g.add(k);box(k,2.6,.05,.8,std('#f3ede0'),0,.82,0);box(k,2.62,.42,.02,std('#c8281e'),0,.62,.41);for(const x of[-1.2,1.2])box(k,.06,.82,.06,post,x,.41,0);
  mesh(k,lathe([[0,0],[.13,0],[.15,.1],[.12,.32],[.06,.38],[0,.39]],20),std('#2f6fb5',{roughness:.2,metalness:.2}),-.8,.85,0);for(let i=0;i<8;i++)mesh(k,lathe([[0,0],[.028,0],[.038,.07],[.034,.07],[.03,.05],[0,.05]],14),std('#f6f2e8',{roughness:.3}),-.35+(i%4)*.13,.845,-.1+(i>3?.2:0));for(let i=0;i<9;i++)mesh(k,new THREE.TorusGeometry(.055,.027,8,16),std('#b97a3a'),.5+(i%3)*.17,.875,-.18+(i/3|0)*.17).rotation.x=Math.PI/2;
  for(const x of[-1.25,1.25])box(k,.07,2.5,.07,post,x,1.25,-.35);box(k,2.7,.5,.05,signTex(["COFFEE AND RINKELI"],'#5a8a3a','#fff9e8',820,120),0,2.35,-.33);SOLID.push([kx,kz,1.1],[kx,kz-1,.8],[kx,kz+1,.8]);
  // viirit
  const pol=[[34.2,28.4],[41.5,26.2],[50.6,30.5],[52.0,41.0],[40.0,47.0],[33.8,40.6]],cols=['#c8281e','#2f6fb5','#f0bd28','#f6f1e4','#4f8a3c'],P=[],C=[];const top=pol.map(([x,z])=>{box(g,.1,4,.1,post,x,Y(x,z)+1.9,z);SOLID.push([x,z,.25]);return new THREE.Vector3(x,Y(x,z)+3.8,z);});
  const line=[],pair=[[0,1],[1,2],[2,3],[3,4],[4,5]];for(const[a,b]of pair){const A=top[a],E=top[b],n=Math.round(A.distanceTo(E)/.55),at=t=>{const v=A.clone().lerp(E,t);v.y-=Math.sin(t*Math.PI)*1.0*Math.min(1,A.distanceTo(E)/14);return v;};for(let i=0;i<n;i++){const p=at((i+.15)/n),q=at((i+.8)/n),m=p.clone().add(q).multiplyScalar(.5);m.y-=.36;P.push(...p.toArray(),...q.toArray(),...m.toArray());const c=rgb(cols[(i+a)%5]);for(let j=0;j<3;j++)C.push(c.r,c.g,c.b);const u=at(i/n),v=at((i+1)/n);line.push(...u.toArray(),...v.toArray());}}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));fg.setAttribute('color',new THREE.Float32BufferAttribute(C,3));fg.computeVertexNormals();const fl=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}));fl.castShadow=true;g.add(fl);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(line,3));g.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#5a5148'})));
  // juhlijat
  for(const n in FEST_POS){const p=person(CAST[n]),[x,z,a]=FEST_POS[n];p.id0=n;p.position.set(x,n==='joutsen'?sy:n==='jussi'?D.y:Y(x,z),z);p.rotation.y=p.home=a;scene.add(p);fest.extra[n]=p;}
  const J=fest.extra.joutsen;J.rotation.y=J.home=-2.62;J.position.set(sx-Math.sin(2.62)*.35,sy,sz-Math.cos(-2.62)*-.35);const gt=fest.gt=electricGuitar();gt.position.set(-.07,1.045,.215);gt.rotation.set(-.12,-.10,.30);J.body.add(gt);const sm=surf(30,3,(u,v)=>{const a=-1.0+u*4.3;return[Math.sin(a)*.215,1.18+Math.cos(a+.9)*.27+v*.0,Math.cos(a)*.155];});
  const M=fest.extra.marski,fp=fest.fp=new THREE.Group();box(fp,.035,3.0,.035,std('#d9d2c2'),0,1.2,0);const F=fest.flag=flagMesh();F.position.set(.02,2.25,0);fp.add(F);fp.position.set(0,.55,.33);M.body.add(fp);
  const jr=fest.rod=new THREE.Group();fest.rodPts=[];const rg=new THREE.CylinderGeometry(.006,.014,2.6,7,14);rg.translate(0,1.3,0);fest.rodM=new THREE.Mesh(rg,std('#2a2a2c'));fest.rodBase=rg.attributes.position.array.slice();jr.add(fest.rodM);mesh(jr,new THREE.CylinderGeometry(.045,.045,.05,14),std('#8a8a88',{metalness:.7,roughness:.3}),.03,.25,0).rotation.x=Math.PI/2;fest.extra.jussi.fore[1].add(jr);jr.position.set(0,-.33,.02);jr.rotation.x=1.75;
  const lnG=new THREE.BufferGeometry();lnG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));fest.line=new THREE.Line(lnG,new THREE.LineBasicMaterial({color:'#e9efe9',transparent:true,opacity:.7}));fest.line.frustumCulled=false;scene.add(fest.line);
  const Y1=fest.extra.ylipaimen;mesh(Y1.body,new THREE.SphereGeometry(.017,8,6),std('#3aa04a',{emissive:'#0c3a12'}),.085,1.33,.142);for(const[x,y]of[[-.013,.010],[.013,.010],[0,-.010]])mesh(Y1.body,new THREE.SphereGeometry(.013,8,6),std('#3aa04a',{emissive:'#0c3a12'}),.085+x,1.33+y,.147);
  const sc=fest.sc=new THREE.Group(),mt=std('#d5d8da',{metalness:.85,roughness:.2});fest.blades=[-1,1].map(s=>{const b=new THREE.Group();const q=box(b,.035,.42,.008,mt,0,.18,0);const r=mesh(b,new THREE.TorusGeometry(.055,.014,8,18),std('#c8281e'),s*.045,-.08,0);sc.add(b);return b;});Y1.fore[1].add(sc);sc.position.set(0,-.36,.05);sc.rotation.x=1.5;
  fest.dog=spitz();const[dx,dz]=[35.3,41.4];fest.dog.position.set(dx,Y(dx,dz),dz);fest.dog.rotation.y=-1.9;scene.add(fest.dog);
  const c=document.createElement('canvas');c.width=128;c.height=176;const q=c.getContext('2d');q.fillStyle='#f4ecd6';q.fillRect(0,0,128,176);q.fillStyle='#3aa04a';for(const[x,y]of[[58,18],[70,18],[64,28]]){q.beginPath();q.arc(x,y,7,0,7);q.fill();}q.fillStyle='#4a4238';for(let i=0;i<13;i++)q.fillRect(14,46+i*9,i%5===4?54:100,2.6);const lt=new THREE.CanvasTexture(c);lt.colorSpace=THREE.SRGBColorSpace;fest.let=new THREE.Mesh(new THREE.PlaneGeometry(.42,.58,6,8),new THREE.MeshStandardMaterial({map:lt,side:THREE.DoubleSide,roughness:.9}));fest.let.visible=false;fest.let.scale.setScalar(1.35);fest.let.base=fest.let.geometry.attributes.position.array.slice();scene.add(fest.let);
  fest.conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.055,.085),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),260);fest.conf.frustumCulled=false;fest.conf.visible=false;scene.add(fest.conf);fest.cp=[];for(let i=0;i<260;i++){fest.conf.setColorAt(i,rgb(cols[i%5]));fest.cp.push({p:new THREE.Vector3(),v:new THREE.Vector3(),r:Math.random()*9});}
  fest.fishO=makeTrout();fest.fishO.scale.setScalar(1.5);fest.fishO.visible=false;scene.add(fest.fishO);
  fest.sol=SOLID.splice(k0);
  for(const n in GUESTS){const p=folk(n);fest.home.set(n,[p.position.x,p.position.y,p.position.z,p.home]);}
}
const folk=n=>({kaarina,osinkonen,eero,matti,sanna,sergei,marina,ilarion})[n];
/* Vieraat juhlapaikalle tai takaisin omiin paikkoihinsa */
function placeGuests(on,rk){const st=on?1:rk?2:0;if(fest.placed===st)return;fest.placed=st;fest.dancers=new Set(on?[...Object.keys(GUESTS).map(folk),...festPeople()]:[]);for(const n in GUESTS){const p=folk(n),G=on?GUESTS[n]:rk&&KFG[n];if(G){const[x,z,a]=G;p.position.set(x,meshY(x,z),z);p.home=p.rotation.y=a;}else{const h=fest.home.get(n);p.position.set(h[0],h[1],h[2]);p.home=p.rotation.y=h[3];}}}

/* ---- Tapahtumat ---- */
function talkYlipaimen(){const Y="Ylipaimen MP",h=hn();
  if(game.quest>11)return say([[Y,"Ylipaimen, Member of Parliament, from Ilottomantsi. I have always been on the side of the rapids."],[h,"So you said."]],null,fest.extra.ylipaimen);
  say([[Y,"Ylipaimen, Member of Parliament, from Ilottomantsi."],[Y,"Dear listeners. I have always been on the side of the rapids."],[h,"What about the letter where you told the councils to keep the dam?"],[Y,"What letter?"]],cutRibbon,fest.extra.ylipaimen);}
function cutRibbon(){fest.cut=.001;fest.snip=1;game.mode='kirje';fest.scene=0;sound.pluck(1760,0,.3);sound.pluck(2349,.05,.2);sound.win();
  fest.conf.visible=true;fest.confT=0;fest.cp.forEach(c=>{c.p.set(DECK.x1+(Math.random()-.5)*1.5,DECK.y+1.2+Math.random(),(DECK.z0+DECK.z1)/2+(Math.random()-.5)*6);c.v.set(1+Math.random()*4,2.5+Math.random()*4,(Math.random()-.5)*4);});
  const p=fest.extra.ylipaimen.position;fest.let.visible=true;fest.letP=V3(p.x+.2,p.y+1.25,p.z+.1);}
function endLetter(){fest.let.visible=false;game.quest=12;save();notePlaces();say([["Ylipaimen MP","…That was a general reminder. To private individuals."],[hn(),"The river deck is open."]],()=>toast("The ribbon is cut. The Rapids Festival is open!"),fest.extra.ylipaimen);}
function talkJussi(){const J='Jussi Ulappa',h=hn(),j=fest.extra.jussi;
  if(game.quest>12)return say([[J,"It came up to show itself. Next year it'll bring a friend."]],null,j);
  say([[J,"Afternoon! Haven't had a trout on me lure in decades."],[h,"The dam is gone now. Care to try again?"],[J,"Shh… The line twitched."]],()=>{game.mode='taimen';fest.fish=.001;bark();},j);}
function endTrout(){fest.fish=0;fest.fishO.visible=false;game.quest=13;save();const J='Jussi Ulappa',j=fest.extra.jussi;sound.win();
  say([[J,"A TROUT! First one in decades!"],[hn(),"Where did it go?"],[J,"Back in the rapids. That's what we did all this for."]],()=>{setTimeout(()=>{if(game.mode==='peli'){$('finale').hidden=false;sound.whoosh();}sound.bell();},1500);},j);}

/* ---- Joka ruudunpäivityksellä ---- */
function updateFest(dt,t){
  const on=festOn();fest.g.visible=on;for(const p of festPeople())p.visible=on&&!(talkCam.hid&&talkCam.hid.includes(p));fest.dog.visible=on;fest.line.visible=on;if(fest.solOn!==on){fest.solOn=on;for(const s of fest.sol){const i=SOLID.indexOf(s);if(on&&i<0)SOLID.push(s);if(!on&&i>=0)SOLID.splice(i,1);}}const rk=rockOn();placeGuests(on,rk);
  const cd=Math.hypot(camera.position.x-46,camera.position.z-45);
  if(sound.ctx)blues.tick(rk?sound.on&&!inPie()?clamp(1.15-Math.hypot(camera.position.x-KFS[0],camera.position.z-KFS[1])/75,0,1)**2*(game.mode==='puhe'?.28:1)*.8:0:on&&sound.on&&game.mode!=='murto'?clamp(1.15-cd/70,0,1)**2*(game.mode==='puhe'?.28:1)*.8:sound.on?mk.vol||0:0);
  fest.beat=sound.ctx&&blues.on?(sound.ctx.currentTime-blues.t0)/(3*BLU):t/.54;
  if(!on)return;
  const E=fest.extra;
  // nauha
  const half=(DECK.z1-DECK.z0)/2-.1,mz=(DECK.z0+DECK.z1)/2;if(game.quest>11&&!fest.cut)fest.cut=9;if(game.quest<12&&game.mode!=='kirje')fest.cut=0;if(fest.cut)fest.cut=Math.min(9,fest.cut+dt);const fall=clamp(fest.cut*1.3,0,1)**2;fest.bow.visible=!fest.cut;
  for(const r of fest.rib){const a=r.geometry.attributes.position;for(let i=0;i<=20;i++){const u=i/20,d=u*half,sw=Math.sin(t*3+u*5)*.02;for(let j=0;j<2;j++){const k=j*21+i,e=fall*u;r.geometry.attributes.position.setXYZ(k,sw*(1-fall)+Math.sin(u*7)*.1*fall,-Math.sin(u*Math.PI*.5)*.10*(1-fall)-e*d*.33*(1+u)+(j?-.065:.065),r.s*-(half-d*(1-fall*.55)));}}
    a.needsUpdate=true;r.position.set(DECK.x1+.13,DECK.y+1.05,mz);}
  // lippu, kitara ja koira
  const f=fest.flag,b=f.base,fa=f.geometry.attributes.position;for(let i=0;i<fa.count;i++){const x=b[i*3],y=b[i*3+1];fa.setXYZ(i,x,y+Math.sin(x*3-t*5)*.05*x,Math.sin(x*4.2-t*7+y)*.11*x);}fa.needsUpdate=true;f.geometry.computeVertexNormals();fest.fp.rotation.z=Math.sin(t*1.9)*.32;fest.fp.rotation.x=.10;
  fest.blades.forEach((q,i)=>q.rotation.z=(i?1:-1)*(fest.cut>0&&fest.cut<.35?.03:.26+Math.sin(t*2)*.05));
  const dg=fest.dog;fest.bk=(fest.bk||3)-dt;if(fest.bk<0){fest.bk=5+Math.random()*7;fest.bt=.5;if(Math.hypot(camera.position.x-dg.position.x,camera.position.z-dg.position.z)<26&&game.mode!=='puhe')bark();}fest.bt=Math.max(0,(fest.bt||0)-dt);const bj=fest.bt>0?Math.abs(Math.sin(fest.bt*18)):0;dg.position.y=meshY(dg.position.x,dg.position.z)+bj*.05;dg.head.rotation.x=-bj*.45+Math.sin(t*.8)*.05;dg.head.rotation.y=Math.sin(t*.5)*.4;dg.tail.rotation.z=Math.sin(t*13)*.4;
  // konfetti
  if(fest.conf.visible){fest.confT+=dt;if(fest.confT>9)fest.conf.visible=false;fest.cp.forEach((c,i)=>{c.v.multiplyScalar(Math.exp(-dt*1.5));c.v.y-=dt*2.2;c.p.addScaledVector(c.v,dt);const g=c.p.x<DECK.x1?DECK.y:meshY(c.p.x,c.p.z);if(c.p.y<g+.02){c.p.y=g+.02;c.v.set(0,0,0);}else c.r+=dt*6;_q.setFromEuler(new THREE.Euler(c.r,c.r*.7+i,0));fest.conf.setMatrixAt(i,_m.compose(c.p,_q,_e.set(1,1,1)));});fest.conf.instanceMatrix.needsUpdate=true;}
  // Jussin vapa ja siima
  const pull=fest.fish>0?sstep(.4,1,fest.fish)*(1-sstep(5.2,5.8,fest.fish)):.12,ra=fest.rodM.geometry.attributes.position,rb=fest.rodBase;for(let i=0;i<ra.count;i++){const y=rb[i*3+1],q=(y/2.6)**2.4*pull*(1+Math.sin(t*15)*.10*(fest.fish>0?1:0));ra.setXYZ(i,rb[i*3],y-q*.45,rb[i*3+2]+q*1.15);}ra.needsUpdate=true;fest.rodM.geometry.computeVertexNormals();
  const j=E.jussi;j.updateMatrixWorld(true);const tip=V3(0,2.6-pull*.45,pull*1.15).applyMatrix4(fest.rodM.matrixWorld);const lz=34.4;if(!fest.lx||fest.fish===0&&(fest.lt=(fest.lt||0)+dt)>2){fest.lt=0;let x=22;while(x>7&&waterAt(x,lz).d<.7)x-=.4;fest.lx=x-1.6;}const lx=fest.lx,wy=waterAt(lx,lz).y;let end=V3(lx+Math.sin(t*.8)*.4,wy,lz+Math.sin(t*.6)*.6);
  if(fest.fish>0){fest.fish+=dt;const k=fest.fish;if(k>1.1){fest.fishO.visible=k<6;const n=(k-1.1)/1.5,h=n%1,i=n|0;const dirs=[[0,0],[.9,1.6],[2.1,.2],[2.8,-.9]],A=dirs[Math.min(3,i)],Bq=dirs[Math.min(3,i+1)];const x=lx+lerp(A[0],Bq[0],h),z=lz+lerp(A[1],Bq[1],h),y=wy-.3+Math.sin(h*Math.PI)*(1.9+i*.3+(fest.hi||0)*(.8+i*.1));if(i!==fest.ji){fest.ji=i;for(let q=0;q<26;q++)puff(x,wy+.1,z,(Math.random()-.5)*4,2+Math.random()*3.6,(Math.random()-.5)*4,.12+Math.random()*.1,.9,.9,1);if(i)bark();}
      fest.fishO.position.set(x,y,z);fest.fishO.rotation.set((h-.5)*2.1,Math.atan2(Bq[0]-A[0]||.4,Bq[1]-A[1]||.4),Math.sin(k*22)*.35);end=fest.fishO.position.clone();}
    if(k>5.7)endTrout();}else fest.ji=-1;
  const la=fest.line.geometry.attributes.position;la.setXYZ(0,tip.x,tip.y,tip.z);la.setXYZ(1,end.x,end.y,end.z);la.needsUpdate=true;
  // kirje lentää kosken yli
  if(fest.let.visible){const k=fest.scene+=dt,L=fest.let,s=fest.letP,u=clamp((k-.6)/5,0,1);L.position.set(s.x-u*u*22-u*5+Math.sin(k*2.3)*.5*u,s.y+sstep(.18,.8,u)*4.2+u*.5+Math.sin(k*3.1)*.4*u,s.z-u*5+Math.sin(k*1.7)*1.6*u);L.rotation.set(Math.sin(k*4)*.9*u+.2,k*1.9*u+1.4,Math.sin(k*3)*.8*u);const pa=L.geometry.attributes.position,B=L.base;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(B[i*3+1]*8+k*11)*.05);pa.needsUpdate=true;if(k>5.4)endLetter();}
}
function festCam(dt){ // kirjeen ja taimenen kuvat
  if(game.mode==='kirje'&&camera.fov!==46){camera.fov=46;camera.updateProjectionMatrix();}
  if(game.mode==='kirje'){const k=fest.scene,L=fest.let.position,y=fest.extra.ylipaimen.position,u=sstep(.9,1.9,k);if(k<1.0)camera.position.set(y.x+4.0,y.y+1.75,y.z+1.5);else camera.position.lerp(V3(L.x+3.6,Math.max(L.y+.1,y.y+1.5),L.z+1.3),Math.min(1,dt*2.6));camera.lookAt(lerp(y.x-.3,L.x,u),lerp(y.y+1.15,L.y-.25*u,u),lerp(y.z,L.z,u));}
  else{const X=fest.lx,w=waterAt(X,34.4).y,e=fest.fishO.position,on=fest.fishO.visible;const x=X-7.6,z=42.5;if(camera.fov!==54){camera.fov=54;camera.updateProjectionMatrix();}camera.position.set(x,Math.max(waterAt(x,z).y+1.9,meshY(x,z)+1.2),z);const q=V3(lerp(X+4.4,on?e.x:X+4,.35),w+lerp(4.3,on?e.y-w:4,.12),34.8);if(!fest.lk||fest.fish<.1)fest.lk=q;fest.lk.lerp(q,Math.min(1,dt*3));camera.lookAt(fest.lk);}
}

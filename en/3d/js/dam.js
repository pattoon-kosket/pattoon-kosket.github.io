'use strict';
/* Pato: ehjät lohkot, halkeamat ja lentävät betoninlohkareet */
const COLW=4,NCOL=13,ROWS=5,ROWH=2.7,DY=.5;           // x = -26..26, korkeus 0.5..14
const damTop=new Float32Array(NCOL);
const colX=c=>(c-(NCOL-1)/2)*COLW, FIRST=3,LAST=9;    // murtuvat sarakkeet
const dam={state:'ehjä',t:0,blocks:[],rails:[],chunks:[],plan:[],leaks:[]};
const thick=y=>lerp(7.6,2.6,clamp((y-.5)/12,0,1));    // tyvi on paksumpi
function damToBottom(){
  for(let j=0;j<NZ;j++){const z=cz(j);for(let i=0;i<NX;i++){const k=j*NX+i;B[k]=B0[k];if(z>-1.7&&z<1.7){const c=clamp(Math.round(cx(i)/COLW+(NCOL-1)/2),0,NCOL-1);B[k]=Math.max(B0[k],damTop[c]);}}}
}
let DMAT,CGEO;
function makeDam(scene){
  DMAT=stoneMat(1);const g=new THREE.Group();scene.add(g);dam.g=g;
  for(let c=0;c<NCOL;c++){damTop[c]=DY+ROWS*ROWH;for(let r=0;r<ROWS;r++){const y0=DY+r*ROWH-(r?0:2.5),y1=DY+(r+1)*ROWH,t0=thick(y0),t1=thick(y1),x0=colX(c)-2,x1=x0+4,b=-1.7;
      const P=[[x0,y0,b],[x1,y0,b],[x1,y1,b],[x0,y1,b],[x0,y0,b+t0],[x1,y0,b+t0],[x1,y1,b+t1],[x0,y1,b+t1]],F=[[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]],v=[];
      F.forEach(f=>[0,1,2,0,2,3].forEach(i=>v.push(...P[f[i]])));
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.computeVertexNormals();
      const m=new THREE.Mesh(q,DMAT);m.castShadow=m.receiveShadow=true;g.add(m);dam.blocks.push({m,c,r});}
    const R=new THREE.Group(),y=DY+ROWS*ROWH,ir=std('#5d645f',{metalness:.5,roughness:.5});
    box(R,4,.25,3.3,std('#8d8a83'),colX(c),y+.1,-.1);
    for(const z of[-1.6,1.4]){box(R,4,.07,.07,ir,colX(c),y+1.2,z);box(R,4,.05,.05,ir,colX(c),y+.75,z);for(const d of[-1.9,.1])box(R,.08,1.1,.08,ir,colX(c)+d,y+.7,z);}
    if(c%2&&c>FIRST-1&&c<LAST+1)for(const s of[-1.75,1.75])box(R,.5,1.2,.9,DMAT,colX(c)+s,y+.6,1.7);
    g.add(R);dam.rails.push(R);}
  // luukkujen nostokoneisto ja kyltti
  const h=new THREE.Group(),gr=std('#3f6a4d',{metalness:.4,roughness:.5});box(h,2.4,1.6,1.6,gr,0,15,.2);box(h,.4,2.6,.4,std('#5d645f'),-1.6,15.2,.2);box(h,.4,2.6,.4,std('#5d645f'),1.6,15.2,.2);g.add(h);dam.winch=h;
  const sg=box(g,7,1.5,.12,signTex(["NO ENTRY","TROUT INCLUDED"],'#f2c230','#1d1a14',700,150),0,12.4,1.5);sg.rotation.x=-.32;sg.position.z=2;dam.sign=sg;
  CGEO=[0,1,2,3].map(s=>{const q=new THREE.BoxGeometry(1,1,1,3,3,3),p=q.attributes.position,v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=x=>hash2(Math.round(x*6)+7+s*17,Math.round(v.y*6)*31+Math.round(v.z*6)*7+Math.round(v.x*6)*113+400);
      p.setXYZ(i,v.x+(a(v.x)-.5)*.2,v.y+(a(v.y+9)-.5)*.2,v.z+(a(v.z+20)-.5)*.2);}
    const n=q.toNonIndexed();n.computeVertexNormals();return n;});
  dam.inst=CGEO.map(q=>{const m=new THREE.InstancedMesh(q,DMAT,110);m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m;});
  dam.jet=[];
}
function resetDam(){sound.hush(1);renderer.toneMappingExposure=EXPO;if(dam.charge)dam.charge.visible=dam.fire.visible=false;
  dam.state='ehjä';dam.t=0;dam.chunks.length=0;dam.plan.length=0;dam.fly=[];for(const s of dam.solid||[]){const i=SOLID.indexOf(s);if(i>=0)SOLID.splice(i,1);}dam.solid=[];dam.leaks.length=0;U.crack.value=0;dam.blocks.forEach(b=>{b.m.visible=true;b.gone=false;b.m.position.set(0,0,0);});dam.rails.forEach(r=>r.visible=true);dam.winch.visible=dam.sign.visible=true;
  damTop.fill(DY+ROWS*ROWH);dam.inst.forEach(m=>m.count=0);resetWater();
}
function startBreach(){
  dam.state='murtuu';dam.t=0;dam.real=performance.now();dam.solid=dam.solid||[];const r=rng(5);
  // Murtuma alkaa keskeltä ylhäältä ja levenee sivuille. Aika sekunteina.
  for(let c=FIRST;c<=LAST;c++){const o=Math.abs(c-6)+(c===5?-.2:0);
    for(let w=ROWS-1;w>=0;w--)dam.plan.push({c,r:w,t:5.45+o*.82+(ROWS-1-w)*(.27+o*.08)+r()*.2});}
  dam.plan.sort((a,b)=>a.t-b.t);
  dam.fly=[];for(let i=0;i<46;i++)dam.fly.push({t:5.4+Math.pow(r(),1.5)*6.2});for(let i=0;i<9;i++)dam.fly.push({t:4.02+r()*.12});dam.fly.push({t:5.2,hat:true});dam.fly.sort((a,b)=>a.t-b.t);dam.burst=dam.open=false;
  dam.leaks=[[-3,8.2,4.75],[2.5,6.2,4.6],[5.5,9.4,5.0],[-6,5.4,4.9],[.5,10,5.15]].map(([x,y,t])=>({x,y,t}));
}
/* Paine heittää lohkareita rannalle asti. Isot lohkareet kaartavat katsojan ohi tai yli, eivät koskaan päin */
function hurl(f){const R=Math.random,e=camera.position,hat=f.hat,s=hat?.13:.3+R()*R()*1.5,p=new THREE.Vector3((R()-.5)*14,8+R()*3.5,2.5);
  for(let n=0;n<24;n++){let x,y,z,T;if(hat){const h=dam.hat?dam.hat():e;x=h.x;y=h.y+.12;z=h.z;T=2.3;}else{const a=R()*6.283,d=2.2+s+R()*9;x=e.x+Math.cos(a)*d;z=e.z+Math.sin(a)*d;if(z<5)z=5+R()*20;y=groundY(x,z);T=1.45+R()*.95;}
    const v=new THREE.Vector3((x-p.x)/T,(y-p.y)/T+4.905*T,(z-p.z)/T);if(!hat){let ok=true;const sk=.55;for(let t=.1;t<T+sk&&ok;t+=.03){const u=Math.min(t,T),X=p.x+v.x*t,Z=p.z+v.z*t,Y=p.y+v.y*u-4.905*u*u;if(Math.hypot(X-e.x,Z-e.z)<1.25+s*.6&&Y<e.y+1+s*.6)ok=false;}if(!ok)continue;}
    dam.chunks.push({p,s:new THREE.Vector3(s*(1+R()*.5),s*(.7+R()*.4),s),v,q:new THREE.Quaternion(),w:new THREE.Vector3((R()-.5)*9,(R()-.5)*6,(R()-.5)*9),k:dam.chunks.length%4,rest:0,rad:s*.36,fl:true,fly:!hat,hat:hat?T:0,at:0});break;}}
/* Talkooväki siirtää lohkareet juhlapaikalta. Vuosien päästä rannat on siivottu kokonaan */
dam.tidy=all=>{const near=(x,z)=>all||Math.hypot(x-FEST[0],z-FEST[1])<25||Math.hypot(x-24.5,z-26)<8||Math.hypot(x-27.5,z+7)<6;dam.chunks=dam.chunks.filter(c=>!(c.fl&&near(c.p.x,c.p.z)));dam.solid=(dam.solid||[]).filter(s=>{if(!near(s[0],s[1]))return true;const i=SOLID.indexOf(s);if(i>=0)SOLID.splice(i,1);return false;});};
function releaseBlock(c,r){
  const b=dam.blocks.find(b=>b.c===c&&b.r===r);if(b.gone)return;b.gone=true;b.m.visible=false;
  const y=DY+(r+.5)*ROWH,d=thick(y),x=colX(c),R=Math.random;
  if(r===ROWS-1){dam.rails[c].visible=false;if(c===6)dam.winch.visible=dam.sign.visible=false;}
  damTop[c]=r?DY+r*ROWH:-20;damToBottom();
  const nx=2,nz=d>4.5?2:1;
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const s=new THREE.Vector3(4/nx,ROWH,d/nz);
    dam.chunks.push({p:new THREE.Vector3(x-2+(i+.5)*4/nx,y,-1.7+(k+.5)*d/nz),s,v:new THREE.Vector3((R()-.5)*(6+r),R()*(2.5+r*.8),3+R()*(7+r*1.3)),q:new THREE.Quaternion(),w:new THREE.Vector3(R()*3,(R()-.5)*2,(R()-.5)*3),k:(dam.chunks.length)%4,rest:0,rad:Math.min(s.x,s.y,s.z)*.42});}
  for(let i=0;i<9;i++)puff(x+(R()-.5)*4,y+(R()-.5)*2,d-1.7+R(),(R()-.5)*4,1+R()*3,3+R()*5,1.6+R()*2,1.2+R()*1.3,.30,2);
  for(let i=0;i<10;i++)puff(x+(R()-.5)*4,y+R(),d-1.7+R(),(R()-.5)*5,2+R()*4,4+R()*6,.15+R()*.35,1.4,.9,1);
  sound.crack(.5+R()*.5);game.shake=Math.min(1,game.shake+.28);
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Vector3();
/* Dynamiitti padon saumassa: viisi nippua, sytytyslanka ja liekki. Välähdys on yksi ja lyhyt */
const CHG=[-9,-4.5,0,4.5,9],CY=4.6,EXPO=1.12;
function makeCharge(){const G=dam.charge=new THREE.Group(),red=std('#b3261c'),bk=std('#1c1a18'),z=y=>-1.7+thick(y);for(const x of CHG){const g=new THREE.Group();for(let i=0;i<7;i++){const a=i*1.047,r=i<6?.15:0;mesh(g,new THREE.CylinderGeometry(.07,.07,.9,10),red,Math.cos(a)*r,0,Math.sin(a)*r+.16);}mesh(g,new THREE.CylinderGeometry(.235,.235,.09,16),bk,0,0,.16);g.position.set(x,CY,z(CY)+.05);G.add(g);}
  const F=[[15,CY+2.6],[11,CY+1.2]];for(const x of[...CHG].reverse())F.push([x,CY+.5],[x-2.2,CY+.25]);F.pop();dam.wire=new THREE.CatmullRomCurve3(F.map(([x,y])=>new THREE.Vector3(x,y,z(Math.max(.5,y))+.2)));mesh(G,new THREE.TubeGeometry(dam.wire,90,.022,5),bk);
  const glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false});dam.spark=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),glow('#ffb648',1));G.add(dam.spark);scene.add(G);
  /* liekki: pehmeä, repaleinen kuvio, jota kasvatetaan ja käännetään */
  const flame=sd=>{const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d'),r=rng(sd);k.globalCompositeOperation='lighter';for(let n=0;n<70;n++){const a=r()*6.283,d=Math.sqrt(r())*78,R=16+r()*34,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,h=1-d/88,q=k.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,${95+h*140|0},${20+h*110|0},${.22+h*.2})`);q.addColorStop(.6,`rgba(200,${50+h*70|0},10,.10)`);q.addColorStop(1,'rgba(90,20,0,0)');k.fillStyle=q;k.fillRect(0,0,256,256);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},T=[flame(3),flame(8)];
  dam.fire=new THREE.Group();const R=rng(21),add=(x,y,zz,r0,o,map,c,late)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:c,transparent:true,opacity:o,rotation:R()*6.283,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,toneMapped:false}));m.position.set(x,y,zz);m.o0=o;m.r0=r0;m.late=late;m.frustumCulled=false;dam.fire.add(m);};
  for(const x of CHG)for(let n=0;n<4;n++)add(x+(R()-.5)*3.4,CY+(R()-.35)*3.6,2.4+R()*2,4.6+R()*3.4,1,T[n%2],'#ffffff',n*.045);add(0,CY+.8,4.6,24,1,T[0],'#fff1d6',0);scene.add(dam.fire);}
function chargeTick(t,dt){if(!dam.charge)makeCharge();const lit=t<4;dam.charge.visible=lit;
  if(lit){const k=clamp(t/3.9,0,1),p=dam.wire.getPoint(k);dam.spark.position.copy(p);dam.spark.scale.setScalar(.7+Math.random()*.8);if(Math.random()<dt*26)puff(p.x,p.y,p.z+.1,(Math.random()-.5)*1.6,.8+Math.random()*1.6,1+Math.random()*1.4,.06+Math.random()*.05,.45,1,1);if(Math.random()<dt*7)puff(p.x,p.y,p.z+.2,0,.7,.4,.3,1.1,.3,0);if((dam.fz=(dam.fz||0)-dt)<0){dam.fz=.1;sound.fizz();}}
  const q=t-4,on=q>=0&&q<1.5;if(lit)dam.y0=false;else if(!dam.y0){dam.y0=true;for(const m of dam.fire.children){m.h0??=m.position.y;m.position.y=m.h0;}}dam.fire.visible=on;if(on)for(const m of dam.fire.children){const u=q-m.late,k=clamp(u/1.3,0,1);m.visible=u>=0;m.scale.setScalar(m.r0*(.6+1.7*(1-Math.exp(-u*7))));m.material.rotation+=dt*.5;m.position.y+=dt*1.6;m.material.opacity=m.o0*(1-k)**1.5;}
  dam.flash=q>=0&&q<.9?Math.exp(-q*4.6):0;renderer.toneMappingExposure=EXPO*(1+3.4*dam.flash);}
function updateDam(dt){
  if(dam.state==='murtuu'){
    dam.t+=dt;const t=dam.t;chargeTick(t,dt);U.crack.value=sstep(4.05,5.4,t);   // ehjä räjähdykseen asti, sitten halkeamat juoksevat
    if(t>3.1&&t<4)sound.hush(.25);
    if(t>4.3&&t<5.5){game.shake=Math.max(game.shake,.45);if(Math.random()<dt*7)sound.crack(.45);}
    for(const l of dam.leaks){if(t<l.t||t>10.4)continue;const c=Math.round(l.x/COLW+6);if(damTop[c]<l.y)continue;const z=-1.7+thick(l.y);
      for(let i=0;i<5;i++)puff(l.x+(Math.random()-.5)*.3,l.y+(Math.random()-.5)*.3,z,(Math.random()-.5)*1.4,.6+Math.random(),7+Math.random()*3.5,.18+Math.random()*.3,.9+Math.random()*.6,.85,1);
      if(Math.random()<.5)puff(l.x,l.y,z+.6,0,.5,5,.7,1.1,.28,0);}
    if(t>4.5)for(const b of dam.blocks)if(!b.gone&&b.c>4&&b.c<8&&b.r>1){b.m.position.z=sstep(4.5,5.6,t)*.5*(b.r-1)/3;}
    if(t>4&&!dam.burst){dam.burst=true;if(performance.now()-dam.real>1500)sound.bang();game.bang=(game.bang||0)+1;game.shake=1.7;const R=Math.random;for(let i=0;i<90;i++)puff((R()-.5)*20,3+R()*6,2+R()*3,(R()-.5)*15,3+R()*13,5+R()*15,2.8+R()*4.6,2.2+R()*2,.6,2);for(let i=0;i<70;i++){const a=R()*3.14,v=13+R()*9;puff(Math.cos(a)*5,1.2+R(),3,Math.cos(a)*v,.6+R()*1.5,Math.sin(a)*v,1.6+R()*2,1.3+R()*.7,.45,2);}}
    /* räjähdyksen heikentämä pato antaa periksi, ja vesi purkautuu */
    if(t>5.45&&!dam.open){dam.open=true;if(performance.now()-dam.real>1500)sound.boom(.95);game.shake=Math.max(game.shake,1);const R=Math.random;for(let i=0;i<60;i++)puff((R()-.5)*16,4+R()*8,2+R()*2,(R()-.5)*11,2+R()*9,6+R()*13,2.4+R()*3.8,1.9+R()*1.6,.5,2);for(let i=0;i<110;i++)puff((R()-.5)*14,4+R()*8,2+R()*2,(R()-.5)*12,3+R()*11,8+R()*15,.22+R()*.6,1.9,.95,1);}
    while(dam.fly.length&&dam.fly[0].t<=t)hurl(dam.fly.shift());
    while(dam.plan.length&&dam.plan[0].t<=t){const p=dam.plan.shift();releaseBlock(p.c,p.r);}
    if(!dam.plan.length&&t>17.4)dam.state='auki';
  }
  const cnt=[0,0,0,0];
  for(const c of dam.chunks){
    if(c.hat){c.at+=dt;if(c.at>=c.hat){c.hat=0;c.v.set(1.5,2.6,1.2);sound.clonk();toast("Clonk! Good thing you're wearing a helmet.");game.shake=Math.max(game.shake,.5);game.clonk=(game.clonk||0)+1;}}
    if(c.fly&&dam.t>2&&c.v.length()<.5&&c.p.y<groundY(c.p.x,c.p.z)+c.rad+.05){c.fly=false;if(c.s.z>.55&&waterAt(c.p.x,c.p.z).d<.05&&Math.hypot(c.p.x-pl.p.x,c.p.z-pl.p.z)>c.s.z*.6+.6&&Math.hypot(c.p.x-27.5,c.p.z+7)>2.5){const s=[c.p.x,c.p.z,c.s.z*.55];SOLID.push(s);dam.solid.push(s);}}
    if(c.rest<1.2){const w=waterAt(c.p.x,c.p.z),sub=clamp((w.y-(c.p.y-c.s.y/2))/c.s.y,0,1)*(w.d>.1?1:0);
      c.v.y-=9.81*dt*(1-.42*sub);const dr=sub*dt*1.5;c.v.x+=(w.u-c.v.x)*dr*.8;c.v.z+=(w.w-c.v.z)*dr*.8;c.v.y-=c.v.y*dr*.9;
      c.p.addScaledVector(c.v,dt);
      const g=groundY(c.p.x,c.p.z,Math.abs(c.p.x)<30);
      if(c.p.y<g+c.rad){const hit=-c.v.y;c.p.y=g+c.rad;if(c.v.y<0)c.v.y*=-.22;const f=Math.exp(-dt*3.2);c.v.x*=f;c.v.z*=f;c.w.multiplyScalar(Math.exp(-dt*2.4));
        if(hit>4){sound.crack(.3);for(let i=0;i<5;i++)puff(c.p.x,c.p.y,c.p.z,(Math.random()-.5)*5,2+Math.random()*4,(Math.random()-.5)*5,.8,1.2,.3,w.d>.1?0:2);}
        if(c.v.length()<.35&&dam.state==='auki')c.rest+=dt;else c.rest=0;}
      _e.copy(c.w).multiplyScalar(dt);const a=_e.length();if(a>1e-5)c.q.premultiply(_q.setFromAxisAngle(_e.divideScalar(a),a));}
    if(cnt[c.k]<110)dam.inst[c.k].setMatrixAt(cnt[c.k]++,_m.compose(c.p,c.q,c.s));}
  dam.inst.forEach((m,i)=>{m.count=cnt[i];m.instanceMatrix.needsUpdate=true;});
}

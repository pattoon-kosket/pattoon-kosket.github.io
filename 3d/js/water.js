'use strict';
/* Vesi. Padon ja kosken alueella vesi lasketaan matalan veden yhtälöillä (virtaus ruudukossa),
   muualla järvi on tyyni taso. Molemmat piirretään samalla varjostimella. */
const NX=80,NZ=200,DX=.8,SX=-32,SZ=-32,NC=NX*NZ;
const B0=new Float32Array(NC),B=new Float32Array(NC);           // pohja ilman patoa ja padon kanssa
const Hh=new Float32Array(NC),Uu=new Float32Array(NC),Ww=new Float32Array(NC),Fo=new Float32Array(NC),T1=new Float32Array(NC),T2=new Float32Array(NC),T3=new Float32Array(NC),Et=new Float32Array(NC);
const cx=i=>SX+(i+.5)*DX, cz=j=>SZ+(j+.5)*DX;
const water={level:LAKE0,turb:0,speed:0,front:0};

function initWater(){
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)B0[j*NX+i]=groundY(cx(i),cz(j));
  resetWater();
}
function resetWater(){
  Uu.fill(0);Ww.fill(0);Fo.fill(0);water.level=LAKE0;water.turb=0;damToBottom();
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,z=cz(j);Hh[k]=z<0?Math.max(0,LAKE0-B[k]):Math.max(0,Math.max(bedY(z)-.1,LOW)-B[k]);}
}
const samp=(A,x,y)=>{x=x<0?0:x>NX-1.001?NX-1.001:x;y=y<0?0:y>NZ-1.001?NZ-1.001:y;const i=x|0,j=y|0,f=x-i,g=y-j,k=j*NX+i;
  return (A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+NX]*(1-f)+A[k+NX+1]*f)*g;};
function stepWater(dt){
  const c=dt/DX,G=9.81,VM=.42*DX/dt;
  // 1. nopeus kulkee virran mukana
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;
    if(Hh[k]+Hh[k-1]>.01){const w=(Ww[k]+Ww[k-1]+Ww[k+NX]+Ww[k+NX-1])*.25;T1[k]=samp(Uu,i-Uu[k]*c,j-w*c);}else T1[k]=0;
    if(Hh[k]+Hh[k-NX]>.01){const u=(Uu[k]+Uu[k+1]+Uu[k-NX]+Uu[k-NX+1])*.25;T2[k]=samp(Ww,i-u*c,j-Ww[k]*c);}else T2[k]=0;}
  // 2. pinnan kaltevuus kiihdyttää, pohja jarruttaa
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i,e=B[k]+Hh[k];
    let q=k-1,eq=B[q]+Hh[q],u=0;
    if(!((Hh[k]<.005&&B[k]>=eq)||(Hh[q]<.005&&B[q]>=e))){u=T1[k]-G*c*(e-eq);const d=Math.max(.12,(Hh[k]+Hh[q])*.5);u/=1+dt*.035*Math.abs(u)/d;u=u>VM?VM:u<-VM?-VM:u;}
    Uu[k]=u;q=k-NX;eq=B[q]+Hh[q];let w=0;
    if(!((Hh[k]<.005&&B[k]>=eq)||(Hh[q]<.005&&B[q]>=e))){w=T2[k]-G*c*(e-eq);const d=Math.max(.12,(Hh[k]+Hh[q])*.5);w/=1+dt*.035*Math.abs(w)/d;w=w>VM?VM:w<-VM?-VM:w;}
    Ww[k]=w;}
  // 3. vesi siirtyy ruudusta toiseen, eikä ruutu voi antaa enempää kuin siinä on
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i,o=(Math.max(0,-Uu[k])+Math.max(0,Uu[k+1])+Math.max(0,-Ww[k])+Math.max(0,Ww[k+NX]))*c;T3[k]=o>1?1/o:1;}
  for(let j=1;j<NZ;j++)for(let i=1;i<NX;i++){const k=j*NX+i,u=Uu[k],w=Ww[k];
    T1[k]=u>0?u*Hh[k-1]*T3[k-1]:u*Hh[k]*T3[k];T2[k]=w>0?w*Hh[k-NX]*T3[k-NX]:w*Hh[k]*T3[k];}
  let vm=0;
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;let h=Hh[k]+(T1[k]-T1[k+1]+T2[k]-T2[k+NX])*c;Hh[k]=h>0?h:0;}
  // reunat: järvi yläpäässä, alajuoksu alapäässä, pieni vuoto voimalasta
  for(let i=0;i<NX;i++){for(let j=0;j<3;j++){const k=j*NX+i;Hh[k]=Math.max(0,water.level-B[k]);}for(let j=NZ-3;j<NZ;j++){const k=j*NX+i;Hh[k]=Math.max(0,LOW-B[k]);}}
  for(let i=48;i<54;i++)Hh[48*NX+i]+=dt*.5;
  // 4. vaahto syntyy, kun vesi on nopeaa tai putoaa
  for(let j=2;j<NZ-2;j++)for(let i=2;i<NX-2;i++){const k=j*NX+i;Et[k]=B[k]+Hh[k];
    if(Hh[k]<.02){T3[k]=0;continue;}
    const u=(Uu[k]+Uu[k+1])*.5,w=(Ww[k]+Ww[k+NX])*.5,s=Math.sqrt(u*u+w*w);if(s>vm)vm=s;
    const dr=Math.abs(B[k+1]+Hh[k+1]-B[k-1]-Hh[k-1])+Math.abs(B[k+NX]+Hh[k+NX]-B[k-NX]-Hh[k-NX]);
    const div=-(Uu[k+1]-Uu[k]+Ww[k+NX]-Ww[k]);
    let f=samp(Fo,i-u*c,j-w*c);f+=dt*(Math.max(0,s-4.5)*.075+Math.max(0,dr-.7)*1.0*Math.min(1,s*.3)+Math.max(0,div-.5)*.5);f-=dt*f*(.62+(s<1.2?.4:0));T3[k]=f>1.05?1.05:f;}
  Fo.set(T3);water.speed=vm;
}

/* ---- Varjostin ---- */
const WU={uN:{value:NOISE},uT:U.t,uL:U.level,uR:{value:null},uM:{value:new THREE.Matrix4()},uTurb:{value:0},uHasR:{value:1},uFog:{value:FOG},uFd:{value:.0026},uIce:{value:0},...ENVU};
const WFRAG=GLSL_SKY+`
uniform sampler2D uN,uR;uniform mat4 uM;uniform float uT,uL,uTurb,uHasR,uFd,uIce;uniform vec3 uFog;
varying vec3 vP;varying vec4 vA;varying vec2 vV;
vec4 fl(float s,vec2 v,vec2 o){float a=fract(uT*.55),b=fract(uT*.55+.5);vec2 p=vP.xz*s;
  vec4 x=texture2D(uN,p-v*s*(a-.5)*1.8+o),y=texture2D(uN,p-v*s*(b-.5)*1.8+o+.37);return mix(x,y,abs(a-.5)*2.);}
void main(){
  float dist=length(cameraPosition-vP),sp=length(vV),foam=clamp(vA.z,0.,1.2),far=exp(-dist*.012);
  vec2 drift=vec2(.35,.22);
  vec2 n1=texture2D(uN,vP.xz*.021+uT*drift*.021).rg-.5,n2=texture2D(uN,vP.xz*.083-uT*vec2(.2,-.33)*.083).rg-.5;
  vec4 f1=fl(.11,vV,vec2(0.)),f2=fl(.41,vV,vec2(.2,.6));
  float ro=clamp(sp*.16,0.,1.);
  vec2 dn=(n1*.05+n2*.10*far)*(1.-ro)+(f1.rg-.5)*(.06+ro*1.0)+(f2.rg-.5)*(.05+ro*.75)*(.25+.75*far);
  vec3 N=normalize(vec3(-vA.x*.9-dn.x,1.,-vA.y*.9-dn.y)),V=normalize(cameraPosition-vP);
  if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
  float nv=max(dot(N,V),0.),F=.025+.975*pow(1.-nv,5.);
  vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=skyCol(R),refl=sky*.92;
  float flat_=uHasR*(1.-smoothstep(.12,.7,abs(vP.y-uL)))*(1.-ro);
  if(flat_>.01){vec4 q=uM*vec4(vP,1.);vec2 uv=q.xy/q.w+N.xz*vec2(.055,.09);refl=mix(refl,texture2D(uR,clamp(uv,.002,.998)).rgb,flat_);}
  float turb=uTurb*clamp(.35+ro,0.,1.);
  vec3 deep=mix(vec3(.013,.017,.013),vec3(.150,.105,.055),turb*.85);
  float back=pow(max(dot(-V,SUN),0.),3.);
  vec3 body=deep+mix(vec3(.045,.043,.024),vec3(.16,.115,.06),turb)*(ro*.55+clamp(length(vA.xy),0.,1.)*.5)*(1.+back*1.6);
  float shallow=exp(-vA.w*1.5);body=mix(body,vec3(.10,.075,.04),shallow*.55*(1.-ro));
  vec3 c=mix(body,refl,F);
  float g=pow(max(dot(reflect(-V,N),SUN),0.),mix(420.,70.,ro));c+=(1.-uOver)*vec3(1.,.78,.5)*g*(1.-foam*.7)*mix(5.,1.3,ro);
  float big=f1.b*.62+f2.b*.38,fine=f2.a*.5+texture2D(uN,vP.xz*1.3-vV*fract(uT*.5)*.4).a*.5;
  float m=smoothstep(1.02-foam,1.36-foam,big*.8+fine*.38);
  float lace=smoothstep(.02,.0,abs(big-.5)-.02)*smoothstep(.12,.5,foam)*.45;m=clamp(m+lace,0.,1.);
  float lit=.42+.75*max(dot(N,SUN),0.)+back*.35;lit*=.72+.42*fine+(big-.5)*.55;
  vec3 fc=mix(vec3(.90,.91,.90),vec3(.60,.47,.32),turb*.8)*lit;
  c=mix(c,fc,m*.94);
  float edge=smoothstep(.0,.35+ro*.1,vA.w);
  float a=max(edge,m*smoothstep(0.,.08,vA.w));
  float ic=uIce*smoothstep(-41.8,-44.5,vP.z)*(1.-smoothstep(.15,.6,abs(vP.y-uL)));
  if(ic>0.){vec4 i1=texture2D(uN,vP.xz*.017),i2=texture2D(uN,vP.xz*.11);float sn=smoothstep(.34,.62,i1.b*.75+i2.b*.3);vec3 k=mix(vec3(.20,.30,.36),vec3(.62,.66,.71),sn);float cr=smoothstep(.012,.0,abs(texture2D(uN,vP.xz*.031+.3).b-.47))*(1.-sn*.8);k=mix(k,vec3(.66,.72,.76),cr*.7);k*=mix(1.06,.72,uOver)*(.86+.28*i2.a);k=mix(k,refl,(.10+.5*F)*(1.-sn*.85));c=mix(c,k,ic);a=max(a,ic*smoothstep(0.,.05,vA.w));}
  c=mix(uFog,c,exp(-pow(dist*uFd,2.)));
  gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function waterMat(kind){
  return new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:true,fragmentShader:WFRAG,vertexShader:kind==='sim'?`
    attribute vec4 aA;attribute vec2 aV;uniform sampler2D uN;uniform float uT;varying vec3 vP;varying vec4 vA;varying vec2 vV;
    void main(){vec3 p=position;float r=clamp(length(aV)*.12,0.,1.)*clamp(aA.w*1.5,0.,1.);
      p.y+=((texture2D(uN,p.xz*.09-aV*uT*.03).b-.5)*1.1+(texture2D(uN,p.xz*.23+uT*.11).b-.5)*.8)*r;
      vP=p;vA=aA;vV=aV;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`:`
    attribute float aG;uniform float uL;varying vec3 vP;varying vec4 vA;varying vec2 vV;uniform float uFix;
    void main(){vec3 p=position;${kind==='lake'?'p.y=uL;':''}vP=p;vA=vec4(0.,0.,0.,p.y-aG);vV=vec2(.12,.05);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`});
}
let simMesh,lakeMesh,lowMesh,simA,simV,simP;
function makeWater(scene){
  const plane=(x0,x1,z0,z1,s,y,kind)=>{const nx=Math.round((x1-x0)/s)+1,nz=Math.round((z1-z0)/s)+1,p=[],a=[],ix=[];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(x1-x0)*i/(nx-1),z=z0+(z1-z0)*j/(nz-1);p.push(x,y,z);a.push(groundY(x,z,false));}
    for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;if(Math.min(a[k],a[k+1],a[k+nx],a[k+nx+1])>y+.3)continue;ix.push(k,k+nx,k+1,k+1,k+nx,k+nx+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(a,1));g.setIndex(ix);
    const m=new THREE.Mesh(g,waterMat(kind));m.frustumCulled=false;scene.add(m);return m;};
  lakeMesh=plane(-180,160,-304,SZ+DX*.5,4,LAKE0,'lake');lowMesh=plane(-140,140,SZ+(NZ-.5)*DX,346,4,LOW,'low');
  const g=new THREE.BufferGeometry(),ix=[];simP=new Float32Array(NC*3);simA=new Float32Array(NC*4);simV=new Float32Array(NC*2);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;simP[k*3]=cx(i);simP[k*3+2]=cz(j);if(i<NX-1&&j<NZ-1)ix.push(k,k+NX,k+1,k+1,k+NX,k+NX+1);}
  for(const[n,a,s]of[['position',simP,3],['aA',simA,4],['aV',simV,2]]){const b=new THREE.BufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);}
  g.setIndex(ix);simMesh=new THREE.Mesh(g,waterMat('sim'));simMesh.frustumCulled=false;scene.add(simMesh);
}
function updateWaterMesh(){
  // näytettävä pinta: märät ruudut pinnan mukaan, kuivat naapurit jatkavat pintaa maan alle
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;
    if(Hh[k]>.03){Et[k]=B[k]+Hh[k];continue;}
    let s=0,n=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=NX||y>=NZ)continue;const q=y*NX+x;if(Hh[q]>.03){s+=B[q]+Hh[q];n++;}}
    Et[k]=n?Math.min(s/n,B0[k]-.04):B0[k]-.5;}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=i?k-1:k,r=i<NX-1?k+1:k,u=j?k-NX:k,d=j<NZ-1?k+NX:k;
    const wet=Hh[k]>.03,e=wet&&water.turb>0?(Et[k]*4+Et[l]+Et[r]+Et[u]+Et[d])/8:Et[k];
    simP[k*3+1]=wet?Math.max(e,B[k]+.02):e;
    simA[k*4]=wet?clamp((Et[r]-Et[l])/(2*DX),-1.4,1.4):0;simA[k*4+1]=wet?clamp((Et[d]-Et[u])/(2*DX),-1.4,1.4):0;
    simA[k*4+2]=Fo[k]*Math.min(1,Math.max(0,(j-3)/14),Math.max(0,(NZ-5-j)/12));simA[k*4+3]=wet?Hh[k]:0;
    {const f=Math.min(1,(j+2)/14);simV[k*2]=(Uu[k]+Uu[r])*.5*f;simV[k*2+1]=(Ww[k]+Ww[d])*.5*f;}}
  const a=simMesh.geometry.attributes;a.position.needsUpdate=a.aA.needsUpdate=a.aV.needsUpdate=true;
}
/* Veden pinta ja virta pisteessä */
function waterAt(x,z){
  const i=(x-SX)/DX-.5,j=(z-SZ)/DX-.5;
  if(i<0||j<0||i>NX-2||j>NZ-2)return z<0?{y:water.level,d:water.level-groundY(x,z,false),u:0,w:0}:{y:LOW,d:LOW-groundY(x,z,false),u:0,w:0};
  const k=(j+.5|0)*NX+(i+.5|0);return{y:B[k]+Hh[k],d:Hh[k],u:Uu[k],w:Ww[k]};
}

/* ---- Heijastus: maisema piirretään peilattuna järven pinnan suhteen ---- */
const mir={cam:new THREE.PerspectiveCamera(),rt:null,plane:new THREE.Plane(new THREE.Vector3(0,1,0),0)};
function renderMirror(renderer,scene,cam,size){
  if(!mir.rt||mir.rt.width!==size){mir.rt&&mir.rt.dispose();mir.rt=new THREE.WebGLRenderTarget(size,size,{type:THREE.HalfFloatType});}
  const L=water.level,m=mir.cam,d=new THREE.Vector3();cam.updateMatrixWorld();cam.getWorldDirection(d);
  m.position.set(cam.position.x,2*L-cam.position.y,cam.position.z);m.up.set(0,1,0);
  m.lookAt(m.position.x+d.x,m.position.y-d.y,m.position.z+d.z);m.projectionMatrix.copy(cam.projectionMatrix);m.projectionMatrixInverse.copy(cam.projectionMatrixInverse);m.updateMatrixWorld();
  WU.uM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
  const vis=[simMesh,lakeMesh,lowMesh,mist.mesh].map(o=>{const v=o.visible;o.visible=false;return[o,v];});
  mir.plane.constant=-(L-.15);renderer.clippingPlanes=[mir.plane];WU.uR.value=null;
  const su=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(mir.rt);renderer.clear();renderer.render(scene,m);renderer.setRenderTarget(null);
  renderer.clippingPlanes=[];renderer.shadowMap.autoUpdate=su;vis.forEach(([o,v])=>o.visible=v);WU.uR.value=mir.rt.texture;
}

/* ---- Sumu ja pisarat ---- */
const mist={n:0,max:2600,i:0};
function puffTex(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot(x-64,y-64)/64,a=sstep(1,.05,r+(fbm(x*.055,y*.055)-.5)*.95)*sstep(1,.75,r),k=(y*n+x)*4;d.data[k]=d.data[k+1]=d.data[k+2]=Math.round(150+fbm(x*.08+30,y*.08)*105);d.data[k+3]=a*255;}
  g.putImageData(d,0,0);return new THREE.CanvasTexture(c);}
function makeMist(scene){
  const N=mist.max;mist.p=new Float32Array(N*3);mist.v=new Float32Array(N*3);mist.a=new Float32Array(N*4);mist.l=new Float32Array(N*2);mist.c=new Float32Array(N);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(mist.p,3));g.setAttribute('aS',new THREE.BufferAttribute(mist.a,4));g.setAttribute('aC',new THREE.BufferAttribute(mist.c,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:puffTex()},uH:{value:800},uFog:{value:FOG},...ENVU},
    vertexShader:`attribute vec4 aS;attribute float aC;uniform float uH;varying vec4 s;varying float c,d;varying vec3 w;void main(){s=aS;c=aC;w=position;vec4 p=viewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;gl_PointSize=aS.y<=0.?0.:min(aS.x*uH/max(d,.5),700.);if(aS.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:GLSL_SKY+`uniform sampler2D uP;uniform vec3 uFog;varying vec4 s;varying float c,d;varying vec3 w;void main(){
      vec2 q=gl_PointCoord-.5;float a=cos(s.z),b=sin(s.z);vec4 t=texture2D(uP,mat2(a,-b,b,a)*q*.98+.5);
      float back=pow(max(dot(normalize(w-cameraPosition),SUN),0.),4.);
      vec3 k=mix(vec3(.80,.80,.80),c>1.5?vec3(.42,.38,.33):vec3(.48,.40,.31),min(c,1.)*step(.02,c)*(c>.99&&c<1.01?0.:1.))*(.45+t.r*.62)*(1.+vec3(1.,.72,.42)*back*.7);
      k=mix(uFog,k,exp(-pow(d*.0026,2.)));
      gl_FragColor=vec4(k,t.a*s.y*smoothstep(.6,4.,d));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  mist.mesh=new THREE.Points(g,m);mist.mesh.frustumCulled=false;mist.mesh.renderOrder=5;scene.add(mist.mesh);
}
// laji: 0 = sumu, 1 = pisara, 2 = betonipöly
function puff(x,y,z,vx,vy,vz,size,life,alpha,kind){const i=mist.i=(mist.i+1)%mist.max,k=i*3;mist.p[k]=x;mist.p[k+1]=y;mist.p[k+2]=z;mist.v[k]=vx;mist.v[k+1]=vy;mist.v[k+2]=vz;
  mist.a[i*4]=size;mist.a[i*4+1]=alpha;mist.a[i*4+2]=Math.random()*6.28;mist.a[i*4+3]=alpha;mist.l[i*2]=mist.l[i*2+1]=life;mist.c[i]=kind;}
function updateMist(dt){
  for(let i=0;i<mist.max;i++){if(mist.l[i*2]<=0)continue;const k=i*3,t=mist.l[i*2]-=dt,f=t/mist.l[i*2+1],kd=mist.c[i];
    if(t<=0){mist.a[i*4+1]=0;continue;}
    mist.v[k+1]-=dt*(kd===1?9.8:kd===2?.7:-.05);const dr=Math.exp(-dt*(kd===1?.15:.75));mist.v[k]*=dr;mist.v[k+1]*=dr;mist.v[k+2]*=dr;
    mist.p[k]+=mist.v[k]*dt;mist.p[k+1]+=mist.v[k+1]*dt;mist.p[k+2]+=mist.v[k+2]*dt;
    if(kd!==1)mist.a[i*4]+=dt*(kd===2?2.2:1.6);mist.a[i*4+2]+=dt*.12*(i%2?1:-1);
    mist.a[i*4+1]=mist.a[i*4+3]*Math.min(1,(1-f)*7)*Math.min(1,f*1.8);}
  const a=mist.mesh.geometry.attributes;a.position.needsUpdate=a.aS.needsUpdate=a.aC.needsUpdate=true;
}
function spray(dt){ // roiske niistä ruuduista, joissa vesi kuohuu eniten
  const R=Math.random,tries=Math.min(420,dt*60*230),big=clamp((water.speed-7)/7,0,1);
  for(let n=0;n<tries;n++){const i=2+(R()*(NX-4)|0),j=38+(R()*(NZ-42)|0),k=j*NX+i;if(Hh[k]<.12||Fo[k]<.55)continue;
    const u=Uu[k],w=Ww[k],s=Math.hypot(u,w),e=B[k]+Hh[k],drop=e-(B[k+NX]+Hh[k+NX]);
    const p=(Fo[k]-.5)*(s*.05+Math.max(0,drop)*.55);if(R()>p*.55)continue;
    if(R()<.42)puff(cx(i)+R()-.5,e+.2,cz(j)+R()-.5,u*.55+R()-.5,1+R()*(1.2+s*.22),w*.55,1.2+R()*(1.6+big*3.2),1.3+R()*(1.4+big*1.6),.10+.20*big*R(),water.turb*.35);
    else for(let q=0;q<2;q++)puff(cx(i)+R()-.5,e+.15,cz(j)+R()-.5,u*.6+(R()-.5)*3,1.5+R()*(2+s*.35),w*.65+(R()-.5)*2,.10+R()*.16,.5+R()*.8,.85,1);}
}

'use strict';
/* Lohilätkäisy: jos rahastossa ei ole lipun hintaa ja pelaaja yrittää silti bussiin,
   kuljettaja lyö häntä lohella päähän. Ensimmäisellä kerralla Karjalan Kaiku tekee asiasta etusivun.
   Vaiheet: 'talk' (kuljettaja puhuu, lohi selän takana) → 'swing' (isku ja tähdet) → null */

let slap=null;

const DRIVER="Lohiniemi the driver";
const SLAP_HIT=0.45, SLAP_END=1.5;

function freeRide(){
  closeMap();cancelNav();
  const n=S.f.lohi||0;
  S.f.lohi=n+1;
  const side=P.dir==='left'?-1:1;        // kuljettaja tulee sille puolelle, johon pelaaja katsoo
  P.dir=side>0?'right':'left';P.walk=0;
  slap={phase:'talk',t:0,side,hit:false};
  const pages=n===0
    ?["Ticket, please. Ten euros return.",
      [hn(),"The Rapids Fund is a little empty. I thought that perhaps, just this once, monastery folk could…"],
      "No ticket, no ride!"]
    :[["You again!","Ticket or salmon.","This salmon remembers you.","Pihi-Karjalan Liikenne gives no credit. Not even to monasteries."][n%4]];
  say(DRIVER,pages,()=>{slap.phase='swing';slap.t=0;});
}

function updateSlap(dt){
  if(!slap||slap.phase!=='swing')return;
  slap.t+=dt;
  if(!slap.hit&&slap.t>=SLAP_HIT){
    slap.hit=true;sfx.slap();shake=7;
    const hx=P.x,hy=P.y-24;
    burst(hx,hy,'#cfe8ff',14);burst(hx,hy,'#e9b3a8',6);
  }
  if(slap.hit&&shake>0)shake=Math.max(0,shake-dt*20);
  if(slap.t>=SLAP_END){
    shake=0;slap=null;
    if(S.f.lohi===1){
      say(hn(),['Ow.',"It was a farmed rainbow trout. Thanks to the dam, there are no wild ones left."],
        ()=>showPaper('lohi',()=>toast(addSupport(2)+" · the public felt sorry for you")));
    } else {
      say(hn(),[["Ouch. I think I'll sell something from the monastery shop first.","My habit smells of fish now.","Stars. I see stars.","The salmon was a little saltier this time."][S.f.lohi%4]]);
    }
  }
}

// Kuljettaja seisoo pelaajan vieressä, ja lohi heilahtaa olan yli pelaajan päähän
function drawSlap(c,time){
  if(!slap)return;
  const s=slap.side, dx=P.x+s*18, dy=P.y;
  drawPerson(c,dx,dy,LOOKS.kuljettaja,s>0?'left':'right',0);
  const px=dx-s*3, py=dy-17;            // olkapää
  const up=-Math.PI/2, back=up+s*0.7, hit=s>0?-Math.PI+0.5:-0.5;
  let a;
  if(slap.phase==='talk')a=s>0?Math.PI/2-0.5:Math.PI/2+0.5;  // lohi roikkuu kädessä
  else if(slap.t<0.25)a=up+(back-up)*(slap.t/0.25);
  else if(slap.t<SLAP_HIT){const k=(slap.t-0.25)/(SLAP_HIT-0.25);a=back+(hit-back)*k*k;}
  else a=hit+Math.sin((slap.t-SLAP_HIT)*30)*0.08*Math.max(0,1-(slap.t-SLAP_HIT)*3);
  drawSalmon(c,px,py,a);
  if(slap.hit){                          // tähdet pään ympärillä
    for(let i=0;i<3;i++){const ang=time*5+i*2.09,sx=P.x+Math.cos(ang)*10,sy=P.y-33+Math.sin(ang)*3;
      c.fillStyle='#ffd23f';c.fillRect(sx-2,sy-0.5,4,1);c.fillRect(sx-0.5,sy-2,1,4);}
  }
}

// Lohi piirretään pyrstöstä (kädestä) eteenpäin kulman a suuntaan
function drawSalmon(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(a);c.scale(1.4,1.4);   // vähän liian iso lohi
  c.fillStyle='#b9c4cc';c.beginPath();c.moveTo(0,-4);c.lineTo(5,0);c.lineTo(0,4);c.closePath();c.fill();  // pyrstö
  c.fillStyle='#c7d0d6';c.beginPath();c.ellipse(14,0,10,4.2,0,0,7);c.fill();
  c.fillStyle='#e48a86';c.fillRect(6,-0.8,15,1.8);                       // kirjolohen punainen juova
  c.fillStyle='#7d8b95';c.beginPath();c.ellipse(14,-2.6,9,1.4,0,0,7);c.fill();  // tumma selkä
  c.fillStyle='#222';c.fillRect(20.5,-1.6,1.6,1.6);
  c.restore();
}

/* ---------------- Karjalan Kaiun etusivu ---------------- */
PAPERS.lohi=()=>({
  date:"Pattoo · June · Price €3",
  kicker:"Public transport",
  head:"Fare dodger hit on the head with a salmon",
  lead:`An incident took place at the Pattoo bus stop on Tuesday when ${hn()} tried to board the county bus without a ticket. Lohiniemi the driver says he followed the instructions. “The instructions say that a passenger without a ticket must be turned away. They don't say with what.”`,
  body:[
    "According to Pihi-Karjalan Liikenne, a salmon is standard equipment for its drivers. “The bus has no heating and no toilet, but there is always a salmon,” says the operator.",
    "The fish was a farmed rainbow trout. According to the biologist, no wild fish has been caught in the Pattoo river since the dam was finished.",
    `Voitto Osinkonen, CEO of Pihi-Karjalan Voima Oy, sees the incident as an example of how monasteries handle money. “If you can't afford a bus ticket, you can't afford rapids either.” There are ${S.fund} euros in the Rapids Fund.`,
  ],
  side:{title:"Kanto-Kustaa: “This is how it has always been done”",
    text:"According to the Clover Party's district boss, hitting people with a salmon is an old tradition of the province. “We used to hit them with a pike, but we ran out of pike because of the dam.”"},
  brief:{title:"Salmon doing well",
    text:"According to the driver, the salmon survived the blow unharmed and was back at work the same afternoon."},
  ads:["VALUMO WHISKY – forget the ticket price in three sips. Sold at the monastery distillery.",
       "PIHI-KARJALAN LIIKENNE – there before you can complain."],
  pic:'lohi',
});

PAPER_PICS.lohi=(c,R)=>{
  R(0,0,80,35,'#cfd8d6');
  R(6,4,10,2,'#eef2ef');R(8,3,6,1,'#eef2ef');R(58,5,12,2,'#eef2ef');
  for(let x=0;x<80;x+=4){const h=3+((x*7)%5);R(x+1,15-h,2,h,'#41563f');R(x,16-Math.ceil(h/2),4,Math.ceil(h/2),'#41563f');}
  R(0,15,80,8,'#5d7356');R(0,23,80,12,'#6b6f73');                       // piennar ja tie
  for(let x=2;x<80;x+=10)R(x,29,5,1,'#e8dfb0');
  R(42,9,34,17,'#2f6fb0');R(42,9,34,2,'#255a90');                       // bussi
  for(let x=50;x<74;x+=6)R(x,12,4,5,'#cfe3f0');
  R(43,12,5,13,'#cfe3f0');R(45,12,1,13,'#255a90');                       // ovi
  R(44,26,6,3,'#222');R(66,26,6,3,'#222');R(45,27,4,1,'#555');R(67,27,4,1,'#555');
  R(62,18,12,3,'#f3efe4');                                               // kyltti
  pix(c,['.cc.','cccc','.ff.','bbbb','bbbb','bbbb','b..b'],37,18,{c:'#1f3550',f:'#f0c8a0',b:'#2f6fb0'});  // kuljettaja
  pix(c,S.hero==='munkki'?PIX_MONK:PIX_NUN,20,19,{k:'#1d1d22',f:'#f0c8a0'});
  pix(c,['...ddddddd...d','.dggggggggdddd','eppppppppppgd.','.gggggggggdddd','...ggggggg...d'],21,16,{d:'#4f5f6b',g:'#a9b6bf',p:'#e0706a',e:'#111'}); // lohi osuu päähän
  R(35,18,3,1,'#2f6fb0');R(35,19,1,1,'#f0c8a0');                         // kuljettajan käsi
  R(17,15,1,1,'#ffd23f');R(19,12,1,1,'#ffd23f');R(23,12,1,1,'#ffd23f');R(16,18,1,1,'#ffd23f');  // tähdet
  R(18,17,1,1,'#cfe8ff');R(26,12,1,1,'#cfe8ff');R(29,13,1,1,'#cfe8ff');  // roiskeet
};

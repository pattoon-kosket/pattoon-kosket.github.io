'use strict';
/* Minipelien yhteinen pohja ja faktakortit.
   Minipeli on joukko kierroksia. Kierroksella joku esittää väitteen tai kysymyksen, ja pelaaja
   vastaa joko vaihtoehdolla (options) tai pelaamalla faktakortin (answerCard).
   Väärä vastaus kuluttaa kahvikupin. Kun kupit loppuvat, kokous keskeytyy.
   Jokainen minipeli voidaan ohittaa, jotta tarina ei jää jumiin näppäryyden takia. */

/* ---------------- Faktakortit ---------------- */
const CARDS={
  taimen:{title:"The trout is critically endangered",       from:"Sanna the biologist"},
  teho:  {title:"The power station produces well under 0.1% of Finland's electricity",from:"Sanna the biologist"},
  siirto:{title:"The dividends come mainly from electricity transmission",from:'Karjalan Kaiku'},
  v16:   {title:"The dividend hasn't been raised in over ten years",from:'Karjalan Kaiku'},
  tiedote:{title:"Fish don't read press releases",          from:'Mutalampi'},
};
const hasCard=id=>S.cards.includes(id);
function giveCard(id,quiet){
  if(hasCard(id))return;
  S.cards.push(id);
  if(!quiet)toast(`🃏 Fact card: ${CARDS[id].title}`);
}

/* ---------------- Minipelien ajaja ---------------- */
const MINIGAMES={};
const MG={open:false,game:null,round:0,cups:3,opts:[],picked:null,tried:[]};
const MAX_CUPS=3;

function startMinigame(id){
  Object.assign(MG,{open:true,game:MINIGAMES[id],round:0,cups:MAX_CUPS,picked:null,tried:[]});
  $('mgTitle').textContent=MG.game.title;
  if(MG.game.drawScene)MG.game.drawScene($('mgCv'));
  $('mg').style.display='flex';$('mg').scrollTop=0;$('controls').style.opacity='0';
  showRound();
}
function mgRound(){return MG.game.rounds[MG.round];}

function showRound(){
  const r=mgRound();MG.picked=null;
  $('mgStatus').textContent=`Round ${MG.round+1}/${MG.game.rounds.length} Coffee: ${'☕'.repeat(MG.cups)}${'·'.repeat(MAX_CUPS-MG.cups)}`;
  $('mgSpeaker').textContent=r.speaker;$('mgText').textContent=typeof r.text==='function'?r.text():r.text;
  $('mgHint').textContent=r.answerCard?"Play a fact card:":"Choose an answer:";
  // Vaihtoehdot: joko kierroksen omat tai pelaajan faktakortit
  MG.opts=r.answerCard
    ?S.cards.map(c=>{const ok=[].concat(r.answerCard).includes(c);  // answerCard voi olla yksi kortti tai lista
      return{label:`🃏 ${CARDS[c].title}`,ok,reply:ok?((r.winBy&&r.winBy[c])||r.win):(r.wrong&&r.wrong[c])||MG.game.wrongCard};})
    :(typeof r.options==='function'?r.options():r.options);
  const box=$('mgOpts');box.textContent='';
  MG.opts.forEach((o,i)=>{
    const b=document.createElement('button');b.className='choice';
    b.textContent=`${i+1}. ${o.label}`;b.disabled=MG.tried.includes(i);
    b.addEventListener('click',()=>mgPick(i));box.appendChild(b);
  });
  $('mgFeedback').style.display='none';$('mgNext').style.display='none';
}

function mgPick(i){
  const o=MG.opts[i];
  if(!o||MG.picked||MG.tried.includes(i))return;
  MG.picked=o;
  [...$('mgOpts').children].forEach(b=>b.disabled=true);
  if(!o.ok){MG.cups--;MG.tried.push(i);sfx.cup();}else sfx.ok();
  if(o.ok&&o.strong)S.f.kirjeHallitus=true;   // myllykirje luettiin hallitukselle
  const fb=$('mgFeedback');fb.textContent=o.reply;fb.className=o.ok?'ok':'bad';fb.style.display='block';
  $('mgStatus').textContent=`Round ${MG.round+1}/${MG.game.rounds.length} Coffee: ${'☕'.repeat(MG.cups)}${'·'.repeat(MAX_CUPS-MG.cups)}`;
  const next=$('mgNext');next.style.display='inline-block';
  next.textContent=o.ok?(MG.round+1<MG.game.rounds.length?"Next ▶":"To the vote ▶"):(MG.cups>0?"Try again ▶":"The coffee ran out ▶");
}

function mgContinue(){
  if(!MG.picked)return;
  if(MG.picked.ok){
    MG.round++;MG.tried=[];
    if(MG.round>=MG.game.rounds.length)return endMinigame('win');
  } else if(MG.cups<=0)return endMinigame('fail');
  showRound();
}
$('mgNext').addEventListener('click',mgContinue);
$('mgSkip').addEventListener('click',()=>{if(MG.open)endMinigame('skip');});

function endMinigame(result){
  MG.open=false;$('mg').style.display='none';$('controls').style.opacity='1';
  const g=MG.game;MG.game=null;
  if(result==='win')sfx.win();else if(result==='fail')sfx.fail();
  g.onEnd(result);save();updateHud();
}

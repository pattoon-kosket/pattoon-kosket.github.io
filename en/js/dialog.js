'use strict';
/* Dialogit, valinnat, ilmoitukset ja HUD */

/* ---------------- Dialogi ---------------- */
// say: tavallinen keskustelu, sivu kerrallaan. Sivu on teksti tai [puhuja, teksti].
function say(name,pages,onDone){dlg={name,pages,i:0,onDone};showDlg();}

// choose: kysymys ja vaihtoehdot. Vaihtoehto on {label, onPick, disabled, note}.
// Valinta tehdään nuolilla + välilyönnillä, numeronäppäimellä tai napauttamalla.
function choose(name,text,choices){
  const first=choices.findIndex(c=>!c.disabled);
  dlg={name,pages:[text],i:0,choices,sel:first<0?0:first};showDlg();
}
function onChoicePage(){return !!(dlg&&dlg.choices&&dlg.i===dlg.pages.length-1);}

function showDlg(){
  if(dlg.i===0)sfx.talk();
  const p=dlg.pages[dlg.i];
  const [n,t]=Array.isArray(p)?p:[dlg.name,p];
  $('dname').textContent=n;$('dtext').textContent=t;$('dialog').style.display='block';$('controls').style.opacity='0.25';
  const box=$('dchoices');box.textContent='';
  if(onChoicePage()){
    dlg.choices.forEach((c,i)=>{
      const b=document.createElement('button');
      b.className='choice'+(i===dlg.sel?' sel':'');b.disabled=!!c.disabled;
      b.textContent=`${i+1}. ${c.label}`+(c.note?` (${c.note})`:'');
      b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pickChoice(i);});
      box.appendChild(b);
    });
  }
  $('dnext').style.display=onChoicePage()?'none':'block';
}
function finishDlg(cb){
  dlg=null;$('dialog').style.display='none';$('controls').style.opacity='1';
  if(cb)cb();save();updateHud();
}
function advance(){
  if(!dlg)return;
  if(onChoicePage())return pickChoice(dlg.sel);
  dlg.i++;
  if(dlg.i>=dlg.pages.length)finishDlg(dlg.onDone);
  else showDlg();
}
function pickChoice(i){
  const c=dlg&&dlg.choices&&dlg.choices[i];
  if(!c||c.disabled)return;
  finishDlg(c.onPick);
}
function moveChoice(d){
  if(!onChoicePage())return;
  sfx.tick();
  const n=dlg.choices.length;let s=dlg.sel;
  for(let k=0;k<n;k++){s=(s+d+n)%n;if(!dlg.choices[s].disabled)break;}
  dlg.sel=s;showDlg();
}

/* ---------------- Ilmoitukset ja HUD ---------------- */
let toastT=0;
function toast(t){toastSound(t);$('toast').textContent=t;$('toast').style.display='block';toastT=2.6;}
function updateHud(){
  if(!S)return;
  $('goalText').textContent=objective().t;
  $('inv').textContent=inventory();
  const sup=$('support');
  if(S.f.paper_act1){
    sup.style.display='block';$('supText').textContent=`${S.support} %`;
    const bar=$('supBar');bar.style.width=S.support+'%';
    bar.style.background=S.support>=65?'#6cc26a':S.support>=50?'#e0b43a':'#d6503a';
  } else sup.style.display='none';
  const ft=fundText();$('fundText').textContent=ft;$('fund').style.display=ft?'block':'none';
}

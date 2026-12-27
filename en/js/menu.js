'use strict';
/* Pelin valikko (☰ oikeassa yläkulmassa tai Esc):
   jatka peliä, palaa alkuruutuun, aloita uusi peli tai katso intro uudelleen.
   Peli tallentuu ennen alkuruutuun paluuta, joten sitä voi jatkaa myöhemmin. */

let menuOpen=false;
function openMenu(){
  if(!S||menuOpen)return;
  menuOpen=true;cancelNav();save();
  $('menuMain').style.display='block';$('menuNew').style.display='none';
  $('menu').style.display='flex';
}
function closeMenu(){menuOpen=false;$('menu').style.display='none';}
function toTitle(){save();location.reload();}

$('menuBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sndInit();menuOpen?closeMenu():openMenu();});
$('mResume').onclick=closeMenu;
$('mTitle').onclick=toTitle;
$('mNew').onclick=()=>{$('menuMain').style.display='none';$('menuNew').style.display='block';};
$('mNewNo').onclick=()=>{$('menuMain').style.display='block';$('menuNew').style.display='none';};
$('mNewYes').onclick=()=>{clearSave();S=null;location.reload();};
// Vuodenaika: automaattinen (päivämäärän mukaan) → talvi → joulu → kesä
$('mSeason').onclick=()=>{
  const m=SEASON_MODES[(SEASON_MODES.indexOf(seasonMode())+1)%SEASON_MODES.length];
  localStorage.setItem(SEASON_KEY,m);seasonRefresh();
  if(XMAS_ON){SANTA.next=1.5;}
};
$('mIntro').onclick=()=>{closeMenu();showIntro(null);};
$('menu').addEventListener('pointerdown',e=>{if(e.target===$('menu'))closeMenu();});   // napautus laatikon ulkopuolelle sulkee

addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!S||introOpen)return;
  if(menuOpen){e.preventDefault();e.stopPropagation();closeMenu();return;}
  if(!uiBlocked()&&!dlg){e.preventDefault();e.stopPropagation();openMenu();}
},true);

// Tallennus myös silloin, kun peli keskeytyy: sovellus vaihtuu, välilehti suljetaan tai puhelin lukittuu.
addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
setInterval(()=>{if(S)save();},10000);

'use strict';
/* Pelitila, tallennus ja yhteiset apufunktiot */

const $=id=>document.getElementById(id);

/* ---------------- Pelitila ---------------- */
const SAVE_KEY='pattoon-kosket-v1';
const SIGNERS=['hilja','matti','aino'];
let world, S=null, P=null, dlg=null, damAnim=null, endShown=false;
const particles=[], fishes=[];
let shake=0, fishTimer=0, saveTimer=0;

const HERO = ()=>S.hero==='munkki'
  ? {name:"Brother Paavali",look:LOOKS.munkki,speed:112}
  : {name:"Sister Anna",look:LOOKS.nunna,speed:132};

function newState(hero){
  const st=J_SPOTS[hero==='munkki'?'monkStart':'nunStart'];
  return {hero,f:{},names:[],time:0,fund:0,stock:{},brew:{},cust:{},support:80,area:'jukonen',turned:{},cards:[],px:(st[0]+.5)*T,py:st[1]*T+26};
}
function save(){if(!S)return;S.px=P.x;S.py=P.y;try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function loadSave(){try{return JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){return null;}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}

function tileAt(tx,ty){return(tx<0||ty<0||tx>=W||ty>=H)?TR:world[ty][tx];}
function walkable(tx,ty){const t=tileAt(tx,ty);if(t===G||t===SA||t===RO||t===DO||t===FL)return true;if(t===WA)return !!S.f.airot;return false;}
const feet=(k)=>({x:(SPOTS[k][0]+.5)*T,y:SPOTS[k][1]*T+26});

// Kansan kannatus prosentteina (0–100). Palauttaa muutoksen tekstinä ilmoitusta varten.
function addSupport(d){S.support=Math.max(0,Math.min(100,S.support+d));return `📣 support ${d>0?'+':''}${d}%`;}

const isTouch=('ontouchstart' in window)||matchMedia('(pointer:coarse)').matches;

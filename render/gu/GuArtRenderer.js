(function (global) {
"use strict";
const {GU_ART_SPECS,PATH_FALLBACK_COLORS,_buildShapeMarkup,_buildDetailOverlay,_buildRankFrame}=global.VanCoGuArtData;
class GuArtRenderer {
constructor() {
this._uriCache=new Map();
this._imgCache=new Map();
}

_resolveSpec(guOrId) {
let id="";
let rank=1;
let path="";
if (typeof guOrId==="string") {
id=guOrId;
const db=global.GuSystem&&global.GuSystem.GU_DATABASE;
if (db&&db[id]) {
rank=db[id].defaultRank||db[id].minRank||1;
path=db[id].path||"";
}
} else if (guOrId&&typeof guOrId==="object") {
id=guOrId.id||guOrId.guId||"";
rank=guOrId.rank||guOrId.guRank||guOrId.defaultRank||guOrId.minRank||1;
path=guOrId.path||"";
if (!id&&Array.isArray(guOrId.requiredGuIds)&&guOrId.requiredGuIds[0]) {
id=guOrId.requiredGuIds[0];
}
}
if (GU_ART_SPECS[id]) {
return {id,rank,spec:GU_ART_SPECS[id]};
}
const pal=PATH_FALLBACK_COLORS[path]||["#a8f0ff","#38c992","#104234","#ffffff","#ffd700"];
return {
id:id||"default_gu",
rank,
spec:{shape:"armor_scarab",c1:pal[0],c2:pal[1],c3:pal[2],glow:pal[3],accent:pal[4],detail:"stars"}
};
}

getSvgString(guOrId,overrideRank=null) {
const resolved=this._resolveSpec(guOrId);
const rank=overrideRank!==null?overrideRank :resolved.rank;
const sp=resolved.spec;
const bodyMarkup=_buildShapeMarkup(sp);
const detailMarkup=_buildDetailOverlay(sp.detail,sp.glow,sp.accent,sp.c1,sp.c2);
const rankFrame=_buildRankFrame(rank,sp.c2,sp.accent);

return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">
<defs>
  <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
    <feGaussianBlur stdDeviation="1.35" result="blur"/>
    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <radialGradient id="bgDisc" cx="50%" cy="42%" r="54%">
    <stop offset="0%" stop-color="${sp.c2}" stop-opacity="0.28"/>
    <stop offset="55%" stop-color="${sp.c3}" stop-opacity="0.52"/>
    <stop offset="100%" stop-color="#06090f" stop-opacity="0.88"/>
  </radialGradient>
  <radialGradient id="aura" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${sp.glow}" stop-opacity="0.55"/>
    <stop offset="42%" stop-color="${sp.c2}" stop-opacity="0.34"/>
    <stop offset="78%" stop-color="${sp.c3}" stop-opacity="0.12"/>
    <stop offset="100%" stop-color="${sp.c3}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="body" x1="12%" y1="8%" x2="88%" y2="92%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
    <stop offset="18%" stop-color="${sp.c1}"/>
    <stop offset="58%" stop-color="${sp.c2}"/>
    <stop offset="100%" stop-color="${sp.c3}"/>
  </linearGradient>
  <linearGradient id="bodyDark" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${sp.c2}"/>
    <stop offset="65%" stop-color="${sp.c3}"/>
    <stop offset="100%" stop-color="#070a10"/>
  </linearGradient>
  <linearGradient id="shellSpec" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
    <stop offset="45%" stop-color="${sp.glow}" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wing" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${sp.glow}" stop-opacity="0.88"/>
    <stop offset="35%" stop-color="${sp.c1}" stop-opacity="0.84"/>
    <stop offset="75%" stop-color="${sp.c2}" stop-opacity="0.68"/>
    <stop offset="100%" stop-color="${sp.c3}" stop-opacity="0.86"/>
  </linearGradient>
  <radialGradient id="core" cx="35%" cy="30%" r="65%">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="35%" stop-color="${sp.glow}"/>
    <stop offset="75%" stop-color="${sp.c1}"/>
    <stop offset="100%" stop-color="${sp.c3}"/>
  </radialGradient>
  <linearGradient id="metalGold" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#fff8cc"/>
    <stop offset="45%" stop-color="#ffd700"/>
    <stop offset="100%" stop-color="#9e6d0b"/>
  </linearGradient>
</defs>
<circle cx="32" cy="32" r="29" fill="url(#bgDisc)"/>
<circle cx="32" cy="32" r="25" fill="none" stroke="${sp.c1}" stroke-width="0.45" opacity="0.22"/>
<path d="M32 7 L32 57 M7 32 L57 32" stroke="${sp.c1}" stroke-width="0.35" opacity="0.12"/>
${rankFrame}
<g transform="translate(0,0.5)">${bodyMarkup}</g>
${detailMarkup}
</svg>`;
}

getDataUri(guOrId,overrideRank=null) {
const resolved=this._resolveSpec(guOrId);
const rank=overrideRank!==null?overrideRank :resolved.rank;
const tier=Math.max(1,Math.min(9,Math.floor(Number(rank)||1)));
const key=`${resolved.id}_${tier}`;
const cached=this._uriCache.get(key);
if (cached) return cached;
const svg=this.getSvgString(resolved.id,rank);
const uri="data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
this._uriCache.set(key,uri);
return uri;
}

renderImgHtml(guOrId,sizePx=36,extraClass="",overrideRank=null) {
const uri=this.getDataUri(guOrId,overrideRank);
const alt=(guOrId&&typeof guOrId==="object"&&guOrId.name)?String(guOrId.name).replace(/"/g,"") :"Cổ Trùng";
const cls=`gu-art-img ${extraClass}`.trim();
return `<img class="${cls}" src="${uri}" width="${sizePx}" height="${sizePx}" alt="${alt}" draggable="false">`;
}

drawOnCanvas(ctx,guOrId,x,y,sizePx=48,overrideRank=null) {
if (!ctx) return false;
const uri=this.getDataUri(guOrId,overrideRank);
let img=this._imgCache.get(uri);
if (!img) {
img=new Image();
img._loaded=false;
img.onload=()=>{img._loaded=true;};
img.src=uri;
this._imgCache.set(uri,img);
}
if (img._loaded&&img.complete) {
ctx.drawImage(img,x - sizePx/2,y - sizePx/2,sizePx,sizePx);
return true;
}
return false;
}
}

GuArtRenderer.SPECS=GU_ART_SPECS;
const instance=new GuArtRenderer();
global.GuArtRenderer=GuArtRenderer;
global.vanCoGuArt=instance;
})(window);

(function (global) {
"use strict";
const BlessedLandExplorer=global.BlessedLandExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,SQM_PER_ACRE,PX_PER_METER,SPEED_MODES,_intHash}=BlessedLandExplorer._INTERNAL;
Object.assign(BlessedLandExplorer.prototype,{
_setZoom(zVal) {
const clamped=Math.max(0.05,Math.min(20.0,Number(zVal)||1.0));
this.cam.zoom=Number(clamped.toFixed(3));
const zEl=this._screen&&this._screen.querySelector("#ble-zoom-lbl");
if (zEl) zEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
const qzEl=this._screen&&this._screen.querySelector("#ble-qz-lbl");
if (qzEl) qzEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
return this.cam.zoom;
},
_adjustZoom(delta) {
const cur=this.cam.zoom||1.0;
const steps=Math.abs(delta) / 0.10;
const mult=delta>=0?Math.pow(1.18,steps) :Math.pow(1 / 1.18,steps);
return this._setZoom(cur*mult);
},
_getFlightInfo() {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (gs&&typeof gs.getFlightSupportInfo==="function") {
return gs.getFlightSupportInfo();
}
return {canFly:false,maxModeIdx:0,bestGu:null,flyMult:1.0,flyStyle:"wings",flyColor:"#7ef7f0",reason:"🔒 Cần Cổ hỗ trợ bay để bay!"};
},
_syncSpeedBtn() {
const btn=this._screen&&this._screen.querySelector("#ble-act-speed");
if (!btn) return;
const fInfo=this._getFlightInfo();
if (!fInfo.canFly) this.speedModeIdx=0;
else if (this.speedModeIdx>1) this.speedModeIdx=1;
if (this.speedModeIdx>=1&&fInfo.canFly) {
btn.textContent=`🪽 Bay (x${fInfo.flyMult}) [F]`;
btn.style.borderColor=fInfo.flyColor||"#4ce6ff";
btn.style.color=fInfo.flyColor||"#4ce6ff";
} else if (this.pl&&this.pl.isSwimming) {
btn.textContent=fInfo.canFly?"🏊 Đang Bơi (Bấm [F] Bay)" :"🏊 Đang Bơi (🔒 Cần Cổ Bay)";
btn.style.borderColor="#4ce6ff";
btn.style.color="#7ef7f0";
} else if (!fInfo.canFly) {
btn.textContent="🚶 Đi Bộ (🔒 Cần Cổ Bay) [F]";
btn.style.borderColor="";
btn.style.color="";
} else {
btn.textContent="🚶 Đi Bộ (x1) [F]";
btn.style.borderColor="#7ef7c4";
btn.style.color="#7ef7c4";
}
},
_cycleSpeedMode() {
const fInfo=this._getFlightInfo();
this._cachedFlightInfo=fInfo;
if (!fInfo.canFly) {
this.speedModeIdx=0;
this._syncSpeedBtn();
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"🔒 Cần Cổ Trùng hỗ trợ bay (Bạch Vũ Dực, Ngự Vân, Ngự Kiếm, Lôi Dực...)!",color:"#ff9f43",life:2.1,maxLife:2.1});
const g=this.sys&&this.sys.game;
if (g&&g.ui&&typeof g.ui.addLog==="function") g.ui.addLog(fInfo.reason,"warning");
return;
}
this.speedModeIdx=this.speedModeIdx===0?1 :0;
this._syncSpeedBtn();
if (this.speedModeIdx>=1) {
const guName=fInfo.bestGu?fInfo.bestGu.name :"Cổ Phi Hành";
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`🪽 Ngự Không Phi Hành x${fInfo.flyMult} (${guName})`,color:fInfo.flyColor||"#4ce6ff",life:1.5,maxLife:1.5});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
} else {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🚶 Đã hạ cánh — Đi Bộ (x1)",color:"#7ef7c4",life:1.1,maxLife:1.1});
}
},
_handleResize() {
if (!this._canvas|| !this._screen) return;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const wrap=this._screen.querySelector(".dream-stage-wrap");
const w=isMob?window.innerWidth :Math.max(320,(wrap?wrap.clientWidth :window.innerWidth) - 8);
const h=isMob?window.innerHeight :Math.max(240,(wrap?wrap.clientHeight :window.innerHeight - 130) - 8);
const dpr=global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function"
?global.vanCoSettings.getRenderDpr()
:Math.min(2.5,window.devicePixelRatio||1);
this._dpr=dpr;
this._viewW=w;
this._viewH=h;
this._canvas.width=Math.round(w*dpr);
this._canvas.height=Math.round(h*dpr);
this._canvas.style.width=`${w}px`;
this._canvas.style.height=`${h}px`;
if (this._ctx) {
this._ctx.setTransform(dpr,0,0,dpr,0,0);
this._ctx.imageSmoothingEnabled=true;
try {this._ctx.imageSmoothingQuality=(global.vanCoSettings&&typeof global.vanCoSettings.getSmoothingQuality==="function")?global.vanCoSettings.getSmoothingQuality() :"low";} catch (e) {}
}
},
_spawnPasturePets() {
this.petCreatures=[];
const army=this.sys&&this.sys.game&&this.sys.game.beastArmy;
const plots=this.sys?this.sys.plots :[];
for (let i=0;i<plots.length;i++) {
const p=plots[i];
if (p&&p.typeId==="beast_pasture"&&p.beastUid&&army) {
const rec=army.getStoredBeast(p.beastUid);
if (rec) {
const pos=this._getBuildingWorldPos(i);
this.petCreatures.push({
typeId:rec.typeId||"green_wolf",name:rec.name,icon:rec.icon||"🐺",color:rec.color||"#5cc995",
x:pos.x + 24,y:pos.y + 18,homeX:pos.x,homeY:pos.y,
vx:0,vy:0,spd:72,timer:1.5,phase:i*1.3,faceDir:1,isPet:true,radius:16
});
}
}
}
// Spawn all Tamed Wildlife companions at their assigned plot (or central meadow)!
const tamedList=(this.sys&&Array.isArray(this.sys.tamedWildlife))?this.sys.tamedWildlife :[];
if (global.BlessedLandCreatures&&tamedList.length>0) {
for (let ti=0;ti<tamedList.length;ti++) {
const tw=tamedList[ti];
const sp=global.BlessedLandCreatures.getSpecies(tw.speciesId);
const hasPlot=(typeof tw.assignedPlotIdx==="number"&&this.sys.plots[tw.assignedPlotIdx]);
const basePos=hasPlot?this._getBuildingWorldPos(tw.assignedPlotIdx) :{x:0,y:20};
const ang=(Math.PI*2*ti)/Math.max(1,tamedList.length) + 0.4;
const rad=hasPlot?46 :(140 + (ti % 3)*55);
const tx=Math.round(basePos.x + Math.cos(ang)*rad);
const ty=Math.round(basePos.y + Math.sin(ang)*rad);
this.petCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:tx,y:ty,homeX:basePos.x,homeY:basePos.y,vx:0,vy:0,spd:sp.spd*0.85,
timer:ti*0.5,phase:ti*1.2,faceDir:Math.cos(ang)>=0?1 :-1,
isPet:false,isTamedCompanion:true,tamedLevel:tw.level||1,tamedUid:tw.uid,
radius:14,_ripCd:0
});
}
}
// Also populate 10 vibrant ambient sanctuary wildlife around the central meadow so the Blessed Land feels alive immediately!
if (global.BlessedLandCreatures) {
const starterIds=["bach_loc","ngoc_tho","thanh_diep","hoang_kim_phong","linh_ho","tien_hac","kim_tri","hoa_linh_vien","truc_hung","luc_khong_tuoc"];
for (let k=0;k<starterIds.length;k++) {
const sp=global.BlessedLandCreatures.getSpecies(starterIds[k]);
const ang=(Math.PI*2*k)/starterIds.length + 0.25;
const rad=210 + (k % 3)*75;
const sx=Math.cos(ang)*rad;
const sy=Math.sin(ang)*rad;
this.petCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:sx,y:sy,homeX:sx,homeY:sy,vx:0,vy:0,spd:sp.spd,
timer:k*0.6,phase:k*1.1,faceDir:Math.cos(ang)>=0?1 :-1,isPet:false,isSanctuaryWild:true,radius:13,_ripCd:0
});
}
}
},
_syncBestiaryBtn() {
const btn=this._screen&&this._screen.querySelector("#ble-act-bestiary");
if (!btn) return;
const cnt=(this.sys&&Array.isArray(this.sys.discoveredSpecies))?this.sys.discoveredSpecies.length :0;
const tot=global.BlessedLandCreatures?global.BlessedLandCreatures.SPECIES_LIST.length :20;
btn.textContent=`🐾 Đồ Giám (${cnt}/${tot})`;
},
_openBestiaryModal() {
const C=global.BlessedLandCreatures;
if (!C) return;
let modal=document.getElementById("ble-bestiary-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="ble-bestiary-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="275";
modal.innerHTML=`
<div class="modal-window" style="max-width:860px;width:94vw;max-height:88dvh;display:flex;flex-direction:column;border-color:#5cc995;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
<div>
<h2 id="ble-bestiary-title" style="margin:0;color:#ffd700;font-size:17px;">🐾 Phúc Địa Bách Thú Đồ Giám (40 Loài Sinh Vật & Dị Thú)</h2>
<span class="sub-text" style="color:#7ef7c4;">Khám phá các sinh cảnh khác nhau trong Tiên Khiếu để gặp gỡ &amp; ghi nhận đủ 40 loài sinh vật &amp; dị thú!</span>
</div>
<button id="ble-bestiary-close" class="btn-mini btn-danger">✕ Đóng</button>
</div>
<div id="ble-bestiary-grid" class="ble-bestiary-grid" style="overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#ble-bestiary-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}
const discSet=new Set((this.sys&&Array.isArray(this.sys.discoveredSpecies))?this.sys.discoveredSpecies :[]);
const _ltB=(this.sys&&typeof this.sys.getLandTypeName==="function")?this.sys.getLandTypeName() :"Phúc Địa";modal.querySelector("#ble-bestiary-title").textContent=`🐾 ${_ltB} Bách Thú Đồ Giám (${discSet.size} / ${C.SPECIES_LIST.length} Loài Đã Gặp)`;
const bNames=global.VanCoBlessedLandBiomes||{};
const grid=modal.querySelector("#ble-bestiary-grid");
grid.innerHTML=C.SPECIES_LIST.map(sp=>{
const found=discSet.has(sp.id);
const habLbl=sp.habitat==="water"?"🌊 Thủy Sinh" :(sp.habitat==="air"?"🕊️ Phi Hành" :"🌿 Lục Địa");
const rCol=sp.rarity==="Linh Thú"?"#ffd700" :(sp.rarity==="Hiếm"?"#c278ff" :"#7ef7c4");
const bioText=sp.biomes.map(bid=>(bNames[bid]&&bNames[bid].name)||bid).join(", ");
return `
<div class="ble-bestiary-card ${found?"found" :""}" style="border-color:${found?rCol :"#3a3e47"};">
<canvas class="ble-bestiary-cv" data-spid="${sp.id}" width="92" height="74"></canvas>
<div class="ble-bestiary-info">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${found?rCol :"#d0d6dc"};font-size:12.5px;">${sp.name}</strong>
<span class="badge" style="border-color:${rCol};color:${rCol};font-size:9.5px;padding:1px 5px;">${sp.rarity}</span>
</div>
<div class="sub-text" style="font-size:10.5px;color:#7ef7f0;">${habLbl} • ${found?"✅ Đã gặp" :"🔍 Chưa gặp"}</div>
<div class="sub-text" style="font-size:10.5px;margin-top:2px;">${sp.desc}</div>
<div class="sub-text" style="font-size:10px;color:#7ef7c4;margin-top:2px;">✨ ${sp.ecoDesc||""}</div>
<div class="sub-text" style="font-size:10px;color:#b89758;margin-top:1px;">📍 ${bioText}</div>
</div>
</div>`;
}).join("");
grid.querySelectorAll(".ble-bestiary-cv").forEach(cv=>{
C.renderPortraitToCanvas(cv,cv.getAttribute("data-spid"));
});
modal.classList.remove("hidden");
if (global.vanCoSfx) global.vanCoSfx.play("click");
},
_getBuildingWorldPos(idx) {
const D=global.VanCoBlessedLandData;
const dims=(this.sys&&typeof this.sys.getGridDims==="function")?this.sys.getGridDims() :{cols:D.GRID_COLS,rows:D.GRID_ROWS};
const r=Math.floor(idx / dims.cols);
const c=idx % dims.cols;
return {x:(c - (dims.cols - 1)*0.5)*145,y:(r - (dims.rows - 1)*0.5)*135};
},
_blurActiveControl() {
try {
const ae=document.activeElement;
if (!ae||ae===document.body||typeof ae.blur!=="function") return;
const tag=ae.tagName?ae.tagName.toLowerCase() :"";
if (tag==="input"||tag==="textarea") return;
ae.blur();
} catch (err) {}
},
open() {
this._blurActiveControl();
if (this.sys&&typeof this.sys.isUnlocked==="function"&&!this.sys.isUnlocked()) {
const gg=this.sys.game;
if (gg&&gg.ui&&gg.ui.addLog) gg.ui.addLog(this.sys.getLockedMessage(),"warning");
return;
}
this._computeWorldExtent();
this._chunks.clear();
this._chunkProps.clear();
this._chunkWaterSpans.clear();
this._chunkCreatures.clear();
this._macroChunks.clear();
this._macroWaterSpans.clear();
this._ultraChunks.clear();
this._ultraWaterSpans.clear();
this._initWorldGenerator();
this.speedModeIdx=0;
this.pl={x:0,y:260,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"up",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:0,y:260,zoom:1.0};
this.leaves=[];this.ripples=[];this.floats=[];this.rockDebris=[];this.projectiles=[];this.aoeRings=[];this.guCooldowns={};this.killerCooldowns={};this.speedBuffTimer=0;this._lastHotbarSig="";this._nearbyWildSpecies=null;
if (this.calamity) this.calamity.reset();
this._spawnPasturePets();
this._prewarmChunksAround(0,260);
this.active=true;
this.keys={};this._ptrDown=false;

const scr=this._ensureDOM();
const ap=this.sys&&this.sys.game&&this.sys.game.aperture;
if (ap&&typeof ap.syncImmortalLandTitle==="function") ap.syncImmortalLandTitle();
const landType=(this.sys&&typeof this.sys.getLandTypeName==="function")?this.sys.getLandTypeName() :"Phúc Địa";
const landIcon=(this.sys&&typeof this.sys.getLandIcon==="function")?this.sys.getLandIcon() :"🏡";
const title=(ap&&ap.isImmortal)?`${ap.immortalAperture.gradeName}` :"Tiểu Linh Địa Không Khiếu";
const km2=(this.totalSqM / 1000000).toFixed(2);
const sideM=Math.round(this.sideMeters);
const halfM=Math.round(this.halfExtentMeters);
scr.querySelector("#ble-title").textContent=`${landIcon} ${title} — ${this.acres.toLocaleString("vi-VN")} mẫu (${km2} km²)`;
const exBtn=scr.querySelector("#ble-btn-exit");
if (exBtn) exBtn.textContent=`↩️ Rời ${landType}`;
const mmEl=document.getElementById("ble-mobile-menu-modal");
if (mmEl) {
const mmH=mmEl.querySelector(".m-modal-head strong");
if (mmH) mmH.textContent=`${landIcon} Menu ${landType}`;
const mmEx=mmEl.querySelector("#ble-mm-exit");
if (mmEx) mmEx.textContent=`↩️ Rời Khỏi ${landType}`;
}
scr.querySelector("#ble-sub").textContent=`Thế giới sinh ngẫu nhiên 100% (Mã Địa Mạch #${this.worldGen.seed % 100000}) • ${sideM.toLocaleString("vi-VN")}m × ${sideM.toLocaleString("vi-VN")}m (±${halfM.toLocaleString("vi-VN")}m) • [F] Bay (cần Cổ bay) • [T] Tự do dịch chuyển`;
const spBtn=scr.querySelector("#ble-act-speed");
this._syncSpeedBtn();
this._setZoom(1.0);
scr.classList.remove("hidden");
this._handleResize();

if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("hub");
}
const _gBleOpen=this.sys&&this.sys.game;
if (_gBleOpen&&_gBleOpen.combat&&typeof _gBleOpen.combat.attachExplorerBridge==="function") {
_gBleOpen.combat.attachExplorerBridge(this,"blessed_land");
}
this._lastTs=performance.now();
if (this._rafId) cancelAnimationFrame(this._rafId);
this._rafId=requestAnimationFrame((ts)=>this._loop(ts));
},
_getAimWorldPoint() {
if (this._canvas&&this._ptrX&&this._ptrY) {
const z=this.cam.zoom||1.0;
const viewW=(this._viewW||this._canvas.width) / z;
const viewH=(this._viewH||this._canvas.height) / z;
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
return {x:camX + this._ptrX / z,y:camY + this._ptrY / z};
}
const dirAng=global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0;
return {x:this.pl.x + Math.cos(dirAng)*220,y:this.pl.y + Math.sin(dirAng)*220};
},
_castEquippedGuSlot(slotIdx) {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!gs) return false;
const gu=gs.getEquippedGuAt(slotIdx);
if (!gu) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô ${slotIdx + 1} trống — Bấm [O] lắp Cổ!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castGuInstanceDirect(gu);
},
_getTeleportBase() {
const wg=this.worldGen;
if (!wg) return null;
const key=`${wg.seed}_${this.halfExtent}`;
if (!this._tpBase||this._tpBaseKey!==key) {
this._tpBase=wg.buildOverviewMinimap(this.halfExtent,224);
this._tpBaseKey=key;
}
return this._tpBase;
},
_findLandNear(wx,wy) {
if (!this._isWaterAtWorld(wx,wy)) return {x:wx,y:wy};
const lim=this.halfExtent - 40;
for (let r=48;r<=2400;r+=48) {
const steps=Math.max(8,Math.round(r/24));
for (let k=0;k<steps;k++) {
const a=(Math.PI*2*k)/steps;
const nx=Math.max(-lim,Math.min(lim,wx + Math.cos(a)*r));
const ny=Math.max(-lim,Math.min(lim,wy + Math.sin(a)*r));
if (!this._isWaterAtWorld(nx,ny)) return {x:nx,y:ny};
}
}
return {x:wx,y:wy};
},
_openFreeBlessedLandTeleport(customTitle=null) {
const tm=global.vanCoTeleportMap;
const wg=this.worldGen;
if (!tm||!wg) return false;
if (tm.isOpen()) return false;
this.keys={};this._ptrDown=false;
if (this._joy&&this._joy.reset) this._joy.reset();
const half=this.halfExtent;
const edge=Math.max(0,half - 140);
const ex=this;
const D=global.VanCoBlessedLandData;
tm.open({
title:customTitle||`✨ ${(this.sys&&this.sys.getSpiritName)?this.sys.getSpiritName() :"Địa Linh"} Thuấn Di — Dịch Chuyển Tự Do Trong ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`,
subtitle:`Chủ nhân ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} (${this.acres.toLocaleString("vi-VN")} mẫu) • Tùy ý dịch chuyển mọi nơi miễn phí (0 Chân Nguyên)!`,
accent:"#7ef7c4",
player:{x:this.pl.x,y:this.pl.y},
bounds:half,
zoomable:true,
initialRange:half,
minRange:Math.min(half,600),
maxRange:half,
baseCanvas:this._getTeleportBase(),
legend:["<span style=\"color:#ffd700\">★</span> Trung tâm / Công trình","<span style=\"color:#7ef7f0\">■</span> Khiếu Bích","<span style=\"color:#ff8a8a\">◆</span> Mắt Bão"],
sample:(wx,wy)=>{
const s=wg.sampleTerrain(wx,wy);
return {water:!!s.isWater,name:s.biome?s.biome.name :""};
},
markers:()=>{
const out=[
{x:0,y:260,name:`Trung Tâm ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`,icon:"🏯",color:"#ffd700",size:5,shape:"star"},
{x:edge,y:0,name:"Khiếu Bích Đông",icon:"🧭",color:"#7ef7f0",size:4},
{x:-edge,y:0,name:"Khiếu Bích Tây",icon:"🧭",color:"#7ef7f0",size:4},
{x:0,y:edge,name:"Khiếu Bích Nam",icon:"🧭",color:"#7ef7f0",size:4},
{x:0,y:-edge,name:"Khiếu Bích Bắc",icon:"🧭",color:"#7ef7f0",size:4}
];
const plots=ex.sys?ex.sys.plots :[];
if (D&&Array.isArray(plots)) {
for (let i=0;i<plots.length;i++) {
const p=plots[i];if (!p) continue;
const pos=ex._getBuildingWorldPos(i);
const tpl=D.getBuildingType(p.typeId);
out.push({x:pos.x,y:pos.y,name:`${tpl?tpl.name :"Ô"} Lv.${p.level||1}`,icon:tpl?tpl.icon :"🏡",color:tpl?tpl.color :"#5cc995",size:3.8,shape:"square",label:false});
}
}
const cal=ex.calamity&&ex.calamity.active;
if (cal&&cal.eyes) {
for (const eye of cal.eyes) {
if (eye.destroyed) continue;
out.push({x:eye.x,y:eye.y,name:"Mắt Bão",icon:"🌩️",color:eye.color||"#ff8a8a",size:4.5,shape:"diamond",labelAlways:true});
}
}
return out;
},
onConfirm:(t)=>this._executeFreeBlessedTeleport(t.x,t.y,t.marker)
});
return true;
},
_executeFreeBlessedTeleport(tx,ty,marker) {
if (!this.active||!Number.isFinite(tx)||!Number.isFinite(ty)) return false;
const lim=this.halfExtent - 24;
const nx=Math.max(-lim,Math.min(lim,tx));
const ny=Math.max(-lim,Math.min(lim,ty));
this.aoeRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:95,color:"#5cc995",life:0.5,maxLife:0.5});
this.pl.x=nx;this.pl.y=ny;this.pl._subX=0;this.pl._subY=0;
this.pl.z=0;this.pl.vz=0;this.pl.jumpCount=0;
this.cam.x=nx;this.cam.y=ny;
this._prewarmChunksAround(nx,ny);
this.aoeRings.push({x:nx,y:ny,r:12,maxR:120,color:"#7ef7c4",life:0.55,maxLife:0.55});
const dest=marker?marker.name :`(${Math.round(nx/PX_PER_METER).toLocaleString("vi-VN")}m, ${Math.round(ny/PX_PER_METER).toLocaleString("vi-VN")}m)`;
this.floats.push({x:nx,y:ny - 36,text:`✨ Thuấn Di ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} → ${dest}!`,color:"#7ef7c4",life:1.6,maxLife:1.6});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
return true;
},
_openTeleportMap(gu,fullName) {
return this._openFreeBlessedLandTeleport(`🦋 ${fullName} — Tự Do Thuấn Di Trong ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`);
},
_finishTeleport(gu,fullName,tx,ty,marker) {
return this._executeFreeBlessedTeleport(tx,ty,marker);
},
castGuInstanceDirect(gu) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !gu) return false;
const fullName=(global.GuSystem&&global.GuSystem.formatGuNameWithRank)?global.GuSystem.formatGuNameWithRank(gu) :gu.name;
if (gu.id==="dinh_tien_du_gu"&&global.vanCoTeleportMap) {
if (!gu.isRefined) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] chưa luyện hóa!`,color:"#ff9f43",life:1.2,maxLife:1.2});return false;}
if ((gu.hunger||0)<=0) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] đói (0%) — Cho ăn trong [O]!`,color:"#ff6b6b",life:1.3,maxLife:1.3});return false;}
return this._openTeleportMap(gu,fullName);
}
if (g.combat&&typeof g.combat.activateGuInstanceDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"blessed_land");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateGuInstanceDirect(gu,aim.x,aim.y);
if (ok) {
const lim=Math.max(28,(this.halfExtent||2000) - 28);
this.pl.x=Math.max(-lim,Math.min(lim,g.player.x));
this.pl.y=Math.max(-lim,Math.min(lim,g.player.y));
if (gu.type==="movement") this.speedBuffTimer=Math.max(this.speedBuffTimer,6.0);
if (global.vanCoSfx) global.vanCoSfx.play(gu.type==="movement"?"dash" :"reaction");
this._syncGuHotbar(true);
}
return ok;
}
return false;
},
castKillerMoveDirect(move) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !move) return false;
if (g.combat&&typeof g.combat.activateKillerMoveDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"blessed_land");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateKillerMoveDirect(move,aim.x,aim.y);
if (ok) {
const lim=Math.max(28,(this.halfExtent||2000) - 28);
this.pl.x=Math.max(-lim,Math.min(lim,g.player.x));
this.pl.y=Math.max(-lim,Math.min(lim,g.player.y));
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._syncGuHotbar(true);
}
return ok;
}
return false;
},
_castEquippedKillerSlot(kIdx) {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!gs) return false;
const move=gs.getEquippedKillerMoveAt(kIdx);
if (!move) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô Sát Chiêu ${["Z","X","C","V"][kIdx]} chưa gán!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castKillerMoveDirect(move);
},
_damageBlessedPropsInRadius(wx,wy,rad,power,rocksOnly=false) {
if (!rocksOnly&&this.calamity&&this.calamity.isActive()) this.calamity.damageEyesInRadius(wx,wy,rad,power);
const c0x=Math.floor((wx - rad - 24)/CHUNK_PX);
const c1x=Math.floor((wx + rad + 24)/CHUNK_PX);
const c0y=Math.floor((wy - rad - 24)/CHUNK_PX);
const c1y=Math.floor((wy + rad + 24)/CHUNK_PX);
if (this._isWaterAtWorld(wx,wy)&&this.ripples.length<30) {
this.ripples.push({x:wx,y:wy,r:8,maxR:44,life:0.55,maxLife:0.55});
}
for (let cy=c0y;cy<=c1y;cy++) {
for (let cx=c0x;cx<=c1x;cx++) {
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
for (let i=0;i<props.length;i++) {
const pr=props[i];
if (pr.broken) continue;
const d=Math.hypot(pr.x - wx,pr.y - wy);
if (d>rad + 20) continue;
if (pr.isTree) {
pr.rustleTimer=0.45;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<40) {
for (let k=0;k<2;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*24,y:pr.y - 24,vx:18 + Math.random()*24,vy:18 + Math.random()*18,col:lCol,life:1.0,maxLife:1.0});
}
} else if (pr.isRock) {
pr.hp -=Math.max(30,power*0.6);
pr.cracked=true;pr.hitFlash=0.14;
if (this.rockDebris.length<40) {
for (let k=0;k<4;k++) {
const a=Math.random()*Math.PI*2;const s=55 + Math.random()*120;
this.rockDebris.push({x:pr.x,y:pr.y - 6,vx:Math.cos(a)*s,vy:Math.sin(a)*s - 35,sz:3 + Math.random()*3,col:"#7f8783",life:0.5,maxLife:0.5});
}
}
if (pr.hp<=0) {
pr.broken=true;
const bonus=4 + Math.floor(Math.random()*8);
if (this.sys&&this.sys.game&&this.sys.game.player) this.sys.game.player.primevalStones +=bonus;
this.floats.push({x:pr.x,y:pr.y - 24,text:`💥 Vỡ Đá +${bonus}💎!`,color:"#ffd700",life:1.0,maxLife:1.0});
}
}
}
}
}
},
_syncGuHotbar(force=false) {
const bar=this._screen&&this._screen.querySelector("#ble-gu-hotbar");
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!bar|| !gs) return;
const getGuCd=(id)=>Math.max(this.guCooldowns[id]||0,(g.combat&&typeof g.combat.getGuCooldownRemaining==="function")?g.combat.getGuCooldownRemaining(id) :0);
const getKmCd=(id)=>Math.max(this.killerCooldowns[id]||0,(g.combat&&typeof g.combat.getKillerMoveCooldownRemaining==="function")?g.combat.getKillerMoveCooldownRemaining(id) :0);
const sigParts=[];
for (let i=0;i<8;i++) {const gu=gs.getEquippedGuAt(i);sigParts.push(gu?`${gu.instanceId}:${Math.ceil(getGuCd(gu.instanceId)*10)}` :"_");}
for (let k=0;k<4;k++) {const mv=gs.getEquippedKillerMoveAt(k);sigParts.push(mv?`${mv.id}:${Math.ceil(getKmCd(mv.id)*10)}` :"_");}
const gh=g&&g.guHouse;
if (gh) sigParts.push(`${gh.isBoarded?1 :0}:${gh.activeSlotIdx}:${gh.equippedHouseSlots.join(",")}`);
const sig=sigParts.join("|");
if (!force&&this._lastHotbarSig===sig) return;
this._lastHotbarSig=sig;

const guBtns=[];
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);const cd=gu?getGuCd(gu.instanceId) :0;
const art=gu?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,22,"gu-inline-art") :gu.icon) :"—";
guBtns.push(`<button class="ble-gu-slot ${gu?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-gslot="${i}" title="${gu?gu.name :"Trống"}"><span class="ble-slot-k">${i + 1}</span><span class="ble-slot-art">${art}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const kmKeys=["Z","X","C","V"];const kmBtns=[];
for (let k=0;k<4;k++) {
const mv=gs.getEquippedKillerMoveAt(k);const cd=mv?getKmCd(mv.id) :0;
kmBtns.push(`<button class="ble-km-slot ${mv?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-kslot="${k}" title="${mv?mv.name :"Chưa gán"}"><span class="ble-slot-k">${kmKeys[k]}</span><span class="ble-slot-art">${mv?(mv.icon||"⚡") :"—"}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const ghBtns=[];
if (gh) {
gh._autoFillSlotsIfEmpty();
for (let hi=0;hi<3;hi++) {
const hc=gh.getSlotConfig(hi);const isAct=Boolean(gh.isBoarded&&gh.activeSlotIdx===hi);
ghBtns.push(`<button class="ble-gh-slot ${hc?"filled" :"empty"} ${isAct?"is-boarded" :""}" data-ghslot="${hi}" title="${hc?hc.tpl.name :"Ô Cổ Ốc Trống"}"><span class="ble-slot-k">Ốc${hi + 1}</span><span class="ble-slot-art">${hc?hc.tpl.icon :"🏛️"}</span></button>`);
}
}
bar.innerHTML=`<div class="ble-slots-row">${guBtns.join("")}<span class="ble-slot-sep"></span>${kmBtns.join("")}${ghBtns.length?`<span class="ble-slot-sep"></span>${ghBtns.join("")}` :""}</div>`;
},
_triggerJump() {
if (this.pl.isSwimming||(this.pl.isInWater&&this.speedModeIdx===0&&this.pl.z<=2)) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🏊 Đang bơi không thể nhảy!",color:"#4ce6ff",life:1.1,maxLife:1.1});
}
return;
}
if (this.pl.jumpCount>=1||this.pl.z>2) return;
this.pl.vz=365;
this.pl.z=Math.max(this.pl.z,2);
this.pl.jumpCount=1;
if (global.vanCoSfx) global.vanCoSfx.play("jump");
}
});

})(window);

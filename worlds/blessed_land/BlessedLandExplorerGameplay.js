(function (global) {
"use strict";
const BlessedLandExplorer=global.BlessedLandExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,SQM_PER_ACRE,PX_PER_METER,SPEED_MODES,_intHash}=BlessedLandExplorer._INTERNAL;
Object.assign(BlessedLandExplorer.prototype,{
_triggerDash() {
if (this.pl.dashCd>0) return;
this.pl.dashCd=1.0;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
const l=Math.hypot(dx,dy);
const a=l>0.1?Math.atan2(dy,dx) :(global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0);
const spdM=(this.speedModeIdx>=1&&this._cachedFlightInfo)?this._cachedFlightInfo.flyMult :1.0;
const dist=140*Math.min(4,spdM);
this.pl.x=Math.max(-this.halfExtent + 24,Math.min(this.halfExtent - 24,this.pl.x + Math.cos(a)*dist));
this.pl.y=Math.max(-this.halfExtent + 24,Math.min(this.halfExtent - 24,this.pl.y + Math.sin(a)*dist));
if (global.vanCoSfx) global.vanCoSfx.play("dash");
},
_interactOrHarvest() {
if (this._nearbyWildSpecies) {
this._openWildlifeTamingModal(this._nearbyWildSpecies);
return;
}
const res=this.sys.collectAllYield();
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:res.success?"🌾 Thu Hoạch Thành Công!" :"Sản vật đang tích tụ...",color:res.success?"#7ef7c4" :"#ffd700",life:1.2,maxLife:1.2});
if (this.sys&&this.sys.game&&this.sys.game.ui) {
this.sys.game.ui.addLog(res.message,res.success?"loot" :"system");
this.sys.game.ui.updateHubTopbar();
}
},
_openWildlifeTamingModal(speciesId) {
const C=global.BlessedLandCreatures;
const g=this.sys&&this.sys.game;
const pl=g&&g.player;
if (!C|| !pl|| !this.sys) return;
const sp=C.getSpecies(speciesId);
if (!sp) return;

let modal=document.getElementById("ble-tame-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="ble-tame-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="285";
modal.innerHTML=`
<div class="modal-window" style="max-width:500px;width:94vw;border-color:#7ef7c4;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="ble-tm-title" style="margin:0;font-size:16px;color:#ffd700;">💖 Thuần Dưỡng Linh Thú</h2>
<button id="ble-tm-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="ble-tm-body" class="modal-body" style="padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#ble-tm-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

const renderTame=()=>{
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodId=sp.favoriteFood||"spirit_herb";
const foodMeta=itemDb[foodId]||{icon:"🌿",name:foodId};
const foodOwned=pl.getItemCount(foodId);
const prodMeta=sp.produceItemId&&sp.produceItemId!=="primeval_stone"?(itemDb[sp.produceItemId]||{icon:"📦",name:sp.produceItemId}) :null;
const stoneCost=sp.rarity==="Linh Thú"?95 :(sp.rarity==="Hiếm"?55 :30);
const tamedCnt=this.sys.getTamedWildlifeCount();

const yieldParts=[];
if (sp.bonusStonesPerMin>0) yieldParts.push(`+${sp.bonusStonesPerMin}💎/phút`);
if (prodMeta&&sp.produceRate>0) yieldParts.push(`+${sp.produceRate}x ${prodMeta.icon} ${prodMeta.name}/phút`);

modal.querySelector("#ble-tm-title").textContent=`💖 Thuần Dưỡng 【${sp.name}】 (${tamedCnt}/12)`;
const body=modal.querySelector("#ble-tm-body");
body.innerHTML=`
<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
<canvas id="ble-tm-cv" width="104" height="84" style="border-radius:8px;border:1.5px solid #d4af37;background:#091118;flex-shrink:0;"></canvas>
<div>
<strong style="color:#ffd700;font-size:14.5px;">${sp.name} <span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">${sp.rarity}</span></strong>
<p class="sub-text" style="font-size:11.5px;margin:4px 0;">${sp.desc}</p>
<div style="font-size:11.5px;color:#7ef7c4;">✨ <strong>Đặc tính sinh thái:</strong> ${sp.ecoDesc||""}</div>
<div style="font-size:11.5px;color:#ffd700;margin-top:2px;">🎁 <strong>Sản lượng tự động:</strong> ${yieldParts.join(" • ")||"Cộng hưởng sinh thái"}</div>
</div>
</div>
<div style="display:flex;flex-direction:column;gap:8px;">
<button id="ble-tm-food" class="btn-primary" style="padding:9px 12px;" ${foodOwned<1||tamedCnt>=12?"disabled" :""}>
${foodMeta.icon} Cho Ăn 1x ${foodMeta.name} Để Thuần Dưỡng (Đang có: ${foodOwned})
</button>
<button id="ble-tm-stone" class="btn-accent" style="padding:9px 12px;" ${pl.primevalStones<stoneCost||tamedCnt>=12?"disabled" :""}>
💎 Kết Tụ Linh Thực Thuần Dưỡng (-${stoneCost}💎 Nguyên Thạch)
</button>
<button id="ble-tm-harvest" class="btn-secondary" style="padding:7px 12px;">
🌾 Thu Hoạch Sản Vật ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} Thay Vì Thuần Dưỡng
</button>
</div>`;

C.renderPortraitToCanvas(body.querySelector("#ble-tm-cv"),sp.id);
const finishTame=(useStones)=>{
const res=this.sys.tameWildSpecies(sp.id,useStones);
this.floats.push({x:this.pl.x,y:this.pl.y - 38,text:res.message.slice(0,52),color:res.success?"#7ef7c4" :"#ff6b6b",life:1.8,maxLife:1.8});
if (g&&g.ui) {g.ui.addLog(res.message,res.success?"loot" :"warning");g.ui.updateHubTopbar();}
if (res.success) {
if (global.vanCoSfx) global.vanCoSfx.play("refine_ok");
this._spawnPasturePets();
this._syncBestiaryBtn();
modal.classList.add("hidden");
} else {
renderTame();
}
};
body.querySelector("#ble-tm-food").addEventListener("click",()=>finishTame(false));
body.querySelector("#ble-tm-stone").addEventListener("click",()=>finishTame(true));
body.querySelector("#ble-tm-harvest").addEventListener("click",()=>{
modal.classList.add("hidden");
const res=this.sys.collectAllYield();
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:res.success?"🌾 Thu Hoạch Thành Công!" :"Sản vật đang tích tụ...",color:res.success?"#7ef7c4" :"#ffd700",life:1.2,maxLife:1.2});
if (g&&g.ui) {g.ui.addLog(res.message,res.success?"loot" :"system");g.ui.updateHubTopbar();}
});
};
renderTame();
modal.classList.remove("hidden");
},
_strikeNearbyRocks() {
const px=this.pl.x;const py=this.pl.y;
if (this.calamity&&this.calamity.isActive()&&this.calamity.damageEyesInRadius(px,py,96,65)>0) return;
const cx=Math.floor(px / CHUNK_PX);const cy=Math.floor(py / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (!pr.isRock||pr.broken) continue;
if (Math.hypot(pr.x - px,pr.y - py)<=78) {
pr.hp -=34;pr.cracked=true;pr.hitFlash=0.14;
for (let k=0;k<7;k++) {
const a=Math.random()*Math.PI*2;const spd=50 + Math.random()*120;
this.rockDebris.push({x:pr.x,y:pr.y - 6,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd - 35,sz:3 + Math.random()*3.5,col:"#7f8783",life:0.55,maxLife:0.55});
}
if (pr.hp<=0) {
pr.broken=true;
const bonus=4 + Math.floor(Math.random()*8);
if (this.sys&&this.sys.game&&this.sys.game.player) this.sys.game.player.primevalStones +=bonus;
this.floats.push({x:pr.x,y:pr.y - 24,text:`💥 Vỡ Đá +${bonus}💎!`,color:"#ffd700",life:1.1,maxLife:1.1});
} else {
this.floats.push({x:pr.x,y:pr.y - 22,text:"⛏️ Nứt Vỡ!",color:"#dce8f2",life:0.65,maxLife:0.65});
}
return;
}
}
}
}
},
_isBlockedByRock(nx,ny) {
if (this.pl.z>=2||this.pl.isJumping||this.speedModeIdx>=1) return false;
if (global.vanCoSettings&&global.vanCoSettings.getDetailRank()===0) return false;
const cx=Math.floor(nx / CHUNK_PX);const cy=Math.floor(ny / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (pr.isRock&& !pr.broken&&Math.hypot(nx - pr.x,ny - pr.y)<(pr.radius + this.pl.r - 4)) {
return true;
}
}
}
}
return false;
},
_clearAllChunkCaches() {
for (const c of this._chunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._macroChunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._ultraChunks.values()) {if (c) {c.width=0;c.height=0;}}
this._chunks.clear();this._chunkProps.clear();this._chunkWaterSpans.clear();this._chunkCreatures.clear();
this._macroChunks.clear();this._macroWaterSpans.clear();this._ultraChunks.clear();this._ultraWaterSpans.clear();
this._waterPat=null;
},
_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {
this._lastTs=ts;
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const rawMs=ts - this._lastTs;
const _stBl=global.vanCoSettings;
const minMs=(_stBl&&typeof _stBl.getFrameIntervalMs==="function")?_stBl.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stBl&&typeof _stBl.reportFrameTiming==="function") _stBl.reportFrameTiming(rawMs);
if (!(global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen())) this._update(dt);
this._render(ts*0.001);
const _lowBl=Boolean(_stBl&&typeof _stBl.isLowEndMobile==="function"&&_stBl.isLowEndMobile());
this._hudTick +=dt;
if (this._hudTick>=(_lowBl?0.30 :0.16)) {
this._hudTick=0;
const cEl=this._screen&&this._screen.querySelector("#ble-coord");
if (cEl&&this.worldGen) {
const xm=Math.round(this.pl.x / PX_PER_METER);
const ym=Math.round(this.pl.y / PX_PER_METER);
const curBm=this.worldGen.sampleTerrain(this.pl.x,this.pl.y).biome;
const nextC=`📍 (${xm.toLocaleString("vi-VN")}m, ${ym.toLocaleString("vi-VN")}m) • ${curBm.name}`;
if (this._lastCoordStr!==nextC) {this._lastCoordStr=nextC;cEl.textContent=nextC;}
}
const eEl=this._screen&&this._screen.querySelector("#ble-ess-pill");
const gRef=this.sys&&this.sys.game;
if (gRef&&gRef.aperture&&gRef.player) {
const ap=gRef.aperture;const plO=gRef.player;
const hpCur=Math.max(0,Math.ceil(plO.hp||0));
const hpMax=Math.max(1,Math.ceil(plO.maxHp||100));
const hpPct=Math.max(0,Math.min(100,(plO.hp / hpMax)*100));
let shTot=0;
if (Array.isArray(plO.activeBuffs)) for (const bf of plO.activeBuffs) if (bf.shieldHp>0) shTot +=bf.shieldHp;
if (gRef.guHouse&&gRef.guHouse.isBoarded&&gRef.guHouse.shieldHp>0) shTot +=gRef.guHouse.shieldHp;
const shPct=Math.min(100,(shTot / hpMax)*100);
const essStr=ap.isImmortal?`🌟 ${Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0).toFixed(1)} Tiên Nguyên` :`💧 ${Math.floor(ap.currentEssence||0)}% Chân Nguyên`;
const essPct=ap.isImmortal?100 :Math.max(0,Math.min(100,ap.currentEssence||0));
const nextE=`❤️ ${hpCur}/${hpMax} • ${ap.isImmortal?`🌟 ${Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0).toFixed(1)}` :`💧 ${Math.floor(ap.currentEssence||0)}%`}`;
if (eEl&&this._lastEssStr!==nextE) {this._lastEssStr=nextE;eEl.textContent=nextE;}
const _isPseudoBle=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const hpSig=`${hpCur}/${hpMax}/${Math.round(shTot)}/${essStr}/${ap.rank}/${ap.subStage}`;
if (this._lastHpHudSig!==hpSig&&this._screen) {
this._lastHpHudSig=hpSig;
const rEl=this._screen.querySelector("#ble-hp-realm");
const tEl=this._screen.querySelector("#ble-hp-txt");
const fEl=this._screen.querySelector("#ble-hp-fill");
const sEl=this._screen.querySelector("#ble-sh-fill");
const efEl=this._screen.querySelector("#ble-ess-fill");
const esEl=this._screen.querySelector("#ble-ess-sub");
if (rEl) rEl.textContent=_isPseudoBle?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank||6}C`);
if (tEl) tEl.textContent=`❤️ ${hpCur}/${hpMax}${shTot>0?` (+${Math.round(shTot)}🛡️)` :""}`;
if (fEl) fEl.style.width=`${hpPct.toFixed(1)}%`;
if (sEl) sEl.style.width=`${shPct.toFixed(1)}%`;
if (efEl) efEl.style.width=`${essPct.toFixed(1)}%`;
if (esEl) esEl.textContent=essStr;
}
}
this._syncGuHotbar(false);
}
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
},
_update(dt) {
const pl=this.pl;
const gRef=this.sys&&this.sys.game;
if (gRef&&gRef.aperture&&gRef.player) {
gRef.aperture.update(dt,gRef.player);
if (gRef.player.hp>0&&gRef.player.hp<gRef.player.maxHp&& !gRef.player.postDeathWounded&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function") {
const _blReg=gRef.guSystem.getRolePassiveBonuses().hpRegenPctPerSec||0;
if (_blReg>0) gRef.player.hp=Math.min(gRef.player.maxHp,gRef.player.hp + gRef.player.maxHp*_blReg*dt);
}
}
if (gRef&&gRef.guHouse) gRef.guHouse.update(dt);
if (gRef&&gRef.combat&&typeof gRef.combat.syncExplorerFrame==="function") {
const _zB=this.cam.zoom||1.0;
const _vWB=(this._viewW||860)/_zB;const _vHB=(this._viewH||540)/_zB;
gRef.combat.syncExplorerFrame(dt,this.cam.x - _vWB*0.5,this.cam.y - _vHB*0.5,_vWB,_vHB,_zB);
}
if (this.speedBuffTimer>0) this.speedBuffTimer=Math.max(0,this.speedBuffTimer - dt);
for (const k of Object.keys(this.guCooldowns)) {
this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - dt);
if (this.guCooldowns[k]<=0) delete this.guCooldowns[k];
}
for (const k of Object.keys(this.killerCooldowns)) {
this.killerCooldowns[k]=Math.max(0,this.killerCooldowns[k] - dt);
if (this.killerCooldowns[k]<=0) delete this.killerCooldowns[k];
}
this._flightTick=(this._flightTick||0) - dt;
if (this._flightTick<=0|| !this._cachedFlightInfo) {
this._flightTick=0.25;
this._cachedFlightInfo=this._getFlightInfo();
if (this.speedModeIdx>this._cachedFlightInfo.maxModeIdx) {
this.speedModeIdx=this._cachedFlightInfo.maxModeIdx;
this._syncSpeedBtn();
if (this.speedModeIdx===0) this.floats.push({x:pl.x,y:pl.y - 34,text:"⚠️ Hết Cổ hỗ trợ bay — Đã hạ cánh!",color:"#ff9f43",life:1.6,maxLife:1.6});
} else {
this._syncSpeedBtn();
}
}
const spdMode=SPEED_MODES[this.speedModeIdx]||SPEED_MODES[0];
if (pl.dashCd>0) pl.dashCd=Math.max(0,pl.dashCd - dt);
if (pl.z>0||pl.vz!==0) {
pl.z +=pl.vz*dt;pl.vz -=980*dt;
if (pl.z<=0) {
pl.z=0;pl.vz=0;pl.jumpCount=0;
if (pl.isInWater) this.ripples.push({x:pl.x,y:pl.y + 8,r:6,maxR:38,life:0.5,maxLife:0.5});
}
}

pl.isInWater=(pl.z<=2&&this.speedModeIdx===0)&&this._isWaterAtWorld(pl.x,pl.y);
pl.isSwimming=pl.isInWater;

let mx=0;let my=0;
if (this.keys.KeyW||this.keys.ArrowUp) my -=1;
if (this.keys.KeyS||this.keys.ArrowDown) my +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) mx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) mx +=1;
if (mx===0&&my===0&&this._joy&&this._joy.active&&(Math.abs(this._joy.dx)>0.06||Math.abs(this._joy.dy)>0.06)) {
mx=this._joy.dx;my=this._joy.dy;
} else if (mx===0&&my===0&&this._ptrDown&&this._canvas) {
const dx=this._ptrX - (this._viewW||this._canvas.width)*0.5;const dy=this._ptrY - (this._viewH||this._canvas.height)*0.5;
const d=Math.hypot(dx,dy);
if (d>24) {mx=dx/d;my=dy/d;}
}
pl.isMoving=(mx!==0||my!==0);
if (pl.isMoving) {
const l=Math.hypot(mx,my)||1;mx /=l;my /=l;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"down";
pl.walkPhase=(pl.walkPhase||0) + dt*(this.speedModeIdx>=1?13 :9.8);
const _baseSpdM=(this.speedModeIdx>=1&&this._cachedFlightInfo&&this._cachedFlightInfo.canFly)?this._cachedFlightInfo.flyMult :1.0;
const _blRoleB=(gRef&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function")?gRef.guSystem.getRolePassiveBonuses() :null;
const _blSpdRoleM=(_blRoleB&&_blRoleB.explorerSpdMult)?_blRoleB.explorerSpdMult :1.0;
const mult=_baseSpdM*_blSpdRoleM*(this.speedBuffTimer>0?1.35 :1.0)*(pl.z>4?1.08 :(pl.isSwimming?0.68 :1.0));
pl._subX=(pl._subX||0) + mx*pl.spd*mult*dt;
pl._subY=(pl._subY||0) + my*pl.spd*mult*dt;
const rawCandX=pl.x + pl._subX;
if (rawCandX!==pl.x) {
const nx=Math.max(-this.halfExtent + 22,Math.min(this.halfExtent - 22,rawCandX));
const appliedX=nx - pl.x;
if (!this._isBlockedByRock(nx,pl.y)) {pl.x=nx;pl._subX -=appliedX;}
else pl._subX=0;
}
const rawCandY=pl.y + pl._subY;
if (rawCandY!==pl.y) {
const ny=Math.max(-this.halfExtent + 22,Math.min(this.halfExtent - 22,rawCandY));
const appliedY=ny - pl.y;
if (!this._isBlockedByRock(pl.x,ny)) {pl.y=ny;pl._subY -=appliedY;}
else pl._subY=0;
}

if (pl.isInWater) {
pl._wRip -=dt;
if (pl._wRip<=0) {pl._wRip=0.22;this.ripples.push({x:pl.x,y:pl.y + 9,r:4,maxR:24,life:0.46,maxLife:0.46});}
}
}

const pCX=Math.floor(pl.x / CHUNK_PX);const pCY=Math.floor(pl.y / CHUNK_PX);
const curProps=this._chunkProps.get(`${pCX}_${pCY}`);
if (curProps) {
for (const pr of curProps) {
if (pr.rustleTimer>0) pr.rustleTimer=Math.max(0,pr.rustleTimer - dt);
if (pr.hitFlash>0) pr.hitFlash=Math.max(0,pr.hitFlash - dt);
if (!pr.isTree&& !pr.isFlower) continue;
if (pr.leafCd>0) pr.leafCd -=dt;
const trigR=pr.isFlower?28 :48;
if (pl.isMoving&&pr.leafCd<=0&&Math.hypot(pl.x - pr.x,pl.y - pr.y)<trigR) {
pr.rustleTimer=0.45;pr.leafCd=0.85;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<36) {
for (let k=0;k<3;k++) {
this.leaves.push({x:pr.x + (Math.random() - 0.5)*28,y:pr.y - 26 + Math.random()*14,vx:16 + Math.random()*22,vy:18 + Math.random()*16,col:lCol,life:1.1,maxLife:1.1});
}
}
}
}
}

const camSpeed=this.speedModeIdx>=1?18 :11;
const camLerp=Math.min(1,dt*camSpeed);
this.cam.x +=(pl.x - this.cam.x)*camLerp;
this.cam.y +=(pl.y - this.cam.y)*camLerp;
if (Math.abs(pl.x - this.cam.x)<0.35) this.cam.x=pl.x;
if (Math.abs(pl.y - this.cam.y)<0.35) this.cam.y=pl.y;

const updCreature=(cr)=>{
cr.timer -=dt;
const distPl=Math.hypot(cr.x - pl.x,cr.y - pl.y);
// Auto-discover wild species into Bách Thú Đồ Giám when player approaches within 220px!
if (cr.speciesId&&distPl<220&&this.sys&&typeof this.sys.markSpeciesDiscovered==="function") {
if (this.sys.markSpeciesDiscovered(cr.speciesId)) {
const tot=global.BlessedLandCreatures?global.BlessedLandCreatures.SPECIES_LIST.length :20;
const cnt=this.sys.discoveredSpecies.length;
this.floats.push({x:cr.x,y:cr.y - 26,text:`🐾 Gặp loài mới: ${cr.name} (${cnt}/${tot})!`,color:"#ffd700",life:1.7,maxLife:1.7});
this._syncBestiaryBtn();
if (global.vanCoSfx) global.vanCoSfx.play("click");
}
}
// Gentle flee reaction for timid land wildlife when player rushes very close
if (!cr.isPet&&cr.habitat==="land"&&distPl<72&&pl.isMoving) {
const away=Math.atan2(cr.y - pl.y,cr.x - pl.x);
cr.vx=Math.cos(away)*cr.spd*1.25;
cr.vy=Math.sin(away)*cr.spd*1.25;
cr.timer=0.65;
} else if (cr.timer<=0) {
cr.timer=1.6 + Math.random()*2.6;
const a=Math.random()*Math.PI*2;
const idleChance=(cr.habitat==="air"||cr.habitat==="water")?0.12 :0.30;
cr.vx=Math.cos(a)*cr.spd*(Math.random()<idleChance?0 :0.82);
cr.vy=Math.sin(a)*cr.spd*(Math.random()<idleChance?0 :0.82);
}
const nextX=Math.max(-this.halfExtent + 40,Math.min(this.halfExtent - 40,cr.x + cr.vx*dt));
const nextY=Math.max(-this.halfExtent + 40,Math.min(this.halfExtent - 40,cr.y + cr.vy*dt));
// Habitat constraint: swimmers stay in water, land animals stay out of water, flyers roam freely!
if (cr.habitat==="water") {
if (this._isWaterAtWorld(nextX,nextY)) {
cr.x=nextX;cr.y=nextY;
cr._ripCd=(cr._ripCd||0) - dt;
if (cr._ripCd<=0&&Math.hypot(cr.vx,cr.vy)>16&&this.ripples.length<28) {
cr._ripCd=0.65;
this.ripples.push({x:cr.x,y:cr.y + 4,r:4,maxR:20,life:0.45,maxLife:0.45});
}
} else {
cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;
}
} else if (cr.habitat==="land"||cr.isPet) {
if (!this._isWaterAtWorld(nextX,nextY)) {
cr.x=nextX;cr.y=nextY;
} else {
cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;
}
} else {
cr.x=nextX;cr.y=nextY;
}
if (Math.hypot(cr.x - cr.homeX,cr.y - cr.homeY)>280) {
const a=Math.atan2(cr.homeY - cr.y,cr.homeX - cr.x);
cr.vx=Math.cos(a)*cr.spd*0.65;cr.vy=Math.sin(a)*cr.spd*0.65;
}
};
for (const cr of this.petCreatures) updCreature(cr);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (list) for (const cr of list) updCreature(cr);
}
}

for (let i=this.ripples.length - 1;i>=0;i--) {this.ripples[i].life -=dt;if (this.ripples[i].life<=0) this.ripples.splice(i,1);}
for (let i=this.leaves.length - 1;i>=0;i--) {const l=this.leaves[i];l.x +=l.vx*dt;l.y +=l.vy*dt;l.life -=dt;if (l.life<=0) this.leaves.splice(i,1);}
for (let i=this.rockDebris.length - 1;i>=0;i--) {const d=this.rockDebris[i];d.x +=d.vx*dt;d.y +=d.vy*dt;d.vy +=320*dt;d.life -=dt;if (d.life<=0) this.rockDebris.splice(i,1);}
for (let i=this.projectiles.length - 1;i>=0;i--) {
const pr=this.projectiles[i];
if (!pr.trail) pr.trail=[];pr.trail.push({x:pr.x,y:pr.y});if (pr.trail.length>7) pr.trail.shift();
pr.x +=pr.vx*dt;pr.y +=pr.vy*dt;pr.life -=dt;
if (pr.life<=0|| !this._isInsideBoundary(pr.x,pr.y)) {this.projectiles.splice(i,1);continue;}
if (this.calamity&&this.calamity.isActive()&&this.calamity.damageEyesInRadius(pr.x,pr.y,pr.r + 12,pr.power)>0) {this.aoeRings.push({x:pr.x,y:pr.y,r:6,maxR:40,color:pr.color,life:0.25,maxLife:0.25});this.projectiles.splice(i,1);continue;}
// Hit interactive 2.5D rocks along projectile flight path!
const rcx=Math.floor(pr.x / CHUNK_PX);const rcy=Math.floor(pr.y / CHUNK_PX);
const dProps=this._chunkProps.get(`${rcx}_${rcy}`);
if (dProps) {
let hitRock=false;
for (let j=0;j<dProps.length;j++) {
const ob=dProps[j];
if (ob.isRock&& !ob.broken&&Math.hypot(ob.x - pr.x,ob.y - pr.y)<=ob.radius + pr.r) {
this._damageBlessedPropsInRadius(pr.x,pr.y,28,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:28,color:pr.color,life:0.25,maxLife:0.25});
hitRock=true;break;
}
}
if (hitRock) {this.projectiles.splice(i,1);continue;}
}
}
for (let i=this.aoeRings.length - 1;i>=0;i--) {
this.aoeRings[i].life -=dt;
if (this.aoeRings[i].life<=0) this.aoeRings.splice(i,1);
}
// Detect nearest wild creature for [E] Taming prompt
let nearSpId=null;let nearSpName="";let bestCrD=115;
const checkWild=(cr)=>{
if (!cr|| !cr.speciesId||cr.isTamedCompanion) return;
const d=Math.hypot(cr.x - pl.x,cr.y - pl.y);
if (d<bestCrD) {bestCrD=d;nearSpId=cr.speciesId;nearSpName=cr.name;}
};
for (const cr of this.petCreatures) checkWild(cr);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (list) for (const cr of list) checkWild(cr);
}
}
this._nearbyWildSpecies=nearSpId;
const bBanner=this._screen&&this._screen.querySelector("#ble-interact-banner");
if (bBanner) {
if (nearSpId) {
bBanner.textContent=`💖 Gặp ${nearSpName} — Nhấn [E] (hoặc nút Thu Hoạch) để Thuần Dưỡng!`;
bBanner.classList.remove("hidden");
} else {
bBanner.classList.add("hidden");
}
}

if (this.calamity) this.calamity.update(dt);
for (let i=this.floats.length - 1;i>=0;i--) {this.floats[i].y -=36*dt;this.floats[i].life -=dt;if (this.floats[i].life<=0) this.floats.splice(i,1);}
},
_prewarmChunksAround(wx,wy) {
const tCX=Math.floor(wx / CHUNK_PX);
const tCY=Math.floor(wy / CHUNK_PX);
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const rad=1;
for (let dy=-rad;dy<=rad;dy++) {
for (let dx=-rad;dx<=rad;dx++) {
this._getOrBuildChunk(tCX + dx,tCY + dy,true);
}
}
},
_render(t) {
const ctx=this._ctx;
const dpr=this._dpr||1;
ctx.setTransform(dpr,0,0,dpr,0,0);
const W=this._viewW||this._canvas.width;const H=this._viewH||this._canvas.height;
const z=this.cam.zoom;
const viewW=W / z;const viewH=H / z;
// 64-bit IEEE-754 double camera origin — subtracted in JS BEFORE sending anything to Canvas 2D (float32)!
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
const pl=this.pl;

ctx.fillStyle="#05070d";
ctx.fillRect(0,0,W,H);

ctx.save();
ctx.scale(z,z);

const isUltraWide=(z<0.14);
const isEagleEye=(z<0.42);
const isMobBle=document.body&&document.body.classList.contains("mobile-ui");
const padC=1;
const cStartX=Math.floor(camX / CHUNK_PX) - padC;
const cEndX=Math.floor((camX + viewW) / CHUNK_PX) + padC;
const cStartY=Math.floor(camY / CHUNK_PX) - padC;
const cEndY=Math.floor((camY + viewH) / CHUNK_PX) + padC;

const mStartX=Math.floor(camX / MACRO_PX);
const mEndX=Math.floor((camX + viewW) / MACRO_PX);
const mStartY=Math.floor(camY / MACRO_PX);
const mEndY=Math.floor((camY + viewH) / MACRO_PX);

const uStartX=Math.floor(camX / ULTRA_PX);
const uEndX=Math.floor((camX + viewW) / ULTRA_PX);
const uStartY=Math.floor(camY / ULTRA_PX);
const uEndY=Math.floor((camY + viewH) / ULTRA_PX);

if (!isEagleEye) {
const visCnt=(cEndX - cStartX + 1)*(cEndY - cStartY + 1);
const _stBlR=global.vanCoSettings;
const _lowBlR=Boolean(_stBlR&&typeof _stBlR.isLowEndMobile==="function"&&_stBlR.isLowEndMobile());
this._dynChunkCap=_lowBlR?Math.min(44,Math.max(visCnt + 10,28)) :Math.min(180,Math.max(visCnt + 24,isMobBle?56 :110));
const maxBuilds=_lowBlR?1 :(isMobBle?(pl&&pl.isMoving?3 :2) :(this.speedModeIdx>=1?5 :4));
const centerCX=(camX + viewW*0.5) / CHUNK_PX;
const centerCY=(camY + viewH*0.5) / CHUNK_PX;
const missing=[];

for (let cy=cStartY;cy<=cEndY;cy++) {
const dy=cy*CHUNK_PX - camY;
for (let cx=cStartX;cx<=cEndX;cx++) {
const ch=this._getOrBuildChunk(cx,cy,false);
if (ch) {
ctx.drawImage(ch,cx*CHUNK_PX - camX,dy,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
} else {
missing.push({cx,cy,d2:(cx + 0.5 - centerCX)*(cx + 0.5 - centerCX) + (cy + 0.5 - centerCY)*(cy + 0.5 - centerCY)});
}
}
}
if (missing.length>0) {
if (missing.length>maxBuilds) missing.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missing.length;i++) {
const m=missing[i];
if (i<maxBuilds) {
const built=this._getOrBuildChunk(m.cx,m.cy,true);
if (built) ctx.drawImage(built,m.cx*CHUNK_PX - camX,m.cy*CHUNK_PX - camY,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
} else {
const x0=Math.max(-this.halfExtent,m.cx*CHUNK_PX);
const y0=Math.max(-this.halfExtent,m.cy*CHUNK_PX);
const x1=Math.min(this.halfExtent,(m.cx + 1)*CHUNK_PX);
const y1=Math.min(this.halfExtent,(m.cy + 1)*CHUNK_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
} else if (!isUltraWide) {
const maxMacroBuilds=isMobBle?2 :4;
const centerMX=(camX + viewW*0.5) / MACRO_PX;
const centerMY=(camY + viewH*0.5) / MACRO_PX;
const missingM=[];

for (let my=mStartY;my<=mEndY;my++) {
const dy=my*MACRO_PX - camY;
for (let mx=mStartX;mx<=mEndX;mx++) {
const mch=this._getOrBuildMacroChunk(mx,my,false);
if (mch) {
ctx.drawImage(mch,mx*MACRO_PX - camX,dy,MACRO_PX + 1.0,MACRO_PX + 1.0);
} else {
missingM.push({mx,my,d2:(mx + 0.5 - centerMX)*(mx + 0.5 - centerMX) + (my + 0.5 - centerMY)*(my + 0.5 - centerMY)});
}
}
}
if (missingM.length>0) {
if (missingM.length>maxMacroBuilds) missingM.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missingM.length;i++) {
const m=missingM[i];
if (i<maxMacroBuilds) {
const built=this._getOrBuildMacroChunk(m.mx,m.my,true);
if (built) ctx.drawImage(built,m.mx*MACRO_PX - camX,m.my*MACRO_PX - camY,MACRO_PX + 1.0,MACRO_PX + 1.0);
} else {
const x0=Math.max(-this.halfExtent,m.mx*MACRO_PX);
const y0=Math.max(-this.halfExtent,m.my*MACRO_PX);
const x1=Math.min(this.halfExtent,(m.mx + 1)*MACRO_PX);
const y1=Math.min(this.halfExtent,(m.my + 1)*MACRO_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
} else {
const maxUltraBuilds=isMobBle?1 :2;
const centerUX=(camX + viewW*0.5) / ULTRA_PX;
const centerUY=(camY + viewH*0.5) / ULTRA_PX;
const missingU=[];
for (let uy=uStartY;uy<=uEndY;uy++) {
const dy=uy*ULTRA_PX - camY;
for (let ux=uStartX;ux<=uEndX;ux++) {
const uch=this._getOrBuildUltraChunk(ux,uy,false);
if (uch) {
ctx.drawImage(uch,ux*ULTRA_PX - camX,dy,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
} else {
missingU.push({ux,uy,d2:(ux + 0.5 - centerUX)*(ux + 0.5 - centerUX) + (uy + 0.5 - centerUY)*(uy + 0.5 - centerUY)});
}
}
}
if (missingU.length>0) {
if (missingU.length>maxUltraBuilds) missingU.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missingU.length;i++) {
const m=missingU[i];
if (i<maxUltraBuilds) {
const built=this._getOrBuildUltraChunk(m.ux,m.uy,true);
if (built) ctx.drawImage(built,m.ux*ULTRA_PX - camX,m.uy*ULTRA_PX - camY,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
} else {
const x0=Math.max(-this.halfExtent,m.ux*ULTRA_PX);
const y0=Math.max(-this.halfExtent,m.uy*ULTRA_PX);
const x1=Math.min(this.halfExtent,(m.ux + 1)*ULTRA_PX);
const y1=Math.min(this.halfExtent,(m.uy + 1)*ULTRA_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
}

// Live Flowing Water Surface (100% Camera-Relative!)
const _detRank=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const _fxRank=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
const wPat=_detRank>=2?this._getWaterPattern(ctx) :null;
if (wPat) {
ctx.save();
ctx.beginPath();
let hasW=false;
const collectW=(map,x0,x1,y0,y1)=>{
for (let y=y0;y<=y1;y++) {
for (let x=x0;x<=x1;x++) {
const spans=map.get(`${x}_${y}`);
if (!spans||spans.length===0) continue;
hasW=true;
for (let i=0;i<spans.length;i++) {const sp=spans[i];ctx.rect(sp.x - camX,sp.y - camY,sp.w,sp.h);}
}
}
};
if (!isEagleEye) collectW(this._chunkWaterSpans,cStartX,cEndX,cStartY,cEndY);
else if (!isUltraWide) collectW(this._macroWaterSpans,mStartX,mEndX,mStartY,mEndY);
else collectW(this._ultraWaterSpans,uStartX,uEndX,uStartY,uEndY);
if (hasW&&wPat) {
ctx.clip();
const wxOff=(((-camX + t*24) % 128) + 128) % 128;
const wyOff=(((-camY + Math.sin(t*0.9)*10) % 128) + 128) % 128;
ctx.translate(wxOff - 128,wyOff - 128);
ctx.fillStyle=wPat;
ctx.fillRect(0,0,viewW + 256,viewH + 256);
}
ctx.restore();
}

if (_detRank>=1) for (const rp of this.ripples) {
const ratio=rp.life / rp.maxLife;
const rad=rp.r + (rp.maxR - rp.r)*(1 - ratio);
ctx.save();ctx.globalAlpha=ratio*0.8;ctx.strokeStyle="#bff0ff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.ellipse(rp.x - camX,rp.y - camY,rad,rad*0.55,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}

// Viewport-Clipped Crystalline Aperture Boundary Wall (Khiếu Bích)
const he=this.halfExtent;
const vx0=Math.max(-he,camX - 40);const vx1=Math.min(he,camX + viewW + 40);
const vy0=Math.max(-he,camY - 40);const vy1=Math.min(he,camY + viewH + 40);
const drawWallEdge=(x1,y1,x2,y2)=>{
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=7;ctx.globalAlpha=0.72 + Math.sin(t*2.5)*0.18;
ctx.beginPath();ctx.moveTo(x1 - camX,y1 - camY);ctx.lineTo(x2 - camX,y2 - camY);ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.globalAlpha=0.9;
ctx.beginPath();ctx.moveTo(x1 - camX,y1 - camY);ctx.lineTo(x2 - camX,y2 - camY);ctx.stroke();
};
ctx.save();
if (vy0<= -he + 40&&vx1>vx0) drawWallEdge(vx0,-he,vx1,-he);
if (vy1>=he - 40&&vx1>vx0) drawWallEdge(vx0,he,vx1,he);
if (vx0<= -he + 40&&vy1>vy0) drawWallEdge(-he,vy0,-he,vy1);
if (vx1>=he - 40&&vy1>vy0) drawWallEdge(he,vy0,he,vy1);
ctx.restore();

// Player's Built Resource Point Buildings around (0,0)
const D=global.VanCoBlessedLandData;
const plots=this.sys?this.sys.plots :[];
for (let i=0;i<plots.length;i++) {
const p=plots[i];if (!p) continue;
const pos=this._getBuildingWorldPos(i);
if (pos.x<camX - 100||pos.x>camX + viewW + 100||pos.y<camY - 100||pos.y>camY + viewH + 100) continue;
const sx=pos.x - camX;const sy=pos.y - camY;
const tpl=D.getBuildingType(p.typeId);
ctx.fillStyle="rgba(0,0,0,0.42)";ctx.beginPath();ctx.ellipse(sx,sy + 18,44,18,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle=tpl?tpl.bgCol :"#172922";ctx.strokeStyle=tpl?tpl.color :"#5cc995";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(sx,sy,40,26,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="26px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(tpl?tpl.icon :"🏡",sx,sy - 4);
ctx.font="bold 11px Georgia";ctx.fillStyle="#ffd700";ctx.fillText(`${tpl?tpl.name :"Ô"} (Lv.${p.level||1})`,sx,sy - 34);
}

// Y-Sorted Dynamic Props, Wildlife, Pasture Pets & Player
const renderables=[{kind:"player",y:pl.y}];
for (const cr of this.petCreatures) {
if (cr.x<camX - 50||cr.x>camX + viewW + 50||cr.y<camY - 50||cr.y>camY + viewH + 50) continue;
renderables.push({kind:"creature",y:cr.y,cr});
}
if (!isEagleEye) {
for (let cy=cStartY;cy<=cEndY;cy++) {
for (let cx=cStartX;cx<=cEndX;cx++) {
const cList=this._chunkCreatures.get(`${cx}_${cy}`);
if (cList) {
for (let i=0;i<cList.length;i++) {
const cr=cList[i];
if (cr.x<camX - 40||cr.x>camX + viewW + 40||cr.y<camY - 40||cr.y>camY + viewH + 40) continue;
renderables.push({kind:"creature",y:cr.y,cr});
}
}
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
if (_detRank===0) continue;
const _pStep=_detRank===1?2 :1;
for (let i=0;i<props.length;i+=_pStep) {
const pr=props[i];
if (pr.broken) continue;
if (pr.x<camX - 60||pr.x>camX + viewW + 60||pr.y<camY - 70||pr.y>camY + viewH + 70) continue;
renderables.push({kind:"prop",y:pr.y,pr});
}
}
}
}
if (renderables.length>1) renderables.sort((a,b)=>a.y - b.y);

const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
const plObj=this.sys&&this.sys.game&&this.sys.game.player;
const mcSkin=(plObj&&typeof plObj.getSkinConfig==="function")?plObj.getSkinConfig() :skins.phuong_nguyen;
const ghCam={x:camX,y:camY};

for (const item of renderables) {
if (item.kind==="prop") {
if (global.MapArtRenderer&&typeof global.MapArtRenderer.drawDynamicProp==="function") {
global.MapArtRenderer.drawDynamicProp(ctx,item.pr,camX,camY,t,pl,z);
}
} else if (item.kind==="creature") {
const cr=item.cr;
if (cr.speciesId&&global.BlessedLandCreatures) {
global.BlessedLandCreatures.drawCreature(ctx,cr,t,z,camX,camY);
if (cr.isTamedCompanion&&z>=0.65) {
ctx.font="bold 10px Georgia";ctx.textAlign="center";
ctx.fillStyle="#7ef7c4";
ctx.fillText(`💖 Lv.${cr.tamedLevel||1} ${cr.name}`,cr.x - camX,cr.y - camY - (cr.habitat==="air"?29 :22));
} else if (z>=1.25||(cr.rarity==="Linh Thú"&&z>=0.75)) {
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";
ctx.fillStyle=cr.rarity==="Linh Thú"?"#ffd700" :"#d8fff0";
ctx.fillText(cr.name,cr.x - camX,cr.y - camY - (cr.habitat==="air"?28 :21));
}
} else if (cr.isPet) {
const em=this.sys&&this.sys.game&&this.sys.game.enemies;
if (em&&typeof em._drawBeastArt==="function") {
ctx.save();ctx.translate(cr.x - camX,cr.y - camY);em._drawBeastArt(ctx,cr,t);ctx.restore();
} else if (global.BlessedLandCreatures) {
global.BlessedLandCreatures.drawCreature(ctx,{...cr,speciesId:"xich_diem_lang"},t,z,camX,camY);
}
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText(cr.name,cr.x - camX,cr.y - camY - 22);
}
} else {
const ghRef=this.sys&&this.sys.game&&this.sys.game.guHouse;
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) {
global.GuHouseRenderer.renderGuHouseBack(ctx,ghRef,pl,ghCam);
}
const flyH=this.speedModeIdx>=1?18 :0;
const pz=Math.max(0,(pl.z||0) + flyH);
ctx.save();ctx.translate(pl.x - camX,pl.y - camY);
if (!pl.isSwimming) {
const shS=Math.max(0.42,1 - pz/130);
ctx.fillStyle=`rgba(0,0,0,${(0.44*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,12*shS,4.5*shS,0,0,Math.PI*2);ctx.fill();
}
ctx.translate(0,-pz);
if (plObj&&Array.isArray(plObj.activeBuffs)) {
const defB=plObj.activeBuffs.find(b=>b.shieldHp>0||(b.statMods&&b.statMods.def>0));
if (defB) {
ctx.strokeStyle=defB.visualColor||"#7ef7f0";ctx.lineWidth=2.0;ctx.globalAlpha=0.72;
ctx.beginPath();ctx.arc(0,-4,24,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
}
}
const _fInfo=this._cachedFlightInfo||this._getFlightInfo();
if (global.CharacterArtRenderer) {
ctx.scale(1.15,1.15);
global.CharacterArtRenderer.drawCharacter(ctx,mcSkin,{
bobY:0,
walkPhase:pl.walkPhase||0,
facing:pl.facing,
isMoving:pl.isMoving,
isSwimming:Boolean(pl.isSwimming),
isFlying:this.speedModeIdx>=1,
flyStyle:_fInfo.flyStyle||"cloud",
flyColor:_fInfo.flyColor||"#7ef7f0"
});
}
if (isEagleEye) {
ctx.strokeStyle="#ffd700";ctx.lineWidth=3.0 / Math.max(0.05,z);
ctx.beginPath();ctx.arc(0,-4,18 / Math.max(0.05,z),0,Math.PI*2);ctx.stroke();
}
ctx.restore();
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) {
global.GuHouseRenderer.renderGuHouseFront(ctx,ghRef,pl,ghCam);
}
}
}

if (_fxRank>=1) for (const lf of this.leaves) {
ctx.save();ctx.globalAlpha=lf.life/lf.maxLife;ctx.fillStyle=lf.col;
ctx.beginPath();ctx.ellipse(lf.x - camX,lf.y - camY,3.5,2,t*4,0,Math.PI*2);ctx.fill();ctx.restore();
}
if (_fxRank>=1) for (const rd of this.rockDebris) {
ctx.save();ctx.globalAlpha=rd.life/rd.maxLife;ctx.fillStyle=rd.col;
ctx.fillRect(rd.x - camX,rd.y - camY,rd.sz,rd.sz);ctx.restore();
}
const _exV=global.VanCoSkillVfx;
for (const ar of this.aoeRings) {
const ratio=Math.max(0,ar.life / ar.maxLife);
const rad=ar.r + (ar.maxR - ar.r)*(1 - ratio);
if (_exV&&typeof _exV.drawAoE==="function") _exV.drawAoE(ctx,ar,ar.x - camX,ar.y - camY,rad,1 - ratio,ratio*0.9,t);
else {ctx.save();ctx.globalAlpha=ratio*0.85;ctx.strokeStyle=ar.color;ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(ar.x - camX,ar.y - camY,rad,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
for (const pb of this.projectiles) {
if (_exV&&typeof _exV.drawProjectile==="function") {if (pb.trail&&pb.trail.length>1) _exV.drawProjectileTrail(ctx,{trail:pb.trail,color:pb.color,radius:pb.r||12},camX,camY);_exV.drawProjectile(ctx,{radius:pb.r||12,color:pb.color,path:pb.path,vfxShape:pb.vfxShape},pb.x - camX,pb.y - camY,Math.atan2(pb.vy||0,pb.vx||1),t);}
else {ctx.save();ctx.fillStyle=pb.color;ctx.beginPath();ctx.arc(pb.x - camX,pb.y - camY,pb.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}
}
if (this.calamity) this.calamity.renderWorld(ctx,camX,camY,viewW,viewH,t,camX,camY);
ctx.font="bold 13px Georgia";ctx.textAlign="center";
for (const ft of this.floats) {
ctx.save();ctx.globalAlpha=ft.life/ft.maxLife;ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x - camX,ft.y - camY);ctx.restore();
}
const _gBleVfx=this.sys&&this.sys.game;
if (_gBleVfx&&_gBleVfx.combat&&typeof _gBleVfx.combat.renderExplorerVfx==="function") {
_gBleVfx.combat.renderExplorerVfx(ctx,camX,camY,viewW,viewH,z,this._dpr||1,W);
}
ctx.restore();

// FULL-WORLD PROCEDURAL BIOME & RIVER MINIMAP HUD (displays unique non-repeating continents!)
const mmSz=(W<640)?102 :138;
const mmX=W - mmSz - 12;
const mmY=12;
this._minimapRect={x:mmX,y:mmY,sz:mmSz};
ctx.save();
if (this._overviewCanvas) {
ctx.drawImage(this._overviewCanvas,mmX,mmY,mmSz,mmSz);
} else {
ctx.fillStyle="rgba(6,12,18,0.86)";
ctx.fillRect(mmX,mmY,mmSz,mmSz);
}
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.8;
ctx.strokeRect(mmX,mmY,mmSz,mmSz);
const span=this.halfExtent*2;
const toMMX=(wx)=>mmX + ((wx + this.halfExtent)/Math.max(1,span))*mmSz;
const toMMY=(wy)=>mmY + ((wy + this.halfExtent)/Math.max(1,span))*mmSz;
ctx.fillStyle="#ffd700";
ctx.fillRect(toMMX(0) - 2.5,toMMY(0) - 2.5,5,5);
const pmx=toMMX(this.pl.x);const pmy=toMMY(this.pl.y);
ctx.fillStyle="#ffffff";ctx.strokeStyle="#000000";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(pmx,pmy,3.5,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7f0";
if (this.calamity) this.calamity.renderMinimapOverlay(ctx,toMMX,toMMY,mmX,mmY,mmSz);
ctx.fillText(`${this.acres.toLocaleString("vi-VN")} mẫu • #${this.worldGen?(this.worldGen.seed % 100000) :0}`,mmX + mmSz*0.5,mmY + mmSz + 12);
ctx.restore();
}
});

})(window);

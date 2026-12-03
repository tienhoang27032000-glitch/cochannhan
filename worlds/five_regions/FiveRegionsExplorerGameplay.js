(function (global) {
"use strict";
const FiveRegionsExplorer=global.FiveRegionsExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,PX_PER_METER,SPEED_MODES,_intHash}=FiveRegionsExplorer._INTERNAL;
Object.assign(FiveRegionsExplorer.prototype,{
_triggerDash() {
if (this.pl.dashCd>0) return;
this.pl.dashCd=0.95;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
if (dx===0&&dy===0&&this._joy&&this._joy.active) {dx=this._joy.dx;dy=this._joy.dy;}
const l=Math.hypot(dx,dy);
const a=l>0.1?Math.atan2(dy,dx) :(global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0);
const _fM=(this.speedModeIdx>=1&&this._cachedFlightInfo)?this._cachedFlightInfo.flyMult :1.0;
const dist=150*Math.min(3.5,_fM);
this.pl.x +=Math.cos(a)*dist;this.pl.y +=Math.sin(a)*dist;
if (global.vanCoSfx) global.vanCoSfx.play("dash");
},
_strikeNearbyRocks() {
this._damagePropsInRadius(this.pl.x,this.pl.y,78,60);
},
_damagePropsInRadius(wx,wy,rad,power,attackPath=null,rocksOnly=false) {
if (!rocksOnly&&this.siege&&this.siege.isActive()) this.siege.damageInRadius(wx,wy,rad,power);
if (!rocksOnly&&this.encounters) {
for (let i=this.encounters.roamers.length - 1;i>=0;i--) {
const rm=this.encounters.roamers[i];
if (Math.hypot(rm.x - wx,rm.y - wy)<=rad + rm.r) {
this.encounters.damageRoamer(rm,power,attackPath);
}
}
const anoms=this.encounters.getAnomaliesNearRect(wx - rad - 40,wy - rad - 40,wx + rad + 40,wy + rad + 40);
for (const an of anoms) {
if (an.kind==="meteorite"&&Math.hypot(an.x - wx,an.y - wy)<=rad + an.radius) {
this.encounters.damageAnomaly(an,power);
}
}
}
const c0x=Math.floor((wx - rad - 24)/CHUNK_PX);const c1x=Math.floor((wx + rad + 24)/CHUNK_PX);
const c0y=Math.floor((wy - rad - 24)/CHUNK_PX);const c1y=Math.floor((wy + rad + 24)/CHUNK_PX);
const dnX=Math.max(0,Math.min(16,Math.floor(c1x - c0x) + 1));
const dnY=Math.max(0,Math.min(16,Math.floor(c1y - c0y) + 1));
for (let iy=0;iy<dnY;iy++) {
const cy=c0y + iy;
for (let ix=0;ix<dnX;ix++) {
const cx=c0x + ix;
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
for (let i=0;i<props.length;i++) {
const pr=props[i];if (pr.broken) continue;
if (Math.hypot(pr.x - wx,pr.y - wy)>rad + 20) continue;
if (pr.isTree||pr.isFlower) {
pr.rustleTimer=0.45;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<40) {
for (let k=0;k<2;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*24,y:pr.y - 24,vx:18 + Math.random()*24,vy:18 + Math.random()*18,col:lCol,life:1.0,maxLife:1.0});
}
} else if (pr.isRock) {
pr.hp -=Math.max(30,power*0.6);pr.cracked=true;pr.hitFlash=0.14;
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
_isBlockedByRock(nx,ny) {
if (this.pl.z>=2||this.pl.isJumping||this.speedModeIdx>=1) return false;
if (global.vanCoSettings&&global.vanCoSettings.getDetailRank()===0) return false;
const cx=Math.floor(nx / CHUNK_PX);const cy=Math.floor(ny / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (pr.isRock&& !pr.broken&&Math.hypot(nx - pr.x,ny - pr.y)<(pr.radius + this.pl.r - 4)) return true;
}
}
}
return false;
},
_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {
this._lastTs=ts;
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const rawMs=ts - this._lastTs;
const _stFr=global.vanCoSettings;
const minMs=(_stFr&&typeof _stFr.getFrameIntervalMs==="function")?_stFr.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stFr&&typeof _stFr.reportFrameTiming==="function") _stFr.reportFrameTiming(rawMs);
try {
if (!(global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen())) this._update(dt);
this._render(ts*0.001);
} catch (err) {
console.error("[FiveRegionsExplorer] Lỗi khung hình:",err);
}
const _lowFr=Boolean(_stFr&&typeof _stFr.isLowEndMobile==="function"&&_stFr.isLowEndMobile());
this._hudTick +=dt;
if (this._hudTick>=(_lowFr?0.30 :0.16)) {
this._hudTick=0;
const cEl=this._screen&&this._screen.querySelector("#fr-coord");
if (cEl&&this.worldGen) {
const xm=Math.round(this.pl.x / PX_PER_METER);
const ym=Math.round(this.pl.y / PX_PER_METER);
const curBm=this.worldGen.sampleTerrain(this.pl.x,this.pl.y).biome;
const nextC=`📍 (${xm.toLocaleString("vi-VN")}m, ${ym.toLocaleString("vi-VN")}m) • ${curBm.name}`;
if (this._lastCoordStr!==nextC) {this._lastCoordStr=nextC;cEl.textContent=nextC;}
}
const eEl=this._screen&&this._screen.querySelector("#fr-ess-pill");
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
const _isPseudoFr=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const hpSig=`${hpCur}/${hpMax}/${Math.round(shTot)}/${essStr}/${ap.rank}/${ap.subStage}`;
if (this._lastHpHudSig!==hpSig&&this._screen) {
this._lastHpHudSig=hpSig;
const rEl=this._screen.querySelector("#fr-hp-realm");
const tEl=this._screen.querySelector("#fr-hp-txt");
const fEl=this._screen.querySelector("#fr-hp-fill");
const sEl=this._screen.querySelector("#fr-sh-fill");
const efEl=this._screen.querySelector("#fr-ess-fill");
const esEl=this._screen.querySelector("#fr-ess-sub");
if (rEl) rEl.textContent=_isPseudoFr?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank||1}C`);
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
const _frReg=gRef.guSystem.getRolePassiveBonuses().hpRegenPctPerSec||0;
if (_frReg>0) gRef.player.hp=Math.min(gRef.player.maxHp,gRef.player.hp + gRef.player.maxHp*_frReg*dt);
}
}
if (gRef&&gRef.guHouse) gRef.guHouse.update(dt);
if (gRef&&gRef.combat&&typeof gRef.combat.syncExplorerFrame==="function") {
const _zF=this.cam.zoom||1.0;
const _vWF=(this._viewW||860)/_zF;const _vHF=(this._viewH||540)/_zF;
gRef.combat.syncExplorerFrame(dt,this.cam.x - _vWF*0.5,this.cam.y - _vHF*0.5,_vWF,_vHF,_zF);
}
if (this.speedBuffTimer>0) this.speedBuffTimer=Math.max(0,this.speedBuffTimer - dt);
for (const k of Object.keys(this.guCooldowns)) {this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - dt);if (this.guCooldowns[k]<=0) delete this.guCooldowns[k];}
for (const k of Object.keys(this.killerCooldowns)) {this.killerCooldowns[k]=Math.max(0,this.killerCooldowns[k] - dt);if (this.killerCooldowns[k]<=0) delete this.killerCooldowns[k];}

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
if (pl.z<=0) {pl.z=0;pl.vz=0;pl.jumpCount=0;if (pl.isInWater) this.ripples.push({x:pl.x,y:pl.y + 8,r:6,maxR:38,life:0.5,maxLife:0.5});}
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
const dx=this._ptrX - (this._viewW||this._canvas.width)*0.5;
const dy=this._ptrY - (this._viewH||this._canvas.height)*0.5;
const d=Math.hypot(dx,dy);if (d>24) {mx=dx/d;my=dy/d;}
}
pl.isMoving=(mx!==0||my!==0);
if (pl.isMoving) {
const l=Math.hypot(mx,my)||1;mx /=l;my /=l;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"down";
pl.walkPhase=(pl.walkPhase||0) + dt*(this.speedModeIdx>=1?13 :9.8);
const _baseSpdM=(this.speedModeIdx>=1&&this._cachedFlightInfo&&this._cachedFlightInfo.canFly)?this._cachedFlightInfo.flyMult :1.0;
const _frRoleB=(gRef&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function")?gRef.guSystem.getRolePassiveBonuses() :null;
const _frSpdRoleM=(_frRoleB&&_frRoleB.explorerSpdMult)?_frRoleB.explorerSpdMult :1.0;
const mult=_baseSpdM*_frSpdRoleM*(this.speedBuffTimer>0?1.35 :1.0)*(pl.z>4?1.08 :(pl.isSwimming?0.68 :1.0));
const nx=pl.x + mx*pl.spd*mult*dt;
const ny=pl.y + my*pl.spd*mult*dt;
if (!this._isBlockedByRock(nx,pl.y)) pl.x=nx;
if (!this._isBlockedByRock(pl.x,ny)) pl.y=ny;
if (pl.isInWater) {
pl._wRip -=dt;
if (pl._wRip<=0) {pl._wRip=0.22;this.ripples.push({x:pl.x,y:pl.y + 9,r:4,maxR:24,life:0.46,maxLife:0.46});}
}
}

// Check proximity to Villages & Small Towns (auto-discover + NPC roam + prompt banner!)
const nearSettles=this.worldGen?this.worldGen.getSettlementsNearRect(pl.x - 1350,pl.y - 1350,pl.x + 1350,pl.y + 1350) :[];
let foundNear=null;
for (const st of nearSettles) {
const d=Math.hypot(pl.x - st.x,pl.y - st.y);
if (d<st.radius + 45) {
foundNear=st;
if (this.sys&&typeof this.sys.recordSettlementDiscovery==="function") {
const disc=this.sys.recordSettlementDiscovery(st);
if (disc) {
this.floats.push({x:pl.x,y:pl.y - 44,text:`✨ Khám Phá ${st.name}! +${disc.stoneReward}💎`,color:"#ffd700",life:2.1,maxLife:2.1});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (this._compassTarget&&this._compassTarget.id===st.id) this._compassTarget=null;
}
}
}
for (const npc of st.npcs) {
npc.timer -=dt;
if (npc.timer<=0) {
npc.timer=2.0 + Math.random()*2.5;
const a=Math.random()*Math.PI*2;
npc.vx=Math.cos(a)*28*(Math.random()<0.45?0 :1);
npc.vy=Math.sin(a)*28*(Math.random()<0.45?0 :1);
}
npc.x +=npc.vx*dt;npc.y +=npc.vy*dt;
if (Math.abs(npc.vx)>1||Math.abs(npc.vy)>1) {
if (global.CharacterArtRenderer) npc.facing=global.CharacterArtRenderer.facingFromVector(npc.vx,npc.vy,npc.facing||"down");
npc.walkPhase=(npc.walkPhase||0) + dt*7.5;
}
if (Math.hypot(npc.x - npc.homeX,npc.y - npc.homeY)>95) {
npc.vx=(npc.homeX - npc.x)*0.5;npc.vy=(npc.homeY - npc.y)*0.5;
}
}
}
if (this.encounters) this.encounters.update(dt);
if (this.siege) this.siege.update(dt);
let nearEnc=null;
if (this.encounters) {
for (const rm of this.encounters.roamers) {
if (!rm.hostile&&Math.hypot(pl.x - rm.x,pl.y - rm.y)<=85) {nearEnc=rm;break;}
}
if (!nearEnc) {
const anoms=this.encounters.getAnomaliesNearRect(pl.x - 95,pl.y - 95,pl.x + 95,pl.y + 95);
for (const an of anoms) {
if (an.kind==="inheritance"&&Math.hypot(pl.x - an.x,pl.y - an.y)<=85) {nearEnc=an;break;}
}
}
}
this._nearbyEncounter=nearEnc;
this._nearbySettlement=foundNear;
const nextBannerTxt=nearEnc
?`${nearEnc.name} — Nhấn [E] (hoặc nút Giao Lưu) để tương tác!`
:(foundNear?`${foundNear.isTown?"🏯" :"🏘️"} ${foundNear.name} — Nhấn [E] (hoặc nút Giao Lưu) vào Quán Trọ & Chợ Địa Phương!` :"");
if (this._lastFrBannerTxt!==nextBannerTxt) {
this._lastFrBannerTxt=nextBannerTxt;
if (!this._frBannerEl&&this._screen) this._frBannerEl=this._screen.querySelector("#fr-interact-banner");
if (this._frBannerEl) {
if (nextBannerTxt) {this._frBannerEl.textContent=nextBannerTxt;this._frBannerEl.classList.remove("hidden");}
else this._frBannerEl.classList.add("hidden");
}
}

// Rustle trees/flowers & update nearby wildlife
const pCX=Math.floor(pl.x / CHUNK_PX);const pCY=Math.floor(pl.y / CHUNK_PX);
const curProps=this._chunkProps.get(`${pCX}_${pCY}`);
if (curProps) {
for (const pr of curProps) {
if (pr.rustleTimer>0) pr.rustleTimer=Math.max(0,pr.rustleTimer - dt);
if (pr.hitFlash>0) pr.hitFlash=Math.max(0,pr.hitFlash - dt);
if (!pr.isTree&& !pr.isFlower) continue;
if (pr.leafCd>0) pr.leafCd -=dt;
if (pl.isMoving&&pr.leafCd<=0&&Math.hypot(pl.x - pr.x,pl.y - pr.y)<(pr.isFlower?28 :48)) {
pr.rustleTimer=0.45;pr.leafCd=0.85;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<36) {
for (let k=0;k<3;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*26,y:pr.y - 24,vx:16 + Math.random()*22,vy:18 + Math.random()*16,col:lCol,life:1.1,maxLife:1.1});
}
}
}
}

const camSpeed=this.speedModeIdx>=1?18 :12;
const camLerp=Math.min(1,dt*camSpeed);
const prevCamX=this.cam.x;const prevCamY=this.cam.y;
this.cam.x +=(pl.x - this.cam.x)*camLerp;
this.cam.y +=(pl.y - this.cam.y)*camLerp;
if (this.cam.x===prevCamX||Math.abs(pl.x - this.cam.x)<0.25) this.cam.x=pl.x;
if (this.cam.y===prevCamY||Math.abs(pl.y - this.cam.y)<0.25) this.cam.y=pl.y;

for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (!list) continue;
for (const cr of list) {
cr.timer -=dt;
const distPl=Math.hypot(cr.x - pl.x,cr.y - pl.y);
if (cr.habitat==="land"&&distPl<70&&pl.isMoving) {
const away=Math.atan2(cr.y - pl.y,cr.x - pl.x);
cr.vx=Math.cos(away)*cr.spd*1.25;cr.vy=Math.sin(away)*cr.spd*1.25;cr.timer=0.6;
} else if (cr.timer<=0) {
cr.timer=1.6 + Math.random()*2.6;
const a=Math.random()*Math.PI*2;
cr.vx=Math.cos(a)*cr.spd*(Math.random()<0.25?0 :0.82);
cr.vy=Math.sin(a)*cr.spd*(Math.random()<0.25?0 :0.82);
}
const nx=cr.x + cr.vx*dt;const ny=cr.y + cr.vy*dt;
if (cr.habitat==="water") {
if (this._isWaterAtWorld(nx,ny)) {cr.x=nx;cr.y=ny;}
else {cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;}
} else if (cr.habitat==="land") {
if (!this._isWaterAtWorld(nx,ny)) {cr.x=nx;cr.y=ny;}
else {cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;}
} else {cr.x=nx;cr.y=ny;}
if (Math.hypot(cr.x - cr.homeX,cr.y - cr.homeY)>280) {
const a=Math.atan2(cr.homeY - cr.y,cr.homeX - cr.x);
cr.vx=Math.cos(a)*cr.spd*0.65;cr.vy=Math.sin(a)*cr.spd*0.65;
}
}
}
}

for (let i=this.projectiles.length - 1;i>=0;i--) {
const pr=this.projectiles[i];
if (!pr.trail) pr.trail=[];pr.trail.push({x:pr.x,y:pr.y});if (pr.trail.length>7) pr.trail.shift();
pr.x +=pr.vx*dt;pr.y +=pr.vy*dt;pr.life -=dt;
if (pr.life<=0) {this.projectiles.splice(i,1);continue;}
if (this.encounters) {
let hitTarget=false;
for (let ri=this.encounters.roamers.length - 1;ri>=0;ri--) {
const rm=this.encounters.roamers[ri];
if (Math.hypot(rm.x - pr.x,rm.y - pr.y)<=rm.r + pr.r + 4) {
this.encounters.damageRoamer(rm,pr.power,pr.path||null);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:34,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
if (!hitTarget) {
const anoms=this.encounters.getAnomaliesNearRect(pr.x - 50,pr.y - 50,pr.x + 50,pr.y + 50);
for (const an of anoms) {
if (an.kind==="meteorite"&&Math.hypot(an.x - pr.x,an.y - pr.y)<=an.radius + pr.r) {
this.encounters.damageAnomaly(an,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:36,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
}
if (!hitTarget&&this.siege&&this.siege.isActive()) {
const sRaiders=this.siege.active.raiders;
for (let si=sRaiders.length - 1;si>=0;si--) {
const rd=sRaiders[si];
if (Math.hypot(rd.x - pr.x,rd.y - pr.y)<=rd.r + pr.r + 4) {
this.siege.damageRaider(rd,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:34,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
}
if (hitTarget) {this.projectiles.splice(i,1);continue;}
}
const rcx=Math.floor(pr.x / CHUNK_PX);const rcy=Math.floor(pr.y / CHUNK_PX);
const dProps=this._chunkProps.get(`${rcx}_${rcy}`);
if (dProps) {
for (let j=0;j<dProps.length;j++) {
const ob=dProps[j];
if (ob.isRock&& !ob.broken&&Math.hypot(ob.x - pr.x,ob.y - pr.y)<=ob.radius + pr.r) {
this._damagePropsInRadius(pr.x,pr.y,28,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:28,color:pr.color,life:0.25,maxLife:0.25});
this.projectiles.splice(i,1);break;
}
}
}
}
for (let i=this.aoeRings.length - 1;i>=0;i--) {this.aoeRings[i].life -=dt;if (this.aoeRings[i].life<=0) this.aoeRings.splice(i,1);}
for (let i=this.ripples.length - 1;i>=0;i--) {this.ripples[i].life -=dt;if (this.ripples[i].life<=0) this.ripples.splice(i,1);}
for (let i=this.leaves.length - 1;i>=0;i--) {const l=this.leaves[i];l.x +=l.vx*dt;l.y +=l.vy*dt;l.life -=dt;if (l.life<=0) this.leaves.splice(i,1);}
for (let i=this.rockDebris.length - 1;i>=0;i--) {const d=this.rockDebris[i];d.x +=d.vx*dt;d.y +=d.vy*dt;d.vy +=320*dt;d.life -=dt;if (d.life<=0) this.rockDebris.splice(i,1);}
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
const dpr=this._dpr||1;ctx.setTransform(dpr,0,0,dpr,0,0);
const W=this._viewW||this._canvas.width;const H=this._viewH||this._canvas.height;
const z=this.cam.zoom;
const viewW=W / z;const viewH=H / z;
// 64-bit IEEE-754 double camera origin — subtracted in JS BEFORE sending anything to Canvas 2D (float32)!
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
const pl=this.pl;

ctx.fillStyle=(this.regionCfg&&this.regionCfg.backdropCol)||"#0b1c26";
ctx.fillRect(0,0,W,H);

ctx.save();
ctx.scale(z,z);

const isUltraWide=(z<0.14);
const isEagleEye=(z<0.42);
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const padC=1;
const cStartX=Math.floor(camX / CHUNK_PX) - padC;const cEndX=Math.floor((camX + viewW) / CHUNK_PX) + padC;
const cStartY=Math.floor(camY / CHUNK_PX) - padC;const cEndY=Math.floor((camY + viewH) / CHUNK_PX) + padC;
const mStartX=Math.floor(camX / MACRO_PX);const mEndX=Math.floor((camX + viewW) / MACRO_PX);
const mStartY=Math.floor(camY / MACRO_PX);const mEndY=Math.floor((camY + viewH) / MACRO_PX);
const uStartX=Math.floor(camX / ULTRA_PX);const uEndX=Math.floor((camX + viewW) / ULTRA_PX);
const uStartY=Math.floor(camY / ULTRA_PX);const uEndY=Math.floor((camY + viewH) / ULTRA_PX);

// 1. 3-Tier Infinite Chunk Rendering (ALL coordinates rebased to [0..viewW] in 64-bit double!)
if (!isEagleEye) {
const visCnt=(cEndX - cStartX + 1)*(cEndY - cStartY + 1);
const _stFrR=global.vanCoSettings;
const _lowFrR=Boolean(_stFrR&&typeof _stFrR.isLowEndMobile==="function"&&_stFrR.isLowEndMobile());
this._dynChunkCap=_lowFrR?Math.min(44,Math.max(visCnt + 10,28)) :Math.min(180,Math.max(visCnt + 24,isMob?56 :110));
const maxBuilds=_lowFrR?1 :(isMob?(pl&&pl.isMoving?3 :2) :(this.speedModeIdx>=1?5 :4));
const centerCX=(camX + viewW*0.5) / CHUNK_PX;const centerCY=(camY + viewH*0.5) / CHUNK_PX;
const missing=[];
const nCX=Math.max(0,Math.min(28,Math.floor(cEndX - cStartX) + 1));
const nCY=Math.max(0,Math.min(28,Math.floor(cEndY - cStartY) + 1));
for (let iy=0;iy<nCY;iy++) {
const cy=cStartY + iy;
const dy=cy*CHUNK_PX - camY;
for (let ix=0;ix<nCX;ix++) {
const cx=cStartX + ix;
const ch=this._getOrBuildChunk(cx,cy,false);
if (ch) ctx.drawImage(ch,cx*CHUNK_PX - camX,dy,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
else missing.push({cx,cy,d2:(cx + 0.5 - centerCX)*(cx + 0.5 - centerCX) + (cy + 0.5 - centerCY)*(cy + 0.5 - centerCY)});
}
}
if (missing.length>0) {
if (missing.length>maxBuilds) missing.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<Math.min(maxBuilds,missing.length);i++) {
const m=missing[i];
const built=this._getOrBuildChunk(m.cx,m.cy,true);
if (built) ctx.drawImage(built,m.cx*CHUNK_PX - camX,m.cy*CHUNK_PX - camY,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
}
}
} else if (!isUltraWide) {
const maxM=isMob?2 :4;
const centerMX=(camX + viewW*0.5) / MACRO_PX;const centerMY=(camY + viewH*0.5) / MACRO_PX;
const missM=[];
const nMX=Math.max(0,Math.min(24,Math.floor(mEndX - mStartX) + 1));
const nMY=Math.max(0,Math.min(24,Math.floor(mEndY - mStartY) + 1));
for (let iy=0;iy<nMY;iy++) {
const my=mStartY + iy;
const dy=my*MACRO_PX - camY;
for (let ix=0;ix<nMX;ix++) {
const mx=mStartX + ix;
const mch=this._getOrBuildMacroChunk(mx,my,false);
if (mch) ctx.drawImage(mch,mx*MACRO_PX - camX,dy,MACRO_PX + 1.0,MACRO_PX + 1.0);
else missM.push({mx,my,d2:(mx + 0.5 - centerMX)*(mx + 0.5 - centerMX) + (my + 0.5 - centerMY)*(my + 0.5 - centerMY)});
}
}
if (missM.length>0) {
if (missM.length>maxM) missM.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<Math.min(maxM,missM.length);i++) {
const m=missM[i];
const built=this._getOrBuildMacroChunk(m.mx,m.my,true);
if (built) ctx.drawImage(built,m.mx*MACRO_PX - camX,m.my*MACRO_PX - camY,MACRO_PX + 1.0,MACRO_PX + 1.0);
}
}
} else {
const maxU=isMob?1 :2;
const missU=[];
const nUX=Math.max(0,Math.min(20,Math.floor(uEndX - uStartX) + 1));
const nUY=Math.max(0,Math.min(20,Math.floor(uEndY - uStartY) + 1));
for (let iy=0;iy<nUY;iy++) {
const uy=uStartY + iy;
const dy=uy*ULTRA_PX - camY;
for (let ix=0;ix<nUX;ix++) {
const ux=uStartX + ix;
const uch=this._getOrBuildUltraChunk(ux,uy,false);
if (uch) ctx.drawImage(uch,ux*ULTRA_PX - camX,dy,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
else missU.push({ux,uy});
}
}
for (let i=0;i<Math.min(maxU,missU.length);i++) {
const m=missU[i];
const built=this._getOrBuildUltraChunk(m.ux,m.uy,true);
if (built) ctx.drawImage(built,m.ux*ULTRA_PX - camX,m.uy*ULTRA_PX - camY,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
}
}

// 2. Live Flowing Water / Ocean Surface (100% Camera-Relative!)
const _detRank=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const _fxRank=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
const wPat=_detRank>=2?this._getWaterPattern(ctx) :null;
if (wPat) {
ctx.save();
ctx.beginPath();
let hasW=false;
const collectSpans=(map,x0,x1,y0,y1)=>{
const nWX=Math.max(0,Math.min(28,Math.floor(x1 - x0) + 1));
const nWY=Math.max(0,Math.min(28,Math.floor(y1 - y0) + 1));
for (let iy=0;iy<nWY;iy++) {
const y=y0 + iy;
for (let ix=0;ix<nWX;ix++) {
const x=x0 + ix;
const spans=map.get(`${x}_${y}`);
if (!spans||spans.length===0) continue;
hasW=true;
for (let i=0;i<spans.length;i++) {const sp=spans[i];ctx.rect(sp.x - camX,sp.y - camY,sp.w,sp.h);}
}
}
};
if (!isEagleEye) collectSpans(this._chunkWaterSpans,cStartX,cEndX,cStartY,cEndY);
else if (!isUltraWide) collectSpans(this._macroWaterSpans,mStartX,mEndX,mStartY,mEndY);
else collectSpans(this._ultraWaterSpans,uStartX,uEndX,uStartY,uEndY);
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

// 3. Visible Villages & Small Towns (Ground Plazas + Walls FIRST!)
const visibleSettles=this.worldGen?this.worldGen.getSettlementsNearRect(camX,camY,camX + viewW,camY + viewH) :[];
if (global.FiveRegionsArchitecture) {
for (const st of visibleSettles) {
global.FiveRegionsArchitecture.renderSettlementGround(ctx,st,t,camX,camY);
}
}

// 4. Y-Sorted Buildings, Landmarks, NPCs, Props, Wildlife & Player!
const renderables=[{kind:"player",y:pl.y}];
for (const st of visibleSettles) {
if (st.x>=camX - 240&&st.x<=camX + viewW + 240&&st.y>=camY - 260&&st.y<=camY + viewH + 260) {
renderables.push({kind:"landmark",y:st.y,st});
}
if (!isUltraWide) {
for (let bi=0;bi<st.buildings.length;bi++) {
const b=st.buildings[bi];
if (b.x<camX - 180||b.x>camX + viewW + 180||b.y<camY - 200||b.y>camY + viewH + 180) continue;
renderables.push({kind:"building",y:b.y + b.h*0.3,b,archStyle:st.archStyle});
}
if (!isEagleEye) {
if (_detRank>=1&&Array.isArray(st.innerDecor)) {
for (let di=0;di<st.innerDecor.length;di++) {
const dp=st.innerDecor[di];
if (dp.x<camX - 70||dp.x>camX + viewW + 70||dp.y<camY - 80||dp.y>camY + viewH + 70) continue;
renderables.push({kind:"prop",y:dp.y,pr:dp});
}
}
for (let ni=0;ni<st.npcs.length;ni++) {
const npc=st.npcs[ni];
if (npc.x<camX - 50||npc.x>camX + viewW + 50||npc.y<camY - 50||npc.y>camY + viewH + 50) continue;
renderables.push({kind:"npc",y:npc.y,npc});
}
}
}
}
if (!isEagleEye) {
const pNX=Math.max(0,Math.min(28,Math.floor(cEndX - cStartX) + 1));
const pNY=Math.max(0,Math.min(28,Math.floor(cEndY - cStartY) + 1));
for (let iy=0;iy<pNY;iy++) {
const cy=cStartY + iy;
for (let ix=0;ix<pNX;ix++) {
const cx=cStartX + ix;
const cList=this._chunkCreatures.get(`${cx}_${cy}`);
if (cList) {
for (let i=0;i<cList.length;i++) {
const cr=cList[i];
if (cr.x<camX - 45||cr.x>camX + viewW + 45||cr.y<camY - 45||cr.y>camY + viewH + 45) continue;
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
} else if (item.kind==="building") {
if (global.FiveRegionsArchitecture) global.FiveRegionsArchitecture.renderBuilding25D(ctx,item.b,item.archStyle,t,camX,camY);
} else if (item.kind==="landmark") {
if (global.FiveRegionsArchitecture) global.FiveRegionsArchitecture.renderCenterLandmark(ctx,item.st,t,camX,camY);
} else if (item.kind==="npc") {
const npc=item.npc;
ctx.save();ctx.translate(npc.x - camX,npc.y - camY);
ctx.fillStyle="rgba(0,0,0,0.34)";ctx.beginPath();ctx.ellipse(0,12,10,4,0,0,Math.PI*2);ctx.fill();
if (global.CharacterArtRenderer) {
if ((_detRank<=2||z<0.85)&&typeof global.CharacterArtRenderer.drawCharacterCached==="function") {
global.CharacterArtRenderer.drawCharacterCached(ctx,skins[npc.skinKey]||skins.phuong_chinh,{facing:npc.facing||"down",isMoving:Math.hypot(npc.vx,npc.vy)>4});
} else {
global.CharacterArtRenderer.drawCharacter(ctx,skins[npc.skinKey]||skins.phuong_chinh,{bobY:0,walkPhase:npc.walkPhase||0,facing:npc.facing||"down",isMoving:Math.hypot(npc.vx,npc.vy)>4});
}
}
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle=npc.role==="elder"?"#ffd700" :"#7ef7c4";
ctx.fillText(npc.name,0,-24);
ctx.restore();
} else if (item.kind==="creature") {
if (global.BlessedLandCreatures) global.BlessedLandCreatures.drawCreature(ctx,item.cr,t,z,camX,camY);
} else {
const ghRef=this.sys&&this.sys.game&&this.sys.game.guHouse;
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseBack(ctx,ghRef,pl,ghCam);
const flyH=this.speedModeIdx>=1?18 :0;
const pz=Math.max(0,(pl.z||0) + flyH);
ctx.save();ctx.translate(pl.x - camX,pl.y - camY);
if (!pl.isSwimming) {
const shS=Math.max(0.42,1 - pz/130);
ctx.fillStyle=`rgba(0,0,0,${(0.44*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,12*shS,4.5*shS,0,0,Math.PI*2);ctx.fill();
}
ctx.translate(0,-pz);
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
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseFront(ctx,ghRef,pl,ghCam);
}
}

// 4b. Living World Anomalies, Roaming Cultivators & Enemy Attacks
if (this.encounters) {
this.encounters.renderWorldLayer(ctx,camX,camY,viewW,viewH,t,camX,camY);
}
if (this.siege) {
this.siege.renderWorld(ctx,camX,camY,viewW,viewH,t,camX,camY);
}

// 5. Compass Pointer Arrow toward Target Village/Town (if active!)
if (this._compassTarget) {
const ct=this._compassTarget;
const dist=Math.hypot(ct.x - pl.x,ct.y - pl.y);
if (dist>160) {
const ang=Math.atan2(ct.y - pl.y,ct.x - pl.x);
const px=(pl.x - camX) + Math.cos(ang)*(66 / Math.max(0.45,Math.min(1.5,z)));
const py=(pl.y - camY) + Math.sin(ang)*(66 / Math.max(0.45,Math.min(1.5,z)));
ctx.save();ctx.translate(px,py);ctx.rotate(ang);
ctx.fillStyle="#ffd700";ctx.strokeStyle="#000000";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-8,-7);ctx.lineTo(-4,0);ctx.lineTo(-8,7);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
} else {
this._compassTarget=null;
}
}

// Particles & Floating Texts
if (_fxRank>=1) for (const lf of this.leaves) {ctx.save();ctx.globalAlpha=lf.life/lf.maxLife;ctx.fillStyle=lf.col;ctx.beginPath();ctx.ellipse(lf.x - camX,lf.y - camY,3.5,2,t*4,0,Math.PI*2);ctx.fill();ctx.restore();}
if (_fxRank>=1) for (const rd of this.rockDebris) {ctx.save();ctx.globalAlpha=rd.life/rd.maxLife;ctx.fillStyle=rd.col;ctx.fillRect(rd.x - camX,rd.y - camY,rd.sz,rd.sz);ctx.restore();}
const _exV=global.VanCoSkillVfx;
for (const ar of this.aoeRings) {const r=Math.max(0,ar.life/ar.maxLife);const rad=ar.r + (ar.maxR - ar.r)*(1 - r);if (_exV&&typeof _exV.drawAoE==="function") _exV.drawAoE(ctx,ar,ar.x - camX,ar.y - camY,rad,1 - r,r*0.9,t);else {ctx.save();ctx.globalAlpha=r*0.85;ctx.strokeStyle=ar.color;ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(ar.x - camX,ar.y - camY,rad,0,Math.PI*2);ctx.stroke();ctx.restore();}}
for (const pb of this.projectiles) {if (_exV&&typeof _exV.drawProjectile==="function") {if (pb.trail&&pb.trail.length>1) _exV.drawProjectileTrail(ctx,{trail:pb.trail,color:pb.color,radius:pb.r||12},camX,camY);_exV.drawProjectile(ctx,{radius:pb.r||12,color:pb.color,path:pb.path,vfxShape:pb.vfxShape},pb.x - camX,pb.y - camY,Math.atan2(pb.vy||0,pb.vx||1),t);}else {ctx.save();ctx.fillStyle=pb.color;ctx.beginPath();ctx.arc(pb.x - camX,pb.y - camY,pb.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}}
ctx.font="bold 13px Georgia";ctx.textAlign="center";
for (const ft of this.floats) {ctx.save();ctx.globalAlpha=ft.life/ft.maxLife;ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x - camX,ft.y - camY);ctx.restore();}
const _gFrVfx=this.sys&&this.sys.game;
if (_gFrVfx&&_gFrVfx.combat&&typeof _gFrVfx.combat.renderExplorerVfx==="function") {
_gFrVfx.combat.renderExplorerVfx(ctx,camX,camY,viewW,viewH,z,this._dpr||1,W);
}
ctx.restore();

// 6. CACHED ZERO-LAG INFINITE RADAR MINIMAP (Rebakes only when moving >180px!)
const mmSz=(W<640)?96 :134;
const mmX=W - mmSz - 12;const mmY=isMob?44 :12;
const radarRange=12500;
ctx.save();
ctx.fillStyle="rgba(6,12,18,0.88)";ctx.fillRect(mmX,mmY,mmSz,mmSz);

if (this.worldGen) {
const needRadarRebake=(!this._radarCanvas||this._radarCenterX===null||Math.hypot(this.pl.x - this._radarCenterX,this.pl.y - this._radarCenterY)>180);
if (needRadarRebake) {
this._radarCenterX=this.pl.x;
this._radarCenterY=this.pl.y;
const gridN=20;
if (!this._radarCanvas) {
this._radarCanvas=document.createElement("canvas");
this._radarCanvas.width=gridN;this._radarCanvas.height=gridN;
}
const rctx=this._radarCanvas.getContext("2d");
for (let ry=0;ry<gridN;ry++) {
const wy=this._radarCenterY + ((ry + 0.5)/gridN - 0.5)*radarRange*2;
for (let rx=0;rx<gridN;rx++) {
const wx=this._radarCenterX + ((rx + 0.5)/gridN - 0.5)*radarRange*2;
const s=this.worldGen.sampleTerrain(wx,wy);
const rgb=s.biome.mapRgb||[34,96,62];
rctx.fillStyle=`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
rctx.fillRect(rx,ry,1,1);
}
}
}
if (this._radarCanvas) {
ctx.drawImage(this._radarCanvas,mmX,mmY,mmSz,mmSz);
}
const radarSettles=this.worldGen.getSettlementsNearRect(this.pl.x - radarRange,this.pl.y - radarRange,this.pl.x + radarRange,this.pl.y + radarRange);
for (const st of radarSettles) {
const mx=mmX + ((st.x - this.pl.x)/(radarRange*2) + 0.5)*mmSz;
const my=mmY + ((st.y - this.pl.y)/(radarRange*2) + 0.5)*mmSz;
if (mx<mmX + 3||mx>mmX + mmSz - 3||my<mmY + 3||my>mmY + mmSz - 3) continue;
ctx.fillStyle=st.isTown?"#ffd700" :"#7ef7c4";
ctx.strokeStyle="#000000";ctx.lineWidth=1;
const sz=st.isTown?5.8 :4.0;
ctx.fillRect(mx - sz,my - sz,sz*2,sz*2);ctx.strokeRect(mx - sz,my - sz,sz*2,sz*2);
}
if (this.encounters) {
const radarAnoms=this.encounters.getAnomaliesNearRect(this.pl.x - radarRange,this.pl.y - radarRange,this.pl.x + radarRange,this.pl.y + radarRange);
for (const an of radarAnoms) {
const ax=mmX + ((an.x - this.pl.x)/(radarRange*2) + 0.5)*mmSz;
const ay=mmY + ((an.y - this.pl.y)/(radarRange*2) + 0.5)*mmSz;
if (ax<mmX + 3||ax>mmX + mmSz - 3||ay<mmY + 3||ay>mmY + mmSz - 3) continue;
ctx.fillStyle=an.accent||"#c278ff";
ctx.beginPath();ctx.moveTo(ax,ay - 4);ctx.lineTo(ax + 4,ay);ctx.lineTo(ax,ay + 4);ctx.lineTo(ax - 4,ay);ctx.closePath();ctx.fill();
}
}
}
ctx.strokeStyle=this.regionCfg?this.regionCfg.color :"#ffd700";ctx.lineWidth=1.8;ctx.strokeRect(mmX,mmY,mmSz,mmSz);
// Center white player dot
ctx.fillStyle="#ffffff";ctx.strokeStyle="#000000";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(mmX + mmSz*0.5,mmY + mmSz*0.5,3.4,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(`${this.regionCfg?this.regionCfg.name :"Ngũ Vực"} • Vô Hạn ∞`,mmX + mmSz*0.5,mmY + mmSz + 11);
ctx.restore();
}
});

})(window);

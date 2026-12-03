(function (global) {
"use strict";
const ReverseFlowArena=global.ReverseFlowArena;
const {D}=ReverseFlowArena._INTERNAL;
Object.assign(ReverseFlowArena.prototype,{
_castPunch(tx=null,ty=null) {
if (this.pausedForBoon||this.finished||this.pl.cd1>0) return;
this.pl.cd1=Math.max(0.14,0.28*this.boonStats.punchCdMult);
const ang=this._getAimAngle(tx,ty);
this.pl.punchStep=(this.pl.punchStep + 1) % 3;
const isFinisher=(this.pl.punchStep===0); // Every 3rd punch is a heavy straight knockout!

// Small forward step-in lunge for juicy brawler feel!
const stepIn=isFinisher?18 :10;
this.pl.x=Math.max(32,Math.min(this.W - 32,this.pl.x + Math.cos(ang)*stepIn));
this.pl.y=Math.max(44,Math.min(this.H - 34,this.pl.y + Math.sin(ang)*stepIn));

const reach=Math.round((isFinisher?106 :88)*this.boonStats.reachMult);
const dmg=Math.round((isFinisher?(52 + this.floor*14) :(36 + this.floor*10))*this.boonStats.dmgMult);
const coneHalf=isFinisher?1.05 :0.92;
const col=isFinisher?"#ffd700" :"#ffffff";

this.meleeSwings.push({
kind:isFinisher?"heavy_punch" :"punch",
x:this.pl.x,y:this.pl.y - this.pl.z,
ang,radius:reach,arc:coneHalf*2,
color:col,life:0.19,maxLife:0.19,
handSide:this.pl.punchStep===1? -1 :1
});

let hitCount=0;
for (const en of this.enemies) {
const dx=en.x - this.pl.x;const dy=en.y - this.pl.y;
const d=Math.hypot(dx,dy);
if (d>reach + en.r) continue;
let diff=Math.atan2(dy,dx) - ang;
while (diff>Math.PI) diff -=Math.PI*2;
while (diff< -Math.PI) diff +=Math.PI*2;
if (Math.abs(diff)<=coneHalf||d<=en.r + this.pl.r + 16) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,ang,isFinisher?280 :165);
if (isFinisher) en.stunTimer=Math.max(en.stunTimer||0,0.45);
hitCount +=1;
}
}

// 3rd-hit shockwave boon (Chấn Kình Phá Bọt)
if (isFinisher&&this.boonStats.thirdHitWave>0) {
const wRad=130 + this.boonStats.thirdHitWave*22;
const wDmg=Math.round((42 + this.floor*11)*this.boonStats.dmgMult*this.boonStats.thirdHitWave);
this.fxRings.push({x:this.pl.x + Math.cos(ang)*32,y:this.pl.y + Math.sin(ang)*32,r:14,maxR:wRad,color:"#ff9f43",life:0.32,maxLife:0.32});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=wRad + en.r) {
this._damageEnemy(en,wDmg);
en.stunTimer=Math.max(en.stunTimer||0,0.7);
}
}
}

// Supreme bonus kick follow-up (Thiết Cước Liên Kích)
if (this.boonStats.bonusKickOnPunch>0) {
const kRad=Math.round(98*this.boonStats.reachMult);
const kDmg=Math.round(dmg*0.45*this.boonStats.bonusKickOnPunch);
this.meleeSwings.push({kind:"spin_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang:ang + 0.5,radius:kRad,arc:Math.PI*1.3,color:"#7ef7f0",life:0.20,maxLife:0.20});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=kRad + en.r) {
this._damageEnemy(en,kDmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),140);
}
}
}

this._playSfx(hitCount>0&&isFinisher?"kick" :"punch");
},
_castSpinKick() {
if (this.pausedForBoon||this.finished||this.pl.cd2>0) return;
this.pl.cd2=Math.max(1.1,2.9*this.boonStats.cdMult);
const rad=Math.round(138*this.boonStats.reachMult);
const dmg=Math.round((78 + this.floor*20)*this.boonStats.dmgMult*this.boonStats.skillMult);
const ang=this._getAimAngle();

this.meleeSwings.push({kind:"spin_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang,radius:rad,arc:Math.PI*2,color:"#7ef7f0",life:0.28,maxLife:0.28});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:18,maxR:rad,color:"#ffd700",life:0.35,maxLife:0.35});

for (const en of this.enemies) {
const d=Math.hypot(en.x - this.pl.x,en.y - this.pl.y);
if (d<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),340);
en.stunTimer=Math.max(en.stunTimer||0,0.85);
}
}
this._addFloat(this.pl.x,this.pl.y - 32,"🦵 ĐÁ XOAY 360°!","#7ef7f0");
this._playSfx("kick");
},
_castFlyingKick() {
if (this.pausedForBoon||this.finished||this.pl.cd3>0) return;
this.pl.cd3=Math.max(3.2,7.2*this.boonStats.cdMult);
const ang=this._getAimAngle();
// Leap forward into a flying dropkick slam!
const lunge=105;
this.pl.x=Math.max(36,Math.min(this.W - 36,this.pl.x + Math.cos(ang)*lunge));
this.pl.y=Math.max(46,Math.min(this.H - 36,this.pl.y + Math.sin(ang)*lunge));
this.pl.iframe=Math.max(this.pl.iframe,0.55);

const rad=Math.round(195*Math.min(1.5,this.boonStats.reachMult));
const dmg=Math.round((145 + this.floor*34)*this.boonStats.dmgMult*this.boonStats.skillMult);
this.meleeSwings.push({kind:"flying_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang,radius:rad*0.75,arc:Math.PI*1.5,color:"#ffd700",life:0.34,maxLife:0.34});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:24,maxR:rad,color:"#4ce6ff",life:0.52,maxLife:0.52});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:12,maxR:rad*0.7,color:"#ffd700",life:0.42,maxLife:0.42});

for (const en of this.enemies) {
const d=Math.hypot(en.x - this.pl.x,en.y - this.pl.y);
if (d<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),440);
en.stunTimer=Math.max(en.stunTimer||0,1.25);
}
}
if (this.boonStats.stunAllOnUlt) {
this.globalStunTimer=2.2;
for (const en of this.enemies) en.stunTimer=Math.max(en.stunTimer||0,2.2);
this._addFloat(this.pl.x,this.pl.y - 46,"💥 CỰC Ý PHÁ LÃNG — CHOÁNG TOÀN BỘ (2.2s)!","#ffe066");
} else {
this._addFloat(this.pl.x,this.pl.y - 40,"💥 PHI CƯỚC CHẤN LÃNG!","#ffd700");
}
this._playSfx("slam");
},
_triggerJump() {
if (this.pausedForBoon||this.finished) return;
if (this.pl.isSwimming) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this._addFloat(this.pl.x,this.pl.y - 30,"🏊 Đang bơi không thể nhảy (lên Bệ Đá)!","#4ce6ff");
}
return;
}
if (this.pl.jumpCount>=1||this.pl.z>2) return;
this.pl.vz=360;
this.pl.z=Math.max(this.pl.z,2);
this.pl.jumpCount=1;
this._playSfx("jump");
this.fxRings.push({x:this.pl.x,y:this.pl.y + 8,r:10,maxR:34,color:"#a8f0ff",life:0.32,maxLife:0.32});
if (this.boonStats.jumpWave>0) {
const rad=120 + this.boonStats.jumpWave*24;
const dmg=Math.round((36 + this.floor*9)*this.boonStats.dmgMult*this.boonStats.jumpWave);
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:16,maxR:rad,color:"#85c1e9",life:0.38,maxLife:0.38});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),220);
en.slowTimer=2.4;
}
}
}
},
_triggerDash() {
if (this.pausedForBoon||this.finished||this.pl.dashCd>0) return;
this.pl.dashCd=Math.max(0.55,1.40*this.boonStats.cdMult);
this.pl.iframe=0.42;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
if (dx===0&&dy===0&&this._joy&&this._joy.active) {dx=this._joy.dx;dy=this._joy.dy;}
const len=Math.hypot(dx,dy);
const ang=len>0.1?Math.atan2(dy,dx) : -Math.PI*0.5;
const ox=this.pl.x;const oy=this.pl.y;
this.pl.x=Math.max(36,Math.min(this.W - 36,this.pl.x + Math.cos(ang)*135));
this.pl.y=Math.max(46,Math.min(this.H - 36,this.pl.y + Math.sin(ang)*135));
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:48,color:"#7ef7c4",life:0.32,maxLife:0.32});
this._playSfx("dash");
if (this.boonStats.dashRam>0) {
const rad=125 + this.boonStats.dashRam*24;
const dmg=Math.round((52 + this.floor*13)*this.boonStats.dmgMult*this.boonStats.dashRam);
const mx=(ox + this.pl.x)*0.5;const my=(oy + this.pl.y)*0.5;
this.fxRings.push({x:mx,y:my,r:14,maxR:rad,color:"#ff9f43",life:0.4,maxLife:0.4});
for (const en of this.enemies) {
if (Math.hypot(en.x - mx,en.y - my)<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,ang,360);
en.stunTimer=Math.max(en.stunTimer||0,0.8);
}
}
}
},
_damageEnemy(en,rawDmg) {
if (!en||en.hp<=0) return;
const isCrit=(Math.random()<this.boonStats.critChance);
const dmg=Math.max(1,Math.round(rawDmg*(isCrit?this.boonStats.critMult :1.0)));
en.hp -=dmg;
en.hitFlash=0.12;
this._addFloat(en.x + (Math.random() - 0.5)*14,en.y - 22,isCrit?`💥-${dmg}!` :`-${dmg}`,isCrit?"#ffd700" :"#ffffff");
if (this.boonStats.lifesteal>0) {
const lsCap=Math.max(4,Math.round(this.pl.maxHp*0.03));
const lsHeal=Math.min(lsCap,Math.max(1,Math.round(dmg*Math.min(0.15,this.boonStats.lifesteal))));
this.pl.hp=Math.min(this.pl.maxHp,this.pl.hp + lsHeal);
}
},
_takePlayerHit(rawDmg,attacker=null,knockForce=0) {
if (this.pl.iframe>0||this.finished) return;
const reduced=Math.max(1,Math.round(rawDmg*(1 - this.boonStats.dmgReduce)));
this.pl.iframe=0.48;
if (attacker&&knockForce>0) {
const ka=Math.atan2(this.pl.y - attacker.y,this.pl.x - attacker.x);
this.pl.x=Math.max(32,Math.min(this.W - 32,this.pl.x + Math.cos(ka)*knockForce));
this.pl.y=Math.max(44,Math.min(this.H - 34,this.pl.y + Math.sin(ka)*knockForce));
}
if (this.boonStats.reflectPct>0&&attacker&&attacker.hp>0) {
this._damageEnemy(attacker,Math.round(rawDmg*this.boonStats.reflectPct*2.4));
}
let rem=reduced;
if (this.pl.shield>0) {
const abs=Math.min(this.pl.shield,rem);
this.pl.shield -=abs;rem -=abs;
}
this.pl.hp=Math.max(0,this.pl.hp - rem);
this._playSfx("hit");
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:40,color:"#ff3b30",life:0.28,maxLife:0.28});

if (this.pl.hp<=0) {
if (this.boonStats.revives>0) {
this.boonStats.revives -=1;
this.pl.hp=Math.round(this.pl.maxHp*0.60);
this.pl.iframe=1.6;
for (const en of this.enemies) {
const a=Math.atan2(en.y - this.pl.y,en.x - this.pl.x);
this._knockEnemy(en,a,420);
en.stunTimer=Math.max(en.stunTimer||0,1.5);
}
this._playSfx("revive");
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:18,maxR:320,color:"#ffd700",life:0.65,maxLife:0.65});
this._addFloat(this.pl.x,this.pl.y - 46,"🔥 Ý CHÍ KIÊN TRÌ — GƯỢNG DẬY HẤT VĂNG ĐỊCH!","#ffd700");
return;
}
this._finishRun(false);
}
},
_openBoonSelection() {
this.pausedForBoon=true;
this.floorsCleared=this.floor;
const g=this.sys&&this.sys.game;
const rank=(g&&g.aperture)?g.aperture.rank :1;
const floorStones=Math.round((32 + this.floor*22)*(1 + rank*0.18)*(this.isBossFloor?1.75 :1.0));
const floorDao=Math.round((8 + this.floor*5)*(this.isBossFloor?1.6 :1.0));
const floorMerit=Math.round((14 + this.floor*8)*(this.isBossFloor?1.6 :1.0));
this.bankedStones +=floorStones;
this.bankedDaoExp +=floorDao;
this.bankedMerit +=floorMerit;

this._playSfx("boon");
this._currentOffer=D.rollThreeBoons(this.boonCounts);
this._renderBoonOverlay();
this._screen.querySelector("#rf-boon-overlay").classList.remove("hidden");
},
_rerollBoons() {
if (this.rerollsLeft<=0|| !this.pausedForBoon) return;
this.rerollsLeft -=1;
this._currentOffer=D.rollThreeBoons(this.boonCounts);
this._renderBoonOverlay();
this._playSfx("punch");
},
_renderBoonOverlay() {
const ov=this._screen.querySelector("#rf-boon-overlay");
ov.querySelector("#rf-boon-title").textContent=`✨ VƯỢT TẦNG ${this.floor} — CHỌN 1 CƯỜNG HÓA VÕ ĐẠO / THỂ PHÁCH TIẾN TẦNG ${this.floor + 1}!`;
ov.querySelector("#rf-boon-bank-sub").textContent=`Đã tích lũy: 💎${this.bankedStones.toLocaleString("vi-VN")} • 🏅${this.bankedMerit} • +${this.bankedDaoExp} Lĩnh Ngộ`;
const rrBtn=ov.querySelector("#rf-btn-reroll");
rrBtn.disabled=this.rerollsLeft<=0;
rrBtn.textContent=`🎲 Đổi 3 Thẻ Khác (${this.rerollsLeft})`;

const cardsHost=ov.querySelector("#rf-boon-cards");
cardsHost.innerHTML=(this._currentOffer||[]).map((b,idx)=>{
const rLbl=b.rarity==="supreme"?"👑 CHÍ TÔN" :(b.rarity==="rare"?"✨ HIẾM" :"📜 THƯỜNG");
return `
<button class="rf-boon-card rf-rarity-${b.rarity}" data-bidx="${idx}" style="border-color:${b.color};">
<div class="rf-boon-tag" style="color:${b.color};">${rLbl}</div>
<div class="rf-boon-icon">${b.icon}</div>
<strong class="rf-boon-name" style="color:${b.color};">${b.name}</strong>
<p class="rf-boon-desc">${b.desc}</p>
</button>`;
}).join("");

cardsHost.querySelectorAll(".rf-boon-card").forEach(btn=>{
btn.addEventListener("click",()=>{
const b=this._currentOffer[parseInt(btn.getAttribute("data-bidx"),10)];
if (!b) return;
b.apply(this.boonStats);
this.boonCounts[b.id]=(this.boonCounts[b.id]||0) + 1;
this.activeBoons.push(b);
ov.classList.add("hidden");
this._playSfx("boon");
this._startFloor(this.floor + 1);
});
});
},
_finishRun(voluntaryRetreat=false) {
if (this.finished) return;
this.finished=true;
this.pausedForBoon=false;
this._screen.querySelector("#rf-boon-overlay").classList.add("hidden");
const res=this.sys.recordAndPayRun({
floorsCleared:this.floorsCleared,
reachedFloor:this.floor,
kills:this.totalKills,
bankedStones:this.bankedStones,
bankedDaoExp:this.bankedDaoExp,
bankedMerit:this.bankedMerit,
voluntaryRetreat
});
const ov=this._screen.querySelector("#rf-result-overlay");
ov.querySelector("#rf-res-title").textContent=res.isNewRecord
?`👑 KỶ LỤC MỚI: VƯỢT TẦNG ${this.floorsCleared} NGHỊCH LƯU HÀ!`
:(voluntaryRetreat?`🌊 RÚT LUI AN TOÀN TẠI TẦNG ${this.floor}` :`💥 KẾT THÚC HÀNH TRÌNH TẠI TẦNG ${this.floor}`);
let _deathNote="";
if (!voluntaryRetreat&&this.sys&&this.sys.game&&this.sys.game.aperture&&this.sys.game.player) {
const _gRf=this.sys.game;
const _rfPen=_gRf.aperture.applyDeathCultivationPenalty(_gRf.player);
_deathNote=` 💀 Hết máu tử vong [${_rfPen.penaltyScope}]: ${_rfPen.summary}`;
if (_gRf.ui&&typeof _gRf.ui.addLog==="function") {
_gRf.ui.addLog(`💀 Tử vong tại Tầng ${this.floor} Nghịch Lưu Hà! [${_rfPen.penaltyScope}] ${_rfPen.summary}`,"danger");
}
if (typeof _gRf.autoSaveNow==="function") _gRf.autoSaveNow("combat_death");
}
ov.querySelector("#rf-res-summary").textContent=`Vượt thành công ${this.floorsCleared} tầng (Đấm đá tay không) • Hạ gục ${this.totalKills} đối thủ • ${this.activeBoons.length} cường hóa Võ Đạo.${_deathNote}`;
let _rfBodyNote="";
if (this.floorsCleared>=3&&this.sys&&this.sys.game&&this.sys.game.player&&typeof this.sys.game.player.grantPermanentPureStats==="function") {
const _bAtk=Math.min(6,Math.max(1,Math.floor(this.floorsCleared / 3)));
const _bDef=Math.min(4,Math.floor(this.floorsCleared / 4));
const _bRes=this.sys.game.player.grantPermanentPureStats({atk:_bAtk,def:_bDef});
if (_bRes.changed) {
_rfBodyNote=` • 💪 Tôi Thân Nghịch Lưu: ${_bRes.parts.join(", ")}`;
if (this.sys.game.ui) this.sys.game.ui.addLog(`🌊 [Nghịch Lưu Tôi Thân] Vượt ${this.floorsCleared} tầng nhận vĩnh viễn: ${_bRes.parts.join(", ")}!`,"cultivation");
}
}
ov.querySelector("#rf-res-reward").textContent=res.rewardLine + _rfBodyNote;
ov.classList.remove("hidden");
},
_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {this._lastTs=ts;this._rafId=requestAnimationFrame((nts)=>this._loop(nts));return;}
const rawMs=ts - this._lastTs;
const _stRf=global.vanCoSettings;
const minMs=(_stRf&&typeof _stRf.getFrameIntervalMs==="function")?_stRf.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {this._rafId=requestAnimationFrame((nts)=>this._loop(nts));return;}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stRf&&typeof _stRf.reportFrameTiming==="function") _stRf.reportFrameTiming(rawMs);
if (!this.pausedForBoon&& !this.finished) this._update(dt);
this._render(ts*0.001);
this._hudTick +=dt;
if (this._hudTick>=0.12) {this._hudTick=0;this._syncHud();}
if (this.active) this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
},
_update(dt) {
const pl=this.pl;
const b=this.boonStats;
if (pl.cd1>0) pl.cd1=Math.max(0,pl.cd1 - dt);
if (pl.cd2>0) pl.cd2=Math.max(0,pl.cd2 - dt);
if (pl.cd3>0) pl.cd3=Math.max(0,pl.cd3 - dt);
if (pl.dashCd>0) pl.dashCd=Math.max(0,pl.dashCd - dt);
if (pl.iframe>0) pl.iframe=Math.max(0,pl.iframe - dt);
if (this.globalStunTimer>0) this.globalStunTimer=Math.max(0,this.globalStunTimer - dt);
if (b.regenPctPerSec>0&&pl.hp<pl.maxHp) pl.hp=Math.min(pl.maxHp,pl.hp + pl.maxHp*b.regenPctPerSec*dt);

if (pl.z>0||pl.vz!==0) {
pl.z +=pl.vz*dt;pl.vz -=980*dt;
if (pl.z<=0) {pl.z=0;pl.vz=0;pl.jumpCount=0;}
}

const frozen=(this.globalStunTimer>0);
if (!frozen) {
if (this.surgeActive>0) {
this.surgeActive -=dt;
} else {
this.surgeTimer -=dt;
if (this.surgeTimer<=0) {
this.surgeTimer=Math.max(6,11 - this.floor*0.25);
this.surgeActive=3.2;
this._spawnRiverLog();this._spawnRiverLog();
this._addFloat(this.W*0.5,85,"🌊 HỒNG THỦY CUỒNG LƯU! NHẢY [SPACE] VƯỢT SÓNG!","#4ce6ff");
}
}
}

let onIsland=false;
for (const isl of this.islands) {
const dx=(pl.x - isl.x)/isl.rx;const dy=(pl.y - isl.y)/isl.ry;
if (dx*dx + dy*dy<=1.0) {onIsland=true;break;}
}
pl.isSwimming=(!onIsland&&pl.z<=2);

let mx=0;let my=0;
if (this.keys.KeyW||this.keys.ArrowUp) my -=1;
if (this.keys.KeyS||this.keys.ArrowDown) my +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) mx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) mx +=1;
if (mx===0&&my===0&&this._joy&&this._joy.active&&(Math.abs(this._joy.dx)>0.06||Math.abs(this._joy.dy)>0.06)) {
mx=this._joy.dx;my=this._joy.dy;
}
const effSpd=pl.spd*b.spdMult*(pl.z>6?1.10 :1.0);
pl.isMoving=false;
if (mx!==0||my!==0) {
const l=Math.hypot(mx,my);mx /=l;my /=l;
pl.x +=mx*effSpd*dt;pl.y +=my*effSpd*dt;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"up";
pl.isMoving=true;pl.walkPhase=(pl.walkPhase||0) + dt*10.5;
} else if (this._ptrDown) {
const dx=this._ptrX - pl.x;const dy=this._ptrY - pl.y;const d=Math.hypot(dx,dy);
if (d>26) {
pl.x +=(dx/d)*effSpd*0.92*dt;pl.y +=(dy/d)*effSpd*0.92*dt;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(dx,dy,pl.facing) :"up";
pl.isMoving=true;pl.walkPhase=(pl.walkPhase||0) + dt*10.5;
}
}

// River current push
if (!frozen&&pl.z<=6&& !onIsland&&b.currentResist<1.0) {
const basePush=(44 + Math.min(82,this.floor*5.2) + (this.surgeActive>0?72 :0))*(1 - b.currentResist);
pl.y +=basePush*dt;
}
pl.x=Math.max(32,Math.min(this.W - 32,pl.x));
pl.y=Math.max(44,Math.min(this.H - 34,pl.y));
if (this._ptrDown&&pl.cd1<=0) this._castPunch(this._ptrX,this._ptrY);

// Quyền Phong Hộ Thân (close-range brawler aura)
if (b.auraBrawl>0) {
pl.auraTick -=dt;
if (pl.auraTick<=0) {
pl.auraTick=0.45;
const aRad=74 + b.auraBrawl*14;
const aDmg=Math.round((18 + this.floor*5)*b.dmgMult*b.auraBrawl);
for (const en of this.enemies) {
if (Math.hypot(en.x - pl.x,en.y - pl.y)<=aRad + en.r) {
this._damageEnemy(en,aDmg);
this._knockEnemy(en,Math.atan2(en.y - pl.y,en.x - pl.x),120);
}
}
}
}

if (this.spawnLeft>0) {
this.spawnTimer -=dt;
if (this.spawnTimer<=0) {
this.spawnTimer=Math.max(0.45,1.15 - this.floor*0.04);
this.spawnLeft -=1;
this._spawnRiverBrawler();
if (Math.random()<0.36) this._spawnRiverLog();
}
}

// Floating river logs / icebergs
const eStep=frozen?0.05 :1.0;
for (let i=this.logs.length - 1;i>=0;i--) {
const lg=this.logs[i];
lg.y +=lg.vy*dt*eStep;
if (lg.y>this.H + 35) {this.logs.splice(i,1);continue;}
if (pl.z<14&&Math.abs(pl.x - lg.x)<lg.w*0.5 + pl.r*0.6&&Math.abs(pl.y - lg.y)<lg.h*0.5 + pl.r*0.6) {
this._takePlayerHit(Math.round(12 + this.floor*2.0));
pl.y=Math.min(this.H - 34,pl.y + 34);
}
}

// Update Pure Hand-to-Hand Enemies & Bosses (ZERO Projectiles / ZERO Gu!)
for (let i=this.enemies.length - 1;i>=0;i--) {
const en=this.enemies[i];
if (en.hitFlash>0) en.hitFlash -=dt;
if (en.slowTimer>0) en.slowTimer -=dt;
if (en.stunTimer>0) en.stunTimer -=dt;
if (en.atkCd>0) en.atkCd -=dt;
if (en.heavyCd>0) en.heavyCd -=dt;

// Knockback physics decay
if (en.vx||en.vy) {
en.x=Math.max(28,Math.min(this.W - 28,en.x + (en.vx||0)*dt));
en.y=Math.max(34,Math.min(this.H - 28,en.y + (en.vy||0)*dt));
const drag=Math.max(0,1 - dt*7.5);
en.vx *=drag;en.vy *=drag;
}

if (en.hp<=0) {
this.totalKills +=1;
this.fxRings.push({x:en.x,y:en.y,r:8,maxR:en.isBoss?68 :34,color:en.color,life:0.35,maxLife:0.35});
this.enemies.splice(i,1);
continue;
}
if (frozen||en.stunTimer>0) continue;

const dx=pl.x - en.x;const dy=pl.y - en.y;const d=Math.hypot(dx,dy)||1;
const aim=Math.atan2(dy,dx);
const sNow=en.spd*(en.slowTimer>0?0.48 :1.0);

if (en.isBoss) {
// Boss Telegraphed Heavy Kick Slam (pure melee — jump [SPACE] or dash [G] out!)
if (en.windup) {
en.windup.timer -=dt;
if (en.windup.timer<=0) {
const w=en.windup;
en.windup=null;
this.meleeSwings.push({kind:"enemy_kick",x:en.x,y:en.y,ang:aim,radius:w.rad,arc:Math.PI*2,color:"#ff5252",life:0.28,maxLife:0.28});
this.fxRings.push({x:en.x,y:en.y,r:18,maxR:w.rad,color:"#ff5252",life:0.38,maxLife:0.38});
if (pl.z<22&&Math.hypot(pl.x - en.x,pl.y - en.y)<=w.rad + pl.r) {
this._takePlayerHit(Math.round(en.atk*1.45),en,48);
}
this._playSfx("slam");
}
continue;
}
if (d>en.r + pl.r + 18) {
en.x=Math.max(36,Math.min(this.W - 36,en.x + (dx/d)*sNow*dt));
en.y=Math.max(46,Math.min(this.H - 36,en.y + (dy/d)*sNow*dt));
}
if (en.heavyCd<=0&&d<=120) {
en.heavyCd=Math.max(3.0,4.8 - this.floor*0.1);
en.windup={timer:0.65,maxTimer:0.65,rad:108};
this._addFloat(en.x,en.y - 42,"🦵 TỤ LỰC ĐÁ XOAY!","#ff6b6b");
} else if (d<=en.r + pl.r + 24&&en.atkCd<=0) {
en.atkCd=Math.max(0.55,0.95 - this.floor*0.02);
this.meleeSwings.push({kind:"enemy_punch",x:en.x,y:en.y,ang:aim,radius:58,arc:1.5,color:"#ff8a65",life:0.20,maxLife:0.20});
if (pl.z<18) this._takePlayerHit(en.atk,en,26);
this._playSfx("punch");
}
} else {
// Regular brawlers swim straight in & throw melee punches/kicks!
if (d>en.r + pl.r + 10) {
en.x=Math.max(28,Math.min(this.W - 28,en.x + (dx/d)*sNow*dt));
en.y=Math.max(34,Math.min(this.H - 28,en.y + (dy/d)*sNow*dt));
}
if (d<=en.r + pl.r + 18&&en.atkCd<=0) {
en.atkCd=0.88;
this.meleeSwings.push({kind:"enemy_punch",x:en.x,y:en.y,ang:aim,radius:42,arc:1.3,color:en.color,life:0.18,maxLife:0.18});
if (pl.z<16) this._takePlayerHit(en.atk,en,16);
}
}
}

for (let i=this.meleeSwings.length - 1;i>=0;i--) {this.meleeSwings[i].life -=dt;if (this.meleeSwings[i].life<=0) this.meleeSwings.splice(i,1);}
for (let i=this.fxRings.length - 1;i>=0;i--) {this.fxRings[i].life -=dt;if (this.fxRings[i].life<=0) this.fxRings.splice(i,1);}
for (let i=this.floats.length - 1;i>=0;i--) {this.floats[i].y -=38*dt;this.floats[i].life -=dt;if (this.floats[i].life<=0) this.floats.splice(i,1);}

if (this.spawnLeft<=0&&this.enemies.length===0&& !this.finished) {
this._openBoonSelection();
}
}
});

})(window);

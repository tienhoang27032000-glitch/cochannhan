(function (global) {
"use strict";

class TacticalAutoBattle {
constructor(game) {
this.game=game;
this.enabled=false;
this._castTick=0;
this._supportTick=0;
this._strafeDir=1;
this._strafeTimer=0;
this._statusText="Tắt";
}

toggle(forceState=null) {
const next=(typeof forceState==="boolean")?forceState : !this.enabled;
this.enabled=next;
const g=this.game;
if (!this.enabled&&g&&g.input) {
g.input.up=false;g.input.down=false;g.input.left=false;g.input.right=false;g.input.sprint=false;
}
if (g&&g.ui&&typeof g.ui.addLog==="function") {
g.ui.addLog(
this.enabled
?"🤖 [Tự Đánh Chiến Thuật: BẬT] AI sẽ tự giữ khoảng cách, né vùng đỏ Boss, bơm máu/Chân Nguyên, dùng Cổ Ốc & nhặt Cổ Tài!"
:"🤖 [Tự Đánh Chiến Thuật: TẮT] Đã trả lại toàn quyền điều khiển thủ công.",
"system"
);
}
if (g&&g.combat&&g.player) {
g.combat.spawnFloatingText(g.player.x,g.player.y - 42,this.enabled?"🤖 TỰ ĐÁNH: BẬT" :"🤖 TỰ ĐÁNH: TẮT",this.enabled?"#7ef7c4" :"#b0bec5");
}
this._syncButtons();
return this.enabled;
}

_syncButtons() {
const pcBtn=document.getElementById("btn-battle-autobattle");
if (pcBtn) {
pcBtn.textContent=this.enabled?"🤖 Tự Đánh: BẬT [H]" :"🤖 Tự Đánh: TẮT [H]";
pcBtn.classList.toggle("momentum-btn-ready",this.enabled);
pcBtn.style.borderColor=this.enabled?"#7ef7c4" :"";
pcBtn.style.color=this.enabled?"#7ef7c4" :"";
}
const mobBtn=document.getElementById("m-btn-autobattle");
if (mobBtn) {
mobBtn.classList.toggle("is-active",this.enabled);
const sm=mobBtn.querySelector("small");
if (sm) sm.textContent=this.enabled?"ON" :"AI";
mobBtn.style.borderColor=this.enabled?"#7ef7c4" :"";
}
}

update(dt) {
const g=this.game;
if (!this.enabled|| !g||g.currentScreen!=="battle"||g.isBattlePaused||g.isPermadead) return;
const pl=g.player;const ap=g.aperture;const combat=g.combat;const enemies=g.enemies;const gs=g.guSystem;
if (!pl||pl.hp<=0|| !combat|| !enemies) return;

this._strafeTimer -=dt;
if (this._strafeTimer<=0) {
this._strafeTimer=2.0 + Math.random()*1.8;
this._strafeDir= -this._strafeDir;
}

// 1. Check if player is manually steering via keyboard or mobile joystick
const mobJoy=global.vanCoMobileControls&&global.vanCoMobileControls._joyActive;
const manualInput=Boolean(g._manualKeysHeld||mobJoy);

// 2. Scan active enemies & red boss telegraph danger zones!
const hostiles=[];
if (Array.isArray(enemies.beasts)) {
for (const b of enemies.beasts) {
if (b&& !b.isDead) hostiles.push(b);
}
}
if (Array.isArray(enemies.npcs)) {
for (const n of enemies.npcs) {
if (n&& !n.isDead&&n.isHostile) hostiles.push(n);
}
}

let dangerVecX=0;let dangerVecY=0;let inRedZone=false;
for (const b of hostiles) {
if (!b.telegraphState) continue;
const ts=b.telegraphState;
const dx=pl.x - ts.x;const dy=pl.y - ts.y;
const d=Math.hypot(dx,dy)||1;
if (d<ts.radius + 36) {
inRedZone=true;
dangerVecX +=(dx / d)*2.2;
dangerVecY +=(dy / d)*2.2;
}
}

// Find highest priority target (nearest Boss, else nearest hostile)
let target=null;let bestScore=Infinity;
for (const h of hostiles) {
const d=Math.hypot(h.x - pl.x,h.y - pl.y);
const score=d - (h.isStageBoss?280 :(h.isElite?120 :0));
if (score<bestScore) {bestScore=score;target=h;}
}

// 3. Movement Steering (unless player is manually moving)
let moveX=0;let moveY=0;
if (inRedZone) {
moveX=dangerVecX;moveY=dangerVecY;
this._statusText="Né Sát Chiêu Boss";
if (combat.dashCooldown<=0) {
pl.aimAngle=Math.atan2(moveY,moveX);
combat.performPhantomDash();
}
} else if (target) {
const dx=target.x - pl.x;const dy=target.y - pl.y;
const dist=Math.hypot(dx,dy)||1;
const ux=dx / dist;const uy=dy / dist;
const optMin=target.isStageBoss?210 :160;
const optMax=target.isStageBoss?310 :250;
if (dist<optMin) {
// Kite away + strafe
moveX=-ux + (-uy)*0.55*this._strafeDir;
moveY=-uy + (ux)*0.55*this._strafeDir;
this._statusText="Giữ khoảng cách";
} else if (dist>optMax) {
// Approach target
moveX=ux + (-uy)*0.22*this._strafeDir;
moveY=uy + (ux)*0.22*this._strafeDir;
this._statusText="Áp sát mục tiêu";
} else {
// Orbit strafe
moveX=(-uy)*this._strafeDir;
moveY=(ux)*this._strafeDir;
this._statusText="Giao chiến";
}
} else if (g.map&&Array.isArray(g.map.resourceNodes)) {
// No nearby enemies -> auto-collect uncollected resource nodes!
let nearNode=null;let bestND=Infinity;
for (const nd of g.map.resourceNodes) {
if (!nd||nd.depleted||nd.collected) continue;
const d=Math.hypot(nd.x - pl.x,nd.y - pl.y);
if (d<bestND) {bestND=d;nearNode=nd;}
}
if (nearNode) {
const dx=nearNode.x - pl.x;const dy=nearNode.y - pl.y;
const d=Math.hypot(dx,dy)||1;
if (d>46) {
moveX=dx / d;moveY=dy / d;
this._statusText="Nhặt Cổ Tài";
} else if (typeof g._handleInteractKey==="function") {
g._handleInteractKey();
}
}
}

if (!manualInput&&g.input) {
const ml=Math.hypot(moveX,moveY);
if (ml>0.12) {
const nx=moveX / ml;const ny=moveY / ml;
g.input.left=(nx< -0.28);
g.input.right=(nx>0.28);
g.input.up=(ny< -0.28);
g.input.down=(ny>0.28);
g.input.sprint=(inRedZone||(target&&Math.hypot(target.x - pl.x,target.y - pl.y)>340));
} else {
g.input.up=false;g.input.down=false;g.input.left=false;g.input.right=false;g.input.sprint=false;
}
}

// 4. Survival, Healing, Essence Refill, Overdrive & Gu House Support (every 0.35s)
this._supportTick -=dt;
if (this._supportTick<=0) {
this._supportTick=0.35;
const hpPct=pl.hp / Math.max(1,pl.maxHp);

// Auto-refill Essence using Primeval / Immortal Stones!
if (ap&& !ap.isImmortal) {
if (!Number.isFinite(ap.currentEssence)) ap.currentEssence=0;
if (ap.currentEssence<24&&pl.primevalStones>=1) {
if (typeof ap.absorbPrimevalStonesToFull==="function") {
const aRes=ap.absorbPrimevalStonesToFull(pl);
if (aRes&&aRes.success&&combat) {
combat.spawnFloatingText(pl.x,pl.y - 34,`🤖 +${aRes.restored||0}% Chân Nguyên (-${aRes.stonesUsed||1}💎)`,"#4ce6ff");
}
} else if (typeof ap.absorbPrimevalStone==="function") {
const aRes=ap.absorbPrimevalStone(1);
if (aRes&&aRes.success) pl.primevalStones=Math.max(0,pl.primevalStones - 1);
}
}
} else if (ap&&ap.isImmortal) {
if (ap.immortalEssence&& !Number.isFinite(Number(ap.immortalEssence[ap.rank]))) {
ap.immortalEssence[ap.rank]=0;
}
const curImm=Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0);
if (curImm<0.8&&pl.getItemCount("immortal_stone")>0) {
pl.useItem("immortal_stone");
}
}

// Auto-heal when HP < 52%
if (hpPct<0.52) {
let healedByGu=false;
if (gs) {
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);
if (gu&&gu.isRefined&&(gu.castType==="heal"||gu.type==="defensive")&&combat.getGuCooldownRemaining(gu.instanceId)<=0) {
if (combat.activateGuSlot(i,pl.x,pl.y)) {healedByGu=true;break;}
}
}
}
if (!healedByGu) {
for (const hId of ["hundred_year_ginseng","spirit_herb","ration_meat"]) {
if (pl.getItemCount(hId)>0) {
const r=pl.useItem(hId);
if (r&&r.success) {
combat.spawnFloatingText(pl.x,pl.y - 28,`🤖 ${r.message.slice(0,28)}`,"#5cc995");
break;
}
}
}
}
}

// Auto Overdrive at 100% Momentum!
if (target&&(combat.momentum||0)>=100&&combat.overdriveTimer<=0&&typeof combat.activateBattleOverdrive==="function") {
combat.activateBattleOverdrive();
}

// Auto Board Gu House vs Boss / Low HP + Fire Ultimate & Resonance!
const gh=g.guHouse;
if (gh&&target) {
const cfg=gh.getEquippedConfig();
if (cfg) {
if (!gh.isBoarded&&(target.isStageBoss||target.isElite||hpPct<0.65)&&cfg.state.repairCooldown<=0&&cfg.state.shieldHp>0) {
gh.activateHouseSlot(gh.activeSlotIdx,false);
}
if (gh.isBoarded&&Math.hypot(target.x - pl.x,target.y - pl.y)<460) {
if (cfg.state.ultimateCooldown<=0) gh.triggerUltimate();
else if (gh.resonanceCooldown<=0&&gh.getResonanceInfo().active) gh.triggerHouseResonance();
}
}
}
}

// 5. Auto-Aim & Cast Killer Moves / Offensive Gu Worms (every 0.22s)
this._castTick -=dt;
if (target&&this._castTick<=0) {
this._castTick=0.22;
const dist=Math.hypot(target.x - pl.x,target.y - pl.y);
if (g.input) {
g.input.mouseWorldX=target.x;
g.input.mouseWorldY=target.y;
}
pl.aimAngle=Math.atan2(target.y - pl.y,target.x - pl.x);

if (dist<520&&gs) {
// Try Killer Moves (Z/X/C/V) first when facing Boss/Elite or clusters
let casted=false;
if (target.isStageBoss||target.isElite||hostiles.length>=2) {
for (let k=0;k<4;k++) {
const mv=gs.getEquippedKillerMoveAt(k);
if (!mv||combat.getKillerMoveCooldownRemaining(mv.id)>0) continue;
if (combat.activateKillerMoveSlot(k,target.x,target.y)) {casted=true;break;}
}
}
if (!casted) {
// Prioritize offensive Gu Worms that counter target's Dao Path!
const M=global.VanCoDaoMatrix;
const candidates=[];
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);
if (!gu|| !gu.isRefined||(gu.hunger||0)<=0) continue;
if (gu.castType==="heal"||gu.subType==="cultivation"||gu.subType==="recon") continue;
if (combat.getGuCooldownRemaining(gu.instanceId)>0) continue;
let prio=(gu.rank||1)*10 + (gu.power||0)*0.05;
if (M&&M.evaluateCounterMatchup(gu.path,target,pl).relation==="counter") prio +=80;
candidates.push({slot:i,prio});
}
candidates.sort((a,b)=>b.prio - a.prio);
for (const c of candidates) {
if (combat.activateGuSlot(c.slot,target.x,target.y)) break;
}
}
}
}
}
}

global.TacticalAutoBattle=TacticalAutoBattle;
})(window);

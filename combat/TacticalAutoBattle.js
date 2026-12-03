(function (global) {
"use strict";

class TacticalAutoBattle {
constructor(game) {
this.game=game;
this.enabled=false;
this._castTick=0;
this._supportTick=0;
this._interactTick=0;
this._strafeDir=1;
this._strafeTimer=0;
this._stuckTimer=0;
this._lastCheckX=0;
this._lastCheckY=0;
this._statusText="Tắt";
this._lastBtnLabel="";
}

toggle(forceState=null) {
const next=(typeof forceState==="boolean")?forceState : !this.enabled;
this.enabled=next;
const g=this.game;
if (!this.enabled&&g&&g.input) {
g.input.up=false;g.input.down=false;g.input.left=false;g.input.right=false;g.input.sprint=false;
}
if (this.enabled&&g&&g.player) {
this._lastCheckX=g.player.x;
this._lastCheckY=g.player.y;
this._stuckTimer=0;
}
this._statusText=this.enabled?"Sẵn sàng" :"Tắt";
if (g&&g.ui&&typeof g.ui.addLog==="function") {
g.ui.addLog(
this.enabled
?"🤖 [Tự Đánh Chiến Thuật Pro: BẬT] AI tự giải cơ chế ải, né đạn & vùng đỏ Boss (lấy Né Cực Hạn), đổi Cổ Ốc dự bị, tối ưu Sát Chiêu/Đạo Khắc Chế, nhảy vượt đá & thu hoạch Cổ Tài!"
:"🤖 [Tự Đánh Chiến Thuật: TẮT] Đã trả lại toàn quyền điều khiển thủ công.",
"system"
);
}
if (g&&g.combat&&g.player) {
g.combat.spawnFloatingText(g.player.x,g.player.y - 42,this.enabled?"🤖 TỰ ĐÁNH PRO: BẬT" :"🤖 TỰ ĐÁNH: TẮT",this.enabled?"#7ef7c4" :"#b0bec5");
}
this._syncButtons();
return this.enabled;
}

_syncButtons() {
const pcBtn=document.getElementById("btn-battle-autobattle");
if (pcBtn) {
const lbl=this.enabled?`🤖 Tự Đánh: ${this._statusText||"BẬT"} [H]` :"🤖 Tự Đánh: TẮT [H]";
if (this._lastBtnLabel!==lbl) {
this._lastBtnLabel=lbl;
pcBtn.textContent=lbl;
}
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

_getBestAttackRange(gs,isNoGuStage) {
if (isNoGuStage) return 68;
if (!gs) return 260;
let sumR=0;let cnt=0;
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);
if (!gu|| !gu.isRefined||gu.castType==="heal"||gu.type==="defensive") continue;
const r=Number(gu.range)||280;
sumR +=r;cnt +=1;
}
if (cnt===0) return 260;
return Math.max(150,Math.min(440,Math.round((sumR / cnt)*0.76)));
}

_pickBestTarget(hostiles,pl,stageMgr,sealShieldActive) {
let best=null;let bestScore=Infinity;
const core=stageMgr&&stageMgr.defenseCore;
for (let i=0;i<hostiles.length;i++) {
const h=hostiles[i];
const d=Math.hypot(h.x - pl.x,h.y - pl.y);
let score=d;
if (core) {
const dCore=Math.hypot(h.x - core.x,h.y - core.y);
if (dCore<420) score -=380 - dCore*0.5;
}
if (h.staggeredTimer>0) score -=420; // Burst staggered Boss immediately!
if (h.isStageBoss) {
// If Boss has -70% seal shield active, deprioritize Boss until seals are broken!
score +=sealShieldActive?520 :-340;
} else if (h.isBountyTarget) {
score -=260;
} else if (h.isElite) {
score -=150;
}
// Finish off low-HP enemies cleanly
if (h.maxHp>0&&(h.hp / h.maxHp)<0.28) score -=110;
if (score<bestScore) {bestScore=score;best=h;}
}
return best;
}

_findNearestObjectiveProp(stageMgr,pl) {
if (!stageMgr|| !Array.isArray(stageMgr.props)||stageMgr.props.length===0) return null;
let best=null;let bestD=Infinity;
for (const p of stageMgr.props) {
if (!p||p.activated) continue;
const d=Math.hypot(p.x - pl.x,p.y - pl.y);
if (d<bestD) {bestD=d;best=p;}
}
return best;
}

_findNearestActiveNode(map,pl,preferHighValue=false) {
if (!map|| !Array.isArray(map.resourceNodes)) return null;
let best=null;let bestScore=Infinity;
for (const nd of map.resourceNodes) {
if (!nd||(nd.charges||0)<=0) continue;
const d=Math.hypot(nd.x - pl.x,nd.y - pl.y);
let bonus=0;
if (preferHighValue) {
if (nd.isImmortalVein) bonus=nd.veinTier>=2?520 :360;
else if (nd.isWildGu||nd.isRelicChest) bonus=300;
else if (nd.isHumanQiNode) bonus=220;
}
const sc=d - bonus;
if (sc<bestScore) {bestScore=sc;best=nd;}
}
return best;
}

_triggerInteractNow(g) {
if (this._interactTick>0) return;
this._interactTick=0.35;
if (typeof g._handleInteractKeyInBattle==="function") {
g._handleInteractKeyInBattle();
}
}

update(dt) {
const g=this.game;
if (!this.enabled|| !g||g.currentScreen!=="battle"||g.isBattlePaused||g.isPermadead) return;
const pl=g.player;const ap=g.aperture;const combat=g.combat;const enemies=g.enemies;const gs=g.guSystem;
if (!pl||pl.hp<=0|| !combat|| !enemies) return;

const stage=g.activeStage;
const stageMgr=g.stageManager;
const evMgr=g.eventManager;
const isSpecialFarm=Boolean(stage&&(stage.isSpecialResourceStage||stage.noBoss));
const isNoGuStage=Boolean(stage&&stage.id==="stage_21");
const sealShieldActive=Boolean(stageMgr&&stageMgr.bossSealShieldActive);

if (this._interactTick>0) this._interactTick=Math.max(0,this._interactTick - dt);
this._strafeTimer -=dt;
if (this._strafeTimer<=0) {
this._strafeTimer=1.8 + Math.random()*1.6;
this._strafeDir= -this._strafeDir;
}

const mobJoy=global.vanCoMobileControls&&global.vanCoMobileControls._joyActive;
const manualInput=Boolean(g._manualKeysHeld||mobJoy);

// =========================================================================
// 1. GATHER HOSTILES & MULTI-LAYER THREAT DETECTION (Boss Telegraphs + Projectiles + Hazards)
// =========================================================================
const hostiles=[];
if (Array.isArray(enemies.beasts)) {
for (let i=0;i<enemies.beasts.length;i++) {
const b=enemies.beasts[i];
if (b&& !b.isDead) hostiles.push(b);
}
}
if (Array.isArray(enemies.npcs)) {
for (let i=0;i<enemies.npcs.length;i++) {
const n=enemies.npcs[i];
if (n&& !n.isDead&&n.isHostile) hostiles.push(n);
}
}

let dangerX=0;let dangerY=0;
let urgentDash=false;
let inDanger=false;

// 1A. Boss / Venerable red telegraph zones
for (let i=0;i<hostiles.length;i++) {
const b=hostiles[i];
if (!b.telegraphState) continue;
const ts=b.telegraphState;
const dx=pl.x - ts.x;const dy=pl.y - ts.y;
const d=Math.hypot(dx,dy)||1;
const safeR=(ts.radius||120) + 46;
if (d<safeR) {
inDanger=true;
const weight=2.8 + (1 - d / safeR)*2.0;
dangerX +=(dx / d)*weight;
dangerY +=(dy / d)*weight;
if (ts.timer<0.55||d<safeR*0.68) urgentDash=true;
}
}

// 1B. Incoming enemy projectiles (sidestep perpendicular + trigger Perfect Dodge!)
if (Array.isArray(combat.projectiles)) {
for (let i=0;i<combat.projectiles.length;i++) {
const pr=combat.projectiles[i];
if (!pr||pr.owner==="player") continue;
const toPx=pl.x - pr.x;const toPy=pl.y - pr.y;
const distP=Math.hypot(toPx,toPy);
if (distP>220||distP<1) continue;
const pSpd=Math.hypot(pr.vx||0,pr.vy||0)||1;
const dirX=(pr.vx||0) / pSpd;const dirY=(pr.vy||0) / pSpd;
const forwardDot=toPx*dirX + toPy*dirY;
if (forwardDot< -12) continue; // Already passed player
// Perpendicular distance from projectile ray to player
const cross=dirX*toPy - dirY*toPx;
const perpDist=Math.abs(cross);
const hitBand=(pr.radius||16) + (pl.radius||14) + 22;
if (perpDist<hitBand) {
inDanger=true;
const sideSign=cross>=0?1 :-1;
const dodgeX=(-dirY)*sideSign;
const dodgeY=(dirX)*sideSign;
const w=(1 - distP / 220)*2.4;
dangerX +=dodgeX*w;
dangerY +=dodgeY*w;
if (distP<82) urgentDash=true;
}
}
}

// 1C. Stage hazard zones (avoid slow/harmful zones)
if (stageMgr&&Array.isArray(stageMgr.hazardZones)) {
for (const hz of stageMgr.hazardZones) {
if (!hz||hz.kind==="haste") continue;
const dx=pl.x - hz.x;const dy=pl.y - hz.y;
const d=Math.hypot(dx,dy)||1;
if (d<(hz.radius||100) + 24) {
dangerX +=(dx / d)*1.5;
dangerY +=(dy / d)*1.5;
}
}
}

// 1D. Soft world-edge repulsion so AI never traps itself in a corner
if (g.map) {
const edgePad=240;
if (pl.x<edgePad) dangerX +=1.8;
else if (pl.x>g.map.worldWidth - edgePad) dangerX -=1.8;
if (pl.y<edgePad) dangerY +=1.8;
else if (pl.y>g.map.worldHeight - edgePad) dangerY -=1.8;
}

// =========================================================================
// 2. PRIORITIZE TARGETS, OBJECTIVES, EVENTS & RESOURCE NODES
// =========================================================================
const target=this._pickBestTarget(hostiles,pl,stageMgr,sealShieldActive);
const targetDist=target?Math.hypot(target.x - pl.x,target.y - pl.y) :Infinity;
const objProp=this._findNearestObjectiveProp(stageMgr,pl);
const objPropDist=objProp?Math.hypot(objProp.x - pl.x,objProp.y - pl.y) :Infinity;
const activeEv=(evMgr&&evMgr.activeBattleEvent)?evMgr.activeBattleEvent :null;
const evDist=activeEv?Math.hypot(activeEv.x - pl.x,activeEv.y - pl.y) :Infinity;
const nearNode=this._findNearestActiveNode(g.map,pl,isSpecialFarm);
const nodeDist=nearNode?Math.hypot(nearNode.x - pl.x,nearNode.y - pl.y) :Infinity;

// Always auto-interact if right next to a prop, battle event, or resource node!
if (activeEv&&evDist<=64) {
this._triggerInteractNow(g);
} else if (objProp&&objPropDist<=70) {
this._triggerInteractNow(g);
} else if (nearNode&&nodeDist<=54&&(!inDanger||isSpecialFarm)) {
this._triggerInteractNow(g);
}

// =========================================================================
// 3. SMART TACTICAL STEERING
// =========================================================================
let moveX=0;let moveY=0;
let wantSprint=false;
const hpPct=pl.hp / Math.max(1,pl.maxHp);
const vsPct=(pl.maxVirtualShield||0)>0?((pl.virtualShield||0) / pl.maxVirtualShield) :0;

if (inDanger) {
moveX=dangerX;
moveY=dangerY;
wantSprint=true;
this._statusText="Né Đòn";
if (urgentDash&&combat.dashCooldown<=0&&pl.stamina>=12) {
pl.aimAngle=Math.atan2(moveY,moveX);
combat.performPhantomDash(false);
}
} else if (stageMgr&&stageMgr.activeMechanic&&stageMgr.hazardActiveTimer>0&&(stageMgr.activeMechanic.hazardType==="toxic_mire"||stageMgr.activeMechanic.hazardType==="sand_firestorm")) {
// Move into an activated safe zone during active toxic/sand storm!
const safeProp=(stageMgr.props||[]).find(p=>p&&p.activated&&p.isSafeZone);
if (safeProp&&Math.hypot(safeProp.x - pl.x,safeProp.y - pl.y)>105) {
moveX=safeProp.x - pl.x;moveY=safeProp.y - pl.y;
wantSprint=true;
this._statusText="Tránh Bão";
}
}

if (moveX===0&&moveY===0) {
// Priority A: Break seals while Boss has -70% seal shield OR activate nearby stage objective props!
const shouldChaseObj=Boolean(
objProp&&(
sealShieldActive||
(stageMgr&&stageMgr.activeMechanic&&stageMgr.activeMechanic.mode==="spawner_destroy")||
objPropDist<950||
 !target||targetDist>520
)
);
// Priority B: Special Resource Farm prioritizes high-value nodes unless mob is right on top
const shouldFarmNode=Boolean(
nearNode&&(
(isSpecialFarm&&(!target||targetDist>230||nodeDist<380))||
(!target&& !objProp)
)
);
// Priority C: Grab nearby Battle Event (Cơ Duyên Giữa Trận)
const shouldChaseEvent=Boolean(activeEv&&evDist<820&&(!target|| !target.isStageBoss));

if (shouldChaseObj) {
moveX=objProp.x - pl.x + dangerX*0.35;
moveY=objProp.y - pl.y + dangerY*0.35;
wantSprint=objPropDist>260;
this._statusText=sealShieldActive?"Phá Phong Ấn" :"Làm Nhiệm Vụ";
} else if (shouldChaseEvent) {
moveX=activeEv.x - pl.x;
moveY=activeEv.y - pl.y;
wantSprint=evDist>240;
this._statusText="Nhặt Cơ Duyên";
} else if (shouldFarmNode) {
moveX=nearNode.x - pl.x;
moveY=nearNode.y - pl.y;
wantSprint=nodeDist>240;
this._statusText="Thu Cổ Tài";
} else if (stageMgr&&stageMgr.defenseCore&&Math.hypot(stageMgr.defenseCore.x - pl.x,stageMgr.defenseCore.y - pl.y)>420&&(!target||targetDist>340)) {
// Stay near defense core in defense_hold stages
moveX=stageMgr.defenseCore.x - pl.x;
moveY=stageMgr.defenseCore.y - pl.y;
wantSprint=true;
this._statusText="Thủ Trận Cơ";
} else if (target) {
const dx=target.x - pl.x;const dy=target.y - pl.y;
const dist=Math.hypot(dx,dy)||1;
const ux=dx / dist;const uy=dy / dist;
const idealR=this._getBestAttackRange(gs,isNoGuStage);
const lowSurv=(hpPct<0.45&&vsPct<0.15);
const optMin=isNoGuStage?36 :(target.isStageBoss?(lowSurv?295 :Math.max(195,idealR - 55)) :Math.max(135,idealR - 65));
const optMax=isNoGuStage?62 :(target.isStageBoss?(lowSurv?410 :Math.max(305,idealR + 45)) :Math.max(245,idealR + 45));

if (dist<optMin) {
// Smart kiting + strafing (blended with edge avoidance)
moveX=-ux + (-uy)*0.60*this._strafeDir + dangerX*0.5;
moveY=-uy + (ux)*0.60*this._strafeDir + dangerY*0.5;
wantSprint=Boolean(target.isStageBoss||lowSurv);
this._statusText=lowSurv?"Kite Hồi Giáp" :"Giữ Cự Ly";
} else if (dist>optMax) {
moveX=ux + (-uy)*0.22*this._strafeDir + dangerX*0.35;
moveY=uy + (ux)*0.22*this._strafeDir + dangerY*0.35;
wantSprint=dist>340;
this._statusText=target.isStageBoss?"Đánh Boss" :"Áp Sát";
} else {
moveX=(-uy)*this._strafeDir + dangerX*0.4;
moveY=(ux)*this._strafeDir + dangerY*0.4;
this._statusText=target.isStageBoss?"Đánh Boss" :"Giao Chiến";
}
} else {
this._statusText="Tuần Tra";
}
}

if (!manualInput&&g.input) {
const ml=Math.hypot(moveX,moveY);
if (ml>0.12) {
const nx=moveX / ml;const ny=moveY / ml;
g.input.left=(nx< -0.25);
g.input.right=(nx>0.25);
g.input.up=(ny< -0.25);
g.input.down=(ny>0.25);
g.input.sprint=Boolean(wantSprint&&(pl.stamina||0)>14);
// Auto-jump over rocks if AI detects movement is blocked!
this._stuckTimer +=dt;
if (this._stuckTimer>=0.45) {
const moved=Math.hypot(pl.x - this._lastCheckX,pl.y - this._lastCheckY);
this._lastCheckX=pl.x;
this._lastCheckY=pl.y;
this._stuckTimer=0;
if (moved<14&& !pl.isJumping&&typeof pl.triggerJump==="function") {
pl.triggerJump(g.map);
this._strafeDir= -this._strafeDir;
}
}
} else {
g.input.up=false;g.input.down=false;g.input.left=false;g.input.right=false;g.input.sprint=false;
this._stuckTimer=0;
}
}

// =========================================================================
// 4. SMART SURVIVAL, ESSENCE, GU HOUSE ROTATION, BEAST ARMY & OVERDRIVE (0.30s)
// =========================================================================
this._supportTick -=dt;
if (this._supportTick<=0) {
this._supportTick=0.30;
this._syncButtons();

// 4A. Auto-refill Essence
if (ap&& !ap.isImmortal) {
if (!Number.isFinite(ap.currentEssence)) ap.currentEssence=0;
if (ap.currentEssence<28&&pl.primevalStones>=1) {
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
const immFloor=(target&&(target.isStageBoss||target.isVenerable))?2.5 :1.2;
if (curImm<immFloor&&pl.getItemCount("immortal_stone")>0) {
pl.useItem("immortal_stone");
}
}

// 4B. Proactive Defensive Gu when Virtual Shield low vs Boss/Elite, or Heal Gu when HP < 58%
if (!isNoGuStage&&gs) {
if (hpPct<0.62||(target&&(target.isStageBoss||target.isElite)&&vsPct<0.25)) {
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);
if (!gu|| !gu.isRefined||combat.getGuCooldownRemaining(gu.instanceId)>0) continue;
const wantHeal=(hpPct<0.62&&gu.castType==="heal");
const wantDef=((hpPct<0.68||vsPct<0.25)&&gu.type==="defensive");
if (wantHeal||wantDef) {
if (combat.activateGuSlot(i,pl.x,pl.y)) break;
}
}
}
}

// 4C. Tiered Consumable Healing (save 100-year ginseng for real emergencies!)
if (hpPct<0.55) {
const healOrder=hpPct<0.38
?["hundred_year_ginseng","spirit_herb","ration_meat"]
:["spirit_herb","ration_meat","hundred_year_ginseng"];
for (const hId of healOrder) {
if (pl.getItemCount(hId)>0) {
const r=pl.useItem(hId);
if (r&&r.success) {
combat.spawnFloatingText(pl.x,pl.y - 28,`🤖 ${r.message.slice(0,28)}`,"#5cc995");
break;
}
}
}
}

// 4D. Smart Overdrive: save 100% Momentum for Bosses, Elites, or clusters >= 3!
if (target&&(combat.momentum||0)>=100&&combat.overdriveTimer<=0&&typeof combat.activateBattleOverdrive==="function") {
if (target.isStageBoss||target.isElite||hostiles.length>=3) {
combat.activateBattleOverdrive();
}
}

// 4E. Smart Gu House Boarding, Reserve Switching, Ultimate & Resonance!
const gh=g.guHouse;
if (gh&& !isNoGuStage&&target) {
const activeCfg=gh.getEquippedConfig();
const needHouse=Boolean(target.isStageBoss||target.isElite||hpPct<0.68||vsPct<0.20);
if (needHouse) {
// If not boarded OR active Gu House shield is depleted, pick best healthy house slot!
const activeHealthy=Boolean(activeCfg&&activeCfg.state&&activeCfg.state.repairCooldown<=0&&activeCfg.state.shieldHp>0);
if (!gh.isBoarded|| !activeHealthy) {
let bestSlot=-1;let bestSh=0;
for (let hi=0;hi<3;hi++) {
const sc=gh.getSlotConfig(hi);
if (sc&&sc.state&&sc.state.repairCooldown<=0&&sc.state.shieldHp>bestSh) {
bestSh=sc.state.shieldHp;bestSlot=hi;
}
}
if (bestSlot>=0&&(bestSlot!==gh.activeSlotIdx|| !gh.isBoarded)) {
gh.activateHouseSlot(bestSlot,false);
}
}
}
const curCfg=gh.getEquippedConfig();
if (gh.isBoarded&&curCfg&&targetDist<520) {
if (curCfg.state&&curCfg.state.ultimateCooldown<=0) {
gh.triggerUltimate();
} else if (gh.resonanceCooldown<=0&&typeof gh.getResonanceInfo==="function"&&gh.getResonanceInfo().active) {
gh.triggerHouseResonance();
}
}
}

// 4F. Smart Beast Army Formation switching!
const ba=g.beastArmy;
if (ba&&Array.isArray(ba.activeUnits)&&ba.activeUnits.length>0&&typeof ba.setFormation==="function") {
const desiredForm=hpPct<0.48?"guard" :((target&&target.isStageBoss)?"assault" :(hostiles.length>=4?"scatter" :"assault"));
if (ba.formation!==desiredForm) {
ba.setFormation(desiredForm,false);
}
}
}

// =========================================================================
// 5. SMART AIMING & SKILL ROTATION (every 0.18s)
// =========================================================================
this._castTick -=dt;
if (target&&this._castTick<=0) {
this._castTick=0.18;
const dist=Math.hypot(target.x - pl.x,target.y - pl.y);
// Slight lead prediction for moving enemies
const leadT=Math.min(0.28,dist / 780);
const aimX=target.x + (target.vx||0)*leadT;
const aimY=target.y + (target.vy||0)*leadT;
if (g.input) {
g.input.mouseWorldX=aimX;
g.input.mouseWorldY=aimY;
}
pl.aimAngle=Math.atan2(aimY - pl.y,aimX - pl.x);

if (isNoGuStage) {
if (dist<=135) {
combat.activateKillerMoveSlot(0,aimX,aimY);
combat.activateGuSlot(0,aimX,aimY);
}
return;
}

if (dist<560&&gs) {
const M=global.VanCoDaoMatrix;
// Count enemies clustered near target for smart AoE/Killer Move decisions
let clusterCnt=0;
for (let i=0;i<hostiles.length;i++) {
if (Math.hypot(hostiles[i].x - target.x,hostiles[i].y - target.y)<=190) clusterCnt +=1;
}

let casted=false;
const worthKiller=Boolean(
(target.isStageBoss&& !sealShieldActive)||
target.staggeredTimer>0||
target.isElite||
clusterCnt>=2
);
if (worthKiller) {
const kmCands=[];
for (let k=0;k<4;k++) {
const mv=gs.getEquippedKillerMoveAt(k);
if (!mv||combat.getKillerMoveCooldownRemaining(mv.id)>0) continue;
if (typeof gs.validateKillerMoveComponents==="function"&& !gs.validateKillerMoveComponents(mv).valid) continue;
let prio=(mv.moveRank||1)*25 + (mv.power||0)*0.02;
if (M&&mv.path) {
const rel=M.evaluateCounterMatchup(mv.path,target,pl).relation;
if (rel==="counter") prio +=120;
else if (rel==="countered") prio -=45;
}
kmCands.push({slot:k,prio});
}
kmCands.sort((a,b)=>b.prio - a.prio);
for (const c of kmCands) {
if (combat.activateKillerMoveSlot(c.slot,aimX,aimY)) {casted=true;break;}
}
}

if (!casted) {
const candidates=[];
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);
if (!gu|| !gu.isRefined) continue;
if (!(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu")&&(gu.hunger||0)<=0) continue;
if (gu.castType==="heal"||gu.subType==="cultivation"||gu.subType==="recon") continue;
if (gu.type==="defensive"&&hpPct>0.72&&vsPct>0.35) continue;
if (combat.getGuCooldownRemaining(gu.instanceId)>0) continue;
const gRange=Number(gu.range)||300;
if (gu.type==="offensive"&&dist>gRange + 95) continue;
let prio=(gu.rank||1)*14 + (gu.power||0)*0.04;
if (gu.type==="movement"&&dist>300) prio +=40;
if (M&&gu.path) {
const rel=M.evaluateCounterMatchup(gu.path,target,pl).relation;
if (rel==="counter") prio +=95;
else if (rel==="countered") prio -=30;
}
candidates.push({slot:i,prio});
}
candidates.sort((a,b)=>b.prio - a.prio);
for (const c of candidates) {
if (combat.activateGuSlot(c.slot,aimX,aimY)) break;
}
}
}
}
}
}

global.TacticalAutoBattle=TacticalAutoBattle;
})(window);

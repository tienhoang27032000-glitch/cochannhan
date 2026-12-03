(function (global) {
"use strict";
class CombatSystem {
constructor() {
this.game=null;
this.aperture=null;
this.player=null;
this.map=null;
this.guSystem=null;
this.enemies=null;
this.ui=null;
this.guCooldowns={};
this.killerCooldowns={};
this.dashCooldown=0;
this.projectiles=[];
this.aoeEffects=[];
this.groundZones=[];
this.fallingStrikes=[];
this.orbiters=[];
this.beastPhantoms=[];
this.summons=[];
this.beams=[];
this.lightningArcs=[];
this.afterimages=[];
this.particles=[];
this.castSigils=[];
this.killerCutin=null;
this.floatingTexts=[];
this.comboCount=0;
this.comboTimer=0;
this.maxComboReached=0;
this.screenShakeTime=0;
this.screenShakeMagnitude=0;
this.iframeTimer=0;
this.momentum=0;
this.maxMomentum=100;
this.overdriveTimer=0;
this.guaranteedNextCrit=false;
this._inReaction=false;
this._fxFrameId=0;
this._fxBurstThisFrame=0;
this._fxTextThisFrame=0;
this._iconSpriteCache=new Map();
this.stageBlessings=[];
this._boundExtraControls=false;
this._castingKillerMove=false;
this.damageCalculator=global.DamageCalculator?new global.DamageCalculator(this) :null;
this.skillSystem=global.SkillSystem?new global.SkillSystem(this) :null;
this.buffSystem=global.BuffSystem?new global.BuffSystem(this) :null;
}
init(systems) {
this.game=systems.game||null;
this.aperture=systems.aperture||null;
this.player=systems.player||null;
this.map=systems.map||null;
this.guSystem=systems.guSystem||null;
this.enemies=systems.enemies||null;
this.ui=systems.ui||null;
this._bindAdvancedCombatInputs();
this._hookPlayerReflectAndIframe();
}
attachExplorerBridge(explorer,mode="five_regions") {
if (!this._savedBattleEnemies&&this.enemies&& !this.enemies._isExplorerProxy) {
this._savedBattleEnemies=this.enemies;
}
if (!this._savedBattleMap&&this.map&& !this.map._isExplorerProxy) {
this._savedBattleMap=this.map;
}
this._explorerRef=explorer;
this._explorerMode=mode;
this.projectiles=[];
this.aoeEffects=[];
this.groundZones=[];
this.fallingStrikes=[];
this.orbiters=[];
this.beastPhantoms=[];
this.summons=[];
this.beams=[];
this.lightningArcs=[];
this.afterimages=[];
this.particles=[];
this.castSigils=[];
this.killerCutin=null;
this.floatingTexts=[];
this._explorerTargetCache=new Map();

const self=this;
const buildProxyTargets=()=>{
const ex=self._explorerRef;
if (!ex|| !ex.active) return [];
const out=[];
const seen=new Set();
const wrap=(key,raw,kind,x,y,radius,hp,maxHp,rank,isBoss=false)=>{
if (!raw||hp<=0) return;
seen.add(key);
let w=self._explorerTargetCache.get(key);
if (!w) {
w={
id:key,
entityType:"beast",
_raw:raw,
_kind:kind,
x,y,radius:Math.max(12,radius||16),
hp,maxHp:Math.max(1,maxHp||hp),
rank:rank||1,
isBoss:Boolean(isBoss),
isElite:Boolean(isBoss),
isVenerable:false,
isDead:false,
path:raw.daoPath||raw.path||"Thổ Đạo",
def:raw.def||0
};
self._explorerTargetCache.set(key,w);
} else {
w._raw=raw;
w.x=x;w.y=y;w.radius=Math.max(12,radius||16);
w.hp=hp;w.maxHp=Math.max(1,maxHp||hp);
w.rank=rank||1;
w.isDead=Boolean(hp<=0||raw.destroyed);
}
out.push(w);
};
if (self._explorerMode==="five_regions") {
if (ex.encounters&&Array.isArray(ex.encounters.roamers)) {
for (let i=0;i<ex.encounters.roamers.length;i++) {
const rm=ex.encounters.roamers[i];
if (rm&&rm.hp>0) {
const k=rm.id||`rm_${i}_${Math.round(rm.homeX||0)}`;
wrap(k,rm,"roamer",rm.x,rm.y,rm.r||16,rm.hp,rm.maxHp,rm.rank||1,rm.kind==="demonic");
}
}
}
if (ex.encounters&&typeof ex.encounters.getAnomaliesNearRect==="function"&&ex.pl) {
const anoms=ex.encounters.getAnomaliesNearRect(ex.pl.x - 1400,ex.pl.y - 1400,ex.pl.x + 1400,ex.pl.y + 1400);
for (let i=0;i<anoms.length;i++) {
const an=anoms[i];
if (an&&an.kind==="meteorite"&&an.hp>0) {
wrap(an.id||`met_${Math.round(an.x)}_${Math.round(an.y)}`,an,"meteorite",an.x,an.y,an.radius||26,an.hp,an.maxHp,1,false);
}
}
}
if (ex.siege&&ex.siege.isActive()&&ex.siege.active&&Array.isArray(ex.siege.active.raiders)) {
const rds=ex.siege.active.raiders;
for (let i=0;i<rds.length;i++) {
const rd=rds[i];
if (rd&&rd.hp>0) {
const k=rd.id||`rd_${i}_${Math.round(rd.maxHp||0)}`;
wrap(k,rd,"raider",rd.x,rd.y,rd.r||16,rd.hp,rd.maxHp,rd.rank||1,Boolean(rd.isBoss));
}
}
}
} else if (self._explorerMode==="blessed_land") {
if (ex.calamity&&ex.calamity.isActive()&&ex.calamity.active&&Array.isArray(ex.calamity.active.eyes)) {
const eyes=ex.calamity.active.eyes;
const pRank=(self.aperture&&self.aperture.rank)?self.aperture.rank :6;
for (let i=0;i<eyes.length;i++) {
const eye=eyes[i];
if (eye&& !eye.destroyed&&eye.hp>0) {
wrap(eye.id||`eye_${i}`,eye,"calamity_eye",eye.x,eye.y,eye.radius||32,eye.hp,eye.maxHp,pRank,true);
}
}
}
}
for (const k of Array.from(self._explorerTargetCache.keys())) {
if (!seen.has(k)) self._explorerTargetCache.delete(k);
}
return out;
};

this.enemies={
_isExplorerProxy:true,
beasts:[],
npcs:[],
syncTargets() {
this.beasts=buildProxyTargets();
},
getHostileTargetsInRadius(x,y,radius) {
const arr=this.beasts||[];
const res=[];
for (let i=0;i<arr.length;i++) {
const t=arr[i];
if (!t||t.isDead) continue;
if (Math.hypot(t.x - x,t.y - y)<=radius + (t.radius||16)) res.push(t);
}
return res;
},
findCollidingHostile(x,y,radius,excludeSet) {
const arr=this.beasts||[];
for (let i=0;i<arr.length;i++) {
const t=arr[i];
if (!t||t.isDead||(excludeSet&&excludeSet.has(t.id))) continue;
if (Math.hypot(t.x - x,t.y - y)<=radius + (t.radius||16)) return t;
}
return null;
},
damageEntity(target,rawDmg,player,combat,ignoreDef) {
const ex=self._explorerRef;
if (!ex|| !target|| !target._raw||target.isDead) return 0;
const dmg=Math.max(1,Math.round(rawDmg||0));
const raw=target._raw;
if (target._kind==="roamer"&&ex.encounters&&typeof ex.encounters.damageRoamer==="function") {
const dealt=ex.encounters.damageRoamer(raw,dmg,null,Boolean(ignoreDef),true);
target.hp=Math.max(0,raw.hp||0);
target.isDead=(target.hp<=0);
return typeof dealt==="number"?dealt :dmg;
}
if (target._kind==="meteorite"&&ex.encounters&&typeof ex.encounters.damageAnomaly==="function") {
ex.encounters.damageAnomaly(raw,dmg);
target.hp=Math.max(0,raw.hp||0);
target.isDead=(target.hp<=0);
return dmg;
}
if (target._kind==="raider"&&ex.siege&&typeof ex.siege.damageRaider==="function") {
ex.siege.damageRaider(raw,dmg);
target.hp=Math.max(0,raw.hp||0);
target.isDead=(target.hp<=0);
return dmg;
}
if (target._kind==="calamity_eye"&&ex.calamity&&typeof ex.calamity._damageEye==="function") {
ex.calamity._damageEye(raw,dmg);
target.hp=Math.max(0,raw.hp||0);
target.isDead=Boolean(raw.destroyed||target.hp<=0);
return dmg;
}
return 0;
}
};
this.map={
_isExplorerProxy:true,
camera:{x:0,y:0,width:1280,height:720,zoom:1.0},
isWalkable(x,y) {
const ex=self._explorerRef;
if (!ex) return true;
if (self._explorerMode==="blessed_land"&&typeof ex._isInsideBoundary==="function") {
return ex._isInsideBoundary(x,y);
}
return true;
},
damageRocksInRadius(x,y,rad,dmg) {
const ex=self._explorerRef;
if (!ex) return;
if (self._explorerMode==="five_regions"&&typeof ex._damagePropsInRadius==="function") {
ex._damagePropsInRadius(x,y,rad,dmg,null,true);
} else if (self._explorerMode==="blessed_land"&&typeof ex._damageBlessedPropsInRadius==="function") {
ex._damageBlessedPropsInRadius(x,y,rad,dmg,true);
}
}
};
}
detachExplorerBridge() {
if (this._savedBattleEnemies) {
this.enemies=this._savedBattleEnemies;
this._savedBattleEnemies=null;
}
if (this._savedBattleMap) {
this.map=this._savedBattleMap;
this._savedBattleMap=null;
}
this._explorerRef=null;
this._explorerMode=null;
if (this._explorerTargetCache) this._explorerTargetCache.clear();
this.projectiles=[];
this.aoeEffects=[];
this.groundZones=[];
this.fallingStrikes=[];
this.orbiters=[];
this.beastPhantoms=[];
this.summons=[];
this.beams=[];
this.lightningArcs=[];
this.afterimages=[];
this.particles=[];
this.castSigils=[];
this.killerCutin=null;
this.floatingTexts=[];
}
syncExplorerFrame(dt,camX,camY,viewW,viewH,zoom) {
const ex=this._explorerRef;
if (!ex|| !ex.active|| !this.player) return;
const prevX=ex.pl.x;const prevY=ex.pl.y;
this.player.x=prevX;
this.player.y=prevY;
if (this.map&&this.map._isExplorerProxy) {
this.map.camera.x=camX;
this.map.camera.y=camY;
this.map.camera.width=viewW;
this.map.camera.height=viewH;
this.map.camera.zoom=zoom||1.0;
}
if (this.enemies&&this.enemies._isExplorerProxy) {
this.enemies.syncTargets();
}
if (this.enemies&&this.enemies._isExplorerProxy&&Array.isArray(this.enemies.beasts)) {
for (let i=0;i<this.enemies.beasts.length;i++) {
const w=this.enemies.beasts[i];
if (w&&w._raw) {
w._raw.x=w.x;w._raw.y=w.y;
if (w.hitFlashTimer>0) w._raw.hitFlash=Math.max(w._raw.hitFlash||0,w.hitFlashTimer);
}
}
}
this.update(dt);
if (this.screenShakeTime>0) {
this.screenShakeTime=Math.max(0,this.screenShakeTime - dt);
if (this.screenShakeTime<=0) this.screenShakeMagnitude=0;
}
if (this.player.x!==prevX||this.player.y!==prevY) {
if (this._explorerMode==="blessed_land"&&ex.halfExtent) {
const lim=ex.halfExtent - 28;
ex.pl.x=Math.max(-lim,Math.min(lim,this.player.x));
ex.pl.y=Math.max(-lim,Math.min(lim,this.player.y));
} else {
ex.pl.x=this.player.x;
ex.pl.y=this.player.y;
}
}
}
reset() {
this.guCooldowns={};
this.killerCooldowns={};
this.dashCooldown=0;
this.projectiles=[];
this.aoeEffects=[];
this.groundZones=[];
this.fallingStrikes=[];
this.orbiters=[];
this.beastPhantoms=[];
this.summons=[];
this.beams=[];
this.lightningArcs=[];
this.afterimages=[];
this.particles=[];
this.castSigils=[];
this.killerCutin=null;
this.floatingTexts=[];
this.comboCount=0;
this.comboTimer=0;
this.screenShakeTime=0;
this.screenShakeMagnitude=0;
this.iframeTimer=0;
this.momentum=0;
this.overdriveTimer=0;
this.guaranteedNextCrit=false;
this.stageBlessings=[];
}
_bindAdvancedCombatInputs() {
if (this._boundExtraControls) return;
this._boundExtraControls=true;
window.addEventListener("keydown",(e)=>{
const tag=document.activeElement?document.activeElement.tagName.toLowerCase() :"";
if (tag==="input"||tag==="select"||tag==="textarea") return;
const _st=global.vanCoSettings;
if (_st&&(_st.isListeningKey()||_st.isOpen())) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
if (this.game&&this.game.currentScreen==="battle"&& !e.repeat) {
const isJump=_st?_st.isActionKey("jump",e.code) :(e.code==="Space");
if (isJump) {
e.preventDefault();
if (this.player&&typeof this.player.triggerJump==="function") {
const jRes=this.player.triggerJump(this.map);
if (jRes&&jRes.jumped) {
if (global.vanCoSfx) global.vanCoSfx.play("jump");
} else if (jRes&&jRes.blockedBySwim) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.spawnFloatingText(this.player.x,this.player.y - 28,"🏊 Đang bơi không thể nhảy!","#4ce6ff");
}
}
}
return;
}
const isDash=_st?_st.isActionKey("dash",e.code) :(e.code==="KeyG");
if (isDash) {
e.preventDefault();
this.performPhantomDash();
return;
}
const isOverdrive=_st?_st.isActionKey("overdrive",e.code) :(e.code==="KeyB");
if (isOverdrive) {
e.preventDefault();
this.activateBattleOverdrive();
return;
}
if (e.code==="KeyY"&&this.game&&this.game.guHouse&&typeof this.game.guHouse.triggerHouseResonance==="function") {
e.preventDefault();
this.game.guHouse.triggerHouseResonance();
return;
}
if (e.code==="KeyH"&&this.game&&this.game.autoBattle&&typeof this.game.autoBattle.toggle==="function") {
e.preventDefault();
this.game.autoBattle.toggle();
return;
}
}
});
window.addEventListener("contextmenu",(e)=>{
if (this.game&&this.game.currentScreen==="battle") {
e.preventDefault();
this.performPhantomDash(true);
}
});
}
_hookPlayerReflectAndIframe() {
if (!this.player||this.player._combatHooked) return;
this.player._combatHooked=true;
const origTakeDamage=this.player.takeDamage.bind(this.player);
this.player.takeDamage=(rawDamage,sourceName="Đòn tấn công",attackerRank=null,attackerRef=null)=>{
if (this.iframeTimer>0&& !sourceName.includes("Khiếu Bích")) {
this.spawnFloatingText(this.player.x,this.player.y - 24,"Tàn Ảnh Né Tránh!","#6ce6b8");
return {damageTaken:0,isDead:false,dodged:true,source:sourceName};
}
if (this.game&&this.game.guHouse&&this.game.guHouse.isBoarded&&this.game.guHouse.shieldHp>0) {
const abs=this.game.guHouse.absorbIncomingDamage(rawDamage,sourceName);
if (abs.absorbed>0) {
if (abs.remaining<=0) {
this.spawnFloatingText(this.player.x,this.player.y - 34,`🏛️ Hộ Thuẫn -${abs.absorbed}`,"#7ef7f0");
return {damageTaken:0,isDead:false,absorbedByHouse:abs.absorbed,source:sourceName};
}
rawDamage=abs.remaining;
}
}
const activeDefBuff=this.player.activeBuffs.find(
b=>b.statMods&&(b.statMods.def>0||b.shieldHp>0)
);
const res=origTakeDamage(rawDamage,sourceName,attackerRank,attackerRef);
if (res.blocked) {
const nowMs=performance.now();
if (!this._lastRealmBlockTextAt||nowMs - this._lastRealmBlockTextAt>450) {
this._lastRealmBlockTextAt=nowMs;
const label=res.blockLabel||"🛡️ Hộ Thể Cảnh Giới (0)";
this.spawnFloatingText(this.player.x,this.player.y - 24,label,label.includes("👑")?"#ffd700" :"#7ef7f0");
}
return res;
}
if (activeDefBuff&&this.enemies&& !sourceName.includes("Khiếu Bích")) {
const playerRank=this.aperture?this.aperture.rank :1;
const reflectDmg=Math.max(3,Math.round(activeDefBuff.statMods.def*0.85));
const nearTargets=this.enemies.getHostileTargetsInRadius(this.player.x,this.player.y,105);
for (const t of nearTargets) {
const sup=this._calculateRankSuppression(playerRank,t.rank||1,t);
if (sup.blocked) continue;
const dealt=this.enemies.damageEntity(t,Math.round(reflectDmg*sup.multiplier),this.player,this);
if (dealt>0) {
this.spawnFloatingText(t.x,t.y - 22,`Phản Chấn -${dealt}`,"#e0be77");
}
}
this._spawnParticleBurst(this.player.x,this.player.y,"#e0be77",6);
}
return res;
};
}
performPhantomDash(towardCursor=false) {
if (!this.player||this.player.hp<=0) return false;
if (this.game&&(this.game.isBattlePaused||this.game.isPermadead)) return false;
if (this.dashCooldown>0) return false;
if (this.player.stamina<12) {
this.spawnFloatingText(this.player.x,this.player.y - 22,"Thiếu Thể Lực!","#ff9f43");
return false;
}
this.player.stamina=Math.max(0,this.player.stamina - 12);
const _dashRoleB=(this.guSystem&&typeof this.guSystem.getRolePassiveBonuses==="function")?this.guSystem.getRolePassiveBonuses() :null;
this.dashCooldown=Number(Math.max(0.55,1.45*(1 - (_dashRoleB?(_dashRoleB.dashCdReducePct||0) :0))).toFixed(2));
this.iframeTimer=0.40;
if (global.VanCoPassiveSystem&&this.player&&typeof this.player.restoreVirtualShield==="function") {
const _dpp=global.VanCoPassiveSystem.getPathPassive(this.player.mainPath);
if (_dpp&&_dpp.dashShieldPct>0&&(this.player.maxVirtualShield||0)>0) {
const _dsG=this.player.restoreVirtualShield(Math.round(this.player.maxVirtualShield*_dpp.dashShieldPct));
if (_dsG>0) this.spawnFloatingText(this.player.x,this.player.y - 34,`🔷 +${Math.round(_dsG)} Giáp Ảo`,"#4ce6ff");
}
}
let angle=this.player.aimAngle;
if (!towardCursor&&this.game&&this.game.input) {
const inp=this.game.input;
if (Math.abs(inp.analogX||0)>0.05||Math.abs(inp.analogY||0)>0.05) {
angle=Math.atan2(inp.analogY,inp.analogX);
} else {
const mx=(inp.right?1 :0) - (inp.left?1 :0);
const my=(inp.down?1 :0) - (inp.up?1 :0);
if (mx!==0||my!==0) {
angle=Math.atan2(my,mx);
}
}
}
let isPerfectDodge=false;
for (let i=0;i<this.projectiles.length;i++) {
const pr=this.projectiles[i];
if (pr.owner!=="player"&&Math.hypot(pr.x - this.player.x,pr.y - this.player.y)<=84) {
isPerfectDodge=true;
break;
}
}
if (!isPerfectDodge&&this.enemies&&Array.isArray(this.enemies.beasts)) {
for (let i=0;i<this.enemies.beasts.length;i++) {
const b=this.enemies.beasts[i];
if (!b.isDead&&b.telegraphState&&Math.hypot(b.telegraphState.x - this.player.x,b.telegraphState.y - this.player.y)<=b.telegraphState.radius + 22) {
isPerfectDodge=true;
break;
}
}
}
this._dashPlayerAlongAngle(angle,155,isPerfectDodge?"#ffd700" :"#6ce6b8");
if (isPerfectDodge) {
this.iframeTimer=0.72;
this.guaranteedNextCrit=true;
this.addMomentum(25);
this.player.addBuff({
id:"buff_perfect_dodge_counter",
name:"Thiên Cơ Phản Kích",
icon:"⚡",
duration:4.0,
statMods:{atk:Math.max(8,Math.round(this.player.atk*0.35))},
visualColor:"#ffd700"
});
if (global.vanCoSfx) global.vanCoSfx.play("reaction");
for (const k of Object.keys(this.guCooldowns)) {
this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - 2.0);
}
if (this.aperture) {
if (!this.aperture.isImmortal) {
this.aperture.currentEssence=Math.min(this.aperture.aptitude.maxSeaPercent,this.aperture.currentEssence + 12);
} else {
const r=this.aperture.rank||6;
this.aperture.immortalEssence[r]=Number(((this.aperture.immortalEssence[r]||0) + 1.2).toFixed(2));
}
}
this.triggerScreenShake(5,0.16);
this._spawnParticleBurst(this.player.x,this.player.y,"#ffd700",16);
this.spawnFloatingText(this.player.x,this.player.y - 34,"⚡ NÉ TRÁNH CỰC HẠN! (+Chân Nguyên & Bạo Kích)","#ffd700");
} else {
this.spawnFloatingText(this.player.x,this.player.y - 26,"Phá Không Thân Pháp!","#6ce6b8");
}
return true;
}
_dashPlayerAlongAngle(angle,dashDist=145,trailColor="#6ce6b8") {
const steps=6;
const stepX=(Math.cos(angle)*dashDist) / steps;
const stepY=(Math.sin(angle)*dashDist) / steps;
for (let i=1;i<=steps;i++) {
if (this.afterimages.length>=10) this.afterimages.shift();
this.afterimages.push({
x:this.player.x,
y:this.player.y,
facing:this.player.facing,
color:trailColor,
alpha:0.65 - i*0.08,
life:0.26 + i*0.04
});
const nx=this.player.x + stepX;
const ny=this.player.y + stepY;
if (!this.map||this.map.isWalkable(nx,ny,this.player.radius,28)) {
this.player.x=nx;
this.player.y=ny;
} else {
break;
}
}
this._spawnParticleBurst(this.player.x,this.player.y,trailColor,12);
}
getGuCooldownRemaining(instanceId) {
if (!instanceId) return 0;
return Math.max(0,this.guCooldowns[instanceId]||0);
}
getKillerMoveCooldownRemaining(moveId) {
if (!moveId) return 0;
return Math.max(0,this.killerCooldowns[moveId]||0);
}
_rollCriticalAndComboDamage(baseDamage,extraCrit=0) {return this.damageCalculator.rollCriticalAndCombo(baseDamage,extraCrit);}
_calculateRankSuppression(skillRank=1,targetRank=1,target=null) {return this.damageCalculator.calculateRankSuppression(skillRank,targetRank,target);}
addMomentum(amount=4) {
if (this.overdriveTimer>0) return;
this.momentum=Math.min(this.maxMomentum,Number((this.momentum + amount).toFixed(1)));
}
activateBattleOverdrive() {
if (!this.player||this.player.hp<=0) return false;
if (this.momentum<100||this.overdriveTimer>0) return false;
this.momentum=0;
this.overdriveTimer=10.0;
this.player.addBuff({
id:"battle_overdrive_dao",
name:"🔥 Đạo Ngân Bộc Phát",
icon:"🔥",
duration:10.0,
statMods:{
atk:Math.max(15,Math.round(this.player.atk*0.35)),
spdMult:1.24
},
visualColor:"#ffd700"
});
for (const k of Object.keys(this.guCooldowns)) this.guCooldowns[k]=0;
this.triggerScreenShake(8,0.25);
this._spawnParticleBurst(this.player.x,this.player.y,"#ffd700",24);
this.spawnFloatingText(this.player.x,this.player.y - 42,"🔥 CHIẾN Ý BỘC PHÁT — VẠN CỔ ĐỒNG MINH (10s)!","#ffd700");
if (this.ui) {
this.ui.addLog("🔥 Kích hoạt 【Chiến Ý Bộc Phát】 (10s): +35% Công Kích, +24% Tốc Độ, Xóa Hồi Chiêu Cổ Trùng!","combat");
this.ui.updateBattleHUD();
}
return true;
}
applyStageBlessing(blessing) {
if (!blessing) return;
this.stageBlessings.push(blessing);
if (this.player) {
if (blessing.id==="bless_heal_shield") {
this.player.heal(Math.round(this.player.maxHp*0.35));
this.player.addBuff({
id:"blessing_aegis",
name:"🛡️ Phúc Duyên Hộ Thuẫn",
icon:"🛡️",
duration:30,
statMods:{def:Math.max(12,Math.round(this.player.def*0.35))},
shieldHp:Math.round(this.player.maxHp*0.45),
visualColor:"#4ce6ff"
});
} else if (blessing.id==="bless_atk_surge") {
this.player.addBuff({
id:"blessing_atk",
name:"⚔️ Sát Ý Lăng Lệ (+32% ATK)",
icon:"⚔️",
duration:45,
statMods:{atk:Math.max(12,Math.round(this.player.atk*0.32))},
visualColor:"#ff5733"
});
} else if (blessing.id==="bless_essence_fountain") {
if (this.aperture&& !this.aperture.isImmortal) {
this.aperture.currentEssence=this.aperture.aptitude.maxSeaPercent;
} else if (this.aperture) {
const r=this.aperture.rank||6;
this.aperture.immortalEssence[r]=Number(((this.aperture.immortalEssence[r]||0) + 4).toFixed(2));
}
this.momentum=100;
}
}
if (this.ui) {
this.ui.addLog(`✨ Đã lĩnh ngộ Cơ Duyên Chiến Thuật: 【${blessing.name}】!`,"loot");
this.ui.updateBattleHUD();
}
}
_checkDaoElementalReaction(target,incomingPath,actualDmg) {
if (this._inReaction|| !target||target.isDead|| !incomingPath) return;
const now=performance.now();
if (target._lastReactionAt&&now - target._lastReactionAt<900) return;
const prevPath=target._auraPath;
const prevAt=target._auraPathAt||0;
target._auraPath=incomingPath;
target._auraPathAt=now;
if (!prevPath||prevPath===incomingPath||(now - prevAt)>6500) return;
const pair=[prevPath,incomingPath];
const has=(a,b)=>pair.includes(a)&&pair.includes(b);
let triggered=false;
this._inReaction=true;
try {
if (has("Băng Đạo","Viêm Đạo")) {
triggered=true;
const bonus=Math.max(8,Math.round(actualDmg*0.75));
this.enemies.damageEntity(target,bonus,this.player,this,true);
this.spawnFloatingText(target.x,target.y - 38,`💨 DUNG GIẢI BỘC PHÁ -${bonus}!`,"#ff9f43");
this._spawnParticleBurst(target.x,target.y,"#ff9f43",14);
} else if ((has("Lôi Đạo","Thủy Đạo")||has("Lôi Đạo","Băng Đạo"))&&this.enemies) {
triggered=true;
this.triggerChainLightning(target.x,target.y,Math.max(10,Math.round(actualDmg*0.55)),3,"#4ce6ff",this.aperture?this.aperture.rank :1);
this.spawnFloatingText(target.x,target.y - 38,"⚡ CẢM ĐIỆN LIÊN HOÀN!","#4ce6ff");
} else if (has("Độc Đạo","Viêm Đạo")) {
triggered=true;
const blast=Math.max(10,Math.round(actualDmg*0.65));
this.spawnAoEEffect({owner:"player",name:"Hủ Độc Bạo Tạc",skillRank:this.aperture?this.aperture.rank :1,x:target.x,y:target.y,radius:105,damage:blast,color:"#9b59b6",duration:0.35});
this.spawnFloatingText(target.x,target.y - 38,"💥 HỦ ĐỘC BẠO TẠC!","#c278ff");
} else if (pair.includes("Phong Đạo")&&(pair.includes("Viêm Đạo")||pair.includes("Băng Đạo")||pair.includes("Độc Đạo"))) {
triggered=true;
const swirl=Math.max(8,Math.round(actualDmg*0.5));
this.spawnAoEEffect({owner:"player",name:"Khuếch Tán Phong Bạo",skillRank:this.aperture?this.aperture.rank :1,x:target.x,y:target.y,radius:120,damage:swirl,color:"#6ce6b8",duration:0.35});
this.spawnFloatingText(target.x,target.y - 38,"🌪️ KHUẾCH TÁN PHONG BẠO!","#6ce6b8");
} else if (has("Huyết Đạo","Hồn Đạo")&&this.player) {
triggered=true;
const healV=this.player.heal(Math.max(6,Math.round(this.player.maxHp*0.035)));
this.player.mental=Math.min(this.player.maxMental,this.player.mental + 15);
this.spawnFloatingText(this.player.x,this.player.y - 34,`🩸 HUYẾT HỒN PHẢN PHỆ (+${healV} HP, +15🧠)`,"#ff85d5");
} else if (has("Kim Đạo","Kiếm Đạo")) {
triggered=true;
const bonus=Math.max(10,Math.round(actualDmg*0.80));
this.enemies.damageEntity(target,bonus,this.player,this,true);
this._applyStatusEffect(target,"bleed",this.aperture?this.aperture.rank :1);
this.spawnFloatingText(target.x,target.y - 38,`⚔️ KIM KIẾM CỘNG HƯỞNG -${bonus}!`,"#e6f2fa");
} else if (has("Thổ Đạo","Mộc Đạo")) {
triggered=true;
const bonus=Math.max(8,Math.round(actualDmg*0.55));
target.stunTimer=Math.max(target.stunTimer||0,1.4);
this.spawnAoEEffect({owner:"player",name:"Địa Mạch Quấn Trói",skillRank:this.aperture?this.aperture.rank :1,x:target.x,y:target.y,radius:110,damage:bonus,color:"#5cc995",duration:0.35});
this.spawnFloatingText(target.x,target.y - 38,"🌿 ĐỊA MẠCH QUẤN TRÓI (Choáng)!","#7ef7c4");
} else if (has("Quang Đạo","Ám Đạo")) {
triggered=true;
const bonus=Math.max(12,Math.round(actualDmg*0.85));
this.enemies.damageEntity(target,bonus,this.player,this,true);
this.addMomentum(12);
this.spawnFloatingText(target.x,target.y - 38,`☯️ ÂM DƯƠNG NỔ TUNG -${bonus}!`,"#ffd700");
} else if (has("Lực Đạo","Hồn Đạo")) {
triggered=true;
const bonus=Math.max(10,Math.round(actualDmg*0.65));
target.stunTimer=Math.max(target.stunTimer||0,1.1);
this.enemies.damageEntity(target,bonus,this.player,this,true);
this.spawnFloatingText(target.x,target.y - 38,`💥 LỰC HỒN CHẤN PHÁ -${bonus}!`,"#ff9f43");
} else if (pair.includes("Thời Gian Đạo")||pair.includes("Không Gian Đạo")) {
triggered=true;
for (const k of Object.keys(this.guCooldowns)) this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - 1.0);
for (const k of Object.keys(this.killerCooldowns)) this.killerCooldowns[k]=Math.max(0,this.killerCooldowns[k] - 1.2);
const bonus=Math.max(8,Math.round(actualDmg*0.45));
this.enemies.damageEntity(target,bonus,this.player,this,true);
this.spawnFloatingText(target.x,target.y - 38,"⏳ THỜI KHÔNG GIA TỐC (-1.2s CD)!","#7ef7f0");
}
if (triggered) {
target._lastReactionAt=now;
target._auraPath=null;
this.addMomentum(16);
this.triggerScreenShake(4,0.14);
if (global.vanCoSfx) global.vanCoSfx.play("reaction");
}
} finally {
this._inReaction=false;
}
}
_registerComboHit() {
this.comboCount +=1;
this.addMomentum(4.5);
this.comboTimer=4.0;
if (this.comboCount>this.maxComboReached) {
this.maxComboReached=this.comboCount;
}
if (this.comboCount % 12===0&&this.aperture) {
if (!this.aperture.isImmortal) {
this.aperture.currentEssence=Math.min(
this.aperture.aptitude.maxSeaPercent,
this.aperture.currentEssence + 1.5
);
this.spawnFloatingText(this.player.x,this.player.y - 34,`${this.comboCount} Liên Kích! (+1.5% Chân Nguyên)`,"#ffd700");
} else {
const immGain=this.aperture.rank>=9?0.60 :(this.aperture.rank>=8?0.45 :0.35);
this.aperture.immortalEssence[this.aperture.rank]=Number(((this.aperture.immortalEssence[this.aperture.rank]||0) + immGain).toFixed(2));
this.spawnFloatingText(this.player.x,this.player.y - 34,`${this.comboCount} Liên Kích! (+${immGain} Tiên Nguyên)`,"#7ef7f0");
}
}
}
triggerScreenShake(magnitude=5,duration=0.20) {
this.screenShakeMagnitude=Math.max(this.screenShakeMagnitude,magnitude);
this.screenShakeTime=Math.max(this.screenShakeTime,duration);
}
_applyPlayerDamageToTarget(target,rawDamage,sourceEffect={}) {
if (!target||target.isDead) return false;
const skillRank=sourceEffect.skillRank||(this.aperture?this.aperture.rank :1);
const targetRank=target.rank||1;
const suppression=this._calculateRankSuppression(skillRank,targetRank,target);
if (suppression.blocked||suppression.multiplier<=0) {
const nowMs=performance.now();
if (!target._lastBlockTextAt||nowMs - target._lastBlockTextAt>380) {
target._lastBlockTextAt=nowMs;
this.spawnFloatingText(target.x,target.y - 30,`🛡️ ${suppression.label}`,"#90caf9");
}
if (target.entityType==="npc"&& !target.isHostile) {
target.becomeHostile(true);
} else if (target.entityType==="beast") {
target.aiState="chase";
}
return false;
}
let bonusMult=1.0;
if (target.poisonTimer&&target.poisonTimer>0) bonusMult +=0.25;
if (target.freezeTimer&&target.freezeTimer>0) bonusMult +=0.20;
let killerMoveMit=1.0;
if (sourceEffect.isKillerMove) {
const nowMs=performance.now();
if (!target._kmBurstExpireAt||nowMs>target._kmBurstExpireAt) {
target._kmBurstCount=0;
}
target._kmBurstCount=(target._kmBurstCount||0) + 1;
target._kmBurstExpireAt=nowMs + 750;
const multiHitFalloff=target._kmBurstCount===1
?1.0
:(target._kmBurstCount===2?0.75 :(target._kmBurstCount===3?0.58 :0.45));
const tierFortitude=target.isVenerable
?0.58
:(target.isBoss?0.70 :(target.isElite?0.80 :0.90));
killerMoveMit=multiHitFalloff*tierFortitude;
}
if (target.staggeredTimer&&target.staggeredTimer>0) bonusMult +=0.45;
if (this.overdriveTimer>0) bonusMult +=0.25;
const M=global.VanCoDaoMatrix;
const counterInfo=(M&&sourceEffect.path)?M.evaluateCounterMatchup(sourceEffect.path,target,this.player) :{relation:"neutral",multiplier:1.0};
if (counterInfo.relation==="counter") {
const nowMs=performance.now();
if (!target._lastCounterTextAt||nowMs - target._lastCounterTextAt>950) {
target._lastCounterTextAt=nowMs;
this.spawnFloatingText(target.x,target.y - 42,counterInfo.label,"#00e5ff");
this._spawnParticleBurst(target.x,target.y,"#00e5ff",10);
}
} else if (counterInfo.relation==="countered"&&(target.isBoss||target.isElite)) {
const nowMs=performance.now();
if (!target._lastCounterTextAt||nowMs - target._lastCounterTextAt>1600) {
target._lastCounterTextAt=nowMs;
this.spawnFloatingText(target.x,target.y - 36,counterInfo.label,"#ff9f43");
}
}
const _pasMod=(global.VanCoPassiveSystem&&typeof global.VanCoPassiveSystem.evaluateCombatModifiers==="function")
?global.VanCoPassiveSystem.evaluateCombatModifiers(this.player,target,sourceEffect)
:{dmgBonus:0,critBonus:0,armorPenBonus:0,poiseBonusMult:0,cycleTriggered:false,cycleLabel:""};
bonusMult +=_pasMod.dmgBonus||0;
const adjustedDamage=Math.max(0,rawDamage*bonusMult*suppression.multiplier*killerMoveMit*counterInfo.multiplier);
const _ctxProf=this._activeCastProfile||null;
const _effCritAdd=(sourceEffect.critBonus||0) + (_ctxProf?(_ctxProf.critBonus||_ctxProf.critAdd||0) :0) + (_pasMod.critBonus||0);
const _effArmorPen=Math.min(0.75,(sourceEffect.armorPenPct||0) + (_ctxProf?(_ctxProf.armorPenPct||0) :0) + (_pasMod.armorPenBonus||0));
const _effPoiseAdd=(sourceEffect.poiseBonus||0) + (_ctxProf?(_ctxProf.poiseBonus||0) :0);
const roll=this._rollCriticalAndComboDamage(adjustedDamage,_effCritAdd);
if (this.guaranteedNextCrit) {
this.guaranteedNextCrit=false;
if (!roll.isCrit) {
roll.isCrit=true;
roll.damage=Math.round(roll.damage*1.55);
}
}
const penBonus=_effArmorPen>0?(1 + _effArmorPen*(target.shieldHp>0?0.65 :0.35)) :1.0;
const ignoreDef=Boolean(_effArmorPen>=0.25);
const finalRollDmg=Math.round(roll.damage*penBonus);
const actualDmg=this.enemies
?this.enemies.damageEntity(target,finalRollDmg,this.player,this,ignoreDef)
:finalRollDmg;
if (actualDmg<=0) {
const nowMs=performance.now();
if (!target._lastDefTextAt||nowMs - target._lastDefTextAt>360) {
target._lastDefTextAt=nowMs;
this.spawnFloatingText(target.x,target.y - 26,"🛡️ Không Phá Nổi Giáp (0)","#b0bec5");
}
return false;
}
this._registerComboHit();
target.hitFlashTimer=0.14;
if ((target.isBoss||target.isElite)&&(!target.staggeredTimer||target.staggeredTimer<=0)) {
if (!target.maxPoise) {
target.maxPoise=target.isVenerable?1450 :(target.isBoss?(210 + (target.rank||1)*22) :(95 + (target.rank||1)*8));
target.poise=target.maxPoise;
}
const poiseHit=Math.round(((sourceEffect.isKillerMove?26 :(roll.isCrit?14 :8)) + (counterInfo.relation==="counter"?10 :0) + _effPoiseAdd)*(1 + (_pasMod.poiseBonusMult||0)));
target.poise=Math.max(0,target.poise - poiseHit);
if (target.poise<=0) {
target.staggeredTimer=2.6;
target.stunTimer=Math.max(target.stunTimer||0,2.2);
target.poise=target.maxPoise;
this.addMomentum(20);
this.triggerScreenShake(7,0.22);
this.spawnFloatingText(target.x,target.y - 46,"💥 PHÁ THẾ! (+45% Sát Thương 2.6s)","#ffd700");
}
}
if (sourceEffect.path) {
this._checkDaoElementalReaction(target,sourceEffect.path,actualDmg);
}
if (suppression.suppressed&&(target.isBoss||target.isVenerable)) {
const nowMs=performance.now();
if (!target._lastSuppTextAt||nowMs - target._lastSuppTextAt>1100) {
target._lastSuppTextAt=nowMs;
this.spawnFloatingText(target.x,target.y - 42,suppression.label,"#ff9f43");
}
}
if (_pasMod.cycleTriggered&&_pasMod.cycleLabel) {
this.spawnFloatingText(target.x,target.y - 40,_pasMod.cycleLabel,"#7ef7f0");
}
if (roll.isCrit) {
this.spawnFloatingText(target.x,target.y - 26,`BẠO KÍCH -${Math.round(actualDmg)}!`,"#ffd700");
this.triggerScreenShake(3.5,0.14);
if (global.VanCoPassiveSystem&&this.player) {
const _cpp=global.VanCoPassiveSystem.getPathPassive(this.player.mainPath);
if (_cpp&&_cpp.critShieldPct>0&&typeof this.player.restoreVirtualShield==="function"&&(this.player.maxVirtualShield||0)>0) {
this.player.restoreVirtualShield(Math.round(this.player.maxVirtualShield*_cpp.critShieldPct));
}
}
} else {
this.spawnFloatingText(target.x,target.y - 20,`-${Math.round(actualDmg)}`,"#f7c948");
}
this.spawnImpactVfx(target.x,target.y,sourceEffect.color||"#e05252",roll.isCrit,sourceEffect.path||null);
const totalLifesteal=Math.min(0.22,(sourceEffect.lifesteal||0) + (roll.extraLifesteal||0));
if (totalLifesteal>0&&this.player&&this.player.hp<this.player.maxHp) {
const nowLs=performance.now();
if (!this._lsWindowAt||nowLs - this._lsWindowAt>=1000) {
this._lsWindowAt=nowLs;
this._lsWindowHealed=0;
}
const maxPerSec=Math.max(12,Math.round(this.player.maxHp*0.065));
const maxPerHit=Math.max(5,Math.round(this.player.maxHp*0.025));
const budgetLeft=Math.max(0,maxPerSec - (this._lsWindowHealed||0));
if (budgetLeft>0) {
const rawHeal=Math.max(1,Math.round(actualDmg*totalLifesteal));
const healVal=Math.min(rawHeal,maxPerHit,budgetLeft);
const healed=this.player.heal(healVal);
if (healed>0) {
this._lsWindowHealed=(this._lsWindowHealed||0) + healed;
if (!this._lsTxtAt||nowLs - this._lsTxtAt>=420) {
this._lsTxtAt=nowLs;
this.spawnFloatingText(this.player.x,this.player.y - 24,`+${healed} HP`,"#ff6b6b");
}
}
}
}
if (sourceEffect.slowEffect&&sourceEffect.slowEffect>0) {
target.slowTimer=Math.max(target.slowTimer||0,3.5);
target.slowFactor=1 - sourceEffect.slowEffect;
}
if (sourceEffect.statusEffect) {
this._applyStatusEffect(target,sourceEffect.statusEffect,4.0,Math.max(2,Math.round(actualDmg*0.14)));
}
}
_applyStatusEffect(target,statusType,duration=4.0,dotDamage=4) {this.buffSystem.applyStatus(target,statusType,duration,dotDamage);}
_knockbackTarget(target,sourceX,sourceY,force=80) {
if (!target||target.isDead) return;
const actualForce=(target.isVenerable||target.rank>=9)
?force*0.15
:(target.isBoss?force*0.35 :force);
const ang=Math.atan2(target.y - sourceY,target.x - sourceX);
const nx=target.x + Math.cos(ang)*actualForce;
const ny=target.y + Math.sin(ang)*actualForce;
if (!this.map||this.map.isWalkable(nx,ny,target.radius)) {
target.x=nx;
target.y=ny;
}
}
_pointToSegmentDistance(px,py,x1,y1,x2,y2) {
const A=px - x1;
const B=py - y1;
const C=x2 - x1;
const D=y2 - y1;
const dot=A*C + B*D;
const lenSq=C*C + D*D;
let param= -1;
if (lenSq!==0) param=dot / lenSq;
let xx,yy;
if (param<0) {
xx=x1;
yy=y1;
} else if (param>1) {
xx=x2;
yy=y2;
} else {
xx=x1 + param*C;
yy=y1 + param*D;
}
return Math.hypot(px - xx,py - yy);
}
_spawnParticleBurst(x,y,color,count=10,kind=null) {
if (this._fxBurstThisFrame>=8) return;
this._fxBurstThisFrame +=1;
const _pScale=(global.vanCoSettings&&typeof global.vanCoSettings.getParticleScale==="function")
?global.vanCoSettings.getParticleScale()
:1.0;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const _fxR=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
const _lowCc=Boolean(global.vanCoSettings&&typeof global.vanCoSettings.isLowEndMobile==="function"&&global.vanCoSettings.isLowEndMobile());
const maxPerBurst=_fxR>=4?(isMob?14 :20) :(isMob?8 :14);
const cap=_fxR===0?8 :(_lowCc?16 :Math.max(20,Math.round((isMob?48 :(_fxR>=4?115 :96))*Math.max(0.35,_pScale))));
const actualCount=Math.max(1,Math.min(maxPerBurst,Math.round(Math.min(count,maxPerBurst)*Math.max(0.28,_pScale))));
if (this.particles.length>=cap) {
this.particles.splice(0,Math.min(actualCount,this.particles.length));
}
const pKind=kind||"spark";
for (let i=0;i<actualCount;i++) {
const ang=Math.random()*Math.PI*2;
const spd=(pKind==="smoke"?22 :55) + Math.random()*(pKind==="spark"?195 :135);
const life=0.24 + Math.random()*0.34;
this.particles.push({
kind:pKind,
x:x,y:y,
vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,
drag:pKind==="spark"?0.90 :(pKind==="petal"?0.94 :0.92),
rot:ang,vrot:(Math.random() - 0.5)*10,
size:2.6 + Math.random()*3.6,
color:color||"#ffd700",
alpha:1.0,
life:life,maxLife:life
});
}
}
spawnImpactVfx(x,y,color,isCrit=false,path=null) {
const _fxR=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_fxR===0) {
if (isCrit) this._spawnParticleBurst(x,y,color||"#ffd700",2,"ember");
return;
}
const V=global.VanCoSkillVfx;
const pDef=(V&&path&&V.PATH_DEFAULTS[path])?V.PATH_DEFAULTS[path] :null;
const pKind=(pDef&&pDef.pKind)||"spark";
const col=color||(pDef&&pDef.c1)||"#ffd700";
// Crisp Slash Cross Flash + Expanding Shockwave Ring!
const baseRot=Math.random()*Math.PI;
this.particles.push({kind:"slash",x,y,vx:0,vy:0,drag:1,rot:baseRot,vrot:0,size:isCrit?4.8 :3.2,color:isCrit?"#ffd700" :col,alpha:1,life:0.18,maxLife:0.18});
if (isCrit) {
this.particles.push({kind:"slash",x,y,vx:0,vy:0,drag:1,rot:baseRot + Math.PI*0.5,vrot:0,size:4.6,color:"#ffffff",alpha:1,life:0.18,maxLife:0.18});
this.particles.push({kind:"ring",x,y,vx:0,vy:0,drag:1,r:10,vr:210,size:3.5,color:"#ffd700",alpha:1,life:0.26,maxLife:0.26});
if (_fxR>=4) {
this.particles.push({kind:"ring",x,y,vx:0,vy:0,drag:1,r:18,vr:310,size:2.4,color:col,alpha:0.9,life:0.32,maxLife:0.32});
}
} else {
this.particles.push({kind:"ring",x,y,vx:0,vy:0,drag:1,r:6,vr:145,size:2.4,color:col,alpha:0.9,life:0.20,maxLife:0.20});
}
this._spawnParticleBurst(x,y,col,isCrit?12 :6,pKind);
}
spawnCastSigil(opts={}) {
const _fxR=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_fxR<=1) return;
if (!this.castSigils) this.castSigils=[];
if (this.castSigils.length>=6) this.castSigils.shift();
const dur=opts.duration||(opts.isKiller?0.62 :0.40);
this.castSigils.push({
x:opts.x!==undefined?opts.x :(this.player?this.player.x :0),
y:opts.y!==undefined?opts.y :(this.player?this.player.y :0),
color:opts.color||"#ffd700",
maxR:opts.maxR||(opts.isKiller?96 :54),
isKiller:Boolean(opts.isKiller),
guRef:opts.guRef||null,
life:dur,maxLife:dur
});
}
triggerKillerCutin(title,sub="",color="#ffd700",duration=1.35) {
const _fxR=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_fxR<=1) return;
this.killerCutin={title,sub,color,life:duration,maxLife:duration};
}
spawnFloatingText(x,y,text,color="#ffffff") {
if (global.vanCoSettings&& !global.vanCoSettings.get("floatingTextEnabled")) return;
const isImportant=text.includes("【")||text.includes("PHÁ THẾ")||text.includes("BẠO KÍCH");
if (!isImportant&&this._fxTextThisFrame>=4) return;
this._fxTextThisFrame +=1;
const maxTexts=(global.vanCoSettings&&typeof global.vanCoSettings.isLowEndMobile==="function"&&global.vanCoSettings.isLowEndMobile())?6 :14;
if (this.floatingTexts.length>=maxTexts) this.floatingTexts.shift();
this.floatingTexts.push({
x:x + (Math.random() - 0.5)*18,
y:y,
text:text,
color:color,
isBig:isImportant,
vy:-42,
alpha:1.0,
life:0.9
});
}
}
global.CombatSystem=CombatSystem;
})(window);

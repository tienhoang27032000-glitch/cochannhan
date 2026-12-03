(function (global) {
"use strict";

Object.assign(global.CombatSystem.prototype,{
activateGuSlot(slotIdx,targetX,targetY) {
if (!this.guSystem|| !this.player|| !this.aperture) return false;
if (this.player.hp<=0) return false;
if (this.game&&(this.game.isBattlePaused||this.game.isPermadead)) return false;
// Luật Nghịch Lưu Hà (stage_21): CẤM TOÀN BỘ CỔ TRÙNG (1–9 Chuyển) — Chỉ được ĐẤM ĐÁ TAY KHÔNG!
const inReverseFlowBrawl=Boolean(this.game&&this.game.activeStage&&this.game.activeStage.id==="stage_21");
if (inReverseFlowBrawl) {
const nowMs=performance.now();
if (this._rfMartialCd&&nowMs<this._rfMartialCd) return false;
this._rfMartialCd=nowMs + 340;
this._rfComboStep=((this._rfComboStep||0) + 1) % 3;
const isKick=(this._rfComboStep===0);
const aimX=typeof targetX==="number"?targetX :(this.game&&this.game.input?this.game.input.mouseWorldX :this.player.x + 120);
const aimY=typeof targetY==="number"?targetY :(this.game&&this.game.input?this.game.input.mouseWorldY :this.player.y);
const ang=Math.atan2(aimY - this.player.y,aimX - this.player.x);
this.player.aimAngle=ang;
this.player.triggerAttackAnimation();
const strikePower=Math.max(55,Math.round((this.player.atk||120)*(isKick?4.8 :3.4)));
const hitX=this.player.x + Math.cos(ang)*(isKick?62 :50);
const hitY=this.player.y + Math.sin(ang)*(isKick?62 :50);
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:isKick?"🦵 Cú Đá Quét Nghịch Lưu" :"👊 Quyền Cước Tay Không",
skillRank:this.aperture?this.aperture.rank :7,
x:hitX,y:hitY,
radius:isKick?105 :84,
damage:strikePower,
color:isKick?"#ffd700" :"#7ef7f0",
duration:0.22,
knockbackForce:isKick?170 :110,
statusEffect:isKick?"stun" :null
});
if (global.vanCoSfx) global.vanCoSfx.play(isKick?"dash" :"click");
if (!this._lastRfBlockLog||nowMs - this._lastRfBlockLog>2600) {
this._lastRfBlockLog=nowMs;
this.spawnFloatingText(this.player.x,this.player.y - 36,isKick?"🦵 Đá Quét (Cấm Cổ Trùng!)":"👊 Đấm Tay Không (Cấm Cổ Trùng!)","#ffd700");
}
return true;
}
const gu=this.guSystem.getEquippedGuAt(slotIdx);
if (!gu) {
if (this.ui) this.ui.addLog(`Ô kỹ năng ${slotIdx + 1} chưa trang bị Cổ Trùng!`,"warning");
return false;
}
return this.activateGuInstanceDirect(gu,targetX,targetY);
},
activateGuInstanceDirect(gu,targetX,targetY) {
if (!this.guSystem|| !this.player|| !this.aperture|| !gu) return false;
if (this.player.hp<=0) return false;
if (this.game&&this.game.isPermadead) return false;
if (this.game&&this.game.currentScreen==="battle"&&this.game.isBattlePaused) return false;
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(gu)
:`${gu.name} (${gu.rank} Chuyển)`;
if (!gu.isRefined) {
if (this.ui) this.ui.addLog(`[${fullGuName}] chưa được luyện hóa!`,"warning");
return false;
}
const _gLock=(typeof this.guSystem.getGuLockInfo==="function")?this.guSystem.getGuLockInfo(gu.instanceId) :null;
if (_gLock) {
this.guSystem.enforceExclusiveGuLocks();
if (this.ui) {
this.ui.addLog(`🔒 [${fullGuName}] ${_gLock.reason}`,"warning");
if (typeof this.ui.updateQuickbars==="function") this.ui.updateQuickbars();
}
return false;
}
if (!(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu")&&gu.hunger<=0) {
if (this.ui) this.ui.addLog(`[${fullGuName}] đang đói kiệt sức (0%)! Hãy cho ăn trong Kho Cổ.`,"danger");
return false;
}

if (this.getGuCooldownRemaining(gu.instanceId)>0) return false;
const TF=global.VanCoGuTraitFusion;
const tMods=(TF&&Array.isArray(gu.inheritedTraits)&&gu.inheritedTraits.length>0)?TF.computeAggregateTraitMods(gu) :null;
const _roleB=(this.guSystem&&typeof this.guSystem.getRolePassiveBonuses==="function")?this.guSystem.getRolePassiveBonuses() :null;
const _totCostRed=Math.min(0.60,(tMods?(tMods.costRed||0) :0) + (_roleB?(_roleB.essenceCostReducePct||0) :0));
const effCost=_totCostRed>0
?(gu.rank>=6?Math.max(0.03,Number((gu.essenceCost*(1 - _totCostRed)).toFixed(2))) :Math.max(1,Math.round(gu.essenceCost*(1 - _totCostRed))))
:gu.essenceCost;
if (!this.aperture.hasEnoughEssence(effCost,gu.rank,gu.path)) {
this.spawnFloatingText(this.player.x,this.player.y - 24,"Thiếu Chân Nguyên!","#ff6b6b");
return false;
}
const _guProf=(global.VanCoGuProfileSystem&&typeof global.VanCoGuProfileSystem.getProfile==="function")
?global.VanCoGuProfileSystem.getProfile(gu,gu.rank)
:null;
if (_guProf&&_guProf.mentalCost>0&&(this.player.mental||0)<_guProf.mentalCost) {
this.spawnFloatingText(this.player.x,this.player.y - 24,`Thiếu Tinh Thần (-${_guProf.mentalCost}🧠)!`,"#c278ff");
return false;
}
const consumeRes=this.aperture.consumeEssence(effCost,gu.rank,gu.path);
if (!consumeRes.success) return false;
if (_guProf&&_guProf.mentalCost>0) {
this.player.mental=Math.max(0,this.player.mental - _guProf.mentalCost);
}
if (_guProf&&_guProf.hpRecoilPct>0&&this.player.hp>2) {
const _recHp=Math.max(1,Math.round(this.player.maxHp*_guProf.hpRecoilPct));
this.player.hp=Math.max(1,this.player.hp - _recHp);
this.spawnFloatingText(this.player.x,this.player.y - 44,`🩸 Phản Phệ -${_recHp} HP`,"#ff6b6b");
}
if (_guProf&&_guProf.selfSlowSec>=0.3) {
this.player.addBuff({id:`gu_recoil_slow_${gu.id}`,name:"Hậu Chấn Nặng",icon:"🪨",duration:_guProf.selfSlowSec,statMods:{spdMult:0.78},visualColor:"#b89758"});
}
const cdMultiplier=this.skillSystem
?this.skillSystem.getCooldownMultiplier(this.player)
:Math.max(0.50,1 - ((this.player&&typeof this.player.getEffectiveDaoMarks==="function")?this.player.getEffectiveDaoMarks("Thời Gian Đạo") :0)*0.0015);
const traitCdMult=tMods?Math.max(0.55,1 - (tMods.cdRed||0)) :1.0;
this.guCooldowns[gu.instanceId]=Number(Math.max(0.25,gu.cooldown*cdMultiplier*traitCdMult).toFixed(2));
const _hBurn=0.30*(_guProf&&_guProf.hungerBurnMult!==undefined?_guProf.hungerBurnMult :1.0);
if (gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu") gu.hunger=100;else gu.hunger=Math.max(0,Number((gu.hunger - _hBurn).toFixed(2)));
if (this.player&&gu.path&&typeof this.player.addPathAttainmentExp==="function") {
const guAttExp=Math.max(1,Math.round(1 + (gu.rank||1)*0.7));
this.player.addPathAttainmentExp(gu.path,guAttExp);
}
if (tMods&&tMods.mentalRestore>0) {
this.player.mental=Math.min(this.player.maxMental,this.player.mental + tMods.mentalRestore);
}
const daoAmp=this.player.calculateDaoAmplification(gu.path,[]);
const pRankNow=this.aperture?(this.aperture.rank||1) :1;
const venEssenceBoost=(pRankNow>=9&&gu.rank>=6&&gu.rank<9)
?({6:3.2,7:2.2,8:1.5}[gu.rank]||1.0)
:1.0;
const traitPowMult=tMods?(tMods.powerMult||1.0) :1.0;
const _roleDmgM=1 + (_roleB?(_roleB.skillDmgPct||0) :0);
const _pureAtkAdd=Math.round((this.player.atk||0)*0.18);
const _varMin=(_guProf&&_guProf.dmgMinMult)?_guProf.dmgMinMult :0.96;
const _varMax=(_guProf&&_guProf.dmgMaxMult)?_guProf.dmgMaxMult :1.04;
const _varRoll=_varMin + Math.random()*Math.max(0,_varMax - _varMin);
const finalPower=Math.max(5,Math.round((gu.power*daoAmp.multiplier*venEssenceBoost*traitPowMult*_roleDmgM + _pureAtkAdd)*_varRoll));
this._activeGuTraitMods=tMods;
this._activeCastProfile=_guProf;
const aimX=typeof targetX==="number"
?targetX
:(this.game&&this.game.input?this.game.input.mouseWorldX :this.player.x + Math.cos(this.player.aimAngle)*160);
const aimY=typeof targetY==="number"
?targetY
:(this.game&&this.game.input?this.game.input.mouseWorldY :this.player.y + Math.sin(this.player.aimAngle)*160);
const angle=Math.atan2(aimY - this.player.y,aimX - this.player.x);
this.player.aimAngle=angle;
this.player.lastCastColor=gu.projectileColor||gu.visualColor||"#ffd700";
this.player.triggerAttackAnimation();
if (typeof this.spawnCastSigil==="function") {
this.spawnCastSigil({x:this.player.x,y:this.player.y,color:this.player.lastCastColor,maxR:48 + (gu.rank||1)*4,isKiller:false,guRef:gu,duration:0.42});
}
try {
this._executeSingleGuSkill(gu,finalPower,angle,aimX,aimY);
if (tMods&&tMods.lightningProc>0&&Math.random()<tMods.lightningProc&&typeof this.triggerChainLightning==="function") {
this.triggerChainLightning(aimX,aimY,Math.max(10,Math.round(finalPower*0.42)),3,"#c278ff",gu.rank||1);
}
} finally {
this._activeGuTraitMods=null;
this._activeCastProfile=null;
}
if (this.game) this.game.hudRefreshTimer=0.2;
else if (this.ui&&typeof this.ui.updateBattleHUD==="function") this.ui.updateBattleHUD();
return true;
},
_executeSingleGuSkill(gu,finalPower,angle,aimX,aimY) {
const guRank=gu.rank||1;
if (gu.path==="Nô Đạo"&&this.game&&this.game.beastArmy) {
this.game.beastArmy.applyEnslavementPathBuff(guRank,gu.name||"Nô Đạo Cổ");
}
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(gu)
:gu.name;
const V=global.VanCoSkillVfx;
const prof=V?V.resolveGuProfile(gu) :{
projShape:"moon_crescent",aoeStyle:"luck_sun",beamStyle:"star_beam",strikeStyle:"star_drop",
actionKind:"single_pierce",primaryColor:gu.projectileColor||gu.visualColor||"#7ef7f0",
secondaryColor:"#ffffff",statusEffect:null
};
const col=prof.primaryColor;
const stEff=prof.statusEffect;
const distCursor=Math.min(gu.range||320,Math.hypot(aimX - this.player.x,aimY - this.player.y));
const castX=this.player.x + Math.cos(angle)*distCursor;
const castY=this.player.y + Math.sin(angle)*distCursor;
const daoMult=this.player.calculateDaoAmplification(gu.path,[]).multiplier;
const shHealMult=(this._activeGuTraitMods&&this._activeGuTraitMods.shieldHealMult)||1.0;

switch (prof.actionKind) {
case "boomerang_crescent":{
const cnt=guRank>=2?2 :1;
for (let i=0;i<cnt;i++) {
const off=cnt===1?0 :(i===0? -0.14 :0.14);
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,
vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle + off)*16,y:this.player.y + Math.sin(angle + off)*16,
angle:angle + off,speed:(gu.projectileSpeed||480) + guRank*18,maxRange:gu.range||340,
radius:gu.radius||18,damage:Math.round(finalPower*(cnt>1?0.72 :1.05)),
color:col,lifesteal:gu.lifesteal||0,pierce:Math.min(5,1 + Math.ceil(guRank/2)),
spinning:true,ricochet:Math.min(3,1 + Math.floor(guRank/2)),statusEffect:stEff
});
}
break;
}
case "single_pierce":{
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,
vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle)*18,y:this.player.y + Math.sin(angle)*18,
angle:angle,speed:(gu.projectileSpeed||540) + guRank*22,maxRange:(gu.range||360) + guRank*20,
radius:(gu.radius||18) + 2,damage:Math.round(finalPower*1.12),
color:col,lifesteal:gu.lifesteal||0,pierce:Math.min(7,3 + Math.ceil(guRank/2)),
armorPenPct:0.32,spinning:prof.projShape==="bone_spear"||prof.projShape==="wind_blade",
homing:guRank>=6,statusEffect:stEff
});
break;
}
case "twin_shot":{
const perpX=-Math.sin(angle)*10;const perpY=Math.cos(angle)*10;
for (const side of [-1,1]) {
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,
vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle)*16 + perpX*side,y:this.player.y + Math.sin(angle)*16 + perpY*side,
angle:angle + side*0.04,speed:(gu.projectileSpeed||490) + guRank*14,maxRange:gu.range||340,
radius:gu.radius||16,damage:Math.round(finalPower*0.64),
color:col,slowEffect:gu.slowEffect||(gu.path==="Băng Đạo"?0.45 :0),lifesteal:gu.lifesteal||0,
pierce:Math.min(5,1 + Math.ceil(guRank/2)),homing:gu.path==="Kiếm Đạo"||guRank>=6,statusEffect:stEff
});
}
break;
}
case "fan_barrage":{
const cnt=Math.min(5,gu.id==="phi_kiem_tien_gu"?5 :(gu.id==="kim_cham_gu"?5 :(3 + Math.floor(guRank/4))));
const spread=0.38 + (cnt - 3)*0.08;
for (let i=0;i<cnt;i++) {
const off=cnt===1?0 : -spread*0.5 + (spread / (cnt - 1))*i;
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,
vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle + off)*16,y:this.player.y + Math.sin(angle + off)*16,
angle:angle + off,speed:(gu.projectileSpeed||510) + guRank*16,maxRange:gu.range||350,
radius:Math.max(13,(gu.radius||17) - 1),damage:Math.round(finalPower / Math.max(1.6,cnt*0.56)),
color:col,lifesteal:gu.lifesteal||0,armorPenPct:gu.path==="Kiếm Đạo"||gu.path==="Kim Đạo"?0.35 :0.12,
pierce:Math.min(5,1 + Math.ceil(guRank/2)),homing:gu.path==="Kiếm Đạo"||guRank>=6,
spinning:prof.projShape==="wind_blade"||prof.projShape==="bone_spear",statusEffect:stEff
});
}
break;
}
case "homing_swarm":{
const cnt=Math.min(5,2 + Math.floor(guRank/2));
for (let i=0;i<cnt;i++) {
const off=(i - (cnt - 1)*0.5)*0.34;
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,
vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle + off)*18,y:this.player.y + Math.sin(angle + off)*18,
angle:angle + off,speed:(gu.projectileSpeed||430) + guRank*15,maxRange:(gu.range||370) + 40,
radius:15,damage:Math.round(finalPower / Math.max(1.4,cnt*0.62)),
color:col,lifesteal:gu.lifesteal||(gu.path==="Hồn Đạo"?0.12 :0),
pierce:2,homing:true,statusEffect:stEff
});
}
if (gu.path==="Hồn Đạo") {
this.player.mental=Math.min(this.player.maxMental,this.player.mental + 6 + guRank*2);
}
break;
}
case "beam_ray":{
this.spawnLaserBeam({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,
vfxStyle:prof.beamStyle,
x:this.player.x,y:this.player.y,angle:angle,
length:(gu.range||360) + guRank*28,width:18 + guRank*3.5,
damage:Math.round(finalPower*1.12),color:col,lifesteal:gu.lifesteal||0,statusEffect:stEff
});
if (gu.path==="Trí Đạo") {
this.player.mental=Math.min(this.player.maxMental,this.player.mental + 10 + guRank*3);
}
this.triggerScreenShake(2 + guRank*0.4,0.16);
break;
}
case "sky_strike":{
const dropCnt=guRank>=5?3 :(guRank>=3?2 :1);
for (let i=0;i<dropCnt;i++) {
const ox=i===0?0 :(Math.cos(i*2.4)*46);
const oy=i===0?0 :(Math.sin(i*2.4)*46);
if (this.fallingStrikes.length>=12) this.fallingStrikes.shift();
this.fallingStrikes.push({
isKillerMove:Boolean(this._castingKillerMove),
name:fullGuName,skillRank:guRank,path:gu.path,
vfxStyle:prof.strikeStyle,aoeStyle:prof.aoeStyle,
targetX:castX + ox,targetY:castY + oy,
currentYOffset:190 + i*32,
radius:Math.max(68,(gu.radius||80) + guRank*5),
damage:Math.round(finalPower / (dropCnt>1?1.35 :0.92)),
color:col,statusEffect:stEff
});
}
if (gu.path==="Viêm Đạo"||gu.path==="Độc Đạo"||gu.path==="Băng Đạo") {
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:Boolean(this._castingKillerMove),path:gu.path,vfxStyle:prof.aoeStyle,
x:castX,y:castY,skillRank:guRank,radius:(gu.radius||75)*0.9,color:col,
damagePerTick:Math.max(3,Math.round(finalPower*0.22)),tickTimer:0.45,duration:2.6 + guRank*0.45,
statusEffect:stEff,pullForce:0
});
}
break;
}
case "blink_slash":{
const maxDist=Math.min(gu.range||460,Math.max(140,distCursor));
const destX=this.player.x + Math.cos(angle)*maxDist;
const destY=this.player.y + Math.sin(angle)*maxDist;
if (!this.map||this.map.isWalkable(destX,destY,this.player.radius)) {
this._spawnParticleBurst(this.player.x,this.player.y,col,18);
this.afterimages.push({x:this.player.x,y:this.player.y,color:col,alpha:0.78});
this.player.x=destX;this.player.y=destY;
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:this.player.x,y:this.player.y,radius:Math.max(105,(gu.radius||110) + guRank*8),
damage:finalPower,color:col,duration:0.48,statusEffect:stEff||"bleed"
});
if (gu.path==="Kiếm Đạo"||gu.path==="Ám Đạo") {
for (let k=0;k<3;k++) {
const a=angle + (k - 1)*0.28;
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:prof.projShape,
x:this.player.x,y:this.player.y,angle:a,speed:540,maxRange:320,radius:15,
damage:Math.round(finalPower*0.42),color:col,homing:true,pierce:3,statusEffect:stEff
});
}
}
break;
}
case "orbit_blades":{
const oCnt=Math.min(4,2 + Math.floor(guRank/3));
for (let k=0;k<oCnt;k++) {
this.spawnOrbiter({
name:fullGuName,skillRank:guRank,color:col,
damage:Math.max(6,Math.round(finalPower*0.32)),
radius:58 + guRank*4,initialAngle:(Math.PI*2*k)/oCnt,duration:5.5 + guRank*0.7,speed:5.4
});
}
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle)*18,y:this.player.y + Math.sin(angle)*18,
angle:angle,speed:520,maxRange:gu.range||340,radius:17,
damage:Math.round(finalPower*0.85),color:col,homing:true,pierce:3,statusEffect:stEff
});
break;
}
case "vortex_domain":{
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:castX,y:castY,radius:Math.max(82,gu.radius||90),damage:Math.round(finalPower*0.72),
color:col,duration:0.45,statusEffect:stEff
});
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:Boolean(this._castingKillerMove),path:gu.path,vfxStyle:prof.aoeStyle,
x:castX,y:castY,skillRank:guRank,radius:Math.max(88,(gu.radius||88) + guRank*8),color:col,
damagePerTick:Math.max(4,Math.round(finalPower*0.24)),tickTimer:0.38,duration:3.0 + guRank*0.45,
statusEffect:stEff,pullForce:75 + guRank*14
});
break;
}
case "chain_lightning":{
this.triggerChainLightning(
this.player.x + Math.cos(angle)*42,this.player.y + Math.sin(angle)*42,
finalPower,Math.min(7,2 + guRank),col,guRank
);
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"thunder_storm",
x:this.player.x + Math.cos(angle)*50,y:this.player.y + Math.sin(angle)*50,
radius:72 + guRank*6,damage:Math.round(finalPower*0.35),color:col,duration:0.32,statusEffect:"stun"
});
break;
}
case "beast_charge":{
const pCnt=gu.id==="toan_cuc_luc_gu"?3 :(guRank>=6?2 :1);
for (let i=0;i<pCnt;i++) {
const off=pCnt===1?0 :(i - (pCnt - 1)*0.5)*0.26;
this.spawnBeastPhantom({
name:`${fullGuName} Thú Ảnh`,skillRank:guRank,icon:gu.icon||"🐗",
x:this.player.x,y:this.player.y,angle:angle + off,
speed:360 + guRank*30,maxDistance:170 + guRank*34,radius:32 + guRank*7,
damage:Math.round(finalPower / (pCnt>1?1.35 :1.0)),color:col,
stunDuration:0.9 + guRank*0.2,knockbackForce:72 + guRank*12
});
}
this.triggerScreenShake(2.5 + guRank*0.6,0.20);
break;
}
case "summon_wisp":{
const sumHp=Math.max(90,Math.round(finalPower*3.2));
if (this.summons.length<5) {
this.spawnSummon({
name:gu.name,skillRank:guRank,icon:gu.icon||"🐺",color:col,
x:this.player.x + Math.cos(angle)*34,y:this.player.y + Math.sin(angle)*34,
hp:sumHp,atk:Math.max(12,Math.round(finalPower*0.58)),duration:12 + guRank*1.5
});
}
if (gu.castType==="heal") {
const healed=this.player.heal(Math.min(Math.round(this.player.maxHp*0.12),Math.round(finalPower*0.35*shHealMult)));
this.spawnFloatingText(this.player.x,this.player.y - 32,`💚 +${healed} HP`,"#4cd964");
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:this.player.x,y:this.player.y,radius:105,damage:Math.round(finalPower*0.55),color:col,duration:0.42,knockbackForce:55
});
break;
}
case "sonic_pulse":{
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:this.player.x,y:this.player.y,radius:Math.max(120,(gu.radius||115) + guRank*12),
damage:finalPower,color:col,duration:0.50,statusEffect:"stun",knockbackForce:90 + guRank*10
});
for (const off of [-0.28,0,0.28]) {
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle + off)*20,y:this.player.y + Math.sin(angle + off)*20,
angle:angle + off,speed:460,maxRange:280,radius:18,damage:Math.round(finalPower*0.38),
color:col,pierce:4,statusEffect:"stun"
});
}
if (gu.path==="Hồn Đạo") this.player.mental=Math.min(this.player.maxMental,this.player.mental + 12 + guRank*3);
break;
}
case "time_shift":{
for (const k in this.guCooldowns) {
if (k!==gu.instanceId&&this.guCooldowns[k]>0) {
this.guCooldowns[k]=Math.max(0,Number((this.guCooldowns[k]*0.76).toFixed(2)));
}
}
if (gu.id==="xuan_thu_thien_gu"||gu.castType==="heal") {
const healed=this.player.heal(Math.round(this.player.maxHp*0.14));
this.spawnFloatingText(this.player.x,this.player.y - 34,`⏳ Đảo Lưu +${healed} HP & -24% CD!`,"#f2d16b");
} else {
this.spawnFloatingText(this.player.x,this.player.y - 30,"⏳ Quang Âm Gia Tốc (-24% Hồi Chiêu)!","#f2d16b");
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"time_dial",
x:this.player.x,y:this.player.y,radius:125 + guRank*10,damage:Math.round(finalPower*0.85),
color:col,duration:0.52,statusEffect:"chill"
});
for (const off of [-0.18,0,0.18]) {
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:"time_clock",
x:this.player.x + Math.cos(angle + off)*18,y:this.player.y + Math.sin(angle + off)*18,
angle:angle + off,speed:540,maxRange:380,radius:17,damage:Math.round(finalPower*0.52),
color:col,pierce:4,spinning:true,statusEffect:"chill"
});
}
break;
}
case "blood_siphon":{
const ls=Math.min(0.16,Math.max(0.12,gu.lifesteal||0.12));
for (const off of [-0.20,0,0.20]) {
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:"blood_drop",
x:this.player.x + Math.cos(angle + off)*18,y:this.player.y + Math.sin(angle + off)*18,
angle:angle + off,speed:490,maxRange:gu.range||340,radius:19,
damage:Math.round(finalPower*0.58),color:col,lifesteal:ls,pierce:3,homing:guRank>=4,statusEffect:"bleed"
});
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"blood_vortex",
x:this.player.x,y:this.player.y,radius:92,damage:Math.round(finalPower*0.42),
color:col,duration:0.42,lifesteal:ls,statusEffect:"bleed"
});
break;
}
case "shield_retaliate":{
const shieldHp=Math.round((gu.shieldAmount||gu.power)*daoMult*shHealMult);
this.player.addBuff({
id:`buff_${gu.id}`,name:fullGuName,icon:gu.icon,duration:gu.buffDuration||10,
statMods:{def:Math.round(gu.power*0.85)},shieldHp:shieldHp,visualColor:col
});
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:this.player.x,y:this.player.y,radius:95 + guRank*8,damage:Math.round(finalPower*0.48),
color:col,duration:0.44,knockbackForce:85,statusEffect:stEff
});
if (gu.id==="nghich_luu_ho_than_gu") {
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:"water_wave",
x:this.player.x + Math.cos(a)*20,y:this.player.y + Math.sin(a)*20,angle:a,
speed:480,maxRange:300,radius:18,damage:Math.round(finalPower*0.45),color:col,pierce:3,statusEffect:"chill"
});
}
}
this.spawnFloatingText(this.player.x,this.player.y - 28,`🛡️ +${shieldHp.toLocaleString("vi-VN")} Hộ Thuẫn & Phản Chấn!`,col);
break;
}
case "flight_dash":{
this.player.addBuff({
id:`buff_${gu.id}`,name:fullGuName,icon:gu.icon,duration:gu.buffDuration||7,
statMods:{spdMult:gu.speedBoost||1.55},visualColor:col
});
this._dashPlayerAlongAngle(angle,130 + guRank*20,col);
if (gu.path==="Lôi Đạo") {
this.triggerChainLightning(this.player.x,this.player.y,Math.round(finalPower*0.75),2 + Math.floor(guRank/2),col,guRank);
} else {
for (const off of [-0.22,0.22]) {
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:prof.projShape,
x:this.player.x,y:this.player.y,angle:angle + off,speed:540,maxRange:300,radius:15,
damage:Math.round(finalPower*0.52),color:col,pierce:2,homing:guRank>=5,statusEffect:stEff
});
}
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:prof.aoeStyle,
x:this.player.x,y:this.player.y,radius:78,damage:Math.round(finalPower*0.35),color:col,duration:0.35,statusEffect:stEff
});
break;
}
case "heal_lotus":{
const actualHealed=this.player.heal(Math.min(Math.round(this.player.maxHp*0.18),Math.round(finalPower*0.45*shHealMult)));
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"lotus_bloom",
x:this.player.x,y:this.player.y,radius:105,damage:Math.round(finalPower*0.35),
color:"#5cc995",duration:0.55,knockbackForce:70
});
this.spawnFloatingText(this.player.x,this.player.y - 28,`🪷 +${actualHealed.toLocaleString("vi-VN")} HP`,"#4cd964");
break;
}
case "essence_forge":{
const wallGain=Math.max(4,Math.round(gu.power*0.20));
if (!this.aperture.isImmortal) {
this.aperture.wallProgress=Math.min(this.aperture.maxWallProgress,this.aperture.wallProgress + wallGain);
this.aperture.currentEssence=Math.min(100,(this.aperture.currentEssence||0) + 12 + guRank*2);
} else {
const rk=this.aperture.rank||6;
if (this.aperture.immortalEssence) this.aperture.immortalEssence[rk]=(this.aperture.immortalEssence[rk]||0) + 0.35;
}
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"cauldron_burst",
x:this.player.x,y:this.player.y,radius:88,damage:Math.round(finalPower*0.4),color:col,duration:0.45
});
this.spawnFloatingText(this.player.x,this.player.y - 28,`🔥 Tinh Luyện Khiếu (+${wallGain}) & Hồi Chân Nguyên!`,"#f7c948");
break;
}
case "luck_blessing":{
this.addMomentum(25 + guRank*3);
this.guaranteedNextCrit=true;
this.player.addBuff({
id:`buff_${gu.id}`,name:fullGuName,icon:gu.icon,duration:10,
statMods:{atkMult:1.18,spdMult:1.15},visualColor:"#ffd700"
});
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"luck_sun",
x:this.player.x,y:this.player.y,radius:115,damage:Math.round(finalPower*0.55),color:"#ffd700",duration:0.50,statusEffect:"stun"
});
this.spawnFloatingText(this.player.x,this.player.y - 32,"🍀 Khí Vận Gia Hộ — Đòn Kế Chắc Chắn Bạo Kích!","#ffd700");
break;
}
case "recon_sonar":{
this.guaranteedNextCrit=true;
this.player.addBuff({
id:`buff_${gu.id}`,name:fullGuName,icon:gu.icon,duration:gu.buffDuration||15,
statMods:{vision:180},visualColor:"#76d7c4"
});
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"sonic_ripple",
x:this.player.x,y:this.player.y,radius:180,damage:Math.round(finalPower*0.28),color:"#76d7c4",duration:0.55
});
this.spawnFloatingText(this.player.x,this.player.y - 28,"👁️ Sóng Trinh Sát — Lộ Điểm Yếu (Bạo Kích)!","#76d7c4");
break;
}
case "poison_pool":{
this.spawnAoEEffect({
owner:"player",name:fullGuName,skillRank:guRank,path:gu.path,vfxStyle:"poison_cloud",
x:castX,y:castY,radius:gu.radius||82,damage:Math.round(finalPower*0.72),
color:col,duration:0.48,statusEffect:"poison"
});
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:Boolean(this._castingKillerMove),path:gu.path,vfxStyle:"poison_cloud",
x:castX,y:castY,skillRank:guRank,radius:(gu.radius||82)*1.05,color:col,
damagePerTick:Math.max(4,Math.round(finalPower*0.26)),tickTimer:0.42,duration:3.5 + guRank*0.5,
statusEffect:"poison",pullForce:0
});
break;
}
default:{
this.spawnProjectile({
owner:"player",guId:gu.id,name:fullGuName,skillRank:guRank,path:gu.path,vfxShape:prof.projShape,
x:this.player.x + Math.cos(angle)*16,y:this.player.y + Math.sin(angle)*16,
angle:angle,speed:gu.projectileSpeed||460,maxRange:gu.range||330,radius:gu.radius||18,
damage:finalPower,color:col,lifesteal:gu.lifesteal||0,pierce:Math.min(5,Math.ceil(guRank/2)),
homing:guRank>=6,statusEffect:stEff
});
break;
}
}
}
});

})(window);

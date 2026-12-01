(function (global) {
"use strict";
Object.assign(global.CombatSystem.prototype, {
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
const _pureAtkAdd=Math.round((this.player.atk||0)*0.45);
const _varMin=(_guProf&&_guProf.dmgMinMult)?_guProf.dmgMinMult :0.96;
const _varMax=(_guProf&&_guProf.dmgMaxMult)?_guProf.dmgMaxMult :1.04;
const _varRoll=_varMin + Math.random()*Math.max(0,_varMax - _varMin);
const finalPower=Math.max(5,Math.round((gu.power + _pureAtkAdd)*daoAmp.multiplier*venEssenceBoost*traitPowMult*_roleDmgM*_varRoll));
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
},
activateKillerMoveSlot(kSlotIdx,targetX,targetY) {
if (!this.guSystem|| !this.player|| !this.aperture) return false;
if (this.player.hp<=0) return false;
if (this.game&&(this.game.isBattlePaused||this.game.isPermadead)) return false;
const inReverseFlowKm=Boolean(this.game&&this.game.activeStage&&this.game.activeStage.id==="stage_21");
if (inReverseFlowKm) {
const nowMs=performance.now();
if (this._rfSpinKickCd&&nowMs<this._rfSpinKickCd) {
const rem=((this._rfSpinKickCd - nowMs)/1000).toFixed(1);
this.spawnFloatingText(this.player.x,this.player.y - 34,`🦵 Đá Xoay hồi chiêu (${rem}s)`,"#7ef7f0");
return false;
}
this._rfSpinKickCd=nowMs + 3000;
this.player.triggerAttackAnimation();
const spinDmg=Math.max(95,Math.round((this.player.atk||120)*6.2));
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:"🦵 Toàn Phong Đá Xoay 360°",
skillRank:this.aperture?this.aperture.rank :7,
x:this.player.x,y:this.player.y,
radius:155,
damage:spinDmg,
color:"#ffd700",
duration:0.35,
knockbackForce:240,
statusEffect:"stun"
});
this.triggerScreenShake(5,0.18);
if (global.vanCoSfx) global.vanCoSfx.play("reaction");
this.spawnFloatingText(this.player.x,this.player.y - 40,"🦵 TOÀN PHONG ĐÁ XOAY (Cấm Sát Chiêu Cổ)!","#ffd700");
return true;
}
const keys=["Z","X","C","V"];
const move=this.guSystem.getEquippedKillerMoveAt(kSlotIdx);
if (!move) {
if (this.ui) {
this.ui.addLog(`Phím [${keys[kSlotIdx]}] chưa gán Sát Chiêu! Mở [Thiên Cơ Sát Chiêu] để thiết lập.`,"warning");
}
return false;
}
return this.activateKillerMoveDirect(move,targetX,targetY);
},
activateKillerMoveDirect(move,targetX,targetY) {
if (!this.guSystem|| !this.player|| !this.aperture|| !move) return false;
if (this.player.hp<=0) return false;
if (this.game&&this.game.isPermadead) return false;
if (this.game&&this.game.currentScreen==="battle"&&this.game.isBattlePaused) return false;
if (!move.combatProfile&&typeof this.guSystem._recalculateSavedKillerMoves==="function") {
this.guSystem._recalculateSavedKillerMoves();
}
const checkComp=this.guSystem.validateKillerMoveComponents(move);
if (!checkComp.valid) {
if (this.ui) this.ui.addLog(checkComp.reason,"danger");
this.spawnFloatingText(this.player.x,this.player.y - 26,"Thiếu Cổ Thành Phần!","#e05252");
return false;
}
if (this.getKillerMoveCooldownRemaining(move.id)>0) return false;
const moveRank=move.moveRank||(move.isImmortal?6 :1);

const M=global.VanCoDaoMatrix;
const mInfo=M?M.getKillerMoveMasteryInfo(move.masteryExp||0) :{tier:1,name:"Sơ Nhập",color:"#b8b0a2",dmgMult:1.0,cdMult:1.0,costMult:1.0,backlashChance:0.18};
const _kmRoleB=(this.guSystem&&typeof this.guSystem.getRolePassiveBonuses==="function")?this.guSystem.getRolePassiveBonuses() :null;
const _kmCostMult=mInfo.costMult*(1 - (_kmRoleB?(_kmRoleB.essenceCostReducePct||0) :0));
const effEssenceCost=moveRank>=6
?Math.max(0.03,Number((move.essenceCost*_kmCostMult).toFixed(2)))
:Math.max(1,Math.round(move.essenceCost*_kmCostMult));
if (!this.aperture.hasEnoughEssence(effEssenceCost,moveRank,move.path)) {
this.spawnFloatingText(this.player.x,this.player.y - 24,"Không Đủ Chân Nguyên!","#ff6b6b");
return false;
}
this.aperture.consumeEssence(effEssenceCost,moveRank,move.path);
const cdBonus=this.skillSystem?this.skillSystem.getCooldownMultiplier(this.player) :1.0;
this.killerCooldowns[move.id]=Number(Math.max(1.4,(move.cooldown||5.5)*mInfo.cdMult*cdBonus).toFixed(2));
for (const reqId of move.requiredGuIds) {
const compGu=this.guSystem.ownedGuList.find(g=>g.id===reqId&&g.isRefined);
if (compGu) {
if (compGu.noFoodNeeded||compGu.id==="xuan_thu_thien_gu") compGu.hunger=100;else compGu.hunger=Math.max(0,Number((compGu.hunger - 0.35).toFixed(2)));
}
}
// Mastery Backlash check on Novice/Minor tiers (reduced by Grandmaster attainment!)
const attInfo=(this.player&&typeof this.player.getPathAttainmentProgress==="function")
?this.player.getPathAttainmentProgress(move.path)
:null;
const _kmProf=move.combatProfile||{};
const _kmBlDelta=_kmProf.backlashDelta||0;
const blRed=attInfo?(attInfo.backlashReduce||0) :0;
const effBacklash=(blRed>=1.0||_kmBlDelta<= -0.95)?0 :Math.max(0,Math.min(0.65,mInfo.backlashChance - blRed + _kmBlDelta));
if (_kmProf.mentalCost>0&&this.player) {
this.player.mental=Math.max(0,this.player.mental - _kmProf.mentalCost);
}
if (_kmProf.hpRecoilPct>0&&this.player&&this.player.hp>2) {
const _kmRec=Math.max(1,Math.round(this.player.maxHp*_kmProf.hpRecoilPct));
this.player.hp=Math.max(1,this.player.hp - _kmRec);
this.spawnFloatingText(this.player.x,this.player.y - 48,`🩸 Huyết Lực Phản Phệ -${_kmRec} HP`,"#ff6b6b");
}
if (this.player&&typeof this.player.addPathAttainmentExp==="function") {
const kmAttExp=Math.max(4,Math.round(3 + moveRank*1.8));
if (move.path) this.player.addPathAttainmentExp(move.path,kmAttExp);
const _seenSubPaths=new Set([move.path]);
for (const reqId of (move.requiredGuIds||[])) {
const gMeta=global.GuSystem&&global.GuSystem.GU_DATABASE&&global.GuSystem.GU_DATABASE[reqId];
if (gMeta&&gMeta.path&& !_seenSubPaths.has(gMeta.path)) {
_seenSubPaths.add(gMeta.path);
this.player.addPathAttainmentExp(gMeta.path,Math.max(2,Math.round(kmAttExp*0.35)));
}
}
}
let backlashMult=1.0;
if (effBacklash>0&&Math.random()<effBacklash) {
backlashMult=0.80;
const mLoss=Math.max(4,Math.round(8 + moveRank*2));
this.player.mental=Math.max(0,this.player.mental - mLoss);
this.spawnFloatingText(this.player.x,this.player.y - 54,`⚠️ Sát Chiêu Phản Phệ (-${mLoss}🧠)`,"#ff6b6b");
if (this.ui) this.ui.addLog(`⚠️ [${move.name}] còn ở mức 【${mInfo.name}】, thúc giục gấp gây Phản Phệ (-${mLoss} Tinh Thần)! Dùng nhiều để tăng Độ Thuần Thục!`,"warning");
}
const daoAmp=this.player.calculateDaoAmplification(move.path,[]);
const pRankNow=this.aperture?(this.aperture.rank||1) :1;
const venEssenceBoost=(pRankNow>=9&&moveRank>=6&&moveRank<9)
?({6:3.2,7:2.2,8:1.5}[moveRank]||1.0)
:1.0;
const _kmRoleDmgM=1 + (_kmRoleB?(_kmRoleB.skillDmgPct||0) :0);
const _kmPureAtkAdd=Math.round((this.player.atk||0)*0.90);
const totalPower=Math.max(20,Math.round((move.power + _kmPureAtkAdd)*daoAmp.multiplier*venEssenceBoost*mInfo.dmgMult*backlashMult*_kmRoleDmgM));
const aimX=typeof targetX==="number"
?targetX
:(this.game&&this.game.input?this.game.input.mouseWorldX :this.player.x + Math.cos(this.player.aimAngle)*200);
const aimY=typeof targetY==="number"
?targetY
:(this.game&&this.game.input?this.game.input.mouseWorldY :this.player.y + Math.sin(this.player.aimAngle)*200);
const baseAngle=Math.atan2(aimY - this.player.y,aimX - this.player.x);
this.player.aimAngle=baseAngle;
const profile=move.combatProfile||{
deliveryType:"crescent_barrage",
moveRank:moveRank,
primaryColor:"#7ef7f0",
secondaryColor:"#5cc995",
projectileCount:1 + moveRank,
projectileSpeed:480,
range:340,
aoeRadius:85 + moveRank*15,
phantomIcon:"🐗",
phantomCount:1,
modifiers:[],
speedBoost:move.speedBoost||0,
boostDuration:6,
shieldAmount:move.shieldAmount||0,
healAmount:move.healAmount||0,
lifesteal:move.lifesteal||0
};
const rankName=global.GuSystem.getRankName?global.GuSystem.getRankName(moveRank) :`${moveRank} Chuyển`;
this.player.triggerAttackAnimation();
this.triggerScreenShake(2 + moveRank*1.2,0.22);
this.spawnFloatingText(this.player.x,this.player.y - 38,`⚡ 【${move.name} (${rankName})】`,"#ffd700");
if (this.ui) {
this.ui.addLog(`⚡ Phát động Sát Chiêu 【${move.name} (${rankName})】 (Uy lực thực tế: ${totalPower})!`,"combat");
}
this._castingKillerMove=true;
this._activeCastProfile=profile;
const _kmCol=(move.combatProfile&&move.combatProfile.primaryColor)||"#ffd700";
if (this.player) this.player.lastCastColor=_kmCol;
if (typeof this.spawnCastSigil==="function") {
this.spawnCastSigil({x:this.player.x,y:this.player.y,color:_kmCol,maxR:95 + (move.moveRank||1)*7,isKiller:true,duration:0.68});
}
if (typeof this.triggerKillerCutin==="function") {
const _rkLbl=(global.GuSystem&&global.GuSystem.getRankName)?global.GuSystem.getRankName(move.moveRank||1) :`${move.moveRank||1} Chuyển`;
this.triggerKillerCutin(`⚡ 『 ${move.name} 』`,`${move.path||"Sát Chiêu"} • ${_rkLbl}`,_kmCol,1.45);
}
try {
if (move.path==="Nô Đạo"&&this.game&&this.game.beastArmy) {
this.game.beastArmy.applyEnslavementPathBuff(moveRank,move.name||"Nô Đạo Sát Chiêu");
}
this._executeKillerMovePrimaryDelivery(move,profile,totalPower,baseAngle,aimX,aimY);
this._executeKillerMoveSupportModifiers(move,profile,totalPower,baseAngle,aimX,aimY);
// Tier 3 (Đại Thành): Liên Hoàn Dư Chấn secondary AoE shockwave!
if (mInfo.tier>=3) {
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:`${move.name} (Dư Chấn)`,
skillRank:moveRank,
path:move.path,
isKillerMove:true,
killerMoveId:move.id,
x:aimX,y:aimY,
radius:105 + moveRank*12,
damage:Math.max(15,Math.round(totalPower*0.28)),
color:profile.primaryColor||"#4ce6ff",
duration:0.32
});
}
// Tier 4 (Xuất Thần Nhập Hóa): Đạo Vận Nhất Thể (+10 Mental & +8 Momentum)!
if (mInfo.tier>=4) {
this.player.mental=Math.min(this.player.maxMental,this.player.mental + 10);
if (typeof this.addMomentum==="function") this.addMomentum(8);
}
if (typeof this.guSystem.addKillerMoveMasteryExp==="function") {
const hasBoss=Boolean(this.game&&this.game.activeStage&&this.game.activeStage.bossSpawned&& !this.game.activeStage.bossDefeated);
const mRes=this.guSystem.addKillerMoveMasteryExp(move.id,hasBoss?18 :12,true);
if (mRes&&mRes.tierUp) {
this.spawnFloatingText(this.player.x,this.player.y - 62,`🌟 SÁT CHIÊU ĐỘT PHÁ: 【${mRes.nextInfo.name}】!`,mRes.nextInfo.color);
if (this.ui) this.ui.addLog(`🌟 [Độ Thuần Thục Sát Chiêu] 【${move.name}】 đã đột phá lên cảnh giới 【${mRes.nextInfo.name}】 (${mRes.nextInfo.perk})!`,"cultivation");
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
}
}
} finally {
this._castingKillerMove=false;
this._activeCastProfile=null;
}
if (this.ui) this.ui.updateHUD();
return true;
},
_executeKillerMovePrimaryDelivery(move,profile,totalPower,baseAngle,aimX,aimY) {
const rank=profile.moveRank||move.moveRank||1;
const mods=profile.modifiers||[];
const isHoming=mods.includes("homing_guidance")||profile.deliveryType==="sword_formation";
const isSpinning=mods.includes("ricochet_spin")||profile.deliveryType==="bone_spear_rain";
const ricochetCount=mods.includes("ricochet_spin")?Math.min(3,rank) :0;
const distToCursor=Math.min(profile.range||360,Math.hypot(aimX - this.player.x,aimY - this.player.y));
const targetPointX=this.player.x + Math.cos(baseAngle)*distToCursor;
const targetPointY=this.player.y + Math.sin(baseAngle)*distToCursor;
switch (profile.deliveryType) {
case "crescent_barrage":{
const count=profile.projectileCount||(2 + rank);
const spread=0.42 + rank*0.05;
for (let i=0;i<count;i++) {
const offset=count===1?0 :-spread / 2 + (spread / (count - 1))*i;
this.spawnProjectile({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
path:move.path,
x:this.player.x + Math.cos(baseAngle + offset)*18,
y:this.player.y + Math.sin(baseAngle + offset)*18,
angle:baseAngle + offset,
speed:profile.projectileSpeed||480,
maxRange:profile.range||350,
radius:18 + rank*3,
damage:Math.round(totalPower / Math.max(1.5,count*0.55)),
color:profile.primaryColor||"#7ef7f0",
lifesteal:profile.lifesteal||0,
pierce:Math.min(5,rank),
homing:isHoming,
spinning:isSpinning,
ricochet:ricochetCount,
statusEffect:mods.includes("frost_chill")?"chill" :(mods.includes("burn_ground")?"burn" :null)
});
}
break;
}
case "wind_tornado":{
const bladeCount=1 + Math.min(6,rank);
for (let i=0;i<bladeCount;i++) {
const offset=bladeCount===1?0 :(i - (bladeCount - 1) / 2)*0.22;
this.spawnProjectile({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
path:"Phong Đạo",
x:this.player.x + Math.cos(baseAngle + offset)*20,
y:this.player.y + Math.sin(baseAngle + offset)*20,
angle:baseAngle + offset,
speed:400 + rank*25,
maxRange:profile.range||370,
radius:26 + rank*4,
damage:Math.round(totalPower*0.75),
color:"#5cc995",
pierce:4,
spinning:true,
lifesteal:profile.lifesteal||0,
statusEffect:"bleed"
});
}
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:Boolean(this._castingKillerMove),
x:targetPointX,
y:targetPointY,
skillRank:rank,
radius:75 + rank*16,
color:"#38c992",
damagePerTick:Math.max(4,Math.round(totalPower*0.22)),
tickTimer:0.35,
duration:2.5 + rank*0.4,
statusEffect:null,
pullForce:80 + rank*15
});
break;
}
case "beast_stampede":{
const pCount=profile.phantomCount||Math.min(5,Math.max(1,Math.ceil(rank / 1.5)));
const spread=0.32;
for (let i=0;i<pCount;i++) {
const offset=pCount===1?0 :(i - (pCount - 1) / 2)*spread;
this.spawnBeastPhantom({
name:move.name,
skillRank:rank,
icon:profile.phantomIcon||"🐗",
x:this.player.x,
y:this.player.y,
angle:baseAngle + offset,
speed:380 + rank*25,
maxDistance:190 + rank*35,
radius:34 + rank*7,
damage:Math.round(totalPower / Math.max(1,pCount*0.65)),
color:profile.primaryColor||"#e07a45",
stunDuration:1.1 + rank*0.25,
knockbackForce:85 + rank*15
});
}
break;
}
case "bone_spear_rain":{
const spearCount=2 + Math.min(7,rank);
for (let i=0;i<spearCount;i++) {
const offset=(i - (spearCount - 1) / 2)*0.15;
this.spawnProjectile({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
path:"Kim Đạo",
x:this.player.x + Math.cos(baseAngle + offset)*18,
y:this.player.y + Math.sin(baseAngle + offset)*18,
angle:baseAngle + offset,
speed:550,
maxRange:profile.range||380,
radius:20 + rank*2,
damage:Math.round(totalPower*0.62),
color:"#f5f7fa",
pierce:3 + rank,
spinning:true,
homing:isHoming,
lifesteal:profile.lifesteal||0,
statusEffect:"bleed"
});
}
break;
}
case "sword_formation":{
const swordCount=2 + Math.min(8,rank);
const spread=0.65;
for (let i=0;i<swordCount;i++) {
const offset=(i - (swordCount - 1) / 2)*(spread / Math.max(1,swordCount - 1));
this.spawnProjectile({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
path:"Kiếm Đạo",
x:this.player.x + Math.cos(baseAngle + offset)*22,
y:this.player.y + Math.sin(baseAngle + offset)*22,
angle:baseAngle + offset,
speed:640,
maxRange:450 + rank*25,
radius:22 + rank*3,
damage:Math.round(totalPower*0.58),
color:"#dce8f2",
pierce:2 + Math.floor(rank / 2),
homing:true,
lifesteal:profile.lifesteal||0,
statusEffect:"bleed"
});
}
break;
}
case "fire_meteor":{
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:targetPointX,
y:targetPointY,
radius:profile.aoeRadius||(80 + rank*18),
damage:Math.round(totalPower*0.75),
color:"#ff5733",
duration:0.5,
lifesteal:profile.lifesteal||0,
statusEffect:"burn"
});
const meteorCount=1 + Math.min(6,rank);
for (let m=0;m<meteorCount;m++) {
if (this.fallingStrikes.length>=12) this.fallingStrikes.shift();
this.fallingStrikes.push({
isKillerMove:Boolean(this._castingKillerMove),
targetX:targetPointX + (Math.random() - 0.5)*(profile.aoeRadius||85),
targetY:targetPointY + (Math.random() - 0.5)*(profile.aoeRadius||85),
skillRank:rank,
currentYOffset:180 + m*65,
fallSpeed:620,
radius:38 + rank*5,
damage:Math.round(totalPower*0.45),
color:"#ff5733",
statusEffect:"burn"
});
}
break;
}
case "frost_lance":{
this.spawnLaserBeam({
owner:"player",
x:this.player.x,
y:this.player.y,
skillRank:rank,
angle:baseAngle,
length:distToCursor + 45,
width:16 + rank*5,
damage:Math.round(totalPower*0.65),
color:"#85c1e9",
lifesteal:profile.lifesteal||0,
statusEffect:"chill"
});
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:targetPointX,
y:targetPointY,
radius:profile.aoeRadius||(75 + rank*16),
damage:Math.round(totalPower*0.65),
color:"#85c1e9",
duration:0.5,
slowEffect:0.60,
statusEffect:"chill"
});
break;
}
case "thunder_chain":{
this.triggerChainLightning(
this.player.x + Math.cos(baseAngle)*50,
this.player.y + Math.sin(baseAngle)*50,
totalPower,
2 + rank*2,
"#b75cff",
rank
);
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:targetPointX,
y:targetPointY,
radius:70 + rank*12,
damage:Math.round(totalPower*0.5),
color:"#b75cff",
duration:0.35,
statusEffect:"stun"
});
break;
}
case "poison_miasma":{
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:targetPointX,
y:targetPointY,
radius:profile.aoeRadius||(85 + rank*18),
damage:Math.round(totalPower*0.55),
color:"#9b59b6",
duration:0.5,
statusEffect:"poison"
});
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:Boolean(this._castingKillerMove),
x:targetPointX,
y:targetPointY,
skillRank:rank,
radius:profile.aoeRadius||(85 + rank*18),
color:"#9b59b6",
damagePerTick:Math.max(5,Math.round(totalPower*0.30)),
tickTimer:0.4,
duration:4.5 + rank*0.5,
statusEffect:"poison",
pullForce:0
});
break;
}
case "blood_wave":{
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:95 + rank*18,
damage:Math.round(totalPower*0.70),
color:"#e03e3e",
duration:0.45,
lifesteal:Math.min(0.16,Math.max(0.12,profile.lifesteal||0.12)),
statusEffect:"bleed"
});
const waveCount=1 + Math.min(6,rank);
for (let i=0;i<waveCount;i++) {
const offset=waveCount===1?0 :(i - (waveCount - 1) / 2)*0.22;
this.spawnProjectile({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
path:"Huyết Đạo",
x:this.player.x + Math.cos(baseAngle + offset)*18,
y:this.player.y + Math.sin(baseAngle + offset)*18,
angle:baseAngle + offset,
speed:460,
maxRange:profile.range||340,
radius:22 + rank*3,
damage:Math.round(totalPower*0.55),
color:"#e03e3e",
lifesteal:Math.min(0.16,Math.max(0.12,profile.lifesteal||0.12)),
pierce:2 + rank,
statusEffect:"bleed"
});
}
break;
}
case "fortress_aegis":{
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:95 + rank*16,
damage:Math.round(totalPower*0.80),
color:"#ffd700",
duration:0.45,
statusEffect:"stun",
knockbackForce:110 + rank*15
});
break;
}
case "soul_howl_wave":{
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:140 + rank*22,
damage:totalPower,
color:"#8f6ee6",
duration:0.55,
statusEffect:"stun",
knockbackForce:75
});
break;
}
case "water_torrent":{
this.spawnLaserBeam({
owner:"player",
x:this.player.x,
y:this.player.y,
skillRank:rank,
angle:baseAngle,
length:350 + rank*25,
width:24 + rank*4,
damage:totalPower,
color:"#3b8beb",
lifesteal:profile.lifesteal||0,
statusEffect:"chill"
});
break;
}
case "dash_blitz":{
this.iframeTimer=0.45;
this._dashPlayerAlongAngle(baseAngle,145 + rank*20,"#6ce6b8");
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:90 + rank*15,
damage:totalPower,
color:"#6ce6b8",
duration:0.4,
statusEffect:"bleed"
});
break;
}
case "space_rift_slash":{
if (!this.map||this.map.isWalkable(targetPointX,targetPointY,this.player.radius)) {
this._spawnParticleBurst(this.player.x,this.player.y,"#5cc995",22);
this.player.x=targetPointX;
this.player.y=targetPointY;
}
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:175,
damage:totalPower,
color:"#9b72cf",
duration:0.55,
statusEffect:"bleed"
});
break;
}
case "time_river_storm":{
this.spawnLaserBeam({
owner:"player",
x:this.player.x,
y:this.player.y,
skillRank:rank,
angle:baseAngle,
length:490,
width:50,
damage:totalPower,
color:"#f2d16b",
statusEffect:"stun"
});
this.spawnAoEEffect({isKillerMove:Boolean(this._castingKillerMove),
owner:"player",
name:move.name,
skillRank:rank,
x:this.player.x,
y:this.player.y,
radius:185,
damage:Math.round(totalPower*0.75),
color:"#f2d16b",
duration:0.6,
statusEffect:"chill"
});
break;
}
case "vitality_domain":{
const healVal=Math.min(Math.round(this.player.maxHp*0.20),Math.max(30,Math.round(totalPower*0.32)));
const healed=this.player.heal(healVal);
this.spawnFloatingText(this.player.x,this.player.y - 34,`🪷 Sinh Mệnh Lĩnh Vực (+${healed} HP)!`,"#5cc995");
this.spawnAoEEffect({
owner:"player",name:move.name,skillRank:rank,path:move.path,vfxStyle:"lotus_bloom",
x:this.player.x,y:this.player.y,radius:145 + rank*16,damage:Math.round(totalPower*0.85),
color:profile.primaryColor||"#5cc995",duration:0.60,knockbackForce:80
});
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:true,path:move.path,vfxStyle:"lotus_bloom",
x:this.player.x,y:this.player.y,skillRank:rank,radius:140 + rank*14,
color:"#5cc995",damagePerTick:Math.max(6,Math.round(totalPower*0.24)),tickTimer:0.42,duration:4.0 + rank*0.5,
statusEffect:"chill",pullForce:0
});
break;
}
case "star_meteor_rain":
case "star_meteor":{
const sCnt=3 + Math.min(7,rank);
for (let i=0;i<sCnt;i++) {
const a=(Math.PI*2*i)/sCnt;
const d=i===0?0 :(38 + Math.random()*75);
if (this.fallingStrikes.length>=12) this.fallingStrikes.shift();
this.fallingStrikes.push({
isKillerMove:true,name:move.name,skillRank:rank,path:move.path,
vfxStyle:"star_drop",aoeStyle:"star_constellation",
targetX:targetPointX + Math.cos(a)*d,targetY:targetPointY + Math.sin(a)*d,
currentYOffset:220 + i*26,radius:72 + rank*8,
damage:Math.round(totalPower / Math.max(1.5,sCnt*0.42)),
color:profile.primaryColor||"#74b9ff",statusEffect:"stun"
});
}
this.player.mental=Math.min(this.player.maxMental,this.player.mental + 15 + rank*4);
break;
}
case "shadow_barrage":{
const kCnt=4 + Math.min(6,rank);
for (let i=0;i<kCnt;i++) {
const off=(i - (kCnt - 1)*0.5)*0.17;
this.spawnProjectile({
owner:"player",name:move.name,skillRank:rank,path:"Ám Đạo",vfxShape:"shadow_kunai",
x:this.player.x + Math.cos(baseAngle + off)*18,y:this.player.y + Math.sin(baseAngle + off)*18,
angle:baseAngle + off,speed:610,maxRange:profile.range||410,radius:17 + rank,
damage:Math.round(totalPower / Math.max(1.8,kCnt*0.5)),color:profile.primaryColor||"#9b59b6",
pierce:3,homing:isHoming,statusEffect:"poison"
});
}
this.spawnAoEEffect({owner:"player",name:move.name,skillRank:rank,path:"Ám Đạo",vfxStyle:"shadow_eclipse",x:this.player.x,y:this.player.y,radius:100,damage:Math.round(totalPower*0.35),color:"#7f8fa6",duration:0.4});
break;
}
case "shadow_step_strike":{
if (!this.map||this.map.isWalkable(targetPointX,targetPointY,this.player.radius)) {
this.afterimages.push({x:this.player.x,y:this.player.y,color:"#c56cf0",alpha:0.85});
this.player.x=targetPointX;this.player.y=targetPointY;
}
this.guaranteedNextCrit=true;
this.spawnAoEEffect({
owner:"player",name:move.name,skillRank:rank,path:"Ám Đạo",vfxStyle:"shadow_eclipse",
x:this.player.x,y:this.player.y,radius:145 + rank*12,damage:Math.round(totalPower*1.15),
color:"#c56cf0",duration:0.52,statusEffect:"poison",armorPenPct:0.35
});
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
this.spawnProjectile({owner:"player",name:move.name,skillRank:rank,path:"Ám Đạo",vfxShape:"shadow_kunai",x:this.player.x,y:this.player.y,angle:a,speed:540,maxRange:280,radius:15,damage:Math.round(totalPower*0.32),color:"#9b59b6",pierce:3,statusEffect:"poison"});
}
break;
}
case "sonic_wave":{
this.spawnAoEEffect({
owner:"player",name:move.name,skillRank:rank,path:"Âm Đạo",vfxStyle:"sonic_ripple",
x:this.player.x,y:this.player.y,radius:170 + rank*18,damage:Math.round(totalPower*0.95),
color:profile.primaryColor||"#9fa8da",duration:0.58,statusEffect:"stun",knockbackForce:115
});
for (let i=0;i<5;i++) {
const off=(i - 2)*0.22;
this.spawnProjectile({owner:"player",name:move.name,skillRank:rank,path:"Âm Đạo",vfxShape:"sound_ring",x:this.player.x,y:this.player.y,angle:baseAngle + off,speed:500,maxRange:380,radius:22,damage:Math.round(totalPower*0.42),color:"#7ef7f0",pierce:5,statusEffect:"stun"});
}
break;
}
case "essence_burst":{
if (!this.aperture.isImmortal) this.aperture.currentEssence=Math.min(100,(this.aperture.currentEssence||0) + 25 + rank*4);
else if (this.aperture.immortalEssence) this.aperture.immortalEssence[this.aperture.rank]=(this.aperture.immortalEssence[this.aperture.rank]||0) + 0.8;
this.spawnAoEEffect({
owner:"player",name:move.name,skillRank:rank,path:"Luyện Đạo",vfxStyle:"cauldron_burst",
x:this.player.x,y:this.player.y,radius:160 + rank*14,damage:totalPower,
color:profile.primaryColor||"#f39c12",duration:0.55,statusEffect:"burn"
});
this.spawnFloatingText(this.player.x,this.player.y - 34,"🔥 Bạo Phát Chân Nguyên!","#ffd700");
break;
}
case "blood_drain_wave":{
const bCnt=5 + Math.min(5,rank);
for (let i=0;i<bCnt;i++) {
const off=(i - (bCnt - 1)*0.5)*0.24;
this.spawnProjectile({
owner:"player",name:move.name,skillRank:rank,path:"Huyết Đạo",vfxShape:"blood_drop",
x:this.player.x,y:this.player.y,angle:baseAngle + off,speed:490,maxRange:420,radius:20,
damage:Math.round(totalPower*0.48),color:"#ff3b30",lifesteal:0.15,pierce:3,homing:true,statusEffect:"bleed"
});
}
this.spawnAoEEffect({owner:"player",name:move.name,skillRank:rank,path:"Huyết Đạo",vfxStyle:"blood_vortex",x:this.player.x,y:this.player.y,radius:155,damage:Math.round(totalPower*0.72),color:"#e03e3e",duration:0.55,lifesteal:0.32,statusEffect:"bleed"});
break;
}
case "sword_rain":{
const swCnt=4 + Math.min(6,rank);
for (let i=0;i<swCnt;i++) {
const a=(Math.PI*2*i)/swCnt;
const d=i===0?0 :(34 + Math.random()*78);
if (this.fallingStrikes.length>=12) this.fallingStrikes.shift();
this.fallingStrikes.push({
isKillerMove:true,name:move.name,skillRank:rank,path:"Kiếm Đạo",
vfxStyle:"sword_drop",aoeStyle:"sword_domain",
targetX:targetPointX + Math.cos(a)*d,targetY:targetPointY + Math.sin(a)*d,
currentYOffset:230 + i*24,radius:74 + rank*7,
damage:Math.round(totalPower / Math.max(1.6,swCnt*0.42)),
color:profile.primaryColor||"#a8f0ff",statusEffect:"bleed"
});
}
break;
}
case "ice_blizzard":{
const iCnt=4 + Math.min(5,rank);
for (let i=0;i<iCnt;i++) {
const a=(Math.PI*2*i)/iCnt;
const d=i===0?0 :(36 + Math.random()*72);
if (this.fallingStrikes.length>=12) this.fallingStrikes.shift();
this.fallingStrikes.push({
isKillerMove:true,name:move.name,skillRank:rank,path:"Băng Đạo",
vfxStyle:"ice_pillar",aoeStyle:"frost_nova",
targetX:targetPointX + Math.cos(a)*d,targetY:targetPointY + Math.sin(a)*d,
currentYOffset:210 + i*24,radius:76 + rank*8,
damage:Math.round(totalPower / Math.max(1.5,iCnt*0.44)),
color:"#74eaff",statusEffect:"chill"
});
}
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
isKillerMove:true,path:"Băng Đạo",vfxStyle:"frost_nova",
x:targetPointX,y:targetPointY,skillRank:rank,radius:120 + rank*12,
color:"#74eaff",damagePerTick:Math.max(5,Math.round(totalPower*0.22)),tickTimer:0.42,duration:3.5 + rank*0.4,
statusEffect:"chill",pullForce:0
});
break;
}
case "flame_phoenix":{
for (const off of [-0.26,0,0.26]) {
this.spawnLaserBeam({owner:"player",name:move.name,skillRank:rank,path:"Viêm Đạo",vfxStyle:"flame_beam",x:this.player.x,y:this.player.y,angle:baseAngle + off,length:460 + rank*25,width:26 + rank*3,damage:Math.round(totalPower*0.62),color:"#ff6b35",statusEffect:"burn"});
}
for (let i=0;i<6;i++) {
const off=(i - 2.5)*0.22;
this.spawnProjectile({owner:"player",name:move.name,skillRank:rank,path:"Viêm Đạo",vfxShape:"fire_orb",x:this.player.x,y:this.player.y,angle:baseAngle + off,speed:520,maxRange:440,radius:22,damage:Math.round(totalPower*0.42),color:"#ff9f43",pierce:3,statusEffect:"burn"});
}
break;
}
default:{
this.spawnLaserBeam({
owner:"player",
x:this.player.x,
y:this.player.y,
skillRank:rank,
angle:baseAngle,
length:340 + rank*25,
width:22 + rank*4,
damage:totalPower,
color:profile.primaryColor||"#f7c948",
lifesteal:profile.lifesteal||0
});
break;
}
}
},
_executeKillerMoveSupportModifiers(move,profile,totalPower,baseAngle,aimX,aimY) {
const rank=profile.moveRank||move.moveRank||1;
const mods=profile.modifiers||[];
const daoMult=this.player.calculateDaoAmplification(move.path,[]).multiplier;
const distToCursor=Math.min(profile.range||340,Math.hypot(aimX - this.player.x,aimY - this.player.y));
const targetPointX=this.player.x + Math.cos(baseAngle)*distToCursor;
const targetPointY=this.player.y + Math.sin(baseAngle)*distToCursor;
if (profile.shieldAmount>0||mods.includes("aegis_shield")||mods.includes("water_barrier")) {
const shieldHp=Math.max(25,Math.round((profile.shieldAmount||rank*45)*daoMult));
this.player.addBuff({
id:`km_shield_${move.id}`,
name:`${move.name} Thuẫn`,
icon:"🛡️",
duration:profile.boostDuration||(6 + rank),
statMods:{def:10*rank},
shieldHp:shieldHp,
visualColor:mods.includes("water_barrier")?"#3b8beb" :"#f7c948"
});
this.spawnFloatingText(this.player.x,this.player.y - 26,`🛡️ +${shieldHp} Hộ Thuẫn`,"#f7c948");
}
if (profile.healAmount>0||mods.includes("life_bloom")) {
const healVal=Math.min(Math.round(this.player.maxHp*0.18),Math.max(18,Math.round((profile.healAmount||rank*35)*daoMult*0.65)));
const healed=this.player.heal(healVal);
this.spawnFloatingText(this.player.x,this.player.y - 22,`💚 +${healed} HP`,"#4cd964");
}
if (profile.speedBoost>0||mods.includes("swift_step")) {
this.player.addBuff({
id:`km_spd_${move.id}`,
name:`${move.name} Tốc`,
icon:"💨",
duration:profile.boostDuration||(5 + rank),
statMods:{spdMult:profile.speedBoost||1.45},
visualColor:"#6ce6b8"
});
}
if (mods.includes("orbiting_blades")) {
const bladeCount=Math.min(5,Math.max(1,rank));
for (let k=0;k<bladeCount;k++) {
this.spawnOrbiter({
name:move.name,
skillRank:rank,
color:profile.secondaryColor||"#dce8f2",
damage:Math.max(8,Math.round(totalPower*0.25)),
radius:65 + rank*4,
initialAngle:(Math.PI*2*k) / bladeCount,
duration:4.5 + rank*0.8,
speed:5.2
});
}
}
if (mods.includes("chain_lightning")&&profile.deliveryType!=="thunder_chain") {
this.triggerChainLightning(
targetPointX,
targetPointY,
Math.round(totalPower*0.45),
1 + rank,
"#b75cff",
rank
);
}
if (mods.includes("beast_phantom")&&profile.deliveryType!=="beast_stampede") {
this.spawnBeastPhantom({
name:move.name,
skillRank:rank,
icon:profile.phantomIcon||"🐗",
x:this.player.x,
y:this.player.y,
angle:baseAngle,
speed:390,
maxDistance:185 + rank*25,
radius:32 + rank*6,
damage:Math.round(totalPower*0.45),
color:"#e07a45",
stunDuration:1.2,
knockbackForce:75
});
}
if (mods.includes("burn_ground")) {
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
x:targetPointX,
y:targetPointY,
skillRank:rank,
radius:65 + rank*14,
color:"#ff5733",
damagePerTick:Math.max(4,Math.round(totalPower*0.20)),
tickTimer:0.45,
duration:3.5 + rank*0.5,
statusEffect:"burn",
pullForce:0
});
}
if (mods.includes("vortex_pull")&&profile.deliveryType!=="wind_tornado") {
if (this.groundZones.length>=6) this.groundZones.shift();
this.groundZones.push({
x:targetPointX,
y:targetPointY,
skillRank:rank,
radius:70 + rank*12,
color:"#5cc995",
damagePerTick:Math.max(3,Math.round(totalPower*0.15)),
tickTimer:0.45,
duration:2.8,
statusEffect:null,
pullForce:65 + rank*12
});
}
if (mods.includes("blood_servant")&&this.summons.length<2) {
this.spawnSummon({
name:`Huyết Thú (${rank} Chuyển)`,
skillRank:rank,
icon:"🐺",
color:"#e03e3e",
x:this.player.x + 26,
y:this.player.y + 26,
hp:Math.round(totalPower*1.4),
atk:Math.max(8,Math.round(totalPower*0.32)),
duration:10 + rank*2
});
}
if (mods.includes("time_accelerate")) {
for (const key of Object.keys(this.guCooldowns)) {
this.guCooldowns[key]=Number((this.guCooldowns[key]*0.6).toFixed(2));
}
this.spawnFloatingText(this.player.x,this.player.y - 30,"⏳ Quang Âm Gia Tốc (-40% Hồi Chiêu)!","#f2d16b");
}
},
spawnProjectile(cfg) {
if (this.projectiles.length>=36) this.projectiles.shift();
const tm=(cfg.owner!=="enemy"&&cfg.owner!=="npc")?this._activeGuTraitMods :null;
const effSpd=(cfg.speed||420)*(tm?(tm.speedMult||1.0) :1.0);
const effRng=(cfg.maxRange||340)*(tm?(tm.rangeMult||1.0) :1.0);
this.projectiles.push({
owner:cfg.owner||"player",
attackerRef:cfg.attackerRef||null,
isKillerMove:Boolean(cfg.isKillerMove||this._castingKillerMove),
name:cfg.name||"Cổ Thuật",
skillRank:cfg.skillRank||1,
path:cfg.path||"Phong Đạo",
vfxShape:cfg.vfxShape||null,
x:cfg.x,
y:cfg.y,
startX:cfg.x,
startY:cfg.y,
vx:Math.cos(cfg.angle)*effSpd,
vy:Math.sin(cfg.angle)*effSpd,
speed:effSpd,
angle:cfg.angle,
spinAngle:0,
maxRange:effRng,
radius:cfg.radius||18,
damage:cfg.damage||18,
color:cfg.color||"#38c992",
slowEffect:Math.max(cfg.slowEffect||0,tm?(tm.slowEffect||0) :0),
lifesteal:(cfg.lifesteal||0) + (tm?(tm.lifestealAdd||0) :0),
pierce:(cfg.pierce||1) + (tm?(tm.pierceBonus||0) :0),
armorPenPct:(cfg.armorPenPct||0) + (tm?(tm.armorPenPct||0) :0),
poiseBonus:(cfg.poiseBonus||0) + (tm?(tm.poiseBonus||0) :0),
homing:Boolean(cfg.homing),
spinning:Boolean(cfg.spinning),
ricochet:cfg.ricochet||0,
statusEffect:cfg.statusEffect||(tm?tm.statusEffect :null)||null,
trail:[],
hitTargets:new Set()
});
},
spawnOrbiter(cfg) {
if (this.orbiters.length>=8) this.orbiters.shift();
this.orbiters.push({
name:cfg.name||"Hộ Thân Nhận",
isKillerMove:Boolean(cfg.isKillerMove||this._castingKillerMove),
skillRank:cfg.skillRank||1,
color:cfg.color||"#4ce6ff",
damage:cfg.damage||15,
radius:cfg.radius||65,
angle:cfg.initialAngle!==undefined?cfg.initialAngle :Math.random()*Math.PI*2,
speed:cfg.speed||5.0,
duration:cfg.duration||5.0,
hitCooldowns:{}
});
},
spawnBeastPhantom(cfg) {
if (this.beastPhantoms.length>=6) this.beastPhantoms.shift();
this.beastPhantoms.push({
name:cfg.name||"Lực Đạo Thú Ảnh",
isKillerMove:Boolean(cfg.isKillerMove||this._castingKillerMove),
skillRank:cfg.skillRank||1,
icon:cfg.icon||"🐗",
x:cfg.x,
y:cfg.y,
startX:cfg.x,
startY:cfg.y,
vx:Math.cos(cfg.angle)*(cfg.speed||380),
vy:Math.sin(cfg.angle)*(cfg.speed||380),
angle:cfg.angle,
maxDistance:cfg.maxDistance||200,
radius:cfg.radius||38,
damage:cfg.damage||35,
color:cfg.color||"#e07a45",
stunDuration:cfg.stunDuration||1.2,
knockbackForce:cfg.knockbackForce||80,
hitTargets:new Set()
});
},
spawnSummon(cfg) {
this.summons.push({
id:`sum_${Date.now()}_${Math.random()}`,
name:cfg.name||"Huyết Chiến Thú",
skillRank:cfg.skillRank||1,
icon:cfg.icon||"🐺",
color:cfg.color||"#e03e3e",
x:cfg.x,
y:cfg.y,
hp:cfg.hp||100,
maxHp:cfg.hp||100,
atk:cfg.atk||20,
spd:155,
attackCooldown:0,
duration:cfg.duration||12
});
this.spawnFloatingText(cfg.x,cfg.y - 20,`Triệu Hồi ${cfg.name}!`,"#ff6b6b");
},
spawnLaserBeam(cfg) {
const owner=cfg.owner||"player";
const endX=cfg.x + Math.cos(cfg.angle)*cfg.length;
const endY=cfg.y + Math.sin(cfg.angle)*cfg.length;
if (this.beams.length>=8) this.beams.shift();
this.beams.push({
x1:cfg.x,
y1:cfg.y,
x2:endX,
y2:endY,
width:cfg.width||22,
color:cfg.color||"#7ef7f0",
vfxStyle:cfg.vfxStyle||null,
life:0.38,
maxLife:0.38
});
if (owner==="player"&&this.enemies) {
const allHostiles=this.enemies.getHostileTargetsInRadius(cfg.x,cfg.y,cfg.length + 40);
for (const t of allHostiles) {
const distToLine=this._pointToSegmentDistance(t.x,t.y,cfg.x,cfg.y,endX,endY);
if (distToLine<=(cfg.width / 2) + t.radius) {
this._applyPlayerDamageToTarget(t,cfg.damage,{
skillRank:cfg.skillRank||1,
isKillerMove:Boolean(cfg.isKillerMove||this._castingKillerMove),
color:cfg.color,
lifesteal:cfg.lifesteal||0,
statusEffect:cfg.statusEffect||"bleed"
});
}
}
} else if (owner!=="player"&&this.player&&this.player.hp>0) {
const distToLine=this._pointToSegmentDistance(this.player.x,this.player.y,cfg.x,cfg.y,endX,endY);
if (distToLine<=(cfg.width / 2) + this.player.radius) {
const res=this.player.takeDamage(cfg.damage,cfg.name||"Tôn Giả Quang Trụ",cfg.skillRank||null,cfg.attackerRef||null);
if (!res.dodged&& !res.blocked&&res.damageTaken>0) {
this.spawnFloatingText(this.player.x,this.player.y - 22,`-${res.damageTaken}`,"#ff4d4d");
}
}
}
},
triggerChainLightning(startX,startY,damage,maxJumps=3,color="#b75cff",skillRank=1) {
if (!this.enemies) return;
const visited=new Set();
let currX=startX;
let currY=startY;
let currDmg=damage;
for (let j=0;j<maxJumps;j++) {
const candidates=this.enemies.getHostileTargetsInRadius(currX,currY,240)
.filter(t=> !visited.has(t.id));
if (candidates.length===0) break;
candidates.sort((a,b)=>Math.hypot(a.x - currX,a.y - currY) - Math.hypot(b.x - currX,b.y - currY));
const nextTarget=candidates[0];
visited.add(nextTarget.id);
if (this.lightningArcs.length>=12) this.lightningArcs.shift();
this.lightningArcs.push({
x1:currX,
y1:currY,
x2:nextTarget.x,
y2:nextTarget.y,
color:color,
life:0.28
});
this._applyPlayerDamageToTarget(nextTarget,currDmg,{
skillRank:skillRank,
isKillerMove:Boolean(this._castingKillerMove),
color:color,
statusEffect:"stun"
});
currX=nextTarget.x;
currY=nextTarget.y;
currDmg=Math.max(4,Math.round(currDmg*0.80));
}
},
spawnAoEEffect(cfg) {
const tm=(cfg.owner!=="enemy"&&cfg.owner!=="npc")?this._activeGuTraitMods :null;
const effect={
owner:cfg.owner||"player",
isKillerMove:Boolean(cfg.isKillerMove||this._castingKillerMove),
name:cfg.name||"Sát Chiêu",
skillRank:cfg.skillRank||1,
path:cfg.path||null,
vfxStyle:cfg.vfxStyle||null,
x:cfg.x,
y:cfg.y,
radius:cfg.radius||80,
damage:cfg.damage||25,
color:cfg.color||"#ff5733",
duration:cfg.duration||0.45,
maxDuration:cfg.duration||0.45,
lifesteal:(cfg.lifesteal||0) + (tm?(tm.lifestealAdd||0) :0),
slowEffect:Math.max(cfg.slowEffect||0,tm?(tm.slowEffect||0) :0),
statusEffect:cfg.statusEffect||(tm?tm.statusEffect :null)||null,
armorPenPct:(cfg.armorPenPct||0) + (tm?(tm.armorPenPct||0) :0),
poiseBonus:(cfg.poiseBonus||0) + (tm?(tm.poiseBonus||0) :0),
knockbackForce:cfg.knockbackForce||0
};
if (this.aoeEffects.length>=10) this.aoeEffects.shift();
this.aoeEffects.push(effect);
this._spawnParticleBurst(cfg.x,cfg.y,effect.color,10);
if (effect.owner==="player"&&this.map&&typeof this.map.damageRocksInRadius==="function") {
this.map.damageRocksInRadius(effect.x,effect.y,effect.radius,effect.damage,this.player,this);
}
if (effect.owner==="player"&&this.enemies) {
const targets=this.enemies.getHostileTargetsInRadius(effect.x,effect.y,effect.radius);
for (const target of targets) {
const didPenetrate=this._applyPlayerDamageToTarget(target,effect.damage,effect);
if (didPenetrate!==false&&effect.knockbackForce>0) {
this._knockbackTarget(target,effect.x,effect.y,effect.knockbackForce);
}
}
} else if (effect.owner!=="player"&&this.player) {
const d=Math.hypot(this.player.x - effect.x,this.player.y - effect.y);
if (d<=effect.radius + this.player.radius&&(this.player.z||0)<26) {
const res=this.player.takeDamage(effect.damage,effect.name,effect.skillRank||null,effect.attackerRef||null);
if (!res.dodged&& !res.blocked&&res.damageTaken>0) {
this.spawnFloatingText(this.player.x,this.player.y - 18,`-${res.damageTaken}`,"#ff4d4d");
}
}
}
}
});
})(window);

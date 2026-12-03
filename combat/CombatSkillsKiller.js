(function (global) {
"use strict";

Object.assign(global.CombatSystem.prototype,{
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
this.spawnFloatingText(this.player.x,this.player.y - 26,checkComp.shortToast||"Thiếu Cổ Thành Phần!","#e05252");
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
if (global.VanCoPassiveSystem&&this.player&&typeof this.player.restoreVirtualShield==="function") {
const _kpp=global.VanCoPassiveSystem.getPathPassive(this.player.mainPath);
if (_kpp&&_kpp.kmShieldPct>0&&(this.player.maxVirtualShield||0)>0) {
const _ksG=this.player.restoreVirtualShield(Math.round(this.player.maxVirtualShield*_kpp.kmShieldPct));
if (_ksG>0) this.spawnFloatingText(this.player.x,this.player.y - 36,`♟️ Thiên Cơ Giáp Ảo +${Math.round(_ksG)}`,"#7ef7f0");
}
}
const cdBonus=this.skillSystem?this.skillSystem.getCooldownMultiplier(this.player) :1.0;
this.killerCooldowns[move.id]=Number(Math.max(1.4,(move.cooldown||5.5)*mInfo.cdMult*cdBonus).toFixed(2));
const _cLockMap=(typeof this.guSystem.getGuLockMap==="function")?this.guSystem.getGuLockMap() :new Map();
const _cAliases=(global.GuSystem&&global.GuSystem.LEGACY_GU_ALIASES)||{};
for (const reqId of move.requiredGuIds) {
const _rId=_cAliases[reqId]?_cAliases[reqId].id :reqId;
const compGu=this.guSystem.ownedGuList.find(g=>{
if (!g||g.id!==_rId|| !g.isRefined) return false;
const lk=_cLockMap.get(g.instanceId);
if (lk&&lk.source==="gu_house") return false;
return Boolean(g.noFoodNeeded||g.id==="xuan_thu_thien_gu"||g.hunger===undefined||g.hunger>0);
});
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
const _kmPureAtkAdd=Math.round((this.player.atk||0)*0.30);
const totalPower=Math.max(20,Math.round((move.power*daoAmp.multiplier*venEssenceBoost*mInfo.dmgMult*_kmRoleDmgM + _kmPureAtkAdd)*backlashMult));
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
}
});

})(window);

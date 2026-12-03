(function (global) {
"use strict";
const {VENERABLE_MAX_SINGLE_HIT_DAMAGE,VENERABLE_MAX_KILLER_MOVE_DAMAGE,VENERABLE_MAX_REFLECT_DAMAGE,BEAST_TEMPLATES,INITIAL_FACTIONS,INITIAL_NPCS}=global.VanCoEnemyData;
class EnemyManager {
constructor() {
this.map=null;
this.player=null;
this.guSystem=null;
this.ui=null;
this.beasts=[];
this.npcs=[];
this.factions=[];
this.quests=[];
this.nextBeastId=1;
this.worldSimulationTimer=0;
this.marketFluctuationFactor=1.0;
this.reset();
}
init(systems) {
this.map=systems.map||null;
this.player=systems.player||null;
this.guSystem=systems.guSystem||null;
this.ui=systems.ui||null;
}
reset() {
this.beasts=[];
this.npcs=[];
this.factions=JSON.parse(JSON.stringify(INITIAL_FACTIONS));
this.quests=this._createInitialQuests();
this.nextBeastId=1;
this.worldSimulationTimer=25;
this.marketFluctuationFactor=1.0;
this._spawnInitialBeasts();
this._spawnInitialNpcs();
}
_createInitialQuests() {
return [
{
id:"q_hunt_wolves",
title:"Thanh Trừ Dã Thú Quanh Chiến Trường",
category:"Chính Đạo",
type:"kill_beast",
progress:0,
target:5,
completed:false,
rewardStones:35,
rewardHumanQi:8,
rewardText:"35 Nguyên Thạch + 8 Nhân Khí + Hảo cảm Cổ Nguyệt Sơn Trại",
description:"Đàn dã thú và cổ sư địch đang uy hiếp chiến trường. Hãy tiêu diệt 5 mục tiêu trong ải."
},
{
id:"q_gather_resources",
title:"Tích Lũy Tư Lương Tu Luyện",
category:"Trung Lập",
type:"harvest_node",
progress:0,
target:4,
completed:false,
rewardStones:25,
rewardHumanQi:5,
rewardText:"25 Nguyên Thạch + 5 Nhân Khí + 1x Nguyệt Lan Hoa",
description:"Đến các mỏ khoáng hoặc bụi thảo dược rải rác trên bản đồ, nhấn phím [E] khai thác 4 lần tài nguyên."
},
{
id:"q_slay_beast_king",
title:"Trảm Sát Thủ Lĩnh Chinh Phạt",
category:"Cơ Duyên",
type:"kill_boss",
progress:0,
target:1,
completed:false,
rewardStones:80,
rewardHumanQi:20,
rewardText:"80 Nguyên Thạch + 20 Nhân Khí + 1x Đãng Hồn Thạch Đan",
description:"Đánh bại một Thủ Lĩnh Ải (Bách Thú Vương, Tộc Trưởng, Cổ Tiên hoặc Tôn Giả) trong Bản Đồ Lịch Luyện."
}
];
}
_spawnInitialBeasts() {
this.beasts=[];
const regions=(global.MapManager&&global.MapManager.WORLD_REGIONS)||[];
for (const reg of regions) {
if (reg.id==="trade_city") continue;
const matchingTemplates=Object.values(BEAST_TEMPLATES).filter(
t=>t.regions.includes(reg.id)
);
if (matchingTemplates.length===0) continue;
const count=reg.id==="clan_territory"?2 :5;
for (let i=0;i<count;i++) {
const tpl=matchingTemplates[i % matchingTemplates.length];
const bx=Math.round(reg.x + 80 + Math.random()*(reg.width - 160));
const by=Math.round(reg.y + 80 + Math.random()*(reg.height - 160));
this._createBeastEntity(tpl,bx,by,reg.id);
}
}
}
_createBeastEntity(tpl,x,y,regionId) {
const beast={
id:`beast_${this.nextBeastId++}`,
entityType:"beast",
typeId:tpl.typeId,
name:tpl.name,
title:tpl.title,
icon:tpl.icon,
rank:tpl.rank,
isBoss:Boolean(tpl.isBoss),
isElite:false,
isHuman:false,
isVenerable:false,
x:x,
y:y,
spawnX:x,
spawnY:y,
regionId:regionId,
radius:tpl.isBoss?20 :14,
hp:tpl.hp,
maxHp:tpl.hp,
shieldHp:0,
maxShieldHp:0,
atk:tpl.atk,
def:tpl.def,
spd:tpl.spd,
aggroRange:tpl.aggroRange,
attackRange:tpl.attackRange,
rangedGuId:tpl.rangedGuId||null,
projectileColor:tpl.projectileColor||"#5cc995",
color:tpl.color,
drops:tpl.drops||[],
aiState:"patrol",
patrolTargetX:x,
patrolTargetY:y,
patrolTimer:2 + Math.random()*4,
attackCooldown:0,
dashSkillCooldown:4 + Math.random()*4,
slowTimer:0,
slowFactor:1.0,
calledAllies:false,
isHostile:true,
isDead:false,
respawnTimer:0
};
this.beasts.push(beast);
return beast;
}
_spawnInitialNpcs() {
this.npcs=INITIAL_NPCS.map(cfg=>this._hydrateNpcObject({...cfg}));
}
_hydrateNpcObject(npcData) {
const npc={
...npcData,
entityType:"npc",
radius:14,
isDead:Boolean(npcData.isDead),
isHostile:Boolean(npcData.isHostile),
lethalCombat:Boolean(npcData.lethalCombat),
aiState:npcData.aiState||"idle",
aiStateText:npcData.aiStateText||"Đang tuần tra lãnh địa",
aiTimer:3 + Math.random()*5,
targetX:npcData.x,
targetY:npcData.y,
attackCooldown:0,
slowTimer:0,
slowFactor:1.0,
respawnTimer:npcData.respawnTimer||0
};
npc.getGreetingDialogue=(player)=>{
if (npc.relation>=30) {
return `Đạo hữu ${player?player.name :""} đến thật đúng lúc! Gần đây thiên địa linh khí biến động, ta vừa thu thập được ít cổ tài thượng hạng.`;
}
if (npc.relation<0) {
return `Hừ, khí tức trên người ngươi đầy mùi máu tanh. Nếu không có việc giao dịch bằng Nguyên Thạch thì chớ lại gần ta!`;
}
return `Tại hạ là ${npc.name} thuộc ${npc.factionName}. Thế giới Cổ Sư cá lớn nuốt cá bé, muốn sống sót thì phải không ngừng thăng Chuyển Cổ Trùng và Sát Chiêu.`;
};
npc.becomeHostile=(isLethal=false)=>{
npc.isHostile=true;
npc.lethalCombat=Boolean(isLethal);
npc.aiState="combat";
npc.aiStateText=isLethal?"Đang tử chiến với ngươi!" :"Đang tỷ thí cổ thuật";
if (isLethal) {
npc.relation=Math.min(-50,npc.relation - 60);
}
};
return npc;
}
update(dt,player,mapManager,combatSystem) {
for (const beast of this.beasts) {
if (beast.isDead) {
if (beast.isTrainingCustom) continue;
beast.respawnTimer -=dt;
if (beast.respawnTimer<=0) {
beast.isDead=false;
beast.hp=beast.maxHp;
beast.shieldHp=0;
beast.x=beast.spawnX;
beast.y=beast.spawnY;
beast.aiState="patrol";
beast.calledAllies=false;
}
continue;
}
if (beast.isTrainingCustom&&global.vanCoTienDoGame&&global.vanCoTienDoGame.trainingSandbox) {
global.vanCoTienDoGame.trainingSandbox.updateCustomEnemyAI(beast,dt,player,mapManager,combatSystem);
} else if (beast.isHuman) {
this._updateHumanCultivatorAI(beast,dt,player,mapManager,combatSystem);
} else {
this._updateBeastAI(beast,dt,player,mapManager,combatSystem);
}
}
for (const npc of this.npcs) {
if (npc.isDead) {
npc.respawnTimer -=dt;
if (npc.respawnTimer<=0) {
npc.isDead=false;
npc.isHostile=false;
npc.hp=npc.maxHp;
npc.x=npc.homeX;
npc.y=npc.homeY;
npc.aiState="cultivate";
npc.aiStateText="Vừa bình phục thương thế";
}
continue;
}
this._updateNpcAI(npc,dt,player,mapManager,combatSystem);
}
this.worldSimulationTimer -=dt;
if (this.worldSimulationTimer<=0) {
this.worldSimulationTimer=45;
this._simulateWorldAndFactions();
}
}
_getEnemyRealmPressureMult(attacker,player) {
if (!attacker|| !player|| !player.aperture) return 1.0;
const eRank=attacker.rank||1;
const pRank=player.aperture.rank||1;
if (eRank<=pRank) return 1.0;
const diff=eRank - pRank;
let mult=1 + diff*0.30;
if (eRank>=6&&pRank<=5) mult*=2.2;
return mult;
}
_computeBossEffectiveDamage(boss,player,scaleMult=1.0,isKillerMove=false) {
const isVen=Boolean(boss.isVenerable);
const enrageMult=boss.phase3Triggered?(isVen?1.95 :1.45) :(boss.enraged?(isVen?1.68 :1.35) :1.0);
const realmPressure=this._getEnemyRealmPressureMult(boss,player);
const rawDmg=Math.round((boss.atk||100)*scaleMult*enrageMult*realmPressure);
if (isVen) {
const maxCap=isKillerMove
?VENERABLE_MAX_KILLER_MOVE_DAMAGE
:VENERABLE_MAX_SINGLE_HIT_DAMAGE;
return Math.min(rawDmg,maxCap);
}
return rawDmg;
}
_updateHumanCultivatorAI(boss,dt,player,mapManager,combatSystem) {
const isVen=Boolean(boss.isVenerable);
if (boss.staggeredTimer&&boss.staggeredTimer>0) {
boss.staggeredTimer=Math.max(0,boss.staggeredTimer - dt);
return;
}
if (boss.isStageBoss&& !boss.phase2Triggered&&boss.hp>0&&boss.hp<=boss.maxHp*0.55) {
boss.phase2Triggered=true;
const sh=Math.round(boss.maxHp*(isVen?0.50 :0.22));
boss.shieldHp=Math.max(boss.shieldHp||0,sh);
if (combatSystem) {
combatSystem.triggerScreenShake(8,0.28);
combatSystem.spawnFloatingText(boss.x,boss.y - 48,`⚡ GIAI ĐOẠN 2: 【${boss.name}】 GIẢI PHÓNG SÁT CHIÊU!`,"#ffd700");
}
if (this.ui) {
this.ui.addLog(`⚠️ Thủ Lĩnh 【${boss.name}】 tiến vào GIAI ĐOẠN 2 — Tốc độ xuất chiêu tăng mạnh & triển khai liên hoàn trận!`,"danger");
}
}
if ((boss.isStageBoss||boss.isElite)&& !boss.enraged&&boss.hp>0&&boss.hp<=boss.maxHp*0.42) {
boss.enraged=true;
if (combatSystem) {
combatSystem.spawnFloatingText(boss.x,boss.y - 42,isVen?"🔥 TÔN GIẢ ĐẠO CHỦ CUỒNG BẠO (+68% SÁT LỰC)!" :"🔥 CUỒNG BẠO ĐẠO CƠ (+35% SÁT LỰC)!","#ff4d4d");
}
}
if (isVen&& !boss.phase3Triggered&&boss.hp>0&&boss.hp<=boss.maxHp*0.24) {
boss.phase3Triggered=true;
const sh3=Math.round(boss.maxHp*0.42);
boss.shieldHp=Math.max(boss.shieldHp||0,sh3);
boss.maxShieldHp=Math.max(boss.maxShieldHp||0,sh3);
if (combatSystem) {
combatSystem.triggerScreenShake(12,0.36);
combatSystem.spawnFloatingText(boss.x,boss.y - 54,`👑 GIAI ĐOẠN 3: 【${boss.name}】 TÔN GIẢ TUYỆT CẢNH BỘC PHÁT!`,"#00e5ff");
}
if (this.ui) {
this.ui.addLog(`👑 Tôn Giả 【${boss.name}】 kích phát TUYỆT CẢNH ĐẠO CHỦ — +42% Hộ Thuẫn & Sát Lực cực đại!`,"danger");
}
}
if (isVen&&boss.hp>0&&(boss.shieldHp||0)>0&&(boss.maxShieldHp||0)>0&&boss.shieldHp<boss.maxShieldHp) {
boss.shieldHp=Math.min(boss.maxShieldHp,boss.shieldHp + boss.maxHp*0.012*dt);
}
const cdSpeedMult=boss.phase3Triggered?(isVen?1.85 :1.35) :(boss.enraged?(isVen?1.65 :1.28) :1.0);
if (boss.attackCooldown>0) boss.attackCooldown -=dt*cdSpeedMult;
if (boss.guSkillCooldown>0) boss.guSkillCooldown -=dt*cdSpeedMult;
if (boss.defGuCooldown>0) boss.defGuCooldown -=dt*cdSpeedMult;
if (boss.moveGuCooldown>0) boss.moveGuCooldown -=dt*cdSpeedMult;
if (boss.healGuCooldown>0) boss.healGuCooldown -=dt*cdSpeedMult;
if (boss.killerMoveCooldown>0) boss.killerMoveCooldown -=dt*cdSpeedMult;
if (boss.slowTimer>0) {
boss.slowTimer -=dt;
if (boss.slowTimer<=0) boss.slowFactor=1.0;
}
if (!player||player.hp<=0) return;
const effectiveSpd=boss.spd*boss.slowFactor*(boss.enraged?1.25 :1.0);
const distToPlayer=Math.hypot(player.x - boss.x,player.y - boss.y);
const angleToPlayer=Math.atan2(player.y - boss.y,player.x - boss.x);
if (boss.telegraphState) {
if (isVen&&boss.telegraphState.timer>boss.telegraphState.maxTimer*0.35) {
boss.telegraphState.x +=(player.x - boss.telegraphState.x)*dt*3.2;
boss.telegraphState.y +=(player.y - boss.telegraphState.y)*dt*3.2;
}
boss.telegraphState.timer -=dt;
if (boss.telegraphState.timer<=0) {
const ts=boss.telegraphState;
boss.telegraphState=null;
this._executeBossKillerMoveImpact(boss,ts,player,combatSystem);
}
return;
}
const _rfBrawlStage=Boolean(global.vanCoTienDoGame&&global.vanCoTienDoGame.activeStage&&global.vanCoTienDoGame.activeStage.id==="stage_21");
if (_rfBrawlStage) {
// Luật Nghịch Lưu Hà: Boss & Cổ Tiên địch cũng KHÔNG được dùng Cổ — lao vào đấm đá cận chiến!
const meleeReach=(boss.radius||20) + (player.radius||14) + 28;
if (distToPlayer>meleeReach - 6) {
this._moveEntity(boss,Math.cos(angleToPlayer)*effectiveSpd*1.08,Math.sin(angleToPlayer)*effectiveSpd*1.08,dt,mapManager);
}
if (boss.isStageBoss&&(boss.killerMoveCooldown||0)<=0&&distToPlayer<=145) {
boss.killerMoveCooldown=5.2;
boss.telegraphState={
name:"🦵 Cú Đá Xoay Phá Lãng (Cận Chiến)",
patternIndex:0,
isMeleeBrawl:true,
x:boss.x,
y:boss.y,
radius:135,
timer:0.75,
maxTimer:0.75,
color:"#ffd700"
};
if (combatSystem) combatSystem.spawnFloatingText(boss.x,boss.y - 42,"🦵 Tụ Lực Đá Xoay!","#ffd700");
return;
}
if (distToPlayer<=meleeReach&&(boss.attackCooldown||0)<=0&&combatSystem) {
boss.attackCooldown=boss.isStageBoss?0.85 :1.15;
const punchDmg=this._computeBossEffectiveDamage(boss,player,0.92,false);
const actualDmg=player.takeDamage(punchDmg,"👊 Quyền Cước Nghịch Lưu");
combatSystem.spawnFloatingText(player.x,player.y - 26,`👊 -${actualDmg}`,"#ff8a65");
combatSystem.spawnAoEEffect({owner:"enemy",attackerRef:boss,name:"👊 Quyền Cước",skillRank:boss.rank,x:(boss.x + player.x)*0.5,y:(boss.y + player.y)*0.5,radius:36,damage:0,color:"#ffd700",duration:0.16});
}
return;
}
if (distToPlayer>(boss.aggroRange||560)*1.4&& !boss.isStageBoss) {
boss.patrolTimer=(boss.patrolTimer||0) - dt;
if (boss.patrolTimer<=0) {
boss.patrolTimer=3 + Math.random()*4;
boss.patrolTargetX=boss.spawnX + (Math.random() - 0.5)*420;
boss.patrolTargetY=boss.spawnY + (Math.random() - 0.5)*420;
}
const dPatrol=Math.hypot(boss.patrolTargetX - boss.x,boss.patrolTargetY - boss.y);
if (dPatrol>16) {
const pAng=Math.atan2(boss.patrolTargetY - boss.y,boss.patrolTargetX - boss.x);
this._moveEntity(boss,Math.cos(pAng)*effectiveSpd*0.55,Math.sin(pAng)*effectiveSpd*0.55,dt,mapManager);
}
return;
}
if (boss.isStageBoss||boss.isElite) {
const shieldTriggerHpRatio=isVen?0.95 :0.85;
if (
(!boss.shieldHp||boss.shieldHp<=0)&&
boss.hp<=boss.maxHp*shieldTriggerHpRatio&&
(boss.defGuCooldown||0)<=0
) {
boss.defGuCooldown=isVen?6.2 :(boss.isStageBoss?11.0 :14.5);
const shieldPct=isVen?0.45 :(boss.rank>=6?0.22 :0.18);
const shieldVal=Math.round(boss.maxHp*shieldPct);
boss.shieldHp=shieldVal;
boss.maxShieldHp=shieldVal;
const defGuName=boss.defGuName||(isVen?"Cửu Chuyển Vạn Pháp Bất Xâm Ấn" :"Kim Chung Phòng Ngự Cổ");
if (combatSystem) {
combatSystem.spawnFloatingText(boss.x,boss.y - 34,`🛡️ ${defGuName} (+${shieldVal})`,"#ffd700");
}
}
}
if (boss.isStageBoss) {
const maxHeals=isVen?5 :(boss.rank>=6?2 :1);
boss.healsUsed=boss.healsUsed||0;
if (
boss.hp<boss.maxHp*0.48&&
boss.healsUsed<maxHeals&&
(boss.healGuCooldown||0)<=0
) {
boss.healsUsed +=1;
boss.healGuCooldown=isVen?10.5 :15.0;
const healVal=Math.round(boss.maxHp*(isVen?0.24 :0.18));
boss.hp=Math.min(boss.maxHp,boss.hp + healVal);
const healName=isVen
?"Cửu Chuyển Sát Chiêu: Vạn Kiếp Trường Sinh Nguyên"
:(boss.rank>=6?"Tiên Nguyên Bảo Liên Cổ" :"Xuân Quang Trị Liệu Cổ");
if (combatSystem) {
combatSystem.spawnFloatingText(boss.x,boss.y - 38,`💚 ${healName} (+${healVal.toLocaleString("vi-VN")} HP)`,"#4cd964");
}
}
}
if ((boss.isStageBoss||boss.isElite)&&(boss.moveGuCooldown||0)<=0&&distToPlayer<600) {
boss.moveGuCooldown=isVen?4.5 :(boss.isStageBoss?6.5 :9.0);
const strafeDir=Math.random()<0.5?1 :-1;
const dashAngle=distToPlayer<145
?angleToPlayer + Math.PI + (Math.random() - 0.5)*0.8
:angleToPlayer + strafeDir*0.65;
const dashDist=isVen?210 :(boss.rank>=6?165 :120);
const nx=boss.x + Math.cos(dashAngle)*dashDist;
const ny=boss.y + Math.sin(dashAngle)*dashDist;
if (!mapManager||mapManager.isWalkable(nx,ny,boss.radius)) {
boss.x=nx;
boss.y=ny;
const moveGuName=boss.moveGuName||(isVen?"Định Tiên Du Cửu Chuyển" :"Thanh Phong Thân Pháp Cổ");
if (combatSystem) {
combatSystem.spawnFloatingText(boss.x,boss.y - 26,`💨 ${moveGuName}!`,"#6ce6b8");
}
}
}
if (boss.isStageBoss&&(boss.killerMoveCooldown||0)<=0&&distToPlayer<=680) {
boss.killerMoveCooldown=isVen?2.3 :Math.max(4.4,8.2 - boss.rank*0.42);
let kmName=boss.killerMoveName||"Tiên Đạo Sát Chiêu";
let kmIndex=0;
if (Array.isArray(boss.killerMoveList)&&boss.killerMoveList.length>0) {
boss.currentKillerMoveIdx=((boss.currentKillerMoveIdx||0) + 1) % boss.killerMoveList.length;
kmIndex=boss.currentKillerMoveIdx;
kmName=boss.killerMoveList[kmIndex];
}
const warnRadius=isVen?290 :(115 + boss.rank*18);
const castTime=isVen?0.72 :(boss.rank>=8?0.90 :1.05);
boss.telegraphState={
name:kmName,
patternIndex:kmIndex,
x:player.x,
y:player.y,
radius:warnRadius,
timer:castTime,
maxTimer:castTime,
color:boss.projectileColor||"#ff4d4d"
};
if (combatSystem) {
combatSystem.spawnFloatingText(boss.x,boss.y - 44,`👑 Sát Chiêu: 【${kmName}】!`,"#ffd700");
}
if (this.ui) {
this.ui.addLog(`⚠️ [${boss.name}] phát động 【${kmName}】! Hãy dùng Thân Pháp lướt khỏi vùng cảnh báo!`,"danger");
}
return;
}
boss.strafeAngleOffset=(boss.strafeAngleOffset||0.55);
if (Math.random()<0.025) boss.strafeAngleOffset= -boss.strafeAngleOffset;
const preferredDist=isVen?245 :(boss.isStageBoss?210 :175);
if (distToPlayer>preferredDist + 45) {
const moveAng=angleToPlayer + boss.strafeAngleOffset*0.45;
this._moveEntity(boss,Math.cos(moveAng)*effectiveSpd,Math.sin(moveAng)*effectiveSpd,dt,mapManager);
} else if (distToPlayer<preferredDist - 45) {
const retreatAng=angleToPlayer + Math.PI + boss.strafeAngleOffset*0.4;
this._moveEntity(boss,Math.cos(retreatAng)*effectiveSpd*0.85,Math.sin(retreatAng)*effectiveSpd*0.85,dt,mapManager);
} else {
const orbitAng=angleToPlayer + (boss.strafeAngleOffset>0?Math.PI / 2 :-Math.PI / 2);
this._moveEntity(boss,Math.cos(orbitAng)*effectiveSpd*0.78,Math.sin(orbitAng)*effectiveSpd*0.78,dt,mapManager);
}
if (distToPlayer<=(boss.attackRange||480)&&(boss.attackCooldown||0)<=0&&combatSystem) {
boss.attackCooldown=isVen?0.74 :(boss.isStageBoss?1.05 :1.42);
let guAttackName=boss.attackGuName||`${boss.name} Cổ Thuật`;
if (Array.isArray(boss.guLoadout)&&boss.guLoadout.length>0) {
boss.currentGuLoadoutIdx=((boss.currentGuLoadoutIdx||0) + 1) % boss.guLoadout.length;
guAttackName=boss.guLoadout[boss.currentGuLoadoutIdx];
if (isVen&&Math.random()<0.55) {
combatSystem.spawnFloatingText(boss.x,boss.y - 28,`🪲 ${guAttackName}`,boss.projectileColor||"#7ef7f0");
}
}
const shotCount=isVen?9 :(boss.isStageBoss?Math.min(3,1 + Math.floor(boss.rank / 3)) :(boss.isElite?2 :1));
const spread=isVen?0.65 :0.40;
const perShotScale=isVen?1.02 :(shotCount>=4?0.72 :(shotCount>=2?0.85 :1.0));
const projDamage=this._computeBossEffectiveDamage(boss,player,perShotScale,false);
for (let i=0;i<shotCount;i++) {
const offset=shotCount===1?0 :-spread / 2 + (spread / (shotCount - 1))*i;
combatSystem.spawnProjectile({
owner:"enemy",
attackerRef:boss,
name:guAttackName,
skillRank:boss.rank,
x:boss.x + Math.cos(angleToPlayer + offset)*20,
y:boss.y + Math.sin(angleToPlayer + offset)*20,
angle:angleToPlayer + offset,
speed:(isVen?560 :410) + boss.rank*20,
maxRange:(boss.attackRange||480) + 140,
radius:isVen?24 :(16 + Math.min(8,boss.rank)),
damage:projDamage,
color:boss.projectileColor||"#ff5733",
homing:isVen&&(i===0||i===shotCount - 1),
spinning:isVen
});
}
}
}
}
EnemyManager._INTERNAL={VENERABLE_MAX_SINGLE_HIT_DAMAGE,VENERABLE_MAX_KILLER_MOVE_DAMAGE,VENERABLE_MAX_REFLECT_DAMAGE,BEAST_TEMPLATES,INITIAL_FACTIONS,INITIAL_NPCS};
global.EnemyManager=EnemyManager;
})(window);

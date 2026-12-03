(function (global) {
"use strict";
const EnemyManager=global.EnemyManager;
const {VENERABLE_MAX_SINGLE_HIT_DAMAGE,VENERABLE_MAX_KILLER_MOVE_DAMAGE,VENERABLE_MAX_REFLECT_DAMAGE,BEAST_TEMPLATES,INITIAL_FACTIONS,INITIAL_NPCS}=EnemyManager._INTERNAL;
Object.assign(EnemyManager.prototype,{
_executeBossKillerMoveImpact(boss,telegraph,player,combatSystem) {
if (!combatSystem) return;
const isVen=Boolean(boss.isVenerable);
const killerDmg=this._computeBossEffectiveDamage(
boss,
player,
isVen?2.95 :(boss.rank>=6?1.85 :1.65),
true
);
combatSystem.triggerScreenShake(isVen?14 :(4 + boss.rank),isVen?0.38 :0.28);
combatSystem.spawnAoEEffect({
owner:"enemy",
attackerRef:boss,
name:telegraph.name,
skillRank:boss.rank,
x:telegraph.x,
y:telegraph.y,
radius:telegraph.radius,
damage:killerDmg,
color:telegraph.color,
duration:isVen?0.65 :0.55
});
if (isVen&&player) {
const subDmg=this._computeBossEffectiveDamage(boss,player,1.30,true);
for (let k=0;k<8;k++) {
const subAng=(Math.PI / 4)*k + (telegraph.patternIndex*0.4);
const sx=telegraph.x + Math.cos(subAng)*185;
const sy=telegraph.y + Math.sin(subAng)*185;
combatSystem.spawnAoEEffect({
owner:"enemy",
attackerRef:boss,
name:`${telegraph.name} (Dư Chấn)`,
skillRank:9,
x:sx,
y:sy,
radius:130,
damage:subDmg,
color:"#b75cff",
duration:0.55
});
}
}
if (telegraph.isMeleeBrawl) return;
if (boss.rank>=3) {
const ringCount=isVen?16 :Math.min(12,4 + boss.rank);
const ringProjDmg=this._computeBossEffectiveDamage(boss,player,isVen?0.95 :0.82,false);
for (let i=0;i<ringCount;i++) {
const ang=(Math.PI*2*i) / ringCount;
combatSystem.spawnProjectile({
owner:"enemy",
attackerRef:boss,
name:telegraph.name,
skillRank:boss.rank,
x:boss.x + Math.cos(ang)*22,
y:boss.y + Math.sin(ang)*22,
angle:ang,
speed:(isVen?500 :380) + boss.rank*20,
maxRange:(isVen?600 :340) + boss.rank*25,
radius:isVen?22 :18,
damage:ringProjDmg,
color:telegraph.color,
homing:isVen&&(i % 3===0),
spinning:true
});
}
}
if (isVen&&player&&typeof combatSystem.spawnLaserBeam==="function") {
const aimAngle=Math.atan2(player.y - boss.y,player.x - boss.x);
const beamCount=7;
const beamDmg=this._computeBossEffectiveDamage(boss,player,1.65,true);
for (let b=0;b<beamCount;b++) {
const offset=(b - 3)*0.15;
combatSystem.spawnLaserBeam({
owner:"enemy",
attackerRef:boss,
name:telegraph.name,
skillRank:9,
x:boss.x,
y:boss.y,
angle:aimAngle + offset,
length:820,
width:48,
damage:beamDmg,
color:telegraph.color
});
}
}
},
_updateBeastAI(beast,dt,player,mapManager,combatSystem) {
if (beast.staggeredTimer&&beast.staggeredTimer>0) {
beast.staggeredTimer=Math.max(0,beast.staggeredTimer - dt);
return;
}
if (beast.attackCooldown>0) beast.attackCooldown -=dt;
if (beast.dashSkillCooldown>0) beast.dashSkillCooldown -=dt;
if (beast.slowTimer>0) {
beast.slowTimer -=dt;
if (beast.slowTimer<=0) beast.slowFactor=1.0;
}
const effectiveSpd=beast.spd*beast.slowFactor;
const distToPlayer=player?Math.hypot(player.x - beast.x,player.y - beast.y) :9999;
if (beast.hp<beast.maxHp*0.18&& !beast.isBoss&& !beast.isElite) {
beast.aiState="retreat";
if (!beast.calledAllies) {
beast.calledAllies=true;
this._alertNearbyBeasts(beast,360);
if (combatSystem) {
combatSystem.spawnFloatingText(beast.x,beast.y - 24,"Hú gọi bầy đàn!","#ff9f43");
}
}
} else if (player&&player.hp>0&&distToPlayer<=beast.aggroRange) {
beast.aiState="chase";
} else if (distToPlayer>beast.aggroRange*1.5) {
beast.aiState="patrol";
}
if ((beast.isBoss||beast.isElite)&& !beast.enraged&&beast.hp>0&&beast.hp<=beast.maxHp*0.40) {
beast.enraged=true;
if (combatSystem) {
combatSystem.spawnFloatingText(beast.x,beast.y - 34,"🔥 THÚ VƯƠNG CUỒNG BẠO (+35% SÁT LỰC)!","#ff4d4d");
}
}
const enrageMult=beast.enraged?1.35 :1.0;
const beastSpd=effectiveSpd*(beast.enraged?1.20 :1.0);
const realmPressure=this._getEnemyRealmPressureMult(beast,player);
if (beast.aiState==="retreat"&&player) {
const fleeAngle=Math.atan2(beast.y - player.y,beast.x - player.x);
this._moveEntity(beast,Math.cos(fleeAngle)*beastSpd*0.9,Math.sin(fleeAngle)*beastSpd*0.9,dt,mapManager);
beast.hp=Math.min(beast.maxHp,beast.hp + Math.max(3,beast.maxHp*0.025)*dt);
} else if (beast.aiState==="chase"&&player) {
const angleToPlayer=Math.atan2(player.y - beast.y,player.x - beast.x);
if ((beast.isElite||beast.isBoss)&&(beast.dashSkillCooldown||0)<=0&&distToPlayer<380&&distToPlayer>65) {
beast.dashSkillCooldown=beast.isBoss?4.5 :6.5;
const leapDist=135;
const nx=beast.x + Math.cos(angleToPlayer)*leapDist;
const ny=beast.y + Math.sin(angleToPlayer)*leapDist;
if (!mapManager||mapManager.isWalkable(nx,ny,beast.radius)) {
beast.x=nx;
beast.y=ny;
}
if (combatSystem) {
combatSystem.spawnFloatingText(beast.x,beast.y - 24,`💥 Thú Vương Phác Kích!`,"#ff9f43");
combatSystem.spawnAoEEffect({
owner:"enemy",
attackerRef:beast,
name:`${beast.name} Giẫm Đạp`,
skillRank:beast.rank,
x:beast.x,
y:beast.y,
radius:(beast.isBoss?105 :75) + beast.rank*12,
damage:Math.round(beast.atk*(beast.isBoss?1.50 :1.25)*enrageMult*realmPressure),
color:beast.color||"#ff5733",
duration:0.42
});
}
}
const flankOffset=((parseInt(beast.id.replace(/\D/g,""),10)||1) % 2===0?1 :-1)*0.24;
if (distToPlayer>beast.attackRange*0.85) {
const moveAngle=distToPlayer>140?angleToPlayer + flankOffset :angleToPlayer;
this._moveEntity(beast,Math.cos(moveAngle)*beastSpd,Math.sin(moveAngle)*beastSpd,dt,mapManager);
}
if (distToPlayer<=beast.attackRange&&beast.attackCooldown<=0) {
beast.attackCooldown=(beast.rangedGuId?1.26 :0.96) / (beast.enraged?1.28 :1.0);
const finalBeastDmg=Math.round(beast.atk*enrageMult*realmPressure);
if (beast.rangedGuId&&combatSystem) {
const burst=beast.isBoss?Math.min(5,2 + Math.floor(beast.rank / 2)) :(beast.isElite?2 :1);
for (let b=0;b<burst;b++) {
const off=burst===1?0 :(b - (burst - 1) / 2)*0.20;
combatSystem.spawnProjectile({
owner:"enemy",
attackerRef:beast,
name:beast.name,
skillRank:beast.rank,
x:beast.x,
y:beast.y,
angle:angleToPlayer + off,
speed:400 + beast.rank*22,
maxRange:beast.attackRange + 85,
radius:16 + Math.min(6,beast.rank),
damage:finalBeastDmg,
color:beast.projectileColor
});
}
} else if (player) {
const dmgRes=player.takeDamage(finalBeastDmg,beast.name,beast.rank||1,beast);
if (combatSystem&& !dmgRes.dodged&& !dmgRes.blocked&&dmgRes.damageTaken>0) {
combatSystem.spawnFloatingText(player.x,player.y - 18,`-${dmgRes.damageTaken}`,"#ff4d4d");
}
}
}
} else {
beast.patrolTimer -=dt;
if (beast.patrolTimer<=0) {
beast.patrolTimer=2.5 + Math.random()*4.0;
beast.patrolTargetX=beast.spawnX + (Math.random() - 0.5)*440;
beast.patrolTargetY=beast.spawnY + (Math.random() - 0.5)*440;
}
const distToPatrol=Math.hypot(beast.patrolTargetX - beast.x,beast.patrolTargetY - beast.y);
if (distToPatrol>14) {
const ang=Math.atan2(beast.patrolTargetY - beast.y,beast.patrolTargetX - beast.x);
this._moveEntity(beast,Math.cos(ang)*effectiveSpd*0.55,Math.sin(ang)*effectiveSpd*0.55,dt,mapManager);
}
}
},
_alertNearbyBeasts(callerBeast,radius) {
for (const other of this.beasts) {
if (other.id===callerBeast.id||other.isDead) continue;
const d=Math.hypot(other.x - callerBeast.x,other.y - callerBeast.y);
if (d<=radius) {
other.aiState="chase";
}
}
},
_updateNpcAI(npc,dt,player,mapManager,combatSystem) {
if (npc.attackCooldown>0) npc.attackCooldown -=dt;
if (npc.slowTimer>0) {
npc.slowTimer -=dt;
if (npc.slowTimer<=0) npc.slowFactor=1.0;
}
const effectiveSpd=npc.spd*npc.slowFactor;
if (npc.isHostile&&player&&player.hp>0) {
const dist=Math.hypot(player.x - npc.x,player.y - npc.y);
if (!npc.lethalCombat&&npc.hp<=npc.maxHp*0.22) {
npc.isHostile=false;
npc.hp=Math.round(npc.maxHp*0.5);
npc.aiState="cultivate";
npc.aiStateText="Đang vận công hồi phục sau tỷ thí";
npc.relation +=5;
if (this.ui) {
this.ui.addLog(`[Tỷ Thí] ${npc.name} chắp tay nhận thua: "Cổ thuật của đạo hữu thật tinh diệu, tại hạ bái phục!" (+10 Nguyên Thạch chiến thắng)`,"cultivation");
}
player.primevalStones +=10;
return;
}
if (dist>650) {
npc.isHostile=false;
npc.aiState="patrol";
npc.aiStateText="Tuần tra cảnh giác";
return;
}
const ang=Math.atan2(player.y - npc.y,player.x - npc.x);
if (dist>180) {
this._moveEntity(npc,Math.cos(ang)*effectiveSpd,Math.sin(ang)*effectiveSpd,dt,mapManager);
} else if (dist<95) {
this._moveEntity(npc,-Math.cos(ang)*effectiveSpd*0.6,-Math.sin(ang)*effectiveSpd*0.6,dt,mapManager);
}
if (npc.attackCooldown<=0&&combatSystem) {
npc.attackCooldown=1.7;
combatSystem.spawnProjectile({
owner:"npc",
attackerRef:npc,
name:`${npc.name} Cổ Thuật`,
skillRank:npc.rank||1,
x:npc.x,
y:npc.y,
angle:ang,
speed:420,
maxRange:340,
radius:18,
damage:npc.atk,
color:npc.color
});
}
return;
}
npc.aiTimer -=dt;
if (npc.aiTimer<=0) {
npc.aiTimer=6 + Math.random()*8;
const roll=Math.random();
if (roll<0.35&&mapManager) {
const nearNode=mapManager.getNearestInteractableNode(npc.x,npc.y,520);
if (nearNode) {
npc.aiState="gather";
npc.targetX=nearNode.x;
npc.targetY=nearNode.y;
npc.aiStateText=`Đang khai thác ${nearNode.name}`;
} else {
npc.aiState="patrol";
npc.targetX=npc.homeX + (Math.random() - 0.5)*280;
npc.targetY=npc.homeY + (Math.random() - 0.5)*280;
npc.aiStateText="Đang dạo quanh tìm cơ duyên";
}
} else if (roll<0.68) {
npc.aiState="cultivate";
npc.aiStateText="Đang ngồi thiền ôn dưỡng Không Khiếu";
npc.primevalStones +=npc.rank*2;
npc.hp=Math.min(npc.maxHp,npc.hp + 25);
} else {
npc.aiState="patrol";
npc.targetX=npc.homeX + (Math.random() - 0.5)*260;
npc.targetY=npc.homeY + (Math.random() - 0.5)*260;
npc.aiStateText="Đang tuần tra lãnh địa";
}
}
if (npc.aiState==="patrol"||npc.aiState==="gather") {
const d=Math.hypot(npc.targetX - npc.x,npc.targetY - npc.y);
if (d>14) {
const ang=Math.atan2(npc.targetY - npc.y,npc.targetX - npc.x);
this._moveEntity(npc,Math.cos(ang)*effectiveSpd*0.5,Math.sin(ang)*effectiveSpd*0.5,dt,mapManager);
} else if (npc.aiState==="gather") {
npc.primevalStones +=3;
npc.aiState="cultivate";
npc.aiStateText="Thu hoạch xong, đang tĩnh tọa";
}
}
},
_moveEntity(entity,vx,vy,dt,mapManager) {
const nx=entity.x + vx*dt;
const ny=entity.y + vy*dt;
if (!mapManager||mapManager.isWalkable(nx,entity.y,entity.radius)) {
entity.x=nx;
}
if (!mapManager||mapManager.isWalkable(entity.x,ny,entity.radius)) {
entity.y=ny;
}
},
_simulateWorldAndFactions() {
this.marketFluctuationFactor=Number((0.85 + Math.random()*0.40).toFixed(2));
for (const npc of this.npcs) {
if (npc.isDead|| !Array.isArray(npc.shopInventory)) continue;
for (const item of npc.shopInventory) {
if (item.stock<3&&Math.random()<0.5) {
item.stock +=1;
}
}
}
const f1=this.factions[Math.floor(Math.random()*this.factions.length)];
const f2=this.factions[Math.floor(Math.random()*this.factions.length)];
if (f1&&f2&&f1.id!==f2.id) {
const delta=Math.floor(15 + Math.random()*35);
f1.power +=delta;
f2.power=Math.max(200,f2.power - Math.floor(delta*0.6));
if (this.ui) {
this.ui.addLog(
`[Thiên Hạ Đại Thế] Cổ sư của ${f1.name} vừa giao tranh với ${f2.name} tại biên cảnh để tranh đoạt mạch Nguyên Tuyền!`,
"system"
);
}
}
},
getHostileTargetsInRadius(x,y,radius) {
const results=[];
for (const b of this.beasts) {
if (!b.isDead&&Math.hypot(b.x - x,b.y - y)<=radius + b.radius) {
results.push(b);
}
}
for (const n of this.npcs) {
if (!n.isDead&&n.isHostile&&Math.hypot(n.x - x,n.y - y)<=radius + n.radius) {
results.push(n);
}
}
return results;
},
findCollidingHostile(x,y,radius,excludeSet) {
for (const b of this.beasts) {
if (b.isDead||(excludeSet&&excludeSet.has(b.id))) continue;
if (Math.hypot(b.x - x,b.y - y)<=radius + b.radius) {
return b;
}
}
for (const n of this.npcs) {
if (n.isDead|| !n.isHostile||(excludeSet&&excludeSet.has(n.id))) continue;
if (Math.hypot(n.x - x,n.y - y)<=radius + n.radius) {
return n;
}
}
return null;
},
damageEntity(target,rawDamage,attackerPlayer,combatSystem,ignoreFlatDef=false) {
if (!target||target.isDead) return 0;
const minPen=Math.max(1,Math.round(rawDamage*(target.isStageBoss?0.16 :0.20)));
const defFactor=ignoreFlatDef
?(target.isStageBoss?(target.isVenerable?0.42 :0.30) :0.0)
:(target.isStageBoss?0.80 :0.72);
let postDefDamage=Math.max(minPen,Math.round(rawDamage - (target.def||0)*defFactor));
if (Boolean(target.isVenerable)) {
const livingVenerables=this.beasts.filter(b=>Boolean(b.isVenerable)&& !b.isDead).length;
postDefDamage=Math.max(1,Math.round(postDefDamage*(livingVenerables>=2?0.65 :0.78)));
}
if (target.isStageBoss&& !target.isTrainingCustom&&(target.maxHp||0)>0) {
const maxBurstRatio=target.isVenerable?0.08 :(target.isPseudoVenerable?0.16 :0.24);
const singleHitCap=Math.max(40,Math.round(target.maxHp*maxBurstRatio));
if (postDefDamage>singleHitCap) postDefDamage=singleHitCap;
}
let hpDamage=postDefDamage;
let shieldAbsorbed=0;
if (target.shieldHp&&target.shieldHp>0) {
if (Boolean(target.isVenerable)&&attackerPlayer&&Math.random()<0.45) {
const reflectDmg=Math.min(
VENERABLE_MAX_REFLECT_DAMAGE,
Math.round((target.atk||120000)*0.32)
);
const refRes=attackerPlayer.takeDamage(reflectDmg,`${target.name} Hộ Thuẫn Phản Chấn`,target.rank||9,target);
if (combatSystem&& !refRes.dodged&& !refRes.blocked&&refRes.damageTaken>0) {
combatSystem.spawnFloatingText(attackerPlayer.x,attackerPlayer.y - 26,`☯ Phản Chấn -${refRes.damageTaken}`,"#ffd700");
}
}
shieldAbsorbed=Math.min(target.shieldHp,hpDamage);
target.shieldHp -=shieldAbsorbed;
hpDamage -=shieldAbsorbed;
if (target.shieldHp<=0&&combatSystem) {
combatSystem.spawnFloatingText(target.x,target.y - 28,"💥 Phá Vỡ Hộ Thuẫn!","#ffd700");
}
}
if (target.isTrainingCustom) {
target._lastHitAt=performance.now();
if (target.aiMode==="retaliate") target._provoked=true;
const _tsRef=global.vanCoTienDoGame&&global.vanCoTienDoGame.trainingSandbox;
if (_tsRef&&typeof _tsRef.recordDamage==="function") _tsRef.recordDamage(hpDamage + shieldAbsorbed);
if (target.immortalDummy) {
target.hp=Math.max(1,target.hp - hpDamage);
if (target.hp<=1) target.hp=target.maxHp;
} else {
target.hp=Math.max(0,target.hp - hpDamage);
}
} else {
target.hp=Math.max(0,target.hp - hpDamage);
}
if (target.entityType==="npc"&& !target.isHostile) {
target.becomeHostile(true);
} else if (target.entityType==="beast") {
target.aiState="chase";
}
if (target.hp<=0) {
this._handleEntityDeath(target,attackerPlayer,combatSystem);
}
return hpDamage + shieldAbsorbed;
},
_handleEntityDeath(target,player,combatSystem) {
target.isDead=true;
target.respawnTimer=target.isBoss?180 :60;
if (!player) return;
player.kills +=1;
if (this.player&&this.player.aperture) {
const _tRk=Math.max(1,Math.min(9,target.rank||1));
const _killQi=target.isBoss
?({1:5,2:10,3:18,4:30,5:55,6:110,7:240,8:520,9:1200}[_tRk]||5)
:(target.isElite?({1:2,2:3,3:5,4:9,5:16,6:32,7:70,8:150,9:340}[_tRk]||2) :({1:1,2:1,3:2,4:3,5:5,6:10,7:22,8:48,9:110}[_tRk]||1));
this.player.aperture.humanQi +=_killQi;
const _kRank=this.player.aperture.rank||1;
if (_kRank>=5) {
if (typeof this.player.restoreVirtualShield==="function"&&(this.player.maxVirtualShield||0)>0) {
this.player.restoreVirtualShield(Math.round(this.player.maxVirtualShield*0.12));
}
let _mPct=0.06;
if (global.VanCoPassiveSystem) {
const _kpp=global.VanCoPassiveSystem.getPathPassive(this.player.mainPath);
if (_kpp&&_kpp.killMentalBonus) _mPct +=_kpp.killMentalBonus;
}
this.player.mental=Math.min(this.player.maxMental,(this.player.mental||0) + Math.round((this.player.maxMental||100)*_mPct));
if (this.player.aperture.isImmortal) {
const _rk=this.player.aperture.rank||6;
this.player.aperture.immortalEssence[_rk]=Number(((this.player.aperture.immortalEssence[_rk]||0) + 0.18).toFixed(2));
} else {
const _capE=(this.player.aperture.aptitude&&this.player.aperture.aptitude.maxSeaPercent)||100;
this.player.aperture.currentEssence=Math.min(_capE,(this.player.aperture.currentEssence||0) + 4);
}
}
}
if (target.entityType==="beast") {
const lootTexts=[];
for (const drop of (target.drops||[])) {
if (Math.random()<=drop.chance) {
if (drop.itemId) {
const count=Math.floor(drop.min + Math.random()*(drop.max - drop.min + 1));
player.addItem(drop.itemId,count);
const meta=global.PlayerManager.ITEM_DATABASE[drop.itemId]||{name:drop.itemId};
lootTexts.push(`${count}x ${meta.name}`);
} else if (drop.wildGuId&&this.guSystem) {
const captured=this.guSystem.addGuToStorage(drop.wildGuId,{
rank:drop.wildRank||target.rank||1,
isRefined:false,
refinementProgress:0,
isVital:false
});
if (captured) {
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(captured)
:captured.name;
lootTexts.push(`Cổ Hoang Dã [${fullGuName}]`);
}
}
}
}
if (this.ui&&(target.isBoss||target.isElite||lootTexts.length>0)) {
this.ui.addLog(
`Đã tiêu diệt [${target.name}]! Thu được: ${lootTexts.length?lootTexts.join(", ") :"Kinh nghiệm thực chiến"}.`,
"loot"
);
}
this.notifyQuestProgress("kill_beast",1);
if (target.isBoss) {
this.notifyQuestProgress("kill_boss",1);
}
} else if (target.entityType==="npc") {
const stolenStones=Math.max(15,target.primevalStones);
player.primevalStones +=stolenStones;
if (global.vanCoTienDoGame&&global.vanCoTienDoGame.bountySystem) {
global.vanCoTienDoGame.bountySystem.onNpcKilled(target);
}
target.primevalStones=20;
let stolenGuMsg="";
if (target.equippedGu&&this.guSystem) {
const capturedGu=this.guSystem.addGuToStorage(target.equippedGu,{
rank:target.equippedGuRank||target.rank||1,
isRefined:false,
refinementProgress:0,
isVital:false
});
if (capturedGu) {
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(capturedGu)
:capturedGu.name;
stolenGuMsg=` và đoạt được [${fullGuName}]`;
}
}
if (this.ui) {
this.ui.addLog(
`Ngươi đã đánh bại Cổ Sư [${target.name}], lục soát được 💎 ${stolenStones} Nguyên Thạch${stolenGuMsg}!`,
"loot"
);
}
}
if (combatSystem) {
combatSystem.spawnFloatingText(target.x,target.y - 24,"Đã Tiêu Diệt!","#5cc995");
}
}
});

})(window);

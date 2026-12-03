(function (global) {
"use strict";
const PlayerManager=global.PlayerManager;
const {CHARACTER_SKINS,FIVE_REGIONS,FACTION_ORIGINS,DAO_PATHS,DAO_PATH_PASSIVES,ITEM_DATABASE,DREAM_REALMS,PATH_ATTAINMENT_TIERS,_getPathAttainmentInfo}=PlayerManager._INTERNAL;
Object.assign(PlayerManager.prototype,{
trainBodyStat(kind,times=1) {
const count=Math.max(1,Math.min(25,Math.floor(Number(times)||1)));
let done=0;
let lastErr="";
const totGains={hp:0,atk:0,def:0,spd:0,mental:0};
for (let t=0;t<count;t++) {
const opts=this.getBodyTrainingOptions();
const opt=opts.find(o=>o.id===kind);
if (!opt) {lastErr="Hạng mục rèn luyện không tồn tại.";break;}
if (opt.reqImmortal&&(!this.aperture|| !this.aperture.isImmortal)) {
lastErr="Chỉ Cổ Tiên (Lục Chuyển trở lên) mới có thể Tẩy Tủy Tiên Thai!";
break;
}
if (opt.maxLevel!==undefined&&opt.level>=opt.maxLevel) {
if (opt.nextUnlock) {
lastErr=`🔒 【${opt.name}】 đã chạm trần cảnh giới hiện tại (Lv.${opt.level}/${opt.maxLevel})! Hãy đột phá lên 【${opt.nextUnlock.realmLabel}】 để mở lên Lv.${opt.nextUnlock.nextCap}.`;
} else {
lastErr=`👑 【${opt.name}】 đã đạt giới hạn tuyệt đối (Lv.${opt.maxLevel})!`;
}
break;
}
if (opt.id==="spd"&&(this.baseSpd||140)>=780) {
lastErr="Tốc Độ Thuần (SPD gốc) đã đạt cực hạn 780!";
break;
}
const useMat=Boolean(opt.hasMat&&Array.isArray(opt.matIds)&&opt.matCount>0);
const needStones=(opt.costStones||0) + ((Array.isArray(opt.matIds)&&opt.matCount>0&& !useMat)?(opt.fallbackExtraStones||0) :0);
const needImm=opt.costImmortal||0;
const needMerit=opt.costMerit||0;
const needQi=opt.costHumanQi||0;
if (needStones>0&&(this.primevalStones||0)<needStones) {
lastErr=`Thiếu Nguyên Thạch (Cần 💎 ${needStones.toLocaleString("vi-VN")}${Array.isArray(opt.matIds)&& !useMat?` — đủ ${opt.matCount}x ${opt.matLabel} sẽ rẻ hơn` :""})!`;
break;
}
if (needImm>0&&(this.immortalStones||0)<needImm) {
lastErr=`Thiếu Tiên Nguyên Thạch (Cần 🌟 ${needImm.toLocaleString("vi-VN")})!`;
break;
}
if (needMerit>0&&(this.meritPoints||0)<needMerit) {
lastErr=`Thiếu Điểm Cống Hiến (Cần 🏅 ${needMerit.toLocaleString("vi-VN")})!`;
break;
}
if (needQi>0&&(!this.aperture||(this.aperture.humanQi||0)<needQi)) {
lastErr=`Thiếu Nhân Khí (Cần ☯ ${needQi.toLocaleString("vi-VN")})!`;
break;
}
// Atomic deduction after ALL requirements pass!
if (needStones>0) this.primevalStones -=needStones;
if (needImm>0) this.consumeItem("immortal_stone",needImm);
if (needMerit>0) this.meritPoints -=needMerit;
if (needQi>0&&this.aperture) this.aperture.humanQi -=needQi;
if (useMat&&Array.isArray(opt.matIds)) {
let rem=opt.matCount||1;
for (const mid of opt.matIds) {
if (rem<=0) break;
const have=this.getItemCount(mid);
if (have>0) {
const take=Math.min(have,rem);
this.consumeItem(mid,take);
rem -=take;
}
}
}
this.bodyTrainLevels[opt.id]=(this.bodyTrainLevels[opt.id]||0) + 1;
for (const k of Object.keys(opt.gains)) {
totGains[k]=(totGains[k]||0) + opt.gains[k];
}
done +=1;
}
if (done===0) return {success:false,message:lastErr||"Không đủ tài nguyên rèn luyện."};
const res=this.grantPermanentPureStats(totGains);
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
return {
success:true,
done,
message:`💪 [Luyện Thể x${done}] Thành công! Nhận vĩnh viễn: ${res.parts.join(", ")} (HP tối đa: ${this.maxHp.toLocaleString("vi-VN")} • ATK: ${this.atk.toLocaleString("vi-VN")} • DEF: ${this.def.toLocaleString("vi-VN")})!`
};
},
isImmortalCultivator() {
return Boolean(this.aperture&&this.aperture.isImmortal);
},
getEffectiveDaoMarks(pathName) {
if (!this.isImmortalCultivator()) return 0;
return Math.max(0,this.daoMarks[pathName]||0);
},
getPathAttainmentProgress(pathName) {
const exp=(this.pathAttainmentExp&&this.pathAttainmentExp[pathName])||0;
return _getPathAttainmentInfo(exp);
},
_updatePathAttainmentLabel(pathName) {
const info=this.getPathAttainmentProgress(pathName);
this.pathAttainment[pathName]=info.name;
return info;
},
addPathAttainmentExp(pathName,amount=1,opts={}) {
if (!DAO_PATHS[pathName]|| !Number.isFinite(Number(amount))||Number(amount)<=0) return false;
const gain=Math.max(1,Math.round(Number(amount)));
const prevInfo=this.getPathAttainmentProgress(pathName);
this.pathAttainmentExp[pathName]=Math.max(0,(this.pathAttainmentExp[pathName]||0) + gain);
const nextInfo=this._updatePathAttainmentLabel(pathName);
if (!this.isImmortalCultivator()) {
let highestPath=this.mainPath;
let highestVal=this.pathAttainmentExp[highestPath]||0;
for (const [p,val] of Object.entries(this.pathAttainmentExp)) {
if (val>highestVal) {
highestVal=val;
highestPath=p;
}
}
this.mainPath=highestPath;
}
if (nextInfo.index>prevInfo.index) {
this.recalculateStats();
if (!opts||opts.silent!==true) {
const gRef=global.vanCoTienDoGame;
const msg=`✨ [ĐỐN NGỘ LƯU PHÁI] 【${pathName}】 đột phá cảnh giới: ${prevInfo.name} → 【${nextInfo.name}】 (${nextInfo.perk})!`;
if (gRef&&gRef.ui&&typeof gRef.ui.addLog==="function") {
gRef.ui.addLog(msg,"cultivation");
}
if (gRef&&gRef.currentScreen==="battle"&&gRef.combat&&typeof gRef.combat.spawnFloatingText==="function") {
gRef.combat.spawnFloatingText(this.x,this.y - 52,`✨ ${pathName} → ${nextInfo.name}!`,nextInfo.color||"#ffd700");
}
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
}
}
return true;
},
grantInitialImmortalDaoMarks() {
if (!this.isImmortalCultivator()) return;
const regCfg=FIVE_REGIONS[this.region];
const oriCfg=FACTION_ORIGINS[this.origin];
if (regCfg&&regCfg.initialDaoMarks) {
for (const [p,val] of Object.entries(regCfg.initialDaoMarks)) {
this.addDaoMarks(p,val*15);
}
}
if (oriCfg&&oriCfg.extraDaoMarks) {
for (const [p,val] of Object.entries(oriCfg.extraDaoMarks)) {
this.addDaoMarks(p,val*15);
}
}
if (this.aperture&&this.aperture.aptitude&&this.aperture.aptitude.physique) {
for (const p of this.aperture.aptitude.physique.favoredPaths) {
this.addDaoMarks(p,350);
}
}
this.addDaoMarks(this.mainPath,200);
},
addDaoMarks(pathName,amount=1) {
if (!DAO_PATHS[pathName]) return false;
if (!this.isImmortalCultivator()) {
this.daoMarks[pathName]=0;
return false;
}
this.daoMarks[pathName]=Math.max(0,(this.daoMarks[pathName]||0) + amount);
let highestPath=this.mainPath;
let highestVal=this.daoMarks[highestPath]||0;
for (const [p,val] of Object.entries(this.daoMarks)) {
if (val>highestVal) {
highestVal=val;
highestPath=p;
}
}
this.mainPath=highestPath;
this._updatePathAttainmentLabel(pathName);
this.recalculateStats();
return true;
},
addDaoMarksFromTribulation(totalMarks,mainRatio=0.80,attainmentExpTotal=0) {
if (!this.isImmortalCultivator()) return false;
const mainShare=Math.floor(totalMarks*mainRatio);
const rest=Math.max(0,totalMarks - mainShare);
const pathInfo=DAO_PATHS[this.mainPath];
const secondary=(pathInfo&&pathInfo.synergyWith&&pathInfo.synergyWith[0])||"Luyện Đạo";
this.addDaoMarks(this.mainPath,mainShare);
if (rest>0) {
this.addDaoMarks(secondary,rest);
}
if (attainmentExpTotal>0) {
const expMain=Math.max(1,Math.floor(attainmentExpTotal*mainRatio));
const expRest=Math.max(0,Math.floor(attainmentExpTotal) - expMain);
this.addPathAttainmentExp(this.mainPath,expMain);
if (expRest>0) this.addPathAttainmentExp(secondary,expRest);
}
return true;
},
calculateDaoAmplification(primaryPath,secondaryPaths=[]) {
const sameMarks=this.getEffectiveDaoMarks(primaryPath);
let amplification=1.0;
if (sameMarks<=2000) {
amplification +=sameMarks / 4000;
} else {
amplification +=0.50 + Math.min(1.45,Math.sqrt((sameMarks - 2000) / 10000)*0.16);
}
if (
this.aperture&&
this.aperture.aptitude&&
this.aperture.aptitude.physique&&
!this.aperture.tenExtremeSealed&&
this.aperture.aptitude.physique.favoredPaths.includes(primaryPath)
) {
amplification +=Math.min(0.15,this.aperture.aptitude.physique.guPowerBonus||0.15);
}
const attInfo=this.getPathAttainmentProgress(primaryPath);
if (attInfo&&attInfo.ampBonus>0) {
amplification +=attInfo.ampBonus;
}
const pathInfo=DAO_PATHS[primaryPath];
let conflictPenalty=0;
if (pathInfo) {
for (const secPath of secondaryPaths) {
if (pathInfo.conflictWith.includes(secPath)) {
conflictPenalty +=attInfo?attInfo.conflictPenalty :0.25;
} else if (pathInfo.synergyWith.includes(secPath)) {
amplification +=0.10;
}
}
}
let daoLordBonusMult=1.0;
if (this.aperture&&this.aperture.rank>=9&&this.aperture.daoLordPath===primaryPath) {
const refinedNat=this.aperture.naturalDaoMarksRefined||0;
daoLordBonusMult=1.08 + Math.min(0.12,refinedNat / 400000);
}
const finalMultiplier=Math.max(0.45,Number(((amplification - conflictPenalty)*daoLordBonusMult).toFixed(2)));
return {
multiplier:finalMultiplier,
sameMarks:sameMarks,
conflictPenalty:Number(conflictPenalty.toFixed(2)),
hasConflict:conflictPenalty>0.12,
isDaoLordPath:daoLordBonusMult>1.0
};
},
update(dt,input,mapManager) {
let buffChanged=false;
for (let i=this.activeBuffs.length - 1;i>=0;i--) {
this.activeBuffs[i].duration -=dt;
if (this.activeBuffs[i].duration<=0) {
this.activeBuffs.splice(i,1);
buffChanged=true;
}
}
if (buffChanged) this.recalculateStats();
if (this.mental<this.maxMental) {
const mentalRegen=Math.max(1.5,this.maxMental*0.015);
this.mental=Math.min(this.maxMental,this.mental + mentalRegen*dt);
}
const _sinceDmgMs=performance.now() - (this.lastDamagedAt||0);
if (this.hp>0&&this.hp<this.maxHp&& !this.postDeathWounded&&_sinceDmgMs>=4000) {
const hpRegen=Math.max(0.25,this.maxHp*0.0006);
this.hp=Math.min(this.maxHp,this.hp + hpRegen*dt);
}
if (input&&typeof input.mouseWorldX==="number"&&typeof input.mouseWorldY==="number") {
this.aimAngle=Math.atan2(input.mouseWorldY - this.y,input.mouseWorldX - this.x);
}
let moveX=0;
let moveY=0;
if (input&&(Math.abs(input.analogX||0)>0.05||Math.abs(input.analogY||0)>0.05)) {
moveX=input.analogX;
moveY=input.analogY;
} else if (input) {
if (input.up) moveY -=1;
if (input.down) moveY +=1;
if (input.left) moveX -=1;
if (input.right) moveX +=1;
}
this.isMoving=(moveX!==0||moveY!==0);
const wantsSprint=Boolean(input&&input.sprint&&this.isMoving&&this.stamina>5);
if (wantsSprint!==this.isSprinting) {
this.isSprinting=wantsSprint;
this.recalculateStats();
}
// Vertical Jump Physics (Gravity & Smooth Landing)
if (this.isJumping||this.z>0||this.vz!==0) {
this.z +=this.vz*dt;
this.vz -=980*dt;
if (this.z<=0) {
const landedHard=(this.vz< -180);
this.z=0;
this.vz=0;
this.isJumping=false;
this.jumpCount=0;
this.jumpSquash=landedHard? -0.22 : -0.10;
// If player vaulted over a rock and landed directly on an interior wall tile, nudge cleanly out!
if (mapManager&& !mapManager.isWalkable(this.x,this.y,this.radius,0)) {
const safe=mapManager.getRandomWalkablePoint(this.x,this.y,16,80);
if (safe) {this.x=safe.x;this.y=safe.y;}
}
if (mapManager&&typeof mapManager.isWaterAt==="function"&&mapManager.isWaterAt(this.x,this.y)) {
mapManager.spawnWaterRipple(this.x,this.y + 8,true);
this._spawnJumpRing(this.x,this.y + 8,"#7ef7f0",28,true);
} else if (landedHard) {
this._spawnJumpRing(this.x,this.y + 10,"rgba(226,191,117,0.65)",22,false);
}
}
}
if (Math.abs(this.jumpSquash)>0.005) {
this.jumpSquash *=Math.max(0,1 - dt*14);
} else {
this.jumpSquash=0;
}
if (this._jumpRings&&this._jumpRings.length>0) {
for (let i=this._jumpRings.length - 1;i>=0;i--) {
this._jumpRings[i].life -=dt;
if (this._jumpRings[i].life<=0) this._jumpRings.splice(i,1);
}
}

// On water: NEVER walk! Must either FLY across (if holding flying Gu & sprinting/buffed) or SWIM!
const onWater=Boolean(mapManager&&typeof mapManager.isWaterAt==="function"&&mapManager.isWaterAt(this.x,this.y));
const _gRefW=global.vanCoTienDoGame;
const _inNoGuStage=Boolean(_gRefW&&_gRefW.activeStage&&_gRefW.activeStage.id==="stage_21");
const _isBoardedHouse=Boolean(_gRefW&&_gRefW.guHouse&&_gRefW.guHouse.isBoarded);
let _flyOverInfo=null;
if (onWater&& !_inNoGuStage&& !_isBoardedHouse&&_gRefW&&_gRefW.guSystem&&typeof _gRefW.guSystem.getFlightSupportInfo==="function") {
const fi=_gRefW.guSystem.getFlightSupportInfo();
if (fi&&fi.canFly) _flyOverInfo=fi;
}
this._waterFlyInfo=_flyOverInfo;
this.isFlyingOverWater=Boolean(onWater&&this.z<=2&& !_isBoardedHouse&&_flyOverInfo);
this.isSwimming=Boolean(onWater&&this.z<=2&& !_isBoardedHouse&& !this.isFlyingOverWater);
this.isInWater=this.isSwimming;

if (this.isMoving) {
const len=Math.hypot(moveX,moveY);
moveX /=len;
moveY /=len;
this.facing=global.CharacterArtRenderer
?global.CharacterArtRenderer.facingFromVector(moveX,moveY,this.facing)
:(Math.abs(moveX)>Math.abs(moveY)?(moveX>0?"right" :"left") :(moveY>0?"down" :"up"));
this.walkPhase=(this.walkPhase||0) + dt*(this.isSwimming?8.4 :(this.isSprinting?13.2 :9.6));
// Swimming slows to 0.68x; flying across water with flying Gu gets 1.12x glide!
const terrainMult=this.z>4?1.08 :(this.isFlyingOverWater?1.12 :(this.isSwimming?0.68 :1.0));
this.vx=moveX*this.spd*terrainMult;
this.vy=moveY*this.spd*terrainMult;
const nextX=this.x + this.vx*dt;
const nextY=this.y + this.vy*dt;
const effMoveZ=(this.isJumping||this.isFlyingOverWater||_isBoardedHouse)?Math.max(this.z||0,24) :(this.z||0);
if (!mapManager||mapManager.isWalkable(nextX,this.y,this.radius,effMoveZ)) {
this.x=nextX;
}
if (!mapManager||mapManager.isWalkable(this.x,nextY,this.radius,effMoveZ)) {
this.y=nextY;
}
const staminaDrain=this.isSprinting?4.0 :0.25;
this.stamina=Math.max(0,this.stamina - staminaDrain*dt);
if (this.isInWater&&mapManager&&typeof mapManager.spawnWaterRipple==="function") {
this._waterRippleTimer -=dt;
if (this._waterRippleTimer<=0) {
this._waterRippleTimer=this.isSprinting?0.16 :0.24;
mapManager.spawnWaterRipple(this.x,this.y + 10,false);
}
}
} else {
this.vx=0;
this.vy=0;
if (this.stamina<this.maxStamina) {
this.stamina=Math.min(this.maxStamina,this.stamina + 2.0*dt);
}
if (this.isInWater&&mapManager&&typeof mapManager.spawnWaterRipple==="function") {
this._waterRippleTimer -=dt;
if (this._waterRippleTimer<=0) {
this._waterRippleTimer=0.72;
mapManager.spawnWaterRipple(this.x,this.y + 10,false);
}
}
}
if (this.attackAnimCooldown>0) {
this.attackAnimCooldown -=dt;
this.animState="attack";
} else if (this.isSwimming) {
this.animState="swim";
} else if (this.isMoving) {
this.animState=this.isSprinting?"run" :"walk";
} else {
this.animState="idle";
}
if (this._shatterPassiveCd>0) this._shatterPassiveCd=Math.max(0,this._shatterPassiveCd - dt);
if (this._shatterDrTimer>0) this._shatterDrTimer=Math.max(0,this._shatterDrTimer - dt);
if (this._undyingPassiveCd>0) this._undyingPassiveCd=Math.max(0,this._undyingPassiveCd - dt);
if (this._undyingInvulnTimer>0) this._undyingInvulnTimer=Math.max(0,this._undyingInvulnTimer - dt);
const _gReg=global.vanCoTienDoGame;
const _nowReg=performance.now();
const _sinceHitSec=(_nowReg - (this.lastDamagedAt||0)) / 1000;
const _psRef=global.VanCoPassiveSystem;
const _pathPas=(_psRef&&typeof _psRef.getPathPassive==="function")?_psRef.getPathPassive(this.mainPath) :null;
if (this.hp>0&& !this.isDeadVisual&&(this.maxVirtualShield||0)>0&&(this.virtualShield||0)<this.maxVirtualShield) {
const _delayReq=this.virtualShieldRegenDelay||4.5;
if (_sinceHitSec>=_delayReq) {
const _vRate=this.virtualShieldRegenRate||0.09;
this.virtualShield=Math.min(this.maxVirtualShield,Number(((this.virtualShield||0) + this.maxVirtualShield*_vRate*dt).toFixed(1)));
} else if (_pathPas&&_pathPas.combatShieldRegen>0) {
this.virtualShield=Math.min(this.maxVirtualShield,Number(((this.virtualShield||0) + this.maxVirtualShield*_pathPas.combatShieldRegen*dt).toFixed(1)));
}
}
if (this.hp>0&&this.hp<this.maxHp&& !this.postDeathWounded) {
let _hpRegRate=0;
if (_gReg&&_gReg.guSystem&&typeof _gReg.guSystem.getRolePassiveBonuses==="function") {
const _rbU=_gReg.guSystem.getRolePassiveBonuses();
if (_rbU.hpRegenPctPerSec>0) _hpRegRate +=_rbU.hpRegenPctPerSec;
}
if (_pathPas&&_pathPas.combatHpRegen>0) _hpRegRate +=_pathPas.combatHpRegen;
if (_hpRegRate>0) {
const _regEff=_sinceHitSec<4.0?0.45 :1.0;
this.hp=Math.min(this.maxHp,this.hp + this.maxHp*_hpRegRate*_regEff*dt);
}
}
this.animTimer +=dt*(this.isSprinting?10 :6);
this.animFrame=Math.floor(this.animTimer) % 4;
},
triggerAttackAnimation() {
this.attackAnimCooldown=0.25;
},
_spawnJumpRing(x,y,color="#7ef7c4",maxR=28,isSplash=false) {
if (!this._jumpRings) this._jumpRings=[];
if (this._jumpRings.length>=10) this._jumpRings.shift();
this._jumpRings.push({x,y,color,maxR,isSplash,life:0.34,maxLife:0.34});
},
triggerJump(mapManager=null) {
if (this.hp<=0) return false;
const inSwimWater=Boolean(this.isSwimming||(this.isInWater&& !this.isFlyingOverWater&&this.z<=2));
if (inSwimWater) return {jumped:false,blockedBySwim:true};
if (this.jumpCount>=1||this.z>2) return false;
this.vz=345;
this.z=Math.max(this.z,2);
this.jumpCount=1;
this.isJumping=true;
this.jumpSquash=0.18;
this._spawnJumpRing(this.x,this.y + 12,"rgba(255,234,167,0.68)",24,false);
return {jumped:true,isDoubleJump:false};
},
addBuff(buffData) {
const existingIdx=this.activeBuffs.findIndex(b=>b.id===buffData.id);
const newBuff={
id:buffData.id,
name:buffData.name||"Cổ Thuật",
icon:buffData.icon||"✨",
duration:buffData.duration||8,
maxDuration:buffData.duration||8,
statMods:buffData.statMods||{},
shieldHp:buffData.shieldHp||0,
visualColor:buffData.visualColor||"#e0be77"
};
if (existingIdx>=0) {
this.activeBuffs[existingIdx]=newBuff;
} else {
this.activeBuffs.push(newBuff);
}
this.recalculateStats();
},
restoreVirtualShield(amount) {
if (this.hp<=0||this.isDeadVisual|| !(this.maxVirtualShield>0)) return 0;
const before=this.virtualShield||0;
this.virtualShield=Math.min(this.maxVirtualShield,Number((before + Math.max(0,amount||0)).toFixed(1)));
return Number((this.virtualShield - before).toFixed(1));
},
takeDamage(rawDamage,sourceName="Đòn tấn công",attackerRank=null,attackerRef=null) {
const isSelfHazard=Boolean(sourceName.includes("Khiếu Bích")||sourceName.includes("Đồng Hóa"));
const pRank=this.aperture?(this.aperture.rank||1) :1;
const PS=global.VanCoPassiveSystem;
const pathPas=(PS&&typeof PS.getPathPassive==="function")?PS.getPathPassive(this.mainPath) :null;
const gRef=global.vanCoTienDoGame;
const combatRef=gRef&&gRef.combat;

if (!isSelfHazard&&(this._undyingInvulnTimer||0)>0) {
return {damageTaken:0,isDead:false,blocked:true,blockLabel:"👑 Bất Diệt Miễn Thương (0)",source:sourceName};
}
if (!isSelfHazard&&pathPas&&pathPas.dodgeChance>0&&Math.random()<pathPas.dodgeChance) {
if (combatRef) combatRef.spawnFloatingText(this.x,this.y - 26,`${pathPas.icon} ${pathPas.name} — Né!`,"#7ef7c4");
return {damageTaken:0,isDead:false,dodged:true,source:sourceName};
}

let effRaw=rawDamage;
if (!isSelfHazard) {
const effAtkRank=(attackerRef&&attackerRef.isVenerable)?9 :(attackerRank||(attackerRef&&attackerRef.rank)||null);
if (pRank>=9&&effAtkRank&&effAtkRank<9) {
const atkIsPseudo=Boolean(attackerRef&&(attackerRef.isPseudoVenerable||String(attackerRef.rankBadge||"").includes("Á Tiên Tôn")));
effRaw=Math.max(1,effRaw*(atkIsPseudo?0.05 :0.01));
}
}
let actualDamage=effRaw;
if (!isSelfHazard) {
const minPenetration=Math.max(1,effRaw*0.20);
actualDamage=Math.max(minPenetration,effRaw - this.def*0.55);
let drMult=1.0;
if ((this._shatterDrTimer||0)>0) drMult *=0.65;
if (pRank>=3&&this.maxHp>0&&(this.hp / this.maxHp)<0.45) drMult *=0.88;
if ((this.virtualShield||0)>0&&pathPas&&pathPas.shieldDr>0) drMult *=(1 - pathPas.shieldDr);
if (pathPas&&pathPas.poisonedEnemyDr>0&&attackerRef&&Array.isArray(attackerRef.statusEffects)&&attackerRef.statusEffects.length>0) {
drMult *=(1 - pathPas.poisonedEnemyDr);
}
actualDamage=Math.max(1,actualDamage*drMult);
if (pRank>=6) {
const antiBurstCap=Math.max(20,Math.round((this.maxHp + (this.maxVirtualShield||0))*0.38));
if (actualDamage>antiBurstCap) actualDamage=antiBurstCap;
}
}

let buffAbsorbed=0;
for (const buff of this.activeBuffs) {
if (buff.shieldHp&&buff.shieldHp>0) {
const absorbed=Math.min(buff.shieldHp,actualDamage);
buff.shieldHp -=absorbed;
actualDamage -=absorbed;
buffAbsorbed +=absorbed;
if (buff.shieldHp<=0) buff.duration=0;
if (actualDamage<=0) break;
}
}

let virtualShieldAbsorbed=0;
let virtualShieldBroken=false;
if (!isSelfHazard&&actualDamage>0&&(this.virtualShield||0)>0) {
const prevVS=this.virtualShield;
virtualShieldAbsorbed=Math.min(prevVS,actualDamage);
this.virtualShield=Math.max(0,Number((prevVS - virtualShieldAbsorbed).toFixed(1)));
actualDamage=Math.max(0,Number((actualDamage - virtualShieldAbsorbed).toFixed(1)));
this.lastDamagedAt=performance.now();

if (pathPas&&pathPas.shieldReflectPct>0&&attackerRef&& !attackerRef.isDead&&gRef&&gRef.enemies&&combatRef) {
const rDmg=Math.max(3,Math.round(virtualShieldAbsorbed*pathPas.shieldReflectPct));
gRef.enemies.damageEntity(attackerRef,rDmg,this,combatRef);
}

if (prevVS>0&&this.virtualShield<=0) {
virtualShieldBroken=true;
if (pRank>=2&&(this._shatterPassiveCd||0)<=0) {
this._shatterPassiveCd=10.0;
this._shatterDrTimer=2.5;
if (combatRef) {
const shDmg=Math.max(15,Math.round((this.atk||20)*1.40));
combatRef.spawnAoEEffect({
owner:"player",name:"⚡ Phản Chấn Phá Giáp",skillRank:pRank,path:this.mainPath,
x:this.x,y:this.y,radius:145,damage:shDmg,color:"#4ce6ff",duration:0.40,knockbackForce:160,statusEffect:"stun"
});
combatRef.spawnFloatingText(this.x,this.y - 38,"⚡ PHẢN CHẤN PHÁ GIÁP (-35% ST 2.5s)!","#4ce6ff");
}
} else if (combatRef) {
combatRef.spawnFloatingText(this.x,this.y - 32,"🔷 Vỡ Giáp Ảo!","#7ef7f0");
}
} else if (combatRef&&virtualShieldAbsorbed>0&&actualDamage<=0) {
const nowVs=performance.now();
if (!this._lastVsTextAt||nowVs - this._lastVsTextAt>360) {
this._lastVsTextAt=nowVs;
combatRef.spawnFloatingText(this.x,this.y - 26,`🔷 Giáp Ảo -${Math.round(virtualShieldAbsorbed)}`,"#4ce6ff");
}
}
}

if (actualDamage>0) this.lastDamagedAt=performance.now();
this.hp=Math.max(0,Number((this.hp - actualDamage).toFixed(1)));

if (this.hp<=0&& !isSelfHazard&&pRank>=8&&(this._undyingPassiveCd||0)<=0) {
this._undyingPassiveCd=75.0;
this._undyingInvulnTimer=2.0;
this.hp=Math.max(1,Math.round(this.maxHp*0.35));
this.virtualShield=Math.min(this.maxVirtualShield||0,Math.round((this.maxVirtualShield||0)*0.60));
this.isDeadVisual=false;
if (combatRef) {
combatRef.triggerScreenShake(9,0.28);
combatRef.spawnAoEEffect({
owner:"player",name:"👑 Bất Diệt Chấp Niệm",skillRank:pRank,path:this.mainPath,
x:this.x,y:this.y,radius:185,damage:Math.round((this.atk||100)*2.2),color:"#00e5ff",duration:0.55,knockbackForce:240,statusEffect:"stun"
});
combatRef.spawnFloatingText(this.x,this.y - 46,"👑 BẤT DIỆT CHẤP NIỆM! (+35% HP • +60% GIÁP ẢO)","#00e5ff");
}
if (gRef&&gRef.ui) gRef.ui.addLog("👑 [Nội Tại Bất Diệt Chấp Niệm] Ngươi vượt qua đòn chí mạng — hồi 35% HP, 60% Giáp Ảo & miễn thương 2.0s!","cultivation");
return {
damageTaken:Number(actualDamage.toFixed(1)),
virtualShieldAbsorbed:Math.round(virtualShieldAbsorbed),
undyingTriggered:true,
isDead:false,
source:sourceName
};
}

const diedNow=(this.hp<=0);
if (diedNow) {
this.hp=0;
this.virtualShield=0;
this.isDeadVisual=true;
if (gRef&& !gRef.isPermadead&& !gRef._deathModalActive&&typeof gRef.handlePlayerDeath==="function") {
if (gRef.currentScreen==="battle") {
const stName=gRef.activeStage?gRef.activeStage.name :"Bản Đồ Lịch Luyện";
gRef.handlePlayerDeath(stName,{context:"battle"});
} else if (gRef.fiveRegions&&gRef.fiveRegions.explorer&&gRef.fiveRegions.explorer.active) {
const ex=gRef.fiveRegions.explorer;
const regName=(ex.regionCfg&&ex.regionCfg.name)?`Ngũ Vực — ${ex.regionCfg.name}` :"Ngũ Vực";
gRef.handlePlayerDeath(regName,{context:"five_regions",explorer:ex});
} else if (gRef.blessedLand&&gRef.blessedLand.explorer&&gRef.blessedLand.explorer.active) {
const _blNm=(gRef.aperture&&gRef.aperture.rank>=8)?"Động Thiên" :"Phúc Địa";gRef.handlePlayerDeath(_blNm,{context:"blessed_land",explorer:gRef.blessedLand.explorer});
}
}
}
return {
damageTaken:Number(actualDamage.toFixed(1)),
virtualShieldAbsorbed:Math.round(virtualShieldAbsorbed),
buffAbsorbed:Math.round(buffAbsorbed),
virtualShieldBroken,
isDead:diedNow,
source:sourceName
};
},
heal(amount) {
if (this.hp<=0||this.isDeadVisual) return 0;
const before=this.hp;
this.hp=Math.min(this.maxHp,Number((this.hp + amount).toFixed(1)));
if (this.hp>before) this.postDeathWounded=false;
return Number((this.hp - before).toFixed(1));
},
addItem(itemId,count=1) {
if (!ITEM_DATABASE[itemId]||count<=0) return false;
if (itemId==="primeval_stone") {
this.primevalStones +=count;
return true;
}
if (itemId==="immortal_stone") {
this.immortalStones +=count;
const existing=this.inventory.find(i=>i.id===itemId);
if (existing) existing.count +=count;
else this.inventory.push({id:itemId,count:count});
return true;
}
const existing=this.inventory.find(i=>i.id===itemId);
if (existing) {
existing.count +=count;
} else {
this.inventory.push({id:itemId,count:count});
}
return true;
},
removeItem(itemId,count=1) {
if (itemId==="primeval_stone") {
if (this.primevalStones<count) return false;
this.primevalStones -=count;
return true;
}
const idx=this.inventory.findIndex(i=>i.id===itemId);
if (itemId==="immortal_stone") {
const invCount=idx>=0?this.inventory[idx].count :0;
const available=Math.max(this.immortalStones||0,invCount);
if (available<count) return false;
const nextVal=Math.max(0,available - count);
this.immortalStones=nextVal;
if (idx>=0) {
if (nextVal<=0) this.inventory.splice(idx,1);
else this.inventory[idx].count=nextVal;
} else if (nextVal>0) {
this.inventory.push({id:"immortal_stone",count:nextVal});
}
return true;
}
if (idx=== -1||this.inventory[idx].count<count) return false;
this.inventory[idx].count -=count;
if (this.inventory[idx].count<=0) {
this.inventory.splice(idx,1);
}
return true;
},
consumeItem(itemId,count=1) {
return this.removeItem(itemId,count);
}
});

})(window);

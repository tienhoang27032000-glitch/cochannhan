(function (global) {
"use strict";

Object.assign(global.CombatSystem.prototype,{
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

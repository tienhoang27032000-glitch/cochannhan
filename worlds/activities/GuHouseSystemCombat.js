(function (global) {
"use strict";
const GuHouseSystem=global.GuHouseSystem;
const {D,MAX_SLOTS}=GuHouseSystem._INTERNAL;
Object.assign(GuHouseSystem.prototype,{
triggerUltimate() {
const g=this.game;
if (!g|| !g.player|| !this._isInPlayableWorld()) return false;
if (g.isBattlePaused||g.isPermadead||g.player.hp<=0) return false;
if (!this.isBoarded) {
if (!this.toggleBoard(false)) return false;
}
const cfg=this.getEquippedConfig();
if (!cfg) return false;
const {tpl,stats,state}=cfg;
if (state.ultimateCooldown>0) return false;
const ult=tpl.ultimate;

if (g.aperture&& !g.aperture.hasEnoughEssence(ult.essenceCost,tpl.rank,tpl.path)) {
this._spawnWorldNotice("Không đủ Chân/Tiên Nguyên cho Đại Chiêu Cổ Ốc!","#ff6b6b");
return false;
}
if (g.aperture) g.aperture.consumeEssence(ult.essenceCost,tpl.rank,tpl.path);

state.ultimateCooldown=ult.cooldown||10.0;
this.ultimateCooldown=state.ultimateCooldown;
this.ultFlashTimer=0.65;
if (g.player&&tpl.path&&typeof g.player.addPathAttainmentExp==="function") g.player.addPathAttainmentExp(tpl.path,6 + (tpl.rank||1)*2);

// If inside Blessed Land Explorer, unleash dramatic AoE shockwave & rock-shattering burst!
if ((g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active)||(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)) {
const ex=(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)?g.fiveRegions.explorer :g.blessedLand.explorer;
ex.aoeRings.push({x:ex.pl.x,y:ex.pl.y,r:24,maxR:240,color:tpl.color,life:0.65,maxLife:0.65});
if (typeof ex._damageBlessedPropsInRadius==="function") ex._damageBlessedPropsInRadius(ex.pl.x,ex.pl.y,240,stats.ultDmg);
else if (typeof ex._damagePropsInRadius==="function") ex._damagePropsInRadius(ex.pl.x,ex.pl.y,240,stats.ultDmg);
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(state.maxShieldHp*0.35));
this.shieldHp=state.shieldHp;
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._spawnWorldNotice(`🏛️ 【${ult.name}】!`,tpl.color);
this._notifyUI();
return true;
}

if (!g.combat) return false;
const px=g.player.x;const py=g.player.y;
const aimAngle=g.player.aimAngle||0;
const uDmg=stats.ultDmg;

g.combat.triggerScreenShake(6 + Math.min(5,tpl.rank*0.6),0.26);
g.combat.spawnFloatingText(px,py - 48,`🏛️ 【${ult.name}】!`,tpl.color);
if (typeof g.combat.triggerKillerCutin==="function") g.combat.triggerKillerCutin(`🏛️ 『 ${ult.name} 』`,`${tpl.name} • ${tpl.tierLabel}`,tpl.color,1.55);
if (typeof g.combat.spawnCastSigil==="function") g.combat.spawnCastSigil({x:px,y:py,color:tpl.color,maxR:125,isKiller:true,duration:0.75});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g.ui) g.ui.addLog(`🏛️ [${tpl.name}] Kích hoạt Đại Chiêu Trấn Phái 【${ult.name}】 (Uy lực: ${uDmg.toLocaleString("vi-VN")})!`,"combat");

const restoreShield=(pct)=>{
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(state.maxShieldHp*pct));
this.shieldHp=state.shieldHp;
};

if (tpl.id==="bach_cot_xa") {
for (let i=0;i<8;i++) {
const a=aimAngle + (Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"bone_spear",x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:540,maxRange:450,radius:20,damage:Math.round(uDmg*0.54),color:"#dce8f2",pierce:5,armorPenPct:0.3,spinning:true,statusEffect:"bleed"});
}
for (let k=0;k<3;k++) {
g.combat.spawnOrbiter({name:"Cốt Luân Hộ Xa",skillRank:tpl.rank,color:"#edf4fa",damage:Math.round(uDmg*0.24),radius:72,initialAngle:(Math.PI*2*k)/3,duration:7.0,speed:5.5});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"bone_cage",x:px,y:py,radius:185,damage:Math.round(uDmg*0.68),color:"#dce8f2",duration:0.50,statusEffect:"stun",knockbackForce:120});
} else if (tpl.id==="thanh_moc_linh_cu") {
restoreShield(0.35);
g.player.heal(Math.round(g.player.maxHp*0.18));
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 35);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"lotus_bloom",x:px,y:py,radius:215,damage:Math.round(uDmg*0.75),color:"#5cc995",duration:0.55,statusEffect:"stun"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"lotus_bloom",x:px,y:py,skillRank:tpl.rank,radius:190,color:"#5cc995",damagePerTick:Math.round(uDmg*0.18),tickTimer:0.45,duration:5.0,statusEffect:"chill",pullForce:0});
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"wood_leaf",x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:500,maxRange:470,radius:19,damage:Math.round(uDmg*0.48),color:"#7ef7c4",pierce:3,homing:true});
}
} else if (tpl.id==="huyet_ha_xa") {
restoreShield(0.32);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"blood_vortex",x:px,y:py,radius:225,damage:Math.round(uDmg*0.78),color:"#e03e3e",duration:0.55,lifesteal:0.14,statusEffect:"bleed"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"blood_vortex",x:px,y:py,skillRank:tpl.rank,radius:205,color:"#e03e3e",damagePerTick:Math.round(uDmg*0.22),tickTimer:0.42,duration:4.8,statusEffect:"bleed",pullForce:55});
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"blood_drop",x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:480,maxRange:490,radius:22,damage:Math.round(uDmg*0.48),color:"#ff3b30",pierce:3,homing:true,lifesteal:0.28,statusEffect:"bleed"});
}
} else if (tpl.id==="han_suong_bang_dien") {
restoreShield(0.35);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"frost_nova",x:px,y:py,radius:240,damage:Math.round(uDmg*0.85),color:"#74eaff",duration:0.55,slowEffect:0.68,statusEffect:"chill"});
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"ice_pillar",aoeStyle:"frost_nova",targetX:px + Math.cos(a)*145,targetY:py + Math.sin(a)*145,currentYOffset:220 + k*20,radius:95,damage:Math.round(uDmg*0.42),color:"#bff0ff",statusEffect:"chill"});
}
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"ice_lance",x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:520,maxRange:510,radius:20,damage:Math.round(uDmg*0.50),color:"#bff0ff",pierce:4,spinning:true,statusEffect:"chill"});
}
} else if (tpl.id==="can_thuy_lau_dai") {
restoreShield(0.40);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:px,y:py,radius:255,damage:Math.round(uDmg*0.90),color:"#4ce6ff",duration:0.58,slowEffect:0.65,statusEffect:"chill",knockbackForce:105});
for (let k=0;k<4;k++) {
g.combat.spawnOrbiter({name:"Thủy Kính Hộ Đài",skillRank:tpl.rank,color:"#7ef7f0",damage:Math.round(uDmg*0.26),radius:84,initialAngle:(Math.PI*k)/2,duration:7.5,speed:4.8});
}
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"water_wave",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:510,maxRange:530,radius:24,damage:Math.round(uDmg*0.52),color:"#7ef7f0",pierce:4,slowEffect:0.55,statusEffect:"chill"});
}
} else if (tpl.id==="kinh_hong_loan_dau_dai") {
if (typeof g.combat.triggerChainLightning==="function") {
g.combat.triggerChainLightning(px,py,Math.round(uDmg*0.92),6,"#b75cff",tpl.rank);
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"thunder_storm",x:px,y:py,radius:220,damage:Math.round(uDmg*0.65),color:"#b75cff",duration:0.50,statusEffect:"stun"});
for (let k=0;k<4;k++) {
const a=aimAngle + (Math.PI*2*k)/4;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"lightning_pillar",aoeStyle:"thunder_storm",targetX:px + Math.cos(a)*165,targetY:py + Math.sin(a)*165,currentYOffset:210,radius:95,damage:Math.round(uDmg*0.48),color:"#c278ff",statusEffect:"stun"});
}
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:"Viêm Đạo",vfxShape:"fire_orb",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:560,maxRange:560,radius:22,damage:Math.round(uDmg*0.55),color:"#ff6b35",pierce:4,statusEffect:"burn"});
}
} else if (tpl.id==="dong_hai_long_cung") {
for (const off of [-0.28,0,0.28]) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_beam",x:px,y:py,angle:aimAngle + off,length:650,width:40,damage:Math.round(uDmg*0.86),color:"#ffd700",statusEffect:"stun"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:px,y:py,radius:250,damage:Math.round(uDmg*0.78),color:"#4ce6ff",duration:0.55,statusEffect:"stun",knockbackForce:140});
} else if (tpl.id==="u_minh_hon_dien") {
restoreShield(0.40);
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 60);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"soul_scream",x:px,y:py,radius:265,damage:Math.round(uDmg*0.88),color:"#c278ff",duration:0.58,lifesteal:0.30,statusEffect:"stun"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"soul_scream",x:px,y:py,skillRank:tpl.rank,radius:220,color:"#c278ff",damagePerTick:Math.round(uDmg*0.24),tickTimer:0.45,duration:5.2,statusEffect:"stun",pullForce:65});
for (let s=0;s<2;s++) {
if (g.combat.summons.length<6) g.combat.spawnSummon({name:"U Minh Hồn Vệ",skillRank:tpl.rank,icon:"👻",color:"#c278ff",x:px + (s===0? -48 :48),y:py,hp:Math.round(uDmg*2.2),atk:Math.round(uDmg*0.35),duration:14});
}
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"soul_skull",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:540,maxRange:590,radius:22,damage:Math.round(uDmg*0.54),color:"#d29eff",pierce:4,homing:true,lifesteal:0.30});
}
} else if (tpl.id==="chan_duong_lau") {
restoreShield(0.45);
g.combat.addMomentum(40);
g.combat.guaranteedNextCrit=true;
for (let k=0;k<4;k++) {
const a=aimAngle + (Math.PI*k)/2;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"star_drop",aoeStyle:"luck_sun",targetX:px + Math.cos(a)*170,targetY:py + Math.sin(a)*170,currentYOffset:240,radius:115,damage:Math.round(uDmg*0.55),color:"#ffe066",statusEffect:"stun"});
}
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"luck_coin",x:px + Math.cos(a)*32,y:py + Math.sin(a)*32,angle:a,speed:590,maxRange:630,radius:24,damage:Math.round(uDmg*0.62),color:"#ffe066",pierce:5,spinning:true,statusEffect:"burn"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"luck_sun",x:px,y:py,radius:275,damage:Math.round(uDmg*0.95),color:"#ffd700",duration:0.58,statusEffect:"stun"});
} else {
for (let i=0;i<14;i++) {
const a=(Math.PI*2*i)/14;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"sword_qi",x:px + Math.cos(a)*34,y:py + Math.sin(a)*34,angle:a,speed:690,maxRange:690,radius:22,damage:Math.round(uDmg*0.60),color:"#c2f0ff",pierce:5,armorPenPct:0.40,homing:true,statusEffect:"bleed"});
}
for (let k=0;k<4;k++) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_beam",x:px,y:py,angle:aimAngle + (Math.PI*k)/2,length:690,width:36,damage:Math.round(uDmg*0.86),color:"#b75cff",statusEffect:"bleed"});
}
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_drop",aoeStyle:"sword_domain",targetX:px + Math.cos(a)*185,targetY:py + Math.sin(a)*185,currentYOffset:250 + k*18,radius:105,damage:Math.round(uDmg*0.52),color:"#c2f0ff",statusEffect:"bleed"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_domain",x:px,y:py,radius:240,damage:Math.round(uDmg*0.65),color:"#c2f0ff",duration:0.55,statusEffect:"bleed"});
}
this._notifyUI();
return true;
},
update(dt) {
const g=this.game;
if (!g|| !g.player) return;
if (this.hitFlashTimer>0) this.hitFlashTimer=Math.max(0,this.hitFlashTimer - dt);
if (this.ultFlashTimer>0) this.ultFlashTimer=Math.max(0,this.ultFlashTimer - dt);
if (this.resonanceCooldown>0) this.resonanceCooldown=Math.max(0,this.resonanceCooldown - dt);
if (this.resonanceFlashTimer>0) this.resonanceFlashTimer=Math.max(0,this.resonanceFlashTimer - dt);

// Tick cooldowns & stowed shield regeneration for ALL 3 equipped Gu House slots independently!
const activeHid=this.isBoarded?this.equippedHouseSlots[this.activeSlotIdx] :null;
for (let i=0;i<MAX_SLOTS;i++) {
const hid=this.equippedHouseSlots[i];
if (!hid|| !this.ownedHouses[hid]) continue;
const st=this._ensureHouseState(hid);
if (!st) continue;
if (st.ultimateCooldown>0) st.ultimateCooldown=Math.max(0,st.ultimateCooldown - dt);
if (st.repairCooldown>0) {
st.repairCooldown=Math.max(0,st.repairCooldown - dt);
if (st.repairCooldown<=0) st.shieldHp=Math.round(st.maxShieldHp*0.75);
} else if (hid!==activeHid&&st.shieldHp<st.maxShieldHp) {
st.shieldHp=Math.min(st.maxShieldHp,st.shieldHp + st.maxShieldHp*0.045*dt);
}
}
this._syncActiveAliasFromSlot();

const cfg=this.getEquippedConfig();
if (!cfg|| !this.isBoarded) return;
const {tpl,stats,state}=cfg;

// Unique Per-House Active Passives (All 10 Immortal Gu Houses!)
if (tpl.regenHpPerSec&&g.player.hp<g.player.maxHp) {
g.player.heal(tpl.regenHpPerSec*dt);
if (tpl.id==="thanh_moc_linh_cu") g.player.mental=Math.min(g.player.maxMental,g.player.mental + 3.5*dt);
}
if (g.currentScreen==="battle"&&g.combat&&g.enemies) {
this._housePassiveTimer=(this._housePassiveTimer||2.5) - dt;
if (this._housePassiveTimer<=0) {
this._housePassiveTimer=3.4;
const nearFoes=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,210);
if (tpl.id==="chan_duong_lau") {
g.combat.addMomentum(10);
} else if (tpl.id==="u_minh_hon_dien"&&nearFoes.length>0) {
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 14);
} else if (tpl.id==="han_suong_bang_dien"&&nearFoes.length>0) {
g.combat.spawnAoEEffect({owner:"player",name:"Hàn Sương Lĩnh Vực",skillRank:tpl.rank,path:tpl.path,vfxStyle:"frost_nova",x:g.player.x,y:g.player.y,radius:165,damage:Math.round(stats.turretDmg*0.65),color:"#74eaff",duration:0.4,slowEffect:0.55,statusEffect:"chill"});
} else if (tpl.id==="dong_hai_long_cung"&&nearFoes.length>0) {
g.combat.spawnAoEEffect({owner:"player",name:"Long Uy Hộ Thể",skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:g.player.x,y:g.player.y,radius:175,damage:Math.round(stats.turretDmg*0.75),color:"#ffd700",duration:0.42,statusEffect:"stun",knockbackForce:115});
} else if (tpl.id==="van_kiem_tien_dien"&&nearFoes.length>0) {
const t0=nearFoes[0];
const ang=Math.atan2(t0.y - g.player.y,t0.x - g.player.x);
g.combat.spawnProjectile({owner:"player",name:"Vạn Kiếm Hộ Chủ",skillRank:tpl.rank,path:tpl.path,vfxShape:"sword_qi",x:g.player.x,y:g.player.y,angle:ang,speed:700,maxRange:520,radius:19,damage:Math.round(stats.turretDmg*1.25),color:"#c2f0ff",pierce:4,armorPenPct:0.35,homing:true,statusEffect:"bleed"});
} else if (tpl.id==="kinh_hong_loan_dau_dai"&&nearFoes.length>0) {
g.combat.addMomentum(8);
if (typeof g.combat.triggerChainLightning==="function") g.combat.triggerChainLightning(g.player.x,g.player.y,Math.round(stats.turretDmg*0.85),3,"#b75cff",tpl.rank);
} else if ((tpl.id==="bach_cot_xa"||tpl.id==="can_thuy_lau_dai")&&nearFoes.length>0) {
const isBone=tpl.id==="bach_cot_xa";
g.combat.spawnAoEEffect({owner:"player",name:isBone?"Cốt Giáp Phản Chấn" :"Thủy Kính Phản Chiếu",skillRank:tpl.rank,path:tpl.path,vfxStyle:isBone?"bone_cage" :"dragon_tide",x:g.player.x,y:g.player.y,radius:140,damage:Math.round(stats.turretDmg*0.72),color:tpl.color,duration:0.38,knockbackForce:85,statusEffect:isBone?"bleed" :"chill"});
}
}
}

// Slight speed bonus while piloting in Battle Arena
if (g.currentScreen==="battle"&&g.player.isMoving&&tpl.speedMult>1.0) {
const extraMult=(tpl.speedMult - 1.0)*0.65;
const nx=g.player.x + (g.player.vx||0)*extraMult*dt;
const ny=g.player.y + (g.player.vy||0)*extraMult*dt;
if (!g.map||g.map.isWalkable(nx,g.player.y,g.player.radius,g.player.z||0)) g.player.x=nx;
if (!g.map||g.map.isWalkable(g.player.x,ny,g.player.radius,g.player.z||0)) g.player.y=ny;
}

// Auto-Turret Multi-Directional Firing in Battle Arena!
if (g.currentScreen==="battle") {
this.turretTimer -=dt;
if (this.turretTimer<=0&&g.enemies&&g.combat) {
const targets=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,tpl.turretRange||420);
if (targets.length>0) {
this.turretTimer=tpl.turretInterval||0.8;
targets.sort((a,b)=>Math.hypot(a.x - g.player.x,a.y - g.player.y) - Math.hypot(b.x - g.player.x,b.y - g.player.y));
const shots=Math.min(tpl.turretShots||2,Math.max(1,targets.length));
for (let s=0;s<shots;s++) {
const tgt=targets[s % targets.length];
const ang=Math.atan2(tgt.y - g.player.y,tgt.x - g.player.x);
const turretOffAng=ang + (s - (shots - 1)*0.5)*0.35;
const _ghV=global.VanCoSkillVfx?global.VanCoSkillVfx.resolveGuHouseVisuals(tpl.id) :{proj:"sword_qi"};
const _tShape=(tpl.id==="kinh_hong_loan_dau_dai"&&(s % 2===1))?"fire_orb" :_ghV.proj;
g.combat.spawnProjectile({
owner:"player",
name:`${tpl.name} Pháo Đài`,
skillRank:tpl.rank,
path:tpl.path,
vfxShape:_tShape,
x:g.player.x + Math.cos(turretOffAng)*30,
y:g.player.y + Math.sin(turretOffAng)*24,
angle:ang,
speed:540,
maxRange:(tpl.turretRange||420) + 80,
radius:15,
damage:stats.turretDmg,
color:tpl.turretColor||tpl.color,
pierce:tpl.rank>=6?3 :2,
homing:tpl.rank>=4,
spinning:tpl.id==="bach_cot_xa"||tpl.id==="han_suong_bang_dien",
lifesteal:tpl.lifesteal||0,
slowEffect:tpl.chillSlow||0,
statusEffect:tpl.id==="huyet_ha_xa"?"bleed" :((tpl.id==="can_thuy_lau_dai"||tpl.id==="han_suong_bang_dien")?"chill" :(tpl.id==="kinh_hong_loan_dau_dai"?"burn" :null))
});
}
if (tpl.lifesteal&&state.shieldHp<state.maxShieldHp) {
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(stats.turretDmg*tpl.lifesteal*0.35));
this.shieldHp=state.shieldHp;
}
} else {
this.turretTimer=0.25;
}
}
const resInfo=this.getResonanceInfo();
if (resInfo.active&&g.enemies&&g.combat) {
this.wingmanTimer -=dt;
if (this.wingmanTimer<=0) {
const reserves=this.getReserveSlotConfigs();
const wTargets=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,520);
if (wTargets.length>0&&reserves.length>0) {
this.wingmanTimer=resInfo.wingmanInterval||2.1;
wTargets.sort((a,b)=>Math.hypot(a.x - g.player.x,a.y - g.player.y) - Math.hypot(b.x - g.player.x,b.y - g.player.y));
reserves.forEach((rc,idx)=>{
const tgt=wTargets[idx % wTargets.length];
const side=idx===0? -1 :1;
const wx=g.player.x + side*58;const wy=g.player.y - 44;
const ang=Math.atan2(tgt.y - wy,tgt.x - wx);
const _wV=global.VanCoSkillVfx?global.VanCoSkillVfx.resolveGuHouseVisuals(rc.tpl.id) :{proj:"sword_qi"};
g.combat.spawnProjectile({
owner:"player",
name:`${rc.tpl.name} Yểm Trợ`,
skillRank:rc.tpl.rank,
path:rc.tpl.path,
vfxShape:_wV.proj,
x:wx,y:wy,
angle:ang,
speed:580,
maxRange:560,
radius:15,
damage:Math.round(rc.stats.turretDmg*0.85*resInfo.dmgMult),
color:rc.tpl.turretColor||rc.tpl.color,
pierce:3,
homing:true
});
});
} else {
this.wingmanTimer=0.35;
}
}
}
}
},
toSaveData() {
return {
ownedHouses:JSON.parse(JSON.stringify(this.ownedHouses)),
equippedHouseSlots:[...this.equippedHouseSlots],
activeSlotIdx:this.activeSlotIdx||0,
equippedHouseId:this.equippedHouseId||null
};
},
fromSaveData(data) {
this.reset();
if (!data||typeof data!=="object") return;
if (data.ownedHouses&&typeof data.ownedHouses==="object") {
for (const [k,v] of Object.entries(data.ownedHouses)) {
if (D.getGuHouseById(k)&&v&&typeof v==="object") {
this.ownedHouses[k]={
id:k,
level:Math.max(1,Math.min(10,Math.floor(Number(v.level)||1))),
assembledAt:String(v.assembledAt||""),
lockedGuInstanceIds:Array.isArray(v.lockedGuInstanceIds)?v.lockedGuInstanceIds.filter(x=>typeof x==="string") :[]
};
this._ensureHouseState(k);
}
}
}
if (Array.isArray(data.equippedHouseSlots)) {
for (let i=0;i<MAX_SLOTS;i++) {
const hid=data.equippedHouseSlots[i];
this.equippedHouseSlots[i]=(hid&&this.ownedHouses[hid])?hid :null;
}
} else if (data.equippedHouseId&&this.ownedHouses[data.equippedHouseId]) {
this.equippedHouseSlots[0]=data.equippedHouseId;
}
this.activeSlotIdx=Math.max(0,Math.min(MAX_SLOTS - 1,Number(data.activeSlotIdx)||0));
this._autoFillSlotsIfEmpty();
this._syncActiveAliasFromSlot();
}
});

})(window);

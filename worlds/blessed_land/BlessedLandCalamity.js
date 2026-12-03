(function (global) {
"use strict";

const CALAMITY_TYPES=[
{id:"blood_lightning",name:"⚡ Mắt Bão Huyết Lôi",color:"#ff4d4d",accent:"#ffd700",pulseCd:2.2},
{id:"grey_dream",name:"🟣 Mắt Bão Hôi Mộng",color:"#c278ff",accent:"#ff85d5",pulseCd:2.6},
{id:"frost_storm",name:"❄️ Mắt Bão Băng Sương",color:"#4ce6ff",accent:"#d6f7ff",pulseCd:2.4}
];

class BlessedLandCalamity {
constructor(explorer) {
this.ex=explorer;
this.active=null; // { eyes:[], sanctuaryHp, maxSanctuaryHp, timer, totalEyes }
}

reset() {
this.active=null;
}

isActive() {
return Boolean(this.active);
}

startDynamicCalamity() {
if (this.active) return false;
const ex=this.ex;
const sys=ex.sys;
const g=sys&&sys.game;
const ap=g&&g.aperture;
const pl=g&&g.player;
if (!sys|| !pl) return false;

const rank=(ap&&ap.rank)?ap.rank :1;
const eyeCount=rank>=6?4 :3;
const eyes=[];
const eyeHp=Math.max(220,Math.round((pl.maxHp||150)*(1.15 + rank*0.18)));

for (let i=0;i<eyeCount;i++) {
const tpl=CALAMITY_TYPES[i % CALAMITY_TYPES.length];
const ang=(Math.PI*2*i)/eyeCount + Math.random()*0.6;
const dist=Math.min(ex.halfExtent - 260,520 + Math.random()*780);
eyes.push({
id:`eye_${i}_${Date.now()}`,
type:tpl.id,
name:tpl.name,
color:tpl.color,
accent:tpl.accent,
x:Math.round(Math.cos(ang)*dist),
y:Math.round(Math.sin(ang)*dist),
radius:46,
hp:eyeHp,maxHp:eyeHp,
pulseTimer:1.5 + i*0.5,
pulseCd:tpl.pulseCd,
hitFlash:0,
destroyed:false
});
}

const maxSHp=1000 + (sys.formationLevel||1)*250;
this.active={
eyes,
totalEyes:eyeCount,
sanctuaryHp:maxSHp,
maxSanctuaryHp:maxSHp,
timeLeft:150
};
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 44,text:`🌩️ TAI KIẾP ĐỘNG GIÁNG LÂM! Dập tắt ${eyeCount} Mắt Bão Thiên Tai trên bản đồ!`,color:"#ff5252",life:2.6,maxLife:2.6});
if (global.vanCoSfx) global.vanCoSfx.play("boss_alert");
const _lNm=(ex.sys&&ex.sys.getLandTypeName)?ex.sys.getLandTypeName() :"Phúc Địa";
if (g&&g.ui) g.ui.addLog(`🌩️ [Tai Kiếp Động ${_lNm}] ${eyeCount} Mắt Bão Thiên Tai (Huyết Lôi / Hôi Mộng / Băng Sương) đã giáng xuống Phúc Địa! Hãy dùng [F] bay nhanh hoặc Định Tiên Du tới dập tắt chúng!`,"danger");
return true;
}

damageEyesInRadius(wx,wy,rad,power) {
const c=this.active;if (!c) return 0;
let hits=0;
for (const eye of c.eyes) {
if (eye.destroyed) continue;
if (Math.hypot(eye.x - wx,eye.y - wy)<=rad + eye.radius) {
this._damageEye(eye,power);
hits +=1;
}
}
return hits;
}

_damageEye(eye,rawDmg) {
if (!eye||eye.destroyed) return;
const dmg=Math.max(25,Math.round(rawDmg));
eye.hp -=dmg;
eye.hitFlash=0.14;
this.ex.floats.push({x:eye.x + (Math.random() - 0.5)*20,y:eye.y - 36,text:`-${dmg}`,color:"#ffd700",life:0.85,maxLife:0.85});
if (eye.hp<=0) {
eye.destroyed=true;
this.ex.aoeRings.push({x:eye.x,y:eye.y,r:20,maxR:170,color:eye.accent,life:0.6,maxLife:0.6});
this.ex.floats.push({x:eye.x,y:eye.y - 48,text:`💥 Đã Dập Tắt ${eye.name}!`,color:"#7ef7c4",life:1.8,maxLife:1.8});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
}
}

update(dt) {
const c=this.active;if (!c) return;
const ex=this.ex;
c.timeLeft=Math.max(0,c.timeLeft - dt);

let remaining=0;
for (const eye of c.eyes) {
if (eye.destroyed) continue;
remaining +=1;
if (eye.hitFlash>0) eye.hitFlash=Math.max(0,eye.hitFlash - dt);

// Slowly drift toward central plots!
const d0=Math.hypot(eye.x,eye.y)||1;
if (d0>180) {
eye.x -=(eye.x / d0)*14*dt;
eye.y -=(eye.y / d0)*14*dt;
}

eye.pulseTimer -=dt;
if (eye.pulseTimer<=0) {
eye.pulseTimer=eye.pulseCd;
ex.aoeRings.push({x:eye.x,y:eye.y,r:16,maxR:135,color:eye.color,life:0.55,maxLife:0.55});
// Drain Sanctuary Integrity
c.sanctuaryHp=Math.max(0,c.sanctuaryHp - 24);
// Hurt player if caught inside blast ring on ground
if (ex.pl.z<20&&Math.hypot(ex.pl.x - eye.x,ex.pl.y - eye.y)<=130) {
const g=ex.sys&&ex.sys.game;
const plObj=g&&g.player;
if (plObj) {
const dmg=Math.max(8,Math.round(plObj.maxHp*0.08));
plObj.hp=Math.max(0,plObj.hp - dmg);
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 34,text:`🌩️ Tai Kiếp Xung Kích -${dmg} HP`,color:eye.color,life:1.0,maxLife:1.0});
if (plObj.hp<=0&&g&&typeof g.handlePlayerDeath==="function") {
const _calNm=(ex.sys&&ex.sys.getLandTypeName)?`Tai Kiếp Động ${ex.sys.getLandTypeName()}` :"Tai Kiếp Động Phúc Địa";g.handlePlayerDeath(_calNm,{context:"blessed_land",explorer:ex});
return;
}
}
}
}
}

if (remaining===0) {
this._completeVictory();
} else if (c.sanctuaryHp<=0||c.timeLeft<=0) {
const resMsg=ex.sys.onDefenseCompleted({success:false,raidType:"calamity_siege"});
const _lDmgNm=(ex.sys&&ex.sys.getLandTypeName)?ex.sys.getLandTypeName() :"Phúc Địa";ex.floats.push({x:ex.pl.x,y:ex.pl.y - 46,text:`💥 Tai Kiếp làm tổn hại ${_lDmgNm}!`,color:"#ff5252",life:2.2,maxLife:2.2});
if (ex.sys.game&&ex.sys.game.ui) ex.sys.game.ui.addLog(`💥 [Tai Kiếp Động] ${resMsg}`,"warning");
this.active=null;
}
}

_completeVictory() {
const ex=this.ex;
const rewardLine=ex.sys.onDefenseCompleted({success:true,raidType:"calamity_siege"});
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 48,text:"🏆 ĐỘ TAI KIẾP ĐỘNG THÀNH CÔNG!",color:"#ffd700",life:2.6,maxLife:2.6});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (ex.sys.game&&ex.sys.game.ui) {
ex.sys.game.ui.addLog(`🏆 [Độ Tai Kiếp Động Thành Công] Đã dập tắt toàn bộ Mắt Bão Thiên Tai! ${rewardLine}`,"loot");
ex.sys.game.ui.updateHubTopbar();
}
this.active=null;
}

renderWorld(ctx,camX,camY,viewW,viewH,t,ox=0,oy=0) {
const c=this.active;if (!c) return;
const ex=this.ex;

for (const eye of c.eyes) {
if (eye.destroyed) continue;
// Render Eye Vortex
if (eye.x>=camX - 160&&eye.x<=camX + viewW + 160&&eye.y>=camY - 160&&eye.y<=camY + viewH + 160) {
ctx.save();
ctx.translate(eye.x - ox,eye.y - oy);
const g=ctx.createRadialGradient(0,0,6,0,0,eye.radius*1.8);
g.addColorStop(0,eye.accent);g.addColorStop(0.45,eye.color);g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.globalAlpha=0.55;ctx.beginPath();ctx.arc(0,0,eye.radius*1.8,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;
ctx.rotate(t*3.2);
ctx.strokeStyle=eye.hitFlash>0?"#ffffff" :eye.accent;ctx.lineWidth=3.2;
for (let k=0;k<4;k++) {
const a=(k*Math.PI)/2;
ctx.beginPath();ctx.arc(0,0,eye.radius*0.85,a,a + 0.95);ctx.stroke();
}
ctx.rotate(-t*3.2);
const hpPct=Math.max(0,eye.hp / Math.max(1,eye.maxHp));
ctx.fillStyle="#080c14";ctx.fillRect(-34,-eye.radius - 18,68,6);
ctx.fillStyle=eye.color;ctx.fillRect(-34,-eye.radius - 18,68*hpPct,6);
ctx.strokeStyle="#ffd700";ctx.lineWidth=1;ctx.strokeRect(-34,-eye.radius - 18,68,6);
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle=eye.accent;
ctx.fillText(eye.name,0,-eye.radius - 24);
ctx.restore();
}
}

// Directional Compass Arrow toward nearest remaining Calamity Eye!
let nearest=null;let bestD=Infinity;
for (const eye of c.eyes) {
if (eye.destroyed) continue;
const d=Math.hypot(eye.x - ex.pl.x,eye.y - ex.pl.y);
if (d<bestD) {bestD=d;nearest=eye;}
}
if (nearest&&bestD>140) {
const ang=Math.atan2(nearest.y - ex.pl.y,nearest.x - ex.pl.x);
ctx.save();
ctx.translate(ex.pl.x - ox + Math.cos(ang)*58,ex.pl.y - oy + Math.sin(ang)*58);
ctx.rotate(ang);
ctx.fillStyle=nearest.color;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-8);ctx.lineTo(-4,0);ctx.lineTo(-8,8);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
}

renderMinimapOverlay(ctx,toMMX,toMMY,mmX,mmY,mmSz) {
const c=this.active;if (!c) return;
for (const eye of c.eyes) {
if (eye.destroyed) continue;
const exX=toMMX(eye.x);const exY=toMMY(eye.y);
ctx.fillStyle=eye.color;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(exX,exY,4.5,0,Math.PI*2);ctx.fill();ctx.stroke();
}
const pct=Math.ceil((c.sanctuaryHp / Math.max(1,c.maxSanctuaryHp))*100);
const alive=c.eyes.filter(e=> !e.destroyed).length;
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#ff8a8a";
const _mmL=(this.ex&&this.ex.sys&&this.ex.sys.getLandTypeName)?this.ex.sys.getLandTypeName() :"Phúc Địa";ctx.fillText(`🌩️ Mắt Bão: ${alive}/${c.totalEyes} • ${_mmL}: ${pct}%`,mmX + mmSz*0.5,mmY + mmSz + 22);
}
}

global.BlessedLandCalamity=BlessedLandCalamity;
})(window);

(function (global) {
"use strict";

const _FORTRESS_CACHE=new Map();

function _drawFortressSprite(ctx,houseId) {
// Canvas is 160x160 centered at (80,86)
ctx.save();
ctx.translate(80,86);

if (houseId==="bach_cot_xa") {
// Ivory Bone War Chariot with twin bone wheels & ribcage armor rails
ctx.fillStyle="#242a30";ctx.strokeStyle="#dce8f2";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(-42,16);ctx.lineTo(-48,-12);ctx.lineTo(0,-38);ctx.lineTo(48,-12);ctx.lineTo(42,16);ctx.closePath();ctx.fill();ctx.stroke();
// Twin glowing bone wheels
for (const side of [-1,1]) {
ctx.fillStyle="#3a434d";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=2;
ctx.beginPath();ctx.ellipse(side*44,6,10,20,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#dce8f2";ctx.beginPath();ctx.arc(side*44,6,4.5,0,Math.PI*2);ctx.fill();
}
// Curved ivory ribcage battlements
ctx.strokeStyle="#f2f7fc";ctx.lineWidth=3.6;ctx.lineCap="round";
for (const ox of [-24,-10,10,24]) {
ctx.beginPath();ctx.moveTo(ox,14);ctx.quadraticCurveTo(ox*1.35,-12,ox*0.85,-28);ctx.stroke();
}
// Front skull prow
ctx.fillStyle="#ffffff";ctx.strokeStyle="#5c6875";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,-34,9,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(-3,-35,2,0,Math.PI*2);ctx.arc(3,-35,2,0,Math.PI*2);ctx.fill();
} else if (houseId==="thanh_moc_linh_cu") {
// Verdant Ancient Tree-Pavilion floating on emerald leaf aura
ctx.fillStyle="rgba(68,210,138,0.22)";ctx.beginPath();ctx.ellipse(0,12,56,28,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#243b24";ctx.strokeStyle="#5cc995";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(0,6,46,26,0,0,Math.PI*2);ctx.fill();ctx.stroke();
for (const px of [-28,-12,12,28]) {ctx.fillStyle="#5c3d24";ctx.fillRect(px - 3,-30,6,36);}
const rg=ctx.createLinearGradient(0,-66,0,-22);rg.addColorStop(0,"#7ef7c4");rg.addColorStop(1,"#165c3a");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=1.7;
ctx.beginPath();ctx.moveTo(-52,-22);ctx.quadraticCurveTo(-24,-48,0,-64);ctx.quadraticCurveTo(24,-48,52,-22);ctx.quadraticCurveTo(0,-32,-52,-22);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ff9be0";ctx.beginPath();ctx.arc(-26,-28,4,0,Math.PI*2);ctx.arc(26,-28,4,0,Math.PI*2);ctx.arc(0,-64,4.5,0,Math.PI*2);ctx.fill();
} else if (houseId==="han_suong_bang_dien") {
// Crystalline Frost Ice Palace with glacial spires
ctx.fillStyle="rgba(116,234,255,0.24)";ctx.beginPath();ctx.ellipse(0,12,56,28,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#18384d";ctx.strokeStyle="#bff0ff";ctx.lineWidth=2.3;
ctx.beginPath();for (let i=0;i<6;i++) {const a=(i*Math.PI)/3;const px=Math.cos(a)*48;const py=Math.sin(a)*30 + 5;if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fill();ctx.stroke();
for (const [sx,sy,sh] of [[-38,-14,24],[38,-14,24],[-20,-26,32],[20,-26,32]]) {
ctx.fillStyle="#d6f7ff";ctx.strokeStyle="#4ce6ff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(sx,sy - sh);ctx.lineTo(sx + 6,sy + 4);ctx.lineTo(sx - 6,sy + 4);ctx.closePath();ctx.fill();ctx.stroke();
}
const rg=ctx.createLinearGradient(0,-70,0,-22);rg.addColorStop(0,"#ffffff");rg.addColorStop(0.5,"#74eaff");rg.addColorStop(1,"#1d5d82");
ctx.fillStyle=rg;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-48,-22);ctx.lineTo(0,-68);ctx.lineTo(48,-22);ctx.closePath();ctx.fill();ctx.stroke();
} else if (houseId==="kinh_hong_loan_dau_dai") {
// Lightning-Flame Combat Arena Platform with crackling thunder pillars
ctx.fillStyle="rgba(255,130,45,0.26)";ctx.beginPath();ctx.ellipse(0,10,58,30,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#2e1812";ctx.strokeStyle="#ff9f43";ctx.lineWidth=2.6;
ctx.beginPath();for (let i=0;i<8;i++) {const a=(i*Math.PI)/4 + Math.PI/8;const px=Math.cos(a)*54;const py=Math.sin(a)*34 + 5;if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fill();ctx.stroke();
for (const [px,py] of [[-40,-18],[40,-18],[-34,14],[34,14]]) {
ctx.fillStyle="#b75cff";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(px,py - 16,6.5,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ff5733";ctx.fillRect(px - 3,py - 10,6,18);
}
const rg=ctx.createLinearGradient(0,-68,0,-24);rg.addColorStop(0,"#ffd700");rg.addColorStop(0.55,"#ff5733");rg.addColorStop(1,"#591212");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(-54,-24);ctx.quadraticCurveTo(0,-54,54,-24);ctx.quadraticCurveTo(0,-34,-54,-24);ctx.closePath();ctx.fill();ctx.stroke();
} else if (houseId==="u_minh_hon_dien") {
// Spectral Soul Dark-Violet Grand Palace with ghostly lantern cores
ctx.fillStyle="rgba(183,92,255,0.28)";ctx.beginPath();ctx.ellipse(0,12,58,30,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#1a0c29";ctx.strokeStyle="#c278ff";ctx.lineWidth=2.5;
ctx.beginPath();for (let i=0;i<8;i++) {const a=(i*Math.PI)/4 + Math.PI/8;const px=Math.cos(a)*56;const py=Math.sin(a)*35 + 5;if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fill();ctx.stroke();
for (const px of [-36,-16,16,36]) {ctx.fillStyle="#4a1d75";ctx.fillRect(px - 3.5,-32,7,36);}
const rg=ctx.createLinearGradient(0,-72,0,-22);rg.addColorStop(0,"#e0aaff");rg.addColorStop(0.5,"#7b2cbf");rg.addColorStop(1,"#1a082b");
ctx.fillStyle=rg;ctx.strokeStyle="#7ef7f0";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(-58,-22);ctx.quadraticCurveTo(-24,-50,0,-70);ctx.quadraticCurveTo(24,-50,58,-22);ctx.quadraticCurveTo(0,-34,-58,-22);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(0,-72,5.5,0,Math.PI*2);ctx.fill();
} else if (houseId==="huyet_ha_xa") {
// Crimson Blood-River War Carriage surfing a surging wave of blood
const bg=ctx.createRadialGradient(0,4,10,0,4,56);
bg.addColorStop(0,"rgba(224,38,38,0.65)");bg.addColorStop(1,"rgba(90,8,14,0)");
ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(0,8,58,34,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#3b0c12";ctx.strokeStyle="#ff5252";ctx.lineWidth=2.4;
ctx.beginPath();ctx.moveTo(-46,18);ctx.lineTo(-50,-14);ctx.lineTo(0,-42);ctx.lineTo(50,-14);ctx.lineTo(46,18);ctx.closePath();ctx.fill();ctx.stroke();
// 4 Blood Crystal Turrets at corners
for (const [bx,by] of [[-42,-12],[42,-12],[-38,14],[38,14]]) {
ctx.fillStyle="#ff3b30";ctx.strokeStyle="#ffb8b8";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(bx,by - 18);ctx.lineTo(bx + 7,by);ctx.lineTo(bx,by + 6);ctx.lineTo(bx - 7,by);ctx.closePath();ctx.fill();ctx.stroke();
}
// Crimson canopy eaves
ctx.fillStyle="#7a121c";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-40,-24);ctx.quadraticCurveTo(0,-48,40,-24);ctx.lineTo(32,-14);ctx.quadraticCurveTo(0,-30,-32,-14);ctx.closePath();ctx.fill();ctx.stroke();
} else if (houseId==="can_thuy_lau_dai") {
// Floating 2-Tier Jade-Blue Water Pavilion atop azure waves
ctx.fillStyle="rgba(56,180,235,0.28)";ctx.beginPath();ctx.ellipse(0,14,56,28,0,0,Math.PI*2);ctx.fill();
// Octagonal jade deck
ctx.fillStyle="#12384f";ctx.strokeStyle="#4ce6ff";ctx.lineWidth=2.4;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*48;const py=Math.sin(a)*32 + 4;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
// 4 Azure Jade Pillars
for (const px of [-34,-16,16,34]) {
ctx.fillStyle="#246e8f";ctx.fillRect(px - 3,-32,6,34);
}
// Sweeping curved blue-jade eaves roof
const rg=ctx.createLinearGradient(0,-66,0,-24);
rg.addColorStop(0,"#7ef7f0");rg.addColorStop(1,"#164e6b");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-54,-24);ctx.quadraticCurveTo(-24,-46,0,-64);ctx.quadraticCurveTo(24,-46,54,-24);ctx.quadraticCurveTo(0,-34,-54,-24);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-66,4.5,0,Math.PI*2);ctx.fill();
} else if (houseId==="dong_hai_long_cung") {
// Golden-Azure Dragon Palace with 4 dragon columns & imperial pearl
ctx.fillStyle="#0e2942";ctx.strokeStyle="#ffd700";ctx.lineWidth=2.6;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*54;const py=Math.sin(a)*35 + 4;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
for (const px of [-38,-18,18,38]) {
ctx.fillStyle="#d4af37";ctx.fillRect(px - 4,-34,8,38);
}
const rg=ctx.createLinearGradient(0,-72,0,-24);
rg.addColorStop(0,"#ffe066");rg.addColorStop(0.55,"#2585b8");rg.addColorStop(1,"#0e3454");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(-60,-24);ctx.quadraticCurveTo(-28,-48,0,-70);ctx.quadraticCurveTo(28,-48,60,-24);ctx.quadraticCurveTo(0,-36,-60,-24);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(0,-72,6,0,Math.PI*2);ctx.fill();
} else if (houseId==="chan_duong_lau") {
// Iconic 88-Angle Golden True Yang Pagoda Tower!
ctx.fillStyle="#3d2c0e";ctx.strokeStyle="#ffd700";ctx.lineWidth=2.8;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*56;const py=Math.sin(a)*36 + 6;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
// 2 Golden Pagoda Eaves Tiers
for (const [ry,rw,rh] of [[-22,58,24],[-46,42,24]]) {
const rg=ctx.createLinearGradient(0,ry - rh,0,ry);
rg.addColorStop(0,"#fff5b8");rg.addColorStop(1,"#a87719");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-rw,ry);ctx.quadraticCurveTo(-rw*0.5,ry - rh*0.65,0,ry - rh);ctx.quadraticCurveTo(rw*0.5,ry - rh*0.65,rw,ry);ctx.quadraticCurveTo(0,ry - 8,-rw,ry);ctx.closePath();ctx.fill();ctx.stroke();
}
// Radiant Sun Emblem Spire
ctx.fillStyle="#fff5b8";ctx.beginPath();ctx.arc(0,-74,6.5,0,Math.PI*2);ctx.fill();
} else {
// Vô Cực Vạn Kiếm Tiên Điện — Violet-Ice Floating Sword Sanctuary
ctx.fillStyle="#180d2e";ctx.strokeStyle="#b75cff";ctx.lineWidth=2.6;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*58;const py=Math.sin(a)*36 + 5;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
// Floating Immortal Swords flanking the palace
for (const [sx,sy] of [[-46,-28],[-32,-42],[32,-42],[46,-28]]) {
ctx.fillStyle="#e6f9ff";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(sx,sy - 18);ctx.lineTo(sx + 4,sy + 8);ctx.lineTo(sx,sy + 14);ctx.lineTo(sx - 4,sy + 8);ctx.closePath();ctx.fill();ctx.stroke();
}
const rg=ctx.createLinearGradient(0,-74,0,-24);
rg.addColorStop(0,"#e6f9ff");rg.addColorStop(0.5,"#74b9ff");rg.addColorStop(1,"#2e1659");
ctx.fillStyle=rg;ctx.strokeStyle="#ffd700";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(-56,-24);ctx.quadraticCurveTo(-24,-50,0,-72);ctx.quadraticCurveTo(24,-50,56,-24);ctx.quadraticCurveTo(0,-34,-56,-24);ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.restore();
}

function getFortressSprite(houseId) {
let c=_FORTRESS_CACHE.get(houseId);
if (c) return c;
c=document.createElement("canvas");
c.width=320;c.height=320;
const sctx=c.getContext("2d");
sctx.scale(2,2);
_drawFortressSprite(sctx,houseId);
_FORTRESS_CACHE.set(houseId,c);
return c;
}

function renderGuHouseBack(ctx,houseSys,player,camera) {
if (!ctx|| !houseSys|| !houseSys.isBoarded|| !player) return;
const cfg=houseSys.getEquippedConfig();
if (!cfg) return;
const {tpl}=cfg;
const sx=player.x - (camera?camera.x :0);
const sy=player.y - (camera?camera.y :0);
const zH=Math.max(0,player.z||0);
const t=performance.now()*0.004;
const hover=Math.sin(t*2.4)*3.5;

ctx.save();
try {
ctx.translate(sx,sy);

// Ground shadow beneath floating Gu House
ctx.fillStyle="rgba(0,0,0,0.42)";
ctx.beginPath();ctx.ellipse(0,24,56,22,0,0,Math.PI*2);ctx.fill();

const _ghFx=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_ghFx>=1) {
ctx.save();
ctx.translate(0,14);ctx.scale(1,0.44);
ctx.save();ctx.rotate(t*0.58);
ctx.strokeStyle=tpl.color;ctx.globalAlpha=0.72;ctx.lineWidth=3.0;
for (let k=0;k<4;k++) {const a=k*Math.PI*0.5;ctx.beginPath();ctx.arc(0,0,70,a,a + 1.15);ctx.stroke();}
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.85;
for (let k=0;k<8;k++) {const a=k*Math.PI*0.25;ctx.beginPath();ctx.arc(Math.cos(a)*70,Math.sin(a)*70,3.2,0,Math.PI*2);ctx.fill();}
ctx.restore();
ctx.save();ctx.rotate(-t*0.85);
ctx.strokeStyle=tpl.accent||"#ffd700";ctx.globalAlpha=0.58;ctx.lineWidth=1.8;
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*54,Math.sin(a)*54);else ctx.lineTo(Math.cos(a)*54,Math.sin(a)*54);}
ctx.closePath();ctx.stroke();
ctx.restore();
if (_ghFx>=4) {
// Ultra outer grand octagonal Dao array ring
ctx.save();ctx.rotate(t*0.36);
ctx.strokeStyle=tpl.color;ctx.globalAlpha=0.52;ctx.lineWidth=2.0;
ctx.beginPath();
for (let k=0;k<8;k++) {const a=(k*Math.PI)/4;if (k===0) ctx.moveTo(Math.cos(a)*84,Math.sin(a)*84);else ctx.lineTo(Math.cos(a)*84,Math.sin(a)*84);}
ctx.closePath();ctx.stroke();
ctx.fillStyle=tpl.accent||"#ffd700";ctx.globalAlpha=0.88;
for (let k=0;k<8;k++) {const a=(k*Math.PI)/4;ctx.beginPath();ctx.arc(Math.cos(a)*84,Math.sin(a)*84,2.8,0,Math.PI*2);ctx.fill();}
ctx.restore();
}
ctx.restore();
}

if (global.VanCoSkillVfx&&typeof global.VanCoSkillVfx.drawGuHouseAura==="function") {
global.VanCoSkillVfx.drawGuHouseAura(ctx,tpl.id,tpl,zH - hover,t);
}
const spr=getFortressSprite(tpl.id);
ctx.drawImage(spr,-80,-86 - zH + hover,160,160);
if (typeof houseSys.getReserveSlotConfigs==="function") {
const reserves=houseSys.getReserveSlotConfigs();
const resInfo=typeof houseSys.getResonanceInfo==="function"?houseSys.getResonanceInfo() :{active:false,color:"#7ef7c4"};
reserves.forEach((rc,idx)=>{
const side=idx===0? -1 :1;
const wx=side*66;
const wy=-44 - zH + Math.sin(t*1.6 + idx*2.2)*5;
ctx.save();
ctx.strokeStyle=resInfo.color||rc.tpl.color;
ctx.globalAlpha=houseSys.resonanceFlashTimer>0?0.92 :0.44;
ctx.lineWidth=houseSys.resonanceFlashTimer>0?3.2 :1.6;
ctx.beginPath();ctx.moveTo(0,-14 - zH);ctx.quadraticCurveTo(wx*0.5,wy - 12,wx,wy);ctx.stroke();
ctx.globalAlpha=0.92;
ctx.translate(wx,wy);
ctx.scale(0.50,0.50);
const wSpr=getFortressSprite(rc.tpl.id);
ctx.drawImage(wSpr,-80,-80,160,160);
ctx.restore();
});
}
} finally {
ctx.restore();
}
}

function renderGuHouseFront(ctx,houseSys,player,camera) {
if (!ctx|| !houseSys|| !houseSys.isBoarded|| !player) return;
const cfg=houseSys.getEquippedConfig();
if (!cfg) return;
const {tpl}=cfg;
const sx=player.x - (camera?camera.x :0);
const sy=player.y - (camera?camera.y :0);
const zH=Math.max(0,player.z||0);
const t=performance.now()*0.004;

ctx.save();
try {
ctx.translate(sx,sy - zH);

// Translucent Protective Energy Dome around Gu House
const shPct=Math.max(0,Math.min(1,houseSys.shieldHp / Math.max(1,houseSys.maxShieldHp)));
ctx.strokeStyle=houseSys.hitFlashTimer>0?"#ffffff" :tpl.accent;
ctx.globalAlpha=houseSys.hitFlashTimer>0?0.92 :(0.32 + shPct*0.35);
ctx.lineWidth=houseSys.hitFlashTimer>0?3.4 :2.2;
ctx.beginPath();ctx.ellipse(0,-4,62,48,0,0,Math.PI*2);ctx.stroke();

const _ghFxF=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_ghFxF>=1&&houseSys.ultFlashTimer>0) {
const frac=Math.max(0,houseSys.ultFlashTimer / 0.65);
const prog=1 - frac;
const ur=64 + prog*165;
ctx.save();
if (_ghFxF>=3) ctx.globalCompositeOperation="lighter";
ctx.strokeStyle=tpl.color;ctx.globalAlpha=frac*0.95;ctx.lineWidth=6.5*frac + 1.5;
ctx.beginPath();ctx.arc(0,-4,ur,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=frac*0.85;ctx.lineWidth=2.5;
ctx.beginPath();ctx.arc(0,-4,ur*0.76,0,Math.PI*2);ctx.stroke();
for (let k=0;k<12;k++) {
const a=(k*Math.PI)/6 + prog*0.6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*40,Math.sin(a)*40 - 4);ctx.lineTo(Math.cos(a)*ur,Math.sin(a)*ur - 4);ctx.stroke();
}
ctx.restore();
}

// Crisp Fortress Shield Bar right above the roof
ctx.globalAlpha=1;
const bw=86;const bh=6;const by=-78;
ctx.fillStyle="rgba(6,10,16,0.9)";ctx.fillRect(-bw/2 - 1,by - 1,bw + 2,bh + 2);
ctx.fillStyle=tpl.color;ctx.fillRect(-bw/2,by,bw*shPct,bh);
ctx.strokeStyle="#ffd700";ctx.lineWidth=1;ctx.strokeRect(-bw/2,by,bw,bh);
ctx.font="bold 10.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(`🏛️ ${tpl.name} (${Math.round(shPct*100)}%)`,0,by - 5);

} finally {
ctx.restore();
}
}

function clearCache() {_FORTRESS_CACHE.clear();}
global.GuHouseRenderer={
getFortressSprite,
renderGuHouseBack,
renderGuHouseFront,
clearCache
};
global.VanCoGuHouseRenderer=global.GuHouseRenderer;
})(window);

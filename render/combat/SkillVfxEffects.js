(function (global) {
"use strict";
const {PATH_DEFAULTS,_hashStr,_getFxRank,resolveGuProfile,resolveKillerMoveVisuals,resolveGuHouseVisuals}=global.VanCoSkillVfx;
function drawBeam(ctx,b,camX,camY,t) {
const fx=_getFxRank();
const x1=b.x1 - camX;const y1=b.y1 - camY;
const x2=b.x2 - camX;const y2=b.y2 - camY;
const ratio=Math.max(0.08,b.life / Math.max(0.01,b.maxLife));
if (fx===0) {
ctx.globalAlpha=ratio*0.8;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=Math.max(3,(b.width||16)*0.45*ratio);
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=1;
return;
}
const style=b.vfxStyle||"sword_beam";
const dx=x2 - x1;const dy=y2 - y1;
const len=Math.hypot(dx,dy)||1;
const ang=Math.atan2(dy,dx);
const w=(b.width||26)*(0.75 + Math.sin(t*36)*0.12)*ratio;

ctx.save();
ctx.translate(x1,y1);
ctx.rotate(ang);
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";

// Outer wide bloom sheath
ctx.globalAlpha=ratio*0.34;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=w*2.1;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Main beam body
ctx.globalAlpha=ratio*0.92;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=w;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Incandescent white core
ctx.globalAlpha=ratio;
ctx.strokeStyle="#ffffff";
ctx.lineWidth=Math.max(2.6,w*0.38);
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Origin charge flare + rotating seal
ctx.fillStyle=b.color||"#7ef7f0";ctx.globalAlpha=ratio*0.75;
ctx.beginPath();ctx.arc(0,0,w*0.95,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.globalAlpha=ratio;
ctx.beginPath();ctx.arc(0,0,w*0.48,0,Math.PI*2);ctx.fill();

// Style-specific energy helix / chrono rings / lightning sheath
if (style==="dragon_beam"||style==="soul_beam"||style==="flame_beam") {
ctx.strokeStyle=style==="dragon_beam"?"#ffd700" :(style==="flame_beam"?"#fff2a6" :"#e8ccff");
ctx.lineWidth=2.8;ctx.globalAlpha=ratio*0.9;
for (const sign of [-1,1]) {
ctx.beginPath();
for (let s=0;s<=len;s+=20) {
const wy=Math.sin(s*0.048 - t*20)*w*0.62*sign;
if (s===0) ctx.moveTo(s,wy);else ctx.lineTo(s,wy);
}
ctx.stroke();
}
} else if (style==="time_beam") {
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.0;
for (let s=55;s<len - 20;s+=85) {
ctx.beginPath();ctx.ellipse(s,0,9,w*0.85,0,0,Math.PI*2);ctx.stroke();
}
} else if (style==="thunder_beam") {
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(0,0);
for (let s=24;s<len;s+=24) ctx.lineTo(s,Math.sin(s*1.9 + t*48)*w*0.58);
ctx.lineTo(len,0);ctx.stroke();
} else if (style==="sword_beam") {
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.moveTo(len + 26,0);ctx.lineTo(len - 12,-w*0.7);ctx.lineTo(len - 12,w*0.7);ctx.closePath();ctx.fill();
}

// Tip impact starburst flare
ctx.fillStyle=b.color||"#7ef7f0";ctx.globalAlpha=ratio*0.65;
ctx.beginPath();ctx.arc(len,0,w*0.85,0,Math.PI*2);ctx.fill();
ctx.restore();
}

function drawFallingStrike(ctx,fs,tx,ty,t) {
const fx=_getFxRank();
const col=fs.color||"#ff6b35";
const cy=ty - (fs.currentYOffset||0);
const rad=fs.radius||65;
if (fx===0) {
ctx.globalAlpha=0.45;ctx.strokeStyle=col;ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(tx,ty,rad*0.55,0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=0.9;ctx.fillStyle=col;
ctx.beginPath();ctx.arc(tx,cy,6,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;
return;
}
const style=fs.vfxStyle||"meteor";
const frac=Math.max(0,Math.min(1,1 - (fs.currentYOffset||0)/240));

ctx.save();
// Converging Ground Target Matrix (spins & shrinks as strike approaches!)
ctx.save();
ctx.translate(tx,ty);
ctx.strokeStyle=col;ctx.lineWidth=2.0;ctx.globalAlpha=0.35 + frac*0.55;
ctx.beginPath();ctx.arc(0,0,rad*0.72,0,Math.PI*2);ctx.stroke();
ctx.rotate(t*2.4);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(0,0,rad*(0.68 - frac*0.42),0,Math.PI*2);ctx.stroke();
for (let k=0;k<4;k++) {
const a=(k*Math.PI)/2;
ctx.beginPath();ctx.moveTo(Math.cos(a)*rad*0.25,Math.sin(a)*rad*0.25);ctx.lineTo(Math.cos(a)*rad*0.74,Math.sin(a)*rad*0.74);ctx.stroke();
}
ctx.restore();

// Faint Sky Guiding Pillar
if (fx>=1) {
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.strokeStyle=col;ctx.globalAlpha=0.26;ctx.lineWidth=14;
ctx.beginPath();ctx.moveTo(tx,cy - 40);ctx.lineTo(tx,ty);ctx.stroke();
ctx.restore();
}

// Detailed Descending Object
ctx.globalAlpha=0.98;
ctx.translate(tx,cy);
if (style==="sword_drop") {
ctx.fillStyle=col;ctx.globalAlpha=0.35;ctx.fillRect(-10,-52,20,76);
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(0,28);ctx.lineTo(-9,6);ctx.lineTo(-6,-32);ctx.lineTo(6,-32);ctx.lineTo(9,6);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-16,-35,32,5);ctx.fillRect(-3.5,-48,7,13);
ctx.strokeStyle="#ffffff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,22);ctx.stroke();
} else if (style==="ice_pillar") {
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(0,26);ctx.lineTo(-11,-2);ctx.lineTo(-7,-32);ctx.lineTo(7,-32);ctx.lineTo(11,-2);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="rgba(255,255,255,0.65)";ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(-5,-4);ctx.lineTo(0,-28);ctx.closePath();ctx.fill();
} else if (style==="lightning_pillar") {
ctx.strokeStyle=col;ctx.lineWidth=10;ctx.globalAlpha=0.55;
ctx.beginPath();ctx.moveTo(0,-110);ctx.lineTo(-10,-65);ctx.lineTo(9,-32);ctx.lineTo(-6,-6);ctx.lineTo(0,18);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=3.2;ctx.globalAlpha=1;ctx.stroke();
} else if (style==="star_drop") {
ctx.strokeStyle=col;ctx.lineWidth=10;ctx.globalAlpha=0.4;ctx.beginPath();ctx.moveTo(0,-48);ctx.lineTo(0,0);ctx.stroke();
ctx.globalAlpha=1;
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;
ctx.beginPath();
for (let k=0;k<8;k++) {const a=(k*Math.PI)/4 + t*3;const rr=(k%2===0)?19 :7;if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
} else {
ctx.strokeStyle=col;ctx.lineWidth=14;ctx.globalAlpha=0.38;ctx.beginPath();ctx.moveTo(0,-54);ctx.lineTo(0,0);ctx.stroke();
ctx.strokeStyle="#fff2a6";ctx.lineWidth=6;ctx.globalAlpha=0.68;ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(0,0);ctx.stroke();
ctx.globalAlpha=1;ctx.fillStyle=col;ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,2,6,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

function drawLightningArc(ctx,arc,camX,camY,t) {
const fx=_getFxRank();
const x1=arc.x1 - camX;const y1=arc.y1 - camY;
const x2=arc.x2 - camX;const y2=arc.y2 - camY;
if (fx===0) {
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
return;
}
const dx=x2 - x1;const dy=y2 - y1;
const len=Math.hypot(dx,dy)||1;
const nx=-dy / len;const ny=dx / len;
const segs=6;
const pts=[{x:x1,y:y1}];
const seed=(arc.seed||Math.round(x1 + y2)) + Math.floor(t*14);
for (let k=1;k<segs;k++) {
const f=k / segs;
const jit=Math.sin(seed*1.7 + k*4.3)*Math.min(24,len*0.14);
pts.push({x:x1 + dx*f + nx*jit,y:y1 + dy*f + ny*jit});
}
pts.push({x:x2,y:y2});
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";ctx.lineJoin="round";
// Outer plasma glow
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=6.5;ctx.globalAlpha=0.45;
ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
for (let k=1;k<pts.length;k++) ctx.lineTo(pts[k].x,pts[k].y);
ctx.stroke();
// Inner blinding white core
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;ctx.globalAlpha=0.96;
ctx.stroke();
// Fork branches
if (fx>=1&&pts.length>=4) {
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=1.5;ctx.globalAlpha=0.82;
const p2=pts[2];
ctx.beginPath();ctx.moveTo(p2.x,p2.y);ctx.lineTo(p2.x + nx*18 + dx*0.12,p2.y + ny*18 + dy*0.12);ctx.stroke();
const p4=pts[4];
ctx.beginPath();ctx.moveTo(p4.x,p4.y);ctx.lineTo(p4.x - nx*16 + dx*0.1,p4.y - ny*16 + dy*0.1);ctx.stroke();
}
// Electric impact flash at destination
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.85;
ctx.beginPath();ctx.arc(x2,y2,5.5,0,Math.PI*2);ctx.fill();
ctx.restore();
}

function drawAfterimage(ctx,ai,sx,sy) {
if (_getFxRank()<=0) return;
ctx.save();
ctx.translate(sx,sy);
ctx.globalAlpha=(ai.alpha||0.5)*0.72;
const col=ai.color||"#7ef7f0";
ctx.fillStyle=col;
// Head
ctx.beginPath();ctx.arc(0,-14,4.8,0,Math.PI*2);ctx.fill();
// Flowing Hanfu silhouette
ctx.beginPath();
ctx.moveTo(-6,-8);ctx.lineTo(6,-8);ctx.quadraticCurveTo(9,2,10,12);
ctx.quadraticCurveTo(0,14,-10,12);ctx.quadraticCurveTo(-9,2,-6,-8);
ctx.closePath();ctx.fill();
// Wind speed streaks
ctx.strokeStyle="#ffffff";ctx.globalAlpha=(ai.alpha||0.5)*0.5;ctx.lineWidth=1.4;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-12,-4);ctx.lineTo(-22,-4);ctx.moveTo(-10,4);ctx.lineTo(-19,4);ctx.stroke();
ctx.restore();
}

function drawOrbiter(ctx,orb,px,py,t) {
const fx=_getFxRank();
const ox=px + Math.cos(orb.angle)*orb.radius;
const oy=py + Math.sin(orb.angle)*orb.radius;
const col=orb.color||"#7ef7f0";
if (fx===0) {
ctx.fillStyle=col;ctx.beginPath();ctx.arc(ox,oy,5,0,Math.PI*2);ctx.fill();
return;
}
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
// Curved motion-blur arc trail behind orbiter
ctx.strokeStyle=col;ctx.globalAlpha=0.52;ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.arc(px,py,orb.radius,orb.angle - 0.65,orb.angle);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=0.7;ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(px,py,orb.radius,orb.angle - 0.35,orb.angle);ctx.stroke();
// Glowing Flying Sword / Blade Orbiter
ctx.translate(ox,oy);
ctx.rotate(orb.angle + Math.PI*0.5);
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-3.5);ctx.lineTo(-11,0);ctx.lineTo(-8,3.5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-9,-5.5,2.4,11);
ctx.restore();
}

function drawBeastPhantom(ctx,bp,sx,sy,iconSpr,t) {
const fx=_getFxRank();
const r=bp.radius||36;
const col=bp.color||"#ff9f43";
if (fx===0) {
ctx.globalAlpha=0.45;ctx.fillStyle=col;ctx.beginPath();ctx.arc(sx,sy,r*0.65,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
if (iconSpr) ctx.drawImage(iconSpr,sx - iconSpr.width*0.5,sy - iconSpr.height*0.5);
return;
}
const ang=bp.angle||0;
ctx.save();
ctx.translate(sx,sy);
// Aerodynamic Mach Shockwave Cone in direction of charge!
ctx.save();
ctx.rotate(ang);
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.fillStyle=col;ctx.globalAlpha=0.22;
ctx.beginPath();ctx.moveTo(r*1.35,0);ctx.lineTo(-r*1.45,-r*1.05);ctx.lineTo(-r*0.95,0);ctx.lineTo(-r*1.45,r*1.05);ctx.closePath();ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=3.2;ctx.globalAlpha=0.88;ctx.lineCap="round";
ctx.beginPath();ctx.arc(r*0.18,0,r*0.96,-1.05,1.05);ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(r*0.32,0,r*0.78,-0.85,0.85);ctx.stroke();
ctx.restore();

// Radiant Aura Core + Beast Icon
ctx.fillStyle="rgba(20,10,6,0.45)";
ctx.beginPath();ctx.arc(0,0,r*0.72,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.stroke();
if (iconSpr) ctx.drawImage(iconSpr,-iconSpr.width*0.5,-iconSpr.height*0.5);
ctx.restore();
}

function drawParticle(ctx,pt,px,py) {
const fx=_getFxRank();
const col=pt.color||"#ffd700";
if (fx===0) {
if (pt.kind==="slash"||pt.kind==="ring") return;
ctx.globalAlpha=Math.max(0,Math.min(1,pt.alpha||0.8));
ctx.fillStyle=col;
ctx.fillRect(px,py,3,3);
ctx.globalAlpha=1;
return;
}
const kind=pt.kind||"spark";
const sz=Math.max(1.5,pt.size||3.5);
ctx.save();
ctx.globalAlpha=Math.max(0,Math.min(1,pt.alpha||1));
if (kind==="ring") {
const rr=pt.r||18;
ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.2,3.2*(pt.alpha||0.5));
ctx.beginPath();ctx.arc(px,py,rr,0,Math.PI*2);ctx.stroke();
} else if (kind==="slash") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.strokeStyle=col;ctx.lineWidth=sz*1.3;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-sz*4.2,0);ctx.lineTo(sz*4.2,0);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1.2,sz*0.48);ctx.stroke();
} else if (kind==="spark") {
const ang=Math.atan2(pt.vy||0,pt.vx||1);
const spd=Math.min(16,Math.hypot(pt.vx||0,pt.vy||0)*0.055 + sz*1.4);
ctx.translate(px,py);ctx.rotate(ang);
ctx.strokeStyle=col;ctx.lineWidth=sz*0.75;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-spd,0);ctx.lineTo(spd*0.65,0);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1,sz*0.32);ctx.stroke();
} else if (kind==="petal") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.fillStyle=col;
ctx.beginPath();ctx.ellipse(0,0,sz*1.25,sz*0.6,0,0,Math.PI*2);ctx.fill();
} else if (kind==="shard") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(sz*1.5,0);ctx.lineTo(0,-sz*0.75);ctx.lineTo(-sz*1.2,0);ctx.lineTo(0,sz*0.75);ctx.closePath();ctx.fill();ctx.stroke();
} else if (kind==="rune") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.strokeRect(-sz,-sz,sz*2,sz*2);
ctx.rotate(Math.PI*0.25);
ctx.strokeStyle="#ffffff";ctx.strokeRect(-sz*0.7,-sz*0.7,sz*1.4,sz*1.4);
} else if (kind==="smoke") {
ctx.globalAlpha*=0.45;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(px,py,sz*1.7,0,Math.PI*2);ctx.fill();
} else {
// ember: Glowing orb with white center
ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,sz*0.95,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(px,py,sz*0.42,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

function drawCastSigil(ctx,sg,sx,sy,t) {
const fx=_getFxRank();
if (fx<=1) return;
const ratio=Math.max(0,sg.life / Math.max(0.01,sg.maxLife));
const prog=1 - ratio;
const col=sg.color||"#ffd700";
const r=(sg.maxR||56)*(0.38 + prog*0.62);
ctx.save();
ctx.translate(sx,sy);
if (fx>=3) ctx.globalCompositeOperation="lighter";

// Rotating Dao Seal Circle
ctx.globalAlpha=ratio*0.85;
ctx.strokeStyle=col;ctx.lineWidth=sg.isKiller?3.0 :2.0;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();

ctx.save();
ctx.rotate(t*(sg.isKiller?3.2 :2.2));
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;ctx.globalAlpha=ratio*0.75;
const sides=sg.isKiller?6 :4;
ctx.beginPath();
for (let k=0;k<sides;k++) {
const a=(k*Math.PI*2)/sides;
if (k===0) ctx.moveTo(Math.cos(a)*r*0.86,Math.sin(a)*r*0.86);
else ctx.lineTo(Math.cos(a)*r*0.86,Math.sin(a)*r*0.86);
}
ctx.closePath();ctx.stroke();
ctx.restore();

// Brief luminous Gu Worm Phantom Silhouette rising above caster!
if (sg.guRef&&global.vanCoGuArt&&typeof global.vanCoGuArt.getCanvas==="function") {
const gCv=global.vanCoGuArt.getCanvas(sg.guRef,44);
if (gCv) {
ctx.globalCompositeOperation="source-over";
ctx.globalAlpha=ratio*0.92;
const lift=-26 - prog*18;
const sc=0.82 + prog*0.32;
ctx.drawImage(gCv,-22*sc,lift - 22*sc,44*sc,44*sc);
}
}
ctx.restore();
}

function drawKillerCutinBanner(ctx,cutin,viewW,dpr) {
if (!cutin||cutin.life<=0||_getFxRank()<=1) return;
const ratio=Math.max(0,cutin.life / Math.max(0.01,cutin.maxLife));
const prog=1 - ratio;
const slide=prog<0.18?(prog/0.18) :(ratio<0.22?(ratio/0.22) :1);
const col=cutin.color||"#ffd700";
ctx.save();
ctx.setTransform(dpr,0,0,dpr,0,0);
const cx=viewW*0.5;
const cy=92;
const bw=Math.min(viewW - 32,380)*slide;
const bh=40;
ctx.globalAlpha=Math.min(1,slide*0.94);

// Sweeping Manhua Calligraphy Slash Ribbon
ctx.fillStyle="rgba(8,12,20,0.86)";
ctx.beginPath();
ctx.moveTo(cx - bw*0.5 - 16,cy - bh*0.5);
ctx.lineTo(cx + bw*0.5 + 16,cy - bh*0.5);
ctx.lineTo(cx + bw*0.5,cy + bh*0.5);
ctx.lineTo(cx - bw*0.5,cy + bh*0.5);
ctx.closePath();ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.stroke();

ctx.strokeStyle="#ffffff";ctx.globalAlpha=slide*0.55;ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(cx - bw*0.46,cy - bh*0.5 + 4);ctx.lineTo(cx + bw*0.46,cy - bh*0.5 + 4);ctx.stroke();

ctx.globalAlpha=Math.min(1,slide);
ctx.textAlign="center";
ctx.font="bold 15px Georgia";
ctx.fillStyle="#000000";ctx.fillText(cutin.title,cx + 1,cy + 2);
ctx.fillStyle=col;ctx.fillText(cutin.title,cx,cy + 1);
if (cutin.sub) {
ctx.font="bold 10.5px Georgia";
ctx.fillStyle="#e8f6ff";
ctx.fillText(cutin.sub,cx,cy + 15);
}
ctx.restore();
}

// ==============================================================================
// 5. BESPOKE MULTI-LAYER IMMORTAL GU HOUSE LIVING AURA RENDERER (ALL 10 HOUSES!)
// ==============================================================================
function drawGuHouseAura(ctx,houseId,tpl,zH,t) {
const fx=_getFxRank();
if (fx<=0) return;
const vis=(typeof resolveGuHouseVisuals==="function")?resolveGuHouseVisuals(houseId) :{aura:"bone_blades"};
const aura=(vis&&vis.aura)||"bone_blades";
ctx.save();
try {
ctx.translate(0,-zH);
if (fx>=3) ctx.globalCompositeOperation="lighter";

// Ambient fortress radiant halo behind structure
ctx.fillStyle=tpl.color||"#ffd700";ctx.globalAlpha=0.16;
ctx.beginPath();ctx.ellipse(0,-10,74,50,0,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;

if (aura==="sword_orbit") {
// 8 Orbiting Immortal Flying Swords with Luminous Motion Arcs + Starlight Sparks!
ctx.strokeStyle="rgba(168,240,255,0.45)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,-8,74,34,0,0,Math.PI*2);ctx.stroke();
for (let k=0;k<8;k++) {
const a=t*1.85 + (k*Math.PI)/4;
const ox=Math.cos(a)*74;const oy=-8 + Math.sin(a)*34;
ctx.save();ctx.translate(ox,oy);ctx.rotate(a + Math.PI*0.5);
ctx.strokeStyle="rgba(183,92,255,0.55)";ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(10,0);ctx.stroke();
ctx.fillStyle="#e6fbff";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-8,-2.8);ctx.lineTo(-8,2.8);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-9,-5,2.2,10);
ctx.restore();
}
} else if (aura==="sun_rays") {
// 16-Ray Rotating Solar Corona + Rising Fortune Talismans around Chân Dương Lâu!
ctx.save();ctx.translate(0,-16);ctx.rotate(t*0.48);
ctx.strokeStyle="rgba(255,224,102,0.68)";ctx.lineWidth=2.4;
for (let k=0;k<16;k++) {
const a=(k*Math.PI)/8;
const rOut=(k%2===0)?84 :64;
ctx.beginPath();ctx.moveTo(Math.cos(a)*44,Math.sin(a)*44);ctx.lineTo(Math.cos(a)*rOut,Math.sin(a)*rOut);ctx.stroke();
}
ctx.restore();
ctx.fillStyle="#ffe066";
for (let k=0;k<6;k++) {
const a=t*0.8 + k*1.05;
const fy=14 - ((t*32 + k*15) % 72);
ctx.beginPath();ctx.arc(Math.cos(a)*58,fy,3.2,0,Math.PI*2);ctx.fill();
}
} else if (aura==="soul_lanterns") {
// Swirling Violet Soul Vortex + 5 Trailing Spectral Lanterns around U Minh Hồn Điện!
ctx.strokeStyle="rgba(194,120,255,0.42)";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(0,-12,68,28,Math.sin(t*0.8)*0.12,0,Math.PI*2);ctx.stroke();
for (let k=0;k<5;k++) {
const a=t*1.25 + (k*Math.PI*2)/5;
const lx=Math.cos(a)*68;const ly=-14 + Math.sin(a)*28 + Math.sin(t*3.5 + k)*6;
ctx.fillStyle="rgba(194,120,255,0.45)";ctx.beginPath();ctx.arc(lx,ly,9.5,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#d8a8ff";ctx.beginPath();ctx.arc(lx,ly,5.0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(lx,ly,2.2,0,Math.PI*2);ctx.fill();
}
} else if (aura==="dragon_coil") {
// Twin Coiling Golden & Azure Dragon Ribbons + Rising Dragon Pearls!
for (const dIdx of [0,1]) {
ctx.strokeStyle=dIdx===0?"#ffd700" :"#4ce6ff";ctx.lineWidth=3.0;ctx.globalAlpha=0.78;
ctx.beginPath();
for (let k=0;k<=18;k++) {
const a=t*2.0 + dIdx*Math.PI + k*0.32;
const rx=Math.cos(a)*70;const ry=8 + Math.sin(a)*24 - k*2.4;
if (k===0) ctx.moveTo(rx,ry);else ctx.lineTo(rx,ry);
}
ctx.stroke();
}
} else if (aura==="thunder_fire") {
// Multi-Fork Violet Lightning Arcs + Rising Phoenix Flame Plumes!
ctx.strokeStyle="#c278ff";ctx.lineWidth=2.4;
for (let k=0;k<4;k++) {
const a=t*2.6 + (k*Math.PI)/2;
const x1=Math.cos(a)*56;const y1=-8 + Math.sin(a)*28;
const x2=Math.cos(a + 0.65)*68;const y2=-14 + Math.sin(a + 0.65)*32;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo((x1+x2)*0.5,(y1+y2)*0.5 - 9);ctx.lineTo(x2,y2);ctx.stroke();
}
ctx.fillStyle="#ff7b35";
for (let k=0;k<6;k++) {
const a=t*1.6 + k*1.05;
const fy=14 - ((t*38 + k*13) % 68);
ctx.beginPath();ctx.ellipse(Math.cos(a)*54,fy,3.5,6.0,0,0,Math.PI*2);ctx.fill();
}
} else if (aura==="frost_hex") {
// Dual Counter-Rotating Frost Crystal Fractals around Hàn Sương Băng Điện!
ctx.save();ctx.translate(0,-10);ctx.rotate(-t*0.65);
ctx.strokeStyle="rgba(185,248,255,0.82)";ctx.lineWidth=2.0;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3;
const x1=Math.cos(a)*46;const y1=Math.sin(a)*24;
const x2=Math.cos(a)*76;const y2=Math.sin(a)*38;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}
ctx.beginPath();ctx.ellipse(0,0,66,33,0,0,Math.PI*2);ctx.stroke();
ctx.restore();
} else if (aura==="blood_wake") {
// Twin Expanding Crimson Blood-Sea Waves + Orbiting Blood Orbs!
for (let w=0;w<2;w++) {
const r1=44 + ((t*26 + w*16) % 32);
ctx.strokeStyle="rgba(255,59,48,0.72)";ctx.lineWidth=2.6;
ctx.beginPath();ctx.ellipse(0,16,r1,r1*0.36,0,0,Math.PI*2);ctx.stroke();
}
for (let k=0;k<4;k++) {
const a=t*1.6 + k*Math.PI*0.5;
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(Math.cos(a)*62,-4 + Math.sin(a)*24,4.5,0,Math.PI*2);ctx.fill();
}
} else if (aura==="leaf_drift") {
// Rising Luminous Emerald Petals + Blooming Lotus Halo!
ctx.strokeStyle="rgba(126,247,196,0.52)";ctx.lineWidth=1.8;
ctx.beginPath();ctx.ellipse(0,12,62,22,0,0,Math.PI*2);ctx.stroke();
ctx.fillStyle="#7ef7c4";
for (let k=0;k<8;k++) {
const a=t*1.05 + k*0.78;
const lx=Math.cos(a)*64;const ly=18 - ((t*30 + k*12) % 72);
ctx.beginPath();ctx.ellipse(lx,ly,4.8,2.2,a,0,Math.PI*2);ctx.fill();
}
} else if (aura==="water_mirror") {
// Rippling Mirror Halo + 6 Orbiting Azure Water Pearls!
ctx.strokeStyle="rgba(126,247,240,0.62)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,12,68,24,0,0,Math.PI*2);ctx.stroke();
for (let k=0;k<6;k++) {
const a=t*1.4 + (k*Math.PI)/3;
const wx=Math.cos(a)*66;const wy=-4 + Math.sin(a)*26;
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(wx,wy,4.8,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(wx,wy,2.0,0,Math.PI*2);ctx.fill();
}
} else {
// 6 Whirling Bone Blades + Cyan Soulfire Trail around Bạch Cốt Xa!
for (let k=0;k<6;k++) {
const a=t*2.1 + (k*Math.PI)/3;
const bx=Math.cos(a)*64;const by=-2 + Math.sin(a)*25;
ctx.save();ctx.translate(bx,by);ctx.rotate(a + Math.PI*0.5);
ctx.fillStyle="#edf4fa";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-6,-3.4);ctx.lineTo(-6,3.4);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
}
} finally {
ctx.restore();
}
}
Object.assign(global.VanCoSkillVfx,{
drawBeam,
drawFallingStrike,
drawLightningArc,
drawAfterimage,
drawOrbiter,
drawBeastPhantom,
drawParticle,
drawCastSigil,
drawKillerCutinBanner,
drawGuHouseAura
});
})(window);

(function (global) {
"use strict";
const {PATH_DEFAULTS,_hashStr,_getFxRank,resolveGuProfile,resolveKillerMoveVisuals,resolveGuHouseVisuals}=global.VanCoSkillVfx;
function drawProjectileTrail(ctx,p,camX,camY) {
const fx=_getFxRank();
if (fx<=1) return;
const tr=p.trail;
if (!tr||tr.length<2) return;
const n=tr.length;
const col=p.color||"#7ef7f0";
const baseW=Math.max(4,Math.min(18,(p.radius||14)*0.68));
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";
// Tapered outer colored energy ribbon
for (let k=1;k<n;k++) {
const f=k / (n - 1);
ctx.globalAlpha=f*f*0.48;
ctx.strokeStyle=col;
ctx.lineWidth=baseW*f;
ctx.beginPath();
ctx.moveTo(tr[k - 1].x - camX,tr[k - 1].y - camY);
ctx.lineTo(tr[k].x - camX,tr[k].y - camY);
ctx.stroke();
}
// Bright hot-white core filament on high/medium FX
if (fx>=1) {
for (let k=Math.max(1,n - 4);k<n;k++) {
const f=k / (n - 1);
ctx.globalAlpha=f*f*0.65;
ctx.strokeStyle="#ffffff";
ctx.lineWidth=Math.max(1.4,baseW*0.32*f);
ctx.beginPath();
ctx.moveTo(tr[k - 1].x - camX,tr[k - 1].y - camY);
ctx.lineTo(tr[k].x - camX,tr[k].y - camY);
ctx.stroke();
}
}
ctx.restore();
}

// ==============================================================================
// 2. CINEMA-GRADE 23 VECTOR PROJECTILES (BLOOM + MULTI-LAYER CORE + MOTION!)
// ==============================================================================
function drawProjectile(ctx,p,sx,sy,ang,t) {
const fx=_getFxRank();
const col=p.color||"#7ef7f0";
if (fx===0) {
const r0=Math.max(4,Math.min(12,(p.radius||12)*0.55));
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r0,0,Math.PI*2);ctx.fill();
return;
}
const shape=p.vfxShape||(PATH_DEFAULTS[p.path]&&PATH_DEFAULTS[p.path].proj)||"moon_crescent";
const r=Math.max(7,p.radius||15);

ctx.save();
ctx.translate(sx,sy);

// Additive Energy Aura Bloom around projectile head
if (fx>=2) {
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.globalAlpha=fx>=2?0.36 :0.24;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(0,0,r*1.28,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=0.22;
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(0,0,r*0.68,0,Math.PI*2);ctx.fill();
ctx.restore();
}

ctx.rotate(ang);

if (shape==="sword_qi") {
// Multi-layer Immortal Flying Sword + Trailing Edge Wake!
ctx.fillStyle=col;ctx.globalAlpha=0.35;
ctx.beginPath();ctx.moveTo(r*1.6,0);ctx.lineTo(-r*1.3,-r*0.58);ctx.lineTo(-r*0.7,0);ctx.lineTo(-r*1.3,r*0.58);ctx.closePath();ctx.fill();
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(r*1.55,0);ctx.lineTo(r*0.4,-r*0.30);ctx.lineTo(-r*0.85,-r*0.20);
ctx.lineTo(-r*0.85,r*0.20);ctx.lineTo(r*0.4,r*0.30);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";
ctx.beginPath();ctx.moveTo(-r*0.75,-r*0.56);ctx.lineTo(-r*0.98,-r*0.42);ctx.lineTo(-r*0.98,r*0.42);ctx.lineTo(-r*0.75,r*0.56);ctx.closePath();ctx.fill();
ctx.fillStyle="#24303e";ctx.fillRect(-r*1.32,-r*0.12,r*0.42,r*0.24);
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-r*1.36,0,r*0.18,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(-r*0.68,0);ctx.lineTo(r*1.32,0);ctx.stroke();
} else if (shape==="bone_spear") {
// Jagged Ivory Bone Lance with Cyan Soulfire Wake
ctx.fillStyle="rgba(126,247,240,0.28)";
ctx.beginPath();ctx.moveTo(r*1.55,0);ctx.lineTo(-r*1.2,-r*0.52);ctx.lineTo(-r*1.2,r*0.52);ctx.closePath();ctx.fill();
ctx.fillStyle="#f2f6fa";ctx.strokeStyle="#6a7b8c";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(r*1.5,0);ctx.lineTo(r*0.4,-r*0.38);ctx.lineTo(0,-r*0.18);ctx.lineTo(-r*0.38,-r*0.42);
ctx.lineTo(-r*0.8,-r*0.22);ctx.lineTo(-r*1.25,0);ctx.lineTo(-r*0.8,r*0.22);ctx.lineTo(-r*0.38,r*0.42);
ctx.lineTo(0,r*0.18);ctx.lineTo(r*0.4,r*0.38);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-r*0.95,0);ctx.lineTo(r*1.28,0);ctx.stroke();
} else if (shape==="ice_lance") {
// Faceted Glacial Crystal Lance + Shatter Prisms
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.45;
ctx.beginPath();
ctx.moveTo(r*1.5,0);ctx.lineTo(r*0.35,-r*0.48);ctx.lineTo(-r*0.35,-r*0.26);ctx.lineTo(-r*1.15,-r*0.32);
ctx.lineTo(-r*1.35,0);ctx.lineTo(-r*1.15,r*0.32);ctx.lineTo(-r*0.35,r*0.26);ctx.lineTo(r*0.35,r*0.48);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="rgba(255,255,255,0.75)";
ctx.beginPath();ctx.moveTo(r*1.38,0);ctx.lineTo(r*0.25,-r*0.26);ctx.lineTo(-r*0.85,0);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(-r*0.65,-r*0.58,2.2,0,Math.PI*2);ctx.arc(-r*0.5,r*0.56,1.8,0,Math.PI*2);ctx.fill();
} else if (shape==="fire_orb") {
// Dual-Layer Blazing Phoenix Fire Comet with Whipping Tail!
const fl=Math.sin(t*22 + sx*0.1)*r*0.24;
ctx.fillStyle="rgba(255,80,20,0.68)";
ctx.beginPath();
ctx.moveTo(-r*1.85,fl);
ctx.quadraticCurveTo(-r*0.5,-r*1.02,r*0.52,-r*0.62);
ctx.arc(r*0.38,0,r*0.64,-Math.PI*0.5,Math.PI*0.5);
ctx.quadraticCurveTo(-r*0.5,r*1.02,-r*1.85,fl);
ctx.closePath();ctx.fill();
ctx.fillStyle=col;
ctx.beginPath();
ctx.moveTo(-r*1.35,-fl*0.6);
ctx.quadraticCurveTo(-r*0.35,-r*0.72,r*0.45,-r*0.46);
ctx.arc(r*0.38,0,r*0.48,-Math.PI*0.5,Math.PI*0.5);
ctx.quadraticCurveTo(-r*0.35,r*0.72,-r*1.35,-fl*0.6);
ctx.closePath();ctx.fill();
ctx.fillStyle="#fffbe0";ctx.beginPath();ctx.arc(r*0.38,0,r*0.28,0,Math.PI*2);ctx.fill();
} else if (shape==="blood_drop") {
// Crimson Blood Crescent Scythe + Trailing Blood Droplets
ctx.fillStyle="rgba(160,10,24,0.55)";
ctx.beginPath();ctx.arc(0,0,r*1.05,-Math.PI*0.58,Math.PI*0.58,false);ctx.arc(-r*0.45,0,r*0.75,Math.PI*0.45,-Math.PI*0.45,true);ctx.closePath();ctx.fill();
ctx.fillStyle=col;ctx.strokeStyle="#ff99a8";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(r*1.25,0);
ctx.quadraticCurveTo(r*0.3,-r*0.88,-r*0.95,-r*0.45);
ctx.quadraticCurveTo(-r*0.35,0,-r*0.95,r*0.45);
ctx.quadraticCurveTo(r*0.3,r*0.88,r*1.25,0);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffe0e5";ctx.beginPath();ctx.arc(r*0.45,-r*0.14,r*0.18,0,Math.PI*2);ctx.fill();
ctx.fillStyle=col;ctx.beginPath();ctx.arc(-r*1.1,-r*0.3,2.3,0,Math.PI*2);ctx.arc(-r*1.25,r*0.25,1.8,0,Math.PI*2);ctx.fill();
} else if (shape==="wind_blade") {
// High-Speed Spinning 3-Scythe Emerald Cyclone Disc
ctx.rotate(t*13);
ctx.strokeStyle="rgba(180,255,230,0.45)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,r*0.92,0,Math.PI*2);ctx.stroke();
for (let k=0;k<3;k++) {
ctx.rotate((Math.PI*2)/3);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.1;
ctx.beginPath();
ctx.moveTo(0,0);
ctx.quadraticCurveTo(r*0.8,-r*0.78,r*1.12,0);
ctx.quadraticCurveTo(r*0.52,-r*0.22,0,0);
ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.22,0,Math.PI*2);ctx.fill();
} else if (shape==="lightning_bolt") {
// Multi-Segment Crackling Plasma Spear
const j1=Math.sin(t*36 + sy)*r*0.32;
const j2=Math.cos(t*42 + sx)*r*0.32;
ctx.lineCap="round";ctx.lineJoin="round";
ctx.strokeStyle=col;ctx.lineWidth=5.8;ctx.globalAlpha=0.55;
ctx.beginPath();ctx.moveTo(-r*1.35,0);ctx.lineTo(-r*0.55,j1);ctx.lineTo(r*0.15,-j2);ctx.lineTo(r*0.75,j1*0.6);ctx.lineTo(r*1.35,0);ctx.stroke();
ctx.globalAlpha=1;ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;ctx.stroke();
ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(-r*0.55,j1);ctx.lineTo(-r*0.15,j1 + r*0.42);ctx.moveTo(r*0.15,-j2);ctx.lineTo(r*0.55,-j2 - r*0.38);ctx.stroke();
} else if (shape==="poison_dart") {
// Venom Fang Needle + Swirling Acid Bubbles
ctx.fillStyle=col;ctx.strokeStyle="#c8ff85";ctx.lineWidth=1.35;
ctx.beginPath();ctx.moveTo(r*1.35,0);ctx.lineTo(0,-r*0.38);ctx.lineTo(-r*1.05,0);ctx.lineTo(0,r*0.38);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#d6ff99";ctx.beginPath();ctx.moveTo(r*1.2,0);ctx.lineTo(r*0.1,-r*0.14);ctx.lineTo(-r*0.5,0);ctx.lineTo(r*0.1,r*0.14);ctx.closePath();ctx.fill();
ctx.fillStyle="#a3ff47";
ctx.beginPath();ctx.arc(-r*0.75,-r*0.42,2.8,0,Math.PI*2);ctx.arc(-r*1.12,r*0.32,2.2,0,Math.PI*2);ctx.arc(-r*1.38,-r*0.08,1.7,0,Math.PI*2);ctx.fill();
} else if (shape==="soul_skull") {
// Spectral Wraith Skull Comet with Glowing Eyes & Wispy Tail
const w=Math.sin(t*15 + sx*0.2)*4;
ctx.fillStyle="rgba(160,80,255,0.45)";
ctx.beginPath();ctx.moveTo(-r*1.75,w);ctx.quadraticCurveTo(-r*0.4,-r*0.95,r*0.48,-r*0.62);ctx.arc(r*0.35,0,r*0.65,-Math.PI*0.5,Math.PI*0.5);ctx.quadraticCurveTo(-r*0.4,r*0.95,-r*1.75,w);ctx.closePath();ctx.fill();
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-r*1.25,-w*0.5);ctx.quadraticCurveTo(-r*0.25,-r*0.65,r*0.42,-r*0.48);ctx.arc(r*0.32,0,r*0.50,-Math.PI*0.5,Math.PI*0.5);ctx.quadraticCurveTo(-r*0.25,r*0.65,-r*1.25,-w*0.5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#0d041a";
ctx.beginPath();ctx.arc(r*0.44,-r*0.18,r*0.15,0,Math.PI*2);ctx.arc(r*0.44,r*0.18,r*0.15,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#7ef7f0";
ctx.beginPath();ctx.arc(r*0.46,-r*0.18,r*0.07,0,Math.PI*2);ctx.arc(r*0.46,r*0.18,r*0.07,0,Math.PI*2);ctx.fill();
} else if (shape==="shadow_kunai") {
// Spinning Eclipse Star-Blade with Violet Core
ctx.fillStyle="#0e111a";ctx.strokeStyle=col;ctx.lineWidth=1.7;
ctx.beginPath();
ctx.moveTo(r*1.4,0);ctx.lineTo(r*0.22,-r*0.28);ctx.lineTo(0,-r*0.65);ctx.lineTo(-r*0.28,-r*0.22);
ctx.lineTo(-r*1.05,0);ctx.lineTo(-r*0.28,r*0.22);ctx.lineTo(0,r*0.65);ctx.lineTo(r*0.22,r*0.28);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#e0a8ff";ctx.beginPath();ctx.arc(0,0,r*0.22,0,Math.PI*2);ctx.fill();
} else if (shape==="water_wave") {
// Multi-Crest Surging Dragon-Tide Wave with Foam Sparkles
ctx.fillStyle=col;ctx.strokeStyle="#e6fbff";ctx.lineWidth=1.6;
ctx.beginPath();
ctx.arc(0,0,r*1.02,-Math.PI*0.56,Math.PI*0.56,false);
ctx.quadraticCurveTo(-r*0.1,r*0.42,-r*0.78,r*0.12);
ctx.quadraticCurveTo(-r*0.42,0,-r*0.78,-r*0.12);
ctx.quadraticCurveTo(-r*0.1,-r*0.42,0,-r*1.02);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(r*0.12,0,r*0.78,-Math.PI*0.42,Math.PI*0.42);ctx.stroke();
} else if (shape==="earth_boulder") {
// Rotating Magma-Cracked Mountain Boulder
ctx.rotate(t*6.5);
ctx.fillStyle=col;ctx.strokeStyle="#2b1b0a";ctx.lineWidth=1.6;
ctx.beginPath();
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
const rr=r*(k%2===0?0.95 :0.70);
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-r*0.4,-r*0.3);ctx.lineTo(r*0.1,r*0.1);ctx.lineTo(r*0.45,-r*0.2);ctx.stroke();
} else if (shape==="sound_ring") {
// Quad Harmonic Sonic Shockwave Arcs
ctx.lineCap="round";
for (let k=0;k<4;k++) {
ctx.strokeStyle=(k % 2===0)?col :"#ffffff";
ctx.lineWidth=3.0 - k*0.45;
ctx.globalAlpha=1 - k*0.18;
ctx.beginPath();ctx.arc(-r*0.15 - k*r*0.28,0,r*(1.05 - k*0.18),-0.82,0.82);ctx.stroke();
}
ctx.globalAlpha=1;
} else if (shape==="star_comet") {
// Radiant 8-Ray Celestial Star Comet
ctx.rotate(t*4);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.25;
ctx.beginPath();
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
const rr=(k%2===0)?r*1.12 :r*0.34;
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.26,0,Math.PI*2);ctx.fill();
} else if (shape==="space_rift") {
// Fracturing Dimensional Void Blade with Starlight Seams
ctx.fillStyle="#070414";ctx.strokeStyle=col;ctx.lineWidth=2.5;
ctx.beginPath();
ctx.moveTo(r*1.48,0);ctx.lineTo(r*0.3,-r*0.48);ctx.lineTo(-r*0.4,-r*0.25);ctx.lineTo(-r*1.32,0);
ctx.lineTo(-r*0.4,r*0.25);ctx.lineTo(r*0.3,r*0.48);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-r*1.05,0);ctx.lineTo(r*1.25,0);ctx.moveTo(0,-r*0.36);ctx.lineTo(r*0.22,r*0.36);ctx.stroke();
} else if (shape==="time_clock") {
// Rotating Golden Chrono-Gear & Twin Clock Hands
ctx.fillStyle="rgba(26,20,6,0.72)";ctx.strokeStyle=col;ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,0,r*0.82,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.2;
for (let k=0;k<6;k++) {
const a=t*2 + (k*Math.PI)/3;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.72,Math.sin(a)*r*0.72);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*9)*r*0.64,Math.sin(t*9)*r*0.64);ctx.moveTo(0,0);ctx.lineTo(Math.cos(-t*3)*r*0.44,Math.sin(-t*3)*r*0.44);ctx.stroke();
} else if (shape==="wood_leaf") {
// Emerald Spirit Leaf Razor with Golden Veins
ctx.fillStyle=col;ctx.strokeStyle="#eafff5";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(r*1.3,0);ctx.quadraticCurveTo(r*0.22,-r*0.68,-r*1.08,0);ctx.quadraticCurveTo(r*0.22,r*0.68,r*1.3,0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-r*0.88,0);ctx.lineTo(r*1.08,0);ctx.moveTo(-r*0.2,0);ctx.lineTo(r*0.18,-r*0.32);ctx.moveTo(-r*0.2,0);ctx.lineTo(r*0.18,r*0.32);ctx.stroke();
} else if (shape==="gold_needle") {
// Piercing Golden Needle with Sonic Ring Collar
ctx.fillStyle="#ffd700";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.15;
ctx.beginPath();ctx.moveTo(r*1.65,0);ctx.lineTo(-r*0.8,-r*0.24);ctx.lineTo(-r*1.2,0);ctx.lineTo(-r*0.8,r*0.24);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.5;
ctx.beginPath();ctx.ellipse(r*0.2,0,r*0.18,r*0.52,0,0,Math.PI*2);ctx.stroke();
} else if (shape==="luck_coin") {
// Radiant Spinning Fortune Coin + 4 Golden Rays
ctx.rotate(t*8);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,r*0.82,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#4a2c04";ctx.fillRect(-r*0.24,-r*0.24,r*0.48,r*0.48);
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.3;
for (let k=0;k<4;k++) {const a=(k*Math.PI)/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.84,Math.sin(a)*r*0.84);ctx.lineTo(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18);ctx.stroke();}
} else if (shape==="butterfly_beam") {
// Luminous Flapping Jade Immortal Butterfly!
const fl=0.55 + Math.abs(Math.sin(t*16))*0.55;
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.ellipse(r*0.22,-r*0.54*fl,r*0.66,r*0.40*fl,-0.32,0,Math.PI*2);
ctx.ellipse(r*0.22,r*0.54*fl,r*0.66,r*0.40*fl,0.32,0,Math.PI*2);
ctx.ellipse(-r*0.35,-r*0.36*fl,r*0.42,r*0.26*fl,0.4,0,Math.PI*2);
ctx.ellipse(-r*0.35,r*0.36*fl,r*0.42,r*0.26*fl,-0.4,0,Math.PI*2);
ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.ellipse(0,0,r*0.65,r*0.16,0,0,Math.PI*2);ctx.fill();
} else if (shape==="refine_spark") {
// Blazing Cauldron Alchemy Star-Rune
ctx.rotate(t*6);
ctx.fillStyle=col;ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.45;
ctx.beginPath();ctx.moveTo(r*1.15,0);ctx.lineTo(0,-r*0.72);ctx.lineTo(-r*1.15,0);ctx.lineTo(0,r*0.72);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.28,0,Math.PI*2);ctx.fill();
} else if (shape==="beast_claw") {
// Savage Multi-Layer Energy Claw Slash
ctx.lineCap="round";
for (const oy of [-r*0.48,0,r*0.48]) {
ctx.strokeStyle=col;ctx.lineWidth=4.2;ctx.globalAlpha=0.58;
ctx.beginPath();ctx.moveTo(-r*0.75,oy);ctx.quadraticCurveTo(r*0.2,oy - r*0.18,r*1.12,oy*0.62);ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.6;ctx.globalAlpha=1;ctx.stroke();
}
} else {
// High-Craft Luminous Twin-Rim Moonblade Crescent!
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();
ctx.arc(0,0,r*0.98,-Math.PI*0.54,Math.PI*0.54,false);
ctx.arc(-r*0.36,0,r*0.72,Math.PI*0.40,-Math.PI*0.40,true);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(r*0.08,0,r*0.86,-Math.PI*0.42,Math.PI*0.42);ctx.stroke();
}
ctx.restore();
}

// ==============================================================================
// 3. 4-LAYER ROTATING DAO MANDALA / AOE / GROUND DOMAIN (18 UNIQUE STYLES!)
// ==============================================================================
function _drawMandala(ctx,style,sx,sy,r,col,alpha,t,prog) {
const fx=_getFxRank();
if (fx===0) {
ctx.globalAlpha=alpha*0.20;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.55;
ctx.strokeStyle=col;ctx.lineWidth=1.2;
ctx.stroke();
ctx.globalAlpha=1;
return;
}
if (fx===1) {
ctx.globalAlpha=alpha*0.24;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.72;
ctx.strokeStyle=col;ctx.lineWidth=1.8;
ctx.stroke();
ctx.globalAlpha=1;
return;
}
ctx.save();
ctx.translate(sx,sy);

// Layer 1: Soft Luminous Energy Base + Expanding Shockwave Rim
ctx.globalAlpha=alpha*0.26;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.18;
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(0,0,r*0.56,0,Math.PI*2);ctx.fill();

if (fx>=3) ctx.globalCompositeOperation="lighter";

// Layer 2: Dual Counter-Rotating Outer Runic Ring with 8 Energy Nodes
ctx.globalAlpha=alpha*0.92;
ctx.strokeStyle=col;ctx.lineWidth=2.6;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=alpha*0.55;ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(0,0,r*0.91,0,Math.PI*2);ctx.stroke();

if (fx>=1) {
ctx.save();
ctx.rotate(t*0.75);
ctx.fillStyle="#ffffff";ctx.globalAlpha=alpha*0.82;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.arc(Math.cos(a)*r*0.955,Math.sin(a)*r*0.955,2.4,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

// Layer 3: Bespoke Counter-Rotating Inner Dao Pattern!
ctx.save();
ctx.globalAlpha=alpha*0.90;
if (style==="lotus_bloom") {
ctx.rotate(t*0.65);
ctx.strokeStyle="#d8fff0";ctx.lineWidth=1.7;
for (let k=0;k<8;k++) {
ctx.rotate(Math.PI*0.25);
ctx.beginPath();ctx.moveTo(0,r*0.18);ctx.quadraticCurveTo(r*0.28,r*0.62,0,r*0.95);ctx.quadraticCurveTo(-r*0.28,r*0.62,0,r*0.18);ctx.stroke();
}
ctx.rotate(-t*1.2);
ctx.fillStyle="#ffd700";ctx.globalAlpha=alpha*0.65;
ctx.beginPath();ctx.arc(0,0,r*0.16,0,Math.PI*2);ctx.fill();
} else if (style==="frost_nova") {
ctx.rotate(-t*0.55);
ctx.strokeStyle="#e6fbff";ctx.lineWidth=2.0;
for (let k=0;k<6;k++) {
ctx.rotate(Math.PI/3);
ctx.beginPath();
ctx.moveTo(0,0);ctx.lineTo(0,r*0.96);
ctx.moveTo(-r*0.18,r*0.46);ctx.lineTo(0,r*0.62);ctx.lineTo(r*0.18,r*0.46);
ctx.moveTo(-r*0.15,r*0.70);ctx.lineTo(0,r*0.84);ctx.lineTo(r*0.15,r*0.70);
ctx.stroke();
}
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*r*0.46,Math.sin(a)*r*0.46);else ctx.lineTo(Math.cos(a)*r*0.46,Math.sin(a)*r*0.46);}
ctx.closePath();ctx.stroke();
} else if (style==="flame_inferno") {
ctx.rotate(t*1.4);
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.1;
ctx.beginPath();
for (let k=0;k<16;k++) {
const a=(k*Math.PI)/8;
const rr=(k%2===0)?r*1.04 :r*0.64;
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.stroke();
ctx.rotate(-t*2.4);
ctx.strokeStyle="#ff5722";ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(0,0,r*0.48,0,Math.PI*2);ctx.stroke();
} else if (style==="blood_vortex"||style==="wind_vortex"||style==="dragon_tide") {
ctx.rotate(t*2.2);
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.2;ctx.lineCap="round";
const arms=style==="dragon_tide"?2 :4;
for (let k=0;k<arms;k++) {
ctx.rotate((Math.PI*2)/arms);
ctx.beginPath();
ctx.moveTo(r*0.12,0);
ctx.bezierCurveTo(r*0.38,-r*0.48,r*0.78,-r*0.36,r*0.92,r*0.18);
ctx.stroke();
}
} else if (style==="sword_domain") {
ctx.rotate(t*0.9);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
for (let k=0;k<8;k++) {
ctx.rotate(Math.PI*0.25);
ctx.beginPath();
ctx.moveTo(r*0.28,0);ctx.lineTo(r*0.95,0);
ctx.moveTo(r*0.84,-r*0.07);ctx.lineTo(r*0.98,0);ctx.lineTo(r*0.84,r*0.07);
ctx.moveTo(r*0.42,-r*0.11);ctx.lineTo(r*0.42,r*0.11);
ctx.stroke();
}
} else if (style==="time_dial") {
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,r*0.80,0,Math.PI*2);ctx.stroke();
ctx.beginPath();ctx.arc(0,0,r*0.58,0,Math.PI*2);ctx.stroke();
for (let k=0;k<12;k++) {
const a=(k*Math.PI)/6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.68,Math.sin(a)*r*0.68);ctx.lineTo(Math.cos(a)*r*0.84,Math.sin(a)*r*0.84);ctx.stroke();
}
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.6;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*2.8)*r*0.68,Math.sin(t*2.8)*r*0.68);
ctx.moveTo(0,0);ctx.lineTo(Math.cos(-t*0.9)*r*0.44,Math.sin(-t*0.9)*r*0.44);
ctx.stroke();
} else if (style==="space_shatter") {
ctx.rotate(t*0.4);
ctx.strokeStyle="#e8ccff";ctx.lineWidth=1.8;
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*r*0.95,Math.sin(a)*r*0.95);else ctx.lineTo(Math.cos(a)*r*0.95,Math.sin(a)*r*0.95);}
ctx.closePath();ctx.stroke();
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a + 0.12)*r*0.5,Math.sin(a + 0.12)*r*0.5);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
} else if (style==="star_constellation") {
ctx.rotate(-t*0.55);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.7;
for (let tri=0;tri<2;tri++) {
ctx.beginPath();
for (let k=0;k<3;k++) {
const a=(k*Math.PI*2)/3 + tri*(Math.PI/3);
if (k===0) ctx.moveTo(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92);else ctx.lineTo(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92);
}
ctx.closePath();ctx.stroke();
}
ctx.fillStyle="#7ef7f0";
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;ctx.beginPath();ctx.arc(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92,3.0,0,Math.PI*2);ctx.fill();}
} else if (style==="sonic_ripple"||style==="soul_scream") {
for (let k=0;k<3;k++) {
const rr=r*((0.32 + k*0.28 + ((t*0.45) % 0.28)) % 0.96);
ctx.strokeStyle=(k===0)?"#ffffff" :col;ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,rr,0,Math.PI*2);ctx.stroke();
}
} else if (style==="thunder_storm") {
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3 + t*1.4;
const mx=Math.cos(a + 0.18)*r*0.48;const my=Math.sin(a + 0.18)*r*0.48;
const nx=Math.cos(a - 0.12)*r*0.75;const ny=Math.sin(a - 0.12)*r*0.75;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(mx,my);ctx.lineTo(nx,ny);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
} else if (style==="bone_cage"||style==="earth_quake") {
ctx.strokeStyle="#fff5d6";ctx.lineWidth=2.1;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.32,Math.sin(a)*r*0.32);ctx.lineTo(Math.cos(a + 0.08)*r*0.65,Math.sin(a + 0.08)*r*0.65);ctx.lineTo(Math.cos(a)*r*1.02,Math.sin(a)*r*1.02);ctx.stroke();
}
} else if (style==="poison_cloud") {
ctx.fillStyle="#c8ff85";ctx.globalAlpha=alpha*0.52;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3 + t*0.9;
const br=r*(0.08 + ((t*0.6 + k*0.3) % 0.11));
ctx.beginPath();ctx.arc(Math.cos(a)*r*0.54,Math.sin(a)*r*0.54,br,0,Math.PI*2);ctx.fill();
}
} else if (style==="shadow_eclipse") {
ctx.globalCompositeOperation="source-over";
ctx.fillStyle="rgba(6,4,16,0.72)";ctx.globalAlpha=alpha*0.82;
ctx.beginPath();ctx.arc(0,0,r*0.62,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#d48cff";ctx.lineWidth=2.4;ctx.stroke();
} else {
ctx.rotate(t*0.85);
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.9;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.42,Math.sin(a)*r*0.42);ctx.lineTo(Math.cos(a)*r*0.98,Math.sin(a)*r*0.98);ctx.stroke();
}
ctx.beginPath();ctx.arc(0,0,r*0.42,0,Math.PI*2);ctx.stroke();
}
ctx.restore();

// Layer 4: Rising 2.5D Energy Pillars / Sparks inside Domain (for depth!)
if (fx>=2) {
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.globalAlpha=alpha*0.52;
for (let k=0;k<4;k++) {
const a=t*1.1 + k*1.57;
const px=Math.cos(a)*r*0.62;const py=Math.sin(a)*r*0.44;
const lift=((t*48 + k*19) % 28);
ctx.beginPath();ctx.moveTo(px,py - lift);ctx.lineTo(px,py - lift - 12);ctx.stroke();
}
}

// Expanding crisp white shockwave halo for fresh bursts
if (typeof prog==="number"&&prog<0.75) {
ctx.globalAlpha=(1 - prog/0.75)*alpha*0.85;
ctx.strokeStyle="#ffffff";ctx.lineWidth=3.2*(1 - prog*0.6);
ctx.beginPath();ctx.arc(0,0,r*(0.88 + prog*0.26),0,Math.PI*2);ctx.stroke();
}
ctx.restore();
}

function drawAoE(ctx,aoe,sx,sy,currentRadius,prog,alpha,t) {
const style=aoe.vfxStyle||(PATH_DEFAULTS[aoe.path]&&PATH_DEFAULTS[aoe.path].aoe)||"luck_sun";
_drawMandala(ctx,style,sx,sy,currentRadius,aoe.color||"#ffd700",alpha,t,prog);
}

function drawGroundZone(ctx,gz,sx,sy,t) {
const style=gz.vfxStyle||(PATH_DEFAULTS[gz.path]&&PATH_DEFAULTS[gz.path].aoe)||"wind_vortex";
const alpha=Math.min(0.82,Math.max(0.20,gz.duration*0.34));
_drawMandala(ctx,style,sx,sy,gz.radius,gz.color||"#38c992",alpha,t,null);
}

// ==============================================================================
// 4. CINEMA-GRADE BEAMS, SKY-STRIKES, FRACTAL LIGHTNING, CAST SIGILS & IMPACTS!
// ==============================================================================
Object.assign(global.VanCoSkillVfx,{
drawProjectileTrail,
drawProjectile,
drawAoE,
drawGroundZone
});
})(window);

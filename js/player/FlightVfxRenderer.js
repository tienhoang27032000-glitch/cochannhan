(function (global) {
"use strict";

// ==============================================================================
// VAN CO TIEN DO — 28 BESPOKE FLIGHT ANIMATIONS (1 UNIQUE STYLE PER FLIGHT GU!)
// - Zero setLineDash, Zero shadowBlur, balanced save/restore, 60+ FPS!
// - Full 8-direction pose awareness (front, front45, side90, back135, back)
// - 3-Layer Depth: BackFX (behind body) -> UnderFX (under boots) -> FrontFX (floating motes)
// ==============================================================================

function _hexRgb(hex) {
const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex||"#7ef7f0").trim());
if (!m) return [126,247,240];
return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];
}
function _rgba(hex,a) {
const [r,g,b]=_hexRgb(hex);
return `rgba(${r},${g},${b},${a})`;
}
function _fxRank() {
return (global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")
?global.vanCoSettings.getEffectsRank()
:2;
}

const FLIGHT_STYLE_CATALOG=[
// --- 10 NEW FLIGHT GU STYLES ---
{style:"lotus_throne",         label:"🪷 Đài Thanh Liên 8 Cánh",        color:"#5ef2b8"},
{style:"jade_gourd",           label:"🍶 Cưỡi Đại Hồ Lô Phun Tửu Vụ",   color:"#ffd166"},
{style:"bamboo_leaf",          label:"🎋 Đạp Phiến Lá Trúc Ngọc",       color:"#4cd964"},
{style:"bone_wings",           label:"🦴 Cánh Khung Xương Hồn Hỏa",     color:"#e2eef8"},
{style:"phoenix_wings",        label:"🐦‍🔥 Cánh Phượng Hoàng 3 Đuôi Lửa", color:"#ff6b35"},
{style:"water_dragon",         label:"🐉 Cưỡi Thanh Giao Thủy Long",    color:"#4ce6ff"},
{style:"sword_array",          label:"⚔️ Thất Tinh Kiếm Trận",          color:"#a8f0ff"},
{style:"taiji_disc",           label:"☯️ Đĩa Thái Cực Bát Quái",        color:"#f5f7fa"},
{style:"nine_tails",           label:"🦊 Cửu Vĩ Huyết Linh Đuôi Cáo",   color:"#ff4757"},
{style:"chrono_rings",         label:"⏳ Tam Vòng Thời Không Luân",     color:"#f2d16b"},
// --- 18 UPGRADED INDIVIDUAL STYLES FOR EXISTING FLIGHT GUS ---
{style:"white_feather_wings",  label:"🪽 Cánh Lông Hạc Bạch Vũ",        color:"#eef8ff"},
{style:"raven_wings",          label:"🦅 Cánh Hắc Điêu Sắc Nhọn",       color:"#6c7a89"},
{style:"white_cloud",          label:"☁️ Bạch Vân Tường Khí",           color:"#d8f5ff"},
{style:"bat_wings",            label:"🦇 Cánh Dơi Màng Huyết",          color:"#e63946"},
{style:"flying_sword",         label:"🗡️ Ngự Kiếm Trường Thanh",        color:"#a8e6ff"},
{style:"ice_crystal_wings",    label:"❄️ Cánh Pha Lê Băng Tuyết",       color:"#80e8ff"},
{style:"sun_crow_wings",       label:"🔥 Cánh Lửa Kim Ô Thái Dương",    color:"#ff9f43"},
{style:"golden_cloud",         label:"⛅ Cân Đẩu Vân Kim Quang",        color:"#ffd700"},
{style:"roc_golden_wings",     label:"🦅 Cánh Kim Sí Đại Bằng",         color:"#ffe066"},
{style:"star_galaxy_carpet",   label:"🌌 Dải Ngân Hà Tinh Vân",         color:"#7ef7f0"},
{style:"lightning_wings",      label:"⚡ Cánh Xích Lôi Phân Nhánh",     color:"#c278ff"},
{style:"jade_butterfly_wings", label:"🦋 Cánh Ngọc Điệp Định Tiên Du",  color:"#7ef7c4"},
{style:"shadow_butterfly_wings",label:"🦋 Cánh U Minh Ảnh Điệp",        color:"#9fa8da"},
{style:"wind_fire_wheels",     label:"🎡 Song Luân Phong Hỏa",          color:"#ff9f43"},
{style:"tornado_vortex",       label:"🌪️ Đạp Lốc Xoáy Toàn Phong",      color:"#38e8a8"},
{style:"immortal_sword_light", label:"✨ Song Phi Kiếm Độn Quang",      color:"#e6f9ff"},
{style:"space_rift_platform",  label:"🌀 Cổng Rạn Không Gian",          color:"#38e8a8"},
{style:"crane_wind_wings",     label:"🦢 Cánh Cuồng Phong Du Hạc",      color:"#7ef7c4"}
];

const _STYLE_META_MAP={};
for (const it of FLIGHT_STYLE_CATALOG) _STYLE_META_MAP[it.style]=it;

function getFlightStyleLabel(style) {
return (_STYLE_META_MAP[style]&&_STYLE_META_MAP[style].label)||"🪽 Cổ Phi Hành";
}

// ==============================================================================
// LAYER 1: BACK FX (WINGS, TAILS, HALOS, CHRONO RINGS BEHIND BODY!)
// ==============================================================================
function drawFlightBackFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t,s) {
const fx=_fxRank();
const col=flyColor||(_STYLE_META_MAP[flyStyle]&&_STYLE_META_MAP[flyStyle].color)||"#7ef7f0";
const isSide=(pose==="side90");
const flapSpd=isMoving?5.8 :3.1;
const flap=Math.sin(t*flapSpd);
const sides=isSide?[-1] :[-1,1];

if (flyStyle==="white_feather_wings"||flyStyle==="wings") {
ctx.save();ctx.translate(0,shY + 3.0);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.20 + flap*0.36) + (isSide? -0.25 :0));
ctx.scale(side*(isMoving?1.16 :0.96),1);
ctx.fillStyle="#f4fbff";ctx.strokeStyle="#b8dcf2";ctx.lineWidth=1.0;
ctx.beginPath();
ctx.moveTo(1,-1);ctx.bezierCurveTo(9,-13,22,-13,25,-3);
ctx.quadraticCurveTo(20,1,16,0);ctx.quadraticCurveTo(21,4.5,14,5.5);
ctx.quadraticCurveTo(16,8.5,9,8.2);ctx.quadraticCurveTo(5,6.5,1.5,3);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.75;
ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(10,-7.5,18,-2.5);ctx.quadraticCurveTo(11,2.5,2,2.2);ctx.closePath();ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="raven_wings") {
ctx.save();ctx.translate(0,shY + 2.8);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.14 + flap*0.44) + (isSide? -0.32 :0));
ctx.scale(side*(isMoving?1.24 :1.02),1);
ctx.fillStyle="#181c26";ctx.strokeStyle="#8e9eab";ctx.lineWidth=1.1;
ctx.beginPath();
ctx.moveTo(1,-1.5);ctx.lineTo(12,-13.5);ctx.lineTo(26,-6.5);ctx.lineTo(19,-2.5);
ctx.lineTo(23,1.5);ctx.lineTo(15,2.5);ctx.lineTo(17,6.5);ctx.lineTo(9,5.2);ctx.lineTo(1.5,2.2);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#a29bfe";ctx.globalAlpha=0.55;ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(2,-1);ctx.lineTo(12,-10.5);ctx.lineTo(23,-5.8);ctx.stroke();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="bat_wings") {
ctx.save();ctx.translate(0,shY + 3.0);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.24 + flap*0.46) + (isSide? -0.28 :0));
ctx.scale(side*(isMoving?1.18 :0.98),1);
ctx.fillStyle="rgba(165, 16, 32, 0.78)";ctx.strokeStyle="#ff4757";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(1.5,-1);ctx.lineTo(11,-12);ctx.lineTo(24,-5.5);
ctx.quadraticCurveTo(18,-1,16,3.5);ctx.quadraticCurveTo(11,1.5,9,6.5);ctx.quadraticCurveTo(5,3.5,1.5,3);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#2b060b";ctx.lineWidth=1.4;
ctx.beginPath();
ctx.moveTo(1.5,-1);ctx.lineTo(11,-12);ctx.lineTo(24,-5.5);
ctx.moveTo(11,-12);ctx.lineTo(16,3.5);ctx.moveTo(11,-12);ctx.lineTo(9,6.5);
ctx.stroke();
ctx.fillStyle="#ffd6d6";ctx.beginPath();ctx.arc(11,-12.5,1.4,0,Math.PI*2);ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="bone_wings") {
ctx.save();ctx.translate(0,shY + 2.8);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.18 + flap*0.38) + (isSide? -0.26 :0));
ctx.scale(side*(isMoving?1.20 :1.0),1);
ctx.fillStyle="rgba(126,247,240,0.20)";
ctx.beginPath();ctx.moveTo(1,0);ctx.lineTo(11,-11);ctx.lineTo(23,-5);ctx.lineTo(17,5);ctx.lineTo(9,7);ctx.lineTo(1,3);ctx.closePath();ctx.fill();
ctx.strokeStyle="#edf4fa";ctx.lineWidth=2.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(1,-1);ctx.lineTo(11,-11.5);ctx.lineTo(24,-5.5);ctx.stroke();
ctx.lineWidth=1.4;
ctx.beginPath();
ctx.moveTo(11,-11.5);ctx.lineTo(21,0.5);
ctx.moveTo(11,-11.5);ctx.lineTo(16.5,5.5);
ctx.moveTo(11,-11.5);ctx.lineTo(9.5,7.2);
ctx.stroke();
if (fx>=1) {
const fl=Math.sin(t*11 + side)*1.6;
ctx.fillStyle="#7ef7f0";
for (const [bx,by2] of [[24,-5.5],[21,0.5],[16.5,5.5]]) {
ctx.beginPath();ctx.arc(bx,by2 + fl*0.4,2.1,0,Math.PI*2);ctx.fill();
}
}
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="ice_crystal_wings") {
ctx.save();ctx.translate(0,shY + 3.0);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.22 + flap*0.28) + (isSide? -0.22 :0));
ctx.scale(side*(isMoving?1.16 :0.98),1);
const shards=[
{ang:-0.42,len:23,w:4.8,c:"rgba(128,232,255,0.68)"},
{ang:0.05,len:19,w:4.2,c:"rgba(191,242,255,0.78)"},
{ang:0.46,len:14,w:3.6,c:"rgba(255,255,255,0.82)"}
];
for (const sh of shards) {
ctx.save();ctx.rotate(sh.ang);
ctx.fillStyle=sh.c;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(sh.len*0.45,-sh.w);ctx.lineTo(sh.len,0);ctx.lineTo(sh.len*0.45,sh.w);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="sun_crow_wings") {
ctx.save();ctx.translate(0,shY + 2.5);
ctx.save();ctx.rotate(t*1.2);
ctx.strokeStyle="rgba(255,215,0,0.68)";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(0,-2,12,0,Math.PI*2);ctx.stroke();
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.moveTo(Math.cos(a)*11,Math.sin(a)*11 - 2);ctx.lineTo(Math.cos(a)*15.5,Math.sin(a)*15.5 - 2);ctx.stroke();
}
ctx.restore();
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.20 + flap*0.42) + (isSide? -0.26 :0));
ctx.scale(side*(isMoving?1.22 :1.0),1);
ctx.fillStyle="rgba(255,95,20,0.78)";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(1,-1);ctx.quadraticCurveTo(11,-14,25,-5 + Math.sin(t*14)*1.5);
ctx.quadraticCurveTo(18,1,21,4);ctx.quadraticCurveTo(13,4,15,8);ctx.quadraticCurveTo(7,6,1.5,3);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#fff3a0";ctx.globalAlpha=0.82;
ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(10,-7,17,-3);ctx.quadraticCurveTo(10,2,2,2);ctx.closePath();ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="phoenix_wings") {
ctx.save();ctx.translate(0,shY + 3.2);
const plumes=[{c:"#ff3b30",ox:-2,ph:0},{c:"#ff9f43",ox:0,ph:1.2},{c:"#ffd700",ox:2,ph:2.4}];
ctx.lineCap="round";
for (const pl of plumes) {
const wv=Math.sin(t*5.6 + pl.ph)*4.5;
ctx.strokeStyle=pl.c;ctx.lineWidth=2.0;
ctx.beginPath();
if (isSide) {
ctx.moveTo(-2,5 + pl.ox);ctx.bezierCurveTo(-12,6 + wv,-20,12 - wv,-26,9 + wv*0.8);
} else {
ctx.moveTo(pl.ox*1.6,7);ctx.bezierCurveTo(pl.ox*3.5 + wv*0.6,15,pl.ox*4.2 - wv*0.6,22,pl.ox*5 + wv*0.8,26);
}
ctx.stroke();
}
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.22 + flap*0.44) + (isSide? -0.28 :0));
ctx.scale(side*(isMoving?1.28 :1.06),1);
ctx.fillStyle="rgba(224,42,38,0.82)";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(1,-2);ctx.bezierCurveTo(10,-16,23,-14,27,-3);
ctx.quadraticCurveTo(21,2,23,6);ctx.quadraticCurveTo(14,5,16,9.5);ctx.quadraticCurveTo(7,7,1.5,3);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ff9f43";
ctx.beginPath();ctx.moveTo(2,-1);ctx.quadraticCurveTo(11,-10,20,-3);ctx.quadraticCurveTo(14,3,2,2.5);ctx.closePath();ctx.fill();
ctx.fillStyle="#fff5b8";
ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(8,-5,13,-1.5);ctx.quadraticCurveTo(8,2,2,1.8);ctx.closePath();ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="roc_golden_wings") {
ctx.save();ctx.translate(0,shY + 2.5);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.16 + flap*0.40) + (isSide? -0.24 :0));
ctx.scale(side*(isMoving?1.34 :1.10),1);
ctx.fillStyle="#e6a800";ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(1,-2);ctx.bezierCurveTo(11,-16,25,-15,29,-4);
ctx.lineTo(22,0);ctx.lineTo(25,4.5);ctx.lineTo(17,4.5);ctx.lineTo(19,9);ctx.lineTo(10,7);ctx.lineTo(1.5,3);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffe066";
ctx.beginPath();ctx.moveTo(2,-1);ctx.quadraticCurveTo(13,-10,23,-4);ctx.quadraticCurveTo(14,2,2,2);ctx.closePath();ctx.fill();
if (fx>=1) {
ctx.strokeStyle="#ffffff";ctx.globalAlpha=0.72;ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(20,-4,8,-1.1,0.8);ctx.stroke();
}
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="lightning_wings") {
const jt=Math.sin(t*28)*1.8;
ctx.save();ctx.translate(0,shY + 2.8);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.18 + flap*0.32) + (isSide? -0.24 :0));
ctx.scale(side*(isMoving?1.22 :1.0),1);
ctx.lineCap="round";ctx.lineJoin="round";
ctx.strokeStyle="#b75cff";ctx.lineWidth=4.6;ctx.globalAlpha=0.52;
ctx.beginPath();
ctx.moveTo(1,0);ctx.lineTo(9,-8 + jt);ctx.lineTo(16,-5 - jt);ctx.lineTo(25,-11 + jt);
ctx.moveTo(9,-8 + jt);ctx.lineTo(15,1 + jt);ctx.lineTo(22,-1 - jt);
ctx.moveTo(6,-2);ctx.lineTo(13,6 - jt);ctx.lineTo(18,4 + jt);
ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;ctx.globalAlpha=0.95;
ctx.stroke();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="jade_butterfly_wings"||flyStyle==="shadow_butterfly_wings") {
const isShadow=(flyStyle==="shadow_butterfly_wings");
const cMain=isShadow?"rgba(95, 75, 165, 0.72)" :"rgba(62, 232, 178, 0.72)";
const cRim=isShadow?"#d29eff" :"#e6fff5";
const cDot=isShadow?"#ffd700" :"#ffffff";
const bFlap=0.72 + Math.abs(Math.sin(t*(isMoving?7.2 :3.8)))*0.48;
ctx.save();ctx.translate(0,shY + 3.2);
for (const side of sides) {
ctx.save();
ctx.scale(side*bFlap,1);
ctx.fillStyle=cMain;ctx.strokeStyle=cRim;ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(11,-5.5,11.5,6.8,-0.32,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.ellipse(8.5,4.2,8.2,5.0,0.38,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle=cDot;ctx.globalAlpha=0.85;
ctx.beginPath();ctx.arc(14,-6.5,2.2,0,Math.PI*2);ctx.arc(10.5,4.8,1.5,0,Math.PI*2);ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="crane_wind_wings") {
ctx.save();ctx.translate(0,shY + 3.0);
for (const side of sides) {
ctx.save();
ctx.rotate(side*(0.20 + flap*0.36) + (isSide? -0.25 :0));
ctx.scale(side*(isMoving?1.20 :1.0),1);
ctx.fillStyle="#e0fff4";ctx.strokeStyle="#2ecc71";ctx.lineWidth=1.15;
ctx.beginPath();
ctx.moveTo(1,-1);ctx.bezierCurveTo(10,-14,22,-12,25,-2);
ctx.quadraticCurveTo(17,3,12,2);ctx.quadraticCurveTo(14,7,7,6.5);ctx.lineTo(1.5,2.5);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#145a32";
ctx.beginPath();ctx.moveTo(19,-9);ctx.quadraticCurveTo(24,-6,25,-2);ctx.lineTo(18,-1);ctx.closePath();ctx.fill();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.1;
ctx.beginPath();ctx.arc(22,3,4.2,t*5,t*5 + Math.PI*1.4);ctx.stroke();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="nine_tails") {
ctx.save();ctx.translate(0,shY + 11.5);
const tailCount=isSide?5 :7;
for (let k=0;k<tailCount;k++) {
const frac=(tailCount===1)?0 :(k / (tailCount - 1) - 0.5)*2;
const baseAng=isSide?(-0.85 + frac*0.65) :(frac*1.15);
const wv=Math.sin(t*(isMoving?5.4 :3.0) + k*0.85)*0.22;
ctx.save();
ctx.rotate(baseAng + wv);
const len=isMoving?22 :18;
ctx.fillStyle=k%2===0?"rgba(255, 71, 87, 0.72)" :"rgba(255, 138, 165, 0.74)";
ctx.strokeStyle="#ffe0e5";ctx.lineWidth=1.0;
ctx.beginPath();
if (isSide) {
ctx.moveTo(0,0);ctx.quadraticCurveTo(-len*0.55,-5.5,-len,-1.5);ctx.quadraticCurveTo(-len*0.55,5.5,0,1.5);
} else {
ctx.moveTo(0,0);ctx.quadraticCurveTo(-4.8,-len*0.55,0,-len);ctx.quadraticCurveTo(4.8,-len*0.55,0,0);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.82;
ctx.beginPath();
if (isSide) ctx.arc(-len + 2.5,-1.2,2.2,0,Math.PI*2);
else ctx.arc(0,-len + 2.5,2.2,0,Math.PI*2);
ctx.fill();
ctx.restore();
}
ctx.restore();
return;
}

if (flyStyle==="chrono_rings") {
ctx.save();ctx.translate(0,shY + 3.0);
ctx.save();ctx.rotate(t*0.85);
ctx.strokeStyle="#f2d16b";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,0,17.5,0,Math.PI*2);ctx.stroke();
for (let k=0;k<12;k++) {
const a=(k*Math.PI)/6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*15.0,Math.sin(a)*15.0);ctx.lineTo(Math.cos(a)*17.8,Math.sin(a)*17.8);ctx.stroke();
}
ctx.restore();
ctx.save();ctx.rotate(-t*1.4);
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.2;
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*12.5,Math.sin(a)*12.5);else ctx.lineTo(Math.cos(a)*12.5,Math.sin(a)*12.5);}
ctx.closePath();ctx.stroke();
ctx.restore();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*2.6)*12,Math.sin(t*2.6)*12);
ctx.moveTo(0,0);ctx.lineTo(Math.cos(-t*0.7)*8,Math.sin(-t*0.7)*8);
ctx.stroke();
ctx.restore();
return;
}
}

// ==============================================================================
// LAYER 2: UNDER-FOOT FX (LOTUS, GOURD, BAMBOO, DRAGON, SWORDS, TAIJI, CLOUDS!)
// ==============================================================================
function drawFlightUnderFX(ctx,flyStyle,flyColor,pose,isMoving,by,t) {
const fx=_fxRank();
const col=flyColor||(_STYLE_META_MAP[flyStyle]&&_STYLE_META_MAP[flyStyle].color)||"#7ef7f0";
const footY=14.2 + by;
const isSide=(pose==="side90");
const isFrontBack=(pose==="front"||pose==="back");

ctx.save();

if (flyStyle==="lotus_throne") {
ctx.translate(0,footY + 0.5);
ctx.scale(1,0.46);
ctx.rotate(t*(isMoving?2.0 :1.0));
const bloom=1.0 + Math.sin(t*3.2)*0.08;
for (let k=0;k<8;k++) {
ctx.rotate(Math.PI*0.25);
ctx.fillStyle=(k%2===0)?"rgba(94, 242, 184, 0.78)" :"rgba(180, 255, 228, 0.85)";
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.1;
ctx.beginPath();
ctx.moveTo(0,3);ctx.quadraticCurveTo(5.8,10*bloom,0,17.5*bloom);ctx.quadraticCurveTo(-5.8,10*bloom,0,3);
ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,0,5.2,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.2;ctx.stroke();
} else if (flyStyle==="jade_gourd") {
ctx.translate(0,footY + 0.6);
const pitch=isMoving?(isSide? -0.10 :0.05) :Math.sin(t*2.4)*0.05;
ctx.rotate(pitch);
if (fx>=1) {
ctx.fillStyle="rgba(210, 255, 242, 0.52)";
for (let k=0;k<4;k++) {
const mx=-14 - k*4.5 - ((t*24 + k*7) % 6);
const my=Math.sin(t*8 + k*1.5)*2.5;
ctx.beginPath();ctx.arc(mx,my,3.8 - k*0.5,0,Math.PI*2);ctx.fill();
}
}
ctx.fillStyle="#d4942a";ctx.strokeStyle="#fff2a6";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(-6,0,9.2,6.0,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#e6ac3c";
ctx.beginPath();ctx.ellipse(7.5,0,6.8,4.6,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#e63946";ctx.fillRect(0.2,-4.6,2.6,9.2);
ctx.strokeStyle="#ff6b6b";ctx.lineWidth=1.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(1.2,4);ctx.quadraticCurveTo(-5,8 + Math.sin(t*7)*2,-12,6 - Math.sin(t*7)*2);ctx.stroke();
ctx.fillStyle="#8c4a12";ctx.fillRect(13.8,-2.2,3.4,4.4);
} else if (flyStyle==="bamboo_leaf") {
ctx.translate(0,footY + 0.5);
ctx.rotate(isFrontBack?(0.14 + Math.sin(t*3)*0.06) :(isMoving? -0.09 :Math.sin(t*2.6)*0.05));
ctx.strokeStyle="rgba(126,247,196,0.52)";ctx.lineWidth=3.0;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-22 - (isMoving?6 :0),0);ctx.lineTo(16,0);ctx.stroke();
ctx.fillStyle="#2ecc71";ctx.strokeStyle="#d8fff0";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-18,0);ctx.quadraticCurveTo(0,-6.5,21,0);ctx.quadraticCurveTo(0,6.5,-18,0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(18,0);ctx.moveTo(-4,0);ctx.lineTo(2,-3.2);ctx.moveTo(-4,0);ctx.lineTo(2,3.2);ctx.stroke();
} else if (flyStyle==="water_dragon") {
ctx.translate(0,footY + 0.5);
for (let seg=6;seg>=0;seg--) {
const dx=13 - seg*4.6;
const dy=Math.sin(t*(isMoving?7.2 :4.0) + seg*0.75)*3.4;
const sr=seg===0?4.6 :Math.max(2.0,4.2 - seg*0.32);
ctx.fillStyle=(seg===0)?"#7ef7f0" :(seg%2===0?"#29b6f6" :"#0288d1");
ctx.strokeStyle="#e6fbff";ctx.lineWidth=0.9;
ctx.beginPath();ctx.arc(dx,dy,sr,0,Math.PI*2);ctx.fill();ctx.stroke();
if (seg===0) {
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(dx - 1,dy - 3);ctx.lineTo(dx - 5,dy - 7.5);
ctx.moveTo(dx + 3,dy);ctx.quadraticCurveTo(dx + 8,dy + 3 + Math.sin(t*8)*2,dx + 11,dy - 1);
ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(dx + 1.8,dy - 1.0,1.1,0,Math.PI*2);ctx.fill();
}
}
} else if (flyStyle==="sword_array") {
ctx.translate(0,footY + 0.4);
ctx.scale(1,0.52);
ctx.rotate(t*(isMoving?3.6 :1.8));
ctx.strokeStyle="rgba(168,240,255,0.58)";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,15.5,0,Math.PI*2);ctx.stroke();
for (let k=0;k<7;k++) {
const a=(k*Math.PI*2)/7;
ctx.save();ctx.rotate(a);
ctx.fillStyle="#e8fbff";ctx.strokeStyle="#74b9ff";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(21,0);ctx.lineTo(9,-2.2);ctx.lineTo(9,2.2);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(8,-3.6,1.8,7.2);
ctx.restore();
}
} else if (flyStyle==="taiji_disc") {
ctx.translate(0,footY + 0.6);
ctx.scale(1,0.48);
ctx.rotate(t*(isMoving?2.8 :1.3));
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.8;ctx.fillStyle="rgba(16,24,38,0.68)";
ctx.beginPath();
for (let k=0;k<8;k++) {const a=(k*Math.PI)/4;if (k===0) ctx.moveTo(Math.cos(a)*18,Math.sin(a)*18);else ctx.lineTo(Math.cos(a)*18,Math.sin(a)*18);}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#f5f7fa";ctx.beginPath();ctx.arc(0,0,11.5,-Math.PI*0.5,Math.PI*0.5);ctx.fill();
ctx.fillStyle="#101824";ctx.beginPath();ctx.arc(0,0,11.5,Math.PI*0.5,Math.PI*1.5);ctx.fill();
ctx.fillStyle="#f5f7fa";ctx.beginPath();ctx.arc(0,-5.75,5.75,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#101824";ctx.beginPath();ctx.arc(0,5.75,5.75,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#101824";ctx.beginPath();ctx.arc(0,-5.75,2.0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#f5f7fa";ctx.beginPath();ctx.arc(0,5.75,2.0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(0,0,11.5,0,Math.PI*2);ctx.stroke();
} else if (flyStyle==="chrono_rings") {
ctx.translate(0,footY + 0.6);
ctx.scale(1,0.46);
ctx.rotate(-t*2.4);
ctx.strokeStyle="#f2d16b";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,15.5,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(0,0,10.5,0,Math.PI*2);ctx.stroke();
} else if (flyStyle==="flying_sword"||flyStyle==="sword") {
ctx.translate(0,footY);
ctx.rotate(isFrontBack?(0.18 + Math.sin(t*2.4)*0.05) :(isMoving? -0.07 :0.02));
ctx.strokeStyle=_rgba(col,0.48);ctx.lineWidth=4.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-20 - (isMoving?7 :0),0);ctx.lineTo(18,0);ctx.stroke();
ctx.fillStyle="#e8f9ff";ctx.strokeStyle=col;ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-13,-2.0);ctx.lineTo(13,-1.6);ctx.lineTo(20,0);ctx.lineTo(13,1.6);ctx.lineTo(-13,2.0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-14.5,-3.8,2.4,7.6);
ctx.fillStyle="#24303e";ctx.fillRect(-19,-1.3,4.5,2.6);
ctx.strokeStyle="#ff5252";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(-19.5,0);ctx.quadraticCurveTo(-24,3 + Math.sin(t*9)*2.5,-28,1 - Math.sin(t*9)*2);ctx.stroke();
} else if (flyStyle==="immortal_sword_light") {
ctx.translate(0,footY);
ctx.rotate(isFrontBack?0.12 :(isMoving? -0.06 :0));
ctx.strokeStyle=_rgba(col,0.58);ctx.lineWidth=6.0;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-24 - (isMoving?8 :0),0);ctx.lineTo(20,0);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.2;ctx.stroke();
for (const oy of [-4.2,4.2]) {
ctx.fillStyle="#ffffff";ctx.strokeStyle=col;ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(-10,oy - 1.1);ctx.lineTo(12,oy - 0.9);ctx.lineTo(16,oy);ctx.lineTo(12,oy + 0.9);ctx.lineTo(-10,oy + 1.1);ctx.closePath();ctx.fill();ctx.stroke();
}
} else if (flyStyle==="wind_fire_wheels"||flyStyle==="wheel") {
const wheelXs=isSide?[-2.5,3.8] :[-4.6,4.6];
for (const wx of wheelXs) {
ctx.save();ctx.translate(wx,footY + 0.6);ctx.scale(1,0.48);ctx.rotate(t*(isMoving?10.0 :4.8));
ctx.strokeStyle="#ff6b35";ctx.lineWidth=3.0;ctx.beginPath();ctx.arc(0,0,7.8,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,5.2,0,Math.PI*2);ctx.stroke();
for (let k=0;k<4;k++) {const a=(k*Math.PI)/2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*7.6,Math.sin(a)*7.6);ctx.stroke();}
ctx.restore();
}
} else if (flyStyle==="tornado_vortex") {
ctx.translate(0,footY + 1.2);
for (let k=0;k<3;k++) {
const rr=13 - k*3.2;const yy=k*3.6;
ctx.strokeStyle=k===0?"#7ef7c4" :"#38e8a8";ctx.lineWidth=2.0 - k*0.35;
ctx.beginPath();ctx.ellipse(Math.sin(t*7 + k)*1.8,yy,rr,rr*0.35,0,0,Math.PI*2);ctx.stroke();
}
} else if (flyStyle==="white_cloud"||flyStyle==="cloud") {
const p=Math.sin(t*3.0)*1.2;
ctx.fillStyle="rgba(230, 248, 255, 0.78)";ctx.strokeStyle="#a8e6ff";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.ellipse(0,footY + 1.0,15 + p,5.4,0,0,Math.PI*2);
ctx.ellipse(-9,footY + 1.6,8.2,4.0,0,0,Math.PI*2);
ctx.ellipse(9,footY + 1.6,8.2,4.0,0,0,Math.PI*2);
ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.72;
ctx.beginPath();ctx.ellipse(0,footY - 0.2,10.5,2.8,0,0,Math.PI*2);ctx.fill();
} else if (flyStyle==="golden_cloud") {
const p=Math.sin(t*4.0)*1.5;
ctx.fillStyle="rgba(255, 215, 0, 0.56)";ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.4;
ctx.beginPath();
ctx.ellipse(0,footY + 0.8,17.5 + p,5.8,0,0,Math.PI*2);
ctx.ellipse(-11,footY + 1.4,9.5,4.2,0,0,Math.PI*2);
ctx.ellipse(10,footY + 1.4,8.5,4.0,0,0,Math.PI*2);
ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-14,footY + 1);ctx.lineTo(-7,footY - 1.5);ctx.lineTo(0,footY + 2);ctx.lineTo(8,footY - 1);ctx.lineTo(14,footY + 1);ctx.stroke();
} else if (flyStyle==="star_galaxy_carpet") {
ctx.translate(0,footY + 1.0);
ctx.fillStyle="rgba(22, 46, 98, 0.72)";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.4;
ctx.beginPath();
ctx.moveTo(-22 - (isMoving?6 :0),2 + Math.sin(t*5)*2);
ctx.quadraticCurveTo(-5,-5,18,0);
ctx.quadraticCurveTo(-5,7,-22 - (isMoving?6 :0),2 + Math.sin(t*5)*2);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(255,255,255,0.65)";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(-14,1);ctx.lineTo(-5,-1.5);ctx.lineTo(4,1.5);ctx.lineTo(12,-0.5);ctx.stroke();
ctx.fillStyle="#ffffff";
for (const [sx,sy] of [[-14,1],[-5,-1.5],[4,1.5],[12,-0.5]]) {ctx.beginPath();ctx.arc(sx,sy,1.4,0,Math.PI*2);ctx.fill();}
} else if (flyStyle==="space_rift_platform") {
ctx.translate(0,footY + 0.8);
ctx.scale(1,0.46);
ctx.rotate(t*1.6);
ctx.fillStyle="rgba(16, 10, 38, 0.75)";ctx.strokeStyle="#38e8a8";ctx.lineWidth=2.0;
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*16,Math.sin(a)*16);else ctx.lineTo(Math.cos(a)*16,Math.sin(a)*16);}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#c56cf0";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,9.5,0,Math.PI*2);ctx.stroke();
} else {
ctx.strokeStyle=_rgba(col,0.45);ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(0,footY + 1.2,10.5 + Math.sin(t*3.8)*1.2,3.4,0,0,Math.PI*2);ctx.stroke();
}

ctx.restore();
}

// ==============================================================================
// LAYER 3: FOREGROUND SIGNATURE MOTES (PETALS, FEATHERS, SPARKS, SNOWFLAKES!)
// ==============================================================================
function drawFlightFrontFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t) {
const fx=_fxRank();
if (fx<=0) return;
const col=flyColor||(_STYLE_META_MAP[flyStyle]&&_STYLE_META_MAP[flyStyle].color)||"#7ef7f0";
ctx.save();
const count=isMoving?(fx>=2?4 :2) :2;
for (let i=0;i<count;i++) {
const ph=t*(isMoving?3.6 :2.0) + i*1.75;
const ox=isMoving?(-10 - ((t*34 + i*13) % 18)) :(Math.cos(ph)*14);
const oy=shY + 6 + Math.sin(ph*1.3)*10 + by;
ctx.globalAlpha=0.72;
if (flyStyle==="lotus_throne"||flyStyle==="bamboo_leaf") {
ctx.fillStyle=flyStyle==="lotus_throne"?"#ffb8d9" :"#7ef7c4";
ctx.beginPath();ctx.ellipse(ox,oy,3.0,1.4,ph,0,Math.PI*2);ctx.fill();
} else if (flyStyle==="phoenix_wings"||flyStyle==="sun_crow_wings"||flyStyle==="wind_fire_wheels") {
ctx.fillStyle=i%2===0?"#ffd700" :"#ff5722";
ctx.beginPath();ctx.arc(ox,oy,1.8,0,Math.PI*2);ctx.fill();
} else if (flyStyle==="ice_crystal_wings") {
ctx.strokeStyle="#e6fbff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(ox - 2.2,oy);ctx.lineTo(ox + 2.2,oy);ctx.moveTo(ox,oy - 2.2);ctx.lineTo(ox,oy + 2.2);ctx.stroke();
} else if (flyStyle==="white_feather_wings"||flyStyle==="roc_golden_wings"||flyStyle==="raven_wings"||flyStyle==="crane_wind_wings") {
ctx.fillStyle=flyStyle==="raven_wings"?"#34495e" :(flyStyle==="roc_golden_wings"?"#ffd700" :"#ffffff");
ctx.beginPath();ctx.ellipse(ox,oy,3.2,1.2,Math.sin(ph)*0.8,0,Math.PI*2);ctx.fill();
} else if (flyStyle==="star_galaxy_carpet"||flyStyle==="chrono_rings"||flyStyle==="taiji_disc") {
ctx.fillStyle=i%2===0?"#ffffff" :col;
ctx.beginPath();ctx.arc(ox,oy,1.5,0,Math.PI*2);ctx.fill();
} else {
ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox - (isMoving?7 :3),oy + 0.8);ctx.stroke();
}
}
ctx.restore();
}

global.VanCoFlightVfx={
FLIGHT_STYLE_CATALOG,
getFlightStyleLabel,
drawFlightBackFX,
drawFlightUnderFX,
drawFlightFrontFX
};
})(window);

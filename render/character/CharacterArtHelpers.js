(function (global) {
"use strict";
// ==============================================================================
// HIGH-CRAFT 8-DIRECTIONAL XIANXIA / MANHUA CHARACTER ART RENDERER (v107)
// True 8-Direction Perspectives & Fluid Walk Cycle:
//   down       (Chính diện 0°)
//   down_right (Nghiêng phải 45°)   | down_left (Nghiêng trái 45°)
//   right      (Nghiêng phải 90°)   | left      (Nghiêng trái 90°)
//   up_right   (Nghiêng phải 135°)  | up_left   (Nghiêng trái 135°)
//   up         (Quay người về sau 180°)
// ==============================================================================

const OCTANT_FACINGS=["right","down_right","down","down_left","left","up_left","up","up_right"];
const FACING_ANGLES={
right:0,
down_right:Math.PI*0.25,
down:Math.PI*0.5,
down_left:Math.PI*0.75,
left:Math.PI,
up_left:-Math.PI*0.75,
up:-Math.PI*0.5,
up_right:-Math.PI*0.25
};

function facingFromVector(dx,dy,fallback="down") {
if (!Number.isFinite(dx)||!Number.isFinite(dy)) return fallback;
if (dx*dx + dy*dy<1e-6) return fallback;
const idx=((Math.round(Math.atan2(dy,dx) / (Math.PI*0.25)) % 8) + 8) % 8;
return OCTANT_FACINGS[idx]||fallback;
}

function angleFromFacing(facing) {
return (typeof FACING_ANGLES[facing]==="number")?FACING_ANGLES[facing] :Math.PI*0.5;
}

function _resolvePose(facing) {
switch (facing) {
case "down":       return {pose:"front",mirror:1,isBack:false,isSide:false};
case "down_right": return {pose:"front45",mirror:1,isBack:false,isSide:false};
case "down_left":  return {pose:"front45",mirror:-1,isBack:false,isSide:false};
case "right":      return {pose:"side90",mirror:1,isBack:false,isSide:true};
case "left":       return {pose:"side90",mirror:-1,isBack:false,isSide:true};
case "up_right":   return {pose:"back135",mirror:1,isBack:true,isSide:false};
case "up_left":    return {pose:"back135",mirror:-1,isBack:true,isSide:false};
case "up":         return {pose:"back",mirror:1,isBack:true,isSide:false};
default:           return {pose:"front",mirror:1,isBack:false,isSide:false};
}
}

function _hexToRgb(hex) {
if (!hex||typeof hex!=="string"|| !hex.startsWith("#")) return null;
const clean=hex.slice(1);
const full=clean.length===3?clean.split("").map(c=>c + c).join("") :clean;
const n=parseInt(full,16);
if (isNaN(n)) return null;
return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};
}

function _shade(hex,delta,alpha=1) {
const c=_hexToRgb(hex);
if (!c) return hex;
const r=Math.max(0,Math.min(255,c.r + delta));
const g=Math.max(0,Math.min(255,c.g + delta));
const b=Math.max(0,Math.min(255,c.b + delta));
return alpha<1?`rgba(${r},${g},${b},${alpha})` :`rgb(${r},${g},${b})`;
}

function _roundRect(ctx,x,y,w,h,r) {
const rad=Math.min(r,w/2,h/2);
ctx.beginPath();
ctx.moveTo(x + rad,y);
ctx.lineTo(x + w - rad,y);
ctx.quadraticCurveTo(x + w,y,x + w,y + rad);
ctx.lineTo(x + w,y + h - rad);
ctx.quadraticCurveTo(x + w,y + h,x + w - rad,y + h);
ctx.lineTo(x + rad,y + h);
ctx.quadraticCurveTo(x,y + h,x,y + h - rad);
ctx.lineTo(x,y + rad);
ctx.quadraticCurveTo(x,y,x + rad,y);
ctx.closePath();
}

function _inferArchetype(skin) {
const hs=skin.hairStyle||"long_flowing";
const feat=skin.specialFeature||"";
const isFemale=Boolean(
skin.gender==="female"||
hs==="jade_hairpin"||
hs==="silver_long"||
hs==="star_crown"||
hs==="fairy_buns"||
skin.isFoxSpirit
);
const isArmored=Boolean(skin.isArmored||hs==="war_helm");
const isElder=Boolean(skin.hasBeard||hs==="elder_sage");
const isDemonic=Boolean(hs==="demonic_wild"||feat==="soul_shadows");
const isVenerable=Boolean(
feat==="red_lotus_halo"||
feat==="orbiting_stars"||
(feat==="soul_shadows"&&skin.id==="u_hon")||
skin.isVenerableSkin
);
return {isFemale,isArmored,isElder,isDemonic,isVenerable};
}

function _drawBackArtifacts(ctx,feat,headCY,by,t,crownCol) {
if (feat==="red_lotus_halo") {
ctx.save();ctx.translate(0,headCY);ctx.rotate(t*0.42);
ctx.strokeStyle="rgba(255,215,0,0.82)";ctx.lineWidth=1.05;
ctx.beginPath();ctx.arc(0,0,15.0,0,Math.PI*2);ctx.stroke();
for (let p=0;p<8;p++) {
ctx.save();ctx.rotate((p*Math.PI)/4);
const pGrad=ctx.createLinearGradient(0,-4.5,0,-16.0);
pGrad.addColorStop(0,"rgba(255,48,40,0.88)");pGrad.addColorStop(0.6,"rgba(255,140,40,0.92)");pGrad.addColorStop(1,"rgba(255,235,130,0.98)");
ctx.fillStyle=pGrad;
ctx.beginPath();ctx.moveTo(0,-5.0);ctx.quadraticCurveTo(3.4,-10.5,0,-16.0);ctx.quadraticCurveTo(-3.4,-10.5,0,-5.0);ctx.fill();
ctx.restore();
}
ctx.restore();
} else if (feat==="orbiting_stars") {
ctx.save();ctx.translate(0,headCY + 2);ctx.rotate(-t*0.35);
ctx.strokeStyle="rgba(126,247,240,0.62)";ctx.lineWidth=0.95;
ctx.beginPath();ctx.arc(0,0,15.5,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="rgba(165,225,255,0.38)";ctx.lineWidth=0.75;
ctx.beginPath();
for (let i=0;i<6;i++) {
const a=(i*Math.PI)/3;const a2=((i + 2)*Math.PI)/3;
ctx.moveTo(Math.cos(a)*15.5,Math.sin(a)*15.5);ctx.lineTo(Math.cos(a2)*15.5,Math.sin(a2)*15.5);
}
ctx.stroke();ctx.restore();
} else if (feat==="light_sun_halo") {
ctx.save();ctx.translate(0,headCY);ctx.rotate(t*0.3);
const sg=ctx.createRadialGradient(0,0,4,0,0,16.5);
sg.addColorStop(0,"rgba(255,255,220,0.72)");sg.addColorStop(1,"rgba(255,215,0,0)");
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,16.5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="rgba(255,235,140,0.78)";ctx.lineWidth=1.05;
for (let i=0;i<12;i++) {
const a=(i*Math.PI)/6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*9,Math.sin(a)*9);ctx.lineTo(Math.cos(a)*(i%2===0?16.2 :12.8),Math.sin(a)*(i%2===0?16.2 :12.8));ctx.stroke();
}
ctx.restore();
} else if (feat==="soul_shadows") {
ctx.save();
for (const side of [-1,1]) {
for (let row=0;row<2;row++) {
const wv=Math.sin(t*2.5 + row*1.8 + side)*2.4;
const sy=-8.0 + row*6.5 + by;
const sx=side*6.5;
const g=ctx.createLinearGradient(sx,sy,side*18.5,sy - 1 + wv);
g.addColorStop(0,"rgba(88,35,155,0.88)");g.addColorStop(1,"rgba(185,120,255,0.18)");
ctx.strokeStyle=g;ctx.lineWidth=2.6 - row*0.35;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(side*13,sy - 4 + wv,side*18.5,sy - 1 + wv*1.2);ctx.stroke();
ctx.fillStyle="#ff5252";ctx.beginPath();ctx.arc(side*17.5,sy - 1 + wv*1.1,1.25,0,Math.PI*2);ctx.fill();
}
}
ctx.restore();
} else if (feat==="martial_flames") {
ctx.save();
for (let i=0;i<5;i++) {
const fx=-11 + i*5.5;const fh=8.5 + Math.sin(t*4.5 + i*1.4)*4.2;
const fg=ctx.createLinearGradient(fx,1 + by,fx,1 + by - fh);
fg.addColorStop(0,"rgba(255,95,25,0.78)");fg.addColorStop(0.55,"rgba(255,195,55,0.64)");fg.addColorStop(1,"rgba(255,245,170,0)");
ctx.fillStyle=fg;
ctx.beginPath();ctx.moveTo(fx - 3.0,1.5 + by);ctx.quadraticCurveTo(fx + Math.sin(t*5.5 + i)*1.8,-fh + by,fx + 3.0,1.5 + by);ctx.closePath();ctx.fill();
}
ctx.restore();
} else if (feat==="shark_fins") {
ctx.save();
for (const side of [-1,1]) {
ctx.fillStyle="#102238";ctx.strokeStyle="#4ce6ff";ctx.lineWidth=1.0;
ctx.beginPath();
ctx.moveTo(side*5.8,-8.5 + by);ctx.quadraticCurveTo(side*15.5,-13.5 + by,side*14,-3.5 + by);ctx.quadraticCurveTo(side*10.5,-0.5 + by,side*6,0.5 + by);
ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.restore();
} else if (feat==="medicine_gourd") {
ctx.save();ctx.translate(9.0,-5.5 + by);ctx.rotate(0.42);
const gg=ctx.createRadialGradient(-1,-2,1,0,0,6.5);
gg.addColorStop(0,"#7ef7c4");gg.addColorStop(0.5,"#1e6b4d");gg.addColorStop(1,"#0c261c");
ctx.fillStyle=gg;ctx.strokeStyle="#d4af37";ctx.lineWidth=0.85;
ctx.beginPath();ctx.arc(0,2.8,3.8,0,Math.PI*2);ctx.arc(0,-2.6,2.5,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#e05252";ctx.fillRect(-1.8,-5.8,3.6,1.4);
ctx.restore();
} else if (feat==="destiny_song_notes") {
ctx.save();
ctx.strokeStyle="rgba(118,215,196,0.55)";ctx.lineWidth=1.15;
ctx.beginPath();ctx.ellipse(0,-5.5 + by,16.5 + Math.sin(t*2)*1.3,8.5,Math.sin(t*0.6)*0.2,0,Math.PI*2);ctx.stroke();
ctx.restore();
}
}

function _drawForegroundArtifacts(ctx,feat,by,t) {
if (feat==="spring_autumn_cicada") {
const cx=12.8 + Math.cos(t*1.9)*2.2;
const cy=-14.0 + by + Math.sin(t*2.6)*2.6;
ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*4)*0.18);
const cg=ctx.createRadialGradient(0,0,1,0,0,6.0);
cg.addColorStop(0,"rgba(255,245,170,0.65)");cg.addColorStop(1,"rgba(56,232,168,0)");
ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,6.0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="rgba(126,247,196,0.9)";
ctx.beginPath();ctx.ellipse(-2.1,-0.9,3.1,1.25,-0.5,0,Math.PI*2);ctx.ellipse(2.1,-0.9,3.1,1.25,0.5,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#f2d16b";ctx.beginPath();ctx.ellipse(0,0.4,1.5,2.7,0,0,Math.PI*2);ctx.fill();
ctx.restore();
} else if (feat==="frost_crystals") {
for (let i=0;i<3;i++) {
const ang=t*1.3 + (i*Math.PI*2)/3;
const fx=Math.cos(ang)*15.0;const fy=-8 + by + Math.sin(ang)*7.5;
ctx.save();ctx.translate(fx,fy);ctx.rotate(t*2 + i);
ctx.strokeStyle="#d6f4ff";ctx.lineWidth=1.05;
for (let k=0;k<3;k++) {ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(-2.7,0);ctx.lineTo(2.7,0);ctx.stroke();}
ctx.restore();
}
} else if (feat==="orbiting_stars") {
for (let s=0;s<4;s++) {
const ang=t*1.5 + (s*Math.PI)/2;
const sx=Math.cos(ang)*16.0;const sy=-8 + by + Math.sin(ang)*8.2;
ctx.fillStyle=s%2===0?"#7ef7f0" :"#ffffff";
ctx.beginPath();ctx.arc(sx,sy,1.95,0,Math.PI*2);ctx.fill();
}
} else if (feat==="jade_lotus"||feat==="flower_rain") {
for (let i=0;i<3;i++) {
const ang=t*1.15 + (i*Math.PI*2)/3;
const lx=Math.cos(ang)*14.2;const ly=-5 + by + Math.sin(ang)*7.0;
ctx.fillStyle=(feat==="flower_rain"||i===0)?"#ff9eb8" :"#98f5c8";
ctx.beginPath();ctx.ellipse(lx,ly,2.6,1.4,ang,0,Math.PI*2);ctx.fill();
}
} else if (feat==="poison_bamboo_aura") {
const bx=12.2;const by2=-11 + by + Math.sin(t*2.4)*2.4;
ctx.save();ctx.translate(bx,by2);ctx.rotate(0.25);
ctx.fillStyle="#1f9e6b";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=0.9;
ctx.fillRect(-1.9,-5.2,3.8,10.4);ctx.strokeRect(-1.9,-5.2,3.8,10.4);
ctx.restore();
} else if (feat==="destiny_song_notes") {
for (let i=0;i<2;i++) {
const ang=t*1.5 + i*Math.PI;
const nx=Math.cos(ang)*15.0;const ny=-11 + by + Math.sin(ang)*6.5;
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(nx,ny,1.7,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#76d7c4";ctx.lineWidth=1.05;
ctx.beginPath();ctx.moveTo(nx + 1.4,ny);ctx.lineTo(nx + 1.4,ny - 4.8);ctx.lineTo(nx + 4.2,ny - 3.8);ctx.stroke();
}
}
}

function _drawBootLeg(ctx,x,y,hipX,hipY,toeDir,tilt,isFar,robeDark,beltCol) {
ctx.save();
// Lower leg / trouser cuff from under-hem to boot
ctx.strokeStyle=isFar?_shade(robeDark,-16) :robeDark;
ctx.lineWidth=2.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(x,y - 1.2);ctx.stroke();

ctx.translate(x,y);
ctx.rotate(tilt);
ctx.fillStyle=isFar?"#0d1016" :"#171c26";
if (toeDir!==0) {
// Profile / 45-deg cloud-toe Xianxia boot pointing along toeDir (+1 right)
ctx.beginPath();
ctx.moveTo(-2.1*toeDir,-1.8);
ctx.lineTo(1.7*toeDir,-1.5);
ctx.quadraticCurveTo(3.9*toeDir,-0.4,3.4*toeDir,1.3);
ctx.lineTo(-2.2*toeDir,1.4);
ctx.quadraticCurveTo(-2.8*toeDir,0.1,-2.1*toeDir,-1.8);
ctx.closePath();ctx.fill();
ctx.strokeStyle=isFar?_shade(beltCol,-28) :beltCol;ctx.lineWidth=0.68;ctx.stroke();
} else {
// Front / Back boot
ctx.beginPath();ctx.ellipse(0,0,2.25,2.55,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=isFar?_shade(beltCol,-28) :beltCol;ctx.lineWidth=0.72;ctx.stroke();
}
ctx.restore();
}

function _drawCrownOrHelm(ctx,hs,crY,crownCol,trimCol,sway,pose) {
const xShift=pose==="side90"? -0.6 :(pose==="front45"?0.5 :(pose==="back135"? -0.4 :0));
const xScale=pose==="side90"?0.76 :(pose==="front45"||pose==="back135"?0.90 :1.0);
const isBack=(pose==="back"||pose==="back135");
ctx.save();
ctx.translate(xShift,0);
ctx.scale(xScale,1);
if (hs==="immortal_lotus") {
const crG=ctx.createLinearGradient(0,crY - 5.5,0,crY + 1);
crG.addColorStop(0,"#fff5b8");crG.addColorStop(1,crownCol);
ctx.fillStyle=crG;
ctx.beginPath();
ctx.moveTo(-4.4,crY);ctx.lineTo(-3.0,crY - 4.6);ctx.lineTo(-1.0,crY - 2.1);
ctx.lineTo(0,crY - 6.0);ctx.lineTo(1.0,crY - 2.1);ctx.lineTo(3.0,crY - 4.6);ctx.lineTo(4.4,crY);
ctx.closePath();ctx.fill();
if (!isBack) {ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(0,crY - 1.7,1.3,0,Math.PI*2);ctx.fill();}
} else if (hs==="noble_crown"||hs==="elder_sage") {
ctx.fillStyle=crownCol;
_roundRect(ctx,-3.8,crY - 3.0,7.6,3.2,1.1);ctx.fill();
if (!isBack) {ctx.fillStyle=trimCol;ctx.beginPath();ctx.arc(0,crY - 1.4,1.15,0,Math.PI*2);ctx.fill();}
ctx.strokeStyle=crownCol;ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-6.0,crY - 1.4);ctx.lineTo(6.0,crY - 1.4);ctx.stroke();
} else if (hs==="war_helm") {
ctx.fillStyle=crownCol;
ctx.beginPath();
ctx.moveTo(-6.1,crY + 2.5);ctx.quadraticCurveTo(0,crY - 3.6,6.1,crY + 2.5);
ctx.lineTo(5.0,crY + 3.9);ctx.quadraticCurveTo(0,crY + 1.1,-5.0,crY + 3.9);ctx.closePath();ctx.fill();
ctx.fillStyle=trimCol;
const plumeDir=pose==="side90"? -2.6 :0;
ctx.beginPath();ctx.moveTo(0,crY - 6.4);ctx.quadraticCurveTo(2.8 + plumeDir,crY - 2.2 + sway*0.2,2.1 + plumeDir*0.5,crY);ctx.lineTo(-2.1,crY);ctx.closePath();ctx.fill();
} else if (hs==="jade_hairpin"||hs==="fairy_buns") {
ctx.strokeStyle=crownCol;ctx.lineWidth=1.35;
ctx.beginPath();ctx.moveTo(-6.0,crY - 0.2);ctx.lineTo(6.2,crY - 1.1);ctx.stroke();
ctx.fillStyle="#ff85a2";
for (let p=0;p<5;p++) {
const pa=(p*Math.PI*2)/5;
ctx.beginPath();ctx.arc(5.1 + Math.cos(pa)*1.5,crY - 1.1 + Math.sin(pa)*1.5,1.05,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(5.1,crY - 1.1,0.85,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffeaa7";ctx.lineWidth=0.75;
ctx.beginPath();ctx.moveTo(5.6,crY);ctx.lineTo(6.0 + sway*0.14,crY + 3.6);ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(6.0 + sway*0.14,crY + 3.8,0.8,0,Math.PI*2);ctx.fill();
} else if (hs==="star_crown") {
ctx.strokeStyle=crownCol;ctx.lineWidth=1.55;
ctx.beginPath();ctx.arc(0,crY - 1.1,4.2,Math.PI*0.15,Math.PI*0.85,true);ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,crY - 4.8,1.5,0,Math.PI*2);ctx.fill();
} else if (hs==="silver_long") {
ctx.strokeStyle="#bff0ff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-5.1,crY + 0.9);ctx.lineTo(-2.1,crY - 2.1);ctx.lineTo(0,crY - 3.6);ctx.lineTo(2.1,crY - 2.1);ctx.lineTo(5.1,crY + 0.9);ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,crY - 3.4,1.3,0,Math.PI*2);ctx.fill();
} else if (hs==="demonic_wild") {
ctx.strokeStyle=crownCol;ctx.lineWidth=1.35;
ctx.beginPath();ctx.moveTo(-4.2,crY + 0.5);ctx.lineTo(-6.7,crY - 3.8);ctx.moveTo(4.2,crY + 0.5);ctx.lineTo(6.7,crY - 3.8);ctx.stroke();
if (!isBack) {ctx.fillStyle="#ff2a2a";ctx.beginPath();ctx.arc(0,crY - 0.6,1.4,0,Math.PI*2);ctx.fill();}
} else {
ctx.fillStyle=crownCol;
_roundRect(ctx,-3.5,crY - 1.4,7.0,1.9,0.9);ctx.fill();
ctx.strokeStyle=trimCol;ctx.lineWidth=1.2;
const ribX=pose==="side90"? -3.4 :(isBack?0 :3.2);
const ribTrail=pose==="side90"? -9.2 :(isBack?sway*0.6 :8.4 + sway*0.42);
ctx.beginPath();ctx.moveTo(ribX,crY - 0.5);ctx.quadraticCurveTo(ribX + (pose==="side90"? -3.8 :4.2),crY + 1.8,ribTrail,crY + 8.6);ctx.stroke();
}
ctx.restore();
}

function _drawFlowingHairSheet(ctx,xCenter,topY,botY,halfW,sway,hairCol,hairHi,hairDark,hs,trailBias) {
ctx.save();
const hGrad=ctx.createLinearGradient(xCenter,topY,xCenter,botY);
hGrad.addColorStop(0,hairCol);
hGrad.addColorStop(0.62,hs==="silver_long"?"#d6ecff" :hairCol);
hGrad.addColorStop(1,hs==="silver_long"?"#a8d0f0" :hairDark);
ctx.fillStyle=hGrad;
const tb=trailBias||0;
ctx.beginPath();
ctx.moveTo(xCenter - halfW,topY);
ctx.quadraticCurveTo(xCenter - halfW*1.12 + tb*0.35,(topY + botY)*0.48,xCenter - halfW*0.88 + sway*0.38 + tb,botY);
ctx.lineTo(xCenter - halfW*0.38 + sway*0.24 + tb*0.82,botY - 1.9);
ctx.lineTo(xCenter + sway*0.18 + tb*0.72,botY + 0.7);
ctx.lineTo(xCenter + halfW*0.38 + sway*0.24 + tb*0.82,botY - 1.9);
ctx.lineTo(xCenter + halfW*0.88 + sway*0.38 + tb,botY);
ctx.quadraticCurveTo(xCenter + halfW*1.12 + tb*0.35,(topY + botY)*0.48,xCenter + halfW,topY);
ctx.closePath();ctx.fill();
ctx.strokeStyle=hairHi;ctx.globalAlpha=0.26;ctx.lineWidth=0.65;
ctx.beginPath();
ctx.moveTo(xCenter - halfW*0.5,topY + 3.2);ctx.quadraticCurveTo(xCenter - halfW*0.55 + tb*0.3,(topY + botY)*0.55,xCenter - halfW*0.48 + sway*0.25 + tb*0.8,botY - 1.6);
ctx.moveTo(xCenter + halfW*0.5,topY + 3.2);ctx.quadraticCurveTo(xCenter + halfW*0.55 + tb*0.3,(topY + botY)*0.55,xCenter + halfW*0.48 + sway*0.25 + tb*0.8,botY - 1.6);
ctx.stroke();
ctx.restore();
}

function _drawSleeveArt(ctx,sx,sy,ex,ey,width,isFar,robeMain,robeSub,trimCol,skinCol,lag) {
ctx.save();
const cA=isFar?_shade(robeMain,-18) :robeMain;
const cB=isFar?_shade(robeSub,-18) :robeSub;
const slGrad=ctx.createLinearGradient(sx,sy,ex,ey);
slGrad.addColorStop(0,cA);slGrad.addColorStop(1,cB);
ctx.fillStyle=slGrad;
const dx=ex - sx;const dy=ey - sy;
const len=Math.hypot(dx,dy)||1;
const nx=-dy / len;const ny=dx / len;
const wTop=width*0.55;
const wBot=width*1.05;
ctx.beginPath();
ctx.moveTo(sx + nx*wTop,sy + ny*wTop);
ctx.quadraticCurveTo((sx + ex)*0.5 + nx*wBot*0.95 + lag*0.35,(sy + ey)*0.5 + ny*wBot*0.95,ex + nx*wBot + lag*0.5,ey + ny*wBot);
ctx.quadraticCurveTo(ex + lag*0.35,ey + 2.2,ex - nx*wBot*0.85 + lag*0.25,ey - ny*wBot*0.85);
ctx.quadraticCurveTo((sx + ex)*0.5 - nx*wTop*0.9,(sy + ey)*0.5 - ny*wTop*0.9,sx - nx*wTop,sy - ny*wTop);
ctx.closePath();ctx.fill();
ctx.strokeStyle="rgba(0,0,0,0.34)";ctx.lineWidth=0.62;ctx.stroke();
ctx.strokeStyle=isFar?_shade(trimCol,-20) :trimCol;ctx.lineWidth=1.18;
ctx.beginPath();
ctx.moveTo(ex + nx*wBot*0.92 + lag*0.45,ey + ny*wBot*0.92 - 0.3);
ctx.quadraticCurveTo(ex + lag*0.32,ey + 1.85,ex - nx*wBot*0.8 + lag*0.22,ey - ny*wBot*0.8 - 0.3);
ctx.stroke();
ctx.fillStyle=isFar?_shade(skinCol,-20) :skinCol;
ctx.beginPath();ctx.arc(ex + lag*0.18,ey + 0.65,1.42,0,Math.PI*2);ctx.fill();
ctx.restore();
}


function _drawFlightBackFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t,s) {
if (flyStyle!=="wings") return;
const col=flyColor||"#7ef7c4";
const flap=Math.sin(t*(isMoving?5.4 :3.0));
const isSide=(pose==="side90");
const wingSpread=isMoving?(1.12 + flap*0.26) :(0.92 + flap*0.18);
ctx.save();
ctx.translate(0,shY + 3.2);
const sides=isSide?[-1] :[-1,1];
for (const side of sides) {
ctx.save();
const ang=side*(0.22 + flap*0.36) + (isSide? -0.25 :0);
ctx.rotate(ang);
ctx.scale(side*wingSpread,1);
// Outer luminous translucent wing membrane
ctx.fillStyle=_shade(col,-10,0.42);
ctx.strokeStyle=col;
ctx.lineWidth=1.15;
ctx.beginPath();
ctx.moveTo(1.5,-1.5);
ctx.bezierCurveTo(10,-12,21,-11,23,-1.5);
ctx.quadraticCurveTo(17,2.5,14,1.2);
ctx.quadraticCurveTo(16,6.8,10.5,7.2);
ctx.quadraticCurveTo(6.5,5.2,2.0,2.5);
ctx.closePath();
ctx.fill();
ctx.stroke();
// Inner glowing feather veins
ctx.strokeStyle="#ffffff";
ctx.globalAlpha=0.58;
ctx.lineWidth=0.75;
ctx.beginPath();
ctx.moveTo(2.5,-0.8);ctx.quadraticCurveTo(11,-6.5,19.5,-2.0);
ctx.moveTo(2.5,0.4);ctx.quadraticCurveTo(9,-1.0,14.5,1.0);
ctx.moveTo(2.5,1.4);ctx.quadraticCurveTo(7,3.2,10.2,5.8);
ctx.stroke();
ctx.restore();
}
ctx.restore();
}

function _drawFlightUnderFX(ctx,flyStyle,flyColor,pose,isMoving,by,t) {
const col=flyColor||"#7ef7f0";
const footY=14.0 + by;
ctx.save();
if (flyStyle==="sword") {
// Ngự Kiếm Phi Hành: Glowing flying sword hovering beneath boots!
const dir=(pose==="front"||pose==="back")?0 :1;
ctx.translate(0,footY);
if (dir===0) {
ctx.rotate(0.18 + Math.sin(t*2.4)*0.05);
} else {
ctx.rotate(isMoving? -0.06 :0.02);
}
// Trailing sword aura
ctx.strokeStyle=_shade(col,30,0.48);
ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-18 - (isMoving?6 :0),0);ctx.lineTo(17,0);ctx.stroke();
// Blade body
ctx.fillStyle="#e8f9ff";
ctx.strokeStyle=col;ctx.lineWidth=1.0;
ctx.beginPath();
ctx.moveTo(-13,-1.8);ctx.lineTo(13,-1.5);ctx.lineTo(19,0);ctx.lineTo(13,1.5);ctx.lineTo(-13,1.8);
ctx.closePath();ctx.fill();ctx.stroke();
// Hilt & guard
ctx.fillStyle="#ffd700";
ctx.fillRect(-14.5,-3.6,2.2,7.2);
ctx.fillStyle="#24303e";
ctx.fillRect(-19,-1.2,4.5,2.4);
ctx.fillStyle="#ffd700";
ctx.beginPath();ctx.arc(-19.5,0,1.6,0,Math.PI*2);ctx.fill();
} else if (flyStyle==="wheel") {
// Thanh Phong Luân / Phong Hỏa Luân: Spinning wind/fire wheels under boots!
const wheelXs=(pose==="side90")?[-2.5,3.5] :[-4.2,4.2];
for (const wx of wheelXs) {
ctx.save();
ctx.translate(wx,footY + 0.6);
ctx.scale(1,0.48);
ctx.rotate(t*(isMoving?9.0 :4.2));
ctx.strokeStyle=col;ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,7.2,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=0.72;ctx.lineWidth=1.1;
for (let k=0;k<3;k++) {
const a=(k*Math.PI*2)/3;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*6.8,Math.sin(a)*6.8);ctx.stroke();
}
ctx.restore();
}
} else {
// Auspicious Dao Cloud / Space-Rift / Wind Cushion beneath boots!
const pulse=Math.sin(t*3.2)*1.4;
ctx.fillStyle=_shade(col,10,0.34);
ctx.beginPath();
ctx.ellipse(0,footY + 1.0,15 + pulse,5.2,0,0,Math.PI*2);
ctx.ellipse(-8,footY + 1.8,8.5,3.8,0,0,Math.PI*2);
ctx.ellipse(8,footY + 1.8,8.5,3.8,0,0,Math.PI*2);
ctx.fill();
ctx.strokeStyle=col;ctx.globalAlpha=0.72;ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(0,footY + 0.6,13.5 + pulse*0.7,4.2,0,0,Math.PI*2);ctx.stroke();
}
// Aerodynamic Wind Speedlines when flying fast!
if (isMoving) {
const fxRank=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
if (fxRank>=1) {
const lineCnt=fxRank>=4?5 :3;
ctx.strokeStyle=col;ctx.globalAlpha=fxRank>=4?0.62 :0.45;ctx.lineWidth=fxRank>=4?1.35 :1.15;ctx.lineCap="round";
for (let i=0;i<lineCnt;i++) {
const sy=-12 + i*(24 / Math.max(1,lineCnt - 1)) + by;
const shift=((t*52 + i*17) % 18);
const sx=-14 - shift*0.55;
ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx - (8 + (i % 3)*2.5),sy + 1.1);ctx.stroke();
}
}
}
ctx.restore();
}


function _drawSwimWaterBack(ctx,pose,isMoving,swimPhase,t,waterCol,foamCol) {
const wCol=waterCol||"rgba(24, 128, 168, 0.44)";
const fCol=foamCol||"rgba(215, 250, 255, 0.86)";
const pulse=Math.sin(t*3.6)*1.4;
ctx.save();
// Soft submerged water pool shadow under swimmer
ctx.fillStyle=wCol;
if (pose==="side90") {
ctx.beginPath();ctx.ellipse(-1,5,19 + pulse*0.6,6.8,0,0,Math.PI*2);ctx.fill();
} else if (pose==="front45"||pose==="back135") {
ctx.beginPath();ctx.ellipse(-1,5,16.5 + pulse*0.5,6.8,pose==="front45"?0.28 :-0.28,0,Math.PI*2);ctx.fill();
} else {
ctx.beginPath();ctx.ellipse(0,5,15.5 + pulse*0.5,7.2,0,0,Math.PI*2);ctx.fill();
}

// Expanding concentric ripple ring when treading OR directional V-wake when swimming!
ctx.strokeStyle=fCol;
ctx.lineCap="round";
if (!isMoving) {
const rWave=((t*9.5) % 9);
ctx.globalAlpha=Math.max(0.15,0.75 - rWave*0.07);
ctx.lineWidth=1.35;
ctx.beginPath();ctx.ellipse(0,5.5,12 + rWave,4.6 + rWave*0.35,0,0,Math.PI*2);ctx.stroke();
} else {
// V-Wake trailing behind swim direction (in mirrored space, facing +X for right/45/135)
ctx.globalAlpha=0.72;ctx.lineWidth=1.5;
const wLag=Math.sin(swimPhase*2)*1.6;
if (pose==="side90") {
// Trailing V-wake to the left (-X) + vigorous flutter-kick splash bubbles!
ctx.beginPath();
ctx.moveTo(8,2.5);ctx.quadraticCurveTo(-5,-2.5 + wLag*0.4,-22,-4.5 + wLag);
ctx.moveTo(8,8.5);ctx.quadraticCurveTo(-5,13.0 - wLag*0.4,-22,14.5 - wLag);
ctx.stroke();
// Flutter-kick white foam bursts at feet (-15..-21)
ctx.fillStyle=fCol;
for (let k=0;k<4;k++) {
const ph=swimPhase*2.0 + k*1.6;
const bx=-14 - k*2.3 + Math.cos(ph)*1.6;
const by=4.5 + Math.sin(ph)*3.2;
ctx.globalAlpha=0.55 + Math.abs(Math.sin(ph))*0.4;
ctx.beginPath();ctx.arc(bx,by,1.7 + (k===0?0.7 :0),0,Math.PI*2);ctx.fill();
}
} else if (pose==="front45") {
// Swimming down-right (+X, +Y) -> wake trails up-left (-X, -Y)
ctx.beginPath();
ctx.moveTo(7,6);ctx.quadraticCurveTo(-6,2,-18,-6 + wLag);
ctx.moveTo(2,10);ctx.quadraticCurveTo(-9,9,-19,2 - wLag);
ctx.stroke();
ctx.fillStyle=fCol;
for (let k=0;k<3;k++) {
const ph=swimPhase*2.0 + k*2.1;
ctx.globalAlpha=0.65;
ctx.beginPath();ctx.arc(-11 - k*2.5,-1 - k*1.8 + Math.sin(ph)*2.2,1.8,0,Math.PI*2);ctx.fill();
}
} else if (pose==="back135") {
// Swimming up-right (+X, -Y) -> wake trails down-left (-X, +Y)
ctx.beginPath();
ctx.moveTo(6,1);ctx.quadraticCurveTo(-6,5,-18,12 + wLag);
ctx.moveTo(1,7);ctx.quadraticCurveTo(-8,12,-16,17 - wLag);
ctx.stroke();
ctx.fillStyle=fCol;
for (let k=0;k<3;k++) {
const ph=swimPhase*2.0 + k*2.1;
ctx.globalAlpha=0.68;
ctx.beginPath();ctx.arc(-11 - k*2.4,9 + k*2.1 + Math.sin(ph)*2.2,1.9,0,Math.PI*2);ctx.fill();
}
} else if (pose==="front") {
// Swimming down (+Y) -> V-wake fans upward (-Y) behind shoulders!
ctx.beginPath();
ctx.moveTo(-7,5);ctx.quadraticCurveTo(-13,-1,-17,-8 + wLag);
ctx.moveTo(7,5);ctx.quadraticCurveTo(13,-1,17,-8 - wLag);
ctx.stroke();
ctx.fillStyle=fCol;
for (let k=0;k<3;k++) {
const ph=swimPhase*2.0 + k*2.0;
ctx.globalAlpha=0.58;
ctx.beginPath();ctx.arc((k - 1)*4.5,-6 - Math.abs(Math.sin(ph))*3.5,1.6,0,Math.PI*2);ctx.fill();
}
} else {
// back (up, -Y): V-wake trails downward (+Y) + dual flutter-kick foam!
ctx.beginPath();
ctx.moveTo(-6,4);ctx.quadraticCurveTo(-11,11,-15,18 + wLag);
ctx.moveTo(6,4);ctx.quadraticCurveTo(11,11,15,18 - wLag);
ctx.stroke();
ctx.fillStyle=fCol;
for (let k=0;k<4;k++) {
const ph=swimPhase*2.0 + k*1.55;
const side=(k % 2===0)? -3.5 :3.5;
ctx.globalAlpha=0.65 + Math.abs(Math.sin(ph))*0.3;
ctx.beginPath();ctx.arc(side + Math.cos(ph)*1.5,12 + k*1.9 + Math.sin(ph)*1.8,1.9,0,Math.PI*2);ctx.fill();
}
}
}
ctx.restore();
}

function _drawSwimWaterFront(ctx,pose,isMoving,swimPhase,t,waterCol,foamCol) {
const wCol=waterCol||"rgba(20, 114, 152, 0.54)";
const fCol=foamCol||"rgba(225, 252, 255, 0.90)";
const wy=5.2 + Math.sin(t*3.2)*0.7;
const span=pose==="side90"?16.5 :(pose==="front45"||pose==="back135"?15.0 :13.5);
ctx.save();
// Translucent water veil covering lower submerged body (gives crisp submerged illusion!)
ctx.fillStyle=wCol;
ctx.beginPath();
ctx.moveTo(-span,wy);
ctx.quadraticCurveTo(-span*0.45,wy - 2.0 + Math.sin(t*5.5)*0.8,0,wy + 0.4);
ctx.quadraticCurveTo(span*0.45,wy + 2.4 - Math.sin(t*5.5)*0.8,span,wy);
ctx.quadraticCurveTo(span*0.65,wy + 7.2,0,wy + 8.0);
ctx.quadraticCurveTo(-span*0.65,wy + 7.2,-span,wy);
ctx.closePath();
ctx.fill();

// Crisp sunlit white foam waterline across chest/shoulders
ctx.strokeStyle=fCol;ctx.lineWidth=1.75;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(-span + 1.2,wy + 0.2);
ctx.quadraticCurveTo(-span*0.45,wy - 1.9 + Math.sin(t*6.0)*0.9,0,wy + 0.5);
ctx.quadraticCurveTo(span*0.45,wy + 2.3 - Math.sin(t*6.0)*0.9,span - 1.2,wy + 0.2);
ctx.stroke();

// Secondary broken crest shimmer
ctx.globalAlpha=0.62;ctx.lineWidth=1.1;
ctx.beginPath();
ctx.moveTo(-span*0.72,wy + 3.8);
ctx.quadraticCurveTo(0,wy + 5.6 + Math.cos(t*5.0)*0.7,span*0.72,wy + 3.8);
ctx.stroke();

// Active hand-stroke splash droplets when swimming!
if (isMoving) {
ctx.fillStyle="#ffffff";
const spA=Math.abs(Math.sin(swimPhase));
const spB=Math.abs(Math.cos(swimPhase));
ctx.globalAlpha=0.55 + spA*0.42;
ctx.beginPath();
ctx.arc(pose==="side90"?9 : -8.5,wy - 1.2 - spA*3.2,1.45,0,Math.PI*2);
ctx.arc(pose==="side90"?5 :8.5,wy - 0.8 - spB*3.2,1.3,0,Math.PI*2);
ctx.fill();
}
ctx.restore();
}
global.CharacterArtRenderer={
OCTANT_FACINGS,
FACING_ANGLES,
facingFromVector,
angleFromFacing,
_INTERNAL:{OCTANT_FACINGS,FACING_ANGLES,facingFromVector,angleFromFacing,_resolvePose,_hexToRgb,_shade,_roundRect,_inferArchetype,_drawBackArtifacts,_drawForegroundArtifacts,_drawBootLeg,_drawCrownOrHelm,_drawFlowingHairSheet,_drawSleeveArt,_drawFlightBackFX,_drawFlightUnderFX,_drawSwimWaterBack,_drawSwimWaterFront}
};
})(window);

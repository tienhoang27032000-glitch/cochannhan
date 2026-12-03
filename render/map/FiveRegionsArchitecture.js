(function (global) {
"use strict";

const ARCH_PALETTES={
southern_mountain:{
plaza:"#2f3a2b",plazaSub:"#263023",plazaTrim:"#4cd964",wall:"#3d473b",wallTop:"#62735f",
roofA:"#1b5e3c",roofB:"#2e8c58",wallFill:"#5c4028",trim:"#ffd700",lantern:"#ffb84d",stallA:"#2e8c58",stallB:"#f0e6d2"
},
western_desert:{
plaza:"#8c6f3e",plazaSub:"#785d32",plazaTrim:"#ffd700",wall:"#9c7442",wallTop:"#cfa265",
roofA:"#c99342",roofB:"#f0c778",wallFill:"#ba8f56",trim:"#ffd700",lantern:"#ff7b29",stallA:"#c0392b",stallB:"#f5deb3"
},
central_imperial:{
plaza:"#2f4240",plazaSub:"#253634",plazaTrim:"#7ef7f0",wall:"#4d6161",wallTop:"#829e9e",
roofA:"#1b4f72",roofB:"#3498db",wallFill:"#dfd8cc",trim:"#ffd700",lantern:"#ff5733",stallA:"#2980b9",stallB:"#fff5e6"
},
northern_steppe:{
plaza:"#45402b",plazaSub:"#363220",plazaTrim:"#ffd700",wall:"#594833",wallTop:"#876e50",
roofA:"#d4a017",roofB:"#f7d469",wallFill:"#ede5d5",trim:"#c0392b",lantern:"#ff9f43",stallA:"#c0392b",stallB:"#f7d469"
},
eastern_sea:{
plaza:"#2d414a",plazaSub:"#23343c",plazaTrim:"#4ce6ff",wall:"#3b5666",wallTop:"#61889e",
roofA:"#16697a",roofB:"#48a9a6",wallFill:"#e0d6c8",trim:"#ffd700",lantern:"#7ef7f0",stallA:"#16a085",stallB:"#f0f8ff"
}
};

function _drawGatehouse(ctx,x,y,pal,isVertical,isDesert) {
ctx.save();
ctx.translate(x,y);
// Twin stone bastions flanking the road
const span=54;
for (const side of [-1,1]) {
const bx=isVertical?0 :side*span;
const by=isVertical?side*span :0;
ctx.fillStyle="rgba(0,0,0,0.4)";ctx.fillRect(bx - 16,by - 14,36,36);
ctx.fillStyle=pal.wall;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.8;
ctx.fillRect(bx - 18,by - 18,36,36);ctx.strokeRect(bx - 18,by - 18,36,36);
ctx.fillStyle=pal.wallTop;ctx.fillRect(bx - 14,by - 14,28,28);
// Gate lantern
const gl=ctx.createRadialGradient(bx,by,2,bx,by,18);
gl.addColorStop(0,pal.lantern);gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(bx,by,18,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#fff8dc";ctx.beginPath();ctx.arc(bx,by,3.8,0,Math.PI*2);ctx.fill();
}
// Overhead Gate Arch / Roof spanning across road
if (!isVertical) {
ctx.fillStyle=pal.roofA;ctx.strokeStyle=pal.trim;ctx.lineWidth=2.0;
if (isDesert) {
ctx.fillRect(-span - 14,-22,span*2 + 28,24);ctx.strokeRect(-span - 14,-22,span*2 + 28,24);
ctx.fillStyle=pal.roofB;ctx.beginPath();ctx.arc(0,-22,22,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
} else {
ctx.beginPath();ctx.moveTo(-span - 22,-6);ctx.quadraticCurveTo(0,-38,span + 22,-6);ctx.quadraticCurveTo(0,-16,-span - 22,-6);ctx.closePath();ctx.fill();ctx.stroke();
}
}
ctx.restore();
}

function renderSettlementGround(ctx,st,t,ox=0,oy=0) {
const pal=ARCH_PALETTES[st.archStyle]||ARCH_PALETTES.southern_mountain;
const cx=st.x - ox;const cy=st.y - oy;const R=st.radius;

ctx.save();
ctx.translate(cx,cy);

// 1. Expansive Settlement Ground Footprint
const pg=ctx.createRadialGradient(0,0,R*0.18,0,0,R);
pg.addColorStop(0,pal.plaza);
pg.addColorStop(0.84,pal.plazaSub);
pg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=pg;
ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.fill();

// 2. Ring Boulevard + Grand Cross-Axis Paved Avenues
const roadW=st.isTown?120 :82;
if (st.isTown) {
const ringR=R*0.58;
ctx.strokeStyle=pal.plaza;ctx.lineWidth=52;
ctx.beginPath();ctx.arc(0,0,ringR,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="rgba(255,235,180,0.18)";ctx.lineWidth=2;
ctx.beginPath();ctx.arc(0,0,ringR - 26,0,Math.PI*2);ctx.stroke();
ctx.beginPath();ctx.arc(0,0,ringR + 26,0,Math.PI*2);ctx.stroke();
}
ctx.fillStyle=pal.plaza;
ctx.fillRect(-R*0.95,-roadW*0.5,R*1.90,roadW);
ctx.fillRect(-roadW*0.5,-R*0.95,roadW,R*1.90);
ctx.strokeStyle="rgba(255,235,180,0.22)";ctx.lineWidth=2;
ctx.strokeRect(-R*0.92,-roadW*0.5,R*1.84,roadW);
ctx.strokeRect(-roadW*0.5,-R*0.92,roadW,R*1.84);

// Avenue streetlamps along the 4 cardinal boulevards!
const lampStep=st.isTown?210 :185;
for (let d=st.isTown?270 :180;d<R - 110;d+=lampStep) {
for (const [lx,ly] of [[d,-roadW*0.54],[d,roadW*0.54],[-d,-roadW*0.54],[-d,roadW*0.54],[-roadW*0.54,d],[roadW*0.54,d],[-roadW*0.54,-d],[roadW*0.54,-d]]) {
ctx.fillStyle=pal.lantern;ctx.globalAlpha=0.25;
ctx.beginPath();ctx.arc(lx,ly,14,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=0.95;ctx.fillStyle="#fff5d6";
ctx.beginPath();ctx.arc(lx,ly,3.2,0,Math.PI*2);ctx.fill();
}
}
ctx.globalAlpha=1;

// 3. Grand Central Paved Plaza Mandala
const plR=st.isTown?235 :152;
ctx.fillStyle=pal.plaza;
ctx.beginPath();ctx.arc(0,0,plR,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=pal.plazaTrim;ctx.globalAlpha=0.52;ctx.lineWidth=3.2;
ctx.beginPath();ctx.arc(0,0,plR,0,Math.PI*2);ctx.stroke();
ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(0,0,plR*0.65,0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=1;

// 4. Fortified Town Walls (Square Fortress with 4 Grand Gates + 12 Watchtowers!) OR Village Perimeter!
if (st.isTown) {
const wR=Math.round(R*0.86);
const gateGap=64;
ctx.strokeStyle="rgba(0,0,0,0.45)";ctx.lineWidth=34;ctx.lineCap="square";
ctx.beginPath();
ctx.moveTo(-wR,-wR);ctx.lineTo(-gateGap,-wR);ctx.moveTo(gateGap,-wR);ctx.lineTo(wR,-wR);
ctx.moveTo(-wR,wR);ctx.lineTo(-gateGap,wR);ctx.moveTo(gateGap,wR);ctx.lineTo(wR,wR);
ctx.moveTo(-wR,-wR);ctx.lineTo(-wR,-gateGap);ctx.moveTo(-wR,gateGap);ctx.lineTo(-wR,wR);
ctx.moveTo(wR,-wR);ctx.lineTo(wR,-gateGap);ctx.moveTo(wR,gateGap);ctx.lineTo(wR,wR);
ctx.stroke();

ctx.strokeStyle=pal.wall;ctx.lineWidth=26;ctx.stroke();
ctx.strokeStyle=pal.wallTop;ctx.lineWidth=12;ctx.stroke();

const isDesert=(st.archStyle==="western_desert");
// 4 Cardinal Gatehouses!
_drawGatehouse(ctx,0,-wR,pal,false,isDesert);
_drawGatehouse(ctx,0,wR,pal,false,isDesert);
_drawGatehouse(ctx,-wR,0,pal,true,isDesert);
_drawGatehouse(ctx,wR,0,pal,true,isDesert);

// 4 Giant Corner Watchtowers + 8 Mid-Wall Bastions!
const corners=[[-wR,-wR],[wR,-wR],[-wR,wR],[wR,wR]];
for (const [tx,ty] of corners) {
ctx.fillStyle=pal.wall;ctx.strokeStyle=pal.trim;ctx.lineWidth=2.2;
ctx.fillRect(tx - 28,ty - 28,56,56);ctx.strokeRect(tx - 28,ty - 28,56,56);
ctx.fillStyle=pal.roofA;
if (isDesert) {
ctx.beginPath();ctx.arc(tx,ty - 4,22,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle=pal.roofB;ctx.beginPath();ctx.arc(tx - 4,ty - 8,10,0,Math.PI*2);ctx.fill();
} else {
ctx.beginPath();ctx.moveTo(tx - 34,ty - 8);ctx.lineTo(tx,ty - 42);ctx.lineTo(tx + 34,ty - 8);ctx.closePath();ctx.fill();ctx.stroke();
}
}
const midOff=Math.round(wR*0.52);
for (const [mx,my] of [[-midOff,-wR],[midOff,-wR],[-midOff,wR],[midOff,wR],[-wR,-midOff],[-wR,midOff],[wR,-midOff],[wR,midOff]]) {
ctx.fillStyle=pal.wallTop;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.5;
ctx.fillRect(mx - 14,my - 14,28,28);ctx.strokeRect(mx - 14,my - 14,28,28);
}
} else {
// Large Village Perimeter Fence & 4 Village Entry Archways!
const fR=R - 55;
ctx.strokeStyle="rgba(130,96,58,0.75)";ctx.lineWidth=6;
for (let k=0;k<4;k++) {
const a0=k*Math.PI*0.5 + 0.14;
const a1=(k + 1)*Math.PI*0.5 - 0.14;
ctx.beginPath();ctx.arc(0,0,fR,a0,a1);ctx.stroke();
}
// 4 Warm Village Entry Lantern Pillars
for (const [gx,gy] of [[0,-fR],[0,fR],[-fR,0],[fR,0]]) {
ctx.fillStyle=pal.wall;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.5;
ctx.fillRect(gx - 38,gy - 8,12,16);ctx.strokeRect(gx - 38,gy - 8,12,16);
ctx.fillRect(gx + 26,gy - 8,12,16);ctx.strokeRect(gx + 26,gy - 8,12,16);
ctx.fillStyle=pal.lantern;ctx.beginPath();ctx.arc(gx - 32,gy - 10,5,0,Math.PI*2);ctx.arc(gx + 32,gy - 10,5,0,Math.PI*2);ctx.fill();
}
}

ctx.restore();
}

function renderBuilding25D(ctx,b,archStyle,t,ox=0,oy=0) {
const pal=ARCH_PALETTES[archStyle]||ARCH_PALETTES.southern_mountain;
const w=b.w||92;const h=b.h||70;
const hw=w*0.5;const hh=h*0.5;

ctx.save();
ctx.translate(b.x - ox,b.y - oy);

// Grounded contact shadow
ctx.fillStyle="rgba(0,0,0,0.40)";
ctx.beginPath();ctx.ellipse(6,hh*0.44,hw + 12,hh*0.52,0,0,Math.PI*2);ctx.fill();

// Market Stall (Colorful Striped Awning + Display Goods!)
if (b.kind==="stall") {
ctx.fillStyle="#543822";ctx.strokeStyle="#241509";ctx.lineWidth=1.6;
ctx.fillRect(-hw*0.85,0,w*0.85,hh*0.42);ctx.strokeRect(-hw*0.85,0,w*0.85,hh*0.42);
// Colorful wares on table
for (const [gx,col] of [[-hw*0.5,"#7ef7c4"],[-hw*0.15,"#ffd700"],[hw*0.2,"#ff85a2"],[hw*0.5,"#4ce6ff"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.arc(gx,hh*0.18,5.5,0,Math.PI*2);ctx.fill();
}
// Wooden posts & striped fabric canopy!
ctx.fillStyle="#472d18";ctx.fillRect(-hw*0.82,-hh*0.58,5,hh*0.75);ctx.fillRect(hw*0.82 - 5,-hh*0.58,5,hh*0.75);
const stripes=6;const sw=(w*0.96)/stripes;
for (let i=0;i<stripes;i++) {
ctx.fillStyle=(i % 2===0)?pal.stallA :pal.stallB;
ctx.fillRect(-hw*0.96 + i*sw,-hh*0.78,sw + 0.5,hh*0.55);
}
ctx.strokeStyle=pal.trim;ctx.lineWidth=1.5;
ctx.strokeRect(-hw*0.96,-hh*0.78,w*0.96,hh*0.55);
} else if (archStyle==="northern_steppe") {
// Grand Nomadic Golden Yurt / War Pavilion Tent!
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#5c462b";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,6,hw*0.92,hh*0.56,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillRect(-hw*0.92,-hh*0.38,w*0.92,hh*0.48);
ctx.strokeStyle=pal.trim;ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(-hw*0.92,-hh*0.04);ctx.lineTo(hw*0.92,-hh*0.04);ctx.stroke();
ctx.fillStyle="#4a1e14";ctx.fillRect(-10,-4,20,20);ctx.strokeStyle="#ffd700";ctx.lineWidth=1.4;ctx.strokeRect(-10,-4,20,20);
const rg=ctx.createLinearGradient(0,-hh*1.25,0,-hh*0.2);
rg.addColorStop(0,pal.roofB);rg.addColorStop(1,pal.roofA);
ctx.fillStyle=rg;ctx.strokeStyle="#6e4a0a";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-hw*1.05,-hh*0.30);ctx.quadraticCurveTo(0,-hh*1.32,hw*1.05,-hh*0.30);ctx.quadraticCurveTo(0,-hh*0.04,-hw*1.05,-hh*0.30);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-hh*1.0);ctx.lineTo(0,-hh*1.42);ctx.stroke();
ctx.fillStyle="#e03e3e";ctx.beginPath();ctx.moveTo(0,-hh*1.40);ctx.lineTo(20,-hh*1.30);ctx.lineTo(0,-hh*1.18);ctx.closePath();ctx.fill();
} else if (archStyle==="western_desert") {
// Grand Desert Adobe Sandstone Mansion with Twin Parapets, Arched Door & Golden Dome!
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#4d3519";ctx.lineWidth=2.0;
ctx.fillRect(-hw,-hh*0.56,w,hh*1.16);ctx.strokeRect(-hw,-hh*0.56,w,hh*1.16);
// Crenellated sandstone parapet roof edge
ctx.fillStyle=pal.wallTop;ctx.fillRect(-hw - 3,-hh*0.68,w + 6,9);ctx.strokeRect(-hw - 3,-hh*0.68,w + 6,9);
// Warm arched windows & shadowed doorway
ctx.fillStyle="#ffeaa7";
ctx.beginPath();ctx.arc(-hw*0.52,-hh*0.1,7,Math.PI,0);ctx.lineTo(-hw*0.52 + 7,hh*0.1);ctx.lineTo(-hw*0.52 - 7,hh*0.1);ctx.closePath();ctx.fill();
ctx.beginPath();ctx.arc(hw*0.52,-hh*0.1,7,Math.PI,0);ctx.lineTo(hw*0.52 + 7,hh*0.1);ctx.lineTo(hw*0.52 - 7,hh*0.1);ctx.closePath();ctx.fill();
ctx.fillStyle="#241509";
ctx.beginPath();ctx.arc(0,4,11,Math.PI,0);ctx.lineTo(11,hh*0.6);ctx.lineTo(-11,hh*0.6);ctx.closePath();ctx.fill();
// Sculpted Golden-Sandstone Dome
const domeR=Math.max(12,hw*0.54);
const dg=ctx.createRadialGradient(-domeR*0.2,-hh*0.7 - domeR*0.4,3,0,-hh*0.65,domeR*1.2);
dg.addColorStop(0,"#fff2c6");dg.addColorStop(0.55,pal.roofB);dg.addColorStop(1,pal.roofA);
ctx.fillStyle=dg;ctx.strokeStyle="#6e4b1f";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,-hh*0.65,domeR,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-hh*0.65 - domeR - 3,4,0,Math.PI*2);ctx.fill();
} else {
// Grand Classical Xianxia 1- or 2-Story Curved-Eave Hall / Pavilion!
const isGrand=(b.kind==="hall"||b.kind==="inn"||b.kind==="guild"||b.kind==="alchemy");
if (archStyle==="southern_mountain"||archStyle==="eastern_sea") {
ctx.fillStyle="#3d2716";
for (const px of [-hw + 8,-hw*0.33,hw*0.33,hw - 8]) ctx.fillRect(px - 3,hh*0.36,6,13);
}
// Ground Floor Walls + Timber Pillars
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#1f1a15";ctx.lineWidth=1.8;
ctx.fillRect(-hw*0.88,-hh*0.44,w*0.88,hh*0.94);ctx.strokeRect(-hw*0.88,-hh*0.44,w*0.88,hh*0.94);
ctx.fillStyle="#59281a";
for (const px of [-hw*0.84,-hw*0.32,hw*0.32,hw*0.84]) ctx.fillRect(px - 2.5,-hh*0.44,5,hh*0.94);
ctx.fillStyle="#ffeaa7";ctx.fillRect(-hw*0.68,-hh*0.18,14,14);ctx.fillRect(hw*0.68 - 14,-hh*0.18,14,14);
ctx.fillStyle="#2e1810";ctx.fillRect(-10,-hh*0.16,20,hh*0.66);

// Main Curved Roof
const rg=ctx.createLinearGradient(0,-hh*1.16,0,-hh*0.34);
rg.addColorStop(0,pal.roofB);rg.addColorStop(1,pal.roofA);
ctx.fillStyle=rg;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.8;ctx.lineJoin="round";
ctx.beginPath();
ctx.moveTo(-hw*1.18,-hh*0.34);
ctx.quadraticCurveTo(-hw*0.55,-hh*0.90,0,-hh*1.14);
ctx.quadraticCurveTo(hw*0.55,-hh*0.90,hw*1.18,-hh*0.34);
ctx.quadraticCurveTo(0,-hh*0.50,-hw*1.18,-hh*0.34);
ctx.closePath();ctx.fill();ctx.stroke();

// Second Story Tier for Grand Landmark Buildings (Trấn Phủ, Tửu Lâu, Thương Hội, Đan Phường)!
if (isGrand) {
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#1f1a15";ctx.lineWidth=1.5;
ctx.fillRect(-hw*0.52,-hh*1.10,w*0.52,hh*0.38);ctx.strokeRect(-hw*0.52,-hh*1.10,w*0.52,hh*0.38);
ctx.fillStyle=rg;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.8;
ctx.beginPath();
ctx.moveTo(-hw*0.76,-hh*1.04);
ctx.quadraticCurveTo(-hw*0.32,-hh*1.46,0,-hh*1.62);
ctx.quadraticCurveTo(hw*0.32,-hh*1.46,hw*0.76,-hh*1.04);
ctx.quadraticCurveTo(0,-hh*1.16,-hw*0.76,-hh*1.04);
ctx.closePath();ctx.fill();ctx.stroke();
}
}

// Hanging Lanterns & Crisp Signboards for Special Buildings
const signMap={
inn:"🏮 Tửu Lâu • Quán Trọ",
hall:"🏛️ Trấn Phủ Đại Điện",
guild:"⚖️ Thương Hội Cổ Các",
alchemy:"⚗️ Luyện Đan Phường",
shop:"🪲 Tiệm Cổ Tài",
forge:"🔨 Lò Rèn Khí Cụ"
};
if (signMap[b.kind]) {
const lx=hw*0.76;const ly=-hh*0.20 + Math.sin(t*3 + b.seed)*1.8;
const lg=ctx.createRadialGradient(lx,ly,1,lx,ly,16);
lg.addColorStop(0,pal.lantern);lg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=lg;ctx.beginPath();ctx.arc(lx,ly,16,0,Math.PI*2);ctx.fill();
ctx.fillStyle=pal.lantern;ctx.beginPath();ctx.ellipse(lx,ly,4.5,5.8,0,0,Math.PI*2);ctx.fill();

const isGrand=(b.kind==="hall"||b.kind==="inn"||b.kind==="guild"||b.kind==="alchemy");
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(signMap[b.kind],0,isGrand? -hh*1.74 : -hh*1.32);
}

ctx.restore();
}

function renderCenterLandmark(ctx,st,t,ox=0,oy=0) {
const pal=ARCH_PALETTES[st.archStyle]||ARCH_PALETTES.southern_mountain;
ctx.save();
ctx.translate(st.x - ox,st.y - oy);

if (st.isTown) {
// GRAND 3-TIER IMPERIAL PAGODA / DESERT CITADEL TOWER AT TOWN PLAZA!
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.beginPath();ctx.ellipse(0,38,94,38,0,0,Math.PI*2);ctx.fill();
// Octagonal Carved Jade/Sandstone Pedestal
ctx.fillStyle=pal.wall;ctx.strokeStyle=pal.trim;ctx.lineWidth=2.6;
ctx.beginPath();ctx.ellipse(0,22,86,36,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle=pal.wallTop;
ctx.beginPath();ctx.ellipse(0,12,68,28,0,0,Math.PI*2);ctx.fill();ctx.stroke();

if (st.archStyle==="western_desert") {
// Golden Desert Mirage Spire & Dome Citadel!
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#4d3519";ctx.lineWidth=2.2;
ctx.fillRect(-52,-48,104,60);ctx.strokeRect(-52,-48,104,60);
ctx.fillRect(-34,-94,68,46);ctx.strokeRect(-34,-94,68,46);
const dg=ctx.createRadialGradient(-8,-122,4,0,-100,44);
dg.addColorStop(0,"#fff5cc");dg.addColorStop(0.55,"#f0c778");dg.addColorStop(1,"#b87c24");
ctx.fillStyle=dg;ctx.strokeStyle="#ffd700";ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,-94,38,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-136,7,0,Math.PI*2);ctx.fill();
} else {
// 3-Tier Xianxia Curved-Eave Grand Pagoda!
const tiers=[
{y:-34,w:92,h:46,col:pal.roofA},
{y:-78,w:68,h:40,col:pal.roofB},
{y:-118,w:46,h:34,col:pal.roofA}
];
for (const tr of tiers) {
ctx.fillStyle=pal.wallFill;ctx.strokeStyle="#241a12";ctx.lineWidth=1.6;
ctx.fillRect(-tr.w*0.55,tr.y,tr.w*1.1,tr.h);ctx.strokeRect(-tr.w*0.55,tr.y,tr.w*1.1,tr.h);
ctx.fillStyle=tr.col;ctx.strokeStyle=pal.trim;ctx.lineWidth=2.0;
ctx.beginPath();
ctx.moveTo(-tr.w*0.95,tr.y + 6);
ctx.quadraticCurveTo(0,tr.y - 34,tr.w*0.95,tr.y + 6);
ctx.quadraticCurveTo(0,tr.y - 8,-tr.w*0.95,tr.y + 6);
ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-152,7,0,Math.PI*2);ctx.fill();
}
} else {
// LARGE VILLAGE CENTRAL PAVILION + SPIRIT WELL!
ctx.fillStyle="rgba(0,0,0,0.38)";ctx.beginPath();ctx.ellipse(0,22,56,24,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle=pal.wallTop;ctx.strokeStyle=pal.trim;ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,10,46,24,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#157a99";ctx.beginPath();ctx.ellipse(0,6,28,15,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#543822";
for (const px of [-36,-14,14,36]) ctx.fillRect(px - 3,-38,6,46);
ctx.fillStyle=pal.roofA;ctx.strokeStyle=pal.trim;ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-54,-32);ctx.quadraticCurveTo(0,-72,54,-32);ctx.quadraticCurveTo(0,-44,-54,-32);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-66,5,0,Math.PI*2);ctx.fill();
}

// Crisp Grand Signboard
ctx.font=st.isTown?"bold 16px Georgia" :"bold 13.5px Georgia";
ctx.textAlign="center";
const label=st.isTown?`🏯 ${st.name}` :`🏘️ ${st.name}`;
const tw=ctx.measureText(label).width + 22;
const labelY=st.isTown? -176 : -88;
ctx.fillStyle="rgba(8,12,20,0.88)";
ctx.fillRect(-tw*0.5,labelY - 15,tw,24);
ctx.strokeStyle=st.isTown?"#ffd700" :pal.plazaTrim;ctx.lineWidth=1.6;
ctx.strokeRect(-tw*0.5,labelY - 15,tw,24);
ctx.fillStyle=st.isTown?"#ffd700" :"#e6f5ec";
ctx.fillText(label,0,labelY + 2);

ctx.restore();
}

global.FiveRegionsArchitecture={
ARCH_PALETTES,
renderSettlementGround,
renderBuilding25D,
renderCenterLandmark
};
})(window);

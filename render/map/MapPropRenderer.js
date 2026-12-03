(function (global) {
"use strict";
function renderProp(ctx,dx,dy,type,t=0) {
ctx.save();
ctx.translate(dx,dy);

// Grounded contact shadow (scaled per prop size)
const bigShadow=(type==="ancient_banyan"||type==="weeping_willow"||type==="peach_blossom_tree"||type==="crimson_maple"||type==="spirit_cypress"||type==="golden_ginkgo"||type==="wisteria_tree"||type==="plum_blossom_tree"||type==="spirit_osmanthus"||type==="jade_parasol_tree"||type==="blood_coral_tree"||type==="boulder_group"||type==="jade_vein_rock"||type==="spirit_stone_arch"||type==="sandstone_spire"||type==="desert_ruin_arch"||type==="ruined_wall_seg"||type==="giant_mushroom_tree"||type==="crystal_tree"||type==="bone_rib_arch");
ctx.fillStyle="rgba(0,0,0,0.36)";
ctx.beginPath();ctx.ellipse(3,5,bigShadow?22 :13,bigShadow?9 :5.5,0,0,Math.PI*2);ctx.fill();
if (!global.MapArtRenderer|| !global.MapArtRenderer._renderPropBatchA(ctx,type,t)) {
switch (type) {
case "stone_lantern":{
const g=ctx.createRadialGradient(0,-20,2,0,-20,26);
g.addColorStop(0,"rgba(255,215,95,0.48)");g.addColorStop(1,"rgba(255,180,50,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-20,26,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#524b42";ctx.strokeStyle="#24201c";ctx.lineWidth=1.2;
ctx.fillRect(-8,0,16,5);ctx.fillRect(-4,-16,8,16);
ctx.fillStyle="#ffeaa7";ctx.fillRect(-5,-24,10,8);ctx.strokeRect(-6,-25,12,10);
ctx.fillStyle="#3d3730";ctx.beginPath();ctx.moveTo(-12,-24);ctx.lineTo(0,-33);ctx.lineTo(12,-24);ctx.closePath();ctx.fill();ctx.stroke();
break;
}
case "golden_brazier":{
const g=ctx.createRadialGradient(0,-16,3,0,-16,30);
g.addColorStop(0,"rgba(255,130,45,0.52)");g.addColorStop(1,"rgba(255,90,20,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-16,30,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#8a6c34";ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(-7,-3);ctx.lineTo(-9,5);ctx.moveTo(7,-3);ctx.lineTo(9,5);ctx.moveTo(0,-2);ctx.lineTo(0,6);ctx.stroke();
const bg=ctx.createLinearGradient(-12,-14,12,0);
bg.addColorStop(0,"#59411b");bg.addColorStop(0.5,"#d4af37");bg.addColorStop(1,"#3b2a10");
ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(0,-8,12,7.5,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;ctx.stroke();
ctx.fillStyle="#ff5733";ctx.beginPath();ctx.moveTo(-6,-10);ctx.quadraticCurveTo(0,-28,6,-10);ctx.closePath();ctx.fill();
ctx.fillStyle="#fff2a6";ctx.beginPath();ctx.arc(0,-13,3.5,0,Math.PI*2);ctx.fill();
break;
}
case "jade_pillar":
case "dragon_pillar":{
const isDrag=(type==="dragon_pillar");
ctx.fillStyle="#3d362c";ctx.strokeStyle="#d4af37";ctx.lineWidth=1.4;
ctx.fillRect(-10,-1,20,7);ctx.strokeRect(-10,-1,20,7);
const cg=ctx.createLinearGradient(-7,0,7,0);
if (isDrag) {cg.addColorStop(0,"#5e4414");cg.addColorStop(0.5,"#f0c967");cg.addColorStop(1,"#3b290a");}
else {cg.addColorStop(0,"#0f4d3b");cg.addColorStop(0.5,"#4ee0ad");cg.addColorStop(1,"#0a2e23");}
ctx.fillStyle=cg;ctx.fillRect(-7,-32,14,32);ctx.strokeRect(-7,-32,14,32);
ctx.strokeStyle="#fff2a6";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-6,-6);ctx.bezierCurveTo(6,-13,-6,-21,6,-28);ctx.stroke();
ctx.fillStyle="#d4af37";ctx.fillRect(-10,-36,20,5);
break;
}
case "sword_monument":{
ctx.fillStyle="#3d3c3b";ctx.beginPath();ctx.ellipse(0,3,13,6,0,0,Math.PI*2);ctx.fill();
const sg=ctx.createLinearGradient(-5,-36,5,0);
sg.addColorStop(0,"#ffffff");sg.addColorStop(0.5,"#99a8b5");sg.addColorStop(1,"#3d464f");
ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(5,-28);ctx.lineTo(4,2);ctx.lineTo(-4,2);ctx.lineTo(-5,-28);ctx.closePath();ctx.fill();
ctx.strokeStyle="#1f252b";ctx.lineWidth=1;ctx.stroke();
ctx.fillStyle="#d4af37";ctx.fillRect(-9,-18,18,3.5);
break;
}
case "lava_vent":{
const g=ctx.createRadialGradient(0,-4,3,0,-4,24);
g.addColorStop(0,"rgba(255,115,35,0.65)");g.addColorStop(1,"rgba(255,60,10,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-4,24,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#241614";ctx.strokeStyle="#4d261c";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(-14,5);ctx.lineTo(-9,-10);ctx.lineTo(9,-10);ctx.lineTo(14,5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ff6b35";ctx.beginPath();ctx.ellipse(0,-9,7.5,3.5,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#fff2a6";ctx.beginPath();ctx.ellipse(0,-9,4,1.8,0,0,Math.PI*2);ctx.fill();
break;
}
case "ice_crystal":
case "pink_soul_crystal":{
const isPink=(type==="pink_soul_crystal");
const cHi=isPink?"#ffb8e6" :"#bff0ff";
const cMid=isPink?"#e854b0" :"#4cb5e6";
const cDk=isPink?"#4a123a" :"#123c59";
const gl=ctx.createRadialGradient(0,-14,2,0,-14,24);
gl.addColorStop(0,isPink?"rgba(255,133,213,0.48)" :"rgba(116,234,255,0.48)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-14,24,0,Math.PI*2);ctx.fill();
for (const [ox,h,w,rot] of [[-7,17,5,-0.25],[7,15,4.5,0.28],[0,30,8.5,0]]) {
ctx.save();ctx.translate(ox,2);ctx.rotate(rot);
const cg=ctx.createLinearGradient(-w,-h,w,0);
cg.addColorStop(0,"#ffffff");cg.addColorStop(0.35,cMid);cg.addColorStop(1,cDk);
ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(w,-h*0.28);ctx.lineTo(w*0.65,2);ctx.lineTo(-w*0.65,2);ctx.lineTo(-w,-h*0.28);ctx.closePath();ctx.fill();
ctx.strokeStyle=cHi;ctx.lineWidth=1;ctx.stroke();ctx.restore();
}
break;
}
case "refinement_cauldron":{
const g=ctx.createRadialGradient(0,-16,2,0,-16,26);
g.addColorStop(0,"rgba(76,230,255,0.5)");g.addColorStop(1,"rgba(76,230,255,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-16,26,0,Math.PI*2);ctx.fill();
const cg=ctx.createLinearGradient(-12,-18,12,2);
cg.addColorStop(0,"#1c5c6b");cg.addColorStop(0.5,"#4ce6ff");cg.addColorStop(1,"#0e2f38");
ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(0,-8,12,10,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.6;ctx.stroke();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.ellipse(0,-16,9,4,0,0,Math.PI*2);ctx.fill();
break;
}
case "stone_lotus":
case "lotus_pad":{
ctx.fillStyle="#1f7a4d";ctx.strokeStyle="#5cc995";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(0,0,12,0.2,Math.PI*2 - 0.2);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.stroke();
for (let p=0;p<6;p++) {
const a=(p*Math.PI)/3;
ctx.fillStyle=(p % 2===0)?"#ff85a2" :"#ffc2d4";
ctx.beginPath();ctx.ellipse(Math.cos(a)*5,Math.sin(a)*4 - 2,5,2.6,a,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-2,2.8,0,Math.PI*2);ctx.fill();
break;
}
case "chaos_monolith":{
const g=ctx.createRadialGradient(0,-18,3,0,-18,30);
g.addColorStop(0,"rgba(183,92,255,0.58)");g.addColorStop(1,"rgba(90,20,160,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-18,30,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#11081f";ctx.strokeStyle="#b75cff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(9,-26);ctx.lineTo(7,-4);ctx.lineTo(0,2);ctx.lineTo(-7,-4);ctx.lineTo(-9,-26);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-7,-18);ctx.lineTo(7,-14);ctx.moveTo(-7,-10);ctx.lineTo(7,-22);ctx.stroke();
break;
}

// ==================== 6 NEW HD LIVING XIANXIA TREES (v80) ====================
case "golden_ginkgo":{
// Ngân Hạnh Hoàng Kim — Radiant ancient golden ginkgo tree with fallen golden fan-leaves
ctx.fillStyle="rgba(255,215,64,0.42)";
for (const [px,py] of [[-16,6],[-8,8],[10,7],[17,4],[2,9]]) {ctx.beginPath();ctx.ellipse(px,py,2.8,1.5,px*0.1,0,Math.PI*2);ctx.fill();}
ctx.strokeStyle="#26170b";ctx.lineWidth=9.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(3,-14,-1,-28);ctx.stroke();
ctx.strokeStyle="#5e3e22";ctx.lineWidth=6.2;
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(3,-14,-1,-28);ctx.stroke();
ctx.strokeStyle="#855a34";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(-1,3);ctx.quadraticCurveTo(1.5,-13,-1.5,-25);ctx.stroke();
for (const [cx,cy,rx,ry,col,stk] of [
[-15,-25,13,9.5,"#c47c0e","#633c04"],[15,-25,13,9.5,"#c47c0e","#633c04"],
[0,-32,19,13,"#e8a817","#7a4b06"],[-6,-37,13,9,"#ffd53d","#9e670b"],[7,-34,11.5,8,"#f5bd1f","#8a5608"]
]) {
ctx.fillStyle=col;ctx.strokeStyle=stk;ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
ctx.fillStyle="#fff3a8";
for (const [hx,hy,r] of [[-9,-39,2.6],[2,-41,2.4],[10,-35,2.2],[-15,-28,1.8]]) {ctx.beginPath();ctx.arc(hx,hy,r,0,Math.PI*2);ctx.fill();}
break;
}
case "wisteria_tree":{
// Tử Đằng Cổ Thụ — Gnarled ancient violet wisteria with cascading lavender blossom curtains
ctx.fillStyle="rgba(196,138,255,0.34)";
for (const [px,py] of [[-14,6],[12,7],[0,9]]) {ctx.beginPath();ctx.arc(px,py,2.2,0,Math.PI*2);ctx.fill();}
ctx.strokeStyle="#241521";ctx.lineWidth=8.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-5,-14,2,-28);ctx.stroke();
ctx.strokeStyle="#4d3247";ctx.lineWidth=5.6;
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-5,-14,2,-28);ctx.stroke();
// Cascading lavender-violet blossom tassels!
for (const [tx,ty,len,col] of [[-17,-22,19,"#9b59b6"],[-11,-24,22,"#c278ff"],[-4,-25,18,"#e0aaff"],[5,-24,21,"#c278ff"],[12,-23,20,"#9b59b6"],[18,-21,16,"#d29eff"]]) {
ctx.strokeStyle=col;ctx.lineWidth=3.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo(tx + 1.5,ty + len*0.5,tx,ty + len);ctx.stroke();
ctx.fillStyle="#f3d9ff";ctx.beginPath();ctx.arc(tx,ty + len,1.9,0,Math.PI*2);ctx.fill();
}
for (const [cx,cy,rx,ry,col,stk] of [[-12,-28,13,9,"#6c3483","#3a154a"],[12,-28,13,9,"#6c3483","#3a154a"],[0,-34,18,11,"#9b59b6","#4a1d5e"],[-3,-37,12,7.5,"#d29eff","#6c3483"]]) {
ctx.fillStyle=col;ctx.strokeStyle=stk;ctx.lineWidth=1.1;
ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
break;
}
case "plum_blossom_tree":{
// Hàn Mai Tuyết Thụ — Ink-black winter plum branches with ruby-crimson plum blossoms & snow dust!
ctx.strokeStyle="#171416";ctx.lineWidth=7.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-8,-10,-2,-23);ctx.quadraticCurveTo(4,-31,14,-35);ctx.stroke();
ctx.lineWidth=3.6;
ctx.beginPath();ctx.moveTo(-3,-15);ctx.quadraticCurveTo(-14,-20,-21,-28);ctx.moveTo(1,-24);ctx.quadraticCurveTo(-6,-33,-12,-39);ctx.moveTo(4,-26);ctx.lineTo(19,-25);ctx.stroke();
// Snow dusting along top of branches
ctx.strokeStyle="rgba(230,248,255,0.75)";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(-19,-28);ctx.quadraticCurveTo(-12,-21,-4,-16);ctx.moveTo(4,-27);ctx.lineTo(18,-26);ctx.stroke();
// Vibrant crimson & rose plum blossom clusters!
for (const [bx,by,r,col] of [
[-19,-29,4.2,"#e02448"],[-13,-23,3.8,"#ff4d6d"],[-11,-39,4.4,"#e02448"],[-4,-34,4.6,"#ff5c8a"],
[5,-35,4.2,"#e02448"],[14,-36,4.5,"#ff4d6d"],[18,-25,4.0,"#ff7597"],[8,-28,3.6,"#ff85a2"],[-7,-27,3.5,"#ff4d6d"]
]) {
ctx.fillStyle=col;ctx.strokeStyle="#6e0e22";ctx.lineWidth=0.8;
ctx.beginPath();ctx.arc(bx,by,r,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffeaa7";ctx.beginPath();ctx.arc(bx,by,1.2,0,Math.PI*2);ctx.fill();
}
break;
}
case "spirit_osmanthus":{
// Quế Hoa Tiên Thụ — Deep jade-green osmanthus canopy sparkling with golden-honey blossom clusters
ctx.strokeStyle="#24160c";ctx.lineWidth=8.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(2,-13,0,-26);ctx.stroke();
ctx.strokeStyle="#4d321c";ctx.lineWidth=5.6;
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(2,-13,0,-26);ctx.stroke();
for (const [cx,cy,rx,ry,col,stk] of [[-14,-24,13,9.5,"#12422c","#072115"],[14,-24,13,9.5,"#12422c","#072115"],[0,-31,18.5,12.5,"#1b5c3d","#0a2b1c"],[-4,-35,12,8,"#247850","#0f3b26"]]) {
ctx.fillStyle=col;ctx.strokeStyle=stk;ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
// Golden-honey osmanthus flower constellations!
for (const [ox,oy] of [[-14,-26],[-8,-34],[-2,-38],[5,-36],[12,-30],[16,-23],[-10,-22],[2,-28],[9,-24]]) {
ctx.fillStyle="#ffb830";ctx.beginPath();ctx.arc(ox,oy,2.6,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#fff5b8";ctx.beginPath();ctx.arc(ox - 0.6,oy - 0.6,1.1,0,Math.PI*2);ctx.fill();
}
break;
}
case "jade_parasol_tree":{
// Ngô Đồng Linh Thụ — Noble Phoenix Parasol tree with smooth emerald-green trunk & broad gold-rimmed canopy
ctx.strokeStyle="#0f3d28";ctx.lineWidth=8;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-30);ctx.stroke();
ctx.strokeStyle="#2f8f5e";ctx.lineWidth=5.2;
ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-30);ctx.stroke();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-1,2);ctx.lineTo(-1,-27);ctx.stroke();
for (const [cx,cy,rx,ry,col] of [[-16,-28,13,8,"#186642"],[16,-28,13,8,"#186642"],[0,-35,20,11,"#268c5a"],[-5,-39,13,7.5,"#42b878"],[7,-37,11,7,"#34a368"]]) {
ctx.fillStyle=col;ctx.strokeStyle="#0c3622";ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
ctx.strokeStyle="rgba(255,224,102,0.55)";ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(0,-36,16,Math.PI*1.12,Math.PI*1.88);ctx.stroke();
break;
}
case "blood_coral_tree":{
// Huyết San Hô Cổ Thụ — Luminous crimson-gold Dao coral tree for demonic/crystal/autumn lands
const gl=ctx.createRadialGradient(0,-22,3,0,-22,26);
gl.addColorStop(0,"rgba(255,75,75,0.34)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-22,26,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#590a14";ctx.lineWidth=7.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-2,-12,0,-24);ctx.stroke();
ctx.strokeStyle="#c91e32";ctx.lineWidth=4.6;
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-2,-12,0,-24);ctx.moveTo(-1,-14);ctx.quadraticCurveTo(-11,-20,-16,-31);ctx.moveTo(1,-16);ctx.quadraticCurveTo(11,-21,16,-32);ctx.moveTo(0,-22);ctx.lineTo(-6,-36);ctx.moveTo(0,-22);ctx.lineTo(7,-37);ctx.stroke();
for (const [cx,cy] of [[-16,-31],[16,-32],[-6,-36],[7,-37],[0,-27]]) {
ctx.fillStyle="#ff5733";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.0;
ctx.beginPath();ctx.arc(cx,cy,3.6,0,Math.PI*2);ctx.fill();ctx.stroke();
}
break;
}

// ==================== 8 NEW HD SWAYING FLOWERS & SPIRIT FLORA (v80) ====================
case "celestial_peony":{
// Tiên Mẫu Đơn — Lush royal crimson & rose-gold peonies with notched jade leaves
for (const [lx,ly,rot] of [[-10,1,-0.5],[10,1,0.5],[-6,-4,-0.9],[6,-4,0.9]]) {
ctx.fillStyle="#1b6b3e";ctx.strokeStyle="#0b301b";ctx.lineWidth=0.9;
ctx.beginPath();ctx.ellipse(lx,ly,6.5,3.2,rot,0,Math.PI*2);ctx.fill();ctx.stroke();
}
for (const [fx,fy,r,cOut,cIn] of [[-7,-6,5.5,"#c91e4a","#ff7597"],[7,-5,5.0,"#b81840","#ff85a2"],[0,-11,6.5,"#e02454","#ffb3c6"]]) {
for (let p=0;p<6;p++) {
const a=(p*Math.PI)/3;
ctx.fillStyle=cOut;ctx.beginPath();ctx.arc(fx + Math.cos(a)*r*0.52,fy + Math.sin(a)*r*0.52,r*0.48,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle=cIn;ctx.beginPath();ctx.arc(fx,fy,r*0.55,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(fx,fy,1.8,0,Math.PI*2);ctx.fill();
}
break;
}
case "jade_orchid_clump":{
// U Lan Bích Ngọc — Graceful arching jade blades + pearl-white immortal orchids
for (let i=-2;i<=2;i++) {
ctx.strokeStyle=(i % 2===0)?"#2ecc71" :"#1b7a43";ctx.lineWidth=2.1;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(i*1.5,4);ctx.quadraticCurveTo(i*6,-7,i*8.5,-13 + Math.abs(i)*2);ctx.stroke();
}
for (const [ox,oy] of [[-7,-12],[0,-16],[7,-11]]) {
for (let p=0;p<5;p++) {
const a=(p*Math.PI*2)/5 - Math.PI/2;
ctx.fillStyle="#e8fff5";ctx.strokeStyle="#5cc995";ctx.lineWidth=0.7;
ctx.beginPath();ctx.ellipse(ox + Math.cos(a)*3.5,oy + Math.sin(a)*3.5,2.6,1.5,a,0,Math.PI*2);ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(ox,oy,1.5,0,Math.PI*2);ctx.fill();
}
break;
}
case "spider_lily":{
// Bỉ Ngạn Hoa — Vivid scarlet Red Spider Lily with delicate radiating stamens
ctx.strokeStyle="#1e6e3e";ctx.lineWidth=1.8;ctx.lineCap="round";
for (const [sx,sy] of [[-7,-11],[0,-15],[7,-10]]) {
ctx.beginPath();ctx.moveTo(sx*0.4,4);ctx.lineTo(sx,sy);ctx.stroke();
ctx.strokeStyle="#ff2a2a";ctx.lineWidth=1.4;
for (let k=0;k<7;k++) {
const a=(k*Math.PI*2)/7;
ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx + Math.cos(a)*5,sy + Math.sin(a)*5 - 2,sx + Math.cos(a)*7.5,sy + Math.sin(a)*6.5);ctx.stroke();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(sx,sy,1.8,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#1e6e3e";ctx.lineWidth=1.8;
}
break;
}
case "golden_chrysanthemum":{
// Kim Cúc Linh Hoa — Radiant multi-ray golden autumn chrysanthemums
for (const [lx,ly] of [[-8,1],[8,1],[0,2]]) {
ctx.fillStyle="#1b5e38";ctx.beginPath();ctx.ellipse(lx,ly,5.5,2.8,lx*0.05,0,Math.PI*2);ctx.fill();
}
for (const [fx,fy,r] of [[-6,-7,5.2],[6,-6,4.8],[0,-12,6.0]]) {
for (let p=0;p<10;p++) {
const a=(p*Math.PI*2)/10;
ctx.fillStyle=(p % 2===0)?"#ffd700" :"#ff9f43";
ctx.beginPath();ctx.ellipse(fx + Math.cos(a)*r*0.58,fy + Math.sin(a)*r*0.58,r*0.48,1.5,a,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#d47000";ctx.beginPath();ctx.arc(fx,fy,2.1,0,Math.PI*2);ctx.fill();
}
break;
}
case "frost_lotus_flower":{
// Thiên Sơn Tuyết Liên — Translucent ice-blue & pearl-white Snow Lotus with glowing core
const gl=ctx.createRadialGradient(0,-6,2,0,-6,16);
gl.addColorStop(0,"rgba(155,240,255,0.42)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-6,16,0,Math.PI*2);ctx.fill();
for (let p=0;p<8;p++) {
const a=(p*Math.PI)/4;
ctx.fillStyle=(p % 2===0)?"#8ee4ff" :"#e8faff";
ctx.strokeStyle="#3fa8cc";ctx.lineWidth=0.8;
ctx.beginPath();ctx.ellipse(Math.cos(a)*6.5,-5 + Math.sin(a)*4.5,5.5,2.6,a,0,Math.PI*2);ctx.fill();ctx.stroke();
}
for (let p=0;p<6;p++) {
const a=(p*Math.PI)/3 + 0.25;
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.ellipse(Math.cos(a)*3.5,-6 + Math.sin(a)*2.5,3.2,1.6,a,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,-6,2.4,0,Math.PI*2);ctx.fill();
break;
}
case "sun_hibiscus":{
// Phù Dung Nhật Quang — Vibrant sunset coral-pink hibiscus blossoms
for (const [lx,ly] of [[-8,0],[8,0]]) {
ctx.fillStyle="#227545";ctx.beginPath();ctx.ellipse(lx,ly,6,3.2,lx*0.06,0,Math.PI*2);ctx.fill();
}
for (const [fx,fy,r] of [[-5,-7,5.2],[6,-6,4.8],[1,-12,5.8]]) {
for (let p=0;p<5;p++) {
const a=(p*Math.PI*2)/5 - Math.PI/2;
ctx.fillStyle="#ff6b81";ctx.strokeStyle="#a81c36";ctx.lineWidth=0.7;
ctx.beginPath();ctx.arc(fx + Math.cos(a)*r*0.54,fy + Math.sin(a)*r*0.54,r*0.48,0,Math.PI*2);ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffe066";ctx.beginPath();ctx.arc(fx,fy,2.0,0,Math.PI*2);ctx.fill();
}
break;
}
case "starlight_bellflower":{
// Tinh Quang Phong Linh — Bioluminescent cyan-violet hanging bellflowers
const gl=ctx.createRadialGradient(0,-10,2,0,-10,16);
gl.addColorStop(0,"rgba(183,92,255,0.38)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-10,16,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#3fa878";ctx.lineWidth=1.8;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,4);ctx.quadraticCurveTo(-8,-10,-2,-17);ctx.quadraticCurveTo(5,-19,8,-13);ctx.stroke();
for (const [bx,by,col] of [[-5,-11,"#c278ff"],[1,-16,"#7ef7f0"],[8,-12,"#e0aaff"]]) {
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(bx,by - 3);ctx.lineTo(bx + 3.8,by + 3);ctx.lineTo(bx - 3.8,by + 3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(bx,by + 3.5,1.2,0,Math.PI*2);ctx.fill();
}
break;
}
case "violet_meadow_flowers":{
// Hoa Tử La Lan — Dense colorful meadow flowerbed (violet, sky-blue, rose & gold)
ctx.fillStyle="#1f6e40";ctx.beginPath();ctx.ellipse(0,1,12,4.5,0,0,Math.PI*2);ctx.fill();
for (const [fx,fy,col] of [[-9,-5,"#c278ff"],[-4,-10,"#4ce6ff"],[2,-8,"#ff85c2"],[8,-6,"#ffd700"],[-1,-4,"#a8e6ff"],[5,-2,"#e0aaff"],[-6,-2,"#ffe066"]]) {
ctx.strokeStyle="#2ecc71";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(fx*0.7,2);ctx.lineTo(fx,fy);ctx.stroke();
ctx.fillStyle=col;ctx.beginPath();ctx.arc(fx,fy,2.8,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(fx,fy,1.0,0,Math.PI*2);ctx.fill();
}
break;
}

// ==================== 2 NEW HD SCULPTED ROCKS (v80) ====================
case "jade_vein_rock":{
// Tảng Đá Mạch Ngọc — Sharp dark basalt-granite split by glowing emerald-gold spirit jade veins!
const rg=ctx.createLinearGradient(-15,-24,15,5);
rg.addColorStop(0,"#5c6e6a");rg.addColorStop(0.5,"#2c3836");rg.addColorStop(1,"#131a19");
ctx.fillStyle=rg;ctx.strokeStyle="#0a0f0e";ctx.lineWidth=1.5;ctx.lineJoin="round";
ctx.beginPath();
ctx.moveTo(-16,4);ctx.lineTo(-13,-14);ctx.lineTo(-4,-24);ctx.lineTo(7,-21);ctx.lineTo(15,-10);ctx.lineTo(16,4);ctx.closePath();
ctx.fill();ctx.stroke();
ctx.fillStyle="rgba(210,245,235,0.22)";
ctx.beginPath();ctx.moveTo(-13,-14);ctx.lineTo(-4,-24);ctx.lineTo(2,-11);ctx.lineTo(-8,-6);ctx.closePath();ctx.fill();
// Glowing Spirit Jade Veins!
ctx.strokeStyle="#38e8a8";ctx.lineWidth=2.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-7,-20);ctx.lineTo(-1,-11);ctx.lineTo(6,-5);ctx.moveTo(-1,-11);ctx.lineTo(-8,-2);ctx.stroke();
ctx.strokeStyle="#d8fff0";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(-7,-20);ctx.lineTo(-1,-11);ctx.lineTo(6,-5);ctx.stroke();
break;
}
case "spirit_stone_arch":{
// Thạch Môn Cổ Đạo — Ancient moss-carved Xianxia stone stele/mini-arch with wildflowers at base
ctx.fillStyle="#525c58";ctx.strokeStyle="#141a18";ctx.lineWidth=1.4;ctx.lineJoin="round";
ctx.fillRect(-13,-24,6,28);ctx.strokeRect(-13,-24,6,28);
ctx.fillRect(7,-24,6,28);ctx.strokeRect(7,-24,6,28);
ctx.fillStyle="#6c7873";
ctx.beginPath();ctx.moveTo(-18,-23);ctx.lineTo(-14,-31);ctx.lineTo(14,-31);ctx.lineTo(18,-23);ctx.closePath();ctx.fill();ctx.stroke();
// Moss & carved golden Dao sigil
ctx.fillStyle="#2e8550";ctx.beginPath();ctx.ellipse(-6,-31,7,2.4,0,0,Math.PI*2);ctx.ellipse(9,-30,5,2,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(0,-27,2.6,0,Math.PI*2);ctx.stroke();
ctx.fillStyle="#ff85a2";ctx.beginPath();ctx.arc(-14,4,2.2,0,Math.PI*2);ctx.arc(14,4,2.2,0,Math.PI*2);ctx.fill();
break;
}


// ==================== 4 NEW HD WESTERN DESERT PROPS (v86) ====================
case "desert_cactus":{
// Xương Rồng Sa Mạc — Crisp ribbed saguaro cactus with golden desert flower crowns!
ctx.strokeStyle="#123820";ctx.lineWidth=9.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-27);ctx.stroke();
ctx.lineWidth=6.5;
ctx.beginPath();ctx.moveTo(0,-10);ctx.quadraticCurveTo(-11,-10,-11,-20);ctx.moveTo(0,-15);ctx.quadraticCurveTo(10,-15,10,-24);ctx.stroke();
ctx.strokeStyle="#2d8a4e";ctx.lineWidth=6.4;
ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-27);ctx.stroke();
ctx.lineWidth=4.2;
ctx.beginPath();ctx.moveTo(0,-10);ctx.quadraticCurveTo(-11,-10,-11,-20);ctx.moveTo(0,-15);ctx.quadraticCurveTo(10,-15,10,-24);ctx.stroke();
// Sunlit vertical rib highlight
ctx.strokeStyle="#62cf84";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-1.2,2);ctx.lineTo(-1.2,-25);ctx.moveTo(-11.8,-13);ctx.lineTo(-11.8,-19);ctx.moveTo(9.2,-17);ctx.lineTo(9.2,-23);ctx.stroke();
// Golden-coral desert cactus blossoms on tips!
for (const [fx,fy] of [[0,-28],[-11,-21],[10,-25]]) {
ctx.fillStyle="#ff7b29";ctx.beginPath();ctx.arc(fx,fy,2.6,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffeaa7";ctx.beginPath();ctx.arc(fx,fy,1.1,0,Math.PI*2);ctx.fill();
}
break;
}
case "sandstone_spire":{
// Trụ Đá Sa Thạch — Wind-carved layered terracotta & ochre desert rock (ZERO green moss!)
const sg=ctx.createLinearGradient(-15,-34,15,5);
sg.addColorStop(0,"#e6b36a");sg.addColorStop(0.5,"#b56b32");sg.addColorStop(1,"#592b12");
ctx.fillStyle=sg;ctx.strokeStyle="#331708";ctx.lineWidth=1.5;ctx.lineJoin="round";
ctx.beginPath();
ctx.moveTo(-15,5);ctx.lineTo(-12,-14);ctx.lineTo(-7,-28);ctx.lineTo(1,-35);ctx.lineTo(10,-24);ctx.lineTo(14,-10);ctx.lineTo(16,5);ctx.closePath();
ctx.fill();ctx.stroke();
// Sunlit left sandstone bevel
ctx.fillStyle="rgba(255,235,185,0.34)";
ctx.beginPath();ctx.moveTo(-12,-14);ctx.lineTo(-7,-28);ctx.lineTo(1,-35);ctx.lineTo(-1,-8);ctx.closePath();ctx.fill();
// Horizontal wind-erosion strata bands
ctx.strokeStyle="rgba(75,34,12,0.45)";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-12,-11);ctx.lineTo(13,-11);ctx.moveTo(-9,-20);ctx.lineTo(9,-20);ctx.stroke();
// Smaller companion sandstone boulder
ctx.fillStyle="#a8622e";ctx.beginPath();ctx.moveTo(8,5);ctx.lineTo(13,-8);ctx.lineTo(20,5);ctx.closePath();ctx.fill();ctx.stroke();
break;
}
case "desert_ruin_arch":{
// Cổ Tích Sa Mạc — Half-buried golden sandstone Xianxia desert ruin pillar & broken arch!
ctx.fillStyle="#c99552";ctx.strokeStyle="#4d3112";ctx.lineWidth=1.4;ctx.lineJoin="round";
ctx.fillRect(-15,-22,7,26);ctx.strokeRect(-15,-22,7,26);
ctx.fillRect(8,-16,7,20);ctx.strokeRect(8,-16,7,20);
// Broken top lintel stone tilted over sand
ctx.fillStyle="#e0b26e";
ctx.beginPath();ctx.moveTo(-18,-22);ctx.lineTo(-15,-29);ctx.lineTo(8,-27);ctx.lineTo(6,-20);ctx.closePath();ctx.fill();ctx.stroke();
// Glowing carved ancient desert Dao rune
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-11.5,-16);ctx.lineTo(-11.5,-5);ctx.moveTo(-13.5,-11);ctx.lineTo(-9.5,-11);ctx.stroke();
// Windblown sand drift banked at pillar base
ctx.fillStyle="#d4af6a";
ctx.beginPath();ctx.ellipse(-6,5,12,3.6,0,0,Math.PI*2);ctx.ellipse(10,5,9,3.0,0,0,Math.PI*2);ctx.fill();
break;
}
case "desert_shrub":{
// Bụi Cỏ Sa Mạc — Dry golden-sage desert brush & golden desert wildflowers
ctx.strokeStyle="#7d6438";ctx.lineWidth=1.6;ctx.lineCap="round";
for (let i=-2;i<=2;i++) {
const a=-Math.PI*0.5 + i*0.42;
ctx.beginPath();ctx.moveTo(0,3);ctx.quadraticCurveTo(Math.cos(a)*7,Math.sin(a)*7,Math.cos(a)*13,Math.sin(a)*11);ctx.stroke();
}
for (const [bx,by,col] of [[-9,-5,"#9c8a4a"],[8,-6,"#8c7d42"],[0,-10,"#b59e54"],[-4,-8,"#ffd700"],[5,-8,"#ff9f43"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.arc(bx,by,2.4,0,Math.PI*2);ctx.fill();
}
break;
}

default:{
ctx.fillStyle="#3a403d";ctx.beginPath();ctx.ellipse(0,-4,11,8,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#6a756f";ctx.lineWidth=1.2;ctx.stroke();
break;
}
}
}
ctx.restore();
}
// ==============================================================================
// 3. FAST 144-FPS RESOURCE NODE PEDESTAL RENDERER (CACHED ICON SPRITE!)
// ==============================================================================
const LIVING_TREE_TYPES=new Set([
"ancient_banyan","weeping_willow","peach_blossom_tree","crimson_maple",
"spirit_cypress","bamboo_clump_tall","bamboo_stalk","pine_tree",
"frozen_pine","crystal_tree","giant_mushroom_tree","desert_palm",
"dead_gnarled_oak","charred_tree",
"golden_ginkgo","wisteria_tree","plum_blossom_tree","spirit_osmanthus",
"jade_parasol_tree","blood_coral_tree","desert_cactus"
]);

const LIVING_FLOWER_TYPES=new Set([
"wildflowers","moon_flower","glowing_shroom","fern_cluster","wild_bush",
"celestial_peony","jade_orchid_clump","spider_lily","golden_chrysanthemum",
"frost_lotus_flower","sun_hibiscus","starlight_bellflower","violet_meadow_flowers","desert_shrub"
]);

const INTERACTIVE_ROCK_TYPES=new Set([
"boulder_group","craggy_spire","moss_rock","rock_pillar",
"stalagmite","ruined_wall_seg","ice_crystal","blood_crystal","pink_soul_crystal",
"jade_vein_rock","spirit_stone_arch","sandstone_spire","desert_ruin_arch"
]);

function isLivingTree(type) {return LIVING_TREE_TYPES.has(type);}
function isLivingFlower(type) {return LIVING_FLOWER_TYPES.has(type);}
function isInteractiveRock(type) {return INTERACTIVE_ROCK_TYPES.has(type);}

function getPropLeafColor(type) {
if (type==="peach_blossom_tree"||type==="celestial_peony"||type==="sun_hibiscus") return "#ff9be0";
if (type==="crimson_maple"||type==="plum_blossom_tree"||type==="spider_lily"||type==="blood_coral_tree") return "#ff4d5a";
if (type==="golden_ginkgo"||type==="spirit_osmanthus"||type==="golden_chrysanthemum") return "#ffd53d";
if (type==="wisteria_tree"||type==="starlight_bellflower"||type==="violet_meadow_flowers") return "#d29eff";
if (type==="frozen_pine"||type==="frost_lotus_flower") return "#bff0ff";
if (type==="crystal_tree") return "#ff85d5";
if (type==="giant_mushroom_tree"||type==="jade_parasol_tree"||type==="jade_orchid_clump") return "#7ef7c4";
if (type==="dead_gnarled_oak"||type==="charred_tree") return "#9e8b76";
return "#5cc995";
}

// 2x HiDPI Supersampled Offscreen Sprite Cache (192x224px -> drawn at 96x112 world units = 4x sharper!)
const _PROP_SPRITE_CACHE=new Map();
const _PROP_W=96;
const _PROP_H=112;
const _PROP_AX=48;
const _PROP_AY=80;

function clearPropSpriteCache() {
for (const c of _PROP_SPRITE_CACHE.values()) {if (c) {c.width=0;c.height=0;}}
_PROP_SPRITE_CACHE.clear();
}
function drawCachedProp(ctx,x,y,type) {
const st=global.vanCoSettings;
const cScale=(st&&typeof st.getSpriteCacheScale==="function")?st.getSpriteCacheScale() :2;
const key=`${cScale}_${type}`;
let spr=_PROP_SPRITE_CACHE.get(key);
if (!spr) {
spr=document.createElement("canvas");
spr.width=_PROP_W*cScale;
spr.height=_PROP_H*cScale;
const sctx=spr.getContext("2d");
if (cScale!==1) sctx.scale(cScale,cScale);
if (!LIVING_FLOWER_TYPES.has(type)) {
sctx.fillStyle="rgba(0,0,0,0.22)";
sctx.beginPath();sctx.ellipse(_PROP_AX + 6,_PROP_AY + 4,22,8,0.18,0,Math.PI*2);sctx.fill();
}
renderProp(sctx,_PROP_AX,_PROP_AY,type,0);
const cap=(st&&typeof st.getSpriteCacheCap==="function")?st.getSpriteCacheCap(96) :96;
while (_PROP_SPRITE_CACHE.size>=cap) {
const oldK=_PROP_SPRITE_CACHE.keys().next().value;
const oldC=_PROP_SPRITE_CACHE.get(oldK);
if (oldC) {oldC.width=0;oldC.height=0;}
_PROP_SPRITE_CACHE.delete(oldK);
}
_PROP_SPRITE_CACHE.set(key,spr);
}
ctx.drawImage(spr,x - _PROP_AX,y - _PROP_AY,_PROP_W,_PROP_H);
}

function drawDynamicProp(ctx,dec,camX,camY,t,player,zoom=1.0) {
if (!dec||dec.broken) return;
const _detR=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
if (_detR===0) return;
const sx=dec.x - camX;
const sy=dec.y - camY;
if (_detR===1) {
if (dec.isFlower) return;
drawCachedProp(ctx,sx,sy,dec.type);
return;
}
const useLiveVector=(_detR>=4&&zoom>=1.15)||(_detR>=3&&zoom>=2.2);
ctx.save();
if (dec.isTree) {
const behind=Boolean(player&&player.y<dec.y&&player.y>dec.y - 54&&Math.abs(player.x - dec.x)<32);
if (behind) ctx.globalAlpha=0.46;
const rustle=dec.rustleTimer>0?Math.sin(t*24)*0.08*(dec.rustleTimer/0.45) :0;
const sway=Math.sin(t*1.9 + (dec.swayPhase||0))*0.042 + rustle;
ctx.translate(sx,sy);
ctx.transform(1,0,sway,1,0,0);
if (useLiveVector) renderProp(ctx,0,0,dec.type,t);
else drawCachedProp(ctx,0,0,dec.type);
} else if (dec.isFlower) {
const rustle=dec.rustleTimer>0?Math.sin(t*26)*0.11*(dec.rustleTimer/0.40) :0;
const sway=Math.sin(t*2.4 + (dec.swayPhase||0))*0.055 + rustle;
ctx.translate(sx,sy);
ctx.transform(1,0,sway,1,0,0);
if (useLiveVector) renderProp(ctx,0,0,dec.type,t);
else drawCachedProp(ctx,0,0,dec.type);
} else {
const sh=dec.hitFlash>0?(Math.random() - 0.5)*4 :0;
if (useLiveVector) renderProp(ctx,sx + sh,sy,dec.type,t);
else drawCachedProp(ctx,sx + sh,sy,dec.type);
if (dec.cracked) {
ctx.strokeStyle=dec.type==="ice_crystal"?"#bff0ff" :(dec.type==="blood_crystal"?"#ff5252" :"#ffd700");
ctx.lineWidth=1.8;
ctx.beginPath();
ctx.moveTo(sx - 8,sy - 14);ctx.lineTo(sx + 1,sy - 5);ctx.lineTo(sx + 8,sy - 12);
ctx.moveTo(sx + 1,sy - 5);ctx.lineTo(sx - 2,sy + 2);
ctx.stroke();
}
}
ctx.restore();
}

global.MapArtRenderer=global.MapArtRenderer||{};
global.MapArtRenderer.renderProp=renderProp;
global.MapArtRenderer.drawCachedProp=drawCachedProp;
global.MapArtRenderer.clearPropCache=clearPropSpriteCache;
global.MapArtRenderer.drawDynamicProp=drawDynamicProp;
global.MapArtRenderer.isLivingTree=isLivingTree;
global.MapArtRenderer.isLivingFlower=isLivingFlower;
global.MapArtRenderer.isInteractiveRock=isInteractiveRock;
global.MapArtRenderer.getPropLeafColor=getPropLeafColor;
})(window);

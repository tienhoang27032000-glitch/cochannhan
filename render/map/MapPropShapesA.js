(function (global) {
"use strict";
function _renderPropBatchA(ctx,type,t) {
switch (type) {

// ==================== NEW TREES & LUSH FOLIAGE ====================
case "ancient_banyan":{
// Ultra-crisp gnarled Xianxia banyan with bark ridges, roots, hanging vines & layered rim-lit emerald canopy
ctx.strokeStyle="#21140a";ctx.lineWidth=10;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-3,-14,1,-27);ctx.stroke();
ctx.strokeStyle="#543822";ctx.lineWidth=6.8;
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-3,-14,1,-27);ctx.stroke();
ctx.strokeStyle="#785334";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(-1.5,3);ctx.quadraticCurveTo(-3.8,-12,-0.5,-24);ctx.stroke();
ctx.strokeStyle="#3b2514";ctx.lineWidth=3.2;
ctx.beginPath();ctx.moveTo(-2,2);ctx.quadraticCurveTo(-11,5,-16,8);ctx.moveTo(2,2);ctx.quadraticCurveTo(10,5,15,7);ctx.moveTo(0,4);ctx.lineTo(-4,8.5);ctx.stroke();
ctx.strokeStyle="#2d7a4c";ctx.lineWidth=1.2;
for (const vx of [-15,-8,8,15]) {ctx.beginPath();ctx.moveTo(vx,-19);ctx.quadraticCurveTo(vx - 1.5,-11,vx - 0.5,-3);ctx.stroke();}
for (const [cx,cy,rx,ry,col,stk] of [[-15,-24,14,10,"#113b25","#082114"],[15,-24,14,10,"#113b25","#082114"],[0,-30,19.5,13.5,"#1c5e3a","#0b2b19"],[-6,-35,13,9,"#2b8a55","#134227"],[7,-32,11.5,8,"#247849","#103821"]]) {
ctx.fillStyle=col;ctx.strokeStyle=stk;ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
// Crisp sunlit leaf cluster highlights
ctx.fillStyle="#5ce096";
for (const [lx,ly,r] of [[-10,-37,2.8],[-4,-40,2.5],[4,-38,2.6],[11,-34,2.2],[-16,-27,2.0],[15,-27,2.0]]) {
ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="rgba(205,255,230,0.65)";
ctx.beginPath();ctx.arc(-8,-39,1.4,0,Math.PI*2);ctx.arc(3,-39,1.2,0,Math.PI*2);ctx.fill();
break;
}
case "weeping_willow":{
// Graceful waterside weeping willow with cascading emerald curtains
ctx.strokeStyle="#473322";ctx.lineWidth=6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(4,-14,-2,-28);ctx.stroke();
// Cascading willow leaf curtains
for (let i=-3;i<=3;i++) {
const sx=i*5.5;const sy=-30 + Math.abs(i)*2;
ctx.strokeStyle=(i % 2===0)?"#2ecc71" :"#1d8348";ctx.lineWidth=2.1;
ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx + i*1.4,sy + 14,sx + i*0.8,sy + 26);ctx.stroke();
}
ctx.fillStyle="#279958";ctx.beginPath();ctx.ellipse(0,-31,18,9,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#5ce096";ctx.beginPath();ctx.ellipse(-3,-34,11,5.5,0,0,Math.PI*2);ctx.fill();
break;
}
case "peach_blossom_tree":{
// Xianxia immortal peach blossom tree with glowing pink canopy & fallen petals
ctx.fillStyle="rgba(255,155,205,0.28)";
for (const [px,py] of [[-14,5],[12,6],[-4,8],[16,3]]) {ctx.beginPath();ctx.arc(px,py,2.2,0,Math.PI*2);ctx.fill();}
ctx.strokeStyle="#4d2c20";ctx.lineWidth=6.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-5,-12,2,-26);ctx.stroke();
ctx.lineWidth=3;
ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(-12,-25);ctx.moveTo(1,-18);ctx.lineTo(13,-26);ctx.stroke();
for (const [cx,cy,rx,ry,col] of [[-12,-25,12,9,"#c94b82"],[12,-26,12,9,"#c94b82"],[0,-31,17,12,"#ff77b7"],[-4,-35,11,8,"#ffb8db"],[7,-32,10,7,"#ff99cc"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();
}
break;
}
case "crimson_maple":{
// Autumn blood-crimson Xianxia maple tree
ctx.fillStyle="rgba(224,62,48,0.28)";
for (const [px,py] of [[-13,6],[13,5],[2,8]]) {ctx.beginPath();ctx.arc(px,py,2.3,0,Math.PI*2);ctx.fill();}
ctx.strokeStyle="#361c16";ctx.lineWidth=6.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(3,-14,-1,-26);ctx.stroke();
for (const [cx,cy,rx,ry,col] of [[-13,-24,13,9,"#7a1612"],[13,-24,13,9,"#7a1612"],[0,-30,17,12,"#c0291d"],[-5,-34,11,8,"#ff5733"],[6,-32,10,7,"#e6482e"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();
}
break;
}
case "spirit_cypress":{
// Tall noble Immortal Cypress (Tùng Bách Tiên Gia) with layered blue-green foliage pads
ctx.strokeStyle="#47301e";ctx.lineWidth=6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-4,-15,2,-36);ctx.stroke();
for (const [cx,cy,rx,ry,col] of [[-10,-16,12,5.5,"#12453c"],[11,-22,12,5.5,"#12453c"],[-9,-29,11,5.2,"#1b6355"],[9,-35,10,5,"#1b6355"],[0,-41,13,6,"#2a8c78"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="rgba(126,247,220,0.25)";ctx.beginPath();ctx.ellipse(cx,cy - 2,rx*0.65,ry*0.45,0,0,Math.PI*2);ctx.fill();
}
break;
}
case "bamboo_clump_tall":{
// Dense 5-stalk towering emerald bamboo grove cluster
for (let i=-2;i<=2;i++) {
const bx=i*5.2;const bh=32 + ((i*7 + 15) % 14);
const bg=ctx.createLinearGradient(bx - 2,0,bx + 2,0);
bg.addColorStop(0,"#0a3622");bg.addColorStop(0.5,"#32c478");bg.addColorStop(1,"#104a2e");
ctx.strokeStyle=bg;ctx.lineWidth=3.8;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(bx,4);ctx.quadraticCurveTo(bx + i*1.4,-bh*0.5,bx + i*2.6,-bh);ctx.stroke();
ctx.strokeStyle="#a6f7cc";ctx.lineWidth=0.9;
for (let s=0.3;s<=0.85;s+=0.26) {
const jx=bx + i*1.8*s;const jy=-bh*s;
ctx.beginPath();ctx.moveTo(jx - 2.4,jy);ctx.lineTo(jx + 2.4,jy);ctx.stroke();
}
ctx.fillStyle=(i % 2===0)?"#2ecc71" :"#1b7a43";
ctx.beginPath();
ctx.ellipse(bx + i*2.6 - 7,-bh - 1,8,3,-0.35,0,Math.PI*2);
ctx.ellipse(bx + i*2.6 + 7,-bh - 3,8,3,0.35,0,Math.PI*2);
ctx.fill();
}
break;
}
case "desert_palm":{
// Oasis Date Palm tree (Western Desert)
ctx.strokeStyle="#6e4b2a";ctx.lineWidth=5.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-6,-14,2,-32);ctx.stroke();
// Curved palm fronds radiating from crown
for (const [ang,len] of [[-2.7,19],[-2.0,18],[-1.1,18],[-0.4,19],[0.3,16],[2.9,16]]) {
ctx.strokeStyle="#278246";ctx.lineWidth=3.4;
ctx.beginPath();ctx.moveTo(2,-32);
ctx.quadraticCurveTo(2 + Math.cos(ang)*len*0.6,-32 + Math.sin(ang)*len*0.4 - 4,2 + Math.cos(ang)*len,-32 + Math.sin(ang)*len + 5);
ctx.stroke();
}
ctx.fillStyle="#d48914";ctx.beginPath();ctx.arc(0,-29,2.4,0,Math.PI*2);ctx.arc(4,-29,2.4,0,Math.PI*2);ctx.fill();
break;
}
case "dead_gnarled_oak":{
// Ancient twisted dead mountain oak with mossy bark & eerie branches
ctx.strokeStyle="#2e241d";ctx.lineWidth=7;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-5,-12,2,-28);ctx.stroke();
ctx.lineWidth=3.4;
ctx.beginPath();
ctx.moveTo(-1,-14);ctx.quadraticCurveTo(-13,-20,-18,-31);
ctx.moveTo(1,-18);ctx.quadraticCurveTo(13,-24,18,-34);
ctx.moveTo(2,-25);ctx.lineTo(-4,-37);
ctx.stroke();
ctx.fillStyle="#386641";ctx.beginPath();ctx.ellipse(-6,-10,5,2.5,0.3,0,Math.PI*2);ctx.fill();
break;
}
case "giant_mushroom_tree":{
// Towering bioluminescent cave / swamp mushroom tree
const gl=ctx.createRadialGradient(0,-24,4,0,-24,28);
gl.addColorStop(0,"rgba(72,240,185,0.42)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-24,28,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#d6e6de";ctx.strokeStyle="#5c786c";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-5,5);ctx.quadraticCurveTo(-4,-12,-3,-24);ctx.lineTo(3,-24);ctx.quadraticCurveTo(4,-12,5,5);ctx.closePath();ctx.fill();ctx.stroke();
const cg=ctx.createRadialGradient(-4,-30,3,0,-26,20);
cg.addColorStop(0,"#ffffff");cg.addColorStop(0.45,"#38e8a8");cg.addColorStop(1,"#164a3b");
ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(0,-24,19,11,0,Math.PI,0);ctx.closePath();ctx.fill();
ctx.fillStyle="rgba(255,255,255,0.75)";
ctx.beginPath();ctx.arc(-8,-29,2.2,0,Math.PI*2);ctx.arc(5,-31,1.8,0,Math.PI*2);ctx.arc(10,-26,1.5,0,Math.PI*2);ctx.fill();
break;
}
case "crystal_tree":{
// Rose-violet or Ice Spirit Crystal Tree (Đãng Hồn Sơn / Immortal Blessed Land)
const gl=ctx.createRadialGradient(0,-22,4,0,-22,28);
gl.addColorStop(0,"rgba(255,155,224,0.42)");gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-22,28,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#5e2458";ctx.lineWidth=5.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-22);ctx.moveTo(0,-14);ctx.lineTo(-11,-25);ctx.moveTo(0,-16);ctx.lineTo(11,-27);ctx.stroke();
for (const [cx,cy,r] of [[-12,-27,8],[12,-29,8],[0,-33,10],[-5,-22,6],[6,-23,6]]) {
const cg=ctx.createLinearGradient(cx - r,cy - r,cx + r,cy + r);
cg.addColorStop(0,"#ffffff");cg.addColorStop(0.45,"#ff85d5");cg.addColorStop(1,"#6e1b69");
ctx.fillStyle=cg;
ctx.beginPath();ctx.moveTo(cx,cy - r);ctx.lineTo(cx + r*0.7,cy);ctx.lineTo(cx,cy + r*0.6);ctx.lineTo(cx - r*0.7,cy);ctx.closePath();ctx.fill();
}
break;
}
case "wild_bush":{
// Plump lush leafy shrub with bright blossoms
for (const [bx,by,rx,ry,col] of [[-7,-4,8,6,"#144a2c"],[7,-4,8,6,"#144a2c"],[0,-8,10,7.5,"#217545"],[-3,-10,6,4.5,"#32a866"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(bx,by,rx,ry,0,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-5,-7,1.6,0,Math.PI*2);ctx.arc(4,-9,1.6,0,Math.PI*2);ctx.arc(1,-4,1.4,0,Math.PI*2);ctx.fill();
break;
}
case "fern_cluster":{
// Fan of curved mountain fern fronds
for (let i=-2;i<=2;i++) {
const ang=-Math.PI/2 + i*0.42;
ctx.strokeStyle=(i % 2===0)?"#2ecc71" :"#1b7a43";ctx.lineWidth=2.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,3);ctx.quadraticCurveTo(Math.cos(ang)*10,Math.sin(ang)*10,Math.cos(ang)*16,Math.sin(ang)*14 + 3);ctx.stroke();
}
break;
}
case "wildflowers":{
// Colorful cluster of mountain wildflowers & grass stems
ctx.strokeStyle="#279958";ctx.lineWidth=1.4;
for (const [fx,fy,col] of [[-8,-6,"#ff85a2"],[-2,-10,"#ffd700"],[5,-8,"#7ef7f0"],[9,-4,"#ff9be0"],[0,-4,"#ffffff"]]) {
ctx.beginPath();ctx.moveTo(fx*0.6,4);ctx.lineTo(fx,fy);ctx.stroke();
ctx.fillStyle=col;ctx.beginPath();ctx.arc(fx,fy,2.6,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#fff5b8";ctx.beginPath();ctx.arc(fx,fy,1.0,0,Math.PI*2);ctx.fill();
}
break;
}
case "fallen_log":{
// Moss-covered fallen ancient tree trunk with tiny mushrooms
const lg=ctx.createLinearGradient(-16,-6,16,6);
lg.addColorStop(0,"#5c3d26");lg.addColorStop(0.5,"#3d2817");lg.addColorStop(1,"#24160b");
ctx.fillStyle=lg;ctx.strokeStyle="#170e07";ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(0,0,17,5.5,-0.15,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#7a5738";ctx.beginPath();ctx.ellipse(15,-2,3.5,5,-0.15,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#2d804d";ctx.beginPath();ctx.ellipse(-5,-3,7,2.8,-0.15,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-6,-5,2.2,0,Math.PI*2);ctx.arc(-2,-4,1.7,0,Math.PI*2);ctx.fill();
break;
}

// ==================== NEW EARTH, ROCKS & RUIN DETAILS ====================
case "boulder_group":{
// Ultra-crisp sculpted 3-boulder cluster with sharp chiseled facets, sunlit ridges, moss & base grass
for (const [bx,by,rw,rh,c0,c1,cHi] of [
[-12,2,11.5,14,"#747e7a","#242b28","rgba(220,235,230,0.34)"],
[12,3,10.5,12,"#68736f","#1e2422","rgba(210,225,220,0.28)"],
[0,1,16,23,"#8f9c97","#2a3330","rgba(240,250,245,0.42)"]
]) {
const rg=ctx.createLinearGradient(bx - rw,by - rh,bx + rw,by + 4);
rg.addColorStop(0,c0);rg.addColorStop(0.55,"#4a5450");rg.addColorStop(1,c1);
ctx.fillStyle=rg;ctx.strokeStyle="#121715";ctx.lineWidth=1.4;ctx.lineJoin="round";
ctx.beginPath();
ctx.moveTo(bx - rw,by + 3);ctx.lineTo(bx - rw*0.82,by - rh*0.68);ctx.lineTo(bx - rw*0.15,by - rh);
ctx.lineTo(bx + rw*0.58,by - rh*0.78);ctx.lineTo(bx + rw,by + 3);ctx.closePath();
ctx.fill();ctx.stroke();
// Sharp sunlit upper-left facet plane
ctx.fillStyle=cHi;
ctx.beginPath();
ctx.moveTo(bx - rw*0.82,by - rh*0.68);ctx.lineTo(bx - rw*0.15,by - rh);ctx.lineTo(bx + rw*0.08,by - rh*0.36);ctx.lineTo(bx - rw*0.45,by - rh*0.15);ctx.closePath();
ctx.fill();
// Crisp mineral fracture ridge
ctx.strokeStyle="rgba(16,22,20,0.55)";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(bx - rw*0.15,by - rh);ctx.lineTo(bx + rw*0.08,by - rh*0.36);ctx.lineTo(bx + rw*0.42,by + 2);ctx.stroke();
}
// Lush emerald moss cap & crisp grass blades at rock base
ctx.fillStyle="#2e8550";ctx.strokeStyle="#133d24";ctx.lineWidth=0.9;
ctx.beginPath();ctx.ellipse(-2,-14.5,8.5,3.4,-0.16,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#5ce096";ctx.beginPath();ctx.ellipse(-4,-15.5,4.2,1.5,-0.16,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#35a864";ctx.lineWidth=1.3;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-14,5);ctx.lineTo(-17,-2);ctx.moveTo(-12,5);ctx.lineTo(-11,-1);ctx.moveTo(11,6);ctx.lineTo(14,-1);ctx.stroke();
break;
}
case "craggy_spire":{
// Sharp chiseled alpine slate spire with sunlit left face, dark shadowed right face & side outcrop
const rg=ctx.createLinearGradient(-13,-40,13,5);
rg.addColorStop(0,"#9eb0bd");rg.addColorStop(0.5,"#4c5863");rg.addColorStop(1,"#171c21");
ctx.fillStyle=rg;ctx.strokeStyle="#0f1317";ctx.lineWidth=1.5;ctx.lineJoin="round";
ctx.beginPath();
ctx.moveTo(-14,5);ctx.lineTo(-9,-25);ctx.lineTo(-1,-42);ctx.lineTo(8,-26);ctx.lineTo(14,5);ctx.closePath();
ctx.fill();ctx.stroke();
// Lit left face
ctx.fillStyle="rgba(225,242,255,0.28)";
ctx.beginPath();ctx.moveTo(-14,5);ctx.lineTo(-9,-25);ctx.lineTo(-1,-42);ctx.lineTo(-3,-6);ctx.closePath();ctx.fill();
// Shadowed right bevel & side spur
ctx.fillStyle="rgba(10,14,18,0.42)";
ctx.beginPath();ctx.moveTo(-1,-42);ctx.lineTo(8,-26);ctx.lineTo(14,5);ctx.lineTo(-3,-6);ctx.closePath();ctx.fill();
ctx.fillStyle="#5d6b75";ctx.beginPath();ctx.moveTo(6,5);ctx.lineTo(12,-14);ctx.lineTo(18,5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(245,252,255,0.52)";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-1,-42);ctx.lineTo(-3,-8);ctx.stroke();
break;
}
case "earth_mound":{
// Natural raised earth/soil mound studded with small stones & tufts of grass
const eg=ctx.createRadialGradient(-3,-4,2,0,1,16);
eg.addColorStop(0,"#6e563b");eg.addColorStop(0.65,"#453523");eg.addColorStop(1,"#241b12");
ctx.fillStyle=eg;
ctx.beginPath();ctx.ellipse(0,2,16,8,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#8a8278";
ctx.beginPath();ctx.ellipse(-6,1,3.5,2.2,0.2,0,Math.PI*2);ctx.ellipse(7,3,3,1.8,-0.2,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#2f8c54";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(-3,-10);ctx.moveTo(0,-3);ctx.lineTo(2,-11);ctx.moveTo(0,-3);ctx.lineTo(5,-9);ctx.stroke();
break;
}
case "pebble_cluster":{
// Natural cluster of 5 smooth ground stones & dirt flecks
for (const [px,py,rx,ry,col] of [[-7,2,4.5,2.8,"#6c736f"],[6,3,4,2.4,"#59615d"],[0,-1,5.2,3.2,"#7f8783"],[-2,5,3.2,2,"#4f5652"],[8,-2,2.8,1.8,"#727a76"]]) {
ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(px,py,rx,ry,0.15,0,Math.PI*2);ctx.fill();
}
break;
}
case "ruined_wall_seg":{
// Weathered broken Xianxia stone wall segment with moss & fallen bricks
ctx.fillStyle="#453f38";ctx.strokeStyle="#1f1c18";ctx.lineWidth=1.3;
ctx.beginPath();
ctx.moveTo(-20,4);ctx.lineTo(-20,-16);ctx.lineTo(-6,-16);ctx.lineTo(-2,-22);ctx.lineTo(10,-22);ctx.lineTo(14,-11);ctx.lineTo(20,-11);ctx.lineTo(20,4);ctx.closePath();
ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(255,234,167,0.22)";ctx.lineWidth=1;
ctx.beginPath();ctx.moveTo(-20,-6);ctx.lineTo(20,-6);ctx.moveTo(-8,-16);ctx.lineTo(-8,4);ctx.moveTo(6,-22);ctx.lineTo(6,4);ctx.stroke();
ctx.fillStyle="#2c7548";ctx.beginPath();ctx.ellipse(-13,-16,6,2.5,0,0,Math.PI*2);ctx.ellipse(4,-22,6,2.2,0,0,Math.PI*2);ctx.fill();
break;
}
case "mossy_steps":{
// Cracked ancient stone steps overgrown with moss
for (let i=0;i<3;i++) {
ctx.fillStyle=i%2===0?"#595248" :"#4a443c";ctx.strokeStyle="#211e1a";ctx.lineWidth=1.1;
ctx.fillRect(-15 + i*1.5,-10 + i*6,30 - i*3,6);ctx.strokeRect(-15 + i*1.5,-10 + i*6,30 - i*3,6);
}
ctx.fillStyle="#2e7d4b";ctx.beginPath();ctx.arc(-10,-9,3,0,Math.PI*2);ctx.arc(9,-3,2.6,0,Math.PI*2);ctx.fill();
break;
}
case "bone_rib_arch":{
// Half-buried giant ancient beast ribcage emerging from earth
ctx.strokeStyle="#dfe8f0";ctx.lineWidth=4.2;ctx.lineCap="round";
for (const ox of [-10,0,10]) {
ctx.beginPath();ctx.moveTo(ox - 5,5);ctx.quadraticCurveTo(ox - 6,-16,ox + 5,-22);ctx.stroke();
}
ctx.strokeStyle="#5c6975";ctx.lineWidth=1;
for (const ox of [-10,0,10]) {
ctx.beginPath();ctx.moveTo(ox - 4,5);ctx.quadraticCurveTo(ox - 5,-14,ox + 5,-21);ctx.stroke();
}
break;
}

// ==================== ORIGINAL 26 HIGH-CRAFT PROPS ====================
case "bamboo_stalk":{
for (let i=-1;i<=1;i++) {
const bx=i*6.5;const bh=28 + (i===0?10 :(i<0?4 :0));
const bg=ctx.createLinearGradient(bx - 2.5,0,bx + 2.5,0);
bg.addColorStop(0,"#0d422a");bg.addColorStop(0.5,"#34c77b");bg.addColorStop(1,"#135436");
ctx.strokeStyle=bg;ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(bx,4);ctx.quadraticCurveTo(bx + i*2,-bh*0.5,bx + i*3.5,-bh);ctx.stroke();
ctx.strokeStyle="#9df7c6";ctx.lineWidth=1;
for (let s=0.32;s<=0.82;s+=0.26) {
const jx=bx + i*2.4*s;const jy=-bh*s;
ctx.beginPath();ctx.moveTo(jx - 2.8,jy);ctx.lineTo(jx + 2.8,jy);ctx.stroke();
}
ctx.fillStyle=i===0?"#2ecc71" :"#1d8348";
ctx.beginPath();
ctx.ellipse(bx + i*3.5 - 7,-bh - 1,8.5,3.2,-0.38,0,Math.PI*2);
ctx.ellipse(bx + i*3.5 + 7,-bh - 3,8.5,3.2,0.38,0,Math.PI*2);
ctx.fill();
}
break;
}
case "moon_flower":{
const g=ctx.createRadialGradient(0,-10,2,0,-10,18);
g.addColorStop(0,"rgba(126,247,240,0.55)");g.addColorStop(1,"rgba(126,247,240,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-10,18,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#24382c";ctx.beginPath();ctx.ellipse(0,2,10,5,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#2ecc71";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(-2,1);ctx.quadraticCurveTo(-5,-6,-4,-11);ctx.moveTo(2,1);ctx.quadraticCurveTo(6,-5,4,-12);ctx.stroke();
for (const [fx,fy,r] of [[-4,-12,4.5],[4,-13,5],[0,-16,4]]) {
ctx.fillStyle="#7ef7f0";
for (let p=0;p<5;p++) {
const a=(p*Math.PI*2)/5;
ctx.beginPath();ctx.ellipse(fx + Math.cos(a)*r*0.65,fy + Math.sin(a)*r*0.65,r*0.55,r*0.32,a,0,Math.PI*2);ctx.fill();
}
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(fx,fy,1.8,0,Math.PI*2);ctx.fill();
}
break;
}
case "moss_rock":
case "rock_pillar":{
const tall=(type==="rock_pillar");
const h=tall?34 :18;const w=tall?14 :16;
const rg=ctx.createLinearGradient(-w,-h,w,4);
rg.addColorStop(0,"#6a736e");rg.addColorStop(0.55,"#3f4743");rg.addColorStop(1,"#1e2421");
ctx.fillStyle=rg;
ctx.beginPath();
ctx.moveTo(-w,4);ctx.lineTo(-w*0.82,-h*0.72);ctx.lineTo(-w*0.18,-h);ctx.lineTo(w*0.6,-h*0.78);ctx.lineTo(w,4);
ctx.quadraticCurveTo(0,8,-w,4);ctx.closePath();ctx.fill();
ctx.strokeStyle="#171c19";ctx.lineWidth=1.3;ctx.stroke();
ctx.fillStyle="#2d6e46";ctx.beginPath();ctx.ellipse(-2,-h*0.76,w*0.58,4.2,-0.12,0,Math.PI*2);ctx.fill();
break;
}
case "wine_jar":{
ctx.fillStyle="rgba(220,165,65,0.28)";ctx.beginPath();ctx.ellipse(8,5,12,5,0,0,Math.PI*2);ctx.fill();
const jg=ctx.createRadialGradient(-4,-11,2,0,-8,14);
jg.addColorStop(0,"#c47843");jg.addColorStop(0.6,"#7d3e1d");jg.addColorStop(1,"#3b1a0b");
ctx.fillStyle=jg;ctx.beginPath();ctx.ellipse(0,-8,11,12,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#2b1207";ctx.lineWidth=1.2;ctx.stroke();
ctx.strokeStyle="#d9b37c";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,-8);ctx.quadraticCurveTo(0,-5,10,-8);ctx.stroke();
ctx.fillStyle="#c0392b";ctx.beginPath();ctx.ellipse(0,-19,6.5,3.5,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.fillRect(-2,-14,4,6);
break;
}
case "glowing_shroom":{
const gl=ctx.createRadialGradient(0,-12,2,0,-12,22);
gl.addColorStop(0,"rgba(72,240,185,0.45)");gl.addColorStop(1,"rgba(72,240,185,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-12,22,0,Math.PI*2);ctx.fill();
for (const [mx,mh,mr,col] of [[-7,12,7,"#28b485"],[6,10,6,"#8e44ad"],[0,18,10,"#38e8a8"]]) {
ctx.fillStyle="#dce8e2";ctx.fillRect(mx - 2.2,-mh + 3,4.4,mh);
const cg=ctx.createRadialGradient(mx - 2,-mh - 2,1,mx,-mh,mr);
cg.addColorStop(0,"#ffffff");cg.addColorStop(0.45,col);cg.addColorStop(1,"#162b24");
ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(mx,-mh + 2,mr,mr*0.58,0,Math.PI,0);ctx.closePath();ctx.fill();
ctx.fillStyle="rgba(255,255,255,0.75)";
ctx.beginPath();ctx.arc(mx - mr*0.35,-mh - 1,1.3,0,Math.PI*2);ctx.arc(mx + mr*0.25,-mh - 2,1.1,0,Math.PI*2);ctx.fill();
}
break;
}
case "stalagmite":{
for (const [sx,sh,sw] of [[-8,18,6],[7,15,5.5],[0,32,9.5]]) {
const sg=ctx.createLinearGradient(sx - sw,-sh,sx + sw,4);
sg.addColorStop(0,"#9c8d7a");sg.addColorStop(0.5,"#594d40");sg.addColorStop(1,"#241d17");
ctx.fillStyle=sg;
ctx.beginPath();ctx.moveTo(sx - sw,4);ctx.lineTo(sx - sw*0.35,-sh*0.7);ctx.lineTo(sx,-sh);ctx.lineTo(sx + sw*0.4,-sh*0.65);ctx.lineTo(sx + sw,4);ctx.closePath();ctx.fill();
ctx.strokeStyle="rgba(255,240,210,0.22)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,-sh);ctx.lineTo(sx - sw*0.2,2);ctx.stroke();
}
break;
}
case "blood_crystal":
case "blood_altar":{
const gl=ctx.createRadialGradient(0,-14,2,0,-14,26);
gl.addColorStop(0,"rgba(235,38,52,0.52)");gl.addColorStop(1,"rgba(180,10,20,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-14,26,0,Math.PI*2);ctx.fill();
if (type==="blood_altar") {
ctx.fillStyle="#2e171a";ctx.strokeStyle="#b83232";ctx.lineWidth=1.6;
ctx.beginPath();ctx.ellipse(0,0,15,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#9e111b";ctx.beginPath();ctx.ellipse(0,-1,11,5,0,0,Math.PI*2);ctx.fill();
}
const cg=ctx.createLinearGradient(-9,-30,9,4);
cg.addColorStop(0,"#ff99a1");cg.addColorStop(0.35,"#e02424");cg.addColorStop(1,"#4d080d");
ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(9,-8);ctx.lineTo(6,4);ctx.lineTo(-6,4);ctx.lineTo(-9,-8);ctx.closePath();ctx.fill();
ctx.strokeStyle="#ffb3b8";ctx.lineWidth=1;ctx.stroke();
break;
}
case "skull_pile":{
ctx.strokeStyle="#cfd8de";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(-11,3);ctx.lineTo(11,-3);ctx.moveTo(-9,-4);ctx.lineTo(10,4);ctx.stroke();
for (const [sx,sy,sr] of [[-6,0,5.2],[6,1,5],[0,-6,5.8]]) {
const sk=ctx.createRadialGradient(sx - 1.5,sy - 1.5,1,sx,sy,sr);
sk.addColorStop(0,"#ffffff");sk.addColorStop(0.65,"#d5dde3");sk.addColorStop(1,"#7f8c94");
ctx.fillStyle=sk;ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#1f2428";ctx.fillRect(sx - 2.6,sy - 1,1.8,2);ctx.fillRect(sx + 0.8,sy - 1,1.8,2);
}
break;
}
case "broken_fence":{
for (let i=-1;i<=1;i++) {
const px=i*9;const h=20 + (i===0?6 :0);
ctx.fillStyle="#593d25";ctx.strokeStyle="#26170b";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(px - 3,4);ctx.lineTo(px - 3,-h + 5);ctx.lineTo(px,-h);ctx.lineTo(px + 3,-h + 5);ctx.lineTo(px + 3,4);ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.fillStyle="#6e4d30";ctx.fillRect(-13,-10,26,4);ctx.strokeRect(-13,-10,26,4);
ctx.fillStyle="#3b8beb";ctx.beginPath();ctx.moveTo(2,-22);ctx.lineTo(13,-19);ctx.lineTo(9,-12);ctx.lineTo(2,-15);ctx.closePath();ctx.fill();
break;
}
case "pine_tree":
case "frozen_pine":{
const isIce=(type==="frozen_pine");
ctx.fillStyle="#3d2716";ctx.fillRect(-3.8,-6,7.6,12);
const tiers=[[0,-8,17,13],[0,-19,14,12],[0,-29,10.5,11]];
for (const [tx,ty,tw,th] of tiers) {
const g=ctx.createLinearGradient(0,ty - th,0,ty + 4);
if (isIce) {g.addColorStop(0,"#dff4ff");g.addColorStop(0.55,"#5d9ec4");g.addColorStop(1,"#1f3f57");}
else {g.addColorStop(0,"#2f704c");g.addColorStop(0.55,"#1a452d");g.addColorStop(1,"#0c2417");}
ctx.fillStyle=g;
ctx.beginPath();ctx.moveTo(tx,ty - th);ctx.lineTo(tx - tw,ty + 3);ctx.quadraticCurveTo(tx,ty + 6,tx + tw,ty + 3);ctx.closePath();ctx.fill();
if (isIce) {ctx.strokeStyle="#ffffff";ctx.lineWidth=1;ctx.stroke();}
}
break;
}
case "wolf_totem":{
ctx.fillStyle="#453f3a";ctx.strokeStyle="#1f1b18";ctx.lineWidth=1.3;
ctx.fillRect(-7,-24,14,28);ctx.strokeRect(-7,-24,14,28);
ctx.fillStyle="#dfe6eb";
ctx.beginPath();ctx.moveTo(-10,-22);ctx.lineTo(-7,-32);ctx.lineTo(0,-28);ctx.lineTo(7,-32);ctx.lineTo(10,-22);ctx.lineTo(0,-15);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(-3.2,-23,1.8,0,Math.PI*2);ctx.arc(3.2,-23,1.8,0,Math.PI*2);ctx.fill();
break;
}
case "bone_pillar":
case "bone_spikes":{
const bg=ctx.createLinearGradient(-8,-30,8,4);
bg.addColorStop(0,"#ffffff");bg.addColorStop(0.55,"#cfd8e0");bg.addColorStop(1,"#5b6873");
ctx.fillStyle=bg;ctx.strokeStyle="#2b333b";ctx.lineWidth=1.2;
if (type==="bone_spikes") {
for (const [ang,len] of [[-0.38,24],[0,32],[0.38,24]]) {
ctx.save();ctx.rotate(ang);
ctx.beginPath();ctx.moveTo(-4,4);ctx.quadraticCurveTo(-2,-len*0.6,0,-len);ctx.quadraticCurveTo(3,-len*0.5,4,4);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
} else {
ctx.fillRect(-7,-28,14,32);ctx.strokeRect(-7,-28,14,32);
ctx.beginPath();ctx.arc(-6,-28,5,0,Math.PI*2);ctx.arc(6,-28,5,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(-7,2,5,0,Math.PI*2);ctx.arc(7,2,5,0,Math.PI*2);ctx.fill();ctx.stroke();
}
break;
}
case "charred_tree":{
ctx.strokeStyle="#1f1a18";ctx.lineWidth=6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(-5,-10,2,-24);ctx.stroke();
ctx.lineWidth=3.2;
ctx.beginPath();ctx.moveTo(0,-12);ctx.quadraticCurveTo(-12,-18,-15,-27);ctx.moveTo(1,-16);ctx.quadraticCurveTo(11,-22,14,-30);ctx.stroke();
ctx.fillStyle="#7ef7c4";ctx.beginPath();ctx.arc(-15,-27,2.4,0,Math.PI*2);ctx.arc(14,-30,2.2,0,Math.PI*2);ctx.fill();
break;
}
default: return false;
}
return true;
}
global.MapArtRenderer=global.MapArtRenderer||{};
global.MapArtRenderer._renderPropBatchA=_renderPropBatchA;
})(window);

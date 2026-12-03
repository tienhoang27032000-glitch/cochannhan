(function (global) {
"use strict";
const Arch=global.ThreeKingsWorlds.Arch;
Object.assign(Arch,{
// ==============================================================================
// WORLD 5 ARCHITECTURAL PRIMITIVES (CỔ TỰ TÍN VƯƠNG)
// ==============================================================================
drawXinKingTempleHall(ctx,x,y,t,pillarLit) {
ctx.save();
// 2-tier Golden-Bronze Ancient Temple Foundation
this.drawStonePlatform(ctx,x - 360,y - 250,720,470,{
baseCol:"#241c0f",topCol:"#332815",edgeCol:pillarLit?"#ffd700" :"#8c7a56",tileSize:52,bevel:16
});
this.drawStonePlatform(ctx,x - 310,y - 210,620,390,{
baseCol:"#2b2110",topCol:"#3d3019",edgeCol:pillarLit?"#ffeaa7" :"#a39068",tileSize:44,bevel:10
});
// Grand 7-step staircase leading down to courtyard
this.drawGrandStaircase(ctx,x - 110,y + 215,220,130,7,{topCol:"#544428",riserCol:"#2b2110",trimCol:"#ffd700"});
// 6 Tall Cracked Golden Pillars
for (const [px,py] of [[x - 260,y - 160],[x + 260,y - 160],[x - 260,y - 10],[x + 260,y - 10],[x - 260,y + 135],[x + 260,y + 135]]) {
this.drawOrnateBronzePillar(ctx,px,py,t,1.02,pillarLit?"#ffd700" :"#9c8a62");
}
// Central Carved "Tín" Inheritance Altar
ctx.save();ctx.translate(x,y - 35);
ctx.fillStyle="#1f170b";ctx.strokeStyle=pillarLit?"#ffd700" :"#7d6e4e";ctx.lineWidth=2.6;
ctx.beginPath();ctx.ellipse(0,0,96,64,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 40px Georgia";ctx.textAlign="center";
ctx.fillStyle=pillarLit?"rgba(255,215,0,0.45)" :"rgba(150,135,100,0.22)";
ctx.fillText("信",0,14);
ctx.restore();
ctx.font="bold 13.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText("🟡 CHÍNH ĐIỆN TRUYỀN THỪA TÍN VƯƠNG",x + 1,y - 262);
ctx.fillStyle=pillarLit?"#ffd700" :"#c8c2b6";ctx.fillText("🟡 CHÍNH ĐIỆN TRUYỀN THỪA TÍN VƯƠNG",x,y - 263);
ctx.restore();
},
drawTortoiseLandSpirit(ctx,x,y,t) {
const bob=Math.sin(t*2)*2.2;
ctx.save();ctx.translate(x,y + bob);
// Celestial Golden Immortal Mist Halo
const g=ctx.createRadialGradient(0,0,6,0,0,46 + Math.sin(t*2.6)*3);
g.addColorStop(0,"rgba(255,232,140,0.58)");g.addColorStop(0.55,"rgba(126,247,240,0.24)");g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,48,0,Math.PI*2);ctx.fill();
// Ground Shadow & Rotating Spirit Ring
ctx.fillStyle="rgba(0,0,0,0.46)";ctx.beginPath();ctx.ellipse(0,14,27,10,0,0,Math.PI*2);ctx.fill();
ctx.save();ctx.translate(0,14);ctx.scale(1,0.36);ctx.rotate(t*0.45);
ctx.strokeStyle="rgba(255,215,0,0.5)";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(0,0,28,0,Math.PI*2);ctx.stroke();ctx.restore();
// Sturdy Bronze-Jade Tortoise Legs & Tail
ctx.fillStyle="#6b5c3e";ctx.strokeStyle="#2b210c";ctx.lineWidth=1.2;
for (const [lx,ly] of [[-16,9],[-6,12],[8,12],[16,9]]) {
ctx.beginPath();ctx.ellipse(lx,ly,4.8,3.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
}
// Ornate Domed Bronze-Gold Carapace
const sh=ctx.createRadialGradient(-4,-9,3,0,2,27);
sh.addColorStop(0,"#fff5c2");sh.addColorStop(0.38,"#d4af37");sh.addColorStop(0.75,"#78591c");sh.addColorStop(1,"#261b08");
ctx.fillStyle=sh;
ctx.beginPath();ctx.ellipse(0,5,25,18,0,Math.PI,0);ctx.quadraticCurveTo(0,11,-25,5);ctx.closePath();ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.8;ctx.stroke();
// Hexagonal Carved Carapace Pattern & Glowing Turquoise Immortal Essence Cracks
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(-7,-5);ctx.lineTo(0,-10);ctx.lineTo(7,-5);ctx.lineTo(7,2);ctx.lineTo(0,6);ctx.lineTo(-7,2);ctx.closePath();
ctx.moveTo(-7,-5);ctx.lineTo(-17,-2);ctx.moveTo(7,-5);ctx.lineTo(17,-2);ctx.moveTo(0,-10);ctx.lineTo(0,-14);
ctx.stroke();
// Ancient Wise Tortoise Neck & Head
const hg=ctx.createRadialGradient(24,-1,1,24,1,10);
hg.addColorStop(0,"#d9c598");hg.addColorStop(0.65,"#917e52");hg.addColorStop(1,"#3d331d");
ctx.fillStyle=hg;ctx.strokeStyle="#42351a";ctx.lineWidth=1.1;
ctx.beginPath();ctx.ellipse(25,0,9.5,6.5,0.08,0,Math.PI*2);ctx.fill();ctx.stroke();
// Wise Luminous Turquoise Eye & White Eyebrow
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.ellipse(28.5,-1.2,2.4,1.8,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#38e8a8";ctx.beginPath();ctx.arc(29,-1.2,1.2,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(25.5,-3.6);ctx.quadraticCurveTo(28.5,-5.2,31.5,-3.2);ctx.stroke();
// Flowing Immortal White Beard & Jade Whiskers
const wv=Math.sin(t*2.4)*2;
ctx.strokeStyle="#f0f7ff";ctx.lineWidth=1.8;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(27,5.5);ctx.quadraticCurveTo(30 + wv,13,22 + wv,18);
ctx.moveTo(29,4.5);ctx.quadraticCurveTo(34 + wv,11,29 + wv,16);
ctx.stroke();
ctx.restore();
},
drawHoundEmperor(ctx,x,y,t,col,facing) {
const breath=Math.sin(t*3.2)*0.8;
ctx.save();ctx.translate(x,y + breath);ctx.scale(facing==="left"? -1.48 :1.48,1.48);
// Ground Shadow & Beast Aura
const ag=ctx.createRadialGradient(0,0,4,0,0,26);
ag.addColorStop(0,"rgba(255,215,0,0.32)");ag.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=ag;ctx.beginPath();ctx.arc(0,0,26,0,Math.PI*2);ctx.fill();
ctx.fillStyle="rgba(0,0,0,0.48)";ctx.beginPath();ctx.ellipse(0,12,18,6.5,0,0,Math.PI*2);ctx.fill();
// Sweeping Bushy Tail
const wag=Math.sin(t*5)*3;
ctx.strokeStyle=col;ctx.lineWidth=3.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-14,-1);ctx.quadraticCurveTo(-22,-8 + wag,-19,-15 + wag);ctx.stroke();
// Muscular Legs with Golden Paw Guards
ctx.strokeStyle="#261c12";ctx.lineWidth=3.8;
ctx.beginPath();ctx.moveTo(-10,4);ctx.lineTo(-12,12);ctx.moveTo(-5,5);ctx.lineTo(-6,12);ctx.moveTo(6,5);ctx.lineTo(7,12);ctx.moveTo(11,4);ctx.lineTo(13,12);ctx.stroke();
// Muscular Fur Body
const bg=ctx.createLinearGradient(-15,-9,15,9);
bg.addColorStop(0,col);bg.addColorStop(0.65,"#3d2c1b");bg.addColorStop(1,"#1c140c");
ctx.fillStyle=bg;ctx.strokeStyle="#ffd700";ctx.lineWidth=1.1;
ctx.beginPath();ctx.ellipse(0,0,16,9.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Spiked Royal Mane & Gold Battle Collar
ctx.fillStyle="#241910";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.0;
ctx.beginPath();
ctx.moveTo(5,-9);ctx.lineTo(9,-14);ctx.lineTo(12,-9);ctx.lineTo(15,-12);ctx.lineTo(15,4);ctx.lineTo(6,6);ctx.closePath();ctx.fill();ctx.stroke();
// Fierce Hound Head, Pointed Ears & Snout
ctx.fillStyle=bg;
ctx.beginPath();ctx.ellipse(14.5,-5.5,7.2,5.6,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
// Ears
ctx.beginPath();ctx.moveTo(11,-10);ctx.lineTo(9,-16.5);ctx.lineTo(14.5,-11);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(14,-10);ctx.lineTo(16,-16);ctx.lineTo(18,-9.5);ctx.closePath();ctx.fill();ctx.stroke();
// Glowing Predator Eye & Sharp White Fangs
ctx.fillStyle="#ffe600";ctx.beginPath();ctx.arc(17.5,-6.5,1.9,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.moveTo(18,-2.5);ctx.lineTo(19,-0.2);ctx.lineTo(20,-2.5);ctx.closePath();ctx.fill();
ctx.restore();
},
// ==============================================================================
// WORLD 6 ARCHITECTURAL PRIMITIVES (CHIẾN TRƯỜNG NGOẠI VI TAM XOA SƠN)
// ==============================================================================
drawWarPavilionTent(ctx,x,y,t,opts={}) {
const roofA=opts.roofA||"#dfe6ed";
const roofB=opts.roofB||"#7c8c9e";
const trim=opts.trim||"#ffd700";
const wall=opts.wall||"#26303d";
const title=opts.title||"SOÁI TRƯỚNG";
ctx.save();ctx.translate(x,y);
// Ground drop shadow
ctx.fillStyle="rgba(0,0,0,0.48)";
ctx.beginPath();ctx.ellipse(10,16,94,54,0,0,Math.PI*2);ctx.fill();
// Stone base dais
ctx.fillStyle="#24201c";ctx.strokeStyle=trim;ctx.lineWidth=2;
ctx.beginPath();ctx.ellipse(0,10,88,48,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Tent cloth walls
ctx.fillStyle=wall;ctx.strokeStyle=trim;ctx.lineWidth=1.5;
ctx.fillRect(-72,-32,144,42);ctx.strokeRect(-72,-32,144,42);
// Open arched doorway
ctx.fillStyle="#0d0e14";
ctx.beginPath();ctx.moveTo(-22,10);ctx.lineTo(-22,-16);ctx.quadraticCurveTo(0,-28,22,-16);ctx.lineTo(22,10);ctx.closePath();ctx.fill();
ctx.strokeStyle=trim;ctx.stroke();
// Conical layered tent roof
const rg=ctx.createLinearGradient(0,-92,0,-26);
rg.addColorStop(0,roofA);rg.addColorStop(1,roofB);
ctx.fillStyle=rg;
ctx.beginPath();ctx.moveTo(-88,-28);ctx.quadraticCurveTo(-40,-58,0,-92);ctx.quadraticCurveTo(40,-58,88,-28);ctx.closePath();ctx.fill();
ctx.strokeStyle=trim;ctx.lineWidth=2.2;ctx.stroke();
// Roof rib seams
ctx.strokeStyle="rgba(255,255,255,0.28)";ctx.lineWidth=1.1;
for (const rx of [-50,-22,22,50]) {ctx.beginPath();ctx.moveTo(0,-90);ctx.lineTo(rx,-28);ctx.stroke();}
// Golden finial & fluttering pennant at apex
ctx.fillStyle=trim;ctx.beginPath();ctx.arc(0,-94,5,0,Math.PI*2);ctx.fill();
const wave=Math.sin(t*4 + x)*6;
ctx.fillStyle=trim;
ctx.beginPath();ctx.moveTo(0,-96);ctx.lineTo(32,-104 + wave);ctx.lineTo(26,-92 + wave);ctx.closePath();ctx.fill();
// Title banner
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(title,1,-108);
ctx.fillStyle=trim;ctx.fillText(title,0,-109);
ctx.restore();
},
drawWarBannerPole(ctx,x,y,t,flagCol="#b8860b",trimCol="#ffd700",charMark="正") {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.4)";ctx.beginPath();ctx.ellipse(8,6,14,6,0,0,Math.PI*2);ctx.fill();
// Stone anchor block
ctx.fillStyle="#453f38";ctx.strokeStyle="#8c7e6a";ctx.lineWidth=1.2;
ctx.fillRect(-8,-4,16,10);ctx.strokeRect(-8,-4,16,10);
// Tall spear shaft
ctx.strokeStyle="#7a6240";ctx.lineWidth=3.5;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-76);ctx.stroke();
// Spearhead
ctx.fillStyle="#e2e8f0";ctx.beginPath();ctx.moveTo(0,-88);ctx.lineTo(-4,-75);ctx.lineTo(4,-75);ctx.closePath();ctx.fill();
// Fluttering war banner
const w1=Math.sin(t*3.8 + x*0.03)*6;
const w2=Math.cos(t*4.2 + y*0.03)*5;
ctx.fillStyle=flagCol;ctx.strokeStyle=trimCol;ctx.lineWidth=1.4;
ctx.beginPath();
ctx.moveTo(2,-72);
ctx.quadraticCurveTo(22,-74 + w1,42,-68 + w2);
ctx.lineTo(36,-54 + w2);
ctx.lineTo(42,-40 + w2);
ctx.quadraticCurveTo(22,-46 + w1,2,-42);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.font="bold 13px Georgia";ctx.textAlign="center";ctx.fillStyle=trimCol;
ctx.fillText(charMark,20,-52 + w1*0.5);
ctx.restore();
},
drawCampfire(ctx,x,y,t,flameCol="#ff6b35") {
ctx.save();ctx.translate(x,y);
const g=ctx.createRadialGradient(0,-6,4,0,-6,56 + Math.sin(t*7)*6);
g.addColorStop(0,flameCol==="#c56cf0"?"rgba(197,108,240,0.42)" :"rgba(255,130,45,0.42)");
g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-6,58,0,Math.PI*2);ctx.fill();
// Ring of stones
ctx.fillStyle="#4f4842";
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4;
ctx.beginPath();ctx.arc(Math.cos(a)*16,Math.sin(a)*11,4.5,0,Math.PI*2);ctx.fill();
}
// Crossed charred logs
ctx.strokeStyle="#3d2414";ctx.lineWidth=4;
ctx.beginPath();ctx.moveTo(-12,-4);ctx.lineTo(12,4);ctx.moveTo(-12,4);ctx.lineTo(12,-4);ctx.stroke();
// Dancing fire tongues
const fh=18 + Math.sin(t*9 + x)*5;
ctx.fillStyle=flameCol;
ctx.beginPath();ctx.moveTo(-9,0);ctx.quadraticCurveTo(Math.sin(t*8)*4,-fh,0,-fh - 4);ctx.quadraticCurveTo(-Math.sin(t*7)*4,-fh*0.5,9,0);ctx.closePath();ctx.fill();
ctx.fillStyle="#fff2a6";ctx.beginPath();ctx.arc(0,-5,4.2,0,Math.PI*2);ctx.fill();
ctx.restore();
},
drawWatchtowerPlatform(ctx,x,y,t,trimCol="#ffd700",label="ĐÀI KỲ TRẬN PHÁP") {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.48)";ctx.fillRect(-68,-44,146,102);
// Timber/Stone Tower Base
ctx.fillStyle="#33291e";ctx.strokeStyle=trimCol;ctx.lineWidth=2.2;
ctx.fillRect(-64,-48,128,88);ctx.strokeRect(-64,-48,128,88);
// Inner Command Platform
ctx.fillStyle="#453728";ctx.fillRect(-54,-38,108,68);
ctx.strokeStyle="rgba(255,215,0,0.32)";ctx.lineWidth=1;ctx.strokeRect(-54,-38,108,68);
// Corner Watch Posts
for (const [cx,cy] of [[-58,-42],[58,-42],[-58,34],[58,34]]) {
ctx.fillStyle="#5c4932";ctx.strokeStyle=trimCol;ctx.lineWidth=1.4;
ctx.fillRect(cx - 5,cy - 22,10,26);ctx.strokeRect(cx - 5,cy - 22,10,26);
}
// Formation Flag Stand at Center
ctx.save();ctx.rotate(t*0.5);
ctx.strokeStyle=trimCol;ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(0,-4,24,0,Math.PI*2);ctx.stroke();ctx.restore();
ctx.font="bold 10.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(label,1,-56);
ctx.fillStyle=trimCol;ctx.fillText(label,0,-57);
ctx.restore();
},
drawSanChaCliffArch(ctx,x,y,t,riftOpen=false) {
ctx.save();ctx.translate(x,y);
// Twin jagged San Cha Mountain cliff peaks framing North Entrance
ctx.fillStyle="#241d1a";ctx.strokeStyle="#594a3d";ctx.lineWidth=2.5;
ctx.beginPath();ctx.moveTo(-420,90);ctx.lineTo(-340,-95);ctx.lineTo(-220,-50);ctx.lineTo(-140,85);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(420,90);ctx.lineTo(340,-95);ctx.lineTo(220,-50);ctx.lineTo(140,85);ctx.closePath();ctx.fill();ctx.stroke();
// Blessed Land Boundary Barrier OR Shattered Sky Rift!
if (riftOpen) {
const rg=ctx.createRadialGradient(0,-15,12,0,-15,155 + Math.sin(t*5)*10);
rg.addColorStop(0,"rgba(255,255,235,0.96)");
rg.addColorStop(0.4,"rgba(255,230,120,0.62)");
rg.addColorStop(0.75,"rgba(255,190,60,0.20)");
rg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=rg;ctx.beginPath();ctx.arc(0,-15,165,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=3;
ctx.beginPath();ctx.ellipse(0,-15,105,36,0,0,Math.PI*2);ctx.stroke();
ctx.font="bold 13px Georgia";ctx.textAlign="center";ctx.fillStyle="#fff2a6";
ctx.fillText("🌟 LỖ THỦNG MÀNG THAI PHÚC ĐỊA (THÁI CỔ QUANG QUYỀN)",0,-68);
} else {
ctx.strokeStyle="rgba(255,230,150,0.42)";ctx.lineWidth=4;
ctx.beginPath();ctx.moveTo(-165,-10);ctx.quadraticCurveTo(0,-55,165,-10);ctx.stroke();
ctx.font="bold 12px Georgia";ctx.textAlign="center";ctx.fillStyle="#d4af37";
ctx.fillText("⛰️ Màng Thai Đỉnh Tam Xoa Sơn (Sắp Hủy Diệt)",0,-48);
}
ctx.restore();
},
drawWhiteApePortalAndArmy(ctx,x,y,apes,t) {
ctx.save();
// Spinning Black Hole Portal opened by Thiết Bạch Kỳ's Third Eye!
ctx.save();ctx.translate(x,y);ctx.rotate(t*3.2);
const pg=ctx.createRadialGradient(0,0,6,0,0,58);
pg.addColorStop(0,"#030306");pg.addColorStop(0.55,"#3b1a5e");pg.addColorStop(1,"rgba(183,92,255,0)");
ctx.fillStyle=pg;ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#e0b3ff";ctx.lineWidth=2.6;
ctx.beginPath();ctx.arc(0,0,42,0,Math.PI*2);ctx.stroke();
ctx.restore();
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#e0b3ff";
ctx.fillText("🌀 Lỗ Đen Đại Quân Vượn Trắng (Thiết Bạch Kỳ)",x,y - 60);
// White Apes pouring out!
for (const a of apes) {
ctx.fillStyle="rgba(0,0,0,0.38)";ctx.beginPath();ctx.ellipse(a.x,a.y + 9,12,5,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#eef4fa";ctx.beginPath();ctx.arc(a.x,a.y,9.5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#8da1b2";ctx.lineWidth=1.2;ctx.stroke();
ctx.fillStyle="#ff3b30";ctx.fillRect(a.x + 2.5,a.y - 3,2.5,2.5);
}
ctx.restore();
},
drawShatteredBronzeRoofCrater(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
// Glowing Immemorial Light shaft pouring down into the shattered hall!
const g=ctx.createRadialGradient(0,0,18,0,0,220 + Math.sin(t*6)*12);
g.addColorStop(0,"rgba(255,255,235,0.92)");
g.addColorStop(0.38,"rgba(255,235,140,0.48)");
g.addColorStop(0.72,"rgba(255,205,70,0.16)");
g.addColorStop(1,"rgba(255,205,70,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,235,0,Math.PI*2);ctx.fill();
// Jagged bronze & stone rubble chunks around the blast crater
for (let i=0;i<14;i++) {
const a=(i*Math.PI*2)/14;
const dist=135 + (i % 3)*28;
const rx=Math.cos(a)*dist;
const ry=Math.sin(a)*(dist*0.76);
ctx.fillStyle=(i % 2===0)?"#4a3922" :"#2c2216";
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(rx - 10,ry - 4);ctx.lineTo(rx + 6,ry - 9);ctx.lineTo(rx + 12,ry + 5);ctx.lineTo(rx - 5,ry + 8);ctx.closePath();
ctx.fill();ctx.stroke();
}
ctx.restore();
},
drawJadeButterfly(ctx,x,y,scale,t) {
ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
const flap=Math.sin(t*11)*0.34;
const glow=ctx.createRadialGradient(0,0,2,0,0,32);
glow.addColorStop(0,"rgba(210,255,235,0.98)");
glow.addColorStop(0.48,"rgba(56,232,168,0.55)");
glow.addColorStop(1,"rgba(56,232,168,0)");
ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,32,0,Math.PI*2);ctx.fill();
for (const side of [-1,1]) {
ctx.save();ctx.scale(side*(0.82 + flap),1);
const wg=ctx.createLinearGradient(0,-14,21,13);
wg.addColorStop(0,"#ffffff");wg.addColorStop(0.42,"#5cf5b8");wg.addColorStop(1,"#0e5c3c");
ctx.fillStyle=wg;
ctx.beginPath();ctx.moveTo(0,-2);ctx.bezierCurveTo(9,-20,25,-15,19,0);ctx.bezierCurveTo(14,5,4,2,0,-2);ctx.fill();
ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(13,2,18,14,6,14);ctx.bezierCurveTo(2,12,1,6,0,1);ctx.fill();
ctx.strokeStyle="#eafff5";ctx.lineWidth=1;ctx.stroke();
ctx.strokeStyle="rgba(255,255,255,0.65)";ctx.lineWidth=0.6;
ctx.beginPath();ctx.moveTo(2,-2);ctx.quadraticCurveTo(10,-9,16,-6);ctx.moveTo(2,2);ctx.quadraticCurveTo(8,7,11,9);ctx.stroke();
ctx.restore();
}
ctx.fillStyle="#eafff5";ctx.beginPath();ctx.ellipse(0,0,2.2,8.5,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(-1,-8);ctx.quadraticCurveTo(-5,-14,-7,-13);ctx.moveTo(1,-8);ctx.quadraticCurveTo(5,-14,7,-13);ctx.stroke();
ctx.restore();
},
// ==============================================================================
// WORLD 7 ARCHITECTURAL PRIMITIVES (ĐỈNH NÚI ĐÃNG HỒN & ĐÃNG HỒN CUNG)
// ==============================================================================
drawCrystalSpire(ctx,x,y,r,t,col="#ff85d5",tallMult=1.85) {
ctx.save();ctx.translate(x,y);
// Soft crystal ground reflection & shadow
ctx.fillStyle="rgba(0,0,0,0.38)";
ctx.beginPath();ctx.ellipse(8,10,r*1.15,r*0.48,0.15,0,Math.PI*2);ctx.fill();
const gl=ctx.createRadialGradient(0,-r*0.6,2,0,-r*0.6,r*1.65);
gl.addColorStop(0,col==="#ff85d5"?"rgba(255,133,213,0.32)" :"rgba(197,108,240,0.32)");
gl.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,-r*0.6,r*1.65,0,Math.PI*2);ctx.fill();

// Secondary side crystal shard
ctx.fillStyle=col==="#ff85d5"?"#b83b92" :"#6c2ea8";
ctx.strokeStyle="#ffe6f7";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(r*0.2,4);ctx.lineTo(r*0.95,-r*tallMult*0.62);ctx.lineTo(r*0.72,6);ctx.closePath();ctx.fill();ctx.stroke();

// Main faceted crystal spire
const cg=ctx.createLinearGradient(-r*0.7,-r*tallMult,r*0.7,r*0.3);
cg.addColorStop(0,"#ffffff");
cg.addColorStop(0.28,col);
cg.addColorStop(0.75,col==="#ff85d5"?"#9c2978" :"#582191");
cg.addColorStop(1,"#2b0d33");
ctx.fillStyle=cg;
ctx.beginPath();
ctx.moveTo(0,-r*tallMult);
ctx.lineTo(r*0.72,-r*0.25);
ctx.lineTo(r*0.48,8);
ctx.lineTo(-r*0.48,8);
ctx.lineTo(-r*0.72,-r*0.25);
ctx.closePath();
ctx.fill();
ctx.strokeStyle="#ffe6f7";ctx.lineWidth=1.4;ctx.stroke();

// Inner facet highlight ridge
ctx.strokeStyle="rgba(255,255,255,0.62)";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(0,-r*tallMult);ctx.lineTo(-r*0.14,-r*0.2);ctx.lineTo(-r*0.48,8);ctx.stroke();
ctx.restore();
},
drawCrystalLantern(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
const g=ctx.createRadialGradient(0,-26,2,0,-26,48 + Math.sin(t*4 + x)*5);
g.addColorStop(0,"rgba(255,175,235,0.52)");g.addColorStop(1,"rgba(255,133,213,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-26,50,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#45214a";ctx.strokeStyle="#ffb8e6";ctx.lineWidth=1.3;
ctx.fillRect(-7,-2,14,10);ctx.fillRect(-4,-21,8,19);
ctx.fillStyle="#ff9be0";
ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(7,-26);ctx.lineTo(0,-19);ctx.lineTo(-7,-26);ctx.closePath();ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.1;ctx.stroke();
ctx.restore();
},
drawNineTailedFoxStatue(ctx,x,y,facing=1) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.beginPath();ctx.ellipse(0,14,28,12,0,0,Math.PI*2);ctx.fill();
// Pink-marble carved pedestal
ctx.fillStyle="#4a224d";ctx.strokeStyle="#ffb8e6";ctx.lineWidth=1.6;
ctx.fillRect(-24,0,48,16);ctx.strokeRect(-24,0,48,16);
ctx.scale(facing,1);
// Fan of crystalline fox tails behind statue
ctx.fillStyle="#d472b8";ctx.strokeStyle="#ffe6f7";ctx.lineWidth=1;
for (let i=-2;i<=2;i++) {
ctx.save();ctx.translate(-8,-12);ctx.rotate(-0.45 + i*0.24);
ctx.beginPath();ctx.ellipse(-10,-8,14,4.5,-0.3,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.restore();
}
// Seated graceful white-pink jade fox body & head
const fg=ctx.createLinearGradient(-10,-36,12,2);
fg.addColorStop(0,"#fff0fa");fg.addColorStop(0.55,"#e89fd0");fg.addColorStop(1,"#782e69");
ctx.fillStyle=fg;
ctx.beginPath();ctx.ellipse(0,-13,12,15,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(6,-29,8.5,0,Math.PI*2);ctx.fill();ctx.stroke();
// Twin pointed fox ears
ctx.beginPath();ctx.moveTo(1,-35);ctx.lineTo(-2,-46);ctx.lineTo(5,-37);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(7,-36);ctx.lineTo(10,-46);ctx.lineTo(12,-35);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(10,-30,2,0,Math.PI*2);ctx.fill();
ctx.restore();
},
drawDangHunPalace(ctx,x,y,t) {
ctx.save();
// 2-tier Crystal Palace Foundation Platform
this.drawStonePlatform(ctx,x - 360,y - 190,720,390,{
baseCol:"#2e1036",topCol:"#47194f",edgeCol:"#ffb8e6",gridCol:"rgba(255,184,230,0.14)",tileSize:48,bevel:16
});
this.drawStonePlatform(ctx,x - 310,y - 155,620,320,{
baseCol:"#3b1442",topCol:"#571e60",edgeCol:"#ffd700",gridCol:"rgba(255,215,0,0.12)",tileSize:44,bevel:10
});

// Grand 8-Step Pink Crystal Staircase leading down to Summit Altar
this.drawGrandStaircase(ctx,x - 115,y + 195,230,145,8,{
topCol:"#7a2d7c",riserCol:"#38123d",trimCol:"#ffb8e6"
});

// Palace Main Facade & Double-Eaved Upturned Crystal Roof!
ctx.save();ctx.translate(x,y - 50);
// Palace rear wall & arched crimson-jade double gates
ctx.fillStyle="#2e1038";ctx.strokeStyle="#ffd700";ctx.lineWidth=2.4;
ctx.fillRect(-230,-95,460,150);ctx.strokeRect(-230,-95,460,150);
// Glowing inner sanctum doors
const doorG=ctx.createLinearGradient(0,-55,0,55);
doorG.addColorStop(0,"#ff85d5");doorG.addColorStop(1,"#4a1452");
ctx.fillStyle=doorG;
ctx.beginPath();ctx.moveTo(-58,55);ctx.lineTo(-58,-28);ctx.quadraticCurveTo(0,-66,58,-28);ctx.lineTo(58,55);ctx.closePath();ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.5;ctx.stroke();

// 6 Glowing Crystal Palace Columns along veranda
for (const px of [-205,-125,-72,72,125,205]) {
const cg=ctx.createLinearGradient(px - 10,0,px + 10,0);
cg.addColorStop(0,"#5e1b66");cg.addColorStop(0.5,"#ffb8e6");cg.addColorStop(1,"#3b1042");
ctx.fillStyle=cg;ctx.fillRect(px - 10,-92,20,148);
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;ctx.strokeRect(px - 10,-92,20,148);
}

// Lower Sweeping Palace Roof Eaves
const r1=ctx.createLinearGradient(0,-152,0,-88);
r1.addColorStop(0,"#ff9be0");r1.addColorStop(0.5,"#9c2978");r1.addColorStop(1,"#3d1145");
ctx.fillStyle=r1;
ctx.beginPath();ctx.moveTo(-290,-86);ctx.quadraticCurveTo(-245,-118,-210,-142);ctx.lineTo(210,-142);ctx.quadraticCurveTo(245,-118,290,-86);ctx.closePath();
ctx.fill();ctx.strokeStyle="#ffd700";ctx.lineWidth=2.4;ctx.stroke();

// Upper Second-Tier Imperial Roof
const r2=ctx.createLinearGradient(0,-225,0,-142);
r2.addColorStop(0,"#ffe0f7");r2.addColorStop(0.45,"#c43b9a");r2.addColorStop(1,"#571863");
ctx.fillStyle=r2;
ctx.beginPath();ctx.moveTo(-205,-142);ctx.quadraticCurveTo(-150,-185,0,-222);ctx.quadraticCurveTo(150,-185,205,-142);ctx.closePath();
ctx.fill();ctx.strokeStyle="#ffd700";ctx.lineWidth=2.6;ctx.stroke();

// Radiant Golden-Pink Pearl Finial atop Roof Ridge
const pG=ctx.createRadialGradient(0,-232,3,0,-232,34 + Math.sin(t*4)*5);
pG.addColorStop(0,"#ffffff");pG.addColorStop(0.4,"#ffd700");pG.addColorStop(1,"rgba(255,133,213,0)");
ctx.fillStyle=pG;ctx.beginPath();ctx.arc(0,-232,36,0,Math.PI*2);ctx.fill();

// Imperial Gold Plaque
ctx.fillStyle="#240b2b";ctx.strokeStyle="#ffd700";ctx.lineWidth=2.2;
ctx.fillRect(-86,-126,172,28);ctx.strokeRect(-86,-126,172,28);
ctx.font="bold 14px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText("ĐÃNG HỒN CUNG",0,-107);
ctx.restore();
ctx.restore();
},
drawCrystalSummitAltar(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
// Radiant Pink Soul-Shaking Mountain Pulse Waves
for (let wv=0;wv<2;wv++) {
const p=((t*0.35 + wv*0.5) % 1);
ctx.strokeStyle=`rgba(255,155,224,${(1 - p)*0.48})`;ctx.lineWidth=2.5;
ctx.beginPath();ctx.ellipse(0,0,160 + p*240,115 + p*175,0,0,Math.PI*2);ctx.stroke();
}
ctx.fillStyle="rgba(0,0,0,0.48)";ctx.beginPath();ctx.ellipse(0,16,245,172,0,0,Math.PI*2);ctx.fill();
const drawOct=(rx,ry,fill,stroke,lw)=>{
ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=lw;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*rx;const py=Math.sin(a)*ry;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
};
drawOct(238,164,"#47194f","#ffb8e6",3.0);
drawOct(194,132,"#592063","#ffd700",1.8);
// Spinning Hu Immortal Blessed Land Array
ctx.save();ctx.scale(1,0.68);ctx.rotate(t*0.38);
ctx.strokeStyle="rgba(255,215,0,0.72)";ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,0,118,0,Math.PI*2);ctx.stroke();ctx.restore();
ctx.font="bold 12.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText("🦊 ĐỈNH ĐÃNG HỒN SƠN • PHÚC ĐỊA HỒ TIÊN",1,-176);
ctx.fillStyle="#ffd1f2";ctx.fillText("🦊 ĐỈNH ĐÃNG HỒN SƠN • PHÚC ĐỊA HỒ TIÊN",0,-177);
ctx.restore();
}
});
})(window);

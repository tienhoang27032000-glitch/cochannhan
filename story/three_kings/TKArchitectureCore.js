(function (global) {
"use strict";
global.ThreeKingsWorlds=global.ThreeKingsWorlds||{};
global.ThreeKingsWorlds.Arch={
drawStonePlatform(ctx,x,y,w,h,opts={}) {
const baseCol=opts.baseCol||"#241c13";
const topCol=opts.topCol||"#332719";
const edgeCol=opts.edgeCol||"#b89758";
const bevel=opts.bevel||12;

ctx.save();
ctx.fillStyle="rgba(0,0,0,0.48)";
ctx.fillRect(x + 10,y + 12,w,h);
ctx.fillStyle=baseCol;
ctx.fillRect(x,y + bevel,w,h);
ctx.strokeStyle="#16100a";
ctx.lineWidth=2;
ctx.strokeRect(x,y + bevel,w,h);
ctx.fillStyle=topCol;
ctx.fillRect(x,y,w,h);
ctx.strokeStyle=opts.gridCol||"rgba(212,175,55,0.11)";
ctx.lineWidth=1;
const step=opts.tileSize||48;
ctx.beginPath();
for (let gx=x + step;gx<x + w;gx+=step) {ctx.moveTo(gx,y);ctx.lineTo(gx,y + h);}
for (let gy=y + step;gy<y + h;gy+=step) {ctx.moveTo(x,gy);ctx.lineTo(x + w,gy);}
ctx.stroke();
ctx.strokeStyle=edgeCol;ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);
ctx.strokeStyle="rgba(255,234,167,0.35)";ctx.lineWidth=1;ctx.strokeRect(x + 8,y + 8,w - 16,h - 16);
const corners=[[x + 12,y + 12],[x + w - 12,y + 12],[x + 12,y + h - 12],[x + w - 12,y + h - 12]];
ctx.fillStyle=edgeCol;
for (const [cx,cy] of corners) {ctx.beginPath();ctx.arc(cx,cy,4.5,0,Math.PI*2);ctx.fill();}
ctx.restore();
},
drawGrandStaircase(ctx,x,y,w,h,steps=6,opts={}) {
const topCol=opts.topCol||"#4a3b26";
const riserCol=opts.riserCol||"#261d12";
const trimCol=opts.trimCol||"#d4af37";
const stepH=h / steps;
ctx.save();
ctx.fillStyle="rgba(0,0,0,0.42)";
ctx.fillRect(x - 10,y + 6,w + 20,h + 6);
for (let i=0;i<steps;i++) {
const sy=y + i*stepH;
const sw=w + i*4;
const sx=x - i*2;
ctx.fillStyle=topCol;ctx.fillRect(sx,sy,sw,stepH - 3);
ctx.fillStyle=riserCol;ctx.fillRect(sx,sy + stepH - 3,sw,3);
ctx.strokeStyle="rgba(212,175,55,0.28)";ctx.lineWidth=1;ctx.strokeRect(sx,sy,sw,stepH);
}
const rampW=Math.min(46,w*0.28);
ctx.fillStyle="#3a2d1b";
ctx.fillRect(x + (w - rampW)/2,y,rampW,h);
ctx.strokeStyle=trimCol;ctx.lineWidth=1.5;
ctx.strokeRect(x + (w - rampW)/2,y,rampW,h);
ctx.strokeStyle="rgba(255,234,167,0.35)";
for (let ry=y + 12;ry<y + h - 8;ry+=16) {
ctx.beginPath();ctx.arc(x + w/2,ry,rampW*0.28,0,Math.PI);ctx.stroke();
}
for (const side of [-1,1]) {
const bx=side<0?(x - 14) :(x + w + 2);
ctx.fillStyle="#52422c";ctx.strokeStyle=trimCol;ctx.lineWidth=1.5;
ctx.fillRect(bx,y - 4,12,h + 8);ctx.strokeRect(bx,y - 4,12,h + 8);
ctx.fillStyle=trimCol;ctx.fillRect(bx - 2,y - 8,16,8);ctx.fillRect(bx - 2,y + h + 2,16,8);
}
ctx.restore();
},
drawOrnateBronzePillar(ctx,x,y,t,scale=1.0,accentCol="#ffd700") {
ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
ctx.fillStyle="rgba(0,0,0,0.45)";
ctx.beginPath();ctx.ellipse(16,12,24,13,0.3,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#453827";ctx.strokeStyle="#b89758";ctx.lineWidth=1.8;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*22;const py=Math.sin(a)*19;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
const colGrad=ctx.createLinearGradient(-13,0,13,0);
colGrad.addColorStop(0,"#2a1f10");colGrad.addColorStop(0.35,"#7d6236");colGrad.addColorStop(0.55,"#b89352");colGrad.addColorStop(1,"#21170b");
ctx.fillStyle=colGrad;ctx.fillRect(-13,-46,26,48);
ctx.strokeStyle=accentCol;ctx.lineWidth=1.2;ctx.strokeRect(-13,-46,26,48);
ctx.strokeStyle=accentCol;ctx.globalAlpha=0.6;ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(-12,-8);ctx.bezierCurveTo(10,-16,-10,-28,12,-38);ctx.stroke();
ctx.globalAlpha=1;
ctx.fillStyle="#594321";ctx.fillRect(-19,-56,38,11);
ctx.strokeStyle=accentCol;ctx.strokeRect(-19,-56,38,11);
ctx.fillStyle="#8a6c34";ctx.beginPath();ctx.arc(0,-51,6,0,Math.PI*2);ctx.fill();
ctx.restore();
},
drawIncenseBrazier(ctx,x,y,t,flameCol="#38e8a8") {
ctx.save();ctx.translate(x,y);
const g=ctx.createRadialGradient(0,-14,4,0,-14,54 + Math.sin(t*4)*5);
g.addColorStop(0,flameCol==="#38e8a8"?"rgba(56,232,168,0.34)" :(flameCol==="#ff5733"?"rgba(255,95,45,0.38)" :"rgba(255,215,85,0.36)"));
g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-14,58,0,Math.PI*2);ctx.fill();
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.beginPath();ctx.ellipse(0,8,18,8,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#6e5630";ctx.lineWidth=3;
ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-12,9);ctx.moveTo(9,0);ctx.lineTo(12,9);ctx.moveTo(0,2);ctx.lineTo(0,11);ctx.stroke();
const bGrad=ctx.createLinearGradient(-15,-12,15,4);
bGrad.addColorStop(0,"#3a2b16");bGrad.addColorStop(0.5,"#94743e");bGrad.addColorStop(1,"#261b0d");
ctx.fillStyle=bGrad;ctx.beginPath();ctx.ellipse(0,-4,15,10,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.4;ctx.stroke();
const fh=14 + Math.sin(t*7 + x)*4;
ctx.fillStyle=flameCol;
ctx.beginPath();ctx.moveTo(-7,-8);ctx.quadraticCurveTo(Math.sin(t*6)*4,-8 - fh,0,-10 - fh);ctx.quadraticCurveTo(-Math.sin(t*5)*3,-8 - fh*0.5,7,-8);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,-11,3.5,0,Math.PI*2);ctx.fill();
ctx.restore();
},
drawNineDragonBronzeCauldron(ctx,x,y,t,refStageIdx=-1,promptLabel=null) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.52)";ctx.beginPath();ctx.ellipse(0,14,78,52,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#21190f";ctx.strokeStyle="#d4af37";ctx.lineWidth=2.5;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*72;const py=Math.sin(a)*46;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.save();ctx.scale(1,0.64);ctx.rotate(t*0.35);
ctx.strokeStyle="rgba(126,247,205,0.65)";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.stroke();ctx.restore();
ctx.strokeStyle="#7d6133";ctx.lineWidth=6.5;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-22,2);ctx.quadraticCurveTo(-30,18,-25,25);ctx.moveTo(22,2);ctx.quadraticCurveTo(30,18,25,25);ctx.moveTo(0,8);ctx.lineTo(0,28);ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=3.5;
ctx.beginPath();ctx.arc(-34,-18,9,Math.PI*0.3,Math.PI*1.65);ctx.stroke();
ctx.beginPath();ctx.arc(34,-18,9,-Math.PI*0.65,Math.PI*0.7);ctx.stroke();
const cGrad=ctx.createRadialGradient(-10,-16,6,0,-10,38);
cGrad.addColorStop(0,"#c49e59");cGrad.addColorStop(0.5,"#6e5429");cGrad.addColorStop(1,"#24190a");
ctx.fillStyle=cGrad;ctx.beginPath();ctx.ellipse(0,-10,35,24,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.stroke();
ctx.strokeStyle="rgba(255,230,140,0.55)";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(0,-6,28,0.2,Math.PI - 0.2);ctx.stroke();
ctx.fillStyle="#142e24";ctx.beginPath();ctx.ellipse(0,-22,26,11,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffeaa7";ctx.lineWidth=2;ctx.stroke();
const stageCols=["#5cc995","#5cc995","#ff3b30","#ff7675","#ffd700"];
const colMain=(refStageIdx>=0)?stageCols[Math.min(4,refStageIdx)] :"#38e8a8";
const flGlow=ctx.createRadialGradient(0,-34,4,0,-34,50 + Math.sin(t*5)*6);
flGlow.addColorStop(0,"rgba(255,255,255,0.95)");flGlow.addColorStop(0.38,colMain);flGlow.addColorStop(0.72,"rgba(255,215,0,0.24)");flGlow.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=flGlow;ctx.beginPath();ctx.arc(0,-34,54,0,Math.PI*2);ctx.fill();
if (refStageIdx>=0) {
// Evolving floating alchemy cloud right above the cauldron!
const cy=-52 + Math.sin(t*3.2)*4;
ctx.save();
ctx.fillStyle=colMain;ctx.globalAlpha=0.52;
ctx.beginPath();ctx.ellipse(0,cy,32,18,0,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=0.92;
ctx.strokeStyle="#fff2a6";ctx.lineWidth=1.5;
if (refStageIdx===1) {
// Cỏ dại phương hoa
ctx.fillStyle="#5cc995";ctx.fillRect(-16,cy,32,6);
ctx.fillStyle="#ffd700";
for (const fx of [-10,0,10]) {ctx.beginPath();ctx.arc(fx,cy - 2,3,0,Math.PI*2);ctx.fill();}
} else if (refStageIdx===2||refStageIdx===3) {
// Huyết hải & đồng ruộng lúa đỏ
ctx.fillStyle="#c0392b";ctx.beginPath();ctx.ellipse(0,cy + 2,24,11,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ff9999";
for (let sx=-14;sx<=14;sx+=7) {ctx.beginPath();ctx.moveTo(sx,cy + 5);ctx.lineTo(sx + Math.sin(t*5 + sx)*2,cy - 8);ctx.stroke();}
} else if (refStageIdx>=4) {
// Năm trăm tuổi thành thu: bông lúa vàng rực / hoa vàng vân máu đỏ
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(0,cy,14,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#e03e3e";ctx.lineWidth=1.4;ctx.stroke();
}
ctx.restore();
}
for (let r=0;r<3;r++) {
const p=((t*0.6 + r*0.33) % 1);
ctx.save();ctx.globalAlpha=(1 - p)*0.65;ctx.strokeStyle=colMain;ctx.lineWidth=1.5;
ctx.beginPath();ctx.ellipse(Math.sin(t*2 + r)*4,-28 - p*38,14 + p*12,5 + p*4,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}
const lbl=promptLabel||(refStageIdx>=0?["Khói Xanh & Ánh Vàng","🌼 Cỏ Dại Phương Hoa","🩸 Huyết Khí Như Biển","🌿 Cổ Thọ 300 Năm","🌾 Cổ Thọ 500 Năm"][Math.min(4,refStageIdx)] :"🔥 Cửu Long Thanh Đồng Đỉnh");
ctx.font="bold 12px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(lbl,1,-78);
ctx.fillStyle="#ffeaa7";ctx.fillText(lbl,0,-79);
ctx.restore();
},
drawBronzeToriiGate(ctx,x,y,t,plaqueText="THANH ĐỒNG ĐẠI ĐIỆN",bannerCol="#7a1616",accentCol="#ffd700") {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.fillRect(-130,-10,260,34);
const cols=[-115,-48,48,115];
for (const cx of cols) {
ctx.fillStyle="#453520";ctx.strokeStyle=accentCol;ctx.lineWidth=1.6;
ctx.fillRect(cx - 10,-62,20,76);ctx.strokeRect(cx - 10,-62,20,76);
ctx.fillStyle="#594a38";ctx.fillRect(cx - 14,8,28,12);ctx.strokeRect(cx - 14,8,28,12);
}
ctx.fillStyle="#3a2a16";ctx.strokeStyle=accentCol;ctx.lineWidth=1.8;
ctx.fillRect(-135,-58,270,14);ctx.strokeRect(-135,-58,270,14);
const roofG=ctx.createLinearGradient(0,-94,0,-56);
roofG.addColorStop(0,"#7a6234");roofG.addColorStop(0.5,"#42331b");roofG.addColorStop(1,"#1f170c");
ctx.fillStyle=roofG;
ctx.beginPath();ctx.moveTo(-152,-56);ctx.quadraticCurveTo(-132,-74,-115,-82);ctx.lineTo(115,-82);ctx.quadraticCurveTo(132,-74,152,-56);ctx.closePath();
ctx.fill();ctx.strokeStyle=accentCol;ctx.lineWidth=2.2;ctx.stroke();
ctx.fillStyle="#1f140b";ctx.strokeStyle=accentCol;ctx.lineWidth=2;
ctx.fillRect(-68,-78,136,22);ctx.strokeRect(-68,-78,136,22);
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle=accentCol;
ctx.fillText(plaqueText,0,-63);
for (const side of [-1,1]) {
const sw=Math.sin(t*2.4 + side)*5;
ctx.fillStyle=bannerCol;ctx.strokeStyle=accentCol;ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(side*82,-44);ctx.lineTo(side*96,-44);ctx.lineTo(side*96 + sw,-4);ctx.lineTo(side*89 + sw,-12);ctx.lineTo(side*82 + sw,-4);ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.restore();
},
drawStoneHoundStatue(ctx,x,y,facing=1,eyeCol="#7ef7c4") {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.beginPath();ctx.ellipse(0,12,24,11,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#453f38";ctx.strokeStyle="#b89758";ctx.lineWidth=1.6;
ctx.fillRect(-20,-2,40,16);ctx.strokeRect(-20,-2,40,16);
ctx.scale(facing,1);
const stG=ctx.createLinearGradient(-12,-34,12,0);
stG.addColorStop(0,"#8c857b");stG.addColorStop(1,"#3d3832");
ctx.fillStyle=stG;
ctx.beginPath();ctx.ellipse(-2,-14,13,15,0.15,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#1f1c18";ctx.lineWidth=1.2;ctx.stroke();
ctx.beginPath();ctx.arc(6,-28,9,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(2,-35);ctx.lineTo(1,-44);ctx.lineTo(7,-36);ctx.closePath();ctx.fill();
ctx.fillStyle=eyeCol;ctx.beginPath();ctx.arc(10,-29,2.2,0,Math.PI*2);ctx.fill();
ctx.restore();
},
drawAncientStele(ctx,x,y,t,label,glowCol="#ffd700") {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.42)";ctx.beginPath();ctx.ellipse(0,10,20,8,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#474139";ctx.strokeStyle="#8a7c66";ctx.lineWidth=1.4;
ctx.beginPath();ctx.ellipse(0,4,18,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
const tg=ctx.createLinearGradient(-12,-42,12,0);
tg.addColorStop(0,"#635c52");tg.addColorStop(1,"#2e2a25");
ctx.fillStyle=tg;
ctx.beginPath();ctx.moveTo(-12,2);ctx.lineTo(-12,-36);ctx.quadraticCurveTo(0,-48,12,-36);ctx.lineTo(12,2);ctx.closePath();
ctx.fill();ctx.strokeStyle=glowCol;ctx.lineWidth=1.3;ctx.stroke();
ctx.strokeStyle=glowCol;ctx.globalAlpha=0.55 + Math.sin(t*3)*0.3;ctx.lineWidth=1.2;
for (let ry=-30;ry<=-8;ry+=7) {ctx.beginPath();ctx.moveTo(-6,ry);ctx.lineTo(6,ry);ctx.stroke();}
ctx.globalAlpha=1;
ctx.font="bold 10.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(label,1,-51);
ctx.fillStyle=glowCol;ctx.fillText(label,0,-52);
ctx.restore();
},
drawStoneLantern(ctx,x,y,t,flameCol="#ffd700") {
ctx.save();ctx.translate(x,y);
const g=ctx.createRadialGradient(0,-24,2,0,-24,42 + Math.sin(t*5 + x)*4);
g.addColorStop(0,flameCol==="#38e8a8"?"rgba(56,232,168,0.42)" :(flameCol==="#5aa9e6"?"rgba(90,169,230,0.44)" :(flameCol==="#ff5733"?"rgba(255,90,45,0.44)" :"rgba(255,215,90,0.40)")));
g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-24,44,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#454038";ctx.strokeStyle="#221e1a";ctx.lineWidth=1.2;
ctx.fillRect(-7,-2,14,10);ctx.fillRect(-4,-20,8,18);
ctx.fillStyle=flameCol;ctx.fillRect(-5,-29,10,9);
ctx.strokeStyle="#5c554a";ctx.strokeRect(-6,-30,12,11);
ctx.fillStyle="#3a352e";
ctx.beginPath();ctx.moveTo(-12,-29);ctx.lineTo(0,-38);ctx.lineTo(12,-29);ctx.closePath();ctx.fill();
ctx.restore();
},
drawInheritancePillar(ctx,x,y,t,colCore,colGlow,label) {
ctx.save();
const w=38 + Math.sin(t*4)*5;
const g=ctx.createLinearGradient(x - w,y,x + w,y);
g.addColorStop(0,"rgba(0,0,0,0)");
g.addColorStop(0.32,colGlow);
g.addColorStop(0.5,colCore);
g.addColorStop(0.68,colGlow);
g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;
ctx.fillRect(x - w,y - 340,w*2,340);
// Floor impact halo
const fg=ctx.createRadialGradient(x,y,6,x,y,64);
fg.addColorStop(0,colCore);fg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(x,y,64,34,0,0,Math.PI*2);ctx.fill();
ctx.font="bold 12px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(label,x + 1,y - 346);
ctx.fillStyle="#ffffff";ctx.fillText(label,x,y - 347);
ctx.restore();
},
// ==============================================================================
// WORLD 2 ARCHITECTURAL PRIMITIVES (ĐỘC MÙ TRÚC LÂM)
// ==============================================================================
drawBambooToriiGate(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.fillRect(-105,-4,210,24);
for (const side of [-1,1]) {
ctx.fillStyle="#33423b";ctx.strokeStyle="#5c7d6e";ctx.lineWidth=1.8;
ctx.fillRect(side*78 - 10,-68,20,78);ctx.strokeRect(side*78 - 10,-68,20,78);
ctx.fillStyle="#216e4e";ctx.fillRect(side*78 - 8,-20,16,12);
}
ctx.fillStyle="#184d3b";ctx.strokeStyle="#38e8a8";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(-116,-64);ctx.quadraticCurveTo(0,-84,116,-64);ctx.lineTo(106,-52);ctx.quadraticCurveTo(0,-66,-106,-52);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#0d261d";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.4;
ctx.fillRect(-54,-68,108,19);ctx.strokeRect(-54,-68,108,19);
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText("ĐỘC MÙ TRÚC LÂM",0,-55);
ctx.restore();
},
drawToxicJadePond(ctx,x,y,rx,ry,t) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="#1a2923";ctx.beginPath();ctx.ellipse(0,0,rx + 18,ry + 14,0,0,Math.PI*2);ctx.fill();
const wg=ctx.createRadialGradient(0,-10,30,0,0,rx);
wg.addColorStop(0,"#1f8a63");wg.addColorStop(0.55,"#12543e");wg.addColorStop(1,"#09291e");
ctx.fillStyle=wg;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#38e8a8";ctx.lineWidth=2.5;ctx.stroke();
for (let i=0;i<14;i++) {
const ang=i*2.3 + t*0.18;const dist=(0.25 + ((i*0.19) % 0.65));
const bx=Math.cos(ang)*rx*dist;const by=Math.sin(ang)*ry*dist;
const bp=((t*0.7 + i*0.23) % 1);
ctx.strokeStyle=`rgba(126,247,196,${(1 - bp)*0.55})`;ctx.lineWidth=1.4;
ctx.beginPath();ctx.ellipse(bx,by,5 + bp*18,3 + bp*10,0,0,Math.PI*2);ctx.stroke();
}
ctx.restore();
},
drawWoodenBridge(ctx,x,y,w,h,vertical=true,opts={}) {
const deckCol=opts.deckCol||"#4a3522";
const railCol=opts.railCol||"#6b4d32";
const trimCol=opts.trimCol||"#b89758";
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.fillRect(-w/2 + 6,-h/2 + 8,w,h);
ctx.fillStyle=deckCol;ctx.fillRect(-w/2,-h/2,w,h);
ctx.strokeStyle="#1a1410";ctx.lineWidth=1.6;
if (vertical) {
for (let py=-h/2 + 12;py<h/2;py+=14) {ctx.beginPath();ctx.moveTo(-w/2,py);ctx.lineTo(w/2,py);ctx.stroke();}
for (const side of [-1,1]) {
const rx=side*(w/2 - 5);
ctx.fillStyle=railCol;ctx.strokeStyle=trimCol;ctx.lineWidth=1.4;
ctx.fillRect(rx - 4,-h/2,8,h);ctx.strokeRect(rx - 4,-h/2,8,h);
for (let py=-h/2;py<=h/2;py+=h/4) {ctx.fillStyle=trimCol;ctx.fillRect(rx - 5,py - 4,10,8);}
}
} else {
for (let px=-w/2 + 12;px<w/2;px+=14) {ctx.beginPath();ctx.moveTo(px,-h/2);ctx.lineTo(px,h/2);ctx.stroke();}
for (const side of [-1,1]) {
const ry=side*(h/2 - 5);
ctx.fillStyle=railCol;ctx.strokeStyle=trimCol;ctx.lineWidth=1.4;
ctx.fillRect(-w/2,ry - 4,w,8);ctx.strokeRect(-w/2,ry - 4,w,8);
}
}
ctx.restore();
},
drawOctagonalJadePavilion(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.52)";ctx.beginPath();ctx.ellipse(0,18,215,155,0,0,Math.PI*2);ctx.fill();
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
drawOct(205,148,"#24332d","#38e8a8",2.6);
drawOct(172,122,"#1b2924","#7ef7c4",1.6);
ctx.save();ctx.scale(1,0.72);ctx.rotate(-t*0.3);
ctx.strokeStyle="rgba(56,232,168,0.55)";ctx.lineWidth=2;
ctx.beginPath();ctx.arc(0,0,108,0,Math.PI*2);ctx.stroke();ctx.restore();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*156;const py=Math.sin(a)*110;
ctx.fillStyle="#103629";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(px,py,10,0,Math.PI*2);ctx.fill();ctx.stroke();
const lg=ctx.createRadialGradient(px,py - 12,1,px,py - 12,18);
lg.addColorStop(0,"rgba(126,247,196,0.75)");lg.addColorStop(1,"rgba(56,232,168,0)");
ctx.fillStyle=lg;ctx.beginPath();ctx.arc(px,py - 12,18,0,Math.PI*2);ctx.fill();
}
ctx.save();
ctx.strokeStyle="#196b4d";ctx.lineWidth=18;ctx.globalAlpha=0.72;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4 + Math.PI/8;
const px=Math.cos(a)*182;const py=Math.sin(a)*128 - 14;
if (i===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.stroke();ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.globalAlpha=0.88;ctx.stroke();
ctx.restore();
ctx.font="bold 13px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText("🏯 ĐÌNH ĐỘC TRÚC BÁT GIÁC",1,-148);
ctx.fillStyle="#7ef7c4";ctx.fillText("🏯 ĐÌNH ĐỘC TRÚC BÁT GIÁC",0,-149);
ctx.restore();
},
drawBambooCluster(ctx,x,y,r,t,seed=0) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.38)";ctx.beginPath();ctx.ellipse(6,8,r*1.15,r*0.52,0,0,Math.PI*2);ctx.fill();
const sway=Math.sin(t*1.9 + seed)*4.5;
for (let i=-2;i<=2;i++) {
const bx=i*7.5;const bh=r*1.8 + ((i*13 + seed*7) % 18);
const bGrad=ctx.createLinearGradient(bx - 3,0,bx + 3,0);
bGrad.addColorStop(0,"#0d3d2b");bGrad.addColorStop(0.5,"#2ea877");bGrad.addColorStop(1,"#124f38");
ctx.strokeStyle=bGrad;ctx.lineWidth=5.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(bx,4);ctx.quadraticCurveTo(bx + sway*0.4,-bh*0.5,bx + sway,-bh);ctx.stroke();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.1;
for (let s=0.3;s<=0.85;s+=0.26) {
const jx=bx + sway*s*0.8;const jy=-bh*s;
ctx.beginPath();ctx.moveTo(jx - 3.5,jy);ctx.lineTo(jx + 3.5,jy);ctx.stroke();
}
ctx.fillStyle=i%2===0?"#248f64" :"#38c992";
ctx.beginPath();ctx.ellipse(bx + sway - 8,-bh - 2,11,4.2,-0.35,0,Math.PI*2);ctx.ellipse(bx + sway + 8,-bh - 4,11,4.2,0.35,0,Math.PI*2);ctx.fill();
}
ctx.restore();
},
drawPoisonMiasmaPool(ctx,x,y,r,t) {
ctx.save();ctx.translate(x,y);
const pulse=1 + Math.sin(t*3 + x*0.02)*0.08;
const g=ctx.createRadialGradient(0,0,4,0,0,r*pulse);
g.addColorStop(0,"rgba(56,232,168,0.48)");g.addColorStop(0.55,"rgba(90,40,130,0.34)");g.addColorStop(1,"rgba(20,10,30,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*pulse,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="rgba(126,247,196,0.45)";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,r*0.82*pulse,0,Math.PI*2);ctx.stroke();
ctx.restore();
},
// ==============================================================================
// WORLD 3 ARCHITECTURAL PRIMITIVES (RỪNG ĐÁ KHUYỂN VƯƠNG)
// ==============================================================================
drawStoneMonolith(ctx,x,y,r,t,runeCol="#5aa9e6",heightMult=1.65) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.45)";ctx.beginPath();ctx.ellipse(10,8,r*1.15,r*0.52,0.2,0,Math.PI*2);ctx.fill();
// Jagged carved grey-slate stone pillar
const sg=ctx.createLinearGradient(-r,-r*heightMult,r,r*0.4);
sg.addColorStop(0,"#718093");sg.addColorStop(0.5,"#47525e");sg.addColorStop(1,"#20262e");
ctx.fillStyle=sg;
ctx.beginPath();
ctx.moveTo(-r*0.85,6);
ctx.lineTo(-r*0.65,-r*heightMult*0.85);
ctx.lineTo(-r*0.15,-r*heightMult);
ctx.lineTo(r*0.55,-r*heightMult*0.78);
ctx.lineTo(r*0.85,6);
ctx.quadraticCurveTo(0,r*0.45,-r*0.85,6);
ctx.closePath();
ctx.fill();
ctx.strokeStyle="#181d24";ctx.lineWidth=1.8;ctx.stroke();
// Glowing etched beast-path rune on face
ctx.strokeStyle=runeCol;ctx.globalAlpha=0.45 + Math.sin(t*2.6 + x*0.02)*0.25;ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(-r*0.2,-r*heightMult*0.55);ctx.lineTo(0,-r*heightMult*0.75);ctx.lineTo(r*0.2,-r*heightMult*0.55);ctx.moveTo(0,-r*heightMult*0.75);ctx.lineTo(0,-r*0.2);ctx.stroke();
ctx.restore();
},
drawDogKingArena(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
// Deep shadow
ctx.fillStyle="rgba(0,0,0,0.52)";ctx.beginPath();ctx.ellipse(0,18,315,225,0,0,Math.PI*2);ctx.fill();
// Outer circular stone ring
ctx.fillStyle="#242c38";ctx.strokeStyle="#5aa9e6";ctx.lineWidth=3.2;
ctx.beginPath();ctx.ellipse(0,0,305,215,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Inner battle circle
ctx.fillStyle="#1b222c";ctx.strokeStyle="#85c1e9";ctx.lineWidth=1.8;
ctx.beginPath();ctx.ellipse(0,0,245,172,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Radial carved stone lines
ctx.strokeStyle="rgba(90,169,230,0.22)";ctx.lineWidth=1.4;
for (let i=0;i<12;i++) {
const a=(i*Math.PI)/6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*85,Math.sin(a)*60);ctx.lineTo(Math.cos(a)*245,Math.sin(a)*172);ctx.stroke();
}
// Rotating Beast-Enslavement Array at center
ctx.save();ctx.scale(1,0.7);ctx.rotate(t*0.35);
ctx.strokeStyle="rgba(90,169,230,0.65)";ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,0,100,0,Math.PI*2);ctx.stroke();ctx.restore();
// 10 perimeter carved stone columns
for (let i=0;i<10;i++) {
const a=(i*Math.PI*2)/10;
if (Math.abs(a - Math.PI/2)<0.42) continue; // Keep south entrance clear!
const px=Math.cos(a)*278;const py=Math.sin(a)*195;
this.drawStoneMonolith(ctx,px,py,19,t,"#5aa9e6",1.85);
}
ctx.font="bold 13px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText("🔵 ĐẤU TRƯỜNG THẠCH TRỤ KHUYỂN VƯƠNG",1,-228);
ctx.fillStyle="#85c1e9";ctx.fillText("🔵 ĐẤU TRƯỜNG THẠCH TRỤ KHUYỂN VƯƠNG",0,-229);
ctx.restore();
},
// ==============================================================================
// WORLD 4 ARCHITECTURAL PRIMITIVES (HOANG NGUYÊN BẠO VƯƠNG)
// ==============================================================================
drawLavaChasmRiver(ctx,w,yCenter,halfH,t) {
ctx.save();
// Jagged obsidian chasm rim
ctx.fillStyle="#1a0d0a";
ctx.fillRect(0,yCenter - halfH - 22,w,halfH*2 + 44);
// Molten magma gradient
const lg=ctx.createLinearGradient(0,yCenter - halfH,0,yCenter + halfH);
lg.addColorStop(0,"#8a1a08");
lg.addColorStop(0.25,"#e64819");
lg.addColorStop(0.5,"#ff9f43");
lg.addColorStop(0.75,"#e64819");
lg.addColorStop(1,"#7a1506");
ctx.fillStyle=lg;
ctx.fillRect(0,yCenter - halfH,w,halfH*2);
// Flowing magma veins & glowing embers
ctx.strokeStyle="rgba(255,240,160,0.55)";ctx.lineWidth=3.5;
for (let row=0;row<4;row++) {
const ry=yCenter - halfH*0.6 + row*(halfH*0.4);
ctx.beginPath();
for (let x=0;x<=w;x+=48) {
const wy=ry + Math.sin(x*0.012 - t*2.4 + row*1.5)*9;
if (x===0) ctx.moveTo(x,wy);else ctx.lineTo(x,wy);
}
ctx.stroke();
}
// Glowing cracked rims
ctx.strokeStyle="#ff5733";ctx.lineWidth=3;
ctx.beginPath();ctx.moveTo(0,yCenter - halfH);ctx.lineTo(w,yCenter - halfH);
ctx.moveTo(0,yCenter + halfH);ctx.lineTo(w,yCenter + halfH);ctx.stroke();
ctx.restore();
},
drawBaoKingFireAltar(ctx,x,y,t) {
ctx.save();ctx.translate(x,y);
ctx.fillStyle="rgba(0,0,0,0.55)";ctx.beginPath();ctx.ellipse(0,18,310,220,0,0,Math.PI*2);ctx.fill();
// Octagonal Obsidian Fire Dais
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
drawOct(295,205,"#241412","#ff5733",3.2);
drawOct(242,168,"#1c0f0e","#ff9f43",1.8);
// Magma moat veins glowing inside platform
ctx.save();ctx.scale(1,0.7);ctx.rotate(-t*0.4);
ctx.strokeStyle="rgba(255,107,53,0.72)";ctx.lineWidth=2.5;
ctx.beginPath();ctx.arc(0,0,126,0,Math.PI*2);ctx.stroke();ctx.restore();
// 6 Flaming Obsidian Fire Pillars around dais
for (let i=0;i<6;i++) {
const a=(i*Math.PI)/3;
const px=Math.cos(a)*248;const py=Math.sin(a)*172;
this.drawIncenseBrazier(ctx,px,py,t,"#ff5733");
}
ctx.font="bold 13px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText("🔴 ĐÀI HỎA TRÌ BẠO VƯƠNG",1,-220);
ctx.fillStyle="#ff8a65";ctx.fillText("🔴 ĐÀI HỎA TRÌ BẠO VƯƠNG",0,-221);
ctx.restore();
}
};
})(window);

(function (global) {
"use strict";
const {_esc,IMMORTAL_POEM_LINES,SECOND_APERTURE_STEPS}=global.ThreeKingsStory._shared;
Object.assign(global.ThreeKingsStory.prototype,{
// ==============================================================================
// RENDERING CURRENT SEPARATE WORLD ONLY
// ==============================================================================
_render() {
const ctx=this._ctx;
const sc=this.scene;
const fx=this.fx;
const W=global.ThreeKingsWorlds;
if (!ctx|| !W) return;
const _tkDpr=this._dpr||1;ctx.setTransform(_tkDpr,0,0,_tkDpr,0,0);
if (this.cinema&&this.cinema.isActive()) {
this.cinema.render(ctx,window.innerWidth,window.innerHeight);
return;
}
if (this.progress&&this.progress.teleportCinema) {
this._renderGrandTeleportCinema();
return;
}
if (this.progress&&this.progress.skyMode) {
this._renderSkyFlight();
return;
}
if (!sc) return;
const vw=window.innerWidth;const vh=window.innerHeight;
const cam=this.camera;const t=fx.t;

ctx.clearRect(0,0,vw,vh);
ctx.fillStyle="#0a0808";
ctx.fillRect(0,0,vw,vh);

const _shOn=global.vanCoSettings?global.vanCoSettings.get("screenShakeEnabled") :true;
const sx=(_shOn&&fx.shake>0)?(Math.random() - 0.5)*fx.shake :0;
const sy=(_shOn&&fx.shake>0)?(Math.random() - 0.5)*fx.shake :0;

ctx.save();
ctx.translate(vw/2 + sx,vh/2 + sy);
ctx.scale(cam.zoom,cam.zoom);
ctx.translate(-cam.x,-cam.y);

W.renderWorldTerrainAndArchitecture(ctx,sc,t,this.player);

for (const lt of sc.loots) {
const bob=Math.sin(t*4)*4;
const lg=ctx.createRadialGradient(lt.x,lt.y + bob,2,lt.x,lt.y + bob,32);
lg.addColorStop(0,lt.color);lg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=lg;ctx.beginPath();ctx.arc(lt.x,lt.y + bob,32,0,Math.PI*2);ctx.fill();
ctx.font="22px sans-serif";ctx.textAlign="center";ctx.fillText(lt.icon,lt.x,lt.y + bob + 7);
ctx.font="bold 12px Georgia";ctx.fillStyle="#ffffff";
ctx.fillText(`[E] Nhặt ${lt.name}`,lt.x,lt.y + bob - 22);
}

// Y-sorted render list (do NOT draw Phương Nguyên inside World 6 when viewing via Bá Quy Resonance!)
const renderList=[];
if (!this.resonanceView) renderList.push({type:"player",y:this.player.y});
for (const ent of sc.entities) {if (!ent.dead) renderList.push({type:"npc",y:ent.y,ent});}
renderList.sort((a,b)=>a.y - b.y);

const pSkins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
const mcSkin=(this.game&&this.game.player&&this.game.player.getSkinConfig)?this.game.player.getSkinConfig() :pSkins.phuong_nguyen;

for (const item of renderList) {
if (item.type==="player") {
const p=this.player;
const pz=Math.max(0,p.z||0);
ctx.save();ctx.translate(p.x,p.y);
if (pz>1) {
const shS=Math.max(0.45,1 - pz/120);
ctx.fillStyle=`rgba(0,0,0,${(0.45*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,12*shS,4.5*shS,0,0,Math.PI*2);ctx.fill();
}
ctx.translate(0,-pz);
if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
ctx.scale(1.2,1.2);
const tkMoving=!this.progress.isSeatedAtCauldron&& !this._isMovementLocked()&&(Math.abs(p.vx||0)>2||Math.abs(p.vy||0)>2||p.dashTimer>0);
global.PlayerManager.drawSkinPixelSprite(ctx,mcSkin,{
bobY:0,
legOffset:tkMoving?Math.sin(p.walkPhase)*3 :0,
armSwing:p.attackAnim>0? -7 :(this.progress.isSeatedAtCauldron? -4 :0),
walkPhase:p.walkPhase||0,
facing:p.facing,isMoving:tkMoving
});
}
if (p.attackAnim>0) {
ctx.save();ctx.rotate(p.aimAngle);
ctx.strokeStyle="#ffd700";ctx.lineWidth=4.5;ctx.lineCap="round";
ctx.beginPath();ctx.arc(6,0,30,-0.9,0.9);ctx.stroke();ctx.restore();
}
ctx.restore();
if (this.progress&&this.progress.hasDinhTienDu) {
W.Arch.drawJadeButterfly(ctx,p.x + Math.cos(t*2.8)*36,p.y - 26 + Math.sin(t*3.2)*8,0.82,t);
}
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="#000";ctx.fillText("Phương Nguyên",p.x + 1,p.y - 38 - pz);
ctx.fillStyle="#7ef7c4";ctx.fillText("Phương Nguyên",p.x,p.y - 39 - pz);
} else {
const ent=item.ent;
if (ent.isTortoise) {
W.Arch.drawTortoiseLandSpirit(ctx,ent.x,ent.y,t);
} else if (ent.isHoundEmperor) {
W.Arch.drawHoundEmperor(ctx,ent.x,ent.y,t,ent.houndColor,ent.facing);
} else if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
const floatIce=(sc.id==="bronze_hall"&&ent.id==="bach_ngung_bang"&&this.progress.hallFrozen);
const floatHover=(ent.hasDreamWings||ent.isSpiritGhost)?Math.sin(t*3.2)*5 :0;
ctx.save();
ctx.translate(ent.x,ent.y - (floatIce?18 :0) + floatHover);
// Phượng Kim Hoàng colorful Dream Wings (Mộng Dực)!
if (ent.hasDreamWings) {
const fl=Math.sin(t*10)*0.24;
for (const side of [-1,1]) {
ctx.save();ctx.scale(side,1);ctx.rotate(-0.12 + fl);
const dw=ctx.createLinearGradient(0,-14,40,10);
dw.addColorStop(0,"#ff85d5");dw.addColorStop(0.5,"#ffd700");dw.addColorStop(1,"#7ef7f0");
ctx.fillStyle=dw;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(4,-4);ctx.quadraticCurveTo(25,-28,44,-8);ctx.quadraticCurveTo(27,10,4,4);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
}
// Tiểu Hồ Tiên fluffy white fox tail!
if (ent.isFoxSpirit) {
const wag=Math.sin(t*4.2)*6;
ctx.fillStyle="#fff5fa";ctx.strokeStyle="#ffb8e6";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(4,6);ctx.quadraticCurveTo(22,2 + wag,25,-11 + wag);ctx.quadraticCurveTo(14,-15 + wag,6,0);ctx.closePath();ctx.fill();ctx.stroke();
}
if (ent.id==="viem_quan"&&this.progress.battleWave>=3) ctx.globalAlpha=0.45 + Math.sin(t*6)*0.22;
if (ent.id==="ly_nhan"&&this.progress.battleWave>=3) ctx.globalAlpha=0.28 + Math.sin(t*5)*0.18;
if (ent.isSpiritGhost) ctx.globalAlpha=0.68 + Math.sin(t*4)*0.14;
ctx.scale(ent.isFoxSpirit?1.04 :1.16,ent.isFoxSpirit?1.04 :1.16);
global.PlayerManager.drawSkinPixelSprite(ctx,ent.skin||mcSkin,{
bobY:Math.sin(t*2 + ent.x*0.01)*1.2,
legOffset:(ent.activeCombat||ent.enslaveActive)?Math.sin(t*10)*2.5 :0,
facing:ent.facing||"down",
allowCache:(cam.zoom<0.75||(document.body&&document.body.classList.contains("mobile-ui")))
});
if (ent.isFoxSpirit) {
ctx.fillStyle="#fff5fa";ctx.strokeStyle="#ff85c2";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(-5.2,-20.5);ctx.lineTo(-8.2,-29.2);ctx.lineTo(-2.0,-22.2);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(5.2,-20.5);ctx.lineTo(8.2,-29.2);ctx.lineTo(2.0,-22.2);ctx.closePath();ctx.fill();ctx.stroke();
}

if (ent.id==="cuu_cuu"&&ent.enslaveActive) {
const pct=ent.soulProgress / 100;
const g=ctx.createLinearGradient(0,-66,0,16);
g.addColorStop(0,"rgba(255,215,0,0.92)");g.addColorStop(1,"rgba(255,215,0,0.14)");
ctx.fillStyle=g;ctx.fillRect(-18,-62,36,76*pct);
}
ctx.restore();
// Ice Prison Block over Thiết Nhược Nam & 4 Elders when Hall is Frozen!
if (sc.id==="bronze_hall"&&this.progress.hallFrozen&&["thiet_nhuoc_nam","thiet_gia_dai_lao","thiet_gia_nhi_lao","thiet_gia_tam_lao","thiet_gia_tu_lao"].includes(ent.id)) {
ctx.save();
ctx.fillStyle="rgba(133,225,255,0.42)";ctx.strokeStyle="#e0f7ff";ctx.lineWidth=1.8;
ctx.fillRect(ent.x - 19,ent.y - 28,38,44);ctx.strokeRect(ent.x - 19,ent.y - 28,38,44);
ctx.restore();
}
}
const nCol=ent.hostile?"#ff8a8a" :(ent.id==="ba_quy"?"#ffd700" :(ent.isFoxSpirit?"#ffb8e6" :(ent.hasDreamWings?"#ffd700" :(ent.enslaved?"#7ef7c4" :"#f0ebe1"))));
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.85)";ctx.fillText(ent.name,ent.x + 1,ent.y - 37);
ctx.fillStyle=nCol;ctx.fillText(ent.name,ent.x,ent.y - 38);
if (ent.isFoxSpirit&&this.progress&& !this.progress.huImmortalClaimed) {
ctx.font="bold 11px Georgia";ctx.fillStyle="#7ef7c4";ctx.fillText("[E] Thu Phục Phúc Địa Hồ Tiên!",ent.x,ent.y - 53);
}

if (ent.bubble&&ent.bubbleTimer>0) {
ctx.font="11px Georgia";
const txt=ent.bubble.slice(0,52);
const bw=Math.min(285,ctx.measureText(txt).width + 18);
ctx.fillStyle="rgba(12,15,22,0.92)";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.fillRect(ent.x - bw/2,ent.y - 69,bw,22);ctx.strokeRect(ent.x - bw/2,ent.y - 69,bw,22);
ctx.fillStyle="#ffeaa7";ctx.fillText(txt,ent.x,ent.y - 54);
}
}
}

// Giant Killer Moves during World 6 Cutscenes (Thái Cổ Quang Quyền & Vinh Diệu Ngô Thương!)
if (fx.fistEffect) {
const fy=fx.fistEffect.y;
const fg=ctx.createRadialGradient(1400,fy,15,1400,fy,150);
fg.addColorStop(0,"#ffffff");fg.addColorStop(0.45,"#fff2a6");fg.addColorStop(1,"rgba(255,215,0,0)");
ctx.fillStyle=fg;ctx.beginPath();ctx.arc(1400,fy,150,0,Math.PI*2);ctx.fill();
ctx.font="bold 19px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffffff";
ctx.fillText("👊 THÁI CỔ QUANG QUYỀN!",1400,fy - 85);
}
if (fx.yangGuFlight) {
const yg=fx.yangGuFlight;const p0=yg.progress;
const u=p0<=0.5?(p0*2) :((1 - p0)*2);
const curX=yg.sx + (yg.mx - yg.sx)*u + Math.sin(p0*Math.PI*2)*22;
const curY=yg.sy + (yg.my - yg.sy)*u;
const ygg=ctx.createRadialGradient(curX,curY,2,curX,curY,24);
ygg.addColorStop(0,"#ffffff");ygg.addColorStop(0.45,"#ffd700");ygg.addColorStop(1,"rgba(255,215,0,0)");
ctx.fillStyle=ygg;ctx.beginPath();ctx.arc(curX,curY,24,0,Math.PI*2);ctx.fill();
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#fff2a6";ctx.fillText("☀️ Dương Cổ",curX,curY - 19);
}
if (fx.waterfallBeam) {
const wb=fx.waterfallBeam;
const ex=wb.sx + (wb.tx - wb.sx)*wb.progress;const ey=wb.sy + (wb.ty - wb.sy)*wb.progress;
ctx.save();
ctx.strokeStyle="rgba(255,245,180,0.85)";ctx.lineWidth=72;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(wb.sx,wb.sy);ctx.lineTo(ex,ey);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=30;ctx.beginPath();ctx.moveTo(wb.sx,wb.sy);ctx.lineTo(ex,ey);ctx.stroke();
ctx.restore();
}
if (fx.spearEffect) {
const sp=fx.spearEffect;
const ex=sp.sx + (sp.tx - sp.sx)*sp.progress;const ey=sp.sy + (sp.ty - sp.sy)*sp.progress;
ctx.save();
ctx.strokeStyle="#fff2a6";ctx.lineWidth=38;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(sp.sx,sp.sy);ctx.lineTo(ex,ey);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(sp.sx,sp.sy);ctx.lineTo(ex,ey);ctx.stroke();
ctx.restore();
}

for (const sw of fx.shockwaves) {ctx.save();ctx.globalAlpha=Math.max(0,1 - sw.r/sw.maxR);ctx.strokeStyle="#38e8a8";ctx.lineWidth=5;ctx.beginPath();ctx.arc(sw.x,sw.y,sw.r,0,Math.PI*2);ctx.stroke();ctx.restore();}
for (const rg of fx.rings) {ctx.save();ctx.globalAlpha=Math.max(0,rg.life/rg.maxLife);ctx.strokeStyle=rg.color;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(rg.x,rg.y,rg.r,0,Math.PI*2);ctx.stroke();ctx.restore();}
for (const pt of fx.particles) {ctx.save();ctx.globalAlpha=Math.max(0,pt.life/pt.maxLife);ctx.fillStyle=pt.color;ctx.beginPath();ctx.arc(pt.x,pt.y,pt.size,0,Math.PI*2);ctx.fill();ctx.restore();}
for (const ft of fx.floatingTexts) {ctx.save();ctx.globalAlpha=Math.max(0,ft.life/ft.maxLife);ctx.font="bold 13px Georgia";ctx.textAlign="center";ctx.fillStyle="#000";ctx.fillText(ft.text,ft.x + 1,ft.y + 1);ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x,ft.y);ctx.restore();}

const objPt=this._getObjectivePointInCurrentScene();
if (objPt&& !this._isMovementLocked()) {
const dist=Math.hypot(objPt.x - this.player.x,objPt.y - this.player.y);
if (dist>135) {
const ang=Math.atan2(objPt.y - this.player.y,objPt.x - this.player.x);
const ax=this.player.x + Math.cos(ang)*62;const ay=this.player.y + Math.sin(ang)*62;
ctx.save();ctx.translate(ax,ay);ctx.rotate(ang);ctx.fillStyle="#ffd700";
ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,-7);ctx.lineTo(-4,0);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();ctx.restore();
}
}

ctx.restore();

if (fx.flashAlpha>0.01) {
ctx.fillStyle=`rgba(180,255,220,${fx.flashAlpha*0.55})`;
ctx.fillRect(0,0,vw,vh);
}
},
_renderMinimap() {
const ctx=this._miniCtx;
const sc=this.scene;
if (!ctx) return;
if (this.cinema&&this.cinema.isActive()) return;
if (this.progress&&this.progress.teleportCinema) {
const mw=this._miniCanvas.width;const mh=this._miniCanvas.height;
ctx.fillStyle="rgba(8,14,20,0.95)";ctx.fillRect(0,0,mw,mh);
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText("🦋 Định Tiên Du Truyền Tống",mw/2,mh/2 + 4);
return;
}
if (this.progress&&this.progress.skyMode&&this.progress.sky) {
const sk=this.progress.sky;
const mw=this._miniCanvas.width;const mh=this._miniCanvas.height;
ctx.fillStyle="rgba(10,14,24,0.95)";ctx.fillRect(0,0,mw,mh);
ctx.fillStyle="rgba(255,245,180,0.26)";ctx.fillRect(mw*0.26,0,mw*0.48,mh);
const stepNum=Math.max(1,Math.min(4,sk.stage - 1));
const pxDot=mw/2 + (sk.px / 185)*(mw*0.22);
ctx.fillStyle=sk.stage>=5?"#7ef7c4" :"#ffd700";
ctx.beginPath();ctx.arc(pxDot,mh*0.54,5,0,Math.PI*2);ctx.fill();
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(sk.stage>=5?"🦋 Định Tiên Du Thành!" :`Luyện Tiên Cổ: ${stepNum}/4`,mw/2,14);
return;
}
if (!sc|| !this.player) return;
const mw=this._miniCanvas.width;const mh=this._miniCanvas.height;
const sx=mw / sc.width;const sy=mh / sc.height;

const bgMap={
bronze_hall:"rgba(14,12,10,0.94)",
poison_grove:"rgba(8,22,16,0.94)",
dog_forest:"rgba(12,16,24,0.94)",
bao_wasteland:"rgba(26,12,10,0.94)",
xin_temple:"rgba(22,18,10,0.94)",
outer_battlefield:"rgba(24,18,14,0.94)",
dang_hun_mountain:"rgba(30,12,38,0.94)"
};
ctx.fillStyle=bgMap[sc.id]||"rgba(12,12,16,0.94)";
ctx.fillRect(0,0,mw,mh);

if (sc.id==="bronze_hall") {
ctx.fillStyle="rgba(212,175,55,0.28)";ctx.fillRect(880*sx,580*sy,840*sx,660*sy);
ctx.fillStyle="rgba(140,114,68,0.24)";ctx.fillRect(960*sx,1380*sy,680*sx,310*sy);
} else if (sc.id==="poison_grove") {
ctx.fillStyle="rgba(56,232,168,0.28)";ctx.beginPath();ctx.ellipse(sc.pond.x*sx,sc.pond.y*sy,sc.pond.rx*sx,sc.pond.ry*sy,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="rgba(255,215,0,0.45)";ctx.beginPath();ctx.arc(sc.pavilion.x*sx,sc.pavilion.y*sy,11,0,Math.PI*2);ctx.fill();
} else if (sc.id==="dog_forest") {
ctx.fillStyle="rgba(90,169,230,0.34)";ctx.beginPath();ctx.ellipse(sc.arena.x*sx,sc.arena.y*sy,300*sx,210*sy,0,0,Math.PI*2);ctx.fill();
} else if (sc.id==="bao_wasteland") {
ctx.fillStyle="rgba(255,95,45,0.45)";ctx.fillRect(0,(sc.lavaRiver.y - sc.lavaRiver.halfH)*sy,mw,sc.lavaRiver.halfH*2*sy);
ctx.fillStyle="rgba(255,215,0,0.4)";ctx.beginPath();ctx.arc(sc.altar.x*sx,sc.altar.y*sy,14,0,Math.PI*2);ctx.fill();
} else if (sc.id==="xin_temple") {
ctx.fillStyle="rgba(247,201,72,0.32)";ctx.fillRect((sc.temple.x - 360)*sx,(sc.temple.y - 250)*sy,720*sx,470*sy);
} else if (sc.id==="outer_battlefield") {
ctx.fillStyle="rgba(255,215,0,0.28)";ctx.fillRect(880*sx,340*sy,940*sx,390*sy);
ctx.fillStyle="rgba(183,92,255,0.28)";ctx.fillRect(1960*sx,420*sy,620*sx,410*sy);
ctx.fillStyle="rgba(212,175,55,0.22)";ctx.fillRect(360*sx,1710*sy,2080*sx,220*sy);
} else if (sc.id==="dang_hun_mountain") {
ctx.fillStyle="rgba(255,155,224,0.34)";ctx.fillRect((sc.palace.x - 360)*sx,(sc.palace.y - 190)*sy,720*sx,390*sy);
ctx.fillStyle="rgba(255,215,0,0.4)";ctx.beginPath();ctx.ellipse(sc.summit.x*sx,sc.summit.y*sy,238*sx,164*sy,0,0,Math.PI*2);ctx.fill();
}

for (const ent of sc.entities) {
if (ent.dead) continue;
ctx.fillStyle=(ent.hostile||ent.enslaveActive)?"#ff5252" :(ent.id==="ba_quy"?"#ffd700" :(ent.enslaved?"#7ef7c4" :"#85c1e9"));
ctx.beginPath();ctx.arc(ent.x*sx,ent.y*sy,2.8,0,Math.PI*2);ctx.fill();
}

const objPt=this._getObjectivePointInCurrentScene();
if (objPt) {
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(objPt.x*sx,objPt.y*sy,5 + Math.sin(this.fx.t*6)*2,0,Math.PI*2);ctx.stroke();
}
if (!this.resonanceView) {
ctx.fillStyle="#38e8a8";ctx.beginPath();ctx.arc(this.player.x*sx,this.player.y*sy,3.8,0,Math.PI*2);ctx.fill();
}
}
});

})(window);

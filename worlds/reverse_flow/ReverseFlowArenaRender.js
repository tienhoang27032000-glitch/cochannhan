(function (global) {
"use strict";
const ReverseFlowArena=global.ReverseFlowArena;
const {D}=ReverseFlowArena._INTERNAL;
Object.assign(ReverseFlowArena.prototype,{
_syncHud() {
if (!this._screen) return;
const pl=this.pl;
const shStr=pl.shield>0?` (+${Math.round(pl.shield)}🛡️)` :"";
this._screen.querySelector("#rf-hud-hp").textContent=`❤️ ${Math.ceil(pl.hp)}/${pl.maxHp}${shStr}`;
const rfHpFill=this._screen.querySelector("#rf-hp-fill");
const rfShFill=this._screen.querySelector("#rf-sh-fill");
const rfHpTxt=this._screen.querySelector("#rf-hp-txt");
const rfFlTag=this._screen.querySelector("#rf-hp-floor-tag");
const rfRevSub=this._screen.querySelector("#rf-rev-sub");
const rfMax=Math.max(1,pl.maxHp||100);
if (rfHpFill) rfHpFill.style.width=`${Math.max(0,Math.min(100,(pl.hp / rfMax)*100)).toFixed(1)}%`;
if (rfShFill) rfShFill.style.width=`${Math.max(0,Math.min(100,((pl.shield||0) / rfMax)*100)).toFixed(1)}%`;
if (rfHpTxt) rfHpTxt.textContent=`❤️ ${Math.ceil(pl.hp)}/${pl.maxHp}${shStr}`;
if (rfFlTag) rfFlTag.textContent=`Tầng ${this.floor}`;
if (rfRevSub) rfRevSub.textContent=this.boonStats&&this.boonStats.revives>0?`🔥 Hồi sinh: ${this.boonStats.revives} • Địch: ${this.enemies.length + this.spawnLeft}` :`🌊 Địch còn: ${this.enemies.length + this.spawnLeft}`;
this._screen.querySelector("#rf-hud-floor").textContent=`🌊 Tầng ${this.floor}${this.isBossFloor?" (BOSS)" :""} | Địch: ${this.enemies.length + this.spawnLeft}`;
this._screen.querySelector("#rf-hud-bank").textContent=`💎 ${this.bankedStones.toLocaleString("vi-VN")} | 🥊 ${this.activeBoons.length} Võ Đạo`;
const b2=this._screen.querySelector("#rf-act-2");
const b3=this._screen.querySelector("#rf-act-3");
const bd=this._screen.querySelector("#rf-act-dash");
if (b2) {b2.disabled=pl.cd2>0;b2.textContent=pl.cd2>0?`🦵 (${pl.cd2.toFixed(1)}s)` :"🦵 Đá Xoay 360° [2/Q]";}
if (b3) {b3.disabled=pl.cd3>0;b3.textContent=pl.cd3>0?`💥 (${pl.cd3.toFixed(1)}s)` :"💥 Phi Cước [3/E]";}
if (bd) {bd.disabled=pl.dashCd>0;bd.textContent=pl.dashCd>0?`💨 (${pl.dashCd.toFixed(1)}s)` :"💨 Lướt Húc [G]";}
},
_render(t) {
const ctx=this._ctx;
const sx=this._scaleX||this._dpr||1;
const sy=this._scaleY||this._dpr||1;
ctx.setTransform(sx,0,0,sy,0,0);
const W=this.W;const H=this.H;
const frozen=(this.globalStunTimer>0);

if (!this._cachedGrads) {
const bgNorm=ctx.createLinearGradient(0,0,0,H);
bgNorm.addColorStop(0,"#125678");bgNorm.addColorStop(0.5,"#0c3b57");bgNorm.addColorStop(1,"#061d2e");
const bgFrz=ctx.createLinearGradient(0,0,0,H);
bgFrz.addColorStop(0,"#1f4868");bgFrz.addColorStop(0.5,"#15334d");bgFrz.addColorStop(1,"#061d2e");
const leftBank=ctx.createLinearGradient(0,0,54,0);
leftBank.addColorStop(0,"#1a242b");leftBank.addColorStop(0.65,"#112b38");leftBank.addColorStop(1,"rgba(12,59,87,0)");
const rightBank=ctx.createLinearGradient(W,0,W - 54,0);
rightBank.addColorStop(0,"#1a242b");rightBank.addColorStop(0.65,"#112b38");rightBank.addColorStop(1,"rgba(12,59,87,0)");
this._cachedGrads={bgNorm,bgFrz,leftBank,rightBank};
}
// 1. Multi-layer Reverse Flow River (Cached Gradients = Zero Per-Frame Shader Allocation!)
ctx.fillStyle=frozen?this._cachedGrads.bgFrz :this._cachedGrads.bgNorm;ctx.fillRect(0,0,W,H);
ctx.fillStyle=this._cachedGrads.leftBank;ctx.fillRect(0,0,54,H);
ctx.fillStyle=this._cachedGrads.rightBank;ctx.fillRect(W - 54,0,54,H);

const pat=this._getRiverPattern(ctx);
const flowSpd=frozen?0 :(this.surgeActive>0?210 :(88 + this.floor*4.5));
const offY=(t*flowSpd) % 128;
ctx.save();ctx.translate(0,offY - 128);ctx.fillStyle=pat;ctx.fillRect(0,0,W,H + 256);ctx.restore();
ctx.save();ctx.globalAlpha=0.45;ctx.translate(28,((t*flowSpd*1.45) % 128) - 128);ctx.fillStyle=pat;ctx.fillRect(-28,0,W + 28,H + 256);ctx.restore();

ctx.strokeStyle=this.surgeActive>0?"rgba(220,252,255,0.42)" :"rgba(165,242,255,0.22)";
ctx.lineWidth=2.0;ctx.lineCap="round";
for (let s=0;s<9;s++) {
const sx=80 + ((s*97) % (W - 160));
const sy=((t*(flowSpd*1.3) + s*79) % (H + 90)) - 45;
const slen=28 + (s % 3)*18;
ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx + Math.sin(t*3 + s)*4,sy + slen);ctx.stroke();
}
for (let w=0;w<2;w++) {
const wx=w===0?165 :(W - 165);
const wy=((t*35 + w*280) % (H + 100)) - 50;
ctx.save();ctx.translate(wx,wy);ctx.rotate(t*(w===0?1.8 :-1.8));
ctx.strokeStyle="rgba(185,248,255,0.28)";ctx.lineWidth=2;
for (let k=0;k<3;k++) {const a=(k*Math.PI*2)/3;ctx.beginPath();ctx.arc(0,0,22,a,a + 1.2);ctx.stroke();}
ctx.restore();
}

// 2. Safe Jade Stone River Islands
for (const isl of this.islands) {
ctx.strokeStyle="rgba(220,252,255,0.58)";ctx.lineWidth=3.2;
ctx.beginPath();ctx.ellipse(isl.x,isl.y - 3,isl.rx + 7 + Math.sin(t*5)*2,isl.ry + 5,0,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
ctx.fillStyle="rgba(8,28,38,0.55)";ctx.beginPath();ctx.ellipse(isl.x,isl.y + 8,isl.rx + 6,isl.ry + 4,0,0,Math.PI*2);ctx.fill();
const ig=ctx.createRadialGradient(isl.x - 10,isl.y - 8,6,isl.x,isl.y,isl.rx);
ig.addColorStop(0,"#367a63");ig.addColorStop(0.65,"#1b4538");ig.addColorStop(1,"#0e241d");
ctx.fillStyle=ig;ctx.strokeStyle="#7ef7c4";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(isl.x,isl.y,isl.rx,isl.ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#d8fff0";
ctx.fillText("🪨 Bệ Đá Chống Dòng",isl.x,isl.y + 4);
}

// 3. Floating River Logs & Icebergs
for (const lg of this.logs) {
const lx=lg.x - lg.w*0.5;const ly=lg.y - lg.h*0.5;
ctx.strokeStyle="rgba(220,252,255,0.52)";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(lx + 4,ly - 4);ctx.lineTo(lx + lg.w - 4,ly - 4);ctx.stroke();
ctx.fillStyle="rgba(0,0,0,0.36)";ctx.fillRect(lx + 3,ly + 6,lg.w,lg.h);
if (lg.isIce) {
const ig=ctx.createLinearGradient(lx,ly,lx,ly + lg.h);
ig.addColorStop(0,"#ffffff");ig.addColorStop(0.5,"#8ee4ff");ig.addColorStop(1,"#2f80a8");
ctx.fillStyle=ig;ctx.strokeStyle="#d6f7ff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(lx + 8,ly);ctx.lineTo(lx + lg.w - 8,ly);ctx.lineTo(lx + lg.w,ly + lg.h*0.6);ctx.lineTo(lx + lg.w - 10,ly + lg.h);ctx.lineTo(lx + 10,ly + lg.h);ctx.lineTo(lx,ly + lg.h*0.6);ctx.closePath();ctx.fill();ctx.stroke();
} else {
const wg=ctx.createLinearGradient(lx,ly,lx,ly + lg.h);
wg.addColorStop(0,"#7a5434");wg.addColorStop(0.55,"#4f331c");wg.addColorStop(1,"#26160a");
ctx.fillStyle=wg;ctx.strokeStyle="#1f1208";ctx.lineWidth=1.6;
ctx.fillRect(lx,ly,lg.w,lg.h);ctx.strokeRect(lx,ly,lg.w,lg.h);
ctx.fillStyle="#2d7a4a";ctx.beginPath();ctx.ellipse(lg.x - 10,ly + 4,10,3.5,0,0,Math.PI*2);ctx.fill();
}
}

// 4. Enemies & Boss Heavy Melee Wind-Up Telegraphs
const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
for (const en of this.enemies) {
if (en.windup) {
const pct=1 - (en.windup.timer / en.windup.maxTimer);
ctx.save();
ctx.fillStyle="rgba(255,60,60,0.18)";ctx.beginPath();ctx.arc(en.x,en.y,en.windup.rad,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ff5252";ctx.lineWidth=2.2;ctx.stroke();
ctx.fillStyle="rgba(255,90,60,0.34)";ctx.beginPath();ctx.arc(en.x,en.y,en.windup.rad*pct,0,Math.PI*2);ctx.fill();
ctx.restore();
}
ctx.save();ctx.translate(en.x,en.y);
if (en.isHuman&&global.CharacterArtRenderer) {
const sc=en.isBoss?1.32 :1.02;
ctx.scale(sc,sc);
const _rfDet=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const _rfFace=global.CharacterArtRenderer.facingFromVector(this.pl.x - en.x,this.pl.y - en.y,"down");
let _enOnIsl=false;
for (let ii=0;ii<this.islands.length;ii++) {const isl=this.islands[ii];const idx=(en.x - isl.x)/isl.rx;const idy=(en.y - isl.y)/isl.ry;if (idx*idx + idy*idy<=1.0) {_enOnIsl=true;break;}}
const _enSwim=!_enOnIsl;
if (!en.isBoss&&(_rfDet<=2||this.enemies.length>4)&&typeof global.CharacterArtRenderer.drawCharacterCached==="function") {
global.CharacterArtRenderer.drawCharacterCached(ctx,skins[en.skinKey]||skins.phuong_nguyen,{facing:_rfFace,isMoving:true,isSwimming:_enSwim});
} else {
global.CharacterArtRenderer.drawCharacter(ctx,skins[en.skinKey]||skins.phuong_nguyen,{bobY:0,walkPhase:t*3.2,facing:_rfFace,isMoving:true,isSwimming:_enSwim});
}
} else {
ctx.fillStyle=en.hitFlash>0?"#ffffff" :en.color;
ctx.beginPath();ctx.arc(0,0,en.r,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=en.stunTimer>0?"#ffd700" :"#ffffff";ctx.lineWidth=1.8;ctx.stroke();
}
if (en.stunTimer>0) {
ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillStyle="#ffd700";ctx.fillText("💫",0,-en.r - 16);
}
const ep=Math.max(0,en.hp / Math.max(1,en.maxHp));
const bw=en.isBoss?68 :30;const by=en.isBoss? -46 : -en.r - 10;
ctx.fillStyle="#070a10";ctx.fillRect(-bw*0.5,by,bw,5);
ctx.fillStyle=en.isBoss?"#ffd700" :"#ff4d4d";ctx.fillRect(-bw*0.5,by,bw*ep,5);
if (en.isBoss) {
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(en.name,0,by - 5);
}
ctx.restore();
}

// 5. Player Avatar + Brawler Aura
const pl=this.pl;
const pz=Math.max(0,pl.z||0);
ctx.save();ctx.translate(pl.x,pl.y);
if (!pl.isSwimming) {
const shS=Math.max(0.45,1 - pz/120);
ctx.fillStyle=`rgba(0,0,0,${(0.42*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,13*shS,5*shS,0,0,Math.PI*2);ctx.fill();
}
if (this.boonStats.auraBrawl>0) {
ctx.save();ctx.rotate(t*5.5);ctx.strokeStyle="rgba(168,230,255,0.55)";ctx.lineWidth=2.6;
for (let k=0;k<3;k++) {const a=(k*Math.PI*2)/3;ctx.beginPath();ctx.arc(0,0,70,a,a + 0.9);ctx.stroke();}
ctx.restore();
}
ctx.translate(0,-pz);
if (pl.iframe>0) ctx.globalAlpha=0.55 + Math.sin(t*28)*0.3;
const plObj=this.sys&&this.sys.game&&this.sys.game.player;
const mcSkin=(plObj&&typeof plObj.getSkinConfig==="function")?plObj.getSkinConfig() :skins.phuong_nguyen;
if (global.CharacterArtRenderer) {
ctx.scale(1.15,1.15);
global.CharacterArtRenderer.drawCharacter(ctx,mcSkin,{bobY:0,walkPhase:pl.walkPhase||0,facing:pl.facing,isMoving:Boolean(pl.isMoving),isSwimming:Boolean(pl.isSwimming)});
}
ctx.restore();

// 6. Crisp Melee Punch / Roundhouse Kick / Dropkick Swing Arcs!
for (const sw of this.meleeSwings) {
const ratio=Math.max(0,sw.life / sw.maxLife);
ctx.save();
ctx.translate(sw.x,sw.y);
ctx.globalAlpha=ratio*0.92;
if (sw.kind==="spin_kick"||sw.kind==="enemy_kick") {
ctx.strokeStyle=sw.color;ctx.lineWidth=10*ratio + 2;ctx.lineCap="round";
const spinOff=(1 - ratio)*2.4;
ctx.beginPath();ctx.arc(0,0,sw.radius*0.86,sw.ang + spinOff,sw.ang + spinOff + sw.arc*0.72);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=3*ratio;
ctx.beginPath();ctx.arc(0,0,sw.radius*0.86,sw.ang + spinOff,sw.ang + spinOff + sw.arc*0.65);ctx.stroke();
} else {
// Punch / Heavy Punch / Flying Kick crescent slash + fist impact dot!
const half=sw.arc*0.45;
const rad=sw.radius*(0.75 + (1 - ratio)*0.28);
ctx.strokeStyle=sw.color;ctx.lineWidth=(sw.kind==="heavy_punch"||sw.kind==="flying_kick"?11 :7)*ratio + 2;ctx.lineCap="round";
ctx.beginPath();ctx.arc(0,0,rad,sw.ang - half,sw.ang + half);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=3*ratio;
ctx.beginPath();ctx.arc(0,0,rad,sw.ang - half*0.8,sw.ang + half*0.8);ctx.stroke();
// Impact burst at fist tip
const fx=Math.cos(sw.ang)*rad;const fy=Math.sin(sw.ang)*rad;
ctx.fillStyle=sw.color;ctx.beginPath();ctx.arc(fx,fy,(sw.kind==="heavy_punch"?10 :6.5)*ratio,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

// 7. FX Rings & Floating Damage Texts
for (const fx of this.fxRings) {
const r=Math.max(0,fx.life / fx.maxLife);
const rad=fx.r + (fx.maxR - fx.r)*(1 - r);
ctx.save();ctx.globalAlpha=r;ctx.strokeStyle=fx.color;ctx.lineWidth=3;
ctx.beginPath();ctx.arc(fx.x,fx.y,rad,0,Math.PI*2);ctx.stroke();ctx.restore();
}
ctx.font="bold 13px Georgia";ctx.textAlign="center";
for (const ft of this.floats) {
ctx.save();ctx.globalAlpha=Math.max(0,ft.life / ft.maxLife);
ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x,ft.y);ctx.restore();
}
},
close() {
this.active=false;
if (this._rafId) {cancelAnimationFrame(this._rafId);this._rafId=null;}
this.keys={};
if (this._joy&&this._joy.reset) this._joy.reset();
if (this._screen) this._screen.classList.add("hidden");
if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("hub");
}
const g=this.sys&&this.sys.game;
if (g&&g.ui) {
g.ui.updateHubTopbar();
if (g.ui.activeHubTab==="tab-reverse-flow") g.ui.renderReverseFlowTab();
}
}
});

})(window);

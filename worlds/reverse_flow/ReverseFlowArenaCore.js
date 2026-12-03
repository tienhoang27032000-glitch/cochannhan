(function (global) {
"use strict";
const D=global.VanCoReverseFlowData;
class ReverseFlowArena {
constructor(sys) {
this.sys=sys;
this._screen=null;
this._canvas=null;
this._ctx=null;
this._riverTex=null;
this._riverPat=null;
this._rafId=null;
this._lastTs=0;
this._audioCtx=null;
this.active=false;
this.pausedForBoon=false;
this.finished=false;
this.W=900;
this.H=560;
this.keys={};
this._ptrDown=false;
this._ptrX=450;
this._ptrY=220;
this._hudTick=0;
this._bound=false;
}
_playSfx(kind="punch") {
const st=global.vanCoSettings;
if (st&& !st.get("soundEnabled")) return;
const vol=st?st.getVolumeMultiplier() :0.8;
if (vol<=0.01) return;
try {
const AudioCtx=window.AudioContext||window.webkitAudioContext;
if (!AudioCtx) return;
if (!this._audioCtx) this._audioCtx=new AudioCtx();
if (this._audioCtx.state==="suspended") this._audioCtx.resume();
const ac=this._audioCtx;const now=ac.currentTime;
const tone=(f0,f1,dur,type,v,delay=0)=>{
const o=ac.createOscillator();const g=ac.createGain();
o.type=type;o.frequency.setValueAtTime(f0,now + delay);
if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),now + delay + dur);
g.gain.setValueAtTime(0.0001,now + delay);
g.gain.linearRampToValueAtTime(Math.max(0.0001,v*vol),now + delay + 0.008);
g.gain.exponentialRampToValueAtTime(0.0001,now + delay + dur);
o.connect(g);g.connect(ac.destination);
o.start(now + delay);o.stop(now + delay + dur + 0.03);
};
if (kind==="punch") {tone(195,85,0.085,"triangle",0.11);tone(320,140,0.06,"sine",0.07);}
else if (kind==="kick") {tone(250,70,0.14,"sawtooth",0.13);tone(420,160,0.10,"triangle",0.09,0.02);}
else if (kind==="slam") {tone(150,48,0.22,"sawtooth",0.15);tone(360,110,0.18,"triangle",0.10,0.03);}
else if (kind==="jump") tone(310,640,0.12,"sine",0.09);
else if (kind==="dash") tone(240,720,0.13,"triangle",0.10);
else if (kind==="boon") {tone(523,784,0.16,"triangle",0.12,0);tone(784,1046,0.24,"sine",0.12,0.08);}
else if (kind==="hit") tone(165,62,0.15,"sawtooth",0.13);
else if (kind==="revive") {tone(392,784,0.22,"sine",0.14,0);tone(784,1568,0.34,"triangle",0.14,0.12);}
} catch (e) {}
}
_getRiverPattern(ctx) {
if (this._riverPat) return this._riverPat;
const c=document.createElement("canvas");
c.width=256;c.height=256;
const rctx=c.getContext("2d");
rctx.scale(2,2);
rctx.strokeStyle="rgba(145,240,255,0.24)";
rctx.lineWidth=2.2;rctx.lineCap="round";
for (let col=0;col<4;col++) {
const x0=16 + col*32;
rctx.beginPath();
for (let y=0;y<=128;y+=4) {
const xx=x0 + Math.sin((y/128)*Math.PI*2 + col*1.5)*5;
if (y===0) rctx.moveTo(xx,y);else rctx.lineTo(xx,y);
}
rctx.stroke();
}
rctx.fillStyle="rgba(235,255,255,0.52)";
for (const [gx,gy] of [[20,24],[82,18],[46,72],[108,96],[28,112]]) {
rctx.fillRect(gx,gy,2.2,6.5);
}
this._riverTex=c;
const pat=ctx.createPattern(c,"repeat");
if (pat&&typeof pat.setTransform==="function"&&typeof DOMMatrix==="function") {
pat.setTransform(new DOMMatrix().scale(0.5,0.5));
}
this._riverPat=pat;
return this._riverPat;
}
_ensureDOM() {
if (this._screen) return this._screen;
let scr=document.getElementById("reverse-flow-screen");
if (!scr) {
scr=document.createElement("div");
scr.id="reverse-flow-screen";
scr.className="dream-realm-screen hidden";
scr.innerHTML=`
<div class="dream-topbar" style="border-color:#4ce6ff;">
<div class="dream-top-title">
<strong id="rf-title" style="color:#7ef7f0;font-size:15px;">🌊 Nghịch Lưu Hà — Đấm Đá Tay Không (Cấm Toàn Bộ Cổ Trùng)</strong>
<span id="rf-sub" class="sub-text" style="color:#ffd700;"></span>
</div>
<div class="dream-top-stats">
<span id="rf-hud-hp" class="badge" style="border-color:#5cc995;color:#7ef7c4;"></span>
<span id="rf-hud-floor" class="badge" style="border-color:#ffd700;color:#ffd700;"></span>
<span id="rf-hud-bank" class="badge" style="border-color:#4ce6ff;color:#4ce6ff;"></span>
<button id="rf-btn-bag" class="btn-mini btn-secondary" title="Mở Nhanh Kho Đồ (Phím I)">🎒 [I]</button>
<button id="rf-btn-ap" class="btn-mini btn-accent" title="Mở Nhanh Không Khiếu (Phím O)">☯️ [O]</button>
<button id="rf-btn-retreat" class="btn-danger" style="padding:5px 10px;font-size:11.5px;">🏃 Rút Lui Nhận Thưởng</button>
</div>
</div>
<div class="dream-stage-wrap">
<div class="exp-hp-hud" id="rf-hp-hud">
<div class="exp-hp-row"><span id="rf-hp-floor-tag" class="exp-hp-realm">Tầng 1</span><span id="rf-hp-txt" class="exp-hp-txt">❤️ 100/100</span></div>
<div class="exp-bar-track"><div id="rf-hp-fill" class="exp-bar-fill hp" style="width:100%;"></div><div id="rf-sh-fill" class="exp-bar-fill sh" style="width:0%;"></div></div>
<div id="rf-rev-sub" class="exp-ess-sub">🌊 Nghịch Lưu Hà • Đấm Đá Tay Không</div>
</div>
<canvas id="reverseFlowCanvas" width="900" height="560"></canvas>
<div id="rf-boon-overlay" class="rf-boon-overlay hidden">
<div class="rf-boon-header">
<h2 id="rf-boon-title" style="margin:0;color:#ffd700;">✨ VƯỢT TẦNG — CHỌN 1 TRONG 3 CƯỜNG HÓA VÕ ĐẠO / THỂ PHÁCH</h2>
<div style="display:flex;gap:8px;align-items:center;justify-content:center;margin-top:6px;flex-wrap:wrap;">
<span id="rf-boon-bank-sub" class="sub-text" style="color:#7ef7c4;"></span>
<button id="rf-btn-reroll" class="btn-mini btn-accent">🎲 Đổi 3 Thẻ Khác (2)</button>
<button id="rf-btn-cashout-boon" class="btn-mini btn-secondary">💎 Dừng Leo &amp; Nhận Toàn Bộ Thưởng</button>
</div>
</div>
<div id="rf-boon-cards" class="rf-boon-cards"></div>
</div>
<div id="rf-result-overlay" class="dream-overlay-card hidden">
<h2 id="rf-res-title" style="margin:0 0 8px 0;color:#ffd700;"></h2>
<p id="rf-res-summary" style="color:#e6dfd5;margin-bottom:8px;"></p>
<p id="rf-res-reward" style="color:#7ef7c4;font-weight:bold;margin-bottom:14px;"></p>
<button id="rf-btn-close" class="btn-primary" style="padding:8px 22px;">↩️ Quay Về Đại Bản Doanh</button>
</div>
</div>
<div id="rf-action-bar" class="dream-action-bar">
<button id="rf-act-1" class="btn-primary dream-act-btn">👊 Đấm Liên Hoàn [1/Click]</button>
<button id="rf-act-2" class="btn-accent dream-act-btn">🦵 Đá Xoay 360° [2/Q]</button>
<button id="rf-act-3" class="btn-primary dream-act-btn">💥 Phi Cước Chấn Lãng [3/E]</button>
<button id="rf-act-jump" class="btn-secondary dream-act-btn">🦘 Nhảy Vượt Sóng [SPACE]</button>
<button id="rf-act-dash" class="btn-secondary dream-act-btn">💨 Lướt Húc Vai [G]</button>
</div>
`;
document.body.appendChild(scr);
}
this._screen=scr;
this._canvas=scr.querySelector("#reverseFlowCanvas");
if (!this._joy&&global.TouchJoystick) {
const sw=scr.querySelector(".dream-stage-wrap");
if (sw) this._joy=new global.TouchJoystick(sw,{id:"rf-vjoy",label:"Bơi Ngược"});
}
this._ctx=this._canvas.getContext("2d",{alpha:false})||this._canvas.getContext("2d");

if (!this._bound) {
this._bound=true;
window.addEventListener("resize",()=>{if (this.active) this._fitCanvas();});
window.addEventListener("orientationchange",()=>{if (this.active) setTimeout(()=>this._fitCanvas(),200);});
scr.querySelector("#rf-btn-bag").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
scr.querySelector("#rf-btn-ap").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("aperture");});
scr.querySelector("#rf-btn-retreat").addEventListener("click",()=>{
if (!this.active) return;
if (!this.finished) this._finishRun(true);
else this.close();
});
scr.querySelector("#rf-btn-cashout-boon").addEventListener("click",()=>{
if (!this.active||this.finished) return;
this._finishRun(true);
});
scr.querySelector("#rf-btn-close").addEventListener("click",()=>this.close());
scr.querySelector("#rf-btn-reroll").addEventListener("click",()=>this._rerollBoons());
const tap=(sel,fn)=>{
const el=scr.querySelector(sel);
if (!el) return;
if (global.vanCoBindInstantTap) global.vanCoBindInstantTap(el,fn);
else el.addEventListener("click",fn);
};
tap("#rf-act-1",()=>this._castPunch());
tap("#rf-act-2",()=>this._castSpinKick());
tap("#rf-act-3",()=>this._castFlyingKick());
tap("#rf-act-jump",()=>this._triggerJump());
tap("#rf-act-dash",()=>this._triggerDash());

const toLogical=(e)=>{
const rect=this._canvas.getBoundingClientRect();
const cx=(e.touches&&e.touches[0])?e.touches[0].clientX :e.clientX;
const cy=(e.touches&&e.touches[0])?e.touches[0].clientY :e.clientY;
return {x:((cx - rect.left)/Math.max(1,rect.width))*900,y:((cy - rect.top)/Math.max(1,rect.height))*560};
};
this._canvas.addEventListener("pointerdown",(e)=>{
if (!this.active||this.pausedForBoon||this.finished) return;
e.preventDefault();
this._ptrDown=true;
const pt=toLogical(e);this._ptrX=pt.x;this._ptrY=pt.y;
this._castPunch(pt.x,pt.y);
});
this._canvas.addEventListener("pointermove",(e)=>{
if (!this.active||this.pausedForBoon||this.finished) return;
const pt=toLogical(e);this._ptrX=pt.x;this._ptrY=pt.y;
});
const endP=()=>{this._ptrDown=false;};
window.addEventListener("pointerup",endP);
window.addEventListener("pointercancel",endP);

window.addEventListener("keydown",(e)=>{
if (!this.active) return;
if (global.vanCoSettings&&global.vanCoSettings.isOpen()) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
this.keys[e.code]=true;
if (e.code==="Escape") {e.preventDefault();if (!this.finished) this._finishRun(true);else this.close();return;}
if (this.pausedForBoon||this.finished) return;
if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
if (e.code==="Space") this._triggerJump();
else if (e.code==="KeyG"||e.code==="ShiftLeft") this._triggerDash();
else if (e.code==="Digit1"||e.code==="KeyJ") this._castPunch();
else if (e.code==="Digit2"||e.code==="KeyQ"||e.code==="KeyK") this._castSpinKick();
else if (e.code==="Digit3"||e.code==="KeyE"||e.code==="KeyL") this._castFlyingKick();
});
window.addEventListener("keyup",(e)=>{this.keys[e.code]=false;});
}
return scr;
}
open() {
if (this.sys&&typeof this.sys.isUnlocked==="function"&& !this.sys.isUnlocked()) {
const gLock=this.sys.game;
if (gLock&&gLock.ui&&typeof gLock.ui.addLog==="function") gLock.ui.addLog(this.sys.getLockedMessage(),"warning");
return;
}
const g=this.sys&&this.sys.game;
if (!g|| !g.player) return;

// PURE HAND-TO-HAND BRAWL LAW: ZERO GU WORMS OF ANY RANK ALLOWED!
this.floor=1;
this.floorsCleared=0;
this.totalKills=0;
this.rerollsLeft=2;
this.bankedStones=0;
this.bankedDaoExp=0;
this.bankedMerit=0;
this.boonCounts={};
this.activeBoons=[];
this.boonStats={
dmgMult:1.0,skillMult:1.0,spdMult:1.0,cdMult:1.0,punchCdMult:1.0,
reachMult:1.0,knockMult:1.0,critChance:0.16,critMult:1.75,
lifesteal:0,maxHpBonus:0,shieldPerFloor:0,instantHealPct:0,
thirdHitWave:0,jumpWave:0,dashRam:0,currentResist:0,dmgReduce:0,
reflectPct:0,bonusKickOnPunch:0,revives:0,regenPctPerSec:0,auraBrawl:0,stunAllOnUlt:false
};

// Nghịch Lưu Hà dùng mức thể phách chuẩn cố định (bỏ mọi cơ chế tăng HP tối đa khi vào/leo tầng!)
const baseMaxHp=900;
this.pl={
x:this.W*0.5,y:this.H*0.72,z:0,vz:0,jumpCount:0,maxJumps:1,
hp:baseMaxHp,baseMaxHp,maxHp:baseMaxHp,shield:0,
r:15,spd:275,facing:"up",
cd1:0,cd2:0,cd3:0,dashCd:0,iframe:0,
punchStep:0,auraTick:0,hitShake:0
};

this.enemies=[];
this.meleeSwings=[]; // Visual punch/kick arcs & impact bursts (NO projectiles!)
this.logs=[];
this.islands=[];
this.fxRings=[];
this.floats=[];
this.surgeTimer=9.0;
this.surgeActive=0;
this.globalStunTimer=0;
this.spawnLeft=0;
this.spawnTimer=0.5;
this.pausedForBoon=false;
this.finished=false;
this.active=true;
this.keys={};
this._ptrDown=false;

const scr=this._ensureDOM();
this._scaleX=1;this._scaleY=1;
this._cachedGrads=null;
scr.querySelector("#rf-sub").textContent="🚫 CẤM TOÀN BỘ CỔ TRÙNG! Chỉ chiến đấu bằng 👊 Đấm Liên Hoàn, 🦵 Đá Xoay & 💥 Phi Cước cận chiến!";
scr.querySelector("#rf-act-1").textContent="👊 Đấm Liên Hoàn [1]";
scr.querySelector("#rf-act-2").textContent="🦵 Đá Xoay 360° [2/Q]";
scr.querySelector("#rf-act-3").textContent="💥 Phi Cước [3/E]";
scr.querySelector("#rf-boon-overlay").classList.add("hidden");
scr.querySelector("#rf-result-overlay").classList.add("hidden");
scr.classList.remove("hidden");
this._fitCanvas();
requestAnimationFrame(()=>this._fitCanvas());

this._startFloor(1);
this._syncHud();

if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("battle");
}
this._lastTs=performance.now();
if (this._rafId) cancelAnimationFrame(this._rafId);
this._rafId=requestAnimationFrame((ts)=>this._loop(ts));
}
_fitCanvas() {
const cv=this._canvas;
const wrap=this._screen&&this._screen.querySelector(".dream-stage-wrap");
if (!cv||!wrap) return;
const aw=wrap.clientWidth;const ah=wrap.clientHeight;
if (aw<40||ah<40) return;
const sc=Math.min(aw/this.W,ah/this.H);
const cssW=Math.max(240,Math.floor(this.W*sc));
const cssH=Math.max(150,Math.floor(this.H*sc));
cv.style.width=cssW + "px";
cv.style.height=cssH + "px";
const prefDpr=(global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function")
?global.vanCoSettings.getRenderDpr()
:(window.devicePixelRatio||1);
const isMobRf=Boolean((document.body&&document.body.classList.contains("mobile-ui"))||(global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()));
const nativeDpr=Math.max(1,Number(window.devicePixelRatio)||1);
const sharpRank=(global.vanCoSettings&&typeof global.vanCoSettings.getSharpnessRank==="function")?global.vanCoSettings.getSharpnessRank() :2;
const effDpr=isMobRf
?Math.max(0.45,Math.min(1.15,prefDpr))
:Math.max(0.75,Math.min(2.0,Math.max(prefDpr,sharpRank>=3?Math.max(1.35,nativeDpr) :1.0)));
const bw=Math.round(cssW*effDpr);
const bh=Math.round(cssH*effDpr);
if (cv.width!==bw||cv.height!==bh) {
cv.width=bw;
cv.height=bh;
this._riverPat=null;
this._cachedGrads=null;
}
this._scaleX=bw / this.W;
this._scaleY=bh / this.H;
if (this._ctx) {
this._ctx.setTransform(this._scaleX,0,0,this._scaleY,0,0);
this._ctx.imageSmoothingEnabled=true;
try {this._ctx.imageSmoothingQuality=sharpRank>=4?"high" :(sharpRank>=2?"medium" :"low");} catch (e) {}
}
}
_startFloor(fNum) {
this.floor=fNum;
this.pausedForBoon=false;
this.enemies=[];
this.meleeSwings=[];
this.logs=[];
this.isBossFloor=(fNum % 3===0);
this.spawnLeft=this.isBossFloor?(3 + Math.min(7,Math.floor(fNum*0.5))) :(4 + Math.min(12,fNum));
this.spawnTimer=0.45;
this.surgeTimer=Math.max(5.5,10.5 - fNum*0.3);
this.surgeActive=0;

this.pl.maxHp=this.pl.baseMaxHp;
if (this.boonStats.shieldPerFloor>0) {
this.pl.shield=Math.round(this.pl.maxHp*this.boonStats.shieldPerFloor);
}
if (this.boonStats.instantHealPct>0) {
this.pl.hp=Math.min(this.pl.maxHp,this.pl.hp + Math.round(this.pl.maxHp*this.boonStats.instantHealPct));
this.boonStats.instantHealPct=0;
}
this.pl.x=this.W*0.5;this.pl.y=this.H*0.72;this.pl.z=0;this.pl.vz=0;this.pl.jumpCount=0;

this.islands=[
{x:220 + Math.random()*160,y:170 + Math.random()*170,rx:56,ry:34},
{x:540 + Math.random()*160,y:210 + Math.random()*170,rx:56,ry:34}
];

if (this.isBossFloor) {
const bTpl=D.BOSS_POOL[(Math.floor(fNum/3) - 1) % D.BOSS_POOL.length];
const bHp=Math.round((640 + fNum*240)*Math.pow(1.135,Math.max(0,fNum - 3)));
const bAtk=Math.round((26 + fNum*5.8)*Math.pow(1.075,Math.max(0,fNum - 3)));
this.enemies.push({
isBoss:true,isHuman:true,skinKey:bTpl.skinKey,
name:`${bTpl.icon} [Tầng ${fNum}] ${bTpl.name}`,
x:this.W*0.5,y:125,r:24,vx:0,vy:0,
hp:bHp,maxHp:bHp,atk:bAtk,spd:124 + Math.min(82,fNum*4.0),
color:bTpl.color,atkCd:0.9,heavyCd:4.2,windup:null,hitFlash:0,slowTimer:0,stunTimer:0
});
this._addFloat(this.W*0.5,140,`🥊 QUYẾT ĐẤU ĐẤM ĐÁ TẦNG ${fNum}: ${bTpl.name}!`,"#ffd700");
} else {
this._addFloat(this.W*0.5,150,`👊 TẦNG ${fNum} — ĐẤM ĐÁ NGƯỢC DÒNG (CẤM CỔ TRÙNG)!`,"#7ef7f0");
}
this._syncHud();
}
_spawnRiverBrawler() {
const sx=60 + Math.random()*(this.W - 120);
const sy=-18;
const isHumanBrawler=(Math.random()<0.52);
const hp=Math.round((115 + this.floor*40)*Math.pow(1.125,Math.max(0,this.floor - 1)));
const mobAtk=Math.round((16 + this.floor*3.8)*Math.pow(1.068,Math.max(0,this.floor - 4)));
const skinPool=["phuong_chinh","hac_lau_lan","bach_ngung_bang","phuong_cuu_ca"];
this.enemies.push({
isBoss:false,
isHuman:isHumanBrawler,
skinKey:isHumanBrawler?skinPool[Math.floor(Math.random()*skinPool.length)] :null,
name:isHumanBrawler?"Lực Sĩ Ngược Dòng" :"Nghịch Lưu Thủy Thú",
x:sx,y:sy,r:isHumanBrawler?15 :16,vx:0,vy:0,
hp,maxHp:hp,atk:mobAtk,
spd:(isHumanBrawler?118 :108) + Math.min(80,this.floor*3.6),
color:isHumanBrawler?"#ff9f43" :"#4ce6ff",
atkCd:0.65 + Math.random()*0.4,hitFlash:0,slowTimer:0,stunTimer:0
});
}
_spawnRiverLog() {
if (this.logs.length>=5) return;
const w=72 + Math.random()*58;
this.logs.push({
x:70 + Math.random()*(this.W - 140),
y:-26,
w,h:18,
vy:95 + Math.min(120,this.floor*8) + (this.surgeActive>0?85 :0),
isIce:Math.random()<0.45
});
}
_addFloat(x,y,text,color="#ffd700") {
if (this.floats.length>=16) this.floats.shift();
this.floats.push({x,y,text,color,life:0.85,maxLife:0.85});
}
_getAimAngle(tx=null,ty=null) {
if (tx!==null&&ty!==null) return Math.atan2(ty - this.pl.y,tx - this.pl.x);
if (this.enemies.length>0) {
let best=this.enemies[0];let bd=Infinity;
for (const en of this.enemies) {
const d=Math.hypot(en.x - this.pl.x,en.y - this.pl.y);
if (d<bd) {bd=d;best=en;}
}
return Math.atan2(best.y - this.pl.y,best.x - this.pl.x);
}
return Math.atan2(this._ptrY - this.pl.y,this._ptrX - this.pl.x);
}
_knockEnemy(en,ang,force) {
const f=force*this.boonStats.knockMult*(en.isBoss?0.42 :1.0);
en.vx=(en.vx||0) + Math.cos(ang)*f;
en.vy=(en.vy||0) + Math.sin(ang)*f;
}
}
ReverseFlowArena._INTERNAL={D};
global.ReverseFlowArena=ReverseFlowArena;
})(window);

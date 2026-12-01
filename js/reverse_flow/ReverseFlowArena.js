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

const _extraBodyHp=Math.max(0,Math.round(((g.player&&g.player.baseMaxHp)||110) - 110));
const baseMaxHp=Math.max(190,Math.min(5000,Math.round(190 + (g.aperture?g.aperture.rank :1)*105 + _extraBodyHp*0.65)));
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

// Co giãn canvas (tỷ lệ 900x560) vừa khít khung chứa, phóng to trên màn lớn & thu vào trên màn nhỏ.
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
try {this._ctx.imageSmoothingQuality=sharpRank>=2?"medium" :"low";} catch (e) {}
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

this.pl.maxHp=Math.round(this.pl.baseMaxHp*(1 + this.boonStats.maxHpBonus));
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
const bHp=Math.round((440 + fNum*160)*Math.pow(1.09,Math.max(0,fNum - 3)));
this.enemies.push({
isBoss:true,isHuman:true,skinKey:bTpl.skinKey,
name:`${bTpl.icon} [Tầng ${fNum}] ${bTpl.name}`,
x:this.W*0.5,y:125,r:24,vx:0,vy:0,
hp:bHp,maxHp:bHp,atk:Math.round(15 + fNum*3.2),spd:118 + Math.min(60,fNum*3.5),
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
const hp=Math.round((74 + this.floor*25)*Math.pow(1.08,Math.max(0,this.floor - 1)));
const skinPool=["phuong_chinh","hac_lau_lan","bach_ngung_bang","phuong_cuu_ca"];
this.enemies.push({
isBoss:false,
isHuman:isHumanBrawler,
skinKey:isHumanBrawler?skinPool[Math.floor(Math.random()*skinPool.length)] :null,
name:isHumanBrawler?"Lực Sĩ Ngược Dòng" :"Nghịch Lưu Thủy Thú",
x:sx,y:sy,r:isHumanBrawler?15 :16,vx:0,vy:0,
hp,maxHp:hp,atk:Math.round(10 + this.floor*2.1),
spd:(isHumanBrawler?112 :102) + Math.min(65,this.floor*3.0),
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

// ============================================================================
// PURE HAND-TO-HAND BRAWLING MOVES: PUNCH, SPINNING KICK, FLYING DROPKICK!
// ============================================================================
_castPunch(tx=null,ty=null) {
if (this.pausedForBoon||this.finished||this.pl.cd1>0) return;
this.pl.cd1=Math.max(0.14,0.28*this.boonStats.punchCdMult);
const ang=this._getAimAngle(tx,ty);
this.pl.punchStep=(this.pl.punchStep + 1) % 3;
const isFinisher=(this.pl.punchStep===0); // Every 3rd punch is a heavy straight knockout!

// Small forward step-in lunge for juicy brawler feel!
const stepIn=isFinisher?18 :10;
this.pl.x=Math.max(32,Math.min(this.W - 32,this.pl.x + Math.cos(ang)*stepIn));
this.pl.y=Math.max(44,Math.min(this.H - 34,this.pl.y + Math.sin(ang)*stepIn));

const reach=Math.round((isFinisher?106 :88)*this.boonStats.reachMult);
const dmg=Math.round((isFinisher?(52 + this.floor*14) :(36 + this.floor*10))*this.boonStats.dmgMult);
const coneHalf=isFinisher?1.05 :0.92;
const col=isFinisher?"#ffd700" :"#ffffff";

this.meleeSwings.push({
kind:isFinisher?"heavy_punch" :"punch",
x:this.pl.x,y:this.pl.y - this.pl.z,
ang,radius:reach,arc:coneHalf*2,
color:col,life:0.19,maxLife:0.19,
handSide:this.pl.punchStep===1? -1 :1
});

let hitCount=0;
for (const en of this.enemies) {
const dx=en.x - this.pl.x;const dy=en.y - this.pl.y;
const d=Math.hypot(dx,dy);
if (d>reach + en.r) continue;
let diff=Math.atan2(dy,dx) - ang;
while (diff>Math.PI) diff -=Math.PI*2;
while (diff< -Math.PI) diff +=Math.PI*2;
if (Math.abs(diff)<=coneHalf||d<=en.r + this.pl.r + 16) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,ang,isFinisher?280 :165);
if (isFinisher) en.stunTimer=Math.max(en.stunTimer||0,0.45);
hitCount +=1;
}
}

// 3rd-hit shockwave boon (Chấn Kình Phá Bọt)
if (isFinisher&&this.boonStats.thirdHitWave>0) {
const wRad=130 + this.boonStats.thirdHitWave*22;
const wDmg=Math.round((42 + this.floor*11)*this.boonStats.dmgMult*this.boonStats.thirdHitWave);
this.fxRings.push({x:this.pl.x + Math.cos(ang)*32,y:this.pl.y + Math.sin(ang)*32,r:14,maxR:wRad,color:"#ff9f43",life:0.32,maxLife:0.32});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=wRad + en.r) {
this._damageEnemy(en,wDmg);
en.stunTimer=Math.max(en.stunTimer||0,0.7);
}
}
}

// Supreme bonus kick follow-up (Thiết Cước Liên Kích)
if (this.boonStats.bonusKickOnPunch>0) {
const kRad=Math.round(98*this.boonStats.reachMult);
const kDmg=Math.round(dmg*0.45*this.boonStats.bonusKickOnPunch);
this.meleeSwings.push({kind:"spin_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang:ang + 0.5,radius:kRad,arc:Math.PI*1.3,color:"#7ef7f0",life:0.20,maxLife:0.20});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=kRad + en.r) {
this._damageEnemy(en,kDmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),140);
}
}
}

this._playSfx(hitCount>0&&isFinisher?"kick" :"punch");
}

_castSpinKick() {
if (this.pausedForBoon||this.finished||this.pl.cd2>0) return;
this.pl.cd2=Math.max(1.1,2.9*this.boonStats.cdMult);
const rad=Math.round(138*this.boonStats.reachMult);
const dmg=Math.round((78 + this.floor*20)*this.boonStats.dmgMult*this.boonStats.skillMult);
const ang=this._getAimAngle();

this.meleeSwings.push({kind:"spin_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang,radius:rad,arc:Math.PI*2,color:"#7ef7f0",life:0.28,maxLife:0.28});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:18,maxR:rad,color:"#ffd700",life:0.35,maxLife:0.35});

for (const en of this.enemies) {
const d=Math.hypot(en.x - this.pl.x,en.y - this.pl.y);
if (d<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),340);
en.stunTimer=Math.max(en.stunTimer||0,0.85);
}
}
this._addFloat(this.pl.x,this.pl.y - 32,"🦵 ĐÁ XOAY 360°!","#7ef7f0");
this._playSfx("kick");
}

_castFlyingKick() {
if (this.pausedForBoon||this.finished||this.pl.cd3>0) return;
this.pl.cd3=Math.max(3.2,7.2*this.boonStats.cdMult);
const ang=this._getAimAngle();
// Leap forward into a flying dropkick slam!
const lunge=105;
this.pl.x=Math.max(36,Math.min(this.W - 36,this.pl.x + Math.cos(ang)*lunge));
this.pl.y=Math.max(46,Math.min(this.H - 36,this.pl.y + Math.sin(ang)*lunge));
this.pl.iframe=Math.max(this.pl.iframe,0.55);

const rad=Math.round(195*Math.min(1.5,this.boonStats.reachMult));
const dmg=Math.round((145 + this.floor*34)*this.boonStats.dmgMult*this.boonStats.skillMult);
this.meleeSwings.push({kind:"flying_kick",x:this.pl.x,y:this.pl.y - this.pl.z,ang,radius:rad*0.75,arc:Math.PI*1.5,color:"#ffd700",life:0.34,maxLife:0.34});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:24,maxR:rad,color:"#4ce6ff",life:0.52,maxLife:0.52});
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:12,maxR:rad*0.7,color:"#ffd700",life:0.42,maxLife:0.42});

for (const en of this.enemies) {
const d=Math.hypot(en.x - this.pl.x,en.y - this.pl.y);
if (d<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),440);
en.stunTimer=Math.max(en.stunTimer||0,1.25);
}
}
if (this.boonStats.stunAllOnUlt) {
this.globalStunTimer=2.2;
for (const en of this.enemies) en.stunTimer=Math.max(en.stunTimer||0,2.2);
this._addFloat(this.pl.x,this.pl.y - 46,"💥 CỰC Ý PHÁ LÃNG — CHOÁNG TOÀN BỘ (2.2s)!","#ffe066");
} else {
this._addFloat(this.pl.x,this.pl.y - 40,"💥 PHI CƯỚC CHẤN LÃNG!","#ffd700");
}
this._playSfx("slam");
}

_triggerJump() {
if (this.pausedForBoon||this.finished) return;
if (this.pl.isSwimming) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this._addFloat(this.pl.x,this.pl.y - 30,"🏊 Đang bơi không thể nhảy (lên Bệ Đá)!","#4ce6ff");
}
return;
}
if (this.pl.jumpCount>=1||this.pl.z>2) return;
this.pl.vz=360;
this.pl.z=Math.max(this.pl.z,2);
this.pl.jumpCount=1;
this._playSfx("jump");
this.fxRings.push({x:this.pl.x,y:this.pl.y + 8,r:10,maxR:34,color:"#a8f0ff",life:0.32,maxLife:0.32});
if (this.boonStats.jumpWave>0) {
const rad=120 + this.boonStats.jumpWave*24;
const dmg=Math.round((36 + this.floor*9)*this.boonStats.dmgMult*this.boonStats.jumpWave);
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:16,maxR:rad,color:"#85c1e9",life:0.38,maxLife:0.38});
for (const en of this.enemies) {
if (Math.hypot(en.x - this.pl.x,en.y - this.pl.y)<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,Math.atan2(en.y - this.pl.y,en.x - this.pl.x),220);
en.slowTimer=2.4;
}
}
}
}

_triggerDash() {
if (this.pausedForBoon||this.finished||this.pl.dashCd>0) return;
this.pl.dashCd=Math.max(0.55,1.40*this.boonStats.cdMult);
this.pl.iframe=0.42;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
if (dx===0&&dy===0&&this._joy&&this._joy.active) {dx=this._joy.dx;dy=this._joy.dy;}
const len=Math.hypot(dx,dy);
const ang=len>0.1?Math.atan2(dy,dx) : -Math.PI*0.5;
const ox=this.pl.x;const oy=this.pl.y;
this.pl.x=Math.max(36,Math.min(this.W - 36,this.pl.x + Math.cos(ang)*135));
this.pl.y=Math.max(46,Math.min(this.H - 36,this.pl.y + Math.sin(ang)*135));
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:48,color:"#7ef7c4",life:0.32,maxLife:0.32});
this._playSfx("dash");
if (this.boonStats.dashRam>0) {
const rad=125 + this.boonStats.dashRam*24;
const dmg=Math.round((52 + this.floor*13)*this.boonStats.dmgMult*this.boonStats.dashRam);
const mx=(ox + this.pl.x)*0.5;const my=(oy + this.pl.y)*0.5;
this.fxRings.push({x:mx,y:my,r:14,maxR:rad,color:"#ff9f43",life:0.4,maxLife:0.4});
for (const en of this.enemies) {
if (Math.hypot(en.x - mx,en.y - my)<=rad + en.r) {
this._damageEnemy(en,dmg);
this._knockEnemy(en,ang,360);
en.stunTimer=Math.max(en.stunTimer||0,0.8);
}
}
}
}

_damageEnemy(en,rawDmg) {
if (!en||en.hp<=0) return;
const isCrit=(Math.random()<this.boonStats.critChance);
const dmg=Math.max(1,Math.round(rawDmg*(isCrit?this.boonStats.critMult :1.0)));
en.hp -=dmg;
en.hitFlash=0.12;
this._addFloat(en.x + (Math.random() - 0.5)*14,en.y - 22,isCrit?`💥-${dmg}!` :`-${dmg}`,isCrit?"#ffd700" :"#ffffff");
if (this.boonStats.lifesteal>0) {
this.pl.hp=Math.min(this.pl.maxHp,this.pl.hp + Math.max(1,Math.round(dmg*this.boonStats.lifesteal)));
}
}

_takePlayerHit(rawDmg,attacker=null,knockForce=0) {
if (this.pl.iframe>0||this.finished) return;
const reduced=Math.max(1,Math.round(rawDmg*(1 - this.boonStats.dmgReduce)));
this.pl.iframe=0.48;
if (attacker&&knockForce>0) {
const ka=Math.atan2(this.pl.y - attacker.y,this.pl.x - attacker.x);
this.pl.x=Math.max(32,Math.min(this.W - 32,this.pl.x + Math.cos(ka)*knockForce));
this.pl.y=Math.max(44,Math.min(this.H - 34,this.pl.y + Math.sin(ka)*knockForce));
}
if (this.boonStats.reflectPct>0&&attacker&&attacker.hp>0) {
this._damageEnemy(attacker,Math.round(rawDmg*this.boonStats.reflectPct*2.4));
}
let rem=reduced;
if (this.pl.shield>0) {
const abs=Math.min(this.pl.shield,rem);
this.pl.shield -=abs;rem -=abs;
}
this.pl.hp=Math.max(0,this.pl.hp - rem);
this._playSfx("hit");
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:40,color:"#ff3b30",life:0.28,maxLife:0.28});

if (this.pl.hp<=0) {
if (this.boonStats.revives>0) {
this.boonStats.revives -=1;
this.pl.hp=Math.round(this.pl.maxHp*0.60);
this.pl.iframe=1.6;
for (const en of this.enemies) {
const a=Math.atan2(en.y - this.pl.y,en.x - this.pl.x);
this._knockEnemy(en,a,420);
en.stunTimer=Math.max(en.stunTimer||0,1.5);
}
this._playSfx("revive");
this.fxRings.push({x:this.pl.x,y:this.pl.y,r:18,maxR:320,color:"#ffd700",life:0.65,maxLife:0.65});
this._addFloat(this.pl.x,this.pl.y - 46,"🔥 Ý CHÍ KIÊN TRÌ — GƯỢNG DẬY HẤT VĂNG ĐỊCH!","#ffd700");
return;
}
this._finishRun(false);
}
}

_openBoonSelection() {
this.pausedForBoon=true;
this.floorsCleared=this.floor;
const g=this.sys&&this.sys.game;
const rank=(g&&g.aperture)?g.aperture.rank :1;
const floorStones=Math.round((32 + this.floor*22)*(1 + rank*0.18)*(this.isBossFloor?1.75 :1.0));
const floorDao=Math.round((8 + this.floor*5)*(this.isBossFloor?1.6 :1.0));
const floorMerit=Math.round((14 + this.floor*8)*(this.isBossFloor?1.6 :1.0));
this.bankedStones +=floorStones;
this.bankedDaoExp +=floorDao;
this.bankedMerit +=floorMerit;

this._playSfx("boon");
this._currentOffer=D.rollThreeBoons(this.boonCounts);
this._renderBoonOverlay();
this._screen.querySelector("#rf-boon-overlay").classList.remove("hidden");
}

_rerollBoons() {
if (this.rerollsLeft<=0|| !this.pausedForBoon) return;
this.rerollsLeft -=1;
this._currentOffer=D.rollThreeBoons(this.boonCounts);
this._renderBoonOverlay();
this._playSfx("punch");
}

_renderBoonOverlay() {
const ov=this._screen.querySelector("#rf-boon-overlay");
ov.querySelector("#rf-boon-title").textContent=`✨ VƯỢT TẦNG ${this.floor} — CHỌN 1 CƯỜNG HÓA VÕ ĐẠO / THỂ PHÁCH TIẾN TẦNG ${this.floor + 1}!`;
ov.querySelector("#rf-boon-bank-sub").textContent=`Đã tích lũy: 💎${this.bankedStones.toLocaleString("vi-VN")} • 🏅${this.bankedMerit} • +${this.bankedDaoExp} Lĩnh Ngộ`;
const rrBtn=ov.querySelector("#rf-btn-reroll");
rrBtn.disabled=this.rerollsLeft<=0;
rrBtn.textContent=`🎲 Đổi 3 Thẻ Khác (${this.rerollsLeft})`;

const cardsHost=ov.querySelector("#rf-boon-cards");
cardsHost.innerHTML=(this._currentOffer||[]).map((b,idx)=>{
const rLbl=b.rarity==="supreme"?"👑 CHÍ TÔN" :(b.rarity==="rare"?"✨ HIẾM" :"📜 THƯỜNG");
return `
<button class="rf-boon-card rf-rarity-${b.rarity}" data-bidx="${idx}" style="border-color:${b.color};">
<div class="rf-boon-tag" style="color:${b.color};">${rLbl}</div>
<div class="rf-boon-icon">${b.icon}</div>
<strong class="rf-boon-name" style="color:${b.color};">${b.name}</strong>
<p class="rf-boon-desc">${b.desc}</p>
</button>`;
}).join("");

cardsHost.querySelectorAll(".rf-boon-card").forEach(btn=>{
btn.addEventListener("click",()=>{
const b=this._currentOffer[parseInt(btn.getAttribute("data-bidx"),10)];
if (!b) return;
b.apply(this.boonStats);
this.boonCounts[b.id]=(this.boonCounts[b.id]||0) + 1;
this.activeBoons.push(b);
ov.classList.add("hidden");
this._playSfx("boon");
this._startFloor(this.floor + 1);
});
});
}

_finishRun(voluntaryRetreat=false) {
if (this.finished) return;
this.finished=true;
this.pausedForBoon=false;
this._screen.querySelector("#rf-boon-overlay").classList.add("hidden");
const res=this.sys.recordAndPayRun({
floorsCleared:this.floorsCleared,
reachedFloor:this.floor,
kills:this.totalKills,
bankedStones:this.bankedStones,
bankedDaoExp:this.bankedDaoExp,
bankedMerit:this.bankedMerit,
voluntaryRetreat
});
const ov=this._screen.querySelector("#rf-result-overlay");
ov.querySelector("#rf-res-title").textContent=res.isNewRecord
?`👑 KỶ LỤC MỚI: VƯỢT TẦNG ${this.floorsCleared} NGHỊCH LƯU HÀ!`
:(voluntaryRetreat?`🌊 RÚT LUI AN TOÀN TẠI TẦNG ${this.floor}` :`💥 KẾT THÚC HÀNH TRÌNH TẠI TẦNG ${this.floor}`);
let _deathNote="";
if (!voluntaryRetreat&&this.sys&&this.sys.game&&this.sys.game.aperture&&this.sys.game.player) {
const _gRf=this.sys.game;
const _rfPen=_gRf.aperture.applyDeathCultivationPenalty(_gRf.player);
_deathNote=` 💀 Hết máu tử vong [${_rfPen.penaltyScope}]: ${_rfPen.summary}`;
if (_gRf.ui&&typeof _gRf.ui.addLog==="function") {
_gRf.ui.addLog(`💀 Tử vong tại Tầng ${this.floor} Nghịch Lưu Hà! [${_rfPen.penaltyScope}] ${_rfPen.summary}`,"danger");
}
if (typeof _gRf.autoSaveNow==="function") _gRf.autoSaveNow("combat_death");
}
ov.querySelector("#rf-res-summary").textContent=`Vượt thành công ${this.floorsCleared} tầng (Đấm đá tay không) • Hạ gục ${this.totalKills} đối thủ • ${this.activeBoons.length} cường hóa Võ Đạo.${_deathNote}`;
let _rfBodyNote="";
if (this.floorsCleared>=2&&this.sys&&this.sys.game&&this.sys.game.player&&typeof this.sys.game.player.grantPermanentPureStats==="function") {
const _bHp=Math.min(80,this.floorsCleared*4);
const _bAtk=Math.min(16,Math.max(1,Math.floor(this.floorsCleared / 2)));
const _bDef=Math.min(12,Math.floor(this.floorsCleared / 3));
const _bRes=this.sys.game.player.grantPermanentPureStats({hp:_bHp,atk:_bAtk,def:_bDef});
if (_bRes.changed) {
_rfBodyNote=` • 💪 Tôi Thân Nghịch Lưu: ${_bRes.parts.join(", ")}`;
if (this.sys.game.ui) this.sys.game.ui.addLog(`🌊 [Nghịch Lưu Tôi Thân] Vượt ${this.floorsCleared} tầng nhận vĩnh viễn: ${_bRes.parts.join(", ")}!`,"cultivation");
}
}
ov.querySelector("#rf-res-reward").textContent=res.rewardLine + _rfBodyNote;
ov.classList.remove("hidden");
}

_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {this._lastTs=ts;this._rafId=requestAnimationFrame((nts)=>this._loop(nts));return;}
const rawMs=ts - this._lastTs;
const _stRf=global.vanCoSettings;
const minMs=(_stRf&&typeof _stRf.getFrameIntervalMs==="function")?_stRf.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {this._rafId=requestAnimationFrame((nts)=>this._loop(nts));return;}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stRf&&typeof _stRf.reportFrameTiming==="function") _stRf.reportFrameTiming(rawMs);
if (!this.pausedForBoon&& !this.finished) this._update(dt);
this._render(ts*0.001);
this._hudTick +=dt;
if (this._hudTick>=0.12) {this._hudTick=0;this._syncHud();}
if (this.active) this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
}

_update(dt) {
const pl=this.pl;
const b=this.boonStats;
if (pl.cd1>0) pl.cd1=Math.max(0,pl.cd1 - dt);
if (pl.cd2>0) pl.cd2=Math.max(0,pl.cd2 - dt);
if (pl.cd3>0) pl.cd3=Math.max(0,pl.cd3 - dt);
if (pl.dashCd>0) pl.dashCd=Math.max(0,pl.dashCd - dt);
if (pl.iframe>0) pl.iframe=Math.max(0,pl.iframe - dt);
if (this.globalStunTimer>0) this.globalStunTimer=Math.max(0,this.globalStunTimer - dt);
if (b.regenPctPerSec>0&&pl.hp<pl.maxHp) pl.hp=Math.min(pl.maxHp,pl.hp + pl.maxHp*b.regenPctPerSec*dt);

if (pl.z>0||pl.vz!==0) {
pl.z +=pl.vz*dt;pl.vz -=980*dt;
if (pl.z<=0) {pl.z=0;pl.vz=0;pl.jumpCount=0;}
}

const frozen=(this.globalStunTimer>0);
if (!frozen) {
if (this.surgeActive>0) {
this.surgeActive -=dt;
} else {
this.surgeTimer -=dt;
if (this.surgeTimer<=0) {
this.surgeTimer=Math.max(6,11 - this.floor*0.25);
this.surgeActive=3.2;
this._spawnRiverLog();this._spawnRiverLog();
this._addFloat(this.W*0.5,85,"🌊 HỒNG THỦY CUỒNG LƯU! NHẢY [SPACE] VƯỢT SÓNG!","#4ce6ff");
}
}
}

let onIsland=false;
for (const isl of this.islands) {
const dx=(pl.x - isl.x)/isl.rx;const dy=(pl.y - isl.y)/isl.ry;
if (dx*dx + dy*dy<=1.0) {onIsland=true;break;}
}
pl.isSwimming=(!onIsland&&pl.z<=2);

let mx=0;let my=0;
if (this.keys.KeyW||this.keys.ArrowUp) my -=1;
if (this.keys.KeyS||this.keys.ArrowDown) my +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) mx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) mx +=1;
if (mx===0&&my===0&&this._joy&&this._joy.active&&(Math.abs(this._joy.dx)>0.06||Math.abs(this._joy.dy)>0.06)) {
mx=this._joy.dx;my=this._joy.dy;
}
const effSpd=pl.spd*b.spdMult*(pl.z>6?1.10 :1.0);
pl.isMoving=false;
if (mx!==0||my!==0) {
const l=Math.hypot(mx,my);mx /=l;my /=l;
pl.x +=mx*effSpd*dt;pl.y +=my*effSpd*dt;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"up";
pl.isMoving=true;pl.walkPhase=(pl.walkPhase||0) + dt*10.5;
} else if (this._ptrDown) {
const dx=this._ptrX - pl.x;const dy=this._ptrY - pl.y;const d=Math.hypot(dx,dy);
if (d>26) {
pl.x +=(dx/d)*effSpd*0.92*dt;pl.y +=(dy/d)*effSpd*0.92*dt;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(dx,dy,pl.facing) :"up";
pl.isMoving=true;pl.walkPhase=(pl.walkPhase||0) + dt*10.5;
}
}

// River current push
if (!frozen&&pl.z<=6&& !onIsland&&b.currentResist<1.0) {
const basePush=(44 + Math.min(82,this.floor*5.2) + (this.surgeActive>0?72 :0))*(1 - b.currentResist);
pl.y +=basePush*dt;
}
pl.x=Math.max(32,Math.min(this.W - 32,pl.x));
pl.y=Math.max(44,Math.min(this.H - 34,pl.y));
if (this._ptrDown&&pl.cd1<=0) this._castPunch(this._ptrX,this._ptrY);

// Quyền Phong Hộ Thân (close-range brawler aura)
if (b.auraBrawl>0) {
pl.auraTick -=dt;
if (pl.auraTick<=0) {
pl.auraTick=0.45;
const aRad=74 + b.auraBrawl*14;
const aDmg=Math.round((18 + this.floor*5)*b.dmgMult*b.auraBrawl);
for (const en of this.enemies) {
if (Math.hypot(en.x - pl.x,en.y - pl.y)<=aRad + en.r) {
this._damageEnemy(en,aDmg);
this._knockEnemy(en,Math.atan2(en.y - pl.y,en.x - pl.x),120);
}
}
}
}

if (this.spawnLeft>0) {
this.spawnTimer -=dt;
if (this.spawnTimer<=0) {
this.spawnTimer=Math.max(0.45,1.15 - this.floor*0.04);
this.spawnLeft -=1;
this._spawnRiverBrawler();
if (Math.random()<0.36) this._spawnRiverLog();
}
}

// Floating river logs / icebergs
const eStep=frozen?0.05 :1.0;
for (let i=this.logs.length - 1;i>=0;i--) {
const lg=this.logs[i];
lg.y +=lg.vy*dt*eStep;
if (lg.y>this.H + 35) {this.logs.splice(i,1);continue;}
if (pl.z<14&&Math.abs(pl.x - lg.x)<lg.w*0.5 + pl.r*0.6&&Math.abs(pl.y - lg.y)<lg.h*0.5 + pl.r*0.6) {
this._takePlayerHit(Math.round(12 + this.floor*2.0));
pl.y=Math.min(this.H - 34,pl.y + 34);
}
}

// Update Pure Hand-to-Hand Enemies & Bosses (ZERO Projectiles / ZERO Gu!)
for (let i=this.enemies.length - 1;i>=0;i--) {
const en=this.enemies[i];
if (en.hitFlash>0) en.hitFlash -=dt;
if (en.slowTimer>0) en.slowTimer -=dt;
if (en.stunTimer>0) en.stunTimer -=dt;
if (en.atkCd>0) en.atkCd -=dt;
if (en.heavyCd>0) en.heavyCd -=dt;

// Knockback physics decay
if (en.vx||en.vy) {
en.x=Math.max(28,Math.min(this.W - 28,en.x + (en.vx||0)*dt));
en.y=Math.max(34,Math.min(this.H - 28,en.y + (en.vy||0)*dt));
const drag=Math.max(0,1 - dt*7.5);
en.vx *=drag;en.vy *=drag;
}

if (en.hp<=0) {
this.totalKills +=1;
this.fxRings.push({x:en.x,y:en.y,r:8,maxR:en.isBoss?68 :34,color:en.color,life:0.35,maxLife:0.35});
this.enemies.splice(i,1);
continue;
}
if (frozen||en.stunTimer>0) continue;

const dx=pl.x - en.x;const dy=pl.y - en.y;const d=Math.hypot(dx,dy)||1;
const aim=Math.atan2(dy,dx);
const sNow=en.spd*(en.slowTimer>0?0.48 :1.0);

if (en.isBoss) {
// Boss Telegraphed Heavy Kick Slam (pure melee — jump [SPACE] or dash [G] out!)
if (en.windup) {
en.windup.timer -=dt;
if (en.windup.timer<=0) {
const w=en.windup;
en.windup=null;
this.meleeSwings.push({kind:"enemy_kick",x:en.x,y:en.y,ang:aim,radius:w.rad,arc:Math.PI*2,color:"#ff5252",life:0.28,maxLife:0.28});
this.fxRings.push({x:en.x,y:en.y,r:18,maxR:w.rad,color:"#ff5252",life:0.38,maxLife:0.38});
if (pl.z<22&&Math.hypot(pl.x - en.x,pl.y - en.y)<=w.rad + pl.r) {
this._takePlayerHit(Math.round(en.atk*1.45),en,48);
}
this._playSfx("slam");
}
continue;
}
if (d>en.r + pl.r + 18) {
en.x=Math.max(36,Math.min(this.W - 36,en.x + (dx/d)*sNow*dt));
en.y=Math.max(46,Math.min(this.H - 36,en.y + (dy/d)*sNow*dt));
}
if (en.heavyCd<=0&&d<=120) {
en.heavyCd=Math.max(3.0,4.8 - this.floor*0.1);
en.windup={timer:0.65,maxTimer:0.65,rad:108};
this._addFloat(en.x,en.y - 42,"🦵 TỤ LỰC ĐÁ XOAY!","#ff6b6b");
} else if (d<=en.r + pl.r + 24&&en.atkCd<=0) {
en.atkCd=Math.max(0.55,0.95 - this.floor*0.02);
this.meleeSwings.push({kind:"enemy_punch",x:en.x,y:en.y,ang:aim,radius:58,arc:1.5,color:"#ff8a65",life:0.20,maxLife:0.20});
if (pl.z<18) this._takePlayerHit(en.atk,en,26);
this._playSfx("punch");
}
} else {
// Regular brawlers swim straight in & throw melee punches/kicks!
if (d>en.r + pl.r + 10) {
en.x=Math.max(28,Math.min(this.W - 28,en.x + (dx/d)*sNow*dt));
en.y=Math.max(34,Math.min(this.H - 28,en.y + (dy/d)*sNow*dt));
}
if (d<=en.r + pl.r + 18&&en.atkCd<=0) {
en.atkCd=0.88;
this.meleeSwings.push({kind:"enemy_punch",x:en.x,y:en.y,ang:aim,radius:42,arc:1.3,color:en.color,life:0.18,maxLife:0.18});
if (pl.z<16) this._takePlayerHit(en.atk,en,16);
}
}
}

for (let i=this.meleeSwings.length - 1;i>=0;i--) {this.meleeSwings[i].life -=dt;if (this.meleeSwings[i].life<=0) this.meleeSwings.splice(i,1);}
for (let i=this.fxRings.length - 1;i>=0;i--) {this.fxRings[i].life -=dt;if (this.fxRings[i].life<=0) this.fxRings.splice(i,1);}
for (let i=this.floats.length - 1;i>=0;i--) {this.floats[i].y -=38*dt;this.floats[i].life -=dt;if (this.floats[i].life<=0) this.floats.splice(i,1);}

if (this.spawnLeft<=0&&this.enemies.length===0&& !this.finished) {
this._openBoonSelection();
}
}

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
}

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
}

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
}

global.ReverseFlowArena=ReverseFlowArena;
})(window);

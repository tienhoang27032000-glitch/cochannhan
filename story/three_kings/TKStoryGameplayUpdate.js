(function (global) {
"use strict";
const {_esc,IMMORTAL_POEM_LINES,SECOND_APERTURE_STEPS}=global.ThreeKingsStory._shared;
Object.assign(global.ThreeKingsStory.prototype,{
_getObjectivePointInCurrentScene() {
if (!this.scene|| !this.progress||this.resonanceView) return null;
const s=this.progress.stageStep;
if (this.scene.id==="bronze_hall") {
if (s===0) {const bq=this.scene.entities.find(e=>e.id==="ba_quy");return bq?{x:bq.x,y:bq.y} :null;}
if (s===11) {const bnb=this.scene.entities.find(e=>e.id==="bach_ngung_bang");return bnb?{x:bnb.x,y:bnb.y} :null;}
if (s===12) return {x:1300,y:880};
if (s===16) {const bq=this.scene.entities.find(e=>e.id==="ba_quy");return bq?{x:bq.x,y:bq.y} :null;}
}
if (this.scene.id==="poison_grove") {
if (s===1||s===2) {const e=this.scene.entities.find(x=>x.id==="long_thanh_thien"&& !x.dead);return e?{x:e.x,y:e.y} :null;}
if (s===3) {const l=this.scene.loots.find(x=>x.id==="bich_khong_gu");return l?{x:l.x,y:l.y} :null;}
}
if (this.scene.id==="dog_forest") {
if (s===4||s===5) {const e=this.scene.entities.find(x=>x.id==="chuong_tam_tam"&& !x.dead);return e?{x:e.x,y:e.y} :null;}
if (s===6) {const l=this.scene.loots.find(x=>x.id==="no_le_gu");return l?{x:l.x,y:l.y} :null;}
}
if (this.scene.id==="bao_wasteland"&&(s===7||s===8||s===9)) {
const e=this.scene.entities.find(x=>x.id==="cuu_cuu"&& !x.dead);return e?{x:e.x,y:e.y} :null;
}
if (this.scene.id==="xin_temple"&&s===10) {
const e=this.scene.entities.find(x=>x.id==="cuu_cuu"&& !x.dead);return e?{x:e.x,y:e.y} :null;
}
if (this.scene.id==="dang_hun_mountain"&&s===20) {
const e=this.scene.entities.find(x=>x.id==="tieu_ho_tien"&& !x.dead);return e?{x:e.x,y:e.y} :null;
}
return null;
},
// ==============================================================================
// MAIN LOOP, WATER/LAVA COLLISION & LIVE WORLD UPDATES
// ==============================================================================
_loop(ts) {
if (!this.scene|| !this._ctx|| !this._canvas) return;
const dt=Math.min(0.05,Math.max(0.001,(ts - this._lastTs)/1000));
this._lastTs=ts;
this._update(dt);
this._render();
this._renderMinimap();
this._rafId=requestAnimationFrame((nextTs)=>this._loop(nextTs));
},
_isPointBlockedByWaterOrLava(x,y) {
const sc=this.scene;
if (!sc) return false;
if (sc.id==="poison_grove"&&sc.pond) {
const pv=sc.pavilion;
const dxPv=(x - pv.x)/198;const dyPv=(y - pv.y)/142;
if (dxPv*dxPv + dyPv*dyPv<=1.0) return false;
if (Math.abs(x - 1300)<=44&&y>=680&&y<=1210) return false;
const pd=sc.pond;
const dx=(x - pd.x)/(pd.rx - 14);const dy=(y - pd.y)/(pd.ry - 14);
return (dx*dx + dy*dy)<1.0;
}
if (sc.id==="bao_wasteland"&&sc.lavaRiver) {
const lr=sc.lavaRiver;
if (Math.abs(y - lr.y)<lr.halfH - 8) {
for (const bx of lr.bridges) {if (Math.abs(x - bx)<=50) return false;}
return true;
}
}
return false;
},
_update(dt) {
if (this.cinema&&this.cinema.isActive()) {
this.cinema.update(dt);
return;
}
const sc=this.scene;
const fx=this.fx;
const p=this.player;
const pr=this.progress;
fx.t +=dt;
fx.shake=Math.max(0,fx.shake - dt*24);
fx.flashAlpha=Math.max(0,fx.flashAlpha - dt*1.3);

// 1. World Transition Curtain
if (this.transition) {
const tr=this.transition;tr.t +=dt;
const pct=Math.min(100,(tr.t / tr.duration)*100);
const fillEl=this._screen&&this._screen.querySelector("#tk-curtain-fill");
if (fillEl) fillEl.style.width=`${pct}%`;
if (tr.t>=tr.duration*0.52&& !tr.swapped) {
tr.swapped=true;
if (!tr.isSkyWorld) this._loadWorldImmediate(tr.worldId,tr.spawnX,tr.spawnY);
}
if (tr.t>=tr.duration) {
const cb=tr.onArrived;this.transition=null;
const curtain=this._screen&&this._screen.querySelector("#tk-world-curtain");
if (curtain) curtain.classList.add("hidden");
this._clearMovementLock();
if (typeof cb==="function") cb();
}
return;
}

// 1A. Grand Teleport Cinema (Falling Clothes + Winds of Assimilation + Space Tunnel)
if (pr.teleportCinema) {
this._updateGrandTeleportCinema(dt);
return;
}
// 1B. Sky Light River Aerial World Mode!
if (pr.skyMode) {
this._updateSkyFlight(dt);
return;
}

// 1C. Step 15: Curved Golden Yang Gu Flight animation!
if (fx.yangGuFlight) {
fx.yangGuFlight.progress +=dt*1.12;
if (fx.yangGuFlight.progress>=1) {
fx.yangGuFlight=null;
this._finishYangGuExpose();
return;
}
}

// 2. Active Cutscenes
if (this.cutscene) {
const cs=this.cutscene;cs.t +=dt;
if (cs.type==="devour_aperture"&&Math.random()<0.48) {
const ang=Math.random()*Math.PI*2;const dist=75 + Math.random()*45;
fx.particles.push({x:p.x + Math.cos(ang)*dist,y:p.y + Math.sin(ang)*dist,vx:-Math.cos(ang)*140,vy:-Math.sin(ang)*140,size:3.2,color:Math.random()<0.5?"#38e8a8" :"#ffd700",life:0.52,maxLife:0.52});
}
if (cs.type==="xin_break") {
if (Math.random()<0.42) this._spawnBurst(1300 + (Math.random()-0.5)*90,680 + (Math.random()-0.5)*70,"#ffd700",5);
if (cs.t>=1.25&& !cs.extinguished) {
cs.extinguished=true;pr.xinPillarExtinguished=true;sc.pillarLit=false;
this._playSfx("shatter");fx.flashAlpha=0.85;fx.shake=16;
this._spawnRing(1300,665,"#ffd700",220);this._spawnBurst(1300,665,"#ffeaa7",65);
this._spawnFloatText(1300,630,"💥 CỘT SÁNG VÀNG TÍN VƯƠNG VỤT TẮT — ĐOẠT CỔ TRĂM TRẬN TRĂM THẮNG!","#ffd700");
}
}
if (cs.type==="thai_co_quang_quyen"&&fx.fistEffect) {
fx.fistEffect.progress=Math.min(1,cs.t / 1.35);
fx.fistEffect.y=-160 + fx.fistEffect.progress*370;
if (fx.fistEffect.progress>=1&& !cs.smashed) {
cs.smashed=true;pr.skyRiftOpen=true;sc.skyRiftOpen=true;
this._playSfx("shatter");fx.shake=18;fx.flashAlpha=0.92;
this._spawnBurst(1400,210,"#fff2a6",65);this._spawnRing(1400,210,"#ffd700",260);
this._spawnFloatText(1400,175,"💥 MÀNG THAI PHÚC ĐỊA ĐÃ THỦNG! QUẦN HÙNG TRÀN VÀO!","#fff2a6");
}
}
if (cs.type==="vinh_dieu_ngo_thuong"&&fx.spearEffect) {
fx.spearEffect.progress=Math.min(1,cs.t / 1.05);
if (fx.spearEffect.progress>=1&& !cs.hit) {
cs.hit=true;pr.mistCleared=true;sc.mistCleared=true;
this._playSfx("shatter");fx.shake=16;fx.flashAlpha=0.88;
this._spawnBurst(1400,1650,"#fff2a6",65);this._spawnRing(1400,1650,"#ffd700",360);
this._spawnFloatText(1400,1590,"💥 VINH DIỆU NGÔ THƯƠNG — TOÀN BỘ SƯƠNG MÙ TAN BIẾN!","#fff2a6");
}
}
if (cs.type==="all_out_assault"&&Math.random()<0.38) {
this._spawnBurst(1040,1580,"#c56cf0",7);
this._spawnBurst(1760,1580,"#fff2a6",7);
this._spawnBurst(2180,1540,"#ff5733",7);
this._spawnRing(1920,1580,"#4ce6ff",38);
this._spawnBurst(1540,1480,"#ffb3d9",6);
}
if (cs.type==="white_ape_portal"&&Math.random()<0.35) {
this._spawnBurst(1020,1360,"#c56cf0",8);
}
if (cs.type==="thien_boc_intro") {
if (fx.waterfallBeam) fx.waterfallBeam.progress=Math.min(1,cs.t / 1.15);
if (cs.t>=1.35&& !cs.swappedToHall) {
cs.swappedToHall=true;
pr.hallRoofShattered=true;
this.resonanceView=false;
this._loadWorldImmediate("bronze_hall",1300,985);
this.player.facing="up";
this.camera.mode="focus";this.camera.focusX=1300;this.camera.focusY=960;this.camera.zoom=0.88;
this._playSfx("shatter");fx.shake=18;fx.flashAlpha=0.95;
this._spawnBurst(1300,960,"#fff2a6",75);this._spawnRing(1300,960,"#ffd700",300);
const bq=this.scene&&this.scene.entities.find(e=>e.id==="ba_quy");
if (bq) {bq.bubble="ÁNH SÁNG VINH QUANG THÁI CỔ!!";bq.bubbleTimer=4.5;}
}
}
if (cs.t>=cs.duration) {
const fn=cs.onDone;
if (typeof fn==="function") fn();
}
}

// 3. Part 3 Real-Time Cauldron Heat Simulation (runs even while viewing Resonance World 6!)
if (pr.stageStep===14&&pr.isSeatedAtCauldron&& !this.dialogueOpen&& !this.cutscene) {
if (pr.refBaQuyAssistCd>0) pr.refBaQuyAssistCd=Math.max(0,pr.refBaQuyAssistCd - dt);
if (pr.refHeatLockTimer>0) {
pr.refHeatLockTimer=Math.max(0,pr.refHeatLockTimer - dt);
} else {
const amp=pr.refBoilingMode?11.2 :5.2;
const drift=Math.sin(fx.t*(pr.refBoilingMode?3.6 :2.1))*amp - 1.8;
pr.refHeat=Math.max(0,Math.min(100,pr.refHeat + drift*dt));
}
if (pr.refHeat>=96) {
pr.refOverheatTimer +=dt;fx.shake=Math.max(fx.shake,3.2);
if (pr.refOverheatTimer>=2.2) {
pr.refHeat=55;pr.refOverheatTimer=0;pr.refProgress=Math.max(0,pr.refProgress - 12);
this._playSfx("warning");this._spawnFloatText(this.camera.x,this.camera.y - 40,"⚠️ Mây khói quá nóng bị chấn động (-12% Tiến Độ)!","#ff6b6b");
}
} else {pr.refOverheatTimer=Math.max(0,pr.refOverheatTimer - dt*1.5);}
if (pr.refHeat<=4) {
pr.refColdTimer +=dt;
if (pr.refColdTimer>=2.2) {
pr.refHeat=45;pr.refColdTimer=0;pr.refProgress=Math.max(0,pr.refProgress - 10);
this._playSfx("warning");this._spawnFloatText(this.camera.x,this.camera.y - 40,"⚠️ Hỏa hầu quá yếu (-10% Tiến Độ)!","#67b7d1");
}
} else {pr.refColdTimer=Math.max(0,pr.refColdTimer - dt*1.5);}
this._syncCauldronGaugesFast();

// Live battle VFX in background when viewing World 6 or inside Bronze Hall Wave 4!
fx.battleFxTimer -=dt;
if (fx.battleFxTimer<=0) {
fx.battleFxTimer=0.48;
if (sc.id==="outer_battlefield"&&pr.battleWave>=3) {
this._spawnBurst(1040,1580,"#c56cf0",6);this._spawnBurst(1760,1580,"#fff2a6",6);
this._spawnBurst(2180,1540,"#ff5733",7);this._spawnRing(1920,1580,"#4ce6ff",34);
this._spawnBurst(1540,1480,"#ffb3d9",6);
} else if (sc.id==="bronze_hall"&&pr.battleWave>=4) {
this._spawnBurst(1300,1155,"#74eaff",7);this._spawnBurst(1300,1185,"#ffd700",5);
}
}
}

// 4. Player Movement (ONLY when NOT locked!)
if (p.attackCd>0) p.attackCd=Math.max(0,p.attackCd - dt);
if (p.attackAnim>0) p.attackAnim=Math.max(0,p.attackAnim - dt);
if (p.dashCd>0) p.dashCd=Math.max(0,p.dashCd - dt);
if (p.slowTimer>0) p.slowTimer=Math.max(0,p.slowTimer - dt);
if (p.isJumping||p.z>0||p.vz!==0) {
p.z =(p.z||0) + (p.vz||0)*dt;
p.vz =(p.vz||0) - 980*dt;
if (p.z<=0) {
p.z=0;p.vz=0;p.isJumping=false;p.jumpCount=0;
this._spawnRing(p.x,p.y + 10,"rgba(255,234,167,0.6)",22);
}
}

if (!this._isMovementLocked()) {
let mx=0;let my=0;
const _km=(act,def)=>global.vanCoSettings?global.vanCoSettings.getKeybind(act) :def;
if (this._keys[_km("moveUp","KeyW")]||this._keys["ArrowUp"]) my -=1;
if (this._keys[_km("moveDown","KeyS")]||this._keys["ArrowDown"]) my +=1;
if (this._keys[_km("moveLeft","KeyA")]||this._keys["ArrowLeft"]) mx -=1;
if (this._keys[_km("moveRight","KeyD")]||this._keys["ArrowRight"]) mx +=1;
if (this._joy.active&&(Math.abs(this._joy.dx)>0.08||Math.abs(this._joy.dy)>0.08)) {mx=this._joy.dx;my=this._joy.dy;}
if (mx!==0||my!==0) {p.moveTarget=null;const len=Math.hypot(mx,my)||1;mx /=len;my /=len;}
else if (p.moveTarget) {const dx=p.moveTarget.x - p.x;const dy=p.moveTarget.y - p.y;const d=Math.hypot(dx,dy);if (d<10) p.moveTarget=null;else {mx=dx/d;my=dy/d;}}

const spdMult=p.slowTimer>0?0.52 :1.0;
let vx=mx*p.speed*spdMult;let vy=my*p.speed*spdMult;p.vx=vx;p.vy=vy;
if (p.dashTimer>0) {p.dashTimer=Math.max(0,p.dashTimer - dt);vx=p.dashVx;vy=p.dashVy;}
if (Math.abs(vx)>2||Math.abs(vy)>2) {
p.aimAngle=Math.atan2(vy,vx);p.walkPhase +=dt*10;
p.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(vx,vy,p.facing) :"up";
}
let nx=Math.max(100,Math.min(sc.width - 100,p.x + vx*dt));
let ny=Math.max(100,Math.min(sc.height - 100,p.y + vy*dt));
if (sc.id==="bronze_hall"&&pr.stageStep===16) {
nx=Math.max(960,Math.min(1640,nx));
ny=Math.max(650,Math.min(1195,ny));
}
for (const ob of sc.obstacles) {
const dx=nx - ob.x;const dy=ny - ob.y;const d=Math.hypot(dx,dy);const minD=ob.r + p.radius;
if (d<minD&&d>0.01) {nx=ob.x + (dx/d)*minD;ny=ob.y + (dy/d)*minD;}
}
if (this._isPointBlockedByWaterOrLava(nx,ny)) {
if (!this._isPointBlockedByWaterOrLava(nx,p.y)) ny=p.y;
else if (!this._isPointBlockedByWaterOrLava(p.x,ny)) nx=p.x;
else {nx=p.x;ny=p.y;p.moveTarget=null;}
}
p.x=nx;p.y=ny;

for (const mp of sc.miasmaPools) {
if (Math.hypot(p.x - mp.x,p.y - mp.y)<mp.r - 10&&p.dashTimer<=0&&(p.z||0)<12) {
if (p.slowTimer<=0) this._spawnFloatText(p.x,p.y - 34,"☠️ Chướng Khí Độc Làm Chậm! Dùng Xung Phong [K]!","#38e8a8");
p.slowTimer=0.45;
}
}
for (let i=sc.traps.length - 1;i>=0;i--) {
const tr=sc.traps[i];tr.life -=dt;
if (tr.life<=0) {sc.traps.splice(i,1);continue;}
if (Math.hypot(p.x - tr.x,p.y - tr.y)<tr.r&&p.dashTimer<=0&&(p.z||0)<12) {
p.slowTimer=1.25;this._playSfx("warning");this._spawnBurst(tr.x,tr.y,"#5aa9e6",16);
this._spawnFloatText(p.x,p.y - 34,"🦴 Giẫm Bẫy Khuyển Cốt Phù Văn! Làm chậm!","#85c1e9");
sc.traps.splice(i,1);
}
}
for (let i=sc.loots.length - 1;i>=0;i--) {
if (Math.hypot(sc.loots[i].x - p.x,sc.loots[i].y - p.y)<=36) {this._pickupLoot(sc.loots[i],i);break;}
}
}

// 5. Camera Follow
const camTx=this.camera.mode==="focus"?this.camera.focusX :p.x;
const camTy=this.camera.mode==="focus"?this.camera.focusY :p.y;
this.camera.x +=(camTx - this.camera.x)*Math.min(1,dt*7.5);
this.camera.y +=(camTy - this.camera.y)*Math.min(1,dt*7.5);

// 6. Ambient World Loops & White Apes
for (const h of sc.hounds) {h.x=h.homeX + Math.cos(fx.t*1.1 + h.phase)*18;h.y=h.homeY + Math.sin(fx.t*0.9 + h.phase)*14;}
for (const lf of sc.leaves) {lf.x +=lf.vx*dt;lf.y +=lf.vy*dt;lf.ang +=lf.spin*dt;if (lf.x<0) lf.x=sc.width;if (lf.y>sc.height) {lf.y=0;lf.x=Math.random()*sc.width;}}
for (const em of sc.embers) {em.x +=em.vx*dt;em.y +=em.vy*dt;if (em.y<0) {em.y=sc.height;em.x=Math.random()*sc.width;}}
if (Array.isArray(sc.whiteApes)) {
for (const ape of sc.whiteApes) {
const dx=ape.tx - ape.x;const dy=ape.ty - ape.y;const d=Math.hypot(dx,dy);
if (d>14) {ape.x +=(dx/d)*95*dt;ape.y +=(dy/d)*95*dt;}
else {ape.x +=Math.cos(fx.t*4 + ape.phase)*26*dt;ape.y +=Math.sin(fx.t*4 + ape.phase)*26*dt;}
}
}

// 7. Per-World Character AI (Parts 1 & 2 preserved!)
if (sc.id==="poison_grove") {
const ltt=sc.entities.find(e=>e.id==="long_thanh_thien"&& !e.dead);
if (ltt) {
const d=Math.hypot(p.x - ltt.x,p.y - ltt.y);
if (!ltt.introPlayed&&d<=245&& !this._isMovementLocked()) this._startLongThanhThienEncounterCutscene(ltt);
else if (ltt.activeCombat&& !this._isMovementLocked()) {
ltt.poisonCharge=Math.min(100,ltt.poisonCharge + 6.0*dt);
if (d<135) {const away=Math.atan2(ltt.y - p.y,ltt.x - p.x) + Math.sin(fx.t*2.4)*0.5;ltt.x=Math.max(1155,Math.min(1445,ltt.x + Math.cos(away)*78*dt));ltt.y=Math.max(495,Math.min(685,ltt.y + Math.sin(away)*78*dt));}
ltt.poisonWaveCd -=dt;
if (ltt.poisonWaveCd<=0) {ltt.poisonWaveCd=3.4;this._playSfx("warning");fx.shockwaves.push({x:ltt.x,y:ltt.y,r:14,maxR:155,speed:185,hit:false});ltt.bubble="Chướng Khí Độc Bộc Phát — Cút Ra!!";ltt.bubbleTimer=2.0;}
if (ltt.poisonCharge>=100) {ltt.poisonCharge=0;ltt.hp=ltt.maxHp;this._playSfx("warning");this._spawnBurst(ltt.x,ltt.y,"#38e8a8",36);this._spawnFloatText(ltt.x,ltt.y - 38,"☠️ Long Thanh Thiên kịp kích độc Bích Không! Đánh nhanh hơn!","#ff5252");}
}
}
}
if (sc.id==="dog_forest") {
const ctt=sc.entities.find(e=>e.id==="chuong_tam_tam"&& !e.dead);
if (ctt) {
const d=Math.hypot(p.x - ctt.x,p.y - ctt.y);
if (!ctt.introPlayed&&d<=270&& !this._isMovementLocked()) this._startChuongTamTamEncounterCutscene(ctt);
else if (ctt.activeCombat&& !this._isMovementLocked()) {
if (d<310) {
const away=Math.atan2(ctt.y - p.y,ctt.x - p.x) + Math.sin(fx.t*2.1)*0.7;
let nx=Math.max(760,Math.min(1840,ctt.x + Math.cos(away)*152*dt));let ny=Math.max(440,Math.min(1560,ctt.y + Math.sin(away)*152*dt));
for (const ob of sc.obstacles) {const odx=nx - ob.x;const ody=ny - ob.y;const od=Math.hypot(odx,ody);if (od<ob.r + 22&&od>0.01) {nx=ob.x + (odx/od)*(ob.r + 22);ny=ob.y + (ody/od)*(ob.r + 22);}}
ctt.x=nx;ctt.y=ny;ctt.facing=Math.cos(away)<0?"left" :"right";
}
ctt.trapCd -=dt;
if (ctt.trapCd<=0&&d<360) {ctt.trapCd=2.9;sc.traps.push({x:ctt.x,y:ctt.y,r:34,life:9.0});ctt.bubble="Đừng đuổi theo ta! Khuyển Cốt Phù Văn — chặn hắn lại!";ctt.bubbleTimer=2.2;}
}
}
}
if (sc.id==="bao_wasteland") {
const cuu=sc.entities.find(e=>e.id==="cuu_cuu"&& !e.dead);
if (cuu) {
const d=Math.hypot(p.x - cuu.x,p.y - cuu.y);
if (!cuu.introPlayed&& !cuu.enslaved&&pr.stageStep===7&&d<=250&& !this._isMovementLocked()) this._startCuuCuuEncounterCutscene(cuu);
else if (cuu.enslaveActive&& !this._isMovementLocked()) {
cuu.soulProgress=Math.max(6,cuu.soulProgress - 3.4*dt);
if (d<190) {const away=Math.atan2(cuu.y - p.y,cuu.x - p.x) + Math.sin(fx.t*2.8)*0.55;cuu.x=Math.max(1070,Math.min(1530,cuu.x + Math.cos(away)*116*dt));cuu.y=Math.max(465,Math.min(755,cuu.y + Math.sin(away)*116*dt));cuu.facing=Math.cos(away)<0?"left" :"right";}
this._updateQuestHUD();
}
}
}
if (sc.id==="xin_temple"&&pr.stageStep===10&& !this._isMovementLocked()) {
const cuu=sc.entities.find(e=>e.id==="cuu_cuu"&& !e.dead);
if (cuu&&Math.hypot(p.x - cuu.x,p.y - cuu.y)<=160) this._startXinTempleBreakCutscene(cuu);
}

for (let i=fx.shockwaves.length - 1;i>=0;i--) {
const sw=fx.shockwaves[i];sw.r +=sw.speed*dt;
const dp=Math.hypot(p.x - sw.x,p.y - sw.y);
if (!sw.hit&&Math.abs(dp - sw.r)<22&&p.dashTimer<=0&& !this._isMovementLocked()) {
sw.hit=true;const push=Math.atan2(p.y - sw.y,p.x - sw.x);
p.x=Math.max(1120,Math.min(1480,p.x + Math.cos(push)*58));p.y=Math.max(470,Math.min(720,p.y + Math.sin(push)*58));
p.slowTimer=0.9;fx.shake=8;this._spawnFloatText(p.x,p.y - 34,"☠️ Trúng Sóng Chướng Khí! (Đẩy lùi & Làm chậm)","#38e8a8");
}
if (sw.r>=sw.maxR) fx.shockwaves.splice(i,1);
}
for (const ent of sc.entities) {
if (ent.bubbleTimer>0) ent.bubbleTimer=Math.max(0,ent.bubbleTimer - dt);
if (sc.id==="dang_hun_mountain"&&typeof ent.targetX==="number"&&typeof ent.targetY==="number") {
const dx=ent.targetX - ent.x;const dy=ent.targetY - ent.y;const d=Math.hypot(dx,dy);
if (d>6) {ent.x +=(dx/d)*28*dt;ent.y +=(dy/d)*28*dt;}
}
}
for (let i=fx.particles.length - 1;i>=0;i--) {const pt=fx.particles[i];pt.x +=pt.vx*dt;pt.y +=pt.vy*dt;pt.life -=dt;if (pt.life<=0) fx.particles.splice(i,1);}
for (let i=fx.floatingTexts.length - 1;i>=0;i--) {const ft=fx.floatingTexts[i];ft.y -=28*dt;ft.life -=dt;if (ft.life<=0) fx.floatingTexts.splice(i,1);}
for (let i=fx.rings.length - 1;i>=0;i--) {const rg=fx.rings[i];rg.life -=dt;rg.r=rg.maxR*(1 - rg.life/rg.maxLife);if (rg.life<=0) fx.rings.splice(i,1);}

this._updateTargetBarDOM();
},
_syncCauldronGaugesFast() {
if (!this._screen|| !this.progress) return;
const pr=this.progress;
const curS=SECOND_APERTURE_STEPS[pr.refStepIdx]||SECOND_APERTURE_STEPS[3];
const inZone=(pr.refHeat>=curS.minHeat&&pr.refHeat<=curS.maxHeat);
const heatCol=pr.refHeatLockTimer>0?"#7ef7f0" :(inZone?"#5cc995" :(pr.refHeat>curS.maxHeat?"#ff4d4d" :"#67b7d1"));
const pLbl=this._screen.querySelector("#tk-ref-prog-lbl");
const pFill=this._screen.querySelector("#tk-ref-prog-fill");
const hLbl=this._screen.querySelector("#tk-ref-heat-lbl");
const hFill=this._screen.querySelector("#tk-ref-heat-fill");
const bqBtn=this._screen.querySelector("#tk-ref-baquy");
if (pLbl) pLbl.textContent=`${Math.round(pr.refProgress)}%`;
if (pFill) pFill.style.width=`${Math.round(pr.refProgress)}%`;
if (hLbl) {hLbl.textContent=pr.refHeatLockTimer>0?`🔒 ${pr.refHeatLockTimer.toFixed(1)}s` :`${Math.round(pr.refHeat)}%`;hLbl.style.color=heatCol;}
if (hFill) {hFill.style.width=`${Math.max(0,Math.min(100,pr.refHeat))}%`;hFill.style.background=heatCol;}
if (bqBtn) {bqBtn.disabled=pr.refBaQuyAssistCd>0;bqBtn.textContent=`🐢 Bá Quy Ổn Lò${pr.refBaQuyAssistCd>0?` (${pr.refBaQuyAssistCd.toFixed(1)}s)` :""}`;}
},
_updateTargetBarDOM() {
if (!this._screen|| !this.scene) return;
const bar=this._screen.querySelector("#tk-target-bar");
const ltt=this.scene.entities.find(e=>e.id==="long_thanh_thien"&& !e.dead&&e.activeCombat);
if (ltt) {
bar.classList.remove("hidden");
bar.innerHTML=`<div class="bar-label"><span>🎋 Long Thanh Thiên (Ngũ Chuyển Độc Đạo)</span><strong>HP ${ltt.hp}/${ltt.maxHp}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${(ltt.hp/ltt.maxHp)*100}%;background:#e05252;"></div></div><div class="bar-label" style="margin-top:3px;font-size:10.5px;"><span>☠️ Tiến Độ Giải Ấn Cổ Bích Không</span><strong style="color:#38e8a8;">${Math.round(ltt.poisonCharge)}%</strong></div><div class="progress-track" style="height:5px;"><div class="progress-fill" style="width:${ltt.poisonCharge}%;background:#38e8a8;"></div></div>`;
return;
}
const ctt=this.scene.entities.find(e=>e.id==="chuong_tam_tam"&& !e.dead&&e.activeCombat);
if (ctt) {
bar.classList.remove("hidden");
bar.innerHTML=`<div class="bar-label"><span>⛓️ Chương Tam Tam (Ngự Thú Đại Sư — Đang Luồn Lách Bỏ Chạy!)</span><strong>HP ${ctt.hp}/${ctt.maxHp}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${(ctt.hp/ctt.maxHp)*100}%;background:#5aa9e6;"></div></div>`;
return;
}
const cuu=this.scene.entities.find(e=>e.id==="cuu_cuu"&& !e.dead&&e.enslaveActive);
if (cuu) {
const pct=Math.round(cuu.soulProgress);
bar.classList.remove("hidden");
bar.innerHTML=`<div class="bar-label"><span>⛓️ Đọ Hồn Phách: Quang Ảnh Vàng Trên Người Cừu Cửu (${pct>=75?"ĐỦ 75% — BẤM [K] GỌI TĂNG A NGƯU!" :"Đấm [J] lên ≥75%!"})</span><strong style="color:${pct>=75?"#7ef7c4" :"#ffd700"}">${pct}%</strong></div><div class="progress-track"><div style="position:absolute;left:75%;top:0;bottom:0;width:2px;background:#38e8a8;z-index:3;"></div><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#b8860b,#ffd700);"></div></div>`;
return;
}
bar.classList.add("hidden");
}
});

})(window);

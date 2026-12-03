(function (global) {
"use strict";
const MobileControls=global.MobileControls;
const {MOBILE_MODE_STORAGE_KEY,HUB_CATEGORIES,safeReadPref,safeWritePref,fmtCompact}=MobileControls._INTERNAL;
Object.assign(MobileControls.prototype,{
_injectSettingsOption() {
const keybindSelect=document.getElementById("keybind-mode-select");
if (!keybindSelect|| !keybindSelect.parentElement) return;
let group=document.getElementById("mobile-ui-mode-group");
if (!group) {
group=document.createElement("div");
group.id="mobile-ui-mode-group";
group.className="form-group";
group.innerHTML=`
<label for="mobile-ui-mode-select">Giao diện Điều Khiển Mobile (Cảm ứng):</label>
<select id="mobile-ui-mode-select">
<option value="auto">Tự động nhận diện thiết bị</option>
<option value="on">Luôn bật giao diện Mobile</option>
<option value="off">Tắt (Chỉ dùng giao diện PC)</option>
</select>`;
keybindSelect.parentElement.insertAdjacentElement("afterend",group);
}
const selectEl=group.querySelector("#mobile-ui-mode-select");
if (selectEl) {
selectEl.value=this.modePreference;
this._on(selectEl,"change",()=>{
this.modePreference=selectEl.value;
if (global.vanCoSettings) global.vanCoSettings.set("mobileMode",this.modePreference,true);
safeWritePref(MOBILE_MODE_STORAGE_KEY,this.modePreference);
this._evaluateMobileMode();
});
}
},
_computeJoystickMetrics() {
const base=this.el.joystickBase;
if (!base) return null;
const rect=base.getBoundingClientRect();
if (rect.width<=0||rect.height<=0) return null;
this._joystickMetrics={cx:rect.left + rect.width/2,cy:rect.top + rect.height/2,maxR:Math.max(24,rect.width*0.38)};
return this._joystickMetrics;
},
_applyJoystickFrame() {
this._joystickRafId=null;
if (this._destroyed||this.joystickPointerId===null|| !this._joystickPendingPos) return;
const metrics=this._joystickMetrics||this._computeJoystickMetrics();
const knob=this.el.joystickKnob;
const base=this.el.joystickBase;
if (!metrics|| !knob|| !base|| !this.game|| !this.game.input) return;
let dx=this._joystickPendingPos.x - metrics.cx;
let dy=this._joystickPendingPos.y - metrics.cy;
const dist=Math.hypot(dx,dy);
const maxR=metrics.maxR;
if (dist>maxR) {dx=(dx/dist)*maxR;dy=(dy/dist)*maxR;}
knob.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
const normDist=Math.min(1,dist / maxR);
if (normDist<0.10) {
this.game.input.analogX=0;this.game.input.analogY=0;
this.game.input.up=false;this.game.input.down=false;this.game.input.left=false;this.game.input.right=false;
this.game.input.sprint=false;
if (this._joystickSprinting) {this._joystickSprinting=false;base.classList.remove("sprinting");}
return;
}
const angle=Math.atan2(dy,dx);
this.lastMoveAngle=angle;
const nx=dx / maxR;const ny=dy / maxR;
this.game.input.analogX=nx;this.game.input.analogY=ny;
this.game.input.left=nx< -0.25;this.game.input.right=nx>0.25;
this.game.input.up=ny< -0.25;this.game.input.down=ny>0.25;
const isSprint=normDist>=0.86;
this.game.input.sprint=isSprint;
if (isSprint!==this._joystickSprinting) {
this._joystickSprinting=isSprint;
base.classList.toggle("sprinting",isSprint);
}
},
_scheduleJoystickUpdate(clientX,clientY) {
this._joystickPendingPos={x:clientX,y:clientY};
if (this._joystickRafId===null) this._joystickRafId=requestAnimationFrame(()=>this._applyJoystickFrame());
},
resetJoystick() {
this.joystickPointerId=null;
this._joystickPendingPos=null;
this._joystickMetrics=null;
if (this._joystickRafId!==null) {cancelAnimationFrame(this._joystickRafId);this._joystickRafId=null;}
if (this.el.joystickKnob) this.el.joystickKnob.style.transform="translate3d(0,0,0)";
if (this.el.joystickBase) {this.el.joystickBase.classList.remove("active");this.el.joystickBase.classList.remove("sprinting");}
this._joystickSprinting=false;
if (this.game&&this.game.input) {
this.game.input.analogX=0;this.game.input.analogY=0;
this.game.input.up=false;this.game.input.down=false;this.game.input.left=false;this.game.input.right=false;this.game.input.sprint=false;
}
},
resetAllControls() {
this.resetJoystick();
this._canvasPointers.clear();
this._pinchStartDist=0;
this.manualAim.active=false;
if (this.el.wrapper) this.el.wrapper.querySelectorAll(".is-pressed").forEach((btn)=>btn.classList.remove("is-pressed"));
},
_bindJoystickEvents() {
const zone=this.el.joystickZone;
const base=this.el.joystickBase;
if (!zone|| !base) return;
this._on(zone,"pointerdown",(e)=>{
if (!this.isMobileActive||this.joystickPointerId!==null) return;
e.preventDefault();
this.joystickPointerId=e.pointerId;
base.classList.add("active");
this._computeJoystickMetrics();
try {zone.setPointerCapture(e.pointerId);} catch (err) {}
this._scheduleJoystickUpdate(e.clientX,e.clientY);
});
this._on(zone,"pointermove",(e)=>{
if (e.pointerId!==this.joystickPointerId) return;
e.preventDefault();
this._scheduleJoystickUpdate(e.clientX,e.clientY);
});
const endJoy=(e)=>{if (e.pointerId!==this.joystickPointerId) return;e.preventDefault();this.resetJoystick();};
this._on(zone,"pointerup",endJoy);
this._on(zone,"pointercancel",endJoy);
this._on(zone,"lostpointercapture",()=>this.resetJoystick());
},
_bindCanvasTouchAim() {
const canvas=document.getElementById("gameCanvas");
if (!canvas) return;
const syncLbl=(z)=>{
const txt=`${Math.round((z||1)*100)}%`;
if (this.el.battleQuickZoomLbl) this.el.battleQuickZoomLbl.textContent=txt;
if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=txt;
};
this._on(canvas,"touchstart",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (document.querySelector(".modal-backdrop:not(.hidden), .m-modal-backdrop:not(.hidden)")) return;
if (e.touches&&e.touches.length>=2&&this.game.map) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
this._pinchStartDist=Math.max(12,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._pinchStartZoom=this.game.map.camera.zoom||1.0;
this._pinchGraceUntil=performance.now() + 260;
}
},{passive:false});
this._on(canvas,"touchmove",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (document.querySelector(".modal-backdrop:not(.hidden), .m-modal-backdrop:not(.hidden)")) return;
if (e.touches&&e.touches.length>=2&&this._pinchStartDist>10&&this.game.map) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
const newDist=Math.max(10,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
const ratio=Math.pow(newDist / this._pinchStartDist,1.18);
const z=this.game.setBattleZoom(this._pinchStartZoom*ratio,true);
syncLbl(z);
this._pinchGraceUntil=performance.now() + 260;
}
},{passive:false});
this._on(canvas,"touchend",(e)=>{
if (!e.touches||e.touches.length<2) this._pinchStartDist=0;
},{passive:true});

this._on(canvas,"pointerdown",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (this.game.trainingSandbox&&this.game.trainingSandbox.active&&(this.game.trainingSandbox.brushActive||this.game.trainingSandbox.spawnTapMode)) return;
if (this._pinchGraceUntil&&performance.now()<this._pinchGraceUntil) return;
this._canvasPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
if (this._canvasPointers.size===1&&this.game.map) {
const pt=this.game.map.screenToWorld(e.clientX,e.clientY);
this.manualAim={active:true,worldX:pt.x,worldY:pt.y,expireAt:performance.now() + 2600};
this._syncCursorToWorld(pt.x,pt.y);
}
});
const clearPtr=(e)=>{
this._canvasPointers.delete(e.pointerId);
if (this._canvasPointers.size<2) this._pinchStartDist=0;
};
this._on(window,"pointerup",clearPtr);
this._on(window,"pointercancel",clearPtr);
},
_resolveMobileAimTarget() {
const pl=this.game.player;
if (!pl) return {x:4000,y:4000};
const now=performance.now();
if (this.manualAim.active&&now<=this.manualAim.expireAt) {
this._syncCursorToWorld(this.manualAim.worldX,this.manualAim.worldY);
return {x:this.manualAim.worldX,y:this.manualAim.worldY};
}
if (this.game.enemies) {
const candidates=this.game.enemies.getHostileTargetsInRadius(pl.x,pl.y,620);
if (candidates.length>0) {
candidates.sort((a,b)=>(Math.hypot(a.x - pl.x,a.y - pl.y) - (a.isBoss?80 :0)) - (Math.hypot(b.x - pl.x,b.y - pl.y) - (b.isBoss?80 :0)));
const best=candidates[0];
this._syncCursorToWorld(best.x,best.y);
return {x:best.x,y:best.y};
}
}
const tx=pl.x + Math.cos(this.lastMoveAngle)*240;
const ty=pl.y + Math.sin(this.lastMoveAngle)*240;
this._syncCursorToWorld(tx,ty);
return {x:tx,y:ty};
},
_syncCursorToWorld(wx,wy) {
if (!this.game|| !this.game.input|| !this.game.map) return;
this.game.input.mouseWorldX=wx;this.game.input.mouseWorldY=wy;
const scr=this.game.map.worldToScreen(wx,wy);
this.game.input.mouseX=scr.x;this.game.input.mouseY=scr.y;
},
_bindPressVisual(btn) {
if (!btn) return;
const clearPress=()=>btn.classList.remove("is-pressed");
this._on(btn,"pointerup",clearPress);
this._on(btn,"pointercancel",clearPress);
this._on(btn,"pointerleave",clearPress);
this._on(btn,"contextmenu",(e)=>e.preventDefault());
},
_bindBattleActionButtons() {
this.el.guBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const slotIdx=parseInt(btn.getAttribute("data-mgu"),10);
const aim=this._resolveMobileAimTarget();
if (this.game&&this.game.combat) {
this.game.combat.activateGuSlot(slotIdx,aim.x,aim.y);
this.requestSync(false);
}
});
});
this.el.killerBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const kIdx=parseInt(btn.getAttribute("data-mkiller"),10);
const aim=this._resolveMobileAimTarget();
if (this.game&&this.game.combat) {
this.game.combat.activateKillerMoveSlot(kIdx,aim.x,aim.y);
this.requestSync(false);
}
});
});
this.el.ghBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const idx=parseInt(btn.getAttribute("data-mgh"),10)||0;
const gh=this.game&&this.game.guHouse;
if (gh&&gh.getSlotConfig(idx)) {gh.activateHouseSlot(idx,true);this.requestSync(true);}
else if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");
});
});
if (this.el.ghUltBtn) {
this._bindPressVisual(this.el.ghUltBtn);
this._on(this.el.ghUltBtn,"pointerdown",(e)=>{
e.preventDefault();
this.el.ghUltBtn.classList.add("is-pressed");
if (this.game&&this.game.guHouse) {this.game.guHouse.triggerUltimate();this.requestSync(true);}
});
}
if (this.el.btnJump) {
this._bindPressVisual(this.el.btnJump);
this._on(this.el.btnJump,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnJump.classList.add("is-pressed");
if (this.game&&this.game.player&&typeof this.game.player.triggerJump==="function") {
const jRes=this.game.player.triggerJump(this.game.map);
if (jRes&&jRes.jumped) {
if (global.vanCoSfx) global.vanCoSfx.play("jump");
} else if (jRes&&jRes.blockedBySwim&&this.game.combat) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.game.combat.spawnFloatingText(this.game.player.x,this.game.player.y - 28,"🏊 Đang bơi không thể nhảy!","#4ce6ff");
}
}
}
});
}
if (this.el.btnDash) {
this._bindPressVisual(this.el.btnDash);
this._on(this.el.btnDash,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnDash.classList.add("is-pressed");
if (this.game&&this.game.combat) {
this.game.player.aimAngle=this.lastMoveAngle;
this.game.combat.performPhantomDash(false);
this.requestSync(false);
}
});
}
if (this.el.btnInteract) {
this._bindPressVisual(this.el.btnInteract);
this._on(this.el.btnInteract,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnInteract.classList.add("is-pressed");
if (this.game&&typeof this.game._handleInteractKeyInBattle==="function") {
this.game._handleInteractKeyInBattle();
this.requestSync(false);
}
});
}
if (this.el.btnStone) {
this._bindPressVisual(this.el.btnStone);
this._on(this.el.btnStone,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnStone.classList.add("is-pressed");
const orig=document.getElementById("btn-battle-use-stone");
if (orig) orig.click();
this.requestSync(false);
});
}
if (this.el.btnHerb) {
this._bindPressVisual(this.el.btnHerb);
this._on(this.el.btnHerb,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnHerb.classList.add("is-pressed");
const orig=document.getElementById("btn-battle-use-herb");
if (orig) orig.click();
this.requestSync(false);
});
}
},
_stopAllSyncLoops() {
if (this._syncRafId!==null) {cancelAnimationFrame(this._syncRafId);this._syncRafId=null;}
if (this._cooldownRafId!==null) {cancelAnimationFrame(this._cooldownRafId);this._cooldownRafId=null;}
},
requestSync(force=false) {
if (this._destroyed||document.hidden) return;
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (force) this._invalidateHudCache();
if (this._syncRafId!==null) return;
this._syncRafId=requestAnimationFrame(()=>{this._syncRafId=null;this._syncMobileBattleUI();});
},
_invalidateHudCache() {
this._hudCache.gu=this._guBtnRefs.map(()=>({}));
this._hudCache.killer=this._killerBtnRefs.map(()=>({}));
this._hudCache.dashText=null;this._hudCache.dashOpacity=null;
this._hudCache.stoneText=null;this._hudCache.herbText=null;
this._hudCache.hasTarget=null;this._hudCache.toastText=null;
this._hudCache.topSig="";
},
_scheduleCooldownFollowup() {
if (this._destroyed||document.hidden||this._cooldownRafId!==null) return;
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
this._cooldownRafId=requestAnimationFrame((ts)=>{
this._cooldownRafId=null;
if (this._destroyed||document.hidden|| !this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (ts - this._lastCooldownTickAt>=120) {
this._lastCooldownTickAt=ts;
this._syncMobileBattleUI();
} else {
this._scheduleCooldownFollowup();
}
});
},
_syncMobileBattleUI() {
if (this._destroyed|| !this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
const pl=this.game.player;
const ap=this.game.aperture;
const gs=this.game.guSystem;
const combat=this.game.combat;
if (!pl|| !ap|| !gs|| !combat) return;

// 1. Sync Minimalist Top Micro-HUD
const hpPct=Math.max(0,Math.min(100,Math.round((pl.hp / Math.max(1,pl.maxHp))*100)));
const essPct=ap.isImmortal?100 :Math.max(0,Math.min(100,Math.round(ap.currentEssence||0)));
const st=this.game.activeStage;
let objText="Chiến Trường";
let progPct=0;
if (st) {
const shortName=String(st.name||"").replace(/^Ải \d+(?:-\d+)?:\s*/,"").slice(0,18);
if (st.isSpecialResourceStage||st.noBoss) {
objText=`🌾 ${shortName} • ${st.kills||0}`;
progPct=100;
} else if (st.bossSpawned) {
objText=`👹 BOSS • ${st.bossesRemaining||1} còn`;
progPct=100;
} else {
objText=`${shortName} • ${st.kills||0}/${st.targetKills||10}`;
progPct=Math.min(100,Math.round(((st.kills||0)/Math.max(1,st.targetKills||10))*100));
}
}
const isPseudoBat=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const vsNow=Math.max(0,Math.ceil(pl.virtualShield||0));
const topSig=`${ap.rank}|${ap.subStage}|${Math.ceil(pl.hp)}/${pl.maxHp}|${vsNow}|${essPct}|${objText}|${progPct}`;
if (this._hudCache.topSig!==topSig) {
this._hudCache.topSig=topSig;
if (this.el.mBatRealm) this.el.mBatRealm.textContent=isPseudoBat?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank}C`);
if (this.el.mBatHpTxt) this.el.mBatHpTxt.textContent=`${fmtCompact(Math.ceil(pl.hp))}/${fmtCompact(pl.maxHp)}${vsNow>0?` +🔷${fmtCompact(vsNow)}` :""}`;
if (this.el.mBatHpFill) this.el.mBatHpFill.style.width=`${hpPct}%`;
if (this.el.mBatEssFill) this.el.mBatEssFill.style.width=`${essPct}%`;
if (this.el.mBatObjTxt) this.el.mBatObjTxt.textContent=objText;
if (this.el.mBatProgFill) this.el.mBatProgFill.style.width=`${progPct}%`;
}

let anyActiveCooldown=false;

// 2. Sync Deck A (8 Gu Slots)
for (let idx=0;idx<this._guBtnRefs.length;idx++) {
const ref=this._guBtnRefs[idx];
const cache=this._hudCache.gu[idx]||(this._hudCache.gu[idx]={});
const gu=gs.getEquippedGuAt(idx);
if (!gu) {
if (cache.empty!==true) {
cache.empty=true;cache.icon="";cache.cost="";cache.cdHeight="0%";cache.cdText="";cache.noEss=false;
ref.btn.classList.add("empty-slot");
ref.iconEl.textContent="";ref.costEl.textContent="";
ref.cdOverlay.style.height="0%";ref.cdText.textContent="";
ref.noEssEl.classList.add("hidden");
}
continue;
}
if (cache.empty!==false) {cache.empty=false;ref.btn.classList.remove("empty-slot");}
const artKey=`${gu.id}_${gu.rank}`;
if (cache.icon!==artKey) {
cache.icon=artKey;
if (global.vanCoGuArt) ref.iconEl.innerHTML=global.vanCoGuArt.renderImgHtml(gu,26,"gu-mobile-art");
else ref.iconEl.textContent=gu.icon||"🪲";
}
const calc=ap.calculateEssenceCost(gu.essenceCost,gu.rank,gu.path);
const costVal=calc.isImmortalCost?`${calc.cost}T` :`${calc.cost}%`;
if (cache.cost!==costVal) {cache.cost=costVal;ref.costEl.textContent=costVal;}
const cdRem=combat.getGuCooldownRemaining(gu.instanceId);
if (cdRem>0.05) anyActiveCooldown=true;
const cdHeight=`${gu.cooldown>0?Math.min(100,Math.round((cdRem / gu.cooldown)*100)) :0}%`;
if (cache.cdHeight!==cdHeight) {cache.cdHeight=cdHeight;ref.cdOverlay.style.height=cdHeight;}
const cdTextVal=cdRem>0.05?cdRem.toFixed(1) :"";
if (cache.cdText!==cdTextVal) {cache.cdText=cdTextVal;ref.cdText.textContent=cdTextVal;}
const noEss= !ap.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path);
if (cache.noEss!==noEss) {cache.noEss=noEss;ref.noEssEl.classList.toggle("hidden",!noEss);}
}

// 3. Sync Deck B (4 Killers + 3 Gu Houses + 1 Ult)
for (let idx=0;idx<this._killerBtnRefs.length;idx++) {
const ref=this._killerBtnRefs[idx];
const cache=this._hudCache.killer[idx]||(this._hudCache.killer[idx]={});
const move=gs.getEquippedKillerMoveAt(idx);
if (!move) {
if (cache.empty!==true) {
cache.empty=true;cache.icon="";cache.cost="";cache.cdHeight="0%";cache.cdText="";
ref.btn.classList.add("empty-slot");
ref.iconEl.textContent="";ref.costEl.textContent="";ref.cdOverlay.style.height="0%";ref.cdText.textContent="";
}
continue;
}
if (cache.empty!==false) {cache.empty=false;ref.btn.classList.remove("empty-slot");}
const iconVal=move.icon||"⚡";
if (cache.icon!==iconVal) {cache.icon=iconVal;ref.iconEl.textContent=iconVal;}
const kmRank=move.moveRank||(move.isImmortal?6 :1);
const kmCalc=ap.calculateEssenceCost(move.essenceCost,kmRank,move.path);
const costVal=kmCalc.isImmortalCost?`${kmCalc.cost}T` :`${kmCalc.cost}%`;
if (cache.cost!==costVal) {cache.cost=costVal;ref.costEl.textContent=costVal;}
const cdRem=combat.getKillerMoveCooldownRemaining(move.id);
if (cdRem>0.05) anyActiveCooldown=true;
const cdHeight=`${move.cooldown>0?Math.min(100,Math.round((cdRem / move.cooldown)*100)) :0}%`;
if (cache.cdHeight!==cdHeight) {cache.cdHeight=cdHeight;ref.cdOverlay.style.height=cdHeight;}
const cdTextVal=cdRem>0.05?cdRem.toFixed(1) :"";
if (cache.cdText!==cdTextVal) {cache.cdText=cdTextVal;ref.cdText.textContent=cdTextVal;}
}

const ghSys=this.game.guHouse;
if (ghSys&&this.el.ghBtns) {
ghSys._autoFillSlotsIfEmpty();
for (let hi=0;hi<3;hi++) {
const btn=this.el.ghBtns[hi];if (!btn) continue;
const cfg=ghSys.getSlotConfig(hi);
const icEl=btn.querySelector(".m-icon");
const cEl=btn.querySelector(".m-cost");
const isAct=Boolean(ghSys.isBoarded&&ghSys.activeSlotIdx===hi);
btn.classList.toggle("is-boarded",isAct);
btn.classList.toggle("empty-slot",!cfg);
if (!cfg) {
if (icEl) icEl.textContent="🏛️";
if (cEl) cEl.textContent="Trống";
btn.style.borderColor="";
} else {
const shP=Math.round((cfg.state.shieldHp / Math.max(1,cfg.state.maxShieldHp))*100);
const rCd=Math.ceil(cfg.state.repairCooldown);
if (rCd>0||cfg.state.ultimateCooldown>0.05) anyActiveCooldown=true;
if (icEl) icEl.textContent=cfg.tpl.icon;
if (cEl) cEl.textContent=rCd>0?`${rCd}s` :`${shP}%`;
btn.style.borderColor=isAct?"#ffd700" :cfg.tpl.color;
}
}
if (this.el.ghUltBtn) {
const ac=ghSys.getEquippedConfig();
const uCd=ac?ac.state.ultimateCooldown :0;
const uIc=this.el.ghUltBtn.querySelector(".m-icon");
const uCt=this.el.ghUltBtn.querySelector(".m-cost");
if (uIc) uIc.textContent=ac?ac.tpl.ultimate.icon :"⚡";
if (uCt) uCt.textContent=uCd>0.05?`${uCd.toFixed(1)}s` :"Đại";
this.el.ghUltBtn.style.opacity=(ghSys.isBoarded&&uCd<=0.05)?"1" :"0.45";
}
}

// 4. Dash, Quick Items & Interact Toast
if (combat.dashCooldown>0.05) anyActiveCooldown=true;
const dashText=combat.dashCooldown>0.05?`${combat.dashCooldown.toFixed(1)}s` :"Lướt";
const dashOpacity=combat.dashCooldown>0.05?"0.55" :"1";
if (this.el.dashCdText&&this._hudCache.dashText!==dashText) {this._hudCache.dashText=dashText;this.el.dashCdText.textContent=dashText;}
if (this.el.btnDash&&this._hudCache.dashOpacity!==dashOpacity) {this._hudCache.dashOpacity=dashOpacity;this.el.btnDash.style.opacity=dashOpacity;}
const stoneText=pl.primevalStones>999?"999+" :String(pl.primevalStones);
if (this.el.stoneCount&&this._hudCache.stoneText!==stoneText) {this._hudCache.stoneText=stoneText;this.el.stoneCount.textContent=stoneText;}
const herbText=String(pl.getItemCount("spirit_herb") + pl.getItemCount("ration_meat"));
if (this.el.herbCount&&this._hudCache.herbText!==herbText) {this._hudCache.herbCount=herbText;this.el.herbCount.textContent=herbText;}

const origPrompt=this.el.origPrompt||document.getElementById("interaction-prompt");
const hasTarget=Boolean(origPrompt&& !origPrompt.classList.contains("hidden"));
if (this.el.btnInteract&&this._hudCache.hasTarget!==hasTarget) {
this._hudCache.hasTarget=hasTarget;
this.el.btnInteract.classList.toggle("active-prompt",hasTarget);
}
if (this.el.interactToast) {
if (hasTarget) {
const toastText=origPrompt.textContent.replace("Nhấn E","Chạm 🤝 để").trim();
if (this._hudCache.toastText!==toastText) {this._hudCache.toastText=toastText;this.el.interactToast.textContent=toastText;}
this.el.interactToast.classList.remove("hidden");
} else if (this._hudCache.toastText!=="") {
this._hudCache.toastText="";
this.el.interactToast.classList.add("hidden");
}
}
if (anyActiveCooldown) this._scheduleCooldownFollowup();
}
});

})(window);

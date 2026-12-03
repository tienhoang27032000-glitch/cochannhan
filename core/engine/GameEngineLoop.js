(function (global) {
"use strict";
const GameEngine=global.GameEngine;
const {SAVE_VERSION,_SM_KEYS,SAVE_KEY_PREFIX,BACKUP_KEY_PREFIX,AUTO_SAVE_KEY,AUTO_SAVE_BACKUP_KEY,MAX_SAVE_SLOTS,MARKET_RESET_INTERVAL_MS,_sanitizeSaveString,STAGE_CATALOG}=GameEngine._INTERNAL;
Object.assign(GameEngine.prototype,{
_updateBattleState(dt) {
if (this.isPermadead||this.isBattlePaused) return;
if (this.map) {
const pt=this.map.screenToWorld(this.input.mouseX,this.input.mouseY);
this.input.mouseWorldX=pt.x;
this.input.mouseWorldY=pt.y;
}
this.aperture.update(dt,this.player);
if (this.isPermadead) return;
if (this.autoBattle&&this.autoBattle.enabled) this.autoBattle.update(dt);
this.player.update(dt,this.input,this.map);
if (this.player.hp<=0) {
if (this.activeStage&&this.activeStage.isTrainingMap&&this.trainingSandbox&&this.trainingSandbox.playerGodMode) {
this.player.hp=this.player.maxHp;
if (this.combat) this.combat.spawnFloatingText(this.player.x,this.player.y - 36,"🛡️ Bất Tử Luyện Tập — Hồi Đầy HP!","#7ef7c4");
} else {
this._handleBattleDefeat();
return;
}
}
this._tickMarketRotation(dt);
if (this.blessedLand) this.blessedLand.update(dt);
const _asBatEnabled=global.vanCoSettings?global.vanCoSettings.get("autoSaveEnabled") :true;
if (_asBatEnabled) {
this.autoSaveTimer -=dt;
if (this.autoSaveTimer<=0) {
const baseInt=global.vanCoSettings?(Number(global.vanCoSettings.get("autoSaveInterval"))||12) :12;
this.autoSaveTimer=Math.max(18,baseInt);
const doSave=()=>{if (!this.isPermadead) this.autoSaveNow("periodic_battle");};
if (typeof window.requestIdleCallback==="function") window.requestIdleCallback(doSave,{timeout:1500});
else setTimeout(doSave,16);
}
}
this.guSystem.update(dt);
this.map.update(dt,this.player,this.viewWidth||window.innerWidth,this.viewHeight||window.innerHeight);
this.enemies.update(dt,this.player,this.map,this.combat);
if (this.beastArmy) this.beastArmy.update(dt);
if (this.guHouse) this.guHouse.update(dt);
if (this.bountySystem&& !(this.activeStage&&this.activeStage.isTrainingMap)) this.bountySystem.update(dt);
this.combat.update(dt);
if (this.stageManager&&this.activeStage) {
this.stageManager.update(dt,this.activeStage,this.player,this.map,this.enemies,this.combat);
}
if (this.eventManager&&this.activeStage&& !this.activeStage.isTrainingMap) {
this.eventManager.updateBattleEvents(dt,this.activeStage,this.player,this.map,this.enemies,this.combat);
}
if (this.player.hp<=0) {
if (this.activeStage&&this.activeStage.isTrainingMap&&this.trainingSandbox&&this.trainingSandbox.playerGodMode) {
this.player.hp=this.player.maxHp;
if (this.combat) this.combat.spawnFloatingText(this.player.x,this.player.y - 36,"🛡️ Bất Tử Luyện Tập — Hồi Đầy HP!","#7ef7c4");
} else {
this._handleBattleDefeat();
return;
}
}
const isArenaDuelActive=Boolean(
this.stageManager&&
this.stageManager.activeMechanic&&
this.stageManager.activeMechanic.mode==="arena_duel"
);
if (this.activeStage&& !this.activeStage.isTrainingMap&& !this.activeStage.bossDefeated&& !isArenaDuelActive) {
const isSpecialFarm=Boolean(this.activeStage.isSpecialResourceStage||this.activeStage.noBoss);
this.reinforcementTimer -=dt;
if (this.reinforcementTimer<=0) {
this.reinforcementTimer=isSpecialFarm?24 :14;
const livingMobs=(this.enemies.beasts||[]).filter(b=> !b.isDead&& !b.isStageBoss).length;
const _lowBat=Boolean(global.vanCoSettings&&typeof global.vanCoSettings.isLowEndMobile==="function"&&global.vanCoSettings.isLowEndMobile());
const minMobs=isSpecialFarm?(_lowBat?4 :5) :(_lowBat?6 :10);
const spawnBatch=isSpecialFarm?1 :(_lowBat?2 :3);
if (livingMobs<minMobs) {
for (let i=0;i<spawnBatch;i++) {
const pt=this.map.getRandomWalkablePoint(
this.player?this.player.x :this.activeStage.arenaCenterX,
this.player?this.player.y :this.activeStage.arenaCenterY,
420,
1450
);
this._createStageEnemy(this.activeStage,pt.x,pt.y,false,i===0);
}
}
}
}
const nearNpc=this.enemies
?this.enemies.getNearestInteractableNpc(this.player.x,this.player.y,58)
:null;
const nearNode=this.map
?this.map.getNearestInteractableNode(this.player.x,this.player.y,58)
:null;
const distNpc=nearNpc?Math.hypot(nearNpc.x - this.player.x,nearNpc.y - this.player.y) :Infinity;
const distNode=nearNode?Math.hypot(nearNode.x - this.player.x,nearNode.y - this.player.y) :Infinity;
const nearEvent=this.eventManager?this.eventManager.getNearestBattleEvent(this.player.x,this.player.y,68) :null;
const nearProp=this.stageManager?this.stageManager.getNearestInteractableProp(this.player.x,this.player.y,74) :null;
if (nearEvent) {
this.ui.updateInteractionBanner({
action:"kích hoạt Cơ Duyên",
target:`${nearEvent.icon} ${nearEvent.name}`
});
} else if (nearProp) {
this.ui.updateInteractionBanner({
action:"kích hoạt / phá giải",
target:`${nearProp.icon} ${nearProp.name}`
});
} else if (nearNpc&&distNpc<=distNode) {
this.ui.updateInteractionBanner({
action:"giao lưu với Cổ Sư",
target:`🤝 ${nearNpc.name} (${nearNpc.rank} Chuyển)`
});
} else if (nearNode) {
this.ui.updateInteractionBanner({
action:"thu thập",
target:`${nearNode.icon||"📦"} ${nearNode.name}`
});
} else {
this.ui.updateInteractionBanner(null);
}
this.hudRefreshTimer +=dt;
const _lowHud=Boolean(global.vanCoSettings&&typeof global.vanCoSettings.isLowEndMobile==="function"&&global.vanCoSettings.isLowEndMobile());
const _hudInterval=_lowHud?0.32 :((document.body&&document.body.classList.contains("mobile-ui"))?0.22 :0.15);
if (this.hudRefreshTimer>=_hudInterval) {
this.hudRefreshTimer=0;
this.ui.updateBattleHUD();
}
},
_renderBattleArena() {
if (!this.ctx|| !this.canvas) return;
const dpr=this.renderDpr||1;
const vw=this.viewWidth||window.innerWidth;
const vh=this.viewHeight||window.innerHeight;
this.ctx.setTransform(dpr,0,0,dpr,0,0);
const zoom=(this.map&&this.map.camera&&this.map.camera.zoom)?this.map.camera.zoom :1.0;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
if (this.map&&(this.map.camera.width>this.map.worldWidth||this.map.camera.height>this.map.worldHeight)) {
this.ctx.fillStyle="#05070d";
this.ctx.fillRect(0,0,vw,vh);
}
this.ctx.save();
this.ctx.scale(zoom,zoom);
this.map.renderWorld(this.ctx);
if (this.activeStage&&this.map) {
// Subtle full-map rectangular world boundary (replaces old circular arena ring!)
const pad=96;
const bx=pad - this.map.camera.x;
const by=pad - this.map.camera.y;
const bw=(this.map.worldWidth - pad*2);
const bh=(this.map.worldHeight - pad*2);
this.ctx.save();
this.ctx.strokeStyle=this.activeStage.arenaBorderColor||"#b89758";
this.ctx.globalAlpha=0.45;
this.ctx.lineWidth=3.0;
this.ctx.strokeRect(bx,by,bw,bh);
this.ctx.restore();
}
if (this.stageManager) {
this.stageManager.render(this.ctx,this.map.camera);
}
if (this.eventManager) {
this.eventManager.renderBattleEvents(this.ctx,this.map.camera);
}
this.enemies.render(this.ctx,this.map.camera);
if (this.beastArmy&&global.BeastArmyRenderer) global.BeastArmyRenderer.renderBeastArmy(this.ctx,this.beastArmy,this.enemies,this.map.camera);
if (this.guHouse&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseBack(this.ctx,this.guHouse,this.player,this.map.camera);
this.player.render(this.ctx,this.map.camera);
if (this.guHouse&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseFront(this.ctx,this.guHouse,this.player,this.map.camera);
if (this.map&&typeof this.map.renderDynamicPropsForeground==="function") this.map.renderDynamicPropsForeground(this.ctx,this.player);
this.combat.render(this.ctx,this.map.camera);
this.ctx.restore();
// 1:1 Screen-Space Overlays (zero extra cost when zoomed out!)
if (this.activeStage&&this.activeStage.themeTint) {
const _wOn=global.vanCoSettings?(global.vanCoSettings.get("weatherEffects")&&global.vanCoSettings.getDetailRank()>=1&&global.vanCoSettings.getEffectsRank()>=1) :true;
if (_wOn) {
this.ctx.fillStyle=this.activeStage.themeTint;
this.ctx.fillRect(0,0,vw,vh);
}
}
this.map.renderLightingAndWeather(this.ctx,this.player);
if (this.player&&(this.player.hp<=0||this.player.isDeadVisual)) {
const cw=this.battleCanvas?this.battleCanvas.width :1280;
const ch=this.battleCanvas?this.battleCanvas.height :720;
this.ctx.save();
const dg=this.ctx.createRadialGradient(cw*0.5,ch*0.5,cw*0.18,cw*0.5,ch*0.5,cw*0.65);
dg.addColorStop(0,"rgba(120,0,0,0.12)");
dg.addColorStop(1,"rgba(140,8,16,0.68)");
this.ctx.fillStyle=dg;
this.ctx.fillRect(0,0,cw,ch);
this.ctx.restore();
}
if (this.minimapCtx&& !(global.vanCoSettings&& !global.vanCoSettings.get("showMinimap"))) {
const _lowMm=Boolean(global.vanCoSettings&&typeof global.vanCoSettings.isLowEndMobile==="function"&&global.vanCoSettings.isLowEndMobile());
const mmMod=_lowMm?18 :(isMob?10 :6);
this._mmTick=((this._mmTick||0) + 1) % mmMod;
if (this._mmTick===0) {
this.map.renderMinimap(this.minimapCtx,this.player,this.enemies.beasts,this.enemies.npcs,this.stageManager,this.eventManager);
}
}
},
handlePlayerDeath(locationName="Bản Đồ Lịch Luyện",opts={}) {
if (this.activeStage&&this.activeStage.isTrainingMap) {
this.player.hp=this.player.maxHp;
this.player.isDeadVisual=false;
if (this.combat) this.combat.spawnFloatingText(this.player.x,this.player.y - 38,"🥋 Tái Sinh Miễn Phí Tại Map Luyện Tập!","#7ef7c4");
return;
}
if (this.isPermadead||this._deathModalActive) return;
this._deathModalActive=true;
this._deathContext=opts.context||(this.currentScreen==="battle"?"battle" :"hub");
this._deathExplorer=opts.explorer||null;
this.isBattlePaused=true;
this.player.hp=0;
this.player.isDeadVisual=true;
if (typeof this.resetAllInputs==="function") this.resetAllInputs();
if (this._deathExplorer) {
this._deathExplorer.keys={};
this._deathExplorer._ptrDown=false;
if (this._deathExplorer._joy&&typeof this._deathExplorer._joy.reset==="function") this._deathExplorer._joy.reset();
}
if (this.combat&&typeof this.combat.triggerScreenShake==="function") {
this.combat.triggerScreenShake(12,0.45);
}
if (global.vanCoSfx) global.vanCoSfx.play("hit");
const locLabel=locationName||(this.activeStage?this.activeStage.name :"Bản Đồ Lịch Luyện");

// Apply cultivation penalty immediately (cannot be bypassed by refresh!) & save snapshot for modal!
const penalty=this.aperture.applyDeathCultivationPenalty(this.player);
this._lastDeathPenalty=penalty;
this._lastDeathLocation=locLabel;
if (this.ui&&typeof this.ui.addLog==="function") {
this.ui.addLog(
`💀 Ngươi đã tử vong (0 HP) tại 【${locLabel}】! [${penalty.penaltyScope}] ${penalty.summary} (Đưa ra ngoài với 1 HP)`,
"danger"
);
}
this.autoSaveNow("combat_death");
if (this.ui) {
if (this.currentScreen==="battle"&&typeof this.ui.updateBattleHUD==="function") this.ui.updateBattleHUD();
if (typeof this.ui.updateHubTopbar==="function") this.ui.updateHubTopbar();
if (typeof this.ui.showBattleDefeatModal==="function") {
this.ui.showBattleDefeatModal(locLabel,penalty,{context:this._deathContext});
return;
}
}
this.respawnAfterCombatDeath();
},
_handleBattleDefeat() {
const stageName=this.activeStage?this.activeStage.name :"Bản Đồ Lịch Luyện";
this.handlePlayerDeath(stageName,{context:"battle"});
},
respawnAfterCombatDeath() {
const ctx=this._deathContext||"battle";
const ex=this._deathExplorer||null;
const lastPen=this._lastDeathPenalty||null;
const lastLoc=this._lastDeathLocation||"";
this._deathModalActive=false;
this._deathContext=null;
this._deathExplorer=null;
this._lastDeathPenalty=null;
this._lastDeathLocation=null;

// Always exit Battle / Five Regions / Blessed Land back to Hub with EXACTLY 1 HP & deducted cultivation!
this.player.isDeadVisual=false;
this.player.hp=1;
this.player.postDeathWounded=true;
this.player.mental=Math.max(10,Math.round(this.player.maxMental*0.5));
this.isBattlePaused=false;

if (ctx==="five_regions"&&ex&&ex.active&&typeof ex.close==="function") {
if (ex.encounters) {
ex.encounters.roamers=(ex.encounters.roamers||[]).filter(r=> !r.hostile);
ex.encounters.enemyProjectiles=[];
ex.encounters.enemyTelegraphs=[];
}
ex.close();
} else if (ctx==="blessed_land"&&ex&&ex.active&&typeof ex.close==="function") {
ex.close();
}
if (this.currentScreen==="battle") {
this.retreatToHub();
} else if (this.ui) {
this.ui.showScreen("hub");
}
if (this.ui) {
this.ui.updateHubTopbar();
if (typeof this.ui.renderHubActiveTab==="function") this.ui.renderHubActiveTab();
if (lastPen&&typeof this.ui.showToast==="function") {
this.ui.showToast(`💀 Đã thoát khỏi 【${lastLoc}】 — Tu vi bị trừ • Sinh Mệnh còn 1 HP!`, "danger");
}
}
this.autoSaveNow("respawn_hub_1hp");
},
triggerPermadeath(reason="Không Khiếu Thập Tuyệt Thể bạo tạc tan xác!") {
if (this.isPermadead) return;
this.isPermadead=true;
this.isBattlePaused=true;
this.player.hp=0;
const uid=this.characterUid||`dead_${Date.now()}`;
this._markUidPermadead(uid);
const tombstonePayload={
gameTitle:"VAN_CO_TIEN_DO",
version:"3.1.0",
saveVersion:SAVE_VERSION,
isPermadead:true,
characterUid:uid,
savedAt:new Date().toLocaleString("vi-VN"),
savedTimestamp:Date.now(),
playerName:_sanitizeSaveString(this.player.name,"Cổ Sư",32),
realmName:_sanitizeSaveString(this.aperture.getRealmDisplayName(),"---",80),
deathReason:_sanitizeSaveString(reason,"Không Khiếu bạo tạc",160)
};
const tombstoneStr=JSON.stringify(tombstonePayload);
try {
const rawAuto=this._safeStorageGet(AUTO_SAVE_KEY);
if (rawAuto) {
const parsedAuto=JSON.parse(rawAuto);
if (!parsedAuto.characterUid||parsedAuto.characterUid===uid) {
this._safeStorageSet(AUTO_SAVE_KEY,tombstoneStr);
this._safeStorageSet(AUTO_SAVE_BACKUP_KEY,tombstoneStr);
}
} else {
this._safeStorageSet(AUTO_SAVE_KEY,tombstoneStr);
}
for (let slot=1;slot<=MAX_SAVE_SLOTS;slot++) {
const key=`${SAVE_KEY_PREFIX}${slot}`;
const raw=this._safeStorageGet(key);
if (!raw) continue;
try {
const parsed=JSON.parse(raw);
if (parsed&&parsed.characterUid===uid) {
this._safeStorageSet(key,tombstoneStr);
this._safeStorageSet(`${BACKUP_KEY_PREFIX}${slot}`,tombstoneStr);
}
} catch (e) {}
}
this._updateSessionMarker(false,true);
} catch (e) {
console.error("Lỗi khi niêm phong file lưu đã tử vong:",e);
}
if (this.ui) {
this.ui.addLog(`💀 [BẠO TẠC KHÔNG KHIẾU — CHẾT HẲN] ${reason}`,"danger");
if (typeof this.ui.showPermadeathModal==="function") {
this.ui.showPermadeathModal(reason);
}
}
},
returnToCharacterCreationAfterPermadeath() {
this.activeStage=null;
this.isBattlePaused=false;
this.isPermadead=false;
this.characterUid=null;
this.combat.reset();
this.aperture.reset();
this.player.reset();
this.guSystem.reset();
this.currentScreen="creation";
if (this.ui) {
this.ui.resetCreationScreenToForm();
this.ui.showScreen("creation");
this.ui.refreshStartScreenContinueButton();
}
},
_tickMarketRotation(dt) {
this._marketTimerTick=(this._marketTimerTick||0) + dt;
if (this._marketTimerTick<0.5) return;
this._marketTimerTick=0;
const refreshed=this.ensureMarketRotation(true);
if (this.ui) {
if (typeof this.ui.updateMarketCountdownText==="function") {
this.ui.updateMarketCountdownText();
}
if (refreshed&&this.currentScreen==="hub") {
if (this.ui.activeHubTab==="tab-market") this.ui.renderMarketTab();
else if (this.ui.activeHubTab==="tab-faction") this.ui.renderFactionTab();
}
}
},
ensureMarketRotation(notifyOnRefresh=false) {
const now=Date.now();
if (
!this.marketRotation||
typeof this.marketRotation.nextResetAt!=="number"||
!this.marketRotation.stocks||
now>=this.marketRotation.nextResetAt
) {
this._rollNewMarketWave(now,notifyOnRefresh);
return true;
}
const catalogs=(global.UIManager&&typeof global.UIManager.getMarketCatalogs==="function")
?global.UIManager.getMarketCatalogs()
:null;
if (catalogs) {
for (const [marketKey,list] of Object.entries(catalogs)) {
if (!this.marketRotation.stocks[marketKey]) {
this.marketRotation.stocks[marketKey]={};
}
const stockMap=this.marketRotation.stocks[marketKey];
list.forEach((entry,idx)=>{
const key=entry.stockKey||`${entry.type}_${entry.id}_${entry.guRank||0}_${idx}`;
if (stockMap[key]!==undefined) return;
if (entry.unlimited) {
stockMap[key]=9999;
} else {
const chance=typeof entry.spawnChance==="number"?entry.spawnChance :0.5;
const minS=entry.minStock!==undefined?entry.minStock :1;
const maxS=entry.maxStock!==undefined?entry.maxStock :1;
stockMap[key]=Math.random()<=chance
?Math.max(1,minS + Math.floor(Math.random()*Math.max(1,maxS - minS + 1)))
:0;
}
});
}
}
return false;
},
_rollNewMarketWave(nowTs=Date.now(),notify=false) {
const catalogs=(global.UIManager&&typeof global.UIManager.getMarketCatalogs==="function")
?global.UIManager.getMarketCatalogs()
:null;
if (!catalogs) return;
const prevCycle=(this.marketRotation&&this.marketRotation.cycleId)?this.marketRotation.cycleId :0;
const newStocks={};
for (const [marketKey,list] of Object.entries(catalogs)) {
newStocks[marketKey]={};
let spawnedCount=0;
list.forEach((entry,idx)=>{
const key=entry.stockKey||`${entry.type}_${entry.id}_${entry.guRank||0}_${idx}`;
const chance=typeof entry.spawnChance==="number"?entry.spawnChance :0.5;
const minS=entry.minStock!==undefined?entry.minStock :1;
const maxS=entry.maxStock!==undefined?entry.maxStock :1;
if (entry.unlimited) {
newStocks[marketKey][key]=9999;
return;
}
if (Math.random()<=chance) {
const qty=minS + Math.floor(Math.random()*Math.max(1,maxS - minS + 1));
newStocks[marketKey][key]=Math.max(1,qty);
spawnedCount +=1;
} else {
newStocks[marketKey][key]=0;
}
});
if (spawnedCount===0&&list.length>0) {
const firstCommon=list.find(e=>(e.spawnChance||0)>=0.30)||list[0];
const idx0=list.indexOf(firstCommon);
const k0=firstCommon.stockKey||`${firstCommon.type}_${firstCommon.id}_${firstCommon.guRank||0}_${idx0}`;
newStocks[marketKey][k0]=1;
}
}
this.marketRotation={
cycleId:prevCycle + 1,
lastResetAt:nowTs,
nextResetAt:nowTs + MARKET_RESET_INTERVAL_MS,
stocks:newStocks
};
if (notify&&this.ui&&this.currentScreen!=="creation") {
this.ui.addLog(
`🔔 [Đợt Hàng Mới #${this.marketRotation.cycleId}] Thương Đội, Phòng Đấu Giá, Bảo Hoàng Thiên & Khố Phòng vừa làm mới hàng hóa! (Đợt tiếp theo sau 5 phút)`,
"system"
);
}
},
getMarketRemainingSeconds() {
this.ensureMarketRotation(false);
if (!this.marketRotation) return 300;
return Math.max(0,Math.ceil((this.marketRotation.nextResetAt - Date.now()) / 1000));
},
getMarketItemStock(marketKey,itemKey) {
this.ensureMarketRotation(false);
if (!this.marketRotation|| !this.marketRotation.stocks|| !this.marketRotation.stocks[marketKey]) {
return 0;
}
const val=this.marketRotation.stocks[marketKey][itemKey];
return typeof val==="number"?val :0;
},
consumeMarketItemStock(marketKey,itemKey,qty=1) {
this.ensureMarketRotation(false);
if (!this.marketRotation|| !this.marketRotation.stocks|| !this.marketRotation.stocks[marketKey]) {
return false;
}
const cur=this.marketRotation.stocks[marketKey][itemKey]||0;
if (cur>=9999) return true;
if (cur<qty) return false;
this.marketRotation.stocks[marketKey][itemKey]=cur - qty;
return true;
}
});
if (global.SaveManager&&typeof global.SaveManager.attachDelegates==="function") {
global.SaveManager.attachDelegates(GameEngine.prototype);
}
GameEngine.SAVE_VERSION=SAVE_VERSION;
GameEngine.sanitizeString=_sanitizeSaveString;

window.addEventListener("DOMContentLoaded",()=>{
const engine=new GameEngine();
engine.init();
global.vanCoTienDoGame=engine;
if (global.vanCoSettings) global.vanCoSettings.applyAll();
});
})(window);

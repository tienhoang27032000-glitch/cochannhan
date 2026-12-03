(function (global) {
"use strict";
const GameEngine=global.GameEngine;
const {SAVE_VERSION,_SM_KEYS,SAVE_KEY_PREFIX,BACKUP_KEY_PREFIX,AUTO_SAVE_KEY,AUTO_SAVE_BACKUP_KEY,MAX_SAVE_SLOTS,MARKET_RESET_INTERVAL_MS,_sanitizeSaveString,STAGE_CATALOG}=GameEngine._INTERNAL;
Object.assign(GameEngine.prototype,{
spawnStageBossNow() {
const st=this.activeStage;
if (!st||st.bossSpawned||st.noBoss||st.isSpecialResourceStage) return;
st.bossSpawned=true;
st.bossEntityIds=[];
const multiBosses=this.getStageBossConfigs(st);
if (multiBosses.length>0) {
st.bossTotalCount=multiBosses.length;
st.bossesRemaining=multiBosses.length;
const isVenStage=Array.isArray(st.venerableBosses)&&st.venerableBosses.length>0;
multiBosses.forEach((bCfg,idx)=>{
const angle=(Math.PI*2*idx)/multiBosses.length - Math.PI/4;
const spawnDist=isVenStage?280 :250;
const maxW=(this.map&&this.map.worldWidth)?this.map.worldWidth - 260 :7740;
const maxH=(this.map&&this.map.worldHeight)?this.map.worldHeight - 260 :7740;
const bx=Math.max(260,Math.min(maxW,Math.round(this.player.x + Math.cos(angle)*spawnDist)));
const by=Math.max(260,Math.min(maxH,Math.round(this.player.y + Math.sin(angle)*spawnDist)));
const bossEnt=this._createStageEnemy(st,bx,by,true,false,bCfg);
st.bossEntityIds.push(bossEnt.id);
});
const namesStr=multiBosses.map(b=>b.name).join(", ");
if (isVenStage) {
const _vHdr=multiBosses.length>1?`👑 ${multiBosses.length} TÔN GIẢ CỬU CHUYỂN GIÁNG LÂM!` :`👑 CỬU CHUYỂN TÔN GIẢ GIÁNG LÂM!`;
this.combat.spawnFloatingText(this.player.x,this.player.y - 46,_vHdr,"#00e5ff");
this.ui.addLog(
`👑 Uy áp Cửu Chuyển chấn động thiên địa! 【${namesStr}】 chính thức hiện thân áp chế chiến trường!`,
"danger"
);
} else {
this.combat.spawnFloatingText(this.player.x,this.player.y - 44,`⚠️ ${multiBosses.length} THỦ LĨNH XUẤT TRẬN!`,"#ff4d4d");
this.ui.addLog(
`⚠️ ${multiBosses.length} Thủ Lĩnh 【${namesStr}】 đã đồng loạt xuất hiện vây công ngươi!`,
"danger"
);
}
} else {
st.bossTotalCount=1;
st.bossesRemaining=1;
const spawnAngle=Math.random()*Math.PI*2;
const maxW2=(this.map&&this.map.worldWidth)?this.map.worldWidth - 240 :7760;
const maxH2=(this.map&&this.map.worldHeight)?this.map.worldHeight - 240 :7760;
const bx=Math.max(240,Math.min(maxW2,Math.round(this.player.x + Math.cos(spawnAngle)*240)));
const by=Math.max(240,Math.min(maxH2,Math.round(this.player.y + Math.sin(spawnAngle)*240)));
const boss=this._createStageEnemy(st,bx,by,true,false);
st.bossEntityIds.push(boss.id);
this.combat.spawnFloatingText(this.player.x,this.player.y - 40,`⚠️ ${st.bossName} Giáng Lâm!`,"#ff4d4d");
this.ui.addLog(
`⚠️ Thủ lĩnh 【${st.bossName}】 (${boss.isHuman?"Tinh thông Cổ Thuật & Sát Chiêu" :"Hung Thú Bá Chủ"}) đã xuất hiện cách ngươi không xa!`,
"danger"
);
}
if (this.ui) this.ui.updateBattleHUD();
},
_completeActiveStage() {
const st=this.activeStage;
if (!st||st.isTrainingMap) return;
const prevClears=this.stageClears[st.id]||0;
const isFirstClear=prevClears===0;
const repeatFactor=this.getStageRepeatFactor(st.id);
this.stageClears[st.id]=prevClears + 1;
const actualStones=isFirstClear
?st.rewardStones
:Math.max(1,Math.round(st.rewardStones*repeatFactor));
const actualMerit=isFirstClear
?st.rewardMerit
:Math.max(1,Math.round(st.rewardMerit*repeatFactor));
const actualHumanQi=(isFirstClear||st.isSpecialResourceStage)
?(st.rewardHumanQi||0)
:Math.max(1,Math.round((st.rewardHumanQi||0)*repeatFactor));
const _roleStonePct=(this.guSystem&&typeof this.guSystem.getRolePassiveBonuses==="function")?(this.guSystem.getRolePassiveBonuses().stoneDropPct||0) :0;
const stoneBonusMult=(this.questManager&&typeof this.questManager.getPassiveBonuses==="function")
?(1 + (this.questManager.getPassiveBonuses().stoneDropPct||0) + _roleStonePct)
:(1 + _roleStonePct);
const boostedStones=Math.round(actualStones*stoneBonusMult);
this.player.primevalStones +=boostedStones;
this.player.meritPoints=(this.player.meritPoints||0) + actualMerit;
this.aperture.humanQi +=actualHumanQi;
if (this.questManager) {
const regKey=(this.map&&this.map.worldMap)
?this.map.worldMap.resolveRegionKey(st.regionName)
:"nam_cuong";
const repGain=isFirstClear?(15 + (st.reqRank||1)*8) :(4 + (st.reqRank||1)*2);
this.questManager.addReputation(regKey,repGain);
this.questManager.recordEvent("clear_stage",st.id,1);
}
const obtainedItems=[];
if (Array.isArray(st.drops)) {
for (const d of st.drops) {
const isRelic=String(d.itemId||"").endsWith("_relic_gu");
const isImmStone=d.itemId==="immortal_stone";
const effectiveChance=isRelic
?0.05
:((isFirstClear||st.isSpecialResourceStage)?d.chance :(isImmStone?Math.min(1.0,d.chance*0.85) :Math.min(1.0,d.chance*0.60)));
if (Math.random()<=effectiveChance) {
const grantQty=(isFirstClear||st.isSpecialResourceStage)
?(d.count||1)
:(isImmStone?Math.max(1,Math.round((d.count||1)*Math.max(0.45,repeatFactor))) :Math.max(1,Math.round((d.count||1)*0.65)));
this.player.addItem(d.itemId,grantQty);
const meta=global.PlayerManager.ITEM_DATABASE[d.itemId]||{name:d.itemId,icon:"📦"};
obtainedItems.push(`${grantQty}x ${meta.icon} ${meta.name}`);
}
}
}
const stageRank=st.reqRank||1;
// Bỏ cơ chế cộng HP Thuần sau mỗi màn chơi — chỉ thưởng thêm ST/DEF/Tinh Thần lần đầu vượt ải
if (isFirstClear&&typeof this.player.grantPermanentPureStats==="function") {
const fcRes=this.player.grantPermanentPureStats({
atk:2 + Math.floor(stageRank / 2),
def:1 + Math.floor(stageRank / 2),
mental:6
});
if (fcRes.changed) obtainedItems.push(`💪 Tôi Luyện Chiến Ý (${fcRes.parts.join(", ")})`);
}
const elixirPool=stageRank>=6
?["immortal_marrow_elixir","blood_vitality_pill","tiger_strength_pill","iron_body_pill","wind_agility_pill"]
:["blood_vitality_pill","tiger_strength_pill","iron_body_pill","wind_agility_pill"];
if (Math.random()<(isFirstClear?0.55 :0.28)) {
const elxId=elixirPool[Math.floor(Math.random()*elixirPool.length)];
this.player.addItem(elxId,1);
const eMeta=global.PlayerManager.ITEM_DATABASE[elxId]||{name:elxId,icon:"💊"};
obtainedItems.push(`1x ${eMeta.icon} ${eMeta.name}`);
}
const guDropCount=Math.floor(Math.random()*3);
const obtainedGus=[];
if (guDropCount>0&&global.GuSystem&&global.GuSystem.GU_DATABASE) {
let candidates=Object.values(global.GuSystem.GU_DATABASE).filter(
tpl=>tpl.minRank<=stageRank&&tpl.maxRank>=stageRank
);
if (stageRank>=6) {
candidates=candidates.filter(tpl=> !this.guSystem.hasImmortalGu(tpl.id));
}
for (let g=0;g<guDropCount;g++) {
if (candidates.length===0) {
if (stageRank>=6) {
const compStones=6*(stageRank - 5);
this.player.addItem("immortal_stone",compStones);
obtainedGus.push(`🌟 +${compStones} Tiên Thạch (đã đủ Tiên Cổ ${stageRank} Chuyển)`);
}
break;
}
const pickIdx=Math.floor(Math.random()*candidates.length);
const pickedTpl=candidates[pickIdx];
const added=this.guSystem.addGuToStorage(pickedTpl.id,{
rank:stageRank,
isRefined:false,
refinementProgress:0,
isVital:false
});
if (added) {
const fullGuLabel=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(added)
:`${added.name} ${stageRank} Chuyển`;
obtainedGus.push(`${added.icon} ${fullGuLabel} [Chưa Luyện Hóa]`);
if (stageRank>=6) {
candidates.splice(pickIdx,1);
}
}
}
}
this.player.heal(Math.round(this.player.maxHp*0.25));
const clearTypeText=st.isSpecialResourceStage
?"[Bí Cảnh Tài Nguyên — Luôn 100% Thưởng]"
:(isFirstClear
?"[Thưởng Vượt Ải Lần Đầu 100%]"
:`[Thưởng Cày Lại Lần ${prevClears + 1} (${Math.round(repeatFactor*100)}%)]`);
const clearTypeColor=st.isSpecialResourceStage?"#5cc995" :(isFirstClear?"#ffd700" :"#b3aa9c");
const guRewardText=obtainedGus.length>0
?obtainedGus.join(", ")
:`0 con (Chưa gặp duyên Cổ Trùng ${stageRank} Chuyển lần này)`;
const stoneBonusPct=Math.round((stoneBonusMult - 1)*100);
const rewardData={
bossName:this.getStageBossDisplayNames(st),
stageName:st.name,
clearTypeText:clearTypeText,
clearTypeColor:clearTypeColor,
actualStones:boostedStones,
baseStones:actualStones,
stoneBonusPct:stoneBonusPct,
actualMerit:actualMerit,
actualHumanQi:actualHumanQi,
stageRank:stageRank,
guRewardText:guRewardText,
itemsText:obtainedItems.length?obtainedItems.join(", ") :"Không rơi thêm bảo vật hiếm"
};
const stoneBonusNote=stoneBonusPct>0?` (gồm +${stoneBonusPct}% thưởng Danh Vọng)` :"";
this.ui.addLog(
`🏆 Vượt ải 【${st.name}】 (${isFirstClear?"Lần đầu" :"Cày lại"}): +${boostedStones.toLocaleString("vi-VN")} Nguyên Thạch${stoneBonusNote}, +${actualMerit.toLocaleString("vi-VN")} Cống Hiến, +${actualHumanQi} Nhân Khí | Cổ Trùng (${guDropCount}/2): ${guRewardText}.`,
"loot"
);
this.autoSaveNow("stage_clear");
this.ui.updateBattleHUD();
if (global.vanCoSfx) global.vanCoSfx.play("victory");
this.ui.showStageVictoryModal(st,rewardData);
},
retreatToHub() {
if (this.trainingSandbox&&this.trainingSandbox.active) this.trainingSandbox.exitTrainingArena();
if (this.autoBattle&&this.autoBattle.enabled) this.autoBattle.toggle(false);
if (this.beastArmy) this.beastArmy.recallSquadAfterBattle();
if (this.guHouse) this.guHouse.cleanupAfterBattle();
if (global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()) global.vanCoSettings.flushAllGpuCaches(true);
if (this.bountySystem) {this.bountySystem.alertBannerTimer=0;this.bountySystem.alertBannerText="";}
const prevStage=this.activeStage;
if (prevStage&&(prevStage.isSpecialResourceStage||prevStage.noBoss)) {
if ((prevStage.kills||0)>0||(prevStage.harvests||0)>0) {
this.ui.addLog(
`🌾 Kết thúc chuyến farm tại 【${prevStage.name}】: Đã diệt ${prevStage.kills||0} quái & khai thác ${prevStage.harvests||0} mỏ cổ tài! Toàn bộ tài nguyên đã được giữ nguyên.`,
"loot"
);
}
this.autoSaveNow("farm_return");
}
this.activeStage=null;
this.isBattlePaused=false;
this.combat.reset();
if (this.stageManager) this.stageManager.reset();
if (this.eventManager) this.eventManager.resetBattleEvents();
this.currentScreen="hub";
if (this.ui.dom.stageVictoryModal) {
this.ui.dom.stageVictoryModal.classList.add("hidden");
}
if (typeof this.ui.closeNpcInteractionModal==="function") {
this.ui.closeNpcInteractionModal();
}
this.ui.showScreen("hub");
},
isInheritanceClaimed(inhId) {
return this.claimedInheritances.includes(inhId);
},
claimInheritance(inh) {
if (!inh||this.isInheritanceClaimed(inh.id)) return;
this.claimedInheritances.push(inh.id);
const stoneGrant=Math.max(15,Math.round((inh.rewardStones||40)*0.45));
this.player.primevalStones +=stoneGrant;
if (inh.rewardItemId) {
this.player.addItem(inh.rewardItemId,1);
}
let guRewardNote="Cổ Trùng truyền thừa";
if (inh.rewardGuId) {
const targetRank=inh.rewardGuRank||inh.reqRank||1;
if (targetRank>=6&&this.guSystem.hasImmortalGu(inh.rewardGuId)) {
this.player.addItem("immortal_stone",30);
guRewardNote="+30 Tiên Nguyên Thạch (bồi thường vì Tiên Cổ là duy nhất và ngươi đã sở hữu)";
} else {
this.guSystem.addGuToStorage(inh.rewardGuId,{
rank:targetRank,
isRefined:false,
refinementProgress:0,
isVital:false
});
guRewardNote="Cổ Trùng truyền thừa (Chưa Luyện Hóa — cần Luyện Hóa tại Kho Cổ)";
}
}
const isImm=this.aperture&&this.aperture.isImmortal;
let daoRewardNote="";
if (inh.rewardDaoPath&&inh.rewardDaoMarks) {
this.player.addPathAttainmentExp(inh.rewardDaoPath,inh.rewardDaoMarks);
if (isImm) {
this.player.addDaoMarks(inh.rewardDaoPath,inh.rewardDaoMarks);
daoRewardNote=` và +${inh.rewardDaoMarks} Đạo Ngân ${inh.rewardDaoPath}`;
} else {
daoRewardNote=` và +${inh.rewardDaoMarks} Lĩnh Ngộ ${inh.rewardDaoPath} (Phàm nhân chưa có Đạo Ngân)`;
}
}
this.ui.addLog(
`🕯️ Đã kế thừa 【${inh.name}】! Nhận ${guRewardNote}, +${stoneGrant} Nguyên Thạch${daoRewardNote}!`,
"cultivation"
);
this.autoSaveNow("claim_inheritance");
},
_bindKeyboardAndMouseEvents() {
window.addEventListener("mousemove",(e)=>{
this.input.mouseX=e.clientX;
this.input.mouseY=e.clientY;
if (this.map) {
const pt=this.map.screenToWorld(e.clientX,e.clientY);
this.input.mouseWorldX=pt.x;
this.input.mouseWorldY=pt.y;
}
});
if (this.canvas) {
this.canvas.addEventListener("mousedown",(e)=>{
if (this.currentScreen!=="battle") return;
if (e.button===0&&this.map) {
const pt=this.map.screenToWorld(e.clientX,e.clientY);
this.input.mouseWorldX=pt.x;
this.input.mouseWorldY=pt.y;
}
});
this.canvas.addEventListener("wheel",(e)=>{
if (this.currentScreen!=="battle"||this.isBattlePaused) return;
e.preventDefault();
const delta=e.deltaY<0?0.10 :-0.10;
this.adjustBattleZoom(delta);
},{passive:false});
}
window.addEventListener("keydown",(e)=>{
const tag=document.activeElement?document.activeElement.tagName.toLowerCase() :"";
if (tag==="input"||tag==="select"||tag==="textarea") return;
const _st=global.vanCoSettings;
if (_st&&(_st.isListeningKey()||_st.isOpen())) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
if (this.currentScreen!=="battle") return;
const code=e.code;
if (this.isBattlePaused||this.isPermadead) return;
if (code==="Equal"||code==="NumpadAdd") {
e.preventDefault();
this.adjustBattleZoom(0.10);
return;
}
if (code==="Minus"||code==="NumpadSubtract") {
e.preventDefault();
this.adjustBattleZoom(-0.10);
return;
}
if (code==="Digit0"||code==="Numpad0") {
e.preventDefault();
this.setBattleZoom(1.0,true);
return;
}
if (code==="Escape") {
e.preventDefault();
if (this.ui&&this.ui.activeInteractingNpc) {
this.ui.closeNpcInteractionModal();
return;
}
this.retreatToHub();
return;
}
const isKey=(act,fallback)=>_st?_st.isActionKey(act,code) :(code===fallback);
if (isKey("moveUp","KeyW")||code==="ArrowUp") this.input.up=true;
if (isKey("moveDown","KeyS")||code==="ArrowDown") this.input.down=true;
if (isKey("moveLeft","KeyA")||code==="ArrowLeft") this.input.left=true;
if (isKey("moveRight","KeyD")||code==="ArrowRight") this.input.right=true;
if (isKey("sprint","ShiftLeft")||code==="ShiftRight") this.input.sprint=true;
if (isKey("interact","KeyE")&& !e.repeat) {
e.preventDefault();
this._handleInteractKeyInBattle();
return;
}
if (isKey("enslave","KeyH")&& !e.repeat) {
e.preventDefault();
if (this.beastArmy) this.beastArmy.attemptEnslaveNearestBeast();
return;
}
if (isKey("formationCycle","KeyY")&& !e.repeat) {
e.preventDefault();
if (this.beastArmy) this.beastArmy.cycleFormation();
return;
}
if (isKey("guHouseBoard","KeyN")&& !e.repeat) {
e.preventDefault();
if (this.guHouse) this.guHouse.toggleBoard(true);
return;
}
if (isKey("guHouseUlt","KeyU")&& !e.repeat) {
e.preventDefault();
if (this.guHouse) this.guHouse.triggerUltimate();
return;
}
if (!e.repeat) {
for (let slotIdx=0;slotIdx<8;slotIdx++) {
if (isKey(`gu${slotIdx}`,`Digit${slotIdx + 1}`)) {
this.combat.activateGuSlot(slotIdx,this.input.mouseWorldX,this.input.mouseWorldY);
return;
}
}
for (let kIdx=0;kIdx<4;kIdx++) {
const kDef=["KeyZ","KeyX","KeyC","KeyV"][kIdx];
if (isKey(`killer${kIdx}`,kDef)) {
this.combat.activateKillerMoveSlot(kIdx,this.input.mouseWorldX,this.input.mouseWorldY);
return;
}
}
if (this.ui.keybindMode==="hybrid") {
if (code==="KeyQ") this.combat.activateGuSlot(0,this.input.mouseWorldX,this.input.mouseWorldY);
if (code==="KeyR") this.combat.activateGuSlot(2,this.input.mouseWorldX,this.input.mouseWorldY);
if (code==="KeyT") this.combat.activateGuSlot(3,this.input.mouseWorldX,this.input.mouseWorldY);
if (code==="KeyF") this.combat.activateGuSlot(7,this.input.mouseWorldX,this.input.mouseWorldY);
}
}
});
window.addEventListener("keyup",(e)=>{
const code=e.code;
const _st=global.vanCoSettings;
const isKey=(act,fallback)=>_st?_st.isActionKey(act,code) :(code===fallback);
if (isKey("moveUp","KeyW")||code==="ArrowUp") this.input.up=false;
if (isKey("moveDown","KeyS")||code==="ArrowDown") this.input.down=false;
if (isKey("moveLeft","KeyA")||code==="ArrowLeft") this.input.left=false;
if (isKey("moveRight","KeyD")||code==="ArrowRight") this.input.right=false;
if (isKey("sprint","ShiftLeft")||code==="ShiftRight") this.input.sprint=false;
});
},
_handleInteractKeyInBattle() {
if (this.eventManager) {
const nearEvent=this.eventManager.getNearestBattleEvent(this.player.x,this.player.y,68);
if (nearEvent) {
this.eventManager.interactWithBattleEvent(this.player,this.aperture,this.guSystem,this.combat);
this.ui.updateBattleHUD();
return;
}
}
if (this.stageManager) {
const nearProp=this.stageManager.getNearestInteractableProp(this.player.x,this.player.y,74);
if (nearProp) {
this.stageManager.interactWithProp(nearProp,this.activeStage,this.player,this.combat);
this.ui.updateBattleHUD();
return;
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
if (nearNpc&&distNpc<=distNode) {
if (this.ui&&typeof this.ui.openNpcInteractionModal==="function") {
this.ui.openNpcInteractionModal(nearNpc);
}
return;
}
if (!nearNode) return;
const res=this.map.harvestNode(nearNode.id,this.player,this.guSystem);
this.ui.addLog(res.message,res.success?"loot" :"warning");
if (res.success) {
if (this.activeStage) {
this.activeStage.harvests=(this.activeStage.harvests||0) + 1;
}
const floatLabel=res.floatingText
||(nearNode.isWildGu?"Bắt Cổ Hoang Dã!" :`+${res.amount} Cổ Tài`);
this.combat.spawnFloatingText(
nearNode.x,
nearNode.y - 20,
floatLabel,
"#5cc995"
);
if (!nearNode.isWildGu&&this.enemies) {
this.enemies.notifyQuestProgress("harvest_node",1);
}
if (this.bountySystem) {
this.bountySystem.tryTriggerAmbush("harvest");
}
}
this.ui.updateBattleHUD();
},
_gameLoop(timestamp) {
if (!this.isRunning) return;
if (document.hidden) {
this.lastFrameTime=timestamp;
setTimeout(()=>requestAnimationFrame((ts)=>this._gameLoop(ts)),350);
return;
}
const rawDtMs=(timestamp - this.lastFrameTime);
const rawDt=rawDtMs / 1000;
if (this.currentScreen==="battle") {
const _stLoop=global.vanCoSettings;
const minFrameMs=(_stLoop&&typeof _stLoop.getFrameIntervalMs==="function")?_stLoop.getFrameIntervalMs() :0;
if (minFrameMs>0&&rawDtMs<minFrameMs*0.92) {
requestAnimationFrame((ts)=>this._gameLoop(ts));
return;
}
const dt=Math.min(0.1,Math.max(0.001,rawDt));
this.lastFrameTime=timestamp;
if (_stLoop&&typeof _stLoop.reportFrameTiming==="function") _stLoop.reportFrameTiming(rawDtMs);
try {
this._updateBattleState(dt);
this._renderBattleArena();
} catch (err) {
console.error("[GameEngine] Lỗi khung hình chiến trường:",err);
}
requestAnimationFrame((ts)=>this._gameLoop(ts));
return;
}
if (this.currentScreen==="creation") {
const ritualVisible=this.ui&&this.ui.dom&&this.ui.dom.stepRitual&& !this.ui.dom.stepRitual.classList.contains("hidden");
if (ritualVisible&&rawDt>=0.048) {
const dt=Math.min(0.1,rawDt);
this.lastFrameTime=timestamp;
this.aperture.ritualState.animTick +=dt;
if (this.ritualCtx) this.aperture.renderRitualCanvas(this.ritualCtx);
} else if (!ritualVisible) {
this.lastFrameTime=timestamp;
}
setTimeout(()=>requestAnimationFrame((ts)=>this._gameLoop(ts)),ritualVisible?45 :220);
return;
}
if (this.currentScreen==="hub") {
if (rawDt>=0.14) {
const dt=Math.min(0.5,rawDt);
this.lastFrameTime=timestamp;
this._updateHubState(dt);
}
setTimeout(()=>requestAnimationFrame((ts)=>this._gameLoop(ts)),140);
return;
}
this.lastFrameTime=timestamp;
requestAnimationFrame((ts)=>this._gameLoop(ts));
},
_updateHubState(dt) {
if (this.isPermadead) return;
if (this.aperture&&this.aperture.isImmortal&&this.aperture.rank>=9&&this.player&&typeof this.aperture.enforceVenerableQualification==="function") {
const _liveDemote=this.aperture.enforceVenerableQualification(this.player);
if (_liveDemote&&_liveDemote.demoted) {
if (this.ui) {
this.ui._hudPrev={};
this.ui.updateHubTopbar();
this.ui.renderActiveHubTab();
this.ui.addLog(_liveDemote.message,"danger");
}
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.syncHubState==="function") {
global.vanCoMobileControls.syncHubState();
}
this.autoSaveNow("venerable_demote");
}
}
this.aperture.update(dt,this.player);
if (this.isPermadead) return;
const _inOpenExplorer=Boolean(
(this.fiveRegions&&this.fiveRegions.explorer&&this.fiveRegions.explorer.active)||
(this.blessedLand&&this.blessedLand.explorer&&this.blessedLand.explorer.active)
);
if (!_inOpenExplorer&& !this._deathModalActive&&this.player.hp<this.player.maxHp) {
if (this.player.hp<=0) {
this.handlePlayerDeath("Đại Bản Doanh",{context:"hub"});
} else if (!this.player.postDeathWounded) {
const hubHpRegen=Math.max(1.5,this.player.maxHp*0.014);
this.player.hp=Math.min(this.player.maxHp,this.player.hp + hubHpRegen*dt);
}
}
if (this.player.mental<this.player.maxMental) {
const hubMentalRegen=Math.max(2.0,this.player.maxMental*0.02);
this.player.mental=Math.min(this.player.maxMental,this.player.mental + hubMentalRegen*dt);
}
this._tickMarketRotation(dt);
if (this.blessedLand) this.blessedLand.update(dt);
this.hudRefreshTimer +=dt;
if (this.hudRefreshTimer>=0.28) {
this.hudRefreshTimer=0;
this.ui.updateHubTopbar();
if (this.ui.activeHubTab==="tab-aperture"&&this.ui.dom.apertureCanvas) {
this.aperture.renderApertureCanvas(this.ui.dom.apertureCanvas.getContext("2d"));
}
}
const _asEnabled=global.vanCoSettings?global.vanCoSettings.get("autoSaveEnabled") :true;
if (_asEnabled) {
this.autoSaveTimer -=dt;
if (this.autoSaveTimer<=0) {
this.autoSaveTimer=global.vanCoSettings?(Number(global.vanCoSettings.get("autoSaveInterval"))||8) :8;
this.autoSaveNow("periodic_hub");
}
}
}
});

})(window);

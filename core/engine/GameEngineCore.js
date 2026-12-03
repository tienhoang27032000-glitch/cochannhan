(function (global) {
"use strict";
const SAVE_VERSION=(global.SaveManager&&global.SaveManager.SAVE_VERSION)||5;
const _SM_KEYS=(global.SaveManager&&global.SaveManager.KEYS)||{};
const SAVE_KEY_PREFIX=_SM_KEYS.SAVE_KEY_PREFIX||"van_co_tien_do_v2_slot_";
const BACKUP_KEY_PREFIX=_SM_KEYS.BACKUP_KEY_PREFIX||"van_co_tien_do_v2_backup_slot_";
const AUTO_SAVE_KEY=_SM_KEYS.AUTO_SAVE_KEY||"van_co_tien_do_v2_autosave";
const AUTO_SAVE_BACKUP_KEY=_SM_KEYS.AUTO_SAVE_BACKUP_KEY||"van_co_tien_do_v2_autosave_backup";
const MAX_SAVE_SLOTS=_SM_KEYS.MAX_SAVE_SLOTS||10;
const MARKET_RESET_INTERVAL_MS=5*60*1000;
const _sanitizeSaveString=(global.SaveManager&&global.SaveManager.sanitizeString)||((v,fb="")=>String(v||fb));
const STAGE_CATALOG=global.VanCoStageCatalog||[];
class GameEngine {
constructor() {
this.aperture=new global.ApertureSystem();
this.player=new global.PlayerManager(this.aperture);
this.map=new global.MapManager();
this.guSystem=new global.GuSystem();
this.combat=new global.CombatSystem();
this.enemies=new global.EnemyManager();
this.ui=new global.UIManager();
const safeNew=(Ctor,name)=>{
if (typeof Ctor!=="function") return null;
try {return new Ctor(this);}
catch (err) {console.error(`[GameEngine] Lỗi khởi tạo phân hệ ${name}:`,err);return null;}
};
this.saveManager=safeNew(global.SaveManager,"SaveManager");
this.questManager=safeNew(global.QuestManager,"QuestManager");
this.eventManager=safeNew(global.EventManager,"EventManager");
this.stageManager=safeNew(global.StageManager,"StageManager");
this.apertureFX=safeNew(global.ApertureVisualFX,"ApertureVisualFX");
this.threeKingsStory=safeNew(global.ThreeKingsStory,"ThreeKingsStory");
this.beastArmy=safeNew(global.BeastArmySystem,"BeastArmySystem");
this.dreamRealmEngine=safeNew(global.DreamRealmEngine,"DreamRealmEngine");
this.stoneGambling=safeNew(global.StoneGamblingSystem,"StoneGamblingSystem");
this.guHouse=safeNew(global.GuHouseSystem,"GuHouseSystem");
this.bountySystem=safeNew(global.BountySystem,"BountySystem");
this.blessedLand=safeNew(global.BlessedLandSystem,"BlessedLandSystem");
this.reverseFlow=safeNew(global.ReverseFlowSystem,"ReverseFlowSystem");
this.fiveRegions=safeNew(global.FiveRegionsSystem,"FiveRegionsSystem");
this.autoBattle=safeNew(global.TacticalAutoBattle,"TacticalAutoBattle");
this.trainingSandbox=safeNew(global.TrainingSandboxSystem,"TrainingSandboxSystem");
this.trainingUI=safeNew(global.TrainingSandboxUI,"TrainingSandboxUI");
this.canvas=null;
this.ctx=null;
this.ritualCanvas=null;
this.ritualCtx=null;
this.minimapCanvas=null;
this.minimapCtx=null;
this.isRunning=false;
this.currentScreen="creation";
this.lastFrameTime=performance.now();
this.hudRefreshTimer=0;
this.autoSaveTimer=8;
this.reinforcementTimer=14;
this.lastAutoSaveLabel="";
this.characterUid=null;
this.activeSaveSlot=null;
this.isPermadead=false;
this.isBattlePaused=false;
this.hasUserSetZoom=false;
this.marketRotation=null;
this._marketTimerTick=0;
this.lastSaveError=null;
this.crashRecoveryNotice=null;
this._lastQuotaAlertAt=0;
this.stageClears={};
this.claimedInheritances=[];
this.activeStage=null;
if (this.questManager) this.questManager.reset();
if (this.beastArmy) this.beastArmy.reset();
if (this.stoneGambling) this.stoneGambling.reset();
if (this.guHouse) this.guHouse.reset();
if (this.bountySystem) this.bountySystem.reset();
if (this.blessedLand) this.blessedLand.reset();
if (this.reverseFlow) this.reverseFlow.reset();
if (this.fiveRegions) this.fiveRegions.reset();
if (this.eventManager) this.eventManager.resetBattleEvents();
if (this.stageManager) this.stageManager.reset();
this.input={
up:false,
down:false,
left:false,
right:false,
sprint:false,
mouseX:0,
mouseY:0,
mouseWorldX:4000,
mouseWorldY:4000
};
this.nearestInteractTarget=null;
}
init() {
this.canvas=document.getElementById("gameCanvas");
if (this.canvas) this.ctx=this.canvas.getContext("2d",{alpha:false})||this.canvas.getContext("2d");
this.ritualCanvas=document.getElementById("ritualCanvas");
if (this.ritualCanvas) this.ritualCtx=this.ritualCanvas.getContext("2d");
this.minimapCanvas=document.getElementById("minimapCanvas");
if (this.minimapCanvas) this.minimapCtx=this.minimapCanvas.getContext("2d");
const systemsBundle={
game:this,
aperture:this.aperture,
player:this.player,
map:this.map,
guSystem:this.guSystem,
combat:this.combat,
enemies:this.enemies,
ui:this.ui
};
if (typeof this.aperture.init==="function") {
this.aperture.init(systemsBundle);
}
if (this.combat&&typeof this.combat.init==="function") this.combat.init(systemsBundle);
if (this.enemies&&typeof this.enemies.init==="function") this.enemies.init(systemsBundle);
if (this.ui&&typeof this.ui.init==="function") this.ui.init(systemsBundle);
this._hookEnemyDeathForStageProgression();
this._handleResize();
window.addEventListener("resize",()=>this._handleResize());
this._bindKeyboardAndMouseEvents();
this._bindBrowserAutoSaveEvents();
this.ensureMarketRotation(false);
this._checkCrashRecoveryOnBoot();
if (this.ui&&typeof this.ui.refreshStartScreenContinueButton==="function") {
this.ui.refreshStartScreenContinueButton();
}
if (typeof this.initAsyncStorage==="function") {
this.initAsyncStorage(()=>{
this._checkCrashRecoveryOnBoot();
if (this.ui) {
if (typeof this.ui.refreshStartScreenContinueButton==="function") this.ui.refreshStartScreenContinueButton();
if (this.ui.activeHubTab==="tab-settings"&&typeof this.ui.renderSettingsTab==="function") this.ui.renderSettingsTab();
}
});
}
this.isRunning=true;
this.lastFrameTime=performance.now();
requestAnimationFrame((ts)=>this._gameLoop(ts));
}
_handleResize() {
if (!this.canvas) return;
const dpr=global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function"
?global.vanCoSettings.getRenderDpr()
:Math.min(2.5,window.devicePixelRatio||1);
const vw=Math.max(1,window.innerWidth);
const vh=Math.max(1,window.innerHeight);
this.renderDpr=dpr;
this.viewWidth=vw;
this.viewHeight=vh;
this.canvas.width=Math.round(vw*dpr);
this.canvas.height=Math.round(vh*dpr);
this.canvas.style.width=`${vw}px`;
this.canvas.style.height=`${vh}px`;
if (this.ctx) {
this.ctx.setTransform(dpr,0,0,dpr,0,0);
this.ctx.imageSmoothingEnabled=true;
try {this.ctx.imageSmoothingQuality=(global.vanCoSettings&&typeof global.vanCoSettings.getSmoothingQuality==="function")?global.vanCoSettings.getSmoothingQuality() :"low";} catch (e) {}
}
if (this.map) {
const z=this.map.camera.zoom||1.0;
this.map.camera.screenWidth=vw;
this.map.camera.screenHeight=vh;
this.map.camera.width=vw / z;
this.map.camera.height=vh / z;
}
}
setBattleZoom(newZoom,isUserAction=true) {
if (!this.map) return 1.0;
if (isUserAction) this.hasUserSetZoom=true;
const z=this.map.setZoom(newZoom);
if (this.ui&&typeof this.ui.updateZoomDisplay==="function") {
this.ui.updateZoomDisplay(z);
}
return z;
}
adjustBattleZoom(delta) {
if (!this.map) return 1.0;
this.hasUserSetZoom=true;
const z=this.map.adjustZoom(delta);
if (this.ui&&typeof this.ui.updateZoomDisplay==="function") {
this.ui.updateZoomDisplay(z);
}
return z;
}
resetAllInputs() {
if (!this.input) return;
this.input.up=false;
this.input.down=false;
this.input.left=false;
this.input.right=false;
this.input.sprint=false;
this.input.analogX=0;
this.input.analogY=0;
}
_bindBrowserAutoSaveEvents() {
const flushSave=(isCleanExit=false)=>{
if (this.currentScreen!=="creation"&& !this.isPermadead&&this.aperture&&this.aperture.isAwakened) {
const ok=this.autoSaveNow(isCleanExit?"browser_exit" :"visibility_hidden");
if (isCleanExit&&ok) {
this._updateSessionMarker(false,true);
}
}
};
window.addEventListener("beforeunload",()=>flushSave(true));
window.addEventListener("pagehide",()=>{
this.resetAllInputs();
flushSave(true);
});
window.addEventListener("blur",()=>{
this.resetAllInputs();
});
document.addEventListener("visibilitychange",()=>{
if (document.visibilityState==="hidden") {
this.resetAllInputs();
flushSave(false);
}
});
}
startNewGameFromRitual(playerName,originKey="righteous_clan",regionKey="nam_cuong",skinKey="phuong_nguyen") {
if (!this.aperture.isAwakened) {
this.aperture.finalizeAwakening();
}
this.characterUid=`char_${Date.now()}_${Math.random().toString(36).slice(2,10)}`;
this.activeSaveSlot=null;
this.isPermadead=false;
this.isBattlePaused=false;
this.stageClears={};
this.claimedInheritances=[];
this.activeStage=null;
this.marketRotation=null;
if (this.questManager) this.questManager.reset();
if (this.beastArmy) this.beastArmy.reset();
if (this.stoneGambling) this.stoneGambling.reset();
if (this.guHouse) this.guHouse.reset();
if (this.bountySystem) this.bountySystem.reset();
if (this.blessedLand) this.blessedLand.reset();
if (this.reverseFlow) this.reverseFlow.reset();
if (this.fiveRegions) this.fiveRegions.reset();
if (this.enemies) this.enemies.reset();
if (this.combat) this.combat.reset();
if (this.eventManager) this.eventManager.resetBattleEvents();
if (this.stageManager) this.stageManager.reset();
this.ensureMarketRotation(false);
this.player.initializeNewCharacter(playerName,originKey,regionKey,skinKey);
this.player.primevalStones=Math.max(24,Math.round(this.player.primevalStones*0.60));
this.guSystem.initializeStartingGu(this.aperture.vitalGuId,originKey);
this.currentScreen="hub";
this.ui.showScreen("hub");
this.ui.addLog(
`🎉 Khai Khiếu hoàn tất! Đạo hiệu: ${this.player.name} [${this.player.getRegionName()} - ${this.player.getFactionOriginName()}], Tư chất: ${this.aperture.aptitude.gradeName} (${this.aperture.aptitude.maxSeaPercent}% Biển Nguyên).`,
"cultivation"
);
if (this.aperture.aptitude&&this.aperture.aptitude.physique) {
this.ui.addLog(
"☯️ [THẬP TUYỆT THỂ CỨU MỆNH] Áp lực Không Khiếu tăng +1%/45s và chỉ reset khi tăng Đại Cảnh Giới. Ngươi được tặng sẵn 1x 🪨 Thạch Khiếu Cổ (-50% áp lực) và có thể mua ☯️ Âm Dương Chuyển Thân Cổ (Phòng Đấu Giá / Gia Tộc Khố Phòng) để phong ấn xuống 90% Giáp Đẳng sống an toàn chuẩn nguyên tác!",
"warning"
);
}
this.ui.addLog(
"💡 Lưu ý tu luyện: Hoàn thành mỗi Bản Đồ chính thưởng 0–2 Cổ Trùng ngẫu nhiên đúng bậc Chuyển (Xá Lợi Cổ rơi 5%). Để lên Cửu Chuyển Tôn Giả, cần lên Á Tiên Tôn rồi đạt đủ 30 Vạn Đạo Ngân + Đột Phá Phong Tỏa Thiên Đạo + Độ 3 Vạn Kiếp!",
"system"
);
this.autoSaveNow("new_character");
}
getStageCatalog() {
return STAGE_CATALOG;
}
getStageClearCount(stageId) {
return this.stageClears[stageId]||0;
}
getStageRepeatFactor(stageId) {
const st=STAGE_CATALOG.find(s=>s.id===stageId);
if (st&&st.isSpecialResourceStage) return 1.0;
const prevClears=this.getStageClearCount(stageId);
if (prevClears<=0) return 1.0;
return Math.max(0.28,Number((0.50 / (1 + (prevClears - 1)*0.10)).toFixed(2)));
}
isStageUnlocked(stageId) {
const st=STAGE_CATALOG.find(s=>s.id===stageId);
if (!st) return {unlocked:false,reason:"Không tồn tại"};
if (st.prevStageId&&this.getStageClearCount(st.prevStageId)<=0) {
const prev=STAGE_CATALOG.find(s=>s.id===st.prevStageId);
return {
unlocked:false,
reason:`Cần vượt qua [${prev?prev.name :"Ải trước"}]`
};
}
const minEntryRank=st.minEntryRank||st.reqRank;
if (this.aperture.rank<minEntryRank) {
const rankLabel=global.GuSystem&&global.GuSystem.getRankName
?global.GuSystem.getRankName(minEntryRank)
:`${minEntryRank} Chuyển`;
const suffix=minEntryRank>=9?" Tôn Giả" :(minEntryRank>=6?" Cổ Tiên" :"");
return {
unlocked:false,
reason:`Yêu cầu đạt Cảnh giới ${rankLabel}${suffix}`
};
}
return {unlocked:true};
}
getStageBossConfigs(stage) {
if (!stage||stage.noBoss||stage.isSpecialResourceStage) return [];
if (Array.isArray(stage.venerableBosses)&&stage.venerableBosses.length>0) {
return stage.venerableBosses;
}
if (Array.isArray(stage.stageBosses)&&stage.stageBosses.length>0) {
return stage.stageBosses;
}
return [];
}
getStageBossDisplayNames(stage) {
const cfgs=this.getStageBossConfigs(stage);
if (cfgs.length>0) return cfgs.map(c=>c.name).join(", ");
return stage&&stage.bossName?stage.bossName :"Thủ Lĩnh";
}
enterStageBattle(stageId) {
if (stageId==="training_sandbox") {
if (this.trainingSandbox) this.trainingSandbox.enterTrainingArena(this.trainingSandbox.baseMapId);
return;
}
const st=STAGE_CATALOG.find(s=>s.id===stageId);
if (!st) return;
const check=this.isStageUnlocked(stageId);
if (!check.unlocked) {
this.ui.addLog(`Không thể vào bản đồ: ${check.reason}!`,"warning");
return;
}
if (st.isStoryStage) {
if (st.id==="story_tam_vuong_dinh_tien_du"&&this.threeKingsStory) {
this.threeKingsStory.open();
}
return;
}
const isNoBoss=Boolean(st.noBoss||st.isSpecialResourceStage);
const bossConfigs=this.getStageBossConfigs(st);
const totalBossCount=isNoBoss?0 :(bossConfigs.length>0?bossConfigs.length :1);
this.activeStage={
...st,
kills:0,
harvests:0,
bossSpawned:false,
bossDefeated:false,
bossTotalCount:totalBossCount,
bossesRemaining:totalBossCount,
bossEntityIds:[]
};
if (this.map&&typeof this.map.applyStageTheme==="function") {
this.map.applyStageTheme(this.activeStage);
}
this.player.x=st.arenaCenterX;
this.player.y=st.arenaCenterY;
this.player.virtualShield=this.player.maxVirtualShield||0;
this.player._shatterPassiveCd=0;
this.player._shatterDrTimer=0;
this.player._undyingPassiveCd=0;
this.player._undyingInvulnTimer=0;
this.reinforcementTimer=14;
this.combat.reset();
this._spawnStageMonsters(this.activeStage);
if (this.beastArmy) this.beastArmy.deploySquadForBattle();
if (this.guHouse) this.guHouse.prepareForBattle();
if (this.bountySystem) this.bountySystem.onEnterBattle(this.activeStage);
if (this.stageManager) {
this.stageManager.setupStageMechanics(this.activeStage,this.map,this.player);
}
if (this.eventManager) {
this.eventManager.resetBattleEvents();
}
this.isBattlePaused=false;
this.player.isDeadVisual=false;
this.currentScreen="battle";
if (!this.hasUserSetZoom) {
const _prefZoom=global.vanCoSettings?(Number(global.vanCoSettings.get("defaultBattleZoom"))||1.0) :1.0;
const _effZoom=(document.body&&document.body.classList.contains("mobile-ui")&&Math.abs(_prefZoom - 1.0)<0.02)?0.78 :_prefZoom;
this.setBattleZoom(_effZoom,false);
} else if (this.ui&&typeof this.ui.updateZoomDisplay==="function") {
this.ui.updateZoomDisplay(this.map?this.map.camera.zoom :1.0);
}
this._handleResize();
this.ui.showScreen("battle");
if (st.isSpecialResourceStage||st.noBoss) {
this.reinforcementTimer=24;
this.ui.addLog(
`🌾 Đã tiến vào Bí Cảnh Tài Nguyên 【${st.name}】! Không có Boss — hãy tự do farm Quái và 10 Mỏ Cổ Tài, sau đó bấm 'Rút Lui Về Đại Bản Doanh' bất cứ lúc nào!`,
"loot"
);
} else {
const bossLabel=this.getStageBossDisplayNames(st);
const bossTypeTag=st.reqRank>=9
?(totalBossCount>1?`${totalBossCount} Tôn Giả Cửu Chuyển` :"Cửu Chuyển Tôn Giả")
:(totalBossCount>1?`${totalBossCount} Thủ Lĩnh` :"Thủ Lĩnh");
this.ui.addLog(
`⚔️ Đã tiến vào chiến trường 【${st.name}】! Hãy tiêu diệt ${st.targetKills} mục tiêu để dẫn dụ ${bossTypeTag} 【${bossLabel}】 xuất hiện!`,
"combat"
);
}
}
_spawnStageMonsters(stage) {
if (!this.enemies) return;
this.enemies.beasts=[];
if (!Array.isArray(this.enemies.npcs)||this.enemies.npcs.length===0) {
this.enemies._spawnInitialNpcs();
}
const livingNpcs=this.enemies.npcs.filter(n=> !n.isDead);
livingNpcs.forEach((npc)=>{
const pt=this.map
?this.map.getRandomWalkablePoint(stage.arenaCenterX,stage.arenaCenterY,260,1350)
:{x:stage.arenaCenterX + 320,y:stage.arenaCenterY + 320};
npc.x=pt.x;
npc.y=pt.y;
npc.homeX=pt.x;
npc.homeY=pt.y;
npc.targetX=pt.x;
npc.targetY=pt.y;
npc.isHostile=false;
npc.lethalCombat=false;
});
const pool=Array.isArray(stage.mobPool)&&stage.mobPool.length>0?stage.mobPool :null;
const totalNormalMobs=stage.isSpecialResourceStage?14 :(stage.targetKills + 16);
for (let i=0;i<totalNormalMobs;i++) {
const useNear=(i<Math.ceil(totalNormalMobs*0.42));
const pt=this.map
?(useNear
?this.map.getRandomWalkablePoint(stage.arenaCenterX,stage.arenaCenterY,280,1550)
:this.map.getRandomFullMapWalkablePoint(260,stage.arenaCenterX,stage.arenaCenterY,420))
:{x:stage.arenaCenterX + 300,y:stage.arenaCenterY + 300};
const mobCfg=pool?pool[i % pool.length] :null;
this._createStageEnemy(stage,pt.x,pt.y,false,false,null,mobCfg);
}
const eliteCount=stage.isSpecialResourceStage?4 :6;
for (let e=0;e<eliteCount;e++) {
const pt=this.map
?(e<2
?this.map.getRandomWalkablePoint(stage.arenaCenterX,stage.arenaCenterY,460,1750)
:this.map.getRandomFullMapWalkablePoint(300,stage.arenaCenterX,stage.arenaCenterY,650))
:{x:stage.arenaCenterX - 380,y:stage.arenaCenterY + 380};
const mobCfg=pool?pool[e % pool.length] :null;
this._createStageEnemy(stage,pt.x,pt.y,false,true,null,mobCfg);
}
}
_createStageEnemy(stage,x,y,isStageBoss=false,isElite=false,customBossConfig=null,mobVariantConfig=null) {
const stageRank=stage.reqRank||1;
const stageOrder=stage.order||1;
const isVenerableBoss=Boolean(isStageBoss&&stageRank>=9);
const entityRank=isVenerableBoss?9 :Math.min(8,stageRank);
const hpByRank={
1:280,
2:660,
3:1450,
4:3200,
5:7200,
6:38000,
7:125000,
8:380000,
9:9500000
};
const atkByRank={
1:28,
2:58,
3:115,
4:235,
5:480,
6:3400,
7:10200,
8:29500,
9:520000
};
const defByRank={
1:17,
2:38,
3:85,
4:185,
5:410,
6:2500,
7:8200,
8:26000,
9:420000
};
const pool=Array.isArray(stage.mobPool)&&stage.mobPool.length>0?stage.mobPool :null;
const chosenMob=(!isStageBoss&&mobVariantConfig)
?mobVariantConfig
:((!isStageBoss&&pool)?pool[Math.floor(Math.random()*pool.length)] :null);
const isSpecialFarm=Boolean(stage.isSpecialResourceStage);
const subOrderOffset=isSpecialFarm?0 :(typeof stage.subIndex==="number"?Math.max(0,Math.min(8,stage.subIndex)) :Math.max(0,(stageOrder - 1) % 9));
const stageStepMult=isSpecialFarm?1.05 :(1 + subOrderOffset*0.09);
let hpMult=1.0;
if (isStageBoss) {
hpMult=isVenerableBoss?13.5 :(entityRank>=6?5.6 :4.2);
} else if (isElite) {
hpMult=2.45;
}
const atkMult=isStageBoss
?(isVenerableBoss?3.45 :(entityRank>=6?1.88 :1.68))
:(isElite?1.45 :1.0);
const defMult=isStageBoss
?(isVenerableBoss?2.75 :(entityRank>=6?1.68 :1.48))
:(isElite?1.35 :1.0);
const bossPowerScale=isStageBoss?(stage.bossPowerScale||1.0) :1.0;
const customHpScale=(customBossConfig&&typeof customBossConfig.hpScale==="number")?customBossConfig.hpScale :1.0;
const isPseudoVenBoss=Boolean(isStageBoss&&stage.isPseudoVenerableBoss);
const pseudoVenMult=isPseudoVenBoss?1.65 :1.0;
const baseHp=Math.round((hpByRank[entityRank]||280)*stageStepMult*hpMult*bossPowerScale*customHpScale*pseudoVenMult);
const baseAtk=Math.round((atkByRank[entityRank]||28)*stageStepMult*atkMult*Math.sqrt(bossPowerScale)*(isPseudoVenBoss?1.35 :1.0));
const baseDef=Math.round((defByRank[entityRank]||17)*stageStepMult*defMult*Math.sqrt(bossPowerScale)*(isPseudoVenBoss?1.30 :1.0));
const isHumanEntity=isStageBoss
?Boolean(customBossConfig?(customBossConfig.isHuman!==false) :stage.bossIsHuman)
:(chosenMob?Boolean(chosenMob.isHuman) :Boolean(stage.mobIsHuman));
const rawMobName=chosenMob?chosenMob.name :stage.mobName;
const customName=customBossConfig
?customBossConfig.name
:(isStageBoss
?stage.bossName
:(isElite?(stage.eliteName?`[Tinh Anh] ${stage.eliteName}` :`[Tinh Anh] ${rawMobName}`) :rawMobName));
const icons={1:"🐺",2:"🐗",3:"🦅",4:"🐍",5:"🦣",6:"🐉",7:"⚔️",8:"👑",9:"👑"};
const skinPool=["phuong_nguyen","bach_ngung_bang","phuong_cuu_ca","hac_lau_lan","hong_lien","u_hon","tinh_tu"];
const initialShield=isVenerableBoss
?Math.round(baseHp*0.60)
:(isStageBoss
?Math.round(baseHp*(isPseudoVenBoss?0.36 :(entityRank>=6?0.28 :(entityRank>=2?0.22 :0.16))))
:(isElite?Math.round(baseHp*0.18) :0));
const resolvedTypeId=isStageBoss
?((customBossConfig&&customBossConfig.templateId)||stage.bossTemplateId)
:((chosenMob&&chosenMob.templateId)||stage.mobTemplateId);
const resolvedColor=(customBossConfig&&(customBossConfig.projectileColor||customBossConfig.color))
||(isStageBoss?(stage.bossColor||"#ff4d4d") :(chosenMob&&chosenMob.color?chosenMob.color :(isElite?"#c278ff" :"#e0be77")));
const resolvedProjColor=(customBossConfig&&customBossConfig.projectileColor)
||(isStageBoss?"#ff5733" :(chosenMob&&chosenMob.color?chosenMob.color :(isElite?"#c278ff" :"#5cc995")));
const spdBoost=(chosenMob&&chosenMob.spdScale)?chosenMob.spdScale :1.0;
const entity={
id:`stage_mob_${Date.now()}_${Math.floor(Math.random()*100000)}`,
entityType:"beast",
typeId:resolvedTypeId,
name:customName,
title:isVenerableBoss
?"Cửu Chuyển Vô Địch Tôn Giả"
:(isStageBoss
?`Thủ Lĩnh ${entityRank} Chuyển`
:(isElite?`Tinh Anh ${entityRank} Chuyển` :`Quái ${entityRank} Chuyển`)),
icon:isStageBoss?(isVenerableBoss?"👑" :"👹") :(isElite?"⚡" :(icons[entityRank]||"🐺")),
rank:entityRank,
isBoss:isStageBoss,
isStageBoss:isStageBoss,
isPseudoVenerable:isPseudoVenBoss,
isVenerable:isVenerableBoss,
rankBadge:(customBossConfig&&customBossConfig.rankBadge)
?customBossConfig.rankBadge
:(isStageBoss&&stage.bossRankBadge
?stage.bossRankBadge
:`${entityRank} Chuyển`),
hasRevivedOnce:false,
enraged:false,
isElite:isElite,
isHuman:isHumanEntity,
skinKey:customBossConfig&&customBossConfig.skinKey
?customBossConfig.skinKey
:(isStageBoss
?(stage.bossSkinKey||skinPool[stageOrder % skinPool.length])
:((chosenMob&&chosenMob.skinKey)||skinPool[(stageOrder + Math.floor(Math.random()*5)) % skinPool.length])),
killerMoveName:customBossConfig&&customBossConfig.killerMoveList
?customBossConfig.killerMoveList[0]
:((customBossConfig&&customBossConfig.killerMoveName)||stage.bossKillerMove||`Sát Chiêu ${entityRank} Chuyển`),
killerMoveList:customBossConfig&&Array.isArray(customBossConfig.killerMoveList)
?customBossConfig.killerMoveList
:null,
guLoadout:customBossConfig&&Array.isArray(customBossConfig.guLoadout)
?customBossConfig.guLoadout
:null,
attackGuName:customBossConfig&&customBossConfig.guLoadout
?customBossConfig.guLoadout[0]
:((customBossConfig&&customBossConfig.attackGuName)||stage.bossAttackGu||`Cổ Thuật ${entityRank} Chuyển`),
defGuName:customBossConfig&&customBossConfig.defGuName
?customBossConfig.defGuName
:(stage.bossDefGu||`Hộ Thân Cổ ${entityRank} Chuyển`),
moveGuName:customBossConfig&&customBossConfig.moveGuName
?customBossConfig.moveGuName
:(entityRank>=6?"Định Tiên Du" :"Thanh Phong Luân Cổ"),
x:x,
y:y,
spawnX:x,
spawnY:y,
radius:isVenerableBoss?26 :(isStageBoss?22 :(isElite?17 :14)),
hp:baseHp,
maxHp:baseHp,
shieldHp:initialShield,
maxShieldHp:initialShield,
atk:baseAtk,
def:baseDef,
spd:Math.round((isVenerableBoss?255 :(isStageBoss?(158 + entityRank*8) :(isElite?(145 + entityRank*6) :(132 + entityRank*5))))*spdBoost),
aggroRange:isVenerableBoss?1350 :(isStageBoss?760 :(isElite?490 :410)),
attackRange:(isStageBoss||isHumanEntity||isElite)?(340 + entityRank*18) :48,
rangedGuId:(isStageBoss||isHumanEntity||isElite)?"phong_nhan_gu" :null,
projectileColor:resolvedProjColor,
color:resolvedColor,
drops:(stage.isSpecialResourceStage&&Array.isArray(stage.mobDrops))
?stage.mobDrops.map(d=>{
const isRelic=String(d.itemId||"").endsWith("_relic_gu");
return {
itemId:d.itemId,
chance:isRelic?0.05 :Math.min(0.95,isElite?d.chance*1.35 :d.chance),
min:isRelic?1 :(isElite?Math.max(1,Math.round((d.min||1)*1.5)) :(d.min||1)),
max:isRelic?1 :(isElite?Math.max(1,Math.round((d.max||1)*1.6)) :(d.max||1))
};
})
:(()=>{
const _mMin={1:1,2:2,3:6,4:24,5:75,6:260,7:780,8:2400,9:7200}[entityRank]||1;
const _mMax={1:2,2:5,3:12,4:48,5:150,6:520,7:1550,8:4800,9:14500}[entityRank]||2;
const _eMin={1:2,2:6,3:15,4:60,5:190,6:680,7:2000,8:6400,9:19000}[entityRank]||2;
const _eMax={1:4,2:12,3:30,4:120,5:380,6:1350,7:4000,8:12500,9:38000}[entityRank]||4;
const _bMin={1:4,2:14,3:38,4:180,5:650,6:2400,7:7800,8:25000,9:85000}[entityRank]||4;
const _bMax={1:8,2:26,3:72,4:360,5:1250,6:4600,7:14500,8:48000,9:160000}[entityRank]||8;
const _list=[
{
itemId:"primeval_stone",
chance:isStageBoss?1.0 :(isElite?Math.min(0.85,0.52 + entityRank*0.035) :Math.min(0.55,0.24 + entityRank*0.03)),
min:isStageBoss?_bMin :(isElite?_eMin :_mMin),
max:isStageBoss?_bMax :(isElite?_eMax :_mMax)
},
{
itemId:"ration_meat",
chance:isStageBoss?0.50 :0.18,
min:1,
max:1
}
];
if (entityRank>=6&&(isStageBoss||isElite)) {
const _iMin=isStageBoss?({6:3,7:7,8:16,9:38}[entityRank]||3) :({6:1,7:2,8:4,9:8}[entityRank]||1);
const _iMax=isStageBoss?({6:6,7:14,8:30,9:72}[entityRank]||6) :({6:2,7:4,8:8,9:16}[entityRank]||2);
_list.push({itemId:"immortal_stone",chance:isStageBoss?1.0 :0.62,min:_iMin,max:_iMax});
}
return _list;
})(),
aiState:isStageBoss?"chase" :"patrol",
patrolTargetX:x,
patrolTargetY:y,
patrolTimer:1.5 + Math.random()*3,
attackCooldown:0,
guSkillCooldown:1.0,
defGuCooldown:3.0,
moveGuCooldown:2.5,
healGuCooldown:5.0,
killerMoveCooldown:isVenerableBoss?1.4 :4.5,
dashSkillCooldown:4.0,
slowTimer:0,
slowFactor:1.0,
calledAllies:false,
isHostile:true,
isDead:false,
respawnTimer:9999
};
this.enemies.beasts.push(entity);
return entity;
}
_hookEnemyDeathForStageProgression() {
const origHandleDeath=this.enemies._handleEntityDeath.bind(this.enemies);
this.enemies._handleEntityDeath=(target,player,combatSystem)=>{
origHandleDeath(target,player,combatSystem);
if (this.currentScreen!=="battle"|| !this.activeStage) return;
if (this.activeStage.isTrainingMap||target.isTrainingCustom) {
this.activeStage.kills=(this.activeStage.kills||0) + 1;
if (this.ui) this.ui.updateBattleHUD();
return;
}
if (this.bountySystem&&(target.isBountyTarget||target.isAmbushEnforcer)) {
this.bountySystem.onEntityKilled(target);
this.ui.updateBattleHUD();
return;
}
const st=this.activeStage;
if (target.isStageBoss) {
st.bossesRemaining=Math.max(0,(st.bossesRemaining||1) - 1);
if (st.bossesRemaining<=0) {
st.bossDefeated=true;
this._completeActiveStage();
} else {
const survivingBosses=(this.enemies.beasts||[]).filter(b=>b.isStageBoss&& !b.isDead);
if (target.isVenerable) {
for (const surv of survivingBosses) {
surv.enraged=true;
surv.hp=Math.min(surv.maxHp,surv.hp + Math.round(surv.maxHp*0.30));
surv.shieldHp=Math.round(surv.maxHp*0.35);
surv.maxShieldHp=surv.shieldHp;
this.combat.spawnFloatingText(
surv.x,
surv.y - 46,
`👑 THÔN PHỆ ĐẠO NGÂN — CUỒNG BẠO CỰC HẠN!`,
"#ff3b30"
);
}
this.combat.spawnFloatingText(
this.player.x,
this.player.y - 42,
`🔥 Đã đánh bại ${target.name}! Tôn Giả còn lại hóa Cuồng Bạo!`,
"#ffd700"
);
this.ui.addLog(
`🔥 Ngươi đã đánh bại 【${target.name}】! Nhưng vị Tôn Giả còn lại vừa thôn phệ đạo ngân Hỗn Độn, khôi phục 30% Sinh Mệnh + 35% Hộ Thuẫn và tiến vào trạng thái CUỒNG BẠO CỰC HẠN!`,
"danger"
);
} else {
this.combat.spawnFloatingText(
this.player.x,
this.player.y - 40,
`⚔️ Đã trảm sát ${target.name}! Còn ${st.bossesRemaining} Thủ Lĩnh!`,
"#ffd700"
);
this.ui.addLog(
`⚔️ Đã đánh bại Thủ Lĩnh 【${target.name}】! Còn lại ${st.bossesRemaining} Thủ Lĩnh trên chiến trường (${survivingBosses.map(b=>b.name).join(", ")})!`,
"combat"
);
}
this.ui.updateBattleHUD();
}
return;
}
if (target.entityType!=="beast") {
this.ui.updateBattleHUD();
return;
}
if (st.isSpecialResourceStage||st.noBoss) {
st.kills +=1;
const mult=target.isElite?2 :1;
if (st.mobMeritReward) {
this.player.meritPoints=(this.player.meritPoints||0) + (st.mobMeritReward*mult);
}
if (st.mobHumanQiReward) {
this.aperture.humanQi +=(st.mobHumanQiReward*mult);
} else if (st.mobHumanQiChance&&Math.random()<=st.mobHumanQiChance*mult) {
this.aperture.humanQi +=1;
}
if (st.kills % 10===0) {
this.combat.spawnFloatingText(
this.player.x,
this.player.y - 36,
`🌾 Đã farm ${st.kills} quái! (Tự động lưu)`,
"#7ef7c4"
);
this.autoSaveNow("farm_milestone");
}
this.ui.updateBattleHUD();
return;
}
if (this.questManager) {
this.questManager.recordEvent("kill_any",target.typeId||"mob",1);
}
st.kills +=target.isElite?2 :1;
if (this.player&&this.player.kills>0&&this.player.kills % 25===0&&typeof this.player.grantPermanentPureStats==="function") {
this.player.grantPermanentPureStats({hp:4,atk:1});
if (this.combat) this.combat.spawnFloatingText(this.player.x,this.player.y - 44,"💪 Bách Chiến Tôi Thân (+4 HP Thuần, +1 ST Thuần)!","#ffd700");
if (this.ui) this.ui.addLog(`💪 [Bách Chiến Tôi Thân — ${this.player.kills} Trảm] Nhục thân tôi luyện trong thực chiến: +4 HP Thuần & +1 ST Thuần vĩnh viễn!`,"cultivation");
}
const isArenaDuel=Boolean(
this.stageManager&&
this.stageManager.activeMechanic&&
this.stageManager.activeMechanic.mode==="arena_duel"&&
!this.stageManager.mechanicCompleted
);
if (!isArenaDuel&& !st.bossSpawned&&st.kills>=st.targetKills) {
this.spawnStageBossNow();
}
this.ui.updateBattleHUD();
};
}
}
GameEngine._INTERNAL={SAVE_VERSION,_SM_KEYS,SAVE_KEY_PREFIX,BACKUP_KEY_PREFIX,AUTO_SAVE_KEY,AUTO_SAVE_BACKUP_KEY,MAX_SAVE_SLOTS,MARKET_RESET_INTERVAL_MS,_sanitizeSaveString,STAGE_CATALOG};
global.GameEngine=GameEngine;
})(window);

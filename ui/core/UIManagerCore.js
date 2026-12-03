(function (global) {
"use strict";
function escapeHtml(val) {
if (val===null||val===undefined) return "";
return String(val)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;")
.replace(/'/g,"&#39;");
}
function _clearEl(el) {
if (!el) return;
while (el.firstChild) el.removeChild(el.firstChild);
}
function _setEmptyHint(el,text,fullGrid=false) {
if (!el) return;
_clearEl(el);
const p=document.createElement("p");
p.className="empty-hint";
if (fullGrid) p.style.gridColumn="1/-1";
p.textContent=text;
el.appendChild(p);
}
function _setSubSpan(el,text) {
if (!el) return;
_clearEl(el);
const sp=document.createElement("span");
sp.className="sub-text";
sp.textContent=text;
el.appendChild(sp);
}
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
class UIManager {
constructor() {
this.game=null;
this.aperture=null;
this.player=null;
this.map=null;
this.guSystem=null;
this.combat=null;
this.enemies=null;
this.activeHubTab="tab-maps";
this.currentMapRankFilter="all";
this.mapsUnlockedOnly=false;
this.currentGuFilter="all";
this.guSearchQuery="";
this.guSortBy="rank_desc";
this.currentRefinementSubtab="furnace";
this.currentRecipeFilter="all";
this.refineTechniqueId="fire_method";
this.refineCatalystId="none";
this.refineProtectGu=false;
this.currentInventoryFilter="all";
this.currentMarketTab="caravan";
this.marketInStockOnly=false;
this.selectedGuInstanceId=null;
this.selectedSuppressorGuId="auto";
this.selectedInventoryItemId=null;
this.refinementSlots=[null,null,null];
this.keybindMode="hybrid";
this.activeInteractingNpc=null;
this.dom={};
this.inventoryUI=global.InventoryUI?new global.InventoryUI(this) :null;
this.guUI=global.GuUI?new global.GuUI(this) :null;
this.guRoleUI=global.GuRoleUI?new global.GuRoleUI(this) :null;
this.battleUI=global.BattleUI?new global.BattleUI(this) :null;
this.saveUI=global.SaveUI?new global.SaveUI(this) :null;
}
init(systems) {
this.game=systems.game||null;
this.aperture=systems.aperture||null;
this.player=systems.player||null;
this.map=systems.map||null;
this.guSystem=systems.guSystem||null;
this.combat=systems.combat||null;
this.enemies=systems.enemies||null;
this._cacheDomElements();
this._bindCreationScreenEvents();
this._bindHubNavigationEvents();
this._bindHubFeatureEvents();
this._bindBattleScreenEvents();
this._bindFileImportExportEvents();
this.updateKeybindLabels();
this.renderCreationSkinPreview();
}
_cacheDomElements() {
const $=(id)=>document.getElementById(id);
this.dom={
saveFileInput:$("save-file-input"),
creationScreen:$("character-creation-screen"),
hubScreen:$("hub-screen"),
battleScreen:$("battle-screen"),
stepForm:$("creation-step-form"),
stepRitual:$("creation-step-ritual"),
inputName:$("player-name"),
selectRegion:$("region-select"),
selectSkin:$("skin-select"),
creationSkinCanvas:$("creationSkinPreviewCanvas"),
skinDescText:$("skin-description-text"),
selectOrigin:$("faction-origin-select"),
originDescBox:$("origin-description-box"),
btnImportFileStart:$("btn-import-file-start"),
btnStartRitual:$("btn-start-ritual"),
btnLoadExisting:$("btn-load-existing"),
ritualCanvas:$("ritualCanvas"),
ritualStepBadge:$("ritual-step-indicator"),
ritualLog:$("ritual-narrative-log"),
aptitudeResultBox:$("aptitude-result-box"),
resAptitudeGrade:$("result-aptitude-grade"),
resSeaCap:$("result-sea-capacity"),
resRegenRate:$("result-regen-rate"),
resInitialRealm:$("result-initial-realm"),
resVitalGu:$("result-vital-gu"),
btnNextRitual:$("btn-next-ritual-step"),
btnEnterHub:$("btn-enter-hub"),
hubAvatar:$("hub-avatar-icon"),
hubTopAvatarCanvas:$("hubTopAvatarCanvas"),
hubName:$("hub-player-name"),
hubRegionBadge:$("hub-region-badge"),
hubFactionBadge:$("hub-faction-badge"),
hubAptitudeBadge:$("hub-aptitude-badge"),
hubRealmName:$("hub-realm-name"),
hubWallType:$("hub-wall-type"),
hubCultivateFill:$("hub-cultivate-fill"),
hubCultivateText:$("hub-cultivate-text"),
hubPressureText:$("hub-pressure-text"),
hubEssenceTitle:$("hub-essence-title"),
hubEssenceText:$("hub-essence-text"),
hubEssenceCapMarker:$("hub-essence-cap-marker"),
hubEssenceFill:$("hub-essence-fill"),
hubHpText:$("hub-hp-text"),
hubMentalText:$("hub-mental-text"),
hubStonesCount:$("hub-stones-count"),
hubMeritCount:$("hub-merit-count"),
hubHumanQiCount:$("hub-human-qi-count"),
hubImmortalStonesCount:$("hub-immortal-stones-count"),
worldLog:$("world-log-content"),
btnClearLog:$("btn-clear-log"),
mapRankFilter:$("map-rank-filter"),
stageMapsGrid:$("stage-maps-grid"),
apertureCanvas:$("apertureVisualCanvas"),
apTypeText:$("ap-type-text"),
apRealmText:$("ap-realm-text"),
apWallText:$("ap-wall-text"),
apEssenceName:$("ap-essence-name"),
apVitalGuName:$("ap-vital-gu-name"),
btnHubCultivate:$("btn-hub-cultivate"),
btnHubAbsorbStone:$("btn-hub-absorb-stone"),
btnHubUseRelic:$("btn-hub-use-relic"),
btnHubBreakthrough:$("btn-hub-breakthrough"),
btnHubAscend:$("btn-hub-ascend"),
hubSkinCanvas:$("hubSkinPreviewCanvas"),
hubSkinSelect:$("hub-skin-select"),
hubSkinDesc:$("hub-skin-desc"),
statHp:$("stat-hp"),
statVShield:$("stat-vshield"),
statAtk:$("stat-atk"),
statDef:$("stat-def"),
statSpd:$("stat-spd"),
statMental:$("stat-mental"),
statAlignment:$("stat-alignment"),
immortalApertureCanvas:$("immortalApertureCanvas"),
btnCollectApertureYield:$("btn-collect-aperture-yield"),
btnTriggerTribulation:$("btn-trigger-tribulation"),
guFilterTabs:$("gu-filter-tabs"),
hubEquippedGuBar:$("hub-equipped-gu-bar"),
guStorageGrid:$("gu-storage-grid"),
guDetailBox:$("gu-detail-box"),
refineSlot1:$("refine-slot-1"),
refineSlot2:$("refine-slot-2"),
refineSlot3:$("refine-slot-3"),
refinePreview:$("refinement-recipe-preview"),
btnExecuteRefine:$("btn-execute-refinement"),
btnClearRefine:$("btn-clear-refinement"),
btnStudyRemnant:$("btn-study-remnant-recipe"),
knownRecipesList:$("known-recipes-list"),
killerCoreSelect:$("killer-core-select"),
killerSub1Select:$("killer-sub1-select"),
killerSub2Select:$("killer-sub2-select"),
killerSub3Select:$("killer-sub3-select"),
killerSub4Select:$("killer-sub4-select"),
killerSub5Select:$("killer-sub5-select"),
killerCustomName:$("killer-custom-name"),
btnSuggestKiller:$("btn-suggest-killer-move"),
btnClearKillerSlots:$("btn-clear-killer-slots"),
killerBlueprintDetails:$("killer-blueprint-details"),
deduceName:$("deduce-name"),
deduceType:$("deduce-type"),
deduceCost:$("deduce-cost"),
deduceDesc:$("deduce-desc"),
btnDeduceKiller:$("btn-deduce-killer-move"),
savedKillerList:$("saved-killer-moves-list"),
daoMarksList:$("dao-marks-list"),
dreamRealmList:$("dream-realm-list"),
inventoryGrid:$("inventory-grid"),
inventoryDetailBox:$("inventory-detail-box"),
marketSubtabs:$("market-subtabs"),
marketContent:$("market-content-container"),
questList:$("quest-list-container"),
clanTreasury:$("clan-treasury-container"),
inheritanceList:$("inheritance-list-container"),
saveSlotsContainer:$("save-slots-container"),
btnExportSaveFile:$("btn-export-save-file"),
btnImportSaveFile:$("btn-import-save-file"),
btnResetSaves:$("btn-reset-all-saves"),
keybindSelect:$("keybind-mode-select"),
battlePlayerName:$("battle-player-name"),
battleRealmBadge:$("battle-realm-badge"),
battleHpText:$("battle-hp-text"),
battleHpFill:$("battle-hp-fill"),
battleVShieldText:$("battle-vshield-text"),
battleVShieldFill:$("battle-vshield-fill"),
battleEssenceName:$("battle-essence-name"),
battleEssenceText:$("battle-essence-text"),
battleEssenceCapMarker:$("battle-essence-cap-marker"),
battleEssenceFill:$("battle-essence-fill"),
battleActiveBuffs:$("battle-active-buffs"),
battleStageTitle:$("battle-stage-title"),
battleStageObjective:$("battle-stage-objective"),
battleStageProgressFill:$("battle-stage-progress-fill"),
btnRetreatToHub:$("btn-retreat-to-hub"),
interactionPrompt:$("interaction-prompt"),
guQuickbar:$("gu-quickbar"),
killerQuickbar:$("killer-quickbar"),
btnBattleUseStone:$("btn-battle-use-stone"),
btnBattleUseHerb:$("btn-battle-use-herb"),
stageVictoryModal:$("stage-victory-modal"),
stageResultTitle:$("stage-result-title"),
stageRewardSummary:$("stage-reward-summary"),
btnReplayStage:$("btn-replay-stage"),
btnVictoryReturnHub:$("btn-victory-return-hub"),
npcInteractionModal:$("npc-interaction-modal"),
npcModalTitle:$("npc-modal-title"),
npcModalBody:$("npc-modal-body"),
hubAutoSaveStatus:$("hub-autosave-status"),
settingsAutoSaveInfo:$("settings-autosave-info"),
btnManualAutoSaveNow:$("btn-manual-autosave-now"),
battlePressureWarning:$("battle-pressure-warning"),
battlePressureVal:$("battle-pressure-val"),
btnZoomOut:$("btn-zoom-out"),
btnZoomReset:$("btn-zoom-reset"),
btnZoomIn:$("btn-zoom-in"),
battleDefeatModal:$("battle-defeat-modal"),
battleDefeatSummary:$("battle-defeat-summary"),
btnDefeatRespawnHub:$("btn-defeat-respawn-hub"),
permadeathModal:$("permadeath-modal"),
permadeathSummary:$("permadeath-summary"),
btnPermadeathNewLife:$("btn-permadeath-new-life"),
tenExtremeSurvivalBox:$("ten-extreme-survival-box"),
tenExtremeStatusLine:$("ten-extreme-status-line"),
btnUseYinYangGu:$("btn-use-yinyang-gu"),
btnUseStoneApGu:$("btn-use-stone-ap-gu"),
btnUseFreezeApGu:$("btn-use-freeze-ap-gu"),
venerableAscensionBox:$("venerable-ascension-box"),
venerableChecklist:$("venerable-checklist"),
btnBreakDaoBlockade:$("btn-break-dao-blockade"),
btnAscendVenerable:$("btn-ascend-venerable"),
daoLordPanelBox:$("dao-lord-panel-box"),
daoLordTitle:$("dao-lord-title"),
daoLordStats:$("dao-lord-stats"),
btnRefineNaturalDao:$("btn-refine-natural-dao"),
marketCycleNum:$("market-cycle-num"),
marketResetCountdown:$("market-reset-countdown"),
treasuryResetCountdown:$("treasury-reset-countdown"),
toastStack:$("toast-notification-stack"),
btnQuickEnterHighest:$("btn-quick-enter-highest-stage"),
chkMapsUnlockedOnly:$("chk-maps-unlocked-only"),
btnHubCultivateX5:$("btn-hub-cultivate-x5"),
btnHubAutoMeditate:$("btn-hub-auto-meditate"),
btnHubAbsorbFull:$("btn-hub-absorb-full"),
btnHubQuickHeal:$("btn-hub-quick-heal"),
guSearchInput:$("gu-search-input"),
guSortSelect:$("gu-sort-select"),
btnGuFeedAll:$("btn-gu-feed-all"),
btnGuAutoEquip:$("btn-gu-auto-equip"),
refinementSubtabs:$("refinement-subtabs"),
refineMasteryTitle:$("refine-mastery-title"),
refineMasteryDesc:$("refine-mastery-desc"),
refinePityBadge:$("refine-pity-badge"),
refinePanelFurnace:$("refine-panel-furnace"),
refinePanelSynthesis:$("refine-panel-synthesis"),
refinePanelSalvage:$("refine-panel-salvage"),
refinePanelFusion:$("refine-panel-fusion"),
refineTechniqueSelect:$("refine-technique-select"),
refineTechniqueDesc:$("refine-technique-desc"),
refineCatalystSelect:$("refine-catalyst-select"),
chkRefineProtectGu:$("chk-refine-protect-gu"),
refineQuickPickerGu:$("refine-quick-picker-gu"),
refineQuickPickerItems:$("refine-quick-picker-items"),
recipeFilterTabs:$("recipe-filter-tabs"),
materialSynthesisGrid:$("material-synthesis-grid"),
salvageGuList:$("salvage-gu-list"),
btnSalvageDuplicates:$("btn-salvage-duplicates"),
wildGuRefineList:$("wild-gu-refine-list"),
inventoryFilterTabs:$("inventory-filter-tabs"),
chkMarketInStockOnly:$("chk-market-instock-only"),
apLiquorWormStatus:$("ap-liquor-worm-status"),
daoMarksRealmBanner:$("dao-marks-realm-banner"),
immortalYieldPreview:$("immortal-yield-preview"),
btnLoadAutoSaveNow:$("btn-load-autosave-now"),
btnCreateNewCharSafe:$("btn-create-new-char-safe")
};
}
_bindCreationScreenEvents() {
const d=this.dom;
const updateOriginPreview=()=>{
const origin=d.selectOrigin?d.selectOrigin.value :"righteous_clan";
const region=d.selectRegion?d.selectRegion.value :"nam_cuong";
const desc=global.PlayerManager.getOriginDescription(origin,region);
if (d.originDescBox) {
_clearEl(d.originDescBox);
const p=document.createElement("p");
const st=document.createElement("strong");
st.textContent="Bối cảnh khởi đầu: ";
p.appendChild(st);
p.appendChild(document.createTextNode(desc));
d.originDescBox.appendChild(p);
}
};
if (d.selectOrigin) d.selectOrigin.addEventListener("change",updateOriginPreview);
if (d.selectRegion) d.selectRegion.addEventListener("change",updateOriginPreview);
if (d.selectSkin) {
d.selectSkin.addEventListener("change",()=>{
this.renderCreationSkinPreview();
const skinInfo=global.PlayerManager.getSkinInfo(d.selectSkin.value);
const allSkinNames=Object.values(global.PlayerManager.CHARACTER_SKINS).map(s=>s.name);
if (d.inputName&&(!d.inputName.value.trim()||allSkinNames.includes(d.inputName.value.trim()))) {
d.inputName.value=skinInfo.name;
}
});
}
if (d.btnStartRitual) {
d.btnStartRitual.addEventListener("click",()=>{
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.requestAutoFullscreenOnEntry==="function") global.vanCoMobileControls.requestAutoFullscreenOnEntry();
const origin=d.selectOrigin?d.selectOrigin.value :"righteous_clan";
const stepData=this.aperture.startAwakeningRitual(origin);
d.stepForm.classList.add("hidden");
d.stepRitual.classList.remove("hidden");
d.aptitudeResultBox.classList.add("hidden");
d.btnNextRitual.classList.remove("hidden");
d.btnEnterHub.classList.add("hidden");
_clearEl(d.ritualLog);
this._renderRitualStepInfo(stepData);
});
}
if (d.btnLoadExisting) {
d.btnLoadExisting.addEventListener("click",()=>{
if (this.game&&typeof this.game.loadAnyExistingSave==="function") {
const ok=this.game.loadAnyExistingSave();
if (!ok) {
const sum=this.game.getAutoSaveSummary?this.game.getAutoSaveSummary() :null;
if (sum&&sum.isPermadead) {
alert("💀 Nhân vật trong bản lưu trình duyệt đã BẠO TẠC KHÔNG KHIẾU CHẾT HẲN! Không thể tiếp tục file lưu này, hãy khởi tạo Cổ Sư mới.");
} else {
alert("Chưa có dữ liệu lưu trữ khả dụng trên trình duyệt! Bạn có thể dùng nút 'Nhập File Lưu (.json)' hoặc tiến hành Khai Khiếu.");
}
}
}
});
}
if (d.btnNextRitual) {
d.btnNextRitual.addEventListener("click",()=>{
const stepData=this.aperture.advanceRitualStep();
this._renderRitualStepInfo(stepData);
});
}
if (d.btnEnterHub) {
d.btnEnterHub.addEventListener("click",()=>{
const name=d.inputName?d.inputName.value :"Cổ Nguyệt Phương Nguyên";
const origin=d.selectOrigin?d.selectOrigin.value :"righteous_clan";
const region=d.selectRegion?d.selectRegion.value :"nam_cuong";
const skinKey=d.selectSkin?d.selectSkin.value :"phuong_nguyen";
if (this.game&&typeof this.game.startNewGameFromRitual==="function") {
this.game.startNewGameFromRitual(name,origin,region,skinKey);
}
this.showScreen("hub");
});
}
}
renderCreationSkinPreview() {
const d=this.dom;
if (!d.selectSkin|| !global.PlayerManager) return;
const skinKey=d.selectSkin.value;
const skinInfo=global.PlayerManager.getSkinInfo(skinKey);
if (d.skinDescText&&skinInfo) {
d.skinDescText.textContent=`[${skinInfo.title}] ${skinInfo.desc}`;
}
if (d.creationSkinCanvas) {
global.PlayerManager.renderSkinPreview(d.creationSkinCanvas.getContext("2d"),skinKey);
}
}
_renderRitualStepInfo(stepData) {
const d=this.dom;
if (!stepData) return;
d.ritualStepBadge.textContent=stepData.title;
const p=document.createElement("p");
const stepStrong=document.createElement("strong");
stepStrong.textContent=`[Bước ${stepData.step}] `;
p.appendChild(stepStrong);
p.appendChild(document.createTextNode(String(stepData.text||"")));
d.ritualLog.appendChild(p);
d.ritualLog.scrollTop=d.ritualLog.scrollHeight;
if (stepData.step>=6&&stepData.aptitudeResult) {
const apt=stepData.aptitudeResult;
const vital=stepData.vitalGuResult;
d.aptitudeResultBox.classList.remove("hidden");
d.resAptitudeGrade.textContent=apt.gradeName;
d.resSeaCap.textContent=`${apt.maxSeaPercent}% Biển Nguyên`;
d.resRegenRate.textContent=`+${apt.baseRegen}% / giây`;
d.resInitialRealm.textContent="Nhất Chuyển Sơ Giai (Thanh Đồng Chân Nguyên)";
d.resVitalGu.textContent=vital?vital.name :"Nguyệt Quang Cổ Nhất Chuyển";
}
if (stepData.isFinished) {
d.btnNextRitual.classList.add("hidden");
d.btnEnterHub.classList.remove("hidden");
}
}
_bindFileImportExportEvents() {
const d=this.dom;
if (d.btnExportSaveFile) {
d.btnExportSaveFile.addEventListener("click",()=>{
if (this.game&&typeof this.game.exportSaveToFile==="function") {
this.game.exportSaveToFile();
}
});
}
const triggerFileDialog=()=>{
if (d.saveFileInput) {
d.saveFileInput.value="";
d.saveFileInput.click();
}
};
if (d.btnImportFileStart) {
d.btnImportFileStart.addEventListener("click",triggerFileDialog);
}
if (d.btnImportSaveFile) {
d.btnImportSaveFile.addEventListener("click",triggerFileDialog);
}
if (d.saveFileInput) {
d.saveFileInput.addEventListener("change",(e)=>{
const file=e.target.files&&e.target.files[0];
if (file&&this.game&&typeof this.game.importSaveFromFile==="function") {
this.game.importSaveFromFile(file);
}
});
}
}
showScreen(screenName) {
const d=this.dom;
d.creationScreen.classList.toggle("active",screenName==="creation");
d.hubScreen.classList.toggle("active",screenName==="hub");
if (screenName==="hub"&&this._logNeedsScroll&&d.worldLog) {this._logNeedsScroll=false;d.worldLog.scrollTop=d.worldLog.scrollHeight;}
d.battleScreen.classList.toggle("active",screenName==="battle");
const tkScr=document.getElementById("tk-world-screen");
if (tkScr) tkScr.classList.toggle("active",screenName==="tk_story");
if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") global.vanCoSettings.syncBgmForScreen(screenName);
if (screenName!=="battle") {
this.closeNpcInteractionModal();
}
if (screenName==="hub") {
this.updateHUD();
this.renderActiveHubTab();
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.syncHubState==="function") global.vanCoMobileControls.syncHubState();
} else if (screenName==="battle") {
this.updateBattleHUD();
}
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.onScreenChange==="function") {
global.vanCoMobileControls.onScreenChange(screenName);
}
}
switchToGameScreen() {
this.showScreen("hub");
}
_bindHubNavigationEvents() {
const navBtns=document.querySelectorAll(".hub-sidebar .nav-btn[data-tab]");
navBtns.forEach(btn=>{
btn.addEventListener("click",()=>{
const tabId=btn.getAttribute("data-tab");
this.switchHubTab(tabId);
});
});
const btnStorySidebar=document.getElementById("btn-sidebar-three-kings");
if (btnStorySidebar) {
btnStorySidebar.addEventListener("click",()=>{
if (!this.game|| !this.game.threeKingsStory) return;
const pRank=(this.aperture&&this.aperture.rank)?this.aperture.rank :1;
if (pRank<4) {
const rName=(global.GuSystem&&global.GuSystem.getRankName)?global.GuSystem.getRankName(pRank) :`${pRank} Chuyển`;
this.addLog(`🔒 【Tam Vương Truyền Thừa】 chỉ mở khóa tại Tứ Chuyển (4 Chuyển)! Hiện tại: ${rName}.`,"warning");
this.game.threeKingsStory.openPreviewModal();
return;
}
this.game.threeKingsStory.open();
});
}
if (this.dom.hubAvatar) {
this.dom.hubAvatar.addEventListener("click",()=>{
this.switchHubTab("tab-aperture");
});
}
const btnGuideHub=document.getElementById("btn-open-guide-hub");
if (btnGuideHub) {
btnGuideHub.addEventListener("click",()=>{
if (global.GuideAndOnboardingUI) global.GuideAndOnboardingUI.openGuideModal("guide");
});
}
if (this.dom.btnClearLog) {
this.dom.btnClearLog.addEventListener("click",()=>{
_clearEl(this.dom.worldLog);
this.addLog("Đã làm sạch Thiên Cơ Nhật Ký.","system");
});
}
}
switchHubTab(tabId) {
if (this.activeHubTab!==tabId&&global.vanCoSfx) global.vanCoSfx.play("tab");
this.activeHubTab=tabId;
document.querySelectorAll(".hub-sidebar .nav-btn").forEach(btn=>{
btn.classList.toggle("active",btn.getAttribute("data-tab")===tabId);
});
document.querySelectorAll(".hub-tab-panel").forEach(panel=>{
const isTarget=panel.id===tabId;
panel.classList.toggle("active",isTarget);
panel.classList.toggle("hidden",!isTarget);
});
const contentArea=document.querySelector(".hub-content-area");
if (contentArea) contentArea.scrollTop=0;
this.renderActiveHubTab();
}
renderActiveHubTab() {
this.updateHubTopbar();
switch (this.activeHubTab) {
case "tab-maps":
this.renderMapsTab();
break;
case "tab-reverse-flow":
this.renderReverseFlowTab();
break;
case "tab-five-regions":
this.renderFiveRegionsTab();
break;
case "tab-character":
this.renderCharacterTab();
break;
case "tab-aperture":
this.renderApertureTab();
break;
case "tab-blessed-land":
this.renderBlessedLandTab();
break;
case "tab-gu-storage":
this.renderGuStorageTab();
break;
case "tab-gu-roles":
this.renderGuRolesTab();
break;
case "tab-beast-army":
this.renderBeastArmyTab();
break;
case "tab-gu-house":
this.renderGuHouseTab();
break;
case "tab-refinement":
this.renderRefinementTab();
break;
case "tab-killer-moves":
this.renderKillerMovesTab();
break;
case "tab-dao-attainment":
this.renderDaoAttainmentTab();
break;
case "tab-inventory":
this.renderInventoryTab();
break;
case "tab-market":
this.renderMarketTab();
break;
case "tab-faction":
this.renderFactionTab();
break;
case "tab-codex":
this.renderCodexTab();
break;
case "tab-settings":
this.renderSettingsTab();
break;
}
}
showToast(message,category="system") {
if (global.vanCoSettings&& !global.vanCoSettings.get("showToasts")) return;
const stack=this.dom.toastStack;
if (!stack|| !message) return;
const toast=document.createElement("div");
toast.className=`toast-item ${category}`;
toast.textContent=message.length>140?message.slice(0,137) + "..." :message;
stack.appendChild(toast);
while (stack.children.length>3) {
stack.removeChild(stack.firstChild);
}
setTimeout(()=>{
toast.classList.add("fade-out");
setTimeout(()=>{
if (toast.parentNode) toast.parentNode.removeChild(toast);
},260);
},3000);
}
addLog(message,category="system") {
if (this.dom.worldLog) {
const entry=document.createElement("div");
entry.className=`log-entry ${category}`;
entry.textContent=message;
this.dom.worldLog.appendChild(entry);
while (this.dom.worldLog.children.length>70) {
this.dom.worldLog.removeChild(this.dom.worldLog.firstChild);
}
if (!this.game||this.game.currentScreen==="hub") {
this.dom.worldLog.scrollTop=this.dom.worldLog.scrollHeight;
} else {
this._logNeedsScroll=true;
}
}
if (
this.game&&
this.game.currentScreen==="hub"&&
(category==="loot"||category==="cultivation"||category==="warning"||category==="danger")
) {
this.showToast(message,category);
}
}
updateHUD() {
this.updateHubTopbar();
if (this.game&&this.game.currentScreen==="battle") {
this.updateBattleHUD();
}
}
updateHubTopbar() {
if (!this.player|| !this.aperture) return;
const d=this.dom;
const pl=this.player;
const ap=this.aperture;
if (d.hubTopAvatarCanvas&&global.PlayerManager&&this._lastTopbarSkinId!==pl.skinId) {
this._lastTopbarSkinId=pl.skinId;
global.PlayerManager.renderSkinPreview(d.hubTopAvatarCanvas.getContext("2d"),pl.skinId);
}
d.hubName.textContent=pl.name;
d.hubRegionBadge.textContent=pl.getRegionName?pl.getRegionName() :"Nam Cương";
d.hubFactionBadge.textContent=pl.getFactionOriginName?pl.getFactionOriginName() :"Chính Đạo Gia Tộc";
d.hubAptitudeBadge.textContent=`${ap.aptitude.gradeName} (${ap.aptitude.maxSeaPercent}%)`;
const _isPseudoTop=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
d.hubRealmName.textContent=ap.getRealmDisplayName();
d.hubRealmName.style.color=_isPseudoTop?"#00e5ff" :(ap.rank>=9?"#ffd700" :"#5cc995");
d.hubWallType.textContent=ap.isImmortal
?`${ap.immortalAperture.gradeName}`
:`Khiếu bích: ${ap.getApertureWallName()}`;
if (!ap.isImmortal) {
const wallPct=Math.min(100,(ap.wallProgress / Math.max(1,ap.maxWallProgress))*100);
d.hubCultivateFill.style.width=`${wallPct}%`;
d.hubCultivateText.textContent=`${Math.floor(ap.wallProgress)} / ${ap.maxWallProgress}`;
const pVal=Number(ap.wallPressure.toFixed(1));
if (ap.aptitude&&ap.aptitude.physique) {
if (ap.tenExtremeSealed) {
d.hubPressureText.textContent="☯️ 0% (Đã Phong Ấn Âm Dương 90%)";
d.hubPressureText.style.color="#5cc995";
} else if ((ap.pressureFreezeTimer||0)>0) {
d.hubPressureText.textContent=`⏳ ${pVal.toFixed(1)}% (Đóng băng ${Math.ceil(ap.pressureFreezeTimer)}s)`;
d.hubPressureText.style.color="#67b7d1";
} else {
d.hubPressureText.textContent=pVal>=80?`🚨 ${pVal.toFixed(1)}% (SẮP BẠO TẠC!)` :`⚠️ ${pVal.toFixed(1)}% (+1%/45s)`;
d.hubPressureText.style.color=pVal>=80?"#ff3b30" :(pVal>=55?"#ff9f43" :"#ffd700");
}
} else {
d.hubPressureText.textContent=`${pVal}%`;
d.hubPressureText.style.color="";
}
const curEss=Number(ap.currentEssence.toFixed(1));
const maxCap=ap.aptitude.maxSeaPercent;
d.hubEssenceTitle.textContent=ap.getEssenceQualityName();
d.hubEssenceText.textContent=`${curEss}% / ${maxCap}%`;
d.hubEssenceCapMarker.style.left=`${maxCap}%`;
d.hubEssenceCapMarker.classList.remove("hidden");
d.hubEssenceFill.className=`progress-fill ${ap.getEssenceCssClass()}`;
d.hubEssenceFill.style.width=`${curEss}%`;
} else {
const isPseudo=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
if (isPseudo) {
const mPassed=ap.immortalAperture.myriadTribulationsPassed||0;
const tribPct=Math.min(100,(mPassed / 3)*100);
d.hubCultivateFill.style.width=`${tribPct}%`;
d.hubCultivateText.textContent=`Vạn Kiếp: ${mPassed} / 3 | Đạo Ngân: ${Math.floor(pl.daoMarks[pl.mainPath]||0).toLocaleString("vi-VN")}/300.000`;
d.hubPressureText.textContent=ap.daoBlockadeBroken?"✅ Đã Phá Phong Tỏa Thiên Đạo" :"🔒 Chưa Phá Phong Tỏa Thiên Đạo";
d.hubPressureText.style.color=ap.daoBlockadeBroken?"#5cc995" :"#ff9f43";
} else {
const passed=ap.immortalAperture.subStageTribulationsPassed||0;
const req=ap.immortalAperture.subStageTribulationsRequired||
(ap.getManualTribulationRequirements?ap.getManualTribulationRequirements().tribulationsNeededForNextStage :8);
const tribPct=Math.min(100,(passed / Math.max(1,req))*100);
d.hubCultivateFill.style.width=`${tribPct}%`;
d.hubCultivateText.textContent=`${passed} / ${req} Tai Kiếp (Tổng: ${ap.immortalAperture.heavenlyTribulationsPassed})`;
d.hubPressureText.textContent=ap.daoLordPath
?`👑 Đạo Chủ ${ap.daoLordPath}`
:`Kiếp tự nhiên: ${Math.ceil(ap.immortalAperture.calamityCountdownDays)} ngày`;
d.hubPressureText.style.color=ap.daoLordPath?"#ffd700" :"";
}
const immRegen=typeof ap.getImmortalEssenceRegenPerSec==="function"?ap.getImmortalEssenceRegenPerSec() :0;
d.hubEssenceTitle.textContent=`${ap.getEssenceQualityName()} (+${immRegen.toFixed(2)}/s)`;
d.hubEssenceText.textContent=`${(ap.immortalEssence[ap.rank]||0).toFixed(2)} viên`;
d.hubEssenceCapMarker.classList.add("hidden");
d.hubEssenceFill.className=`progress-fill ${ap.getEssenceCssClass()}`;
d.hubEssenceFill.style.width="100%";
}
d.hubHpText.textContent=pl.postDeathWounded?`${Math.ceil(pl.hp)}/${pl.maxHp} 🩸 (Bấm Tĩnh Dưỡng)` :`${Math.ceil(pl.hp)}/${pl.maxHp}`;
d.hubHpText.style.color=pl.postDeathWounded?"#ff4d4d" :"";
d.hubHpText.style.cursor=pl.postDeathWounded?"pointer" :"";
d.hubHpText.title=pl.postDeathWounded?"Vừa tử vong còn 1 HP — Bấm vào đây để Tĩnh Dưỡng hồi phục (hoặc dùng vật phẩm/Cổ trị liệu)" :"";
d.hubMentalText.textContent=`${Math.floor(pl.mental)}/${pl.maxMental}`;
d.hubStonesCount.textContent=pl.primevalStones;
d.hubMeritCount.textContent=pl.meritPoints||0;
d.hubHumanQiCount.textContent=Math.floor(ap.humanQi);
d.hubImmortalStonesCount.textContent=pl.immortalStones||0;
const tBadge=document.getElementById("hub-title-badge");
if (tBadge&&typeof pl.getEquippedTitle==="function") {
const eqT=pl.getEquippedTitle();
tBadge.textContent=eqT.name;
tBadge.style.borderColor=eqT.color||"#ffd700";
tBadge.style.color=eqT.color||"#ffd700";
}
const cBadge=document.getElementById("codex-sidebar-badge");
const qmRef=this.game&&this.game.questManager;
if (cBadge&&qmRef&&typeof qmRef.getReadyAchievementCount==="function") {
const rc=qmRef.getReadyAchievementCount();
cBadge.textContent=`+${rc}`;
cBadge.classList.toggle("hidden",rc<=0);
}
const isGrottoNow=Boolean(ap&&ap.isImmortal&&(ap.rank||1)>=8);
const blSbIcon=document.getElementById("bl-sidebar-icon");
const blSbTxt=document.getElementById("bl-sidebar-title-text");
const blSbSub=document.getElementById("bl-sidebar-sub");
if (blSbIcon) blSbIcon.textContent=isGrottoNow?"🌌" :"🏡";
if (blSbTxt) blSbTxt.textContent=isGrottoNow?"Động Thiên & Sinh Thái" :"Phúc Địa & Sinh Thái";
if (blSbSub) blSbSub.textContent=ap&&ap.isImmortal?(isGrottoNow?(ap.rank>=9?"Tiên Khiếu Cửu Chuyển (Chí Tôn Động Thiên)" :(_isPseudoTop?"Tiên Khiếu Á Tiên Tôn (Động Thiên)" :"Tiên Khiếu Bát Chuyển (Động Thiên)")) :"Tiên Khiếu Lục–Thất Chuyển (Phúc Địa)") :"Tiên Khiếu • Chỉ Cổ Tiên";
const apLandHead=document.getElementById("ap-immortal-land-heading");
if (apLandHead) {
apLandHead.textContent=ap&&ap.isImmortal
?(isGrottoNow?`🌌 Động Thiên (${ap.rank>=9?"Cửu Chuyển Chí Tôn Động Thiên" :(_isPseudoTop?"Á Tiên Tôn Động Thiên" :"Bát Chuyển Động Thiên")})` :`🏡 Phúc Địa (${ap.rank===7?"Thất Chuyển" :"Lục Chuyển"} Phúc Địa)`)
:"Phúc Địa / Động Thiên (6–7 Chuyển: Phúc Địa • 8–9 Chuyển: Động Thiên)";
}
const blTabHead=document.getElementById("bl-tab-main-heading");
if (blTabHead&&ap&&ap.isImmortal) {
blTabHead.textContent=isGrottoNow?"🌌 Xây Dựng & Phòng Thủ Động Thiên" :"🏡 Xây Dựng & Phòng Thủ Phúc Địa";
}
const sbTk=document.getElementById("btn-sidebar-three-kings");
if (sbTk) {
const tkUnlocked=Boolean(ap&&ap.rank>=4);
sbTk.classList.toggle("is-locked-story",!tkUnlocked);
const subSm=sbTk.querySelector("small");
if (subSm) subSm.textContent=tkUnlocked?"🔓 Đã mở (Tứ Chuyển+)" :"🔒 Mở khóa tại Tứ Chuyển (4C)";
}
const sbRf=document.getElementById("btn-sidebar-reverse-flow");
if (sbRf) {
const rfUnlocked=Boolean(ap&&ap.isImmortal&&(ap.rank||1)>=6);
sbRf.classList.toggle("is-locked-story",!rfUnlocked);
const rfSub=document.getElementById("rf-sidebar-sub");
if (rfSub) rfSub.textContent=rfUnlocked?"🔓 Đã mở (Lục Chuyển+ • Vô Tận)" :"🔒 Mở khóa tại Lục Chuyển (6C)";
}
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.syncHubState==="function") global.vanCoMobileControls.syncHubState();
}
}
UIManager._INTERNAL={escapeHtml,_clearEl,_setEmptyHint,_setSubSpan,CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES};
global.UIManager=UIManager;
})(window);

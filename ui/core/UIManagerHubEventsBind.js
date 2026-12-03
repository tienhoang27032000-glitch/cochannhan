(function (global) {
"use strict";
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan}=global.UIManager._helpers;
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
Object.assign(global.UIManager.prototype,{
_bindHubFeatureEvents() {
const d=this.dom;
if (d.mapRankFilter) {
const btns=d.mapRankFilter.querySelectorAll(".tab-btn");
btns.forEach(btn=>{
btn.addEventListener("click",()=>{
btns.forEach(b=>b.classList.remove("active"));
btn.classList.add("active");
this.currentMapRankFilter=btn.getAttribute("data-mfilter")||"all";
this.renderMapsTab();
});
});
}
if (d.chkMapsUnlockedOnly) {
d.chkMapsUnlockedOnly.addEventListener("change",()=>{
this.mapsUnlockedOnly=Boolean(d.chkMapsUnlockedOnly.checked);
this.renderMapsTab();
});
}
const mapSearchInp=document.getElementById("map-search-input");
if (mapSearchInp) {
mapSearchInp.addEventListener("input",()=>{
this.mapSearchQuery=(mapSearchInp.value||"").trim().toLowerCase();
this.renderMapsTab();
});
}
const bindTrainBtn=(el)=>{
if (!el||el.dataset.trainBound==="1") return;
el.dataset.trainBound="1";
el.addEventListener("click",()=>{
if (this.game&&this.game.trainingSandbox) this.game.trainingSandbox.enterTrainingArena();
});
};
bindTrainBtn(document.getElementById("btn-sidebar-training-map"));
bindTrainBtn(document.getElementById("btn-open-training-map-hub"));
if (d.btnQuickEnterHighest) {
d.btnQuickEnterHighest.addEventListener("click",()=>{
if (!this.game) return;
const mainStages=this.game.getStageCatalog()
.filter(s=> !s.isSpecialResourceStage&& !s.isStoryStage&&this.game.isStageUnlocked(s.id).unlocked);
if (mainStages.length===0) {
this.addLog("Chưa có Bản Đồ chính nào được mở khóa!","warning");
return;
}
const highest=mainStages[mainStages.length - 1];
this.game.enterStageBattle(highest.id);
});
}
if (d.hubSkinSelect) {
d.hubSkinSelect.addEventListener("change",()=>{
const newSkinKey=d.hubSkinSelect.value;
const skinObj=this.player.setSkin(newSkinKey);
if (skinObj) {
this.addLog(`🎭 Đã đổi diện mạo sang 【${skinObj.name} — ${skinObj.title}】!`,"system");
this.renderCharacterTab();
this.updateHubTopbar();
}
});
}
if (d.btnHubCultivate) {
d.btnHubCultivate.addEventListener("click",()=>{
const res=this.aperture.cultivateStep(5.0,1.0);
if (res.success) {
const tag=res.hasLiquorWorm?"🍶 [Tửu Trùng Phụ Trợ] " :"🧘 ";
this.addLog(
`${tag}Vận chuyển Chân Nguyên cọ rửa Khiếu Bích (+${Math.round(res.rawGain||res.gainedXp)} XP), tiến độ đạt ${Math.floor(res.wallProgress)}/${res.maxWallProgress}.`,
"cultivation"
);
} else if (res.reason) {
this.addLog(res.reason,"warning");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubCultivateX5) {
d.btnHubCultivateX5.addEventListener("click",()=>{
let count=0;
let totalXp=0;
let usedLiquor=false;
let lastRes=null;
for (let i=0;i<5;i++) {
const res=this.aperture.cultivateStep(5.0,1.0);
lastRes=res;
if (!res.success) break;
count +=1;
totalXp +=Math.round(res.rawGain||res.gainedXp||0);
if (res.hasLiquorWorm) usedLiquor=true;
if (res.canBreakthrough) break;
}
if (count>0) {
this.addLog(
`⚡ Đã vận công liên tiếp ${count} lần (+${totalXp} XP${usedLiquor?" — có 🍶 Tửu Trùng phụ trợ" :""})! Khiếu Bích đạt ${Math.floor(this.aperture.wallProgress)}/${this.aperture.maxWallProgress}.`,
"cultivation"
);
} else if (lastRes&&lastRes.reason) {
this.addLog(lastRes.reason,"warning");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubAutoMeditate) {
d.btnHubAutoMeditate.addEventListener("click",()=>{
if (this.aperture.isImmortal) {
this.addLog("Cổ Tiên tu luyện bằng Độ Tai Kiếp trong Tiên Khiếu!","warning");
return;
}
this.aperture.isMeditating= !this.aperture.isMeditating;
this.addLog(
this.aperture.isMeditating
?"🔁 Đã BẬT Bế Quan Tự Động — Không Khiếu sẽ tự động hồi phục (x1.5) và cọ rửa Khiếu Bích liên tục!"
:"⏹️ Đã TẮT Bế Quan Tự Động.",
"cultivation"
);
this.renderApertureTab();
});
}
if (d.btnHubAbsorbFull) {
d.btnHubAbsorbFull.addEventListener("click",()=>{
if (!this.aperture||typeof this.aperture.absorbPrimevalStonesToFull!=="function") return;
const res=this.aperture.absorbPrimevalStonesToFull(this.player);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubQuickHeal) {
d.btnHubQuickHeal.addEventListener("click",()=>{
if (!this.player) return;
const needHp=this.player.hp<this.player.maxHp - 1;
const needMental=this.player.mental<this.player.maxMental - 1;
if (!needHp&& !needMental) {
this.addLog("💚 Sinh Mệnh và Tinh Thần Lực đều đã ở trạng thái viên mãn!","system");
return;
}
const healOrder=needMental?["spirit_herb","hundred_year_ginseng","soul_crystal","ration_meat"] :["spirit_herb","ration_meat","hundred_year_ginseng"];
let usedAny=false;
for (let tries=0;tries<10;tries++) {
if (this.player.hp>=this.player.maxHp - 1&&this.player.mental>=this.player.maxMental - 1) break;
const pick=healOrder.find(id=>this.player.getItemCount(id)>0);
if (!pick) break;
const r=this.player.useItem(pick);
if (r.success) usedAny=true;
else break;
}
this.addLog(
usedAny
?`💚 Đã dùng thảo dược hồi phục nhanh: HP ${Math.ceil(this.player.hp)}/${this.player.maxHp}, Tinh Thần ${Math.floor(this.player.mental)}/${this.player.maxMental}.`
:"Không còn thảo dược / thực phẩm hồi phục trong hành trang!",
usedAny?"cultivation" :"warning"
);
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubAbsorbStone) {
d.btnHubAbsorbStone.addEventListener("click",()=>{
if (this.player.primevalStones<=0) {
this.addLog("Không còn Nguyên Thạch để hấp thu! Hãy vào Bản Đồ Lịch Luyện cày quái.","warning");
return;
}
const res=this.aperture.absorbPrimevalStone(1);
if (res.success) {
this.player.primevalStones -=1;
this.addLog(res.message,"cultivation");
} else {
this.addLog(res.message,"warning");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubUseRelic) {
d.btnHubUseRelic.addEventListener("click",()=>{
const res=this.player.useRelicGu(this.aperture);
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("use_relic");
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubBreakthrough) {
d.btnHubBreakthrough.addEventListener("click",()=>{
if (!this.aperture.isImmortal&&this.aperture.wallProgress>=this.aperture.maxWallProgress&&this.game&&this.game.apertureFX) {
this.game.apertureFX.openMortalBreakthroughTrial();
return;
}
const res=this.aperture.attemptBreakthrough();
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success) {
this.player.recalculateStats();
this.player.hp=this.player.maxHp;
if (this.game&&this.game.questManager) {
this.game.questManager.recordEvent("reach_rank",String(this.aperture.rank),1);
}
if (this.game) this.game.autoSaveNow("breakthrough");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnHubAscend) {
d.btnHubAscend.addEventListener("click",()=>{
if (!this.aperture.isImmortal&&this.game&&this.game.apertureFX&&typeof this.game.apertureFX.openImmortalAscensionCinema==="function") {
this.game.apertureFX.openImmortalAscensionCinema();
return;
}
if (!this.aperture.ascensionState.inProgress) {
const startRes=this.aperture.startImmortalAscension({heaven:150,earth:150});
this.addLog(startRes.message,startRes.success?"cultivation" :"warning");
} else {
const stepRes=this.aperture.advanceAscensionStage(this.player);
const logs=stepRes.state&&stepRes.state.logs?stepRes.state.logs :[];
const lastLog=logs[logs.length - 1];
if (lastLog) this.addLog(lastLog,stepRes.failed?"danger" :"cultivation");
if (stepRes.completed) {
this.player.recalculateStats();
this.player.hp=this.player.maxHp;
if (this.game&&this.game.questManager) {
this.game.questManager.recordEvent("reach_rank",String(this.aperture.rank),1);
}
if (this.game) this.game.autoSaveNow("ascend");
}
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnCollectApertureYield) {
d.btnCollectApertureYield.addEventListener("click",()=>{
if (!this.aperture||typeof this.aperture.collectApertureYield!=="function") return;
const res=this.aperture.collectApertureYield(this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("collect_aperture");
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnTriggerTribulation) {
d.btnTriggerTribulation.addEventListener("click",()=>{
if (!this.aperture.isImmortal) {
this.addLog("Phàm nhân chưa có Tiên Khiếu để độ Tai Kiếp!","warning");
return;
}
if (this.battleUI&&typeof this.battleUI.openTribulationTrialModal==="function") {
this.battleUI.openTribulationTrialModal();
return;
}
const res=this.aperture._triggerApertureCalamity(this.player,true);
if (!res|| !res.success) {
this.addLog(res?res.message :"Chưa đủ điều kiện dẫn động Tai Kiếp!","warning");
} else {
this.addLog(res.message,res.didAdvance?"loot" :"cultivation");
if (this.game) this.game.autoSaveNow("tribulation");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
const bindPhysiqueItemBtn=(btnEl,itemId)=>{
if (!btnEl) return;
btnEl.addEventListener("click",()=>{
if (!this.player) return;
const res=this.player.useItem(itemId);
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("use_physique_gu");
this.renderApertureTab();
this.updateHubTopbar();
});
};
bindPhysiqueItemBtn(d.btnUseYinYangGu,"am_duong_chuyen_than_gu");
bindPhysiqueItemBtn(d.btnUseStoneApGu,"thach_khieu_gu");
bindPhysiqueItemBtn(d.btnUseFreezeApGu,"tinh_khieu_dinh_nguyen_gu");
if (d.btnBreakDaoBlockade) {
d.btnBreakDaoBlockade.addEventListener("click",()=>{
if (!this.aperture||typeof this.aperture.attemptBreakDaoBlockade!=="function") return;
const res=this.aperture.attemptBreakDaoBlockade(this.player,this.game);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("break_dao_blockade");
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnAscendVenerable) {
d.btnAscendVenerable.addEventListener("click",()=>{
if (!this.aperture||typeof this.aperture.attemptAscendToVenerable!=="function") return;
const res=this.aperture.attemptAscendToVenerable(this.player,this.game);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) {
if (this.game.questManager) this.game.questManager.recordEvent("reach_rank",String(this.aperture.rank),1);
this.game.autoSaveNow("ascend_venerable");
}
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.btnRefineNaturalDao) {
d.btnRefineNaturalDao.addEventListener("click",()=>{
if (!this.aperture||typeof this.aperture.refineNaturalDaoMarks!=="function") return;
const res=this.aperture.refineNaturalDaoMarks(this.player);
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("refine_natural_dao");
this.renderApertureTab();
this.updateHubTopbar();
});
}
if (d.guFilterTabs) {
const tabs=d.guFilterTabs.querySelectorAll(".tab-btn");
tabs.forEach(tab=>{
tab.addEventListener("click",()=>{
tabs.forEach(t=>t.classList.remove("active"));
tab.classList.add("active");
this.currentGuFilter=tab.getAttribute("data-filter")||"all";
this.renderGuStorageTab();
});
});
}
if (d.guSearchInput) {
d.guSearchInput.addEventListener("input",()=>{
this.guSearchQuery=(d.guSearchInput.value||"").trim().toLowerCase();
this.renderGuStorageTab();
});
}
if (d.guSortSelect) {
d.guSortSelect.addEventListener("change",()=>{
this.guSortBy=d.guSortSelect.value||"rank_desc";
this.renderGuStorageTab();
});
}
if (d.btnGuFeedAll) {
d.btnGuFeedAll.addEventListener("click",()=>{
if (!this.guSystem||typeof this.guSystem.feedAllHungryGu!=="function") return;
const res=this.guSystem.feedAllHungryGu(this.player,99.5);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
if (d.btnGuAutoEquip) {
d.btnGuAutoEquip.addEventListener("click",()=>{
if (!this.guSystem||typeof this.guSystem.autoEquipBestLoadout!=="function") return;
const res=this.guSystem.autoEquipBestLoadout(this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("auto_equip");
this.renderGuStorageTab();
});
}
if (d.refinementSubtabs) {
const rBtns=d.refinementSubtabs.querySelectorAll(".tab-btn");
rBtns.forEach(btn=>{
btn.addEventListener("click",()=>{
rBtns.forEach(b=>b.classList.remove("active"));
btn.classList.add("active");
this.currentRefinementSubtab=btn.getAttribute("data-rsub")||"furnace";
this.renderRefinementTab();
});
});
}
if (d.recipeFilterTabs) {
const rfBtns=d.recipeFilterTabs.querySelectorAll(".tab-btn");
rfBtns.forEach(btn=>{
btn.addEventListener("click",()=>{
rfBtns.forEach(b=>b.classList.remove("active"));
btn.classList.add("active");
this.currentRecipeFilter=btn.getAttribute("data-recfilter")||"all";
this.renderRefinementTab();
});
});
}
[d.refineSlot1,d.refineSlot2,d.refineSlot3].forEach((slotEl,idx)=>{
if (!slotEl) return;
slotEl.addEventListener("click",()=>{
if (this.refinementSlots[idx]!==null) {
this.refinementSlots[idx]=null;
this.renderRefinementTab();
}
});
});
if (d.refineTechniqueSelect) {
d.refineTechniqueSelect.addEventListener("change",()=>{
this.refineTechniqueId=d.refineTechniqueSelect.value||"fire_method";
this.renderRefinementTab();
});
}
if (d.refineCatalystSelect) {
d.refineCatalystSelect.addEventListener("change",()=>{
this.refineCatalystId=d.refineCatalystSelect.value||"none";
this.renderRefinementTab();
});
}
if (d.chkRefineProtectGu) {
d.chkRefineProtectGu.addEventListener("change",()=>{
this.refineProtectGu=Boolean(d.chkRefineProtectGu.checked);
this.renderRefinementTab();
});
}
if (d.btnClearRefine) {
d.btnClearRefine.addEventListener("click",()=>{
this.refinementSlots=[null,null,null];
this.renderRefinementTab();
});
}
if (d.btnExecuteRefine) {
d.btnExecuteRefine.addEventListener("click",()=>{
const opts={
techniqueId:this.refineTechniqueId,
catalystId:this.refineCatalystId,
protectGu:this.refineProtectGu
};
const res=this.guSystem.executeRefinement(this.refinementSlots,this.player,this.aperture,opts);
this.addLog(res.message,res.success?"loot" :"danger");
if (this.game) this.game.autoSaveNow("refine_gu");
this.refinementSlots=[null,null,null];
this.renderRefinementTab();
this.updateHubTopbar();
});
}
if (d.btnStudyRemnant) {
d.btnStudyRemnant.addEventListener("click",()=>{
const res=this.guSystem.studyRemnantRecipe(this.player);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderRefinementTab();
this.updateHubTopbar();
});
}
if (d.btnSalvageDuplicates) {
d.btnSalvageDuplicates.addEventListener("click",()=>{
if (!this.guSystem||typeof this.guSystem.salvageDuplicateMortalGus!=="function") return;
const res=this.guSystem.salvageDuplicateMortalGus(this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("salvage_dups");
this.renderRefinementTab();
this.updateHubTopbar();
});
}
if (d.inventoryFilterTabs) {
const iBtns=d.inventoryFilterTabs.querySelectorAll(".tab-btn");
iBtns.forEach(btn=>{
btn.addEventListener("click",()=>{
iBtns.forEach(b=>b.classList.remove("active"));
btn.classList.add("active");
this.currentInventoryFilter=btn.getAttribute("data-ifilter")||"all";
this.renderInventoryTab();
});
});
}
const updateDeducePreview=()=>this._updateKillerMoveDeductionPreview();
[d.killerCoreSelect,d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select].forEach(sel=>{
if (sel) sel.addEventListener("change",updateDeducePreview);
});
if (d.killerCustomName) d.killerCustomName.addEventListener("input",updateDeducePreview);
if (d.btnClearKillerSlots) {
d.btnClearKillerSlots.addEventListener("click",()=>{
[d.killerCoreSelect,d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select].forEach(sel=>{if (sel) sel.value="";});
if (d.killerCustomName) d.killerCustomName.value="";
updateDeducePreview();
});
}
if (d.btnSuggestKiller) {
d.btnSuggestKiller.addEventListener("click",()=>{
const A=global.VanCoKillerMoveArchitect;
if (!A||typeof A.suggestBestComposition!=="function") return;
const sug=A.suggestBestComposition(this.guSystem,d.killerCoreSelect?d.killerCoreSelect.value :"",this.player);
if (!sug) {
this.addLog("💡 Chưa đủ Cổ Trùng tự do tương thích để gợi ý Sát Chiêu (cần ít nhất 2 Cổ đã luyện hóa chưa bị khóa trong Cổ Ốc).","warning");
return;
}
if (d.killerCoreSelect) d.killerCoreSelect.value=sug.coreId;
const subSels=[d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select];
subSels.forEach((sel,idx)=>{if (sel) sel.value=sug.subIds[idx]||"";});
updateDeducePreview();
if (global.vanCoSfx) global.vanCoSfx.play("click");
this.addLog(`💡 Đã tự động gợi ý bố cục ${sug.subIds.length + 1} Cổ tương thích tối ưu (${sug.evalRes?`${sug.evalRes.tier.name} ${sug.evalRes.compatibilityScore}%` :""})!`,"system");
});
}
if (d.btnDeduceKiller) {
d.btnDeduceKiller.addEventListener("click",()=>{
const subIds=[d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select].map(s=>s?s.value :"").filter(Boolean);
const customNm=d.killerCustomName?d.killerCustomName.value :"";
const res=this.guSystem.deduceAndSaveKillerMove(
d.killerCoreSelect?d.killerCoreSelect.value :"",
subIds,
this.player,
customNm
);
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success&&d.killerCustomName) d.killerCustomName.value="";
if (res.success&&this.game&&this.game.autoSaveNow) this.game.autoSaveNow("deduce_killer_move");
if (typeof this.renderGuStorageTab==="function") this.renderGuStorageTab();
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderKillerMovesTab();
this.updateHubTopbar();
});
}
if (d.marketSubtabs) {
const btns=d.marketSubtabs.querySelectorAll(".tab-btn");
btns.forEach(btn=>{
btn.addEventListener("click",()=>{
btns.forEach(b=>b.classList.remove("active"));
btn.classList.add("active");
this.currentMarketTab=btn.getAttribute("data-market")||"caravan";
this.renderMarketTab();
});
});
}
if (d.chkMarketInStockOnly) {
d.chkMarketInStockOnly.addEventListener("change",()=>{
this.marketInStockOnly=Boolean(d.chkMarketInStockOnly.checked);
this.renderMarketTab();
});
}
if (d.saveSlotsContainer) {
d.saveSlotsContainer.addEventListener("click",(e)=>{
const btn=e.target.closest("button[data-slot]");
if (!btn|| !this.game) return;
const slot=parseInt(btn.getAttribute("data-slot"),10);
if (btn.classList.contains("btn-save-slot")) {
this.game.saveGame(slot);
this.renderSettingsTab();
} else if (btn.classList.contains("btn-load-slot")) {
this.game.loadGame(slot);
this.renderSettingsTab();
} else if (btn.classList.contains("btn-restore-slot")) {
if (typeof this.game.restoreSlotBackup==="function") {
this.game.restoreSlotBackup(slot);
}
} else if (btn.classList.contains("btn-delete-slot")) {
if (typeof this.game.deleteSaveSlot==="function") {
this.game.deleteSaveSlot(slot);
}
}
});
}
if (d.btnManualAutoSaveNow) {
d.btnManualAutoSaveNow.addEventListener("click",()=>{
if (this.game&&this.game.autoSaveNow("manual")) {
this.addLog("☁️ Đã lưu vào Ô Tự Động Lưu riêng (không ảnh hưởng 3 Ô Lưu Thủ Công)!","system");
this.renderSettingsTab();
}
});
}
if (d.btnLoadAutoSaveNow) {
d.btnLoadAutoSaveNow.addEventListener("click",()=>{
if (this.game) {
this.game.loadAutoSave();
this.renderSettingsTab();
}
});
}
if (d.btnCreateNewCharSafe) {
d.btnCreateNewCharSafe.addEventListener("click",()=>{
if (!this.game) return;
const ok=confirm(
"🆕 Quay về màn hình Khai Khiếu để tạo nhân vật mới?\n\n" +
"🛡️ 3 Ô Lưu Thủ Công (Ô 1, 2, 3) của bạn sẽ được GIỮ NGUYÊN 100%, không bị ghi đè!\n" +
"(Hãy nhớ bấm [💾 Lưu] nhân vật hiện tại vào một Ô Lưu trước nếu bạn muốn giữ lại nhân vật đang chơi.)"
);
if (!ok) return;
this.game.returnToCharacterCreationAfterPermadeath();
});
}
if (d.btnResetSaves) {
d.btnResetSaves.addEventListener("click",()=>{
if (confirm("Ngươi có chắc chắn muốn xóa toàn bộ dữ liệu lưu trữ trong trình duyệt?")) {
if (this.game) {
this.game.clearAllSaves();
this.renderSettingsTab();
this.addLog("Đã xóa toàn bộ các ô lưu trữ.","warning");
}
}
});
}
if (d.keybindSelect) {
d.keybindSelect.addEventListener("change",()=>{
this.keybindMode=d.keybindSelect.value;
if (global.vanCoSettings) global.vanCoSettings.set("keybindMode",this.keybindMode,true);
this.updateKeybindLabels();
this.addLog(
`Đã đổi chế độ phím tắt Cổ Trùng sang: ${this.keybindMode==="numbers"?"Chỉ phím số 1–8" :"Kết hợp 1–8 & Q,R,T,F"}.`,
"system"
);
});
}
},
renderMapsTab() {
const d=this.dom;
if (!d.stageMapsGrid|| !this.game) return;
const obHost=document.getElementById("newbie-onboarding-host");
if (obHost&&global.GuideAndOnboardingUI) global.GuideAndOnboardingUI.renderOnboardingChecklist(obHost,this);
const tkBanner=document.getElementById("three-kings-featured-banner");
if (tkBanner) {
const pRank=(this.aperture&&this.aperture.rank)?this.aperture.rank :1;
const rankText=(global.GuSystem&&global.GuSystem.getRankName)?global.GuSystem.getRankName(pRank) :`${pRank} Chuyển`;
const clearedCnt=this.game.getStageClearCount("story_tam_vuong_dinh_tien_du");
const isOpen=pRank>=4;
tkBanner.innerHTML=`
<div class="tk-featured-inner tk-compact-banner">
<div class="tk-featured-text">
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
<strong style="color:#ffd700;font-size:15px;">🦋 TAM VƯƠNG TRUYỀN THỪA — ĐỊNH TIÊN DU</strong>
<span class="badge" style="border-color:${isOpen?"#38e8a8" :"#ff9f43"};color:${isOpen?"#7ef7c4" :"#ff9f43"};">${isOpen?"🔓 Đã Mở (4C+)" :`🔒 Cần Tứ Chuyển (${rankText})`}</span>
${clearedCnt>0?`<span class="badge" style="border-color:#5cc995;color:#7ef7c4;">✅ Đã vượt ${clearedCnt} lần</span>` :""}
</div>
</div>
<div class="tk-featured-actions" style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
<button id="btn-banner-info-tk" class="btn-info-q" title="Xem giới thiệu & chi tiết Tam Vương Truyền Thừa">?</button>
${isOpen
?`<button id="btn-banner-enter-tk" class="btn-primary momentum-btn-ready" style="padding:7px 14px;font-size:12.5px;border-color:#38e8a8;">🦋 Vào Cốt Truyện</button>`
:`<button id="btn-banner-preview-tk" class="btn-secondary" disabled style="padding:7px 12px;font-size:12px;">🔒 Cần 4 Chuyển</button>`}
</div>
</div>`;
const bInfo=tkBanner.querySelector("#btn-banner-info-tk");
if (bInfo) bInfo.addEventListener("click",()=>{if (this.game.threeKingsStory) this.game.threeKingsStory.openPreviewModal();});
const bEnter=tkBanner.querySelector("#btn-banner-enter-tk");
if (bEnter) bEnter.addEventListener("click",()=>{if (this.game.threeKingsStory) this.game.threeKingsStory.open();});
}

const stages=this.game.getStageCatalog();
const qMap=String(this.mapSearchQuery||"").trim().toLowerCase();
const filtered=stages.filter(st=>{
if (this.mapsUnlockedOnly&& !this.game.isStageUnlocked(st.id).unlocked) return false;
if (qMap) {
const hay=`${st.name||""} ${st.regionName||""} ${st.resourceFocus||""} ${st.bossName||""} ${st.dropPreview||""}`.toLowerCase();
if (!hay.includes(qMap)) return false;
}
if (this.currentMapRankFilter==="all") return true;
if (this.currentMapRankFilter==="story") return Boolean(st.isStoryStage);
if (this.currentMapRankFilter==="special") return Boolean(st.isSpecialResourceStage);
return !st.isSpecialResourceStage&& !st.isStoryStage&&String(st.reqRank)===this.currentMapRankFilter;
});

d.stageMapsGrid.innerHTML=filtered.map(st=>{
const unlockStatus=this.game.isStageUnlocked(st.id);
const clearCount=this.game.getStageClearCount(st.id);
const isFirstClear=clearCount===0;
const isSpecial=Boolean(st.isSpecialResourceStage);
const isStory=Boolean(st.isStoryStage);
const statusClass=(!unlockStatus.unlocked?"locked" :(!isFirstClear?"cleared" :"")) + (isStory?" story-stage-card" :(isSpecial?" special-resource-card" :""));
const repeatFactor=(isFirstClear||isSpecial)
?1.0
:(typeof this.game.getStageRepeatFactor==="function"?this.game.getStageRepeatFactor(st.id) :0.22);
const _stPassiveMult=(this.game&&this.game.questManager&&typeof this.game.questManager.getPassiveBonuses==="function")
?(1 + (this.game.questManager.getPassiveBonuses().stoneDropPct||0))
:1.0;
const _baseExpStones=(isFirstClear||isSpecial)?st.rewardStones :Math.max(1,Math.round(st.rewardStones*repeatFactor));
const expectedStones=Math.round(_baseExpStones*_stPassiveMult);
const rankBadgeLabel=global.GuSystem&&global.GuSystem.getRankName
?`${global.GuSystem.getRankName(st.reqRank)}${st.reqRank>=9?" Tôn Giả" :(st.reqRank>=6?" Tiên" :"")}`
:`${st.reqRank} Chuyển`;

const tagHtml=isStory
?`<span class="map-rank-tag" style="border-color:#38e8a8;color:#7ef7c4;">📖 Cốt Truyện • ${rankBadgeLabel}</span>`
:(isSpecial
?`<span class="map-rank-tag" style="border-color:#7ef7c4;color:#7ef7c4;">⭐ Bí Cảnh • ${rankBadgeLabel}</span>`
:`<span class="map-rank-tag">${rankBadgeLabel}</span>`);

const quickMeta=isStory
?`<span>📍 ${st.regionName}</span><span>${clearCount>0?`✅ ${clearCount} lần` :"🦋 Định Tiên Du 6C"}</span>`
:(isSpecial
?`<span>🌾 Farm Tự Do</span><span>📦 ${st.resourceFocus||"Cổ Tài"}</span>`
:`<span>📍 ${st.regionName}</span><span>💎 +${expectedStones.toLocaleString("vi-VN")}</span><span>${clearCount>0?`✅ ${clearCount} lần` :"🆕 Lần đầu"}</span>`);

const enterBtn=unlockStatus.unlocked
?`<button class="${isSpecial?"btn-accent" :"btn-primary"} btn-enter-stage" data-stage-id="${st.id}" style="flex:1;padding:7px 10px;font-size:12.5px;">${isStory?"🦋 Bắt Đầu Cốt Truyện" :(isSpecial?"🌾 Vào Bí Cảnh" :"⚔️ Vào Chiến Trường")}</button>`
:`<button class="btn-secondary" disabled style="flex:1;padding:7px 10px;font-size:12px;">🔒 ${unlockStatus.reason}</button>`;

return `
<div class="stage-map-card compact-stage-card ${statusClass}">
<div class="compact-stage-top">
<div class="compact-stage-title-row">
<span class="map-card-title">${st.icon} ${st.name}</span>
<button class="btn-info-q btn-stage-info" data-stage-id="${st.id}" title="Xem giới thiệu, cơ chế, Boss & phần thưởng">?</button>
</div>
<div class="compact-stage-tags">
${tagHtml}
${(Array.isArray(st.venerableBosses)&&st.venerableBosses.length>0)?`<span class="badge" style="border-color:#00e5ff;color:#00e5ff;">👑 ${st.venerableBosses.length>1?`${st.venerableBosses.length} Tôn Giả` :"Tôn Giả"}</span>` :""}
</div>
</div>
<div class="compact-stage-meta">${quickMeta}</div>
<div class="compact-stage-actions">${enterBtn}</div>
</div>`;
}).join("");

d.stageMapsGrid.querySelectorAll(".btn-enter-stage").forEach(btn=>{
btn.addEventListener("click",()=>{
const stageId=btn.getAttribute("data-stage-id");
if (this.game) this.game.enterStageBattle(stageId);
});
});
d.stageMapsGrid.querySelectorAll(".btn-stage-info").forEach(btn=>{
btn.addEventListener("click",(e)=>{
e.stopPropagation();
const stageId=btn.getAttribute("data-stage-id");
if (global.StageIntroModal&&this.game) {
global.StageIntroModal.openForStage(stageId,this.game);
}
});
});
}
});

})(window);

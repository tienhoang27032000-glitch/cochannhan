(function (global) {
"use strict";
const UIManager=global.UIManager;
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan,CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=UIManager._INTERNAL;
Object.assign(UIManager.prototype,{
_bindBattleScreenEvents() {
const d=this.dom;
if (d.btnRetreatToHub) {
d.btnRetreatToHub.addEventListener("click",()=>{
if (this.game) {
this.game.retreatToHub();
}
});
}
if (d.btnBattleUseStone) {
d.btnBattleUseStone.addEventListener("click",()=>{
if (!this.player|| !this.aperture) return;
if (this.aperture.isImmortal) {
if (this.player.getItemCount("immortal_stone")>0) {
const res=this.player.useItem("immortal_stone");
if (res.success) {
this.addLog(res.message,"cultivation");
if (this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 24,"+5 Tiên Nguyên!","#7ef7f0");
}
this.updateBattleHUD();
}
return;
}
if (this.player.primevalStones>=100) {
this.player.primevalStones -=100;
const r=this.aperture.rank||6;
this.aperture.immortalEssence[r]=Number(((this.aperture.immortalEssence[r]||0) + 0.8).toFixed(2));
if (this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 24,"+0.8 Tiên Nguyên (-100💎)","#7ef7f0");
}
this.updateBattleHUD();
return;
}
this.addLog("Không còn Tiên Nguyên Thạch (hoặc 100 Nguyên Thạch) để hồi nhanh Tiên Nguyên!","warning");
return;
}
if (this.player.primevalStones<=0) {
this.addLog("Không còn Nguyên Thạch để hồi Chân Nguyên!","warning");
return;
}
const res=this.aperture.absorbPrimevalStone(1);
if (res.success) {
this.player.primevalStones -=1;
if (this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 24,`+${res.restored}% Chân Nguyên`,"#38c992");
}
this.updateBattleHUD();
}
});
}
if (d.btnBattleUseHerb) {
d.btnBattleUseHerb.addEventListener("click",()=>{
const herbId=this.player.getItemCount("spirit_herb")>0?"spirit_herb" :"ration_meat";
const res=this.player.useItem(herbId);
if (res.success&&this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 24,"+Sinh Mệnh","#4cd964");
}
this.updateBattleHUD();
});
}
if (d.guQuickbar) {
d.guQuickbar.querySelectorAll(".gu-slot").forEach(slotEl=>{
slotEl.addEventListener("click",()=>{
const slotIdx=parseInt(slotEl.getAttribute("data-slot"),10);
if (this.combat) this.combat.activateGuSlot(slotIdx);
});
});
}
if (d.killerQuickbar) {
d.killerQuickbar.querySelectorAll(".killer-slot").forEach(kSlotEl=>{
kSlotEl.addEventListener("click",()=>{
const kIdx=parseInt(kSlotEl.getAttribute("data-kslot"),10);
if (this.combat) this.combat.activateKillerMoveSlot(kIdx);
});
});
}
if (d.btnReplayStage) {
d.btnReplayStage.addEventListener("click",()=>{
d.stageVictoryModal.classList.add("hidden");
if (this.game&&this.game.activeStage) {
if (this.game.activeStage.isTrainingMap&&this.game.trainingSandbox) {
this.game.trainingSandbox.enterTrainingArena(this.game.trainingSandbox.baseMapId);
} else {
this.game.enterStageBattle(this.game.activeStage.id);
}
}
});
}
if (d.btnVictoryReturnHub) {
d.btnVictoryReturnHub.addEventListener("click",()=>{
d.stageVictoryModal.classList.add("hidden");
if (this.game) {
this.game.retreatToHub();
}
});
}
const bQBag=document.getElementById("btn-battle-quick-bag");
if (bQBag) bQBag.addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
const bQAp=document.getElementById("btn-battle-quick-aperture");
if (bQAp) bQAp.addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
if (d.btnZoomOut) {
d.btnZoomOut.addEventListener("click",()=>{
if (this.game) this.game.adjustBattleZoom(-0.15);
});
}
if (d.btnZoomReset) {
d.btnZoomReset.addEventListener("click",()=>{
if (this.game) this.game.setBattleZoom(1.0,true);
});
}
if (d.btnZoomIn) {
d.btnZoomIn.addEventListener("click",()=>{
if (this.game) this.game.adjustBattleZoom(0.15);
});
}
if (d.btnDefeatRespawnHub) {
d.btnDefeatRespawnHub.addEventListener("click",()=>{
if (d.battleDefeatModal) d.battleDefeatModal.classList.add("hidden");
if (this.game) this.game.respawnAfterCombatDeath();
});
}
if (d.hubHpText) {
d.hubHpText.addEventListener("click",()=>{
if (this.player&&this.player.postDeathWounded) {
this.player.postDeathWounded=false;
this.addLog("🏥 Ngươi bắt đầu tĩnh dưỡng tại Đại Bản Doanh — Sinh Mệnh đang dần hồi phục trở lại!","cultivation");
this.updateHubTopbar();
}
});
}
if (d.btnPermadeathNewLife) {
d.btnPermadeathNewLife.addEventListener("click",()=>{
if (d.permadeathModal) d.permadeathModal.classList.add("hidden");
if (this.game) this.game.returnToCharacterCreationAfterPermadeath();
});
}
},
_ensureNpcInteractionModal() {
let modal=document.getElementById("npc-interaction-modal");
if (!modal&&this.dom.battleScreen) {
modal=document.createElement("div");
modal.id="npc-interaction-modal";
modal.className="modal-backdrop hidden";
modal.innerHTML=`
<div class="modal-window" style="max-width: 580px;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="npc-modal-title">🤝 Giao Lưu Cổ Sư</h2>
<button id="btn-close-npc-modal" class="btn-mini">✕ Đóng</button>
</div>
<div class="modal-body" id="npc-modal-body"></div>
</div>
                `;
this.dom.battleScreen.appendChild(modal);
}
this.dom.npcInteractionModal=modal;
this.dom.npcModalTitle=document.getElementById("npc-modal-title");
this.dom.npcModalBody=document.getElementById("npc-modal-body");
const btnClose=document.getElementById("btn-close-npc-modal");
if (btnClose&& !btnClose._boundClose) {
btnClose._boundClose=true;
btnClose.addEventListener("click",()=>this.closeNpcInteractionModal());
}
return modal;
},
openNpcInteractionModal(npc) {
if (!npc||npc.isDead|| !this.player) return;
const modal=this._ensureNpcInteractionModal();
if (!modal) return;
this.activeInteractingNpc=npc;
const greeting=typeof npc.getGreetingDialogue==="function"
?npc.getGreetingDialogue(this.player)
:`Tại hạ là ${npc.name} thuộc ${npc.factionName}.`;
const npcTier=(this.game&&this.game.questManager)
?this.game.questManager.getNpcRelationTier(npc.relation)
:{label:"Quen Biết",color:"#e6dfd5",discount:0};
const discount=Math.min(0.45,(this.player.tradeDiscount||0) + (npcTier.discount||0));
const shopItems=Array.isArray(npc.shopInventory)?npc.shopInventory :[];
const shopHtml=shopItems.length===0
?`<p class="sub-text">Hiện tại đạo hữu này không có vật phẩm nào mang ra trao đổi.</p>`
:shopItems.map((entry,idx)=>{
const finalPrice=Math.max(1,Math.round(entry.price*(1 - discount)));
const canBuy=entry.stock>0&&this.player.primevalStones>=finalPrice;
return `
<div class="list-card" style="flex-direction:row;justify-content:space-between;align-items:center;gap:10px;">
<div>
<strong>${escapeHtml(entry.icon||"📦")} ${escapeHtml(entry.name)}</strong> <span class="badge">Còn: ${Number(entry.stock)||0}</span>
<p class="sub-text">${escapeHtml(entry.desc||"")}</p>
</div>
<button class="btn-mini btn-npc-buy" data-item-idx="${idx}" ${canBuy?"" :"disabled"}>
                                ${entry.stock<=0?"Hết hàng" :`Mua (💎 ${finalPrice})`}
</button>
</div>
                    `;
}).join("");
if (this.dom.npcModalTitle) {
_clearEl(this.dom.npcModalTitle);
this.dom.npcModalTitle.appendChild(document.createTextNode(`🤝 ${npc.name||"Cổ Sư"} — `));
const sub=document.createElement("span");
sub.className="sub-text";
sub.textContent=`${npc.title||"Tán Tu"} (${npc.rank||1} Chuyển)`;
this.dom.npcModalTitle.appendChild(sub);
}
if (this.dom.npcModalBody) {
this.dom.npcModalBody.innerHTML=`
<div class="recipe-preview-box">
<p><strong>Thế lực:</strong> ${escapeHtml(npc.factionName)} | <strong>Tư chất:</strong> ${escapeHtml(npc.aptitude||"Ất Đẳng")} | <strong>Quan hệ:</strong> <span style="color:${npcTier.color};font-weight:bold;">${escapeHtml(npcTier.label)} (${Number(npc.relation)||0}, -${Math.round((npcTier.discount||0)*100)}% giá)</span></p>
<p><strong>Trạng thái:</strong> ${escapeHtml(npc.aiStateText||"Đang du lịch")} | <strong>Tài sản NPC:</strong> 💎 ${Number(npc.primevalStones)||0} Nguyên Thạch</p>
<p class="mt-5" style="color:#7ef7f0;font-style:italic;">"${escapeHtml(greeting)}"</p>
</div>

<h3 style="font-size:14px;color:#e2bf75;margin:10px 0 6px 0;">⚖️ Vật Phẩm & Cổ Trùng Đang Giao Dịch (Đang có: 💎 ${this.player.primevalStones} Nguyên Thạch)</h3>
<div class="scroll-list" style="max-height:190px;">
                        ${shopHtml}
</div>

<div class="action-row mt-15" style="justify-content:space-between;">
<button id="btn-npc-gift" class="btn-primary">🎁 Tặng Quà (+Hảo Cảm)</button>
<button id="btn-npc-quest" class="btn-accent">📜 Nhận Ủy Thác Nhiệm Vụ</button>
<button id="btn-npc-spar" class="btn-secondary">⚔️ Tỷ Thí Cổ Thuật</button>
<button id="btn-npc-kill" class="btn-danger">🩸 Sát Nhân Đoạt Cổ</button>
</div>
                `;
this.dom.npcModalBody.querySelectorAll(".btn-npc-buy").forEach(btn=>{
btn.addEventListener("click",()=>{
const idx=parseInt(btn.getAttribute("data-item-idx"),10);
if (!this.enemies) return;
const res=this.enemies.buyFromNpc(npc,idx,this.player,this.guSystem);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 24,"Giao Dịch Thành Công!","#5cc995");
}
this.openNpcInteractionModal(npc);
this.updateBattleHUD();
});
});
const btnGift=document.getElementById("btn-npc-gift");
if (btnGift) {
btnGift.addEventListener("click",()=>{
if (!this.game|| !this.game.questManager) return;
const giftPool=["moon_orchid","spirit_herb","hundred_year_ginseng","soul_crystal","ration_meat"];
const foundItem=giftPool.find(id=>this.player.getItemCount(id)>0);
if (!foundItem) {
this.addLog("Không còn thảo dược / cổ tài để tặng cho đạo hữu này!","warning");
return;
}
const res=this.game.questManager.giftNpc(npc,foundItem);
this.addLog(res.message,res.success?"cultivation" :"warning");
if (res.success&&this.combat) {
this.combat.spawnFloatingText(npc.x,npc.y - 26,"🎁 Hảo Cảm Tăng!","#ffd700");
}
this.openNpcInteractionModal(npc);
});
}
const btnQuest=document.getElementById("btn-npc-quest");
if (btnQuest) {
btnQuest.addEventListener("click",()=>{
if (!this.enemies) return;
const res=this.enemies.assignDynamicQuestFromNpc(npc);
this.addLog(res.message,"cultivation");
if (this.combat) {
this.combat.spawnFloatingText(this.player.x,this.player.y - 26,"📜 Nhận Ủy Thác Mới!","#ffd700");
}
this.closeNpcInteractionModal();
});
}
const btnSpar=document.getElementById("btn-npc-spar");
if (btnSpar) {
btnSpar.addEventListener("click",()=>{
if (typeof npc.becomeHostile==="function") {
npc.becomeHostile(false);
}
this.addLog(`⚔️ Ngươi chắp tay mời [${npc.name}] tỷ thí cổ thuật! Đánh giảm máu đối phương xuống dưới 22% để phân thắng bại.`,"combat");
if (this.combat) {
this.combat.spawnFloatingText(npc.x,npc.y - 26,"Bắt Đầu Tỷ Thí!","#5aa9e6");
}
this.closeNpcInteractionModal();
});
}
const btnKill=document.getElementById("btn-npc-kill");
if (btnKill) {
btnKill.addEventListener("click",()=>{
if (typeof npc.becomeHostile==="function") {
npc.becomeHostile(true);
}
this.player.alignment -=15;
if (this.game&&this.game.bountySystem) this.game.bountySystem.onNpcAttacked(npc);
this.addLog(`🩸 Ngươi bất ngờ ra tay sát phạt [${npc.name}] để đoạt Nguyên Thạch và Cổ Trùng!`,"danger");
if (this.combat) {
this.combat.spawnFloatingText(npc.x,npc.y - 26,"Tử Chiến Đoạt Cổ!","#ff4d4d");
}
this.closeNpcInteractionModal();
});
}
}
modal.classList.remove("hidden");
},
closeNpcInteractionModal() {
this.activeInteractingNpc=null;
const modal=this.dom.npcInteractionModal||document.getElementById("npc-interaction-modal");
if (modal) {
modal.classList.add("hidden");
}
},
updateBattleHUD() {if (this.battleUI) this.battleUI.updateBattleHUD();},
renderBeastArmyTab() {if (global.BeastArmyUI) global.BeastArmyUI.renderBeastArmyTab.call(this);},
updateBattleBeastBar(force=false) {if (global.BeastArmyUI) global.BeastArmyUI.updateBattleBeastBar.call(this,force);},
renderGuHouseTab() {if (global.GuHouseUI) global.GuHouseUI.renderGuHouseTab.call(this);},
updateBattleGuHouseBar(force=false) {if (global.GuHouseUI) global.GuHouseUI.updateBattleGuHouseBar.call(this,force);},
renderBountyPanel(host) {if (global.BountyUI) global.BountyUI.renderBountyPanel.call(this,host);},
updateBattleBountyAlert() {if (global.BountyUI) global.BountyUI.updateBattleBountyAlert.call(this);},
renderCharacterTab() {if (global.CharacterUI) global.CharacterUI.renderCharacterTab.call(this);},
renderBlessedLandTab() {if (global.BlessedLandUI) global.BlessedLandUI.renderBlessedLandTab.call(this);},
renderReverseFlowTab() {if (global.ReverseFlowUI) global.ReverseFlowUI.renderReverseFlowTab.call(this);},
renderFiveRegionsTab() {if (global.FiveRegionsUI) global.FiveRegionsUI.renderFiveRegionsTab.call(this);},
renderCodexTab() {if (global.CodexAndAchievementsUI) global.CodexAndAchievementsUI.renderCodexTab.call(this);},
updateQuickbars() {if (this.battleUI) this.battleUI.updateQuickbars();},
showStageVictoryModal(stage,rewardData) {if (this.battleUI) this.battleUI.showStageVictoryModal(stage,rewardData);},
updateInteractionBanner(promptInfo) {if (this.battleUI) this.battleUI.updateInteractionBanner(promptInfo);},
showBattleDefeatModal(stageName,penalty,opts={}) {if (this.battleUI) this.battleUI.showBattleDefeatModal(stageName,penalty,opts);},
showPermadeathModal(reason) {if (this.battleUI) this.battleUI.showPermadeathModal(reason);},
updateKeybindLabels() {
const st=global.vanCoSettings;
const hybridAlts={0:"Q",2:"R",3:"T",7:"F"};
for (let i=0;i<8;i++) {
const el=document.getElementById(`key-label-gu-${i}`);
if (!el) continue;
const primary=st?st.getKeyLabel(`gu${i}`) :String(i + 1);
const alt=(this.keybindMode!=="numbers"&&hybridAlts[i]&&hybridAlts[i]!==primary)?`/${hybridAlts[i]}` :"";
el.textContent=`${primary}${alt}`;
}
for (let k=0;k<4;k++) {
const kEl=document.querySelector(`.killer-slot[data-kslot="${k}"] .slot-key`);
if (kEl) kEl.textContent=st?st.getKeyLabel(`killer${k}`) :["Z","X","C","V"][k];
}
},
updateZoomDisplay(zoomVal) {
if (this.dom.btnZoomReset) {
this.dom.btnZoomReset.textContent=`${Math.round((zoomVal||1.0)*100)}%`;
}
},
updateAutoSaveIndicator(timeStr,isError=false) {
if (this.dom.hubAutoSaveStatus) {
this.dom.hubAutoSaveStatus.textContent=isError?`⚠️ ${timeStr}` :`Đã lưu ${timeStr}`;
this.dom.hubAutoSaveStatus.style.color=isError?"#ff6b6b" :"";
}
if (this.dom.settingsAutoSaveInfo) {
this.dom.settingsAutoSaveInfo.textContent=isError
?`❌ Lưu tự động thất bại (${timeStr}). Hãy xóa bớt Ô Lưu cũ hoặc bấm 'Xuất File Lưu (.json)' về máy ngay!`
:`Đã tự động lưu trực tiếp trên trình duyệt lúc ${timeStr}. Tiến trình được bảo vệ ngay cả khi bạn quên bấm Lưu.`;
this.dom.settingsAutoSaveInfo.style.color=isError?"#ff8a8a" :"";
}
},
refreshStartScreenContinueButton() {
const btn=this.dom.btnLoadExisting;
if (!btn|| !this.game||typeof this.game.getAutoSaveSummary!=="function") return;
const summary=this.game.getAutoSaveSummary();
if (!summary) {
btn.textContent="Đọc Lưu Trữ Trình Duyệt";
btn.classList.remove("btn-accent");
btn.classList.add("btn-secondary");
} else if (summary.isPermadead) {
btn.textContent=summary.label;
btn.classList.remove("btn-accent");
btn.classList.add("btn-secondary");
} else {
btn.textContent=`▶️ Tiếp Tục: ${summary.label}`;
btn.classList.remove("btn-secondary");
btn.classList.add("btn-accent");
}
let recoveryBanner=document.getElementById("creation-crash-recovery-banner");
if (this.game.crashRecoveryNotice) {
if (!recoveryBanner&&btn.parentElement) {
recoveryBanner=document.createElement("p");
recoveryBanner.id="creation-crash-recovery-banner";
recoveryBanner.style.cssText="margin-top:8px;padding:8px 10px;border:1px solid #e2bf75;background:rgba(45,35,12,0.75);color:#ffd700;font-size:12px;border-radius:4px;";
btn.parentElement.insertAdjacentElement("afterend",recoveryBanner);
}
if (recoveryBanner) {
recoveryBanner.textContent=this.game.crashRecoveryNotice;
recoveryBanner.classList.remove("hidden");
}
} else if (recoveryBanner) {
recoveryBanner.classList.add("hidden");
}
},
updateMarketCountdownText() {
if (!this.game||typeof this.game.getMarketRemainingSeconds!=="function") return;
const rem=this.game.getMarketRemainingSeconds();
const mm=String(Math.floor(rem / 60)).padStart(2,"0");
const ss=String(rem % 60).padStart(2,"0");
const timeStr=`${mm}:${ss}`;
if (this.dom.marketResetCountdown) {
this.dom.marketResetCountdown.textContent=timeStr;
}
if (this.dom.marketCycleNum&&this.game.marketRotation) {
this.dom.marketCycleNum.textContent=`#${this.game.marketRotation.cycleId||1}`;
}
if (this.dom.treasuryResetCountdown) {
this.dom.treasuryResetCountdown.textContent=`⏳ ${timeStr}`;
}
if (this.activeHubTab==="tab-aperture"&&this.aperture&&this.aperture.isImmortal&&this.dom.btnCollectApertureYield) {
const yRem=typeof this.aperture.getApertureYieldCooldownRemaining==="function"
?this.aperture.getApertureYieldCooldownRemaining()
:0;
if (yRem>0) {
const ym=Math.floor(yRem / 60);
const ys=String(yRem % 60).padStart(2,"0");
this.dom.btnCollectApertureYield.disabled=true;
this.dom.btnCollectApertureYield.textContent=`⏳ Tái Sinh Sản Vật (${ym}:${ys})`;
} else {
this.dom.btnCollectApertureYield.disabled=false;
this.dom.btnCollectApertureYield.textContent="🌱 Thu Hoạch Sản Vật Tiên Khiếu (Hồi 3 phút)";
}
}
if (this.activeHubTab==="tab-aperture"&&this.aperture&&this.aperture.isImmortal&&this.aperture.rank>=9&&this.aperture.daoLordPath&&this.dom.btnRefineNaturalDao&&typeof this.aperture.getNaturalDaoRefineConfig==="function") {
const nCfg=this.aperture.getNaturalDaoRefineConfig(this.player);
if (nCfg.cooldownRem>0) {
this.dom.btnRefineNaturalDao.disabled=true;
this.dom.btnRefineNaturalDao.textContent=`⏳ Ổn Định Đạo Ngân Thiên Địa (${nCfg.cooldownRem}s)`;
} else if (nCfg.atCap) {
this.dom.btnRefineNaturalDao.disabled=true;
this.dom.btnRefineNaturalDao.textContent=nCfg.nextCapInfo
?`🔒 Đạt Trần Tiểu Cảnh (${nCfg.current.toLocaleString("vi-VN")}/${nCfg.cap.toLocaleString("vi-VN")}) — Cần ${nCfg.nextCapInfo.realmLabel}`
:`👑 Đạo Ngân Tự Nhiên Đã Đạt Cực Hạn (${nCfg.cap.toLocaleString("vi-VN")})`;
} else {
this.dom.btnRefineNaturalDao.disabled=false;
this.dom.btnRefineNaturalDao.textContent=`🌌 Luyện Hóa +${nCfg.natGain.toLocaleString("vi-VN")} ĐN Tự Nhiên (-${nCfg.essCost} Hoàng Hạnh • -${nCfg.immStoneCost}🌟 • -${nCfg.humanQiCost}☯ • -${nCfg.mentalCost}🧠)`;
}
}
},
resetCreationScreenToForm() {
const d=this.dom;
if (d.stepForm) d.stepForm.classList.remove("hidden");
if (d.stepRitual) d.stepRitual.classList.add("hidden");
if (d.aptitudeResultBox) d.aptitudeResultBox.classList.add("hidden");
if (d.btnNextRitual) d.btnNextRitual.classList.remove("hidden");
if (d.btnEnterHub) d.btnEnterHub.classList.add("hidden");
this.renderCreationSkinPreview();
}
});
UIManager.getMarketCatalogs=function () {
return {
caravan:CARAVAN_SHOP_ITEMS,
auction:AUCTION_HOUSE_ITEMS,
treasure_heaven:TREASURE_YELLOW_HEAVEN_ITEMS,
clan_treasury:CLAN_TREASURY_ITEMS
};
};
UIManager.escapeHtml=escapeHtml;
UIManager._clearEl=_clearEl;
UIManager._setEmptyHint=_setEmptyHint;
UIManager._setSubSpan=_setSubSpan;

UIManager._helpers={escapeHtml,_clearEl,_setEmptyHint,_setSubSpan};
})(window);

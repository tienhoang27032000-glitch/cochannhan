(function (global) {
"use strict";
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan}=global.UIManager._helpers;
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
Object.assign(global.UIManager.prototype,{
renderApertureTab() {
if (!this.aperture|| !this.player) return;
const d=this.dom;
const ap=this.aperture;
const pl=this.player;
if (d.apertureCanvas) {
ap.renderApertureCanvas(d.apertureCanvas.getContext("2d"));
}
if (d.immortalApertureCanvas) {
ap.renderImmortalApertureMap(d.immortalApertureCanvas.getContext("2d"));
}
d.apTypeText.textContent=ap.isImmortal
?`${ap.immortalAperture.gradeName} (${ap.immortalAperture.spaceAcres} mẫu)`
:`Phàm Khiếu (${ap.aptitude.gradeName} - ${ap.aptitude.maxSeaPercent}%)`;
d.apRealmText.textContent=ap.getRealmDisplayName();
if (!ap.isImmortal) {
d.apWallText.textContent=`${ap.getApertureWallName()} (${Math.floor(ap.wallProgress)}/${ap.maxWallProgress})`;
} else {
const passed=ap.immortalAperture.subStageTribulationsPassed||0;
const req=ap.immortalAperture.subStageTribulationsRequired||
(ap.getManualTribulationRequirements?ap.getManualTribulationRequirements().tribulationsNeededForNextStage :2);
d.apWallText.textContent=`${ap.immortalAperture.gradeName} (Tiến độ Tiểu Cảnh Giới: ${passed}/${req} Tai Kiếp)`;
}
d.apEssenceName.textContent=ap.getEssenceQualityName();
const _vGu=this.guSystem&&Array.isArray(this.guSystem.ownedGuList)?this.guSystem.ownedGuList.find(g=>g.isVital) :null;
if (_vGu&&global.vanCoGuArt) {
d.apVitalGuName.innerHTML=`<span style="display:inline-flex;align-items:center;gap:6px;">${global.vanCoGuArt.renderImgHtml(_vGu,22,"gu-inline-art")}<span>${escapeHtml(ap.vitalGuName||_vGu.name)}</span></span>`;
} else {
d.apVitalGuName.textContent=ap.vitalGuName||"Chưa có";
}
const hasLiquor=typeof ap.hasLiquorWormAssist==="function"&&ap.hasLiquorWormAssist();
if (d.apLiquorWormStatus) {
if (ap.isImmortal) {
d.apLiquorWormStatus.textContent="Đã thành Cổ Tiên (Tu bằng Độ Tai Kiếp)";
d.apLiquorWormStatus.style.color="#67b7d1";
} else if (hasLiquor) {
d.apLiquorWormStatus.textContent="🍶 Tửu Trùng Đang Phụ Trợ (50–70 XP / lần!)";
d.apLiquorWormStatus.style.color="#5cc995";
} else {
d.apLiquorWormStatus.textContent="Chưa có Tửu Trùng đã luyện hóa (15–22 XP / lần)";
d.apLiquorWormStatus.style.color="#b3aa9c";
}
}
if (d.btnHubCultivate) {
d.btnHubCultivate.textContent=hasLiquor
?"🧘 Vận Công x1 (🍶 50–70 XP | -16% CN)"
:"🧘 Vận Công x1 (15–22 XP | -16% CN)";
}
if (d.btnHubCultivateX5) {
d.btnHubCultivateX5.textContent=hasLiquor
?"⚡ Vận Công x5 (🍶 250–350 XP)"
:"⚡ Vận Công x5 (75–110 XP)";
}
if (d.btnHubAutoMeditate) {
if (ap.isImmortal) {
d.btnHubAutoMeditate.disabled=true;
d.btnHubAutoMeditate.textContent="🔁 Bế Quan Tự Động (Chỉ Phàm Cảnh)";
} else {
d.btnHubAutoMeditate.disabled=false;
d.btnHubAutoMeditate.textContent=ap.isMeditating
?"⏹️ Đang Bế Quan Tự Động (Bấm để Dừng)"
:"🔁 Bế Quan Tự Động: ĐANG TẮT";
}
}
if (d.btnCollectApertureYield) {
if (!ap.isImmortal) {
d.btnCollectApertureYield.disabled=true;
d.btnCollectApertureYield.textContent="🔒 Thu Hoạch Tiên Khiếu (Cần Thăng Tiên)";
} else {
const yRem=typeof ap.getApertureYieldCooldownRemaining==="function"
?ap.getApertureYieldCooldownRemaining()
:0;
if (yRem>0) {
const mm=Math.floor(yRem / 60);
const ss=String(yRem % 60).padStart(2,"0");
d.btnCollectApertureYield.disabled=true;
d.btnCollectApertureYield.textContent=`⏳ Tái Sinh Sản Vật (${mm}:${ss})`;
} else {
d.btnCollectApertureYield.disabled=false;
d.btnCollectApertureYield.textContent="🌱 Thu Hoạch Sản Vật Tiên Khiếu (Hồi 3 phút)";
}
}
}
if (d.immortalYieldPreview) {
if (ap.isImmortal&&ap.immortalAperture&&ap.immortalAperture.active&&typeof ap.getApertureYieldProfile==="function") {
const yp=ap.getApertureYieldProfile();
d.immortalYieldPreview.classList.remove("hidden");
d.immortalYieldPreview.innerHTML=`
<p><strong style="color:#7ef7c4;">🌾 Sản Lượng Thu Hoạch Hiện Tại (${escapeHtml(ap.immortalAperture.gradeName)} — ${ap.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu):</strong></p>
<p>💎 <strong>+${yp.stonesYield.toLocaleString("vi-VN")}</strong> Nguyên Thạch | 🌟 <strong>+${yp.immortalStonesYield}</strong> Tiên Thạch | ✨ <strong>+${yp.essenceYield}</strong> ${yp.essenceName} | ☯ <strong>+${yp.humanQiYield}</strong> Nhân Khí</p>
<p class="sub-text">📦 Cổ Tài: +${yp.spiritHerbCount} Thanh Linh Thảo, +${yp.moonOrchidCount} Nguyệt Lan Hoa, +${yp.ginsengCount} Khổ Sâm, +${yp.soulCrystalCount} Đãng Hồn Thạch, +2 loại Cổ Tài đặc sản (x${yp.bonusMatCount}) & ${Math.round(yp.remnantChance*100)}% rơi 📜 Tàn Phương.</p>
                    `;
} else {
d.immortalYieldPreview.classList.add("hidden");
}
}
if (d.btnTriggerTribulation) {
if (!ap.isImmortal) {
d.btnTriggerTribulation.disabled=true;
d.btnTriggerTribulation.textContent="🔒 Chủ Động Độ Tai Kiếp (Cần Thăng Tiên)";
} else if (ap.rank===9&&ap.subStage===3) {
d.btnTriggerTribulation.disabled=true;
d.btnTriggerTribulation.textContent="👑 Đã Đạt Cửu Chuyển Đỉnh Phong";
} else if (typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable()) {
const req=ap.getManualTribulationRequirements();
const mPassed=ap.immortalAperture.myriadTribulationsPassed||0;
d.btnTriggerTribulation.disabled=false;
d.btnTriggerTribulation.textContent=`🌩️ Độ Vạn Kiếp [${mPassed}/3] (+35.000 ĐN | -${req.essenceCost} Tiên Nguyên, -${req.humanQiCost} Nhân Khí, -${req.mentalCost} Tinh Thần)`;
} else {
const req=ap.getManualTribulationRequirements();
const passed=ap.immortalAperture.subStageTribulationsPassed||0;
const totalNeed=ap.immortalAperture.subStageTribulationsRequired||req.tribulationsNeededForNextStage;
d.btnTriggerTribulation.disabled=false;
d.btnTriggerTribulation.textContent=`⚡ Độ ${req.tribulationName||"Tai Kiếp"} [${passed}/${totalNeed}] (-${req.essenceCost} Tiên Nguyên, -${req.humanQiCost} Nhân Khí, -${req.mentalCost} Tinh Thần)`;
}
}
if (d.tenExtremeSurvivalBox) {
const showTenBox= !ap.isImmortal&&ap.aptitude&&ap.aptitude.physique;
d.tenExtremeSurvivalBox.classList.toggle("hidden",!showTenBox);
if (showTenBox) {
const cYinYang=pl.getItemCount("am_duong_chuyen_than_gu");
const cStone=pl.getItemCount("thach_khieu_gu");
const cFreeze=pl.getItemCount("tinh_khieu_dinh_nguyen_gu");
if (d.tenExtremeStatusLine) {
_clearEl(d.tenExtremeStatusLine);
const span=document.createElement("span");
if (ap.tenExtremeSealed) {
span.style.color="#5cc995";
span.textContent="☯️ Đã Phong Ấn Âm Dương (90% Giáp Đẳng) — An toàn tuyệt đối, không tăng áp lực! Dùng thêm 1 Âm Dương Chuyển Thân Cổ khi muốn khôi phục 100% Thập Tuyệt Thể.";
} else if ((ap.pressureFreezeTimer||0)>0) {
span.style.color="#67b7d1";
span.textContent=`⏳ Đang Đóng Băng Áp Lực (còn ${Math.ceil(ap.pressureFreezeTimer)}s) — Hiện tại: ${ap.wallPressure.toFixed(1)}%.`;
} else {
span.style.color="#ff9f43";
span.appendChild(document.createTextNode("⚠️ Đang kích hoạt 100% Thập Tuyệt Thể — Áp lực hiện tại: "));
const strongP=document.createElement("strong");
strongP.textContent=`${ap.wallPressure.toFixed(1)}%`;
span.appendChild(strongP);
span.appendChild(document.createTextNode(" (+1%/45s, chỉ reset khi lên Đại Cảnh Giới). Mua cổ cứu mệnh tại Thương Đội / Đấu Giá / Khố Phòng!"));
}
d.tenExtremeStatusLine.appendChild(span);
}
if (d.btnUseYinYangGu) {
d.btnUseYinYangGu.textContent=ap.tenExtremeSealed
?`☯️ Dùng Âm Dương Chuyển Thân Cổ (Giải Phong Ấn 100% | Có: ${cYinYang})`
:`☯️ Dùng Âm Dương Chuyển Thân Cổ (Phong Ấn 90% An Toàn | Có: ${cYinYang})`;
d.btnUseYinYangGu.disabled=cYinYang<=0;
}
if (d.btnUseStoneApGu) {
d.btnUseStoneApGu.textContent=`🪨 Dùng Thạch Khiếu Cổ (-50% Áp Lực | Có: ${cStone})`;
d.btnUseStoneApGu.disabled=cStone<=0;
}
if (d.btnUseFreezeApGu) {
d.btnUseFreezeApGu.textContent=`⏳ Dùng Định Nguyên Cổ (-25% & Đóng Băng 5 Phút | Có: ${cFreeze})`;
d.btnUseFreezeApGu.disabled=cFreeze<=0;
}
}
}
if (d.venerableAscensionBox&&typeof ap.getVenerableReadiness==="function") {
const vCheck=ap.getVenerableReadiness(pl,this.game);
d.venerableAscensionBox.classList.toggle("hidden",!vCheck.isPseudoVenerable);
if (vCheck.isPseudoVenerable&&d.venerableChecklist) {
const okIcon=(b)=>b?"✅" :"❌";
d.venerableChecklist.innerHTML=`
<div class="info-list">
<div class="info-row">
<span>${okIcon(vCheck.hasDaoMarks)} 1. Tích lũy 30 Vạn Đạo Ngân (${escapeHtml(vCheck.mainPath)}):</span>
<strong style="color:${vCheck.hasDaoMarks?"#5cc995" :"#ffd700"}">${vCheck.mainMarks.toLocaleString("vi-VN")} / 300.000</strong>
</div>
<div class="info-row">
<span>${okIcon(vCheck.hasBlockade)} 2. Đột phá Phong Tỏa Thiên Đạo ${vCheck.fateDestroyed?"(Đã phá Túc Mệnh Ải 24)" :"(Cần vượt Ải 24 trước)"}:</span>
<strong style="color:${vCheck.hasBlockade?"#5cc995" :"#ff9f43"}">${vCheck.hasBlockade?"Đã Đột Phá" :"Chưa Đột Phá"}</strong>
</div>
<div class="info-row">
<span>${okIcon(vCheck.hasMyriad)} 3. Độ qua 3 lần Vạn Kiếp:</span>
<strong style="color:${vCheck.hasMyriad?"#5cc995" :"#ffd700"}">${vCheck.myriadPassed} / 3 lần</strong>
</div>
</div>
                    `;
if (d.btnBreakDaoBlockade) {
d.btnBreakDaoBlockade.disabled=vCheck.hasBlockade|| !vCheck.fateDestroyed;
d.btnBreakDaoBlockade.textContent=vCheck.hasBlockade
?"✅ Đã Đột Phá Phong Tỏa Thiên Đạo"
:(vCheck.fateDestroyed
?"⚡ Xung Kích Đột Phá Phong Tỏa Thiên Đạo (-60 Tiên Nguyên Bát Chuyển, -250 Nhân Khí)"
:"🔒 Phá Hủy Túc Mệnh Cổ (Vượt Ải 24) Để Mở Xung Kích Phong Tỏa");
}
if (d.btnAscendVenerable) {
d.btnAscendVenerable.disabled= !vCheck.canAscendVenerable;
d.btnAscendVenerable.textContent=vCheck.canAscendVenerable
?`👑 CHỨNG ĐẠO THÀNH TÔN — TRỞ THÀNH 【${vCheck.mainPath.toUpperCase()} ĐẠO CHỦ】!`
:"🔒 Hoàn Thành Đủ 3 Điều Kiện Trên Để Thành Tôn Cửu Chuyển";
}
}
}
if (d.daoLordPanelBox) {
const isDaoLord=ap.isImmortal&&ap.rank>=9&&ap.daoLordPath;
d.daoLordPanelBox.classList.toggle("hidden",!isDaoLord);
if (isDaoLord) {
const natMarks=ap.naturalDaoMarksRefined||0;
const ownMarks=Math.floor(pl.daoMarks[ap.daoLordPath]||0);
const amp=pl.calculateDaoAmplification(ap.daoLordPath,[]);
if (d.daoLordTitle) {
d.daoLordTitle.textContent=`👑 ${ap.daoLordPath.toUpperCase()} ĐẠO CHỦ — CHÍ TÔN CỬU CHUYỂN`;
}
const rCfg=typeof ap.getNaturalDaoRefineConfig==="function"?ap.getNaturalDaoRefineConfig(pl) :{cap:400000,current:natMarks,atCap:false,nextCapInfo:null,essCost:24,immStoneCost:12,humanQiCost:80,mentalCost:220,natGain:4000,ownGain:800,cooldownRem:0};
if (d.daoLordStats) {
const capBadge=rCfg.atCap
?(rCfg.nextCapInfo?`<span style="color:#ff9f43;">(Chạm trần • Cần ${escapeHtml(rCfg.nextCapInfo.realmLabel)})</span>` :`<span style="color:#ffd700;">(Cực Hạn Đỉnh Phong)</span>`)
:`<span style="color:#85c1e9;">(+${rCfg.natGain.toLocaleString("vi-VN")} Tự Nhiên &amp; +${rCfg.ownGain.toLocaleString("vi-VN")} Bản Thân / lần • Hồi 30s)</span>`;
d.daoLordStats.innerHTML=`
                            Đạo Ngân bản thân (${escapeHtml(ap.daoLordPath)}): <strong class="highlight-gold">${ownMarks.toLocaleString("vi-VN")}</strong> |
                            Đạo Ngân Tự Nhiên: <strong style="color:#5cc995">${natMarks.toLocaleString("vi-VN")} / ${rCfg.cap.toLocaleString("vi-VN")}</strong> ${capBadge}<br>
                            Quyền năng Đạo Chủ: Tổng khuếch đại ${escapeHtml(ap.daoLordPath)} đạt <strong style="color:#00e5ff">x${amp.multiplier}</strong> • <strong>-15% tiêu hao</strong> &amp; <strong>+15% tốc hồi</strong> Hoàng Hạnh Tiên Nguyên!
                        `;
}
if (d.btnRefineNaturalDao) {
if (rCfg.cooldownRem>0) {
d.btnRefineNaturalDao.disabled=true;
d.btnRefineNaturalDao.textContent=`⏳ Ổn Định Đạo Ngân Thiên Địa (${rCfg.cooldownRem}s)`;
} else if (rCfg.atCap) {
d.btnRefineNaturalDao.disabled=true;
d.btnRefineNaturalDao.textContent=rCfg.nextCapInfo
?`🔒 Đạt Trần Tiểu Cảnh (${natMarks.toLocaleString("vi-VN")}/${rCfg.cap.toLocaleString("vi-VN")}) — Cần ${rCfg.nextCapInfo.realmLabel}`
:`👑 Đạo Ngân Tự Nhiên Đã Đạt Cực Hạn (${rCfg.cap.toLocaleString("vi-VN")})`;
} else {
d.btnRefineNaturalDao.disabled=false;
d.btnRefineNaturalDao.textContent=`🌌 Luyện Hóa +${rCfg.natGain.toLocaleString("vi-VN")} ĐN Tự Nhiên (-${rCfg.essCost} Hoàng Hạnh • -${rCfg.immStoneCost}🌟 • -${rCfg.humanQiCost}☯ • -${rCfg.mentalCost}🧠)`;
}
}
}
}
const canBreakMortal= !ap.isImmortal&&ap.wallProgress>=ap.maxWallProgress&& !(ap.rank===5&&ap.subStage===3);
d.btnHubBreakthrough.disabled= !canBreakMortal;
let extraAscensionBox=document.getElementById("ascension-status-helper-box");
if (!extraAscensionBox&&d.btnHubAscend&&d.btnHubAscend.parentNode) {
extraAscensionBox=document.createElement("div");
extraAscensionBox.id="ascension-status-helper-box";
extraAscensionBox.className="recipe-preview-box hidden mt-10";
d.btnHubAscend.parentNode.appendChild(extraAscensionBox);
}
if (!ap.isImmortal&&(ap.rank>=5||ap.ascensionState.inProgress)) {
d.btnHubAscend.classList.remove("hidden");
if (ap.ascensionState.inProgress) {
const st=ap.ascensionState;
const stageTitles={
1:"Bước 2/4: Dẫn Động Thiên Địa Nhị Khí",
2:"Bước 3/4: Nghênh Đón Thiên Kiếp Địa Tai",
3:"Bước 4/4: Tam Khí Nổ Khiếu — Hóa Thành Phúc Địa!"
};
d.btnHubAscend.disabled=false;
d.btnHubAscend.textContent=`🌌 ${stageTitles[st.stage]||"Tiếp Tục Độ Kiếp Thăng Tiên"} (Cân bằng: ${st.balanceScore}%)`;
if (extraAscensionBox) {
extraAscensionBox.classList.remove("hidden");
extraAscensionBox.innerHTML=`
<p><strong class="highlight-gold">⚡ Trạng Thái Độ Kiếp Thăng Tiên (Giai đoạn ${st.stage}/4):</strong></p>
<p>Thiên Khí: <strong>${st.heavenQi}</strong> | Địa Khí: <strong>${st.earthQi}</strong> | Nhân Khí: <strong>${st.humanQiCommitted}</strong></p>
<p>Độ Dung Hợp Tam Khí: <strong style="color:#5cc995">${st.balanceScore}%</strong> (Càng cao Phúc Địa càng lớn)</p>
<div class="action-row mt-5">
<button id="btn-asc-stabilize" class="btn-mini">☯ Điều Hòa Tam Khí (+6%)</button>
<button id="btn-asc-burn-human" class="btn-mini">🔥 Đốt 10 Nhân Khí (+8% Dung Hợp)</button>
</div>
                        `;
const btnStab=document.getElementById("btn-asc-stabilize");
if (btnStab) {
btnStab.addEventListener("click",()=>{
ap.adjustThreeQi("stabilize");
this.addLog(`☯ Đã vận thần niệm điều hòa Thiên - Địa - Nhân Tam Khí (Độ dung hợp: ${ap.ascensionState.balanceScore}%)!`,"cultivation");
this.renderApertureTab();
});
}
const btnBurn=document.getElementById("btn-asc-burn-human");
if (btnBurn) {
btnBurn.addEventListener("click",()=>{
if (ap.humanQi<10) {
this.addLog("Không đủ Nhân Khí dự trữ để thiêu đốt thêm!","warning");
return;
}
ap.adjustThreeQi("burn_human_qi");
this.addLog(`🔥 Thiêu đốt 10 Nhân Khí kích phát tiềm năng, Độ dung hợp Tam Khí đạt ${ap.ascensionState.balanceScore}%!`,"cultivation");
this.renderApertureTab();
this.updateHubTopbar();
});
}
}
} else {
if (extraAscensionBox) extraAscensionBox.classList.add("hidden");
const readiness=typeof ap.getAscensionReadiness==="function"
?ap.getAscensionReadiness()
:{
canAscend:ap.rank>=5&&ap.subStage>=3&&ap.wallProgress>=ap.maxWallProgress&&ap.humanQi>=120,
isPeakRank5:ap.rank>=5&&ap.subStage>=3,
isWallFull:ap.wallProgress>=ap.maxWallProgress,
hasEnoughQi:ap.humanQi>=120,
minHumanQi:120,
currentHumanQi:Math.floor(ap.humanQi),
wallProgress:Math.floor(ap.wallProgress),
maxWallProgress:ap.maxWallProgress
};
if (!readiness.isPeakRank5) {
d.btnHubAscend.disabled=true;
d.btnHubAscend.textContent=`🔒 Phá Khiếu Thăng Tiên (Cần đạt Ngũ Chuyển Đỉnh Phong — Hiện tại: ${ap.getRealmDisplayName()})`;
} else if (!readiness.isWallFull) {
d.btnHubAscend.disabled=true;
d.btnHubAscend.textContent=`🔒 Phá Khiếu Thăng Tiên (Cần ôn dưỡng 100% Tinh Mạc: ${readiness.wallProgress}/${readiness.maxWallProgress})`;
} else if (!readiness.hasEnoughQi) {
d.btnHubAscend.disabled=true;
d.btnHubAscend.textContent=`🔒 Phá Khiếu Thăng Tiên (Cần ${readiness.minHumanQi} Nhân Khí — Hiện có: ${readiness.currentHumanQi}/${readiness.minHumanQi})`;
} else {
d.btnHubAscend.disabled=false;
d.btnHubAscend.textContent=`🌌 Phá Khiếu Thăng Tiên — Tam Khí Hợp Nhất (Nhân Khí: ${readiness.currentHumanQi}/${readiness.minHumanQi})`;
}
}
} else {
d.btnHubAscend.classList.add("hidden");
if (extraAscensionBox) extraAscensionBox.classList.add("hidden");
}
if (this.activeHubTab==="tab-character"&&typeof this.renderCharacterTab==="function") this.renderCharacterTab();
}
});

})(window);

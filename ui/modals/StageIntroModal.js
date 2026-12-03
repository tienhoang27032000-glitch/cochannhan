(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;")
.replace(/'/g,"&#39;");
}

function _ensureModal() {
let modal=document.getElementById("stage-intro-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="stage-intro-modal";
modal.className="modal-backdrop hidden stage-intro-backdrop";
modal.innerHTML=`
<div class="modal-window stage-intro-window">
<div class="modal-header stage-intro-header">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
<h2 id="sim-title" style="margin:0;font-size:16.5px;color:#ffd700;">📜 Giới Thiệu Màn Chơi</h2>
<span id="sim-badge" class="badge" style="border-color:#7ef7f0;color:#7ef7f0;"></span>
</div>
<button id="sim-close" class="btn-mini btn-danger" title="Đóng (Esc)">✕</button>
</div>
<div id="sim-body" class="modal-body stage-intro-body"></div>
<div id="sim-footer" class="stage-intro-footer"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#sim-close").addEventListener("click",()=>close());
modal.addEventListener("click",(e)=>{if (e.target===modal) close();});
window.addEventListener("keydown",(e)=>{
if (e.code==="Escape"&&modal&& !modal.classList.contains("hidden")) {
e.preventDefault();
close();
}
});
}
return modal;
}

function close() {
const modal=document.getElementById("stage-intro-modal");
if (modal) modal.classList.add("hidden");
}

function openCustom(opts={}) {
const modal=_ensureModal();
const tEl=modal.querySelector("#sim-title");
const bEl=modal.querySelector("#sim-badge");
const bodyEl=modal.querySelector("#sim-body");
const footEl=modal.querySelector("#sim-footer");

tEl.textContent=opts.title||"📜 Giới Thiệu";
if (opts.badge) {
bEl.textContent=opts.badge;
bEl.style.borderColor=opts.badgeColor||"#7ef7f0";
bEl.style.color=opts.badgeColor||"#7ef7f0";
bEl.classList.remove("hidden");
} else {
bEl.classList.add("hidden");
}
bodyEl.innerHTML=opts.bodyHtml||"";
footEl.innerHTML=`
<button id="sim-btn-dismiss" class="btn-secondary">Đóng</button>
${opts.primaryLabel?`<button id="sim-btn-primary" class="btn-primary" ${opts.primaryDisabled?"disabled" :""}>${_esc(opts.primaryLabel)}</button>` :""}
`;
footEl.querySelector("#sim-btn-dismiss").addEventListener("click",()=>close());
const pBtn=footEl.querySelector("#sim-btn-primary");
if (pBtn&&typeof opts.onPrimary==="function") {
pBtn.addEventListener("click",()=>{
close();
opts.onPrimary();
});
}
modal.classList.remove("hidden");
if (global.vanCoSfx) global.vanCoSfx.play("click");
}

function openForStage(stageId,game) {
if (!game) return;
const stages=game.getStageCatalog();
const st=stages.find(s=>s.id===stageId);
if (!st) return;

// For Three Kings Story, open its rich dedicated Preview/Intro Modal directly!
if (st.id==="story_tam_vuong_dinh_tien_du"&&game.threeKingsStory) {
game.threeKingsStory.openPreviewModal();
return;
}

const unlockStatus=game.isStageUnlocked(st.id);
const clearCount=game.getStageClearCount(st.id);
const isFirstClear=clearCount===0;
const isSpecial=Boolean(st.isSpecialResourceStage);
const repeatFactor=(isFirstClear||isSpecial)
?1.0
:(typeof game.getStageRepeatFactor==="function"?game.getStageRepeatFactor(st.id) :0.22);
const repeatPct=Math.round(repeatFactor*100);
const stPassiveMult=(game.questManager&&typeof game.questManager.getPassiveBonuses==="function")
?(1 + (game.questManager.getPassiveBonuses().stoneDropPct||0))
:1.0;
const baseExpStones=(isFirstClear||isSpecial)?st.rewardStones :Math.max(1,Math.round(st.rewardStones*repeatFactor));
const expectedStones=Math.round(baseExpStones*stPassiveMult);
const expectedMerit=(isFirstClear||isSpecial)?st.rewardMerit :Math.max(1,Math.round(st.rewardMerit*repeatFactor));
const expectedHumanQiText=(isFirstClear||isSpecial)?`+${st.rewardHumanQi} Nhân Khí` :`+1 Nhân Khí (20% cơ hội)`;
const rewardNote=isSpecial
?"(⭐ Bí Cảnh Tài Nguyên — Luôn 100% Thưởng)"
:(isFirstClear?"(Vượt lần đầu: 100% thưởng)" :`(Cày lại lần ${clearCount + 1}: ${repeatPct}% thưởng)`);
const rankBadgeLabel=global.GuSystem&&global.GuSystem.getRankName
?`${global.GuSystem.getRankName(st.reqRank)}${st.reqRank>=9?" Tôn Giả" :(st.reqRank>=6?" Tiên Cảnh" :"")}`
:`${st.reqRank} Chuyển`;
const mobNamesDisplay=(Array.isArray(st.mobPool)&&st.mobPool.length>0)
?st.mobPool.map(m=>m.name).join(", ")
:st.mobName;
const multiBossArr=(Array.isArray(st.venerableBosses)&&st.venerableBosses.length>0)
?st.venerableBosses
:((Array.isArray(st.stageBosses)&&st.stageBosses.length>0)?st.stageBosses :null);
const bossNamesDisplay=multiBossArr?multiBossArr.map(b=>b.name).join(", ") :st.bossName;

const mech=(!isSpecial&&global.StageManager&&global.StageManager.getMechanicProfile)
?global.StageManager.getMechanicProfile(st.id)
:null;

let bossSection="";
if (isSpecial) {
bossSection=`
<div class="sim-box" style="border-color:#7ef7c4;">
<strong style="color:#7ef7c4;">🌾 Chế Độ Bí Cảnh Farm Tự Do (Không Có Boss)</strong>
<div class="sub-text mt-5"><strong>Quái tái sinh:</strong> ${_esc(mobNamesDisplay)}${st.eliteName?` • Tinh Anh: <span style="color:#c278ff">${_esc(st.eliteName)}</span>` :""}</div>
<div class="sub-text"><strong>Tài nguyên bản đồ:</strong> <span style="color:#ffd700">10 Mỏ Cổ Tài & Nguyên Mạch (hồi 75s)</span> — Rút lui bất cứ lúc nào vẫn giữ nguyên 100% vật phẩm!</div>
</div>`;
} else {
let bossDetail="";
if (Array.isArray(st.venerableBosses)&&st.venerableBosses.length>0) {
bossDetail=`<div style="margin-top:5px;padding:7px;background:rgba(20,12,34,0.85);border:1px solid #b75cff;border-radius:6px;">
<strong style="color:#00e5ff;">👑 Cửu Chuyển Tôn Giả (${st.venerableBosses.length} Thực Thể):</strong>
${st.venerableBosses.map(vb=>`<div style="margin-top:3px;color:#7ef7f0;">• <strong>${_esc(vb.name)}:</strong> ${_esc(Array.isArray(vb.guLoadout)&&vb.guLoadout.length>0?vb.guLoadout.slice(0,2).join(", ") :"Tiên Cổ Cửu Chuyển")} | <span style="color:#ffd700">${_esc((Array.isArray(vb.killerMoveList)&&vb.killerMoveList[0])||vb.killerMoveName||"Cửu Chuyển Sát Chiêu")}</span></div>`).join("")}
<div style="margin-top:5px;font-size:11.5px;color:#ff9f43;">⚠️ Uy Áp Cửu Chuyển: <strong>Bát Chuyển</strong> đánh Cửu Chuyển bị giảm <strong>99%</strong> sát thương • <strong>Á Tiên Tôn</strong> bị giảm <strong>95%</strong> sát thương!</div>
</div>`;
} else if (Array.isArray(st.stageBosses)&&st.stageBosses.length>0) {
bossDetail=`<div style="margin-top:5px;padding:7px;background:rgba(26,18,16,0.85);border:1px solid #b89758;border-radius:6px;">
<strong style="color:#ffd700;">⚔️ Tổ Hợp ${st.stageBosses.length} Thủ Lĩnh Xuất Trận Riêng Biệt:</strong>
${st.stageBosses.map(sb=>`<div style="margin-top:2px;color:#ffd8a8;">• <strong>${_esc(sb.name)}</strong> <span style="color:#9cc2cf">(${_esc(sb.rankBadge)})</span> — <span style="color:#ffd700">${_esc(sb.killerMoveName)}</span></div>`).join("")}
</div>`;
} else if (st.bossIsHuman) {
bossDetail=`<div class="sub-text mt-5"><strong>Tuyệt kỹ Boss:</strong> <span style="color:#ffd700">⚡ ${_esc(st.bossKillerMove||"Sát Chiêu")}</span> (${_esc(st.bossAttackGu||"Cổ Thuật")})</div>`;
}
bossSection=`
<div class="sim-box">
<div><strong>Khu vực:</strong> ${_esc(st.regionName)} | <strong>Đã vượt:</strong> <strong style="color:#ffd700;">${clearCount}</strong> lần</div>
<div class="mt-5"><strong>Quái phân bố (${st.targetKills} mục tiêu):</strong> ${_esc(mobNamesDisplay)}${st.eliteName?` • Tinh Anh: <span style="color:#c278ff">${_esc(st.eliteName)}</span>` :""}</div>
<div class="mt-5"><strong>Thủ lĩnh ải:</strong> <span style="color:#ff8080">${_esc(bossNamesDisplay)}</span> ${(!multiBossArr&&st.bossRankBadge)?`<span class="badge">[${_esc(st.bossRankBadge)}]</span>` :""}</div>
${bossDetail}
</div>`;
}

const mechHtml=mech?`
<div class="sim-box" style="border-left:3px solid ${mech.propColor||"#ffd700"};background:rgba(16,24,36,0.82);">
<strong style="color:${mech.propColor||"#ffd700"};">🧩 Cơ Chế Đặc Biệt: ${_esc(mech.badge)}</strong>
<div class="sub-text mt-5">${_esc(mech.summary)}</div>
</div>` :"";

const rewardsHtml=isSpecial?`
<div class="sim-box" style="border-color:#5cc995;">
<strong style="color:#7ef7c4;">🎁 Tài Nguyên Farm Trực Tiếp (${_esc(st.resourceFocus||"Đa Dạng")}):</strong>
<div class="sub-text mt-5">📦 ${_esc(st.dropPreview)}</div>
</div>` :`
<div class="sim-box" style="border-color:#d4af37;">
<strong style="color:#ffd700;">🎁 Chiến Lợi Phẩm ${rewardNote}:</strong>
<div class="mt-5">💎 <strong>+${expectedStones.toLocaleString("vi-VN")}</strong> Nguyên Thạch | 🏅 <strong>+${expectedMerit.toLocaleString("vi-VN")}</strong> Cống Hiến | ☯ ${expectedHumanQiText}</div>
<div class="sub-text mt-5">🪲 Thưởng qua ải: <strong>0–2 Cổ Trùng ngẫu nhiên (${st.reqRank} Chuyển)</strong></div>
<div class="sub-text">📦 Rơi: ${_esc(st.dropPreview)}${!isFirstClear?" <em>(Cày lại: 35% tỷ lệ rơi; Xá Lợi Cổ cố định 5%)</em>" :""}</div>
</div>`;

const bodyHtml=`
<p class="sim-desc">${_esc(st.description)}</p>
${mechHtml}
${bossSection}
${rewardsHtml}
`;

openCustom({
title:`${st.icon} ${st.name}`,
badge:isSpecial?`⭐ Bí Cảnh • ${rankBadgeLabel}` :rankBadgeLabel,
badgeColor:isSpecial?"#7ef7c4" :"#ffd700",
bodyHtml,
primaryLabel:unlockStatus.unlocked?(isSpecial?"🌾 Vào Bí Cảnh Ngay" :"⚔️ Tiến Vào Chiến Trường") :`🔒 ${unlockStatus.reason}`,
primaryDisabled:!unlockStatus.unlocked,
onPrimary:()=>{if (unlockStatus.unlocked) game.enterStageBattle(st.id);}
});
}

function openForDream(dreamObj,game) {
if (!dreamObj|| !game|| !game.player) return;
const pl=game.player;
const isImmortal=Boolean(game.aperture&&game.aperture.isImmortal);
const dreamData=global.VanCoDreamData;
const tCfg=dreamData?dreamData.getDreamTrialConfig(dreamObj.id) :null;
const cleared=(pl.dreamClears&&pl.dreamClears[dreamObj.id])||0;
const rewardLabel=isImmortal
?`+${dreamObj.daoMarksReward.toLocaleString("vi-VN")} Đạo Ngân & Lĩnh Ngộ (${dreamObj.useMainPath?pl.mainPath :dreamObj.paths.join(", ")}) & +${dreamObj.humanQiReward} Nhân Khí`
:`+${dreamObj.daoMarksReward} Lĩnh Ngộ (${dreamObj.useMainPath?pl.mainPath :dreamObj.paths.join(", ")}) & +${dreamObj.humanQiReward} Nhân Khí`;

const bodyHtml=`
<p class="sim-desc">${_esc(dreamObj.desc)}</p>
<div class="sim-box" style="border-color:${tCfg?tCfg.badgeColor :"#c278ff"};">
<div><strong>Chế độ thử thách:</strong> <span style="color:${tCfg?tCfg.badgeColor :"#ffd700"};">${_esc(tCfg?tCfg.modeLabel :"Thám Hiểm Mộng Cảnh")}</span></div>
<div class="mt-5"><strong>Yêu cầu cảnh giới:</strong> ${dreamObj.reqRank} Chuyển • <strong>Tiêu hao:</strong> -${dreamObj.mentalCost}🧠 Tinh Thần • <strong>Đã phá mộng:</strong> ${cleared} lần</div>
${tCfg&&tCfg.intro?`<div class="sub-text mt-5">${_esc(tCfg.intro)}</div>` :""}
</div>
<div class="sim-box" style="border-color:#5cc995;">
<strong style="color:#7ef7c4;">🎁 Phần Thưởng (Lên tới x150% khi đạt Hạng SS):</strong>
<div class="mt-5">${_esc(rewardLabel)}</div>
<div class="sub-text mt-5">✨ Đại Sư Trí Đạo được +1 Thôi Diễn & +12s trong Kỳ Cục; Đại Sư Hồn Đạo được +25% Hồn Phách trong Sinh Tồn & Quyết Chiến!</div>
</div>`;

openCustom({
title:`🌙 ${dreamObj.name}`,
badge:tCfg?tCfg.modeLabel :`Mộng Cảnh ${dreamObj.reqRank}C`,
badgeColor:tCfg?tCfg.badgeColor :"#c278ff",
bodyHtml,
primaryLabel:`🌙 Nhập Mộng Chơi Ngay (-${dreamObj.mentalCost}🧠)`,
onPrimary:()=>{
if (game.dreamRealmEngine) {
const res=game.dreamRealmEngine.open(dreamObj.id);
if (game.ui) game.ui.addLog(res.message,res.success?"cultivation" :"warning");
}
}
});
}

function openForReverseFlow(game) {
const D=global.VanCoReverseFlowData;
const sys=game&&game.reverseFlow;
if (!D|| !sys) return;
const boonPreviewHtml=D.ROGUELIKE_BOONS.filter(b=>b.rarity==="supreme").map(b=>`
<div style="padding:6px 8px;background:rgba(16,22,34,0.9);border:1px solid ${b.color};border-radius:6px;">
<strong style="color:${b.color};font-size:12px;">${b.icon} ${_esc(b.name)}</strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${_esc(b.desc)}</div>
</div>`).join("");

const bodyHtml=`
<p class="sim-desc">Bơi ngược dòng nước xiết cuộn trào giữa Thiên Địa Bí Cảnh! Chiến đấu thuần túy bằng <strong>👊 Đấm Liên Hoàn [1/Click]</strong>, <strong>🦵 Đá Xoay 360° [2/Q]</strong> và <strong>💥 Phi Cước Chấn Lãng [3/E]</strong> kết hợp <strong>Nhảy [SPACE]</strong> &amp; <strong>Lướt Húc Vai [G]</strong>. Sau mỗi tầng chọn <strong>1 trong 3 thẻ cường hóa Võ Đạo / Thể Phách</strong>!</p>
<div class="sim-box" style="border-color:#ffd700;">
<strong style="color:#ffd700;">🚫 Luật Nghịch Lưu Hà — Cấm Toàn Bộ Cổ Trùng:</strong>
<div class="sub-text mt-5">Không thể thúc giục bất kỳ Cổ Trùng, Sát Chiêu hay Tiên Cổ Ốc nào trong Nghịch Lưu Hà! Cả ngươi lẫn đối thủ (kể cả Boss tầng 3, 6, 9...) đều chỉ đánh nhau bằng đấm đá cận chiến tay không!</div>
</div>
<div class="sim-box" style="border-color:#4ce6ff;">
<strong style="color:#7ef7f0;">👑 5 Thẻ Võ Đạo / Ý Chí Chí Tôn (trong tổng số ${D.ROGUELIKE_BOONS.length} thẻ cường hóa):</strong>
<div style="display:grid;grid-template-columns:1fr;gap:6px;margin-top:6px;">${boonPreviewHtml}</div>
</div>`;

const rfUnlocked=(typeof sys.isUnlocked==="function")?sys.isUnlocked() :false;
openCustom({
title:"🌊 Nghịch Lưu Hà — Chế Độ Leo Tầng Vô Tận (6 Chuyển+)",
badge:rfUnlocked?`Kỷ lục: Tầng ${sys.bestFloor}` :"🔒 Yêu Cầu 6 Chuyển",
badgeColor:rfUnlocked?"#4ce6ff" :"#ff9f43",
bodyHtml,
primaryLabel:rfUnlocked?"🌊 Nhập Nghịch Lưu Hà Ngay!" :"🔒 Cần Đạt Lục Chuyển (6C Cổ Tiên)",
onPrimary:()=>{if (rfUnlocked) sys.startRun();}
});
}

global.StageIntroModal={
openCustom,
openForStage,
openForDream,
openForReverseFlow,
close
};
})(window);

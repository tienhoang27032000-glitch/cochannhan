(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function _renderReverseFlowTab() {
const host=document.getElementById("reverse-flow-tab-root");
const sys=this.game&&this.game.reverseFlow;
const D=global.VanCoReverseFlowData;
if (!host|| !sys|| !D) return;

const ap=this.aperture||(this.game&&this.game.aperture);
const curRank=(ap&&ap.rank)?ap.rank :1;
const unlocked=(typeof sys.isUnlocked==="function")?sys.isUnlocked() :Boolean(ap&&ap.isImmortal&&curRank>=6);
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const milestonesHtml=D.MILESTONES.map(m=>{
const done=sys.claimedMilestones.includes(m.floor);
const meta=itemDb[m.itemId]||{icon:"📦",name:m.itemId};
return `
<div class="list-card" style="border-color:${done?"#5cc995" :"#3c4b5c"};">
<div class="list-card-header">
<strong style="color:${done?"#7ef7c4" :"#ffd700"};">🏆 Tầng ${m.floor} — ${_esc(m.title)}</strong>
<span class="badge" style="border-color:${done?"#5cc995" :"#8c9aa8"};color:${done?"#7ef7c4" :"#b3aa9c"};">${done?"✅ Đã Nhận" :`Kỷ lục: ${sys.bestFloor}/${m.floor}`}</span>
</div>
<div class="sub-text" style="margin-top:4px;">💎 ${m.stones.toLocaleString("vi-VN")} • 🏅 ${m.merit} • ${m.itemQty}x ${meta.icon} ${_esc(meta.name)}</div>
</div>`;
}).join("");

host.innerHTML=`
<div class="card-box mb-10" style="border-color:#4ce6ff;background:linear-gradient(120deg,rgba(14,48,68,0.92),rgba(9,16,28,0.96));">
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
<div>
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
<h3 style="margin:0;color:#7ef7f0;font-size:17px;">🌊 NGHỊCH LƯU HÀ — LEO TẦNG VÔ TẬN</h3>
<button id="rf-btn-info-q" class="btn-info-q" title="Xem luật Đấm Đá Nghịch Lưu Hà & 18 thẻ Võ Đạo">?</button>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px;">
<span class="badge" style="border-color:#ffd700;color:#ffd700;">👑 Kỷ Lục: Tầng ${sys.bestFloor}</span>
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">🌊 Tổng: ${sys.totalFloorsCleared} tầng</span>
<span class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">🔁 ${sys.totalRuns} lượt</span>
<span class="badge" style="border-color:#ff9f43;color:#ff9f43;">👊 Cấm Cổ • Đấm Đá Tay Không</span>
</div>
</div>
${unlocked
?`<button id="rf-btn-start-run" class="btn-primary" style="padding:10px 20px;font-size:14px;font-weight:bold;border-color:#7ef7f0;">🌊 Nhập Nghịch Lưu Hà Ngay!</button>`
:`<button id="rf-btn-start-run" class="btn-secondary" disabled style="padding:10px 18px;font-size:13px;border-color:#8a7a5a;color:#ff9f43;">🔒 Mở Khóa Tại Lục Chuyển (Hiện tại: ${curRank}C)</button>`}
</div>
</div>

${!unlocked?`
<div class="card-box mb-10" style="border-color:#ff9f43;background:rgba(42,24,10,0.72);text-align:center;padding:18px 14px;">
<div style="font-size:36px;line-height:1;">🔒</div>
<h3 style="color:#ffd700;margin:8px 0 6px;">Nghịch Lưu Hà Chỉ Mở Cho Cổ Tiên (Lục Chuyển Trở Lên)</h3>
<p class="sub-text" style="max-width:540px;margin:0 auto;line-height:1.55;">Nghịch Lưu Hà là <strong>Thiên Địa Bí Cảnh</strong> có áp lực nước xiết kinh người, phàm nhân (1–5 Chuyển) không thể chịu nổi. Hãy đột phá <strong>Phá Khiếu Thăng Tiên lên Lục Chuyển (6 Chuyển)</strong> để mở khóa chế độ leo tầng Vô Tận này!</p>
</div>` :""}
<div class="card-box">
<h3>🏆 Mốc Kỷ Lục Tầng (Tự Động Trao Khi Đạt Mốc)</h3>
<div class="maps-grid mt-10">${milestonesHtml}</div>
</div>
`;

const bStart=host.querySelector("#rf-btn-start-run");
if (bStart) bStart.addEventListener("click",()=>sys.startRun());
const bInfo=host.querySelector("#rf-btn-info-q");
if (bInfo) bInfo.addEventListener("click",()=>{
if (global.StageIntroModal) global.StageIntroModal.openForReverseFlow(this.game);
});
}

global.ReverseFlowUI={
renderReverseFlowTab:_renderReverseFlowTab
};
})(window);

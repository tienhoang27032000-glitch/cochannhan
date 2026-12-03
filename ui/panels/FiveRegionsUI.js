(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function _renderFiveRegionsTab() {
const host=document.getElementById("five-regions-tab-root");
const sys=this.game&&this.game.fiveRegions;
const D=global.VanCoFiveRegionsData;
if (!host|| !sys|| !D) return;

const cardsHtml=D.FIVE_REGIONS_ORDER.map(rid=>{
const rc=D.getRegionConfig(rid);
const foundCnt=sys.getDiscoveredCountInRegion(rid);
const biomeCount=Object.keys(rc.biomes).length;
return `
<div class="stage-map-card compact-stage-card" style="border-color:${rc.color};">
<div class="compact-stage-top">
<div class="compact-stage-title-row">
<span class="map-card-title" style="color:${rc.color};">${rc.icon} ${_esc(rc.name)}</span>
<button class="btn-info-q fr-btn-info" data-rid="${rid}" title="Xem giới thiệu địa hình, sinh cảnh & thành thị ${_esc(rc.name)}">?</button>
</div>
<div class="compact-stage-tags">
<span class="badge" style="border-color:${rc.accent};color:${rc.accent};">∞ Vô Hạn Mọi Phía</span>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">🏘️ Làng/Thành: ${foundCnt}</span>
${sys.getNotoriety(rid)>0?`<span class="badge" style="border-color:#ff5252;color:#ff8a8a;">⚠️ Truy Nã: ${sys.getNotoriety(rid)}</span>` :""}
</div>
</div>
<div class="compact-stage-meta">
<span>🌿 ${biomeCount} sinh cảnh ngẫu nhiên</span>
<span>🐾 Sinh vật • 🌸 Hoa • 🏯 Làng/Thành</span>
</div>
<div class="compact-stage-actions">
<button class="btn-primary fr-btn-enter" data-rid="${rid}" style="flex:1;padding:8px 10px;font-size:12.5px;border-color:${rc.color};">
🌍 Du Ngoạn ${_esc(rc.name)} (Vô Hạn)
</button>
</div>
</div>`;
}).join("");

host.innerHTML=`
<div class="card-box mb-10" style="border-color:#ffd700;background:linear-gradient(120deg,rgba(18,32,44,0.92),rgba(9,14,22,0.96));">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:15.5px;">🌍 BẢN ĐỒ MỞ RỘNG VÔ HẠN NGŨ VỰC (5 ĐẠI VỰC KHÔNG LẶP ĐỊA HÌNH)</strong>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">🏘️ Làng/Thành: ${sys.totalSettlementsFound}</span>
<span class="badge" style="border-color:#c278ff;color:#e0aaff;">☄️ Dị Tượng: ${sys.totalAnomaliesClaimed||0}</span>
<span class="badge" style="border-color:#ff9f43;color:#ffd8a8;">⚔️ Đấu Pháp: ${sys.brawlsWon||0}</span>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">🏛️ Đấu Giá Thắng: ${sys.auctionsWon||0}</span>
<span class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">🧭 [F] Đổi tốc độ bay x1/x4/x14 • [E] Vào Quán Trọ &amp; Chợ Làng</span>
</div>
</div>
<button id="fr-btn-quick-last" class="btn-accent" style="padding:9px 16px;font-size:13px;">
⚡ Tiếp Tục Du Ngoạn (${_esc(D.getRegionConfig(sys.lastRegionId).name)})
</button>
</div>
</div>
<div class="maps-grid">${cardsHtml}</div>
`;

const bLast=host.querySelector("#fr-btn-quick-last");
if (bLast) bLast.addEventListener("click",()=>{
if (typeof bLast.blur==="function") bLast.blur();
if (sys.explorer&&sys.explorer.active) return;
sys.openRegion(sys.lastRegionId);
});

host.querySelectorAll(".fr-btn-enter").forEach(btn=>{
btn.addEventListener("click",()=>{
if (typeof btn.blur==="function") btn.blur();
if (sys.explorer&&sys.explorer.active) return;
sys.openRegion(btn.getAttribute("data-rid"));
});
});

host.querySelectorAll(".fr-btn-info").forEach(btn=>{
btn.addEventListener("click",(e)=>{
e.stopPropagation();
const rid=btn.getAttribute("data-rid");
const rc=D.getRegionConfig(rid);
const biomeBadges=Object.values(rc.biomes).map(b=>`<span class="badge" style="border-color:${rc.accent};color:#e6dfd5;">${_esc(b.name)}</span>`).join(" ");
if (global.StageIntroModal) {
global.StageIntroModal.openCustom({
title:rc.fullTitle,
badge:"∞ Thế Giới Vô Hạn",
badgeColor:rc.color,
bodyHtml:`
<p class="sim-desc">${_esc(rc.desc)}</p>
<div class="sim-box" style="border-color:${rc.color};">
<strong style="color:${rc.color};">🌿 Các Sinh Cảnh Ngẫu Nhiên (Không Lặp Địa Hình):</strong>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">${biomeBadges}</div>
</div>
<div class="sim-box" style="border-color:#ffd700;">
<strong style="color:#ffd700;">🏘️ Khám Phá Ngôi Làng, Thành Thị &amp; Sinh Thái:</strong>
<div class="sub-text mt-5">• Bản đồ sinh vô hạn ra mọi phía (Đông, Tây, Nam, Bắc) bằng thuật toán Fractal không bao giờ trùng lặp.<br>• Trên đường du ngoạn sẽ bắt gặp <strong>Ngôi Làng</strong> &amp; <strong>Thành Thị Nhỏ</strong> đặc trưng kiến trúc ${_esc(rc.name)} — ghé Quán Trọ hồi 100% HP/Chân Nguyên miễn phí, mua vật phẩm địa phương và nhận thưởng khám phá.<br>• Hỗ trợ dùng trực tiếp <strong>1–8 Cổ Trùng</strong>, <strong>Z/X/C/V Sát Chiêu</strong>, <strong>3 Ô Tiên Cổ Ốc</strong> và mở nhanh <strong>Kho Đồ [I] / Khiếu [O]</strong>!</div>
</div>`,
primaryLabel:`🌍 Bắt Đầu Du Ngoạn ${rc.name}`,
onPrimary:()=>sys.openRegion(rid)
});
}
});
});
}

global.FiveRegionsUI={
renderFiveRegionsTab:_renderFiveRegionsTab
};
})(window);

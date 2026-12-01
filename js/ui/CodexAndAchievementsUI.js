(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function _buildGuSourceIndex() {
const srcMap={};
const add=(gid,txt)=>{
if (!gid) return;
if (!srcMap[gid]) srcMap[gid]=[];
if (!srcMap[gid].includes(txt)) srcMap[gid].push(txt);
};
const mk=global.VanCoMarketCatalogs||{};
for (const it of (mk.CARAVAN_SHOP_ITEMS||[])) if (it.type==="gu") add(it.id,"⚖️ Thương Đội Ngũ Vực");
for (const it of (mk.AUCTION_HOUSE_ITEMS||[])) if (it.type==="gu") add(it.id,"🔨 Đấu Giá Trường");
for (const it of (mk.TREASURE_YELLOW_HEAVEN_ITEMS||[])) if (it.type==="gu") add(it.id,"🌟 Bảo Hoàng Thiên");
for (const it of (mk.CLAN_TREASURY_ITEMS||[])) if (it.type==="gu") add(it.id,"🏛️ Gia Tộc Khố Phòng");
for (const inh of (mk.TRUE_INHERITANCES||[])) if (inh.rewardGuId) add(inh.rewardGuId,`🕯️ Chân Truyền: ${inh.name}`);
const recs=(global.VanCoGuData&&global.VanCoGuData.REFINEMENT_RECIPES)||[];
for (const r of recs) if (r.resultGuId) add(r.resultGuId,`⚗️ Hợp Luyện: ${r.name}`);
return srcMap;
}

function _openGuDetailCodexModal(guTpl,ui) {
const db=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const G=global.GuSystem;
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodMeta=(guTpl.noFoodNeeded||guTpl.id==="xuan_thu_thien_gu")?{icon:"⏳",name:"Không cần ăn (Tự uống nước Quang Âm)"} :(itemDb[guTpl.foodItemId]||{icon:"📦",name:guTpl.foodItemId||"Cổ Tài"});
const recs=(global.VanCoGuData&&global.VanCoGuData.REFINEMENT_RECIPES)||[];
const craftedBy=recs.filter(r=>r.resultGuId===guTpl.id);
const usedIn=recs.filter(r=>Array.isArray(r.ingredients)&&r.ingredients.some(ing=>ing.type==="gu"&&ing.id===guTpl.id));
const srcIdx=_buildGuSourceIndex();
const sources=srcIdx[guTpl.id]||[];
if (guTpl.realmCategory!=="immortal_only") sources.push("🌍 Rơi hoang dã Chiến Trường / Tán Tu / Đấu Giá Ngầm Ngũ Vực");
else if (sources.length===0) sources.push("🌟 Bảo Hoàng Thiên / Đấu Giá Tiên Cấp / Thiên Địa Dị Tượng");

const ownedList=(ui.guSystem&&Array.isArray(ui.guSystem.ownedGuList))?ui.guSystem.ownedGuList.filter(x=>x.id===guTpl.id) :[];
const catLbl=guTpl.realmCategory==="immortal_only"?"Tiên Cổ Độc Bản (6–9 Chuyển)" :(guTpl.realmCategory==="ascendable"?"Linh Cổ Thăng Tiên (1–9 Chuyển)" :"Phàm Cổ (1–5 Chuyển)");
const typeLbl={offensive:"⚔️ Công Kích",defensive:"🛡️ Phòng Ngự",movement:"💨 Thân Pháp",support:"💚 Phụ Trợ / Trị Liệu"}[guTpl.type]||guTpl.type;
const artHtml=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(guTpl,96,"gu-codex-big",guTpl.defaultRank) :guTpl.icon;

const rankRows=[];
const rMin=guTpl.minRank||1;const rMax=guTpl.maxRank||5;
for (let r=rMin;r<=rMax;r++) {
const st=(G&&typeof G.computeStatsForRank==="function")?G.computeStatsForRank(guTpl,r) :{power:guTpl.basePower,essenceCost:8};
const essTxt=r>=6?`${st.essenceCost} Tiên Nguyên` :`${st.essenceCost}% Chân Nguyên`;
rankRows.push(`<span class="badge" style="border-color:${r>=6?"#ffd700" :"#5cc995"};color:${r>=6?"#ffd700" :"#e6dfd5"};">${r}C: ⚔️${st.power.toLocaleString("vi-VN")} (${essTxt})</span>`);
}

let modal=document.getElementById("codex-gu-detail-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="codex-gu-detail-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="298";
modal.innerHTML=`
<div class="modal-window" style="max-width:660px;width:95vw;max-height:88dvh;display:flex;flex-direction:column;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="cgd-title" style="margin:0;color:#ffd700;font-size:17px;">📖 Chi Tiết Cổ Trùng</h2>
<button id="cgd-close" class="btn-mini btn-danger">✕ Đóng</button>
</div>
<div id="cgd-body" class="modal-body" style="overflow-y:auto;padding:14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#cgd-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

modal.querySelector("#cgd-title").textContent=`📖 Cẩm Nang Cổ Trùng — ${guTpl.name}`;
modal.querySelector("#cgd-body").innerHTML=`
<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">
<div style="padding:6px;border-radius:12px;border:2px solid #d4af37;background:rgba(8,14,22,0.92);">${artHtml}</div>
<div style="flex:1;min-width:220px;">
<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
<strong style="font-size:18px;color:#ffd700;">${_esc(guTpl.name)}</strong>
${ownedList.length>0?`<span class="badge" style="border-color:#5cc995;color:#7ef7c4;">✅ Đang sở hữu (${ownedList.length} con)</span>` :`<span class="badge" style="border-color:#666;color:#9aa2ac;">Chưa sở hữu</span>`}
</div>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;">
<span class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">${_esc(guTpl.path)}</span>
<span class="badge" style="border-color:#ff9f43;color:#ffd8a8;">${_esc(typeLbl)}</span>
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">${_esc(catLbl)}</span>
</div>
<p class="sub-text mt-5" style="color:#e6dfd5;">${_esc(guTpl.description)}</p>
</div>
</div>

<div class="sim-box mb-10" style="border-color:#5cc995;">
<strong style="color:#7ef7c4;">📊 Thông Số &amp; Sức Mạnh Theo Chuyển Cấp (${rMin} → ${rMax} Chuyển)</strong>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">${rankRows.join("")}</div>
<div class="sub-text mt-5">🍖 <strong>Thức ăn nuôi &amp; thăng chuyển:</strong> ${foodMeta.icon} ${_esc(foodMeta.name)} • ⏳ <strong>Hồi chiêu gốc:</strong> ${guTpl.cooldown||1.5}s • 🎯 <strong>Tầm:</strong> ${guTpl.range||0}px</div>
${guTpl.killerTrait?`<div class="sub-text mt-5" style="color:#ffd700;">⚡ <strong>Đặc tính khi ghép Sát Chiêu:</strong> ${_esc(guTpl.killerTrait.modifierDesc||"")}</div>` :""}
</div>

<div class="sim-box mb-10" style="border-color:#ffd700;">
<strong style="color:#ffd700;">🗺️ Nguồn Kiếm / Cách Thu Thập</strong>
<ul style="margin:6px 0 0 18px;padding:0;font-size:12px;color:#e6dfd5;">
${sources.map(s=>`<li style="margin-bottom:3px;">${_esc(s)}</li>`).join("")}
</ul>
</div>

${craftedBy.length>0?`
<div class="sim-box mb-10" style="border-color:#c278ff;">
<strong style="color:#e0aaff;">⚗️ Cổ Phương Hợp Luyện Ra ${_esc(guTpl.name)}</strong>
${craftedBy.map(r=>{
const ingStr=r.ingredients.map(ing=>{
if (ing.type==="gu") return `🪲 ${(db[ing.id]&&db[ing.id].name)||ing.id}`;
const im=itemDb[ing.id]||{icon:"📦",name:ing.id};
return `${im.icon} ${im.name}`;
}).join(" + ");
return `<div style="font-size:12px;margin-top:4px;">• <strong>${_esc(r.name)}</strong> (${r.resultRank}C): ${_esc(ingStr)}</div>`;
}).join("")}
</div>` :""}

${usedIn.length>0?`
<div class="sim-box" style="border-color:#4ce6ff;">
<strong style="color:#7ef7f0;">🧩 Nguyên Liệu Hợp Luyện Lên Cổ Bậc Cao (${usedIn.length} phương)</strong>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
${usedIn.map(r=>`<span class="badge" style="border-color:#4ce6ff;color:#e6dfd5;">${_esc(r.name)} (${r.resultRank}C)</span>`).join("")}
</div>
</div>` :""}
`;
modal.classList.remove("hidden");
}

function _renderCodexTab() {
const host=document.getElementById("codex-tab-root");
const g=this.game;
const qm=g&&g.questManager;
if (!host|| !g|| !qm) return;

if (!this._codexSubtab) this._codexSubtab="achievements";
if (!this._codexAchCat) this._codexAchCat="all";
if (!this._codexGuSearch) this._codexGuSearch="";
if (!this._codexGuCat) this._codexGuCat="all";
if (!this._codexGuPath) this._codexGuPath="all";
if (!this._codexRecSearch) this._codexRecSearch="";
if (!this._codexMatrixPath) this._codexMatrixPath="Viêm Đạo";

const readyAchCnt=typeof qm.getReadyAchievementCount==="function"?qm.getReadyAchievementCount() :0;
const totalGuCnt=Object.keys((global.GuSystem&&global.GuSystem.GU_DATABASE)||{}).length;
const totalAchCnt=(global.QuestManager&&global.QuestManager.ACHIEVEMENTS_DB)?global.QuestManager.ACHIEVEMENTS_DB.length :0;
const claimedAchCnt=Array.isArray(qm.claimedAchievements)?qm.claimedAchievements.length :0;

const subBtns=[
{id:"achievements",label:`🏆 Thành Tựu (${claimedAchCnt}/${totalAchCnt})${readyAchCnt>0?` • 🎁${readyAchCnt}` :""}`},
{id:"gu_codex",label:`🪲 Cẩm Nang Cổ Trùng (${totalGuCnt})`},
{id:"recipes_matrix",label:"📜 Cổ Phương & Tương Khắc"},
{id:"wildlife_houses",label:"🐾 Sinh Vật & Cổ Ốc"},
{id:"titles_guide",label:"🏅 Danh Hiệu & Từ Điển"}
];

host.innerHTML=`
<div class="filter-tabs mb-10" id="codex-subtabs">
${subBtns.map(b=>`<button class="tab-btn ${this._codexSubtab===b.id?"active" :""}" data-csub="${b.id}">${b.label}</button>`).join("")}
</div>
<div id="codex-subtab-body"></div>
`;

host.querySelectorAll("#codex-subtabs .tab-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
this._codexSubtab=btn.getAttribute("data-csub")||"achievements";
this.renderCodexTab();
});
});

const body=host.querySelector("#codex-subtab-body");
if (this._codexSubtab==="achievements") _renderAchievementsView.call(this,body,qm);
else if (this._codexSubtab==="gu_codex") _renderGuCodexView.call(this,body);
else if (this._codexSubtab==="recipes_matrix") _renderRecipesAndMatrixView.call(this,body);
else if (this._codexSubtab==="wildlife_houses") _renderWildlifeAndHousesView.call(this,body);
else _renderTitlesAndGuideView.call(this,body);
}

// ==============================================================================
// SUBTAB 1: 38 CATEGORIZED ACHIEVEMENTS + MILESTONE PASSIVE BONUSES
// ==============================================================================
function _renderAchievementsView(body,qm) {
const allAchs=(global.QuestManager&&global.QuestManager.ACHIEVEMENTS_DB)||[];
const claimedSet=new Set(Array.isArray(qm.claimedAchievements)?qm.claimedAchievements :[]);
const claimedCnt=claimedSet.size;
const readyCnt=typeof qm.getReadyAchievementCount==="function"?qm.getReadyAchievementCount() :0;
const pct=Math.round((claimedCnt / Math.max(1,allAchs.length))*100);
const achTier=Math.floor(claimedCnt / 4);
const nextTierAt=(achTier + 1)*4;

const catDefs=[
{id:"all",label:"Tất Cả"},
{id:"ready",label:`🎁 Có Thể Nhận (${readyCnt})`},
{id:"combat",label:"⚔️ Chiến Đấu"},
{id:"gu",label:"🪲 Cổ & Cổ Ốc"},
{id:"regions",label:"🌍 Ngũ Vực"},
{id:"blessed",label:(this.aperture&&this.aperture.rank>=8)?"🌌 Động Thiên" :"🏡 Phúc Địa"},
{id:"world",label:"🌊 Nghịch Lưu & Thế Lực"}
];

const filtered=allAchs.filter(a=>{
const isClaimed=claimedSet.has(a.id);
const cur=qm.getAchievementProgress(a);
const isReady= !isClaimed&&cur>=a.target;
if (this._codexAchCat==="ready") return isReady;
if (this._codexAchCat!=="all"&&(a.cat||"world")!==this._codexAchCat) return false;
return true;
}).sort((a,b)=>{
const ra=(!claimedSet.has(a.id)&&qm.getAchievementProgress(a)>=a.target)?0 :(claimedSet.has(a.id)?2 :1);
const rb=(!claimedSet.has(b.id)&&qm.getAchievementProgress(b)>=b.target)?0 :(claimedSet.has(b.id)?2 :1);
return ra - rb;
});

body.innerHTML=`
<div class="card-box mb-10" style="border-color:#ffd700;background:linear-gradient(110deg,rgba(28,22,12,0.92),rgba(10,14,22,0.96));">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div style="flex:1;min-width:240px;">
<strong style="color:#ffd700;font-size:15.5px;">🏆 Tiến Độ Thành Tựu: ${claimedCnt} / ${allAchs.length} (${pct}%) • Bậc Phúc Duyên: Lv.${achTier}</strong>
<div class="progress-track mt-5" style="height:8px;"><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#d4af37,#7ef7c4);"></div></div>
<div class="sub-text mt-5" style="color:#7ef7c4;">
✨ <strong>Nội tại Thành Tựu đang cộng (mỗi 4 thành tựu +1 bậc):</strong>
<strong>+${achTier*4}% HP</strong> • <strong>+${achTier*3}% ATK</strong> • <strong>+${achTier*5}% Nguyên Thạch</strong>
${claimedCnt<allAchs.length?` <span style="color:#ffd700;">(Còn ${Math.max(1,nextTierAt - claimedCnt)} thành tựu nữa lên Lv.${achTier + 1})</span>` :" (Đỉnh Phong!)"}
</div>
</div>
<button id="btn-codex-claim-all-ach" class="btn-primary" style="padding:9px 16px;font-size:13px;" ${readyCnt<=0?"disabled" :""}>
🎁 Nhận Tất Cả Thành Tựu (${readyCnt})
</button>
</div>
</div>

<div class="filter-tabs mb-10" id="codex-ach-cats">
${catDefs.map(c=>`<button class="tab-btn ${this._codexAchCat===c.id?"active" :""}" data-acat="${c.id}">${c.label}</button>`).join("")}
</div>

<div class="split-2">
${filtered.length===0?`<p class="empty-hint" style="grid-column:1/-1;">Không có thành tựu nào trong nhóm lọc này.</p>` :filtered.map(ach=>{
const cur=qm.getAchievementProgress(ach);
const isClaimed=claimedSet.has(ach.id);
const isReady= !isClaimed&&cur>=ach.target;
const barPct=Math.min(100,Math.round((cur / Math.max(1,ach.target))*100));
return `
<div class="list-card" style="${isClaimed?"border-color:#5cc995;opacity:0.84;" :(isReady?"border-color:#ffd700;background:rgba(52,40,12,0.52);" :"")}">
<div class="list-card-header" style="gap:6px;flex-wrap:wrap;">
<span>${ach.icon} <strong style="color:${isReady?"#ffd700" :(isClaimed?"#7ef7c4" :"#f2e9d8")};">${_esc(ach.name)}</strong></span>
<span class="badge" style="border-color:${isClaimed?"#5cc995" :(isReady?"#ffd700" :"#555")};color:${isClaimed?"#7ef7c4" :(isReady?"#ffd700" :"#cfd8dc")};">${isClaimed?"✅ Đã Nhận" :`${Math.min(cur,ach.target).toLocaleString("vi-VN")} / ${ach.target.toLocaleString("vi-VN")}`}</span>
</div>
<p class="sub-text" style="margin:3px 0;">${_esc(ach.desc)}</p>
<div class="progress-track" style="height:5px;margin:4px 0;"><div class="progress-fill" style="width:${barPct}%;background:${isClaimed?"#5cc995" :(isReady?"#ffd700" :"#4ce6ff")};"></div></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;flex-wrap:wrap;">
<span style="font-size:11.5px;color:#ffd700;">💎 +${(ach.rewardStones||0).toLocaleString("vi-VN")} • ☯ +${ach.rewardHumanQi||0} Nhân Khí${ach.rewardImmStones?` • 🌟 +${ach.rewardImmStones}` :""}</span>
${isReady?`<button class="btn-mini btn-primary btn-codex-claim-ach" data-ach="${_esc(ach.id)}">🎁 Nhận Thưởng</button>` :""}
</div>
</div>`;
}).join("")}
</div>`;

body.querySelectorAll("#codex-ach-cats .tab-btn").forEach(btn=>{
btn.addEventListener("click",()=>{this._codexAchCat=btn.getAttribute("data-acat")||"all";this.renderCodexTab();});
});
const bAll=body.querySelector("#btn-codex-claim-all-ach");
if (bAll) {
bAll.addEventListener("click",()=>{
const res=qm.claimAllReadyAchievements();
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&global.vanCoSfx) global.vanCoSfx.play("victory");
this.updateHubTopbar();
this.renderCodexTab();
});
}
body.querySelectorAll(".btn-codex-claim-ach").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=qm.claimAchievement(btn.getAttribute("data-ach"));
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&global.vanCoSfx) global.vanCoSfx.play("refine_ok");
this.updateHubTopbar();
this.renderCodexTab();
});
});
}

// ==============================================================================
// SUBTAB 2: CẨM NANG 212 CỔ TRÙNG (FULL HD VISUAL COMPENDIUM + DETAIL INSPECTOR)
// ==============================================================================
function _renderGuCodexView(body) {
const db=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const allGus=Object.values(db).filter(Boolean);
const ownedIds=new Set((this.guSystem&&Array.isArray(this.guSystem.ownedGuList))?this.guSystem.ownedGuList.map(g=>g.id) :[]);
const paths=[...new Set(allGus.map(g=>g.path).filter(Boolean))].sort();
const srcIdx=_buildGuSourceIndex();

const q=(this._codexGuSearch||"").trim().toLowerCase();
const cat=this._codexGuCat||"all";
const pFilter=this._codexGuPath||"all";

const filtered=allGus.filter(g=>{
if (cat==="owned"&& !ownedIds.has(g.id)) return false;
if (cat==="missing"&&ownedIds.has(g.id)) return false;
if (cat!=="all"&&cat!=="owned"&&cat!=="missing"&&g.realmCategory!==cat) return false;
if (pFilter!=="all"&&g.path!==pFilter) return false;
if (q&& !(g.name||"").toLowerCase().includes(q)&& !(g.path||"").toLowerCase().includes(q)) return false;
return true;
}).sort((a,b)=>(a.defaultRank - b.defaultRank)||(a.path||"").localeCompare(b.path||""));

const ownedPct=Math.round((ownedIds.size / Math.max(1,allGus.length))*100);
body.innerHTML=`
<div class="card-box mb-10" style="border-color:#4ce6ff;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
<div>
<strong style="color:#ffd700;font-size:15px;">🪲 Cẩm Nang Cổ Trùng Đại Toàn — Đã Sưu Tầm: ${ownedIds.size} / ${allGus.length} (${ownedPct}%)</strong>
<div class="sub-text">Nhấn vào bất kỳ lá bài Cổ Trùng nào để xem đầy đủ <strong>Chỉ số theo từng Chuyển, Cổ Phương hợp luyện &amp; Nguồn Kiếm</strong>!</div>
</div>
<span class="badge" style="border-color:#7ef7f0;color:#7ef7f0;">Hiển thị: ${filtered.length} loài</span>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
<input id="codex-gu-search" type="text" value="${_esc(this._codexGuSearch)}" placeholder="🔍 Tìm tên Cổ Trùng hoặc Lưu Phái..." style="flex:1;min-width:190px;">
<select id="codex-gu-cat" style="width:auto;">
<option value="all" ${cat==="all"?"selected" :""}>Tất Cả (${allGus.length})</option>
<option value="mortal_only" ${cat==="mortal_only"?"selected" :""}>Phàm Cổ (1–5 Chuyển)</option>
<option value="ascendable" ${cat==="ascendable"?"selected" :""}>Linh Cổ (1–9 Chuyển)</option>
<option value="immortal_only" ${cat==="immortal_only"?"selected" :""}>Tiên Cổ (6–9 Chuyển)</option>
<option value="owned" ${cat==="owned"?"selected" :""}>✅ Đã Sở Hữu (${ownedIds.size})</option>
<option value="missing" ${cat==="missing"?"selected" :""}>🔒 Chưa Sở Hữu (${allGus.length - ownedIds.size})</option>
</select>
<select id="codex-gu-path" style="width:auto;">
<option value="all">Tất Cả ${paths.length} Lưu Phái</option>
${paths.map(p=>`<option value="${_esc(p)}" ${pFilter===p?"selected" :""}>${_esc(p)}</option>`).join("")}
</select>
</div>
</div>

<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:10px;">
${filtered.map(g=>{
const has=ownedIds.has(g.id);
const artHtml=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(g,60,"gu-codex-art",g.defaultRank) :g.icon;
const catLbl=g.realmCategory==="immortal_only"?"Tiên Cổ 6–9C" :(g.realmCategory==="ascendable"?"Linh Cổ 1–9C" :"Phàm Cổ 1–5C");
const catCol=g.realmCategory==="immortal_only"?"#ffd700" :(g.realmCategory==="ascendable"?"#7ef7c4" :"#a8c4d9");
const firstSrc=(srcIdx[g.id]&&srcIdx[g.id][0])||(g.realmCategory==="immortal_only"?"🌟 Bảo Hoàng Thiên / Dị Tượng" :"🌍 Chiến Trường / Ngũ Vực");
return `
<div class="list-card codex-gu-card" data-gid="${_esc(g.id)}" style="cursor:pointer;border-color:${has?"#ffd700" :catCol};flex-direction:row;align-items:center;gap:10px;padding:8px 10px;">
<div style="flex-shrink:0;">${artHtml}</div>
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${catCol};font-size:12.5px;">${_esc(g.name)}</strong>
${has?`<span class="badge" style="border-color:#5cc995;color:#7ef7c4;font-size:9px;">✓ Có</span>` :""}
</div>
<div style="font-size:10.5px;color:#ffd700;margin-top:1px;">${_esc(g.path)} • ${catLbl}</div>
<div class="sub-text" style="font-size:10.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_esc(firstSrc)}</div>
</div>
</div>`;
}).join("")}
</div>`;

const sInp=body.querySelector("#codex-gu-search");
if (sInp) sInp.addEventListener("input",()=>{this._codexGuSearch=sInp.value;this.renderCodexTab();});
const cSel=body.querySelector("#codex-gu-cat");
if (cSel) cSel.addEventListener("change",()=>{this._codexGuCat=cSel.value;this.renderCodexTab();});
const pSel=body.querySelector("#codex-gu-path");
if (pSel) pSel.addEventListener("change",()=>{this._codexGuPath=pSel.value;this.renderCodexTab();});
body.querySelectorAll(".codex-gu-card").forEach(card=>{
card.addEventListener("click",()=>{
const tpl=db[card.getAttribute("data-gid")];
if (tpl) _openGuDetailCodexModal(tpl,this);
});
});
}

// ==============================================================================
// SUBTAB 3: CỔ PHƯƠNG + 12 ĐẶC TÍNH THÔN PHỆ + MA TRẬN TƯƠNG KHẮC 21 LƯU PHÁI
// ==============================================================================
function _renderRecipesAndMatrixView(body) {
const db=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const recs=(global.VanCoGuData&&global.VanCoGuData.REFINEMENT_RECIPES)||[];
const unlockedRecs=new Set((this.guSystem&&Array.isArray(this.guSystem.unlockedRecipeIds))?this.guSystem.unlockedRecipeIds :[]);
const M=global.VanCoDaoMatrix;
const TF=global.VanCoGuTraitFusion;

const q=(this._codexRecSearch||"").trim().toLowerCase();
const filtRecs=recs.filter(r=> !q||(r.name||"").toLowerCase().includes(q)||(r.description||"").toLowerCase().includes(q));

const allPaths=M?M.ALL_21_PATHS :["Viêm Đạo"];
const selPath=allPaths.includes(this._codexMatrixPath)?this._codexMatrixPath :allPaths[0];
const cInfo=M?M.getCounterInfoForPath(selPath) :{counters:[],counteredBy:[],reason:""};

body.innerHTML=`
<div class="card-box mb-10" style="border-color:#00e5ff;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<h3 style="margin:0;color:#00e5ff;">⚔️ Tra Cứu Ma Trận Tương Khắc 21 Lưu Phái</h3>
<select id="codex-matrix-select" style="width:auto;min-width:190px;">
${allPaths.map(p=>`<option value="${_esc(p)}" ${p===selPath?"selected" :""}>${_esc(p)}</option>`).join("")}
</select>
</div>
<div class="split-2 mt-10">
<div class="sim-box" style="border-color:#7ef7c4;">
<strong style="color:#7ef7c4;">💥 ${_esc(selPath)} KHẮC CHẾ (+35% Phá Khí &amp; +10 Phá Thế):</strong>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
${cInfo.counters.map(p=>`<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">${_esc(p)}</span>`).join("")}
</div>
<p class="sub-text mt-5">${_esc(cInfo.reason)}</p>
</div>
<div class="sim-box" style="border-color:#ff8a8a;">
<strong style="color:#ff8a8a;">🛡️ BỊ KHẮC NGƯỢC (-15% sát thương nếu chưa đạt Đại Sư):</strong>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
${cInfo.counteredBy.map(p=>`<span class="badge" style="border-color:#ff8a8a;color:#ff8a8a;">${_esc(p)}</span>`).join("")}
</div>
<p class="sub-text mt-5">Đạt cảnh giới <strong>Đại Sư</strong> ở ${_esc(selPath)} sẽ miễn nhiễm hoàn toàn hình phạt Nghịch Khắc!</p>
</div>
</div>
</div>

<div class="split-2">
<div class="card-box">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
<h3 style="margin:0;">📜 Bách Khoa Cổ Phương (${filtRecs.length}/${recs.length})</h3>
<input id="codex-rec-search" type="text" value="${_esc(this._codexRecSearch)}" placeholder="🔍 Tìm Cổ Phương..." style="max-width:190px;">
</div>
<div class="scroll-list" style="max-height:460px;display:flex;flex-direction:column;gap:6px;">
${filtRecs.map(r=>{
const isUnl=r.unlockedByDefault||unlockedRecs.has(r.id);
const resGu=db[r.resultGuId];
const artHtml=(resGu&&global.vanCoGuArt)?global.vanCoGuArt.renderImgHtml(resGu,34,"gu-inline-art",r.resultRank) :"⚗️";
const ings=r.ingredients.map(ing=>{
if (ing.type==="gu") return `🪲 ${(db[ing.id]&&db[ing.id].name)||ing.id}`;
const im=itemDb[ing.id]||{icon:"📦",name:ing.id};
return `${im.icon} ${im.name}`;
}).join(" + ");
return `
<div class="list-card" style="border-color:${isUnl?"#5cc995" :"#3c3429"};padding:7px 9px;">
<div style="display:flex;align-items:center;gap:8px;">
${artHtml}
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;gap:4px;">
<strong style="color:${r.resultRank>=6?"#ffd700" :"#7ef7f0"};font-size:12px;">${_esc(r.name)} (${r.resultRank}C)</strong>
<span class="badge" style="font-size:9.5px;">${isUnl?"🔓 Đã Biết" :"🔒 Tàn Phương"}</span>
</div>
<div class="sub-text" style="font-size:10.5px;">${_esc(ings)} • Tỷ lệ gốc: ${Math.round((r.baseSuccessRate||0.5)*100)}%</div>
</div>
</div>
</div>`;
}).join("")}
</div>
</div>

<div class="card-box">
<h3 style="margin:0 0 8px 0;">🐉 12 Đặc Tính Thôn Phệ Kế Thừa</h3>
<div class="scroll-list" style="max-height:460px;display:flex;flex-direction:column;gap:6px;">
${TF?Object.values(TF.TRAIT_CATALOG).map(tr=>`
<div class="list-card" style="border-color:${tr.color};padding:7px 9px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<strong style="color:${tr.color};font-size:12.5px;">${tr.icon} ${_esc(tr.name)}</strong>
<span class="badge" style="font-size:10px;">${_esc(tr.paths.join(" / "))}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${_esc(tr.desc)}</div>
</div>`).join("") :""}
</div>
</div>
</div>`;

const mSel=body.querySelector("#codex-matrix-select");
if (mSel) mSel.addEventListener("change",()=>{this._codexMatrixPath=mSel.value;this.renderCodexTab();});
const rInp=body.querySelector("#codex-rec-search");
if (rInp) rInp.addEventListener("input",()=>{this._codexRecSearch=rInp.value;this.renderCodexTab();});
}

// ==============================================================================
// SUBTAB 4: CẨM NANG 20 SINH VẬT PHÚC ĐỊA & 10 TIÊN CỔ ỐC
// ==============================================================================
function _renderWildlifeAndHousesView(body) {
const C=global.BlessedLandCreatures;
const bl=this.game&&this.game.blessedLand;
const discSet=new Set((bl&&Array.isArray(bl.discoveredSpecies))?bl.discoveredSpecies :[]);
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const ghD=global.VanCoGuHouseData;
const ghSys=this.game&&this.game.guHouse;

body.innerHTML=`
<div class="card-box mb-10" style="border-color:#7ef7c4;">
<h3 style="margin:0 0 8px 0;color:#7ef7c4;">🐾 Bách Thú Đồ Giám ${(this.aperture&&this.aperture.rank>=8)?"Động Thiên" :"Phúc Địa"} (${discSet.size} / ${C?C.SPECIES_LIST.length :20} Loài Đã Gặp)</h3>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:8px;">
${C?C.SPECIES_LIST.map(sp=>{
const found=discSet.has(sp.id);
const fMeta=itemDb[sp.favoriteFood]||{icon:"🌿",name:sp.favoriteFood||"Linh Thảo"};
return `
<div class="list-card" style="border-color:${found?"#5cc995" :"#38404a"};flex-direction:row;align-items:center;gap:10px;padding:7px 9px;">
<canvas class="codex-sp-cv" data-spid="${_esc(sp.id)}" width="74" height="62" style="border-radius:6px;border:1px solid #d4af37;background:#091118;flex-shrink:0;"></canvas>
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${found?"#ffd700" :"#cfd8dc"};font-size:12px;">${_esc(sp.name)}</strong>
<span class="badge" style="font-size:9px;">${found?"✅ Đã Gặp" :_esc(sp.rarity)}</span>
</div>
<div style="font-size:10.5px;color:#7ef7c4;margin-top:2px;">🍖 Ưa thích: ${fMeta.icon} ${_esc(fMeta.name)}</div>
<div class="sub-text" style="font-size:10px;margin-top:1px;">✨ ${_esc(sp.ecoDesc||sp.desc)}</div>
</div>
</div>`;
}).join("") :""}
</div>
</div>

<div class="card-box" style="border-color:#ffd700;">
<h3 style="margin:0 0 8px 0;color:#ffd700;">🏛️ Cẩm Nang 10 Tòa Tiên Cổ Ốc &amp; Tam Tài Cộng Hưởng</h3>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px;">
${ghD?ghD.GU_HOUSES.map(h=>{
const owned=Boolean(ghSys&&ghSys.getOwnedHouse(h.id));
return `
<div class="list-card" style="border-color:${owned?"#ffd700" :h.color};padding:8px 10px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<strong style="color:${h.color};font-size:13px;">${h.icon} ${_esc(h.name)}</strong>
<span class="badge" style="border-color:${h.color};color:${h.color};font-size:9.5px;">${_esc(h.roleLabel||"")} • ${h.rank}C ${owned?"✓" :""}</span>
</div>
<div class="sub-text" style="font-size:10.5px;margin-top:3px;">${_esc(h.desc)}</div>
<div style="font-size:10.5px;color:#ff9f43;margin-top:3px;">⚡ Đại Chiêu: <strong>${_esc(h.ultimate.name)}</strong></div>
</div>`;
}).join("") :""}
</div>
</div>`;

if (C) {
body.querySelectorAll(".codex-sp-cv").forEach(cv=>{
C.renderPortraitToCanvas(cv,cv.getAttribute("data-spid"));
});
}
}

// ==============================================================================
// SUBTAB 5: 14 DANH HIỆU GIANG HỒ & TỪ ĐIỂN CỔ ĐẠO
// ==============================================================================
function _renderTitlesAndGuideView(body) {
const TS=global.VanCoTitleSystem;
const pl=this.player;
const unlockedSet=new Set((pl&&Array.isArray(pl.unlockedTitles))?pl.unlockedTitles :["so_nhap_co_do"]);
const eqId=(pl&&pl.equippedTitleId)||"so_nhap_co_do";
if (TS&&this.game) TS.evaluateAndUnlock(this.game,false);

body.innerHTML=`
<div class="card-box mb-10" style="border-color:#7ef7f0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:15px;">📖 Từ Điển Thuật Ngữ &amp; Cẩm Nang Tân Thủ Cổ Chân Nhân</strong>
<p class="sub-text mt-5">Tra cứu toàn bộ thuật ngữ (*Đạo Ngân, Thập Tuyệt Thể, Nghịch Lưu Hà, Phúc Địa, Tam Tài Cổ Ốc...*) và danh sách nhiệm vụ tân thủ.</p>
</div>
<button id="btn-codex-open-glossary" class="btn-accent" style="padding:8px 16px;">📖 Mở Từ Điển &amp; Hướng Dẫn Đầy Đủ</button>
</div>
</div>

<div class="card-box" style="border-color:#ffd700;">
<h3 style="margin:0 0 8px 0;color:#ffd700;">🏅 14 Danh Hiệu Giang Hồ &amp; Tiên Đạo (${unlockedSet.size}/${TS?TS.JIANGHU_TITLES.length :14} Đã Mở)</h3>
<div class="maps-grid">
${TS?TS.JIANGHU_TITLES.map(t=>{
const isUnl=unlockedSet.has(t.id);
const isEq=(t.id===eqId);
return `
<div class="list-card" style="border-color:${isEq?"#ffd700" :(isUnl?t.color :"#333842")};opacity:${isUnl?1 :0.66};">
<div class="list-card-header" style="gap:6px;flex-wrap:wrap;">
<strong style="color:${isUnl?t.color :"#9aa2ac"};font-size:13px;">${_esc(t.name)}</strong>
<span class="badge" style="border-color:${isEq?"#ffd700" :(isUnl?"#5cc995" :"#555")};color:${isEq?"#ffd700" :(isUnl?"#7ef7c4" :"#888")};">${isEq?"✅ Đang Đeo" :(isUnl?"🔓 Đã Mở" :"🔒 Chưa Đạt")}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:2px;">Điều kiện: ${_esc(t.reqText)}</div>
<div style="font-size:11.5px;color:#7ef7c4;margin-top:3px;">✨ Cộng chỉ số: <strong>${_esc(TS.formatTitleBonuses(t))}</strong></div>
${isUnl&& !isEq?`<button class="btn-mini btn-primary codex-btn-eq-title mt-5" data-tid="${_esc(t.id)}">🏅 Trang Bị Danh Hiệu</button>` :""}
</div>`;
}).join("") :""}
</div>
</div>`;

const bGloss=body.querySelector("#btn-codex-open-glossary");
if (bGloss) bGloss.addEventListener("click",()=>{
if (global.GuideAndOnboardingUI&&typeof global.GuideAndOnboardingUI.openGuideModal==="function") {
global.GuideAndOnboardingUI.openGuideModal();
}
});
body.querySelectorAll(".codex-btn-eq-title").forEach(btn=>{
btn.addEventListener("click",()=>{
if (!pl||typeof pl.equipTitle!=="function") return;
const res=pl.equipTitle(btn.getAttribute("data-tid"));
this.addLog(res.message,res.success?"loot" :"warning");
this.updateHubTopbar();
this.renderCodexTab();
if (this.game) this.game.autoSaveNow("equip_title");
});
});
}

global.CodexAndAchievementsUI={
renderCodexTab:_renderCodexTab,
openGuDetailModal:_openGuDetailCodexModal
};
})(window);

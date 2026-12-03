(function (global) {
"use strict";

// ==============================================================================
// UNIVERSAL IN-MAP QUICK BAG (I) & APERTURE / GU STORAGE (O) OVERLAY (v76)
// Works seamlessly across:
// - Chiến Trường (25 Ải chính + 6 Bí Cảnh / Farm Quái)
// - Cốt Truyện Tam Vương Truyền Thừa
// - Bên Trong Phúc Địa (Khám Phá)
// - Nghịch Lưu Hà Vô Tận
// ==============================================================================

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;")
.replace(/'/g,"&#39;");
}

class QuickBagApertureUI {
constructor() {
this._modal=null;
this._isOpen=false;
this.activeTab="bag"; // "bag" | "gu" | "aperture"
this.bagFilter="all";
this.guFilter="all";
this.selectedEquipSlot=0;
this._bound=false;
this._bindGlobalHotkeys();
}

_getGame() {
return global.vanCoTienDoGame||null;
}

isOpen() {
return Boolean(this._isOpen&&this._modal&& !this._modal.classList.contains("hidden"));
}

_canOpenInCurrentContext() {
const g=this._getGame();
if (!g|| !g.player|| !g.aperture) return false;
if (g.currentScreen==="creation"|| !g.aperture.isAwakened||g.isPermadead) return false;
if (global.vanCoSettings&&(global.vanCoSettings.isOpen()||global.vanCoSettings.isListeningKey())) return false;
return true;
}

_getActiveContextTag() {
const g=this._getGame();
if (!g) return "hub";
if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) return "five_regions";
if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) return "blessed_land";
if (g.reverseFlow&&g.reverseFlow.arena&&g.reverseFlow.arena.active) return "reverse_flow";
if (g.threeKingsStory&&g.currentScreen==="tk_story") return "tk_story";
if (g.currentScreen==="battle") return "battle";
return "hub";
}

_bindGlobalHotkeys() {
if (this._bound) return;
this._bound=true;
// Capture phase ensures Escape / I / O intercept cleanly before battle/story retreat handlers!
window.addEventListener("keydown",(e)=>{
const tag=document.activeElement?document.activeElement.tagName.toLowerCase() :"";
if (tag==="input"||tag==="select"||tag==="textarea") return;
if (global.vanCoSettings&&(global.vanCoSettings.isOpen()||global.vanCoSettings.isListeningKey())) return;

if (this.isOpen()&&e.code==="Escape") {
e.preventDefault();
e.stopImmediatePropagation();
this.close();
return;
}

if (e.repeat) return;
const st=global.vanCoSettings;
const isBagKey=st?st.isActionKey("openBag",e.code) :(e.code==="KeyI");
const isApKey=st?st.isActionKey("openAperture",e.code) :(e.code==="KeyO");
if (!isBagKey&& !isApKey) return;
if (!this._canOpenInCurrentContext()) return;

const targetTab=isBagKey?"bag" :"gu";
e.preventDefault();
e.stopImmediatePropagation();
if (this.isOpen()&&this.activeTab===targetTab) {
this.close();
} else if (this.isOpen()&&isApKey&&this.activeTab==="gu") {
this.activeTab="aperture";
this.render();
} else {
this.open(targetTab);
}
},true);
}

_ensureModal() {
if (this._modal) return this._modal;
let m=document.getElementById("quick-bag-aperture-modal");
if (!m) {
m=document.createElement("div");
m.id="quick-bag-aperture-modal";
m.className="modal-backdrop hidden qba-backdrop";
m.innerHTML=`
<div class="modal-window qba-window">
<div class="modal-header qba-header">
<div class="qba-title-wrap">
<h2 id="qba-title" style="margin:0;font-size:16.5px;color:#ffd700;">🎒 Hành Trang • Không Khiếu • Kho Cổ</h2>
<span id="qba-context-pill" class="badge" style="border-color:#7ef7f0;color:#7ef7f0;font-size:10.5px;"></span>
</div>
<div class="qba-header-right">
<div class="qba-tabs">
<button class="btn-mini qba-tab-btn" data-qtab="bag">🎒 Kho Đồ [I]</button>
<button class="btn-mini qba-tab-btn" data-qtab="gu">🪲 Kho Cổ Trùng [O]</button>
<button class="btn-mini qba-tab-btn" data-qtab="roles">🎯 Gán Cổ</button>
<button class="btn-mini qba-tab-btn" data-qtab="aperture">☯️ Không Khiếu</button>
<button class="btn-mini qba-tab-btn" data-qtab="gu_house">🏛️ Cổ Ốc (3 Ô)</button>
</div>
<button id="qba-close-btn" class="btn-mini btn-danger" title="Đóng (Esc)">✕ Đóng</button>
</div>
</div>
<div id="qba-stats-strip" class="qba-stats-strip"></div>
<div id="qba-body" class="modal-body qba-body"></div>
</div>
`;
document.body.appendChild(m);
m.querySelector("#qba-close-btn").addEventListener("click",()=>this.close());
m.addEventListener("click",(e)=>{if (e.target===m) this.close();});
m.querySelectorAll(".qba-tab-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
this.activeTab=btn.getAttribute("data-qtab")||"bag";
if (global.vanCoSfx) global.vanCoSfx.play("tab");
this.render();
});
});
}
this._modal=m;
return m;
}

open(tab="bag") {
if (!this._canOpenInCurrentContext()) return false;
this.activeTab=tab||"bag";
const m=this._ensureModal();
this._isOpen=true;
m.classList.remove("hidden");
const g=this._getGame();
if (g&&typeof g.resetAllInputs==="function") g.resetAllInputs();
if (g&&g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) {
g.blessedLand.explorer.keys={};
g.blessedLand.explorer._ptrDown=false;
}
if (g&&g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) {
g.fiveRegions.explorer.keys={};
g.fiveRegions.explorer._ptrDown=false;
}
if (g&&g.threeKingsStory&&g.currentScreen==="tk_story") {
g.threeKingsStory._keys={};
}
this.render();
if (global.vanCoSfx) global.vanCoSfx.play("click");
return true;
}

close() {
this._isOpen=false;
if (this._modal) this._modal.classList.add("hidden");
this._syncAllLiveHUDs();
}

_syncAllLiveHUDs() {
const g=this._getGame();
if (!g) return;
if (g.ui) {
g.ui.updateHubTopbar();
if (g.currentScreen==="battle") {
g.ui.updateBattleHUD();
g.ui.updateQuickbars();
} else if (g.currentScreen==="hub") {
g.ui.renderActiveHubTab();
}
}
if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) {
if (typeof g.blessedLand.explorer._syncGuHotbar==="function") g.blessedLand.explorer._syncGuHotbar(true);
}
if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) {
if (typeof g.fiveRegions.explorer._syncGuHotbar==="function") g.fiveRegions.explorer._syncGuHotbar(true);
}
}

_notify(msg,type="system") {
const g=this._getGame();
if (g&&g.ui&&typeof g.ui.addLog==="function") g.ui.addLog(msg,type);
if (g&&g.ui&&typeof g.ui.showToast==="function") g.ui.showToast(msg,type);
if (g&&g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) {
const ex=g.blessedLand.explorer;
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 38,text:String(msg).slice(0,54),color:type==="warning"||type==="danger"?"#ff9f43" :"#7ef7c4",life:1.5,maxLife:1.5});
}
}

_castGuInCurrentWorld(gu) {
const g=this._getGame();
if (!g|| !gu) return;
const lk=(g.guSystem&&typeof g.guSystem.getGuLockInfo==="function")?g.guSystem.getGuLockInfo(gu.instanceId) :null;
if (lk) {
this._notify(`🔒 ${lk.reason}`,"warning");
return;
}
const ctxTag=this._getActiveContextTag();
if (ctxTag==="five_regions"&&g.fiveRegions&&g.fiveRegions.explorer) {
const ok=g.fiveRegions.explorer.castGuInstanceDirect(gu);
if (ok) {this.close();} else {this.render();}
return;
}
if (ctxTag==="blessed_land"&&g.blessedLand&&g.blessedLand.explorer) {
const ok=g.blessedLand.explorer.castGuInstanceDirect(gu);
if (ok) {
this.close();
} else {
this.render();
}
return;
}
if (ctxTag==="battle"&&g.combat&&g.guSystem) {
const ok=(typeof g.combat.activateGuInstanceDirect==="function")
?g.combat.activateGuInstanceDirect(gu)
:false;
if (ok) {
this.close();
} else {
this.render();
}
return;
}
if (ctxTag==="tk_story") {
this._notify("🦋 Trong Tam Vương Phúc Địa, Địa Linh Bá Quy đang áp chế cổ trùng ngoài cốt truyện — chỉ dùng được Đạo cụ/Thảo dược trong Kho Đồ!","warning");
return;
}
if (ctxTag==="reverse_flow") {
this._notify("🌊 Trong Nghịch Lưu Hà cấm toàn bộ Cổ Trùng — chỉ có thể đấm đá tay không!","warning");
return;
}
this._notify("Hãy vào Chiến Trường, Ngũ Vực hoặc Phúc Địa/Động Thiên để thúc giục Cổ Trùng trực tiếp!","system");
}

_castKillerMoveInCurrentWorld(move) {
const g=this._getGame();
if (!g|| !move) return;
const ctxTag=this._getActiveContextTag();
if (ctxTag==="five_regions"&&g.fiveRegions&&g.fiveRegions.explorer) {
const ok=g.fiveRegions.explorer.castKillerMoveDirect(move);
if (ok) this.close(); else this.render();
return;
}
if (ctxTag==="blessed_land"&&g.blessedLand&&g.blessedLand.explorer) {
const ok=g.blessedLand.explorer.castKillerMoveDirect(move);
if (ok) this.close(); else this.render();
return;
}
if (ctxTag==="battle"&&g.combat&&typeof g.combat.activateKillerMoveDirect==="function") {
const ok=g.combat.activateKillerMoveDirect(move);
if (ok) this.close(); else this.render();
return;
}
this._notify("Hãy vào Chiến Trường, Ngũ Vực hoặc Phúc Địa/Động Thiên để thi triển Sát Chiêu trực tiếp!","system");
}

render() {
if (!this._modal) return;
const g=this._getGame();
if (!g|| !g.player|| !g.aperture) return;
const pl=g.player;
const ap=g.aperture;
const ctxTag=this._getActiveContextTag();
const ctxLabels={
five_regions:"🌍 Đang Du Ngoạn Ngũ Vực (Dùng Cổ Trực Tiếp!)",
blessed_land:(g&&g.aperture&&g.aperture.rank>=8)?"🌌 Đang ở Bên Trong Động Thiên (Dùng Cổ Trực Tiếp!)" :"🏡 Đang ở Bên Trong Phúc Địa (Dùng Cổ Trực Tiếp!)",
battle:"⚔️ Đang trong Chiến Trường / Bí Cảnh",
tk_story:"🦋 Đang trong Tam Vương Truyền Thừa",
reverse_flow:"🌊 Đang trong Nghịch Lưu Hà",
hub:"🏯 Đại Bản Doanh"
};
const pill=this._modal.querySelector("#qba-context-pill");
if (pill) pill.textContent=ctxLabels[ctxTag]||"";

this._modal.querySelectorAll(".qba-tab-btn").forEach(b=>{
b.classList.toggle("active",b.getAttribute("data-qtab")===this.activeTab);
});

// Top live stats strip
const essStr=ap.isImmortal
?`🌟 ${Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0).toFixed(1)} ${ap.getEssenceQualityName()}`
:`💧 ${Number(ap.currentEssence||0).toFixed(1)}% / ${ap.aptitude?ap.aptitude.maxSeaPercent :100}% Chân Nguyên`;

const strip=this._modal.querySelector("#qba-stats-strip");
strip.innerHTML=`
<span>❤️ <strong>${Math.ceil(pl.hp)}/${Math.ceil(pl.maxHp)}</strong></span>
<span>🧠 <strong>${Math.floor(pl.mental)}/${Math.ceil(pl.maxMental)}</strong></span>
<span style="color:#7ef7f0;">${_esc(essStr)}</span>
<span style="color:#ffd700;">💎 <strong>${Math.floor(pl.primevalStones||0).toLocaleString("vi-VN")}</strong></span>
<span style="color:#7ef7c4;">🌟 <strong>${Math.floor(pl.immortalStones||0).toLocaleString("vi-VN")}</strong></span>
<span class="sub-text">${_esc(ap.getRealmDisplayName())}</span>
`;

const body=this._modal.querySelector("#qba-body");
if (this.activeTab==="bag") this._renderBagTab(body);
else if (this.activeTab==="gu") this._renderGuTab(body);
else if (this.activeTab==="roles") this._renderGuRolesQuickTab(body);
else if (this.activeTab==="gu_house") this._renderGuHouseQuickTab(body);
else this._renderApertureTab(body);
}

_renderGuRolesQuickTab(body) {
const g=this._getGame();
if (!g|| !g.ui|| !g.ui.guRoleUI) {
body.innerHTML=`<p class="empty-hint">Hệ thống phân công Cổ chưa sẵn sàng.</p>`;
return;
}
g.ui.guRoleUI.renderIntoContainer(body,{
onChanged:()=>{this._syncAllLiveHUDs();this.render();}
});
}

_renderBagTab(body) {
const g=this._getGame();
const pl=g.player;
const ap=g.aperture;
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
let items=(pl.inventory||[]).filter(s=>s&&s.count>0&&itemDb[s.id]);
if (this.bagFilter==="consumable") {
items=items.filter(s=>{const m=itemDb[s.id];return Boolean(m.hpRestore||m.mentalRestore||m.staminaRestore);});
} else if (this.bagFilter==="special") {
items=items.filter(s=>{const m=itemDb[s.id];return m.category==="relic_gu"||m.category==="physique_gu"||m.category==="recipe_scroll"||m.category==="immortal_material"||m.category==="enslave_gu";});
} else if (this.bagFilter==="material") {
items=items.filter(s=>{const m=itemDb[s.id];return m.category==="ore"||m.category==="material"||m.category==="herb"||m.category==="food";});
}

const filters=[
["all","Tất Cả"],
["consumable","💚 Hồi Phục"],
["special","✨ Đặc Biệt / Xá Lợi"],
["material","🪨 Cổ Tài / Thức Ăn"]
];
const filterHtml=filters.map(([k,lbl])=>`<button class="btn-mini qba-fbtn ${this.bagFilter===k?"active" :""}" data-bf="${k}">${lbl}</button>`).join("");

const quickUseRow=`
<div class="qba-quick-bar">
<button id="qba-abs-stone" class="btn-mini btn-accent" ${ap.isImmortal?"disabled" :""}>💎 Hấp Thu 1 Nguyên Thạch (Nạp Chân Nguyên)</button>
<button id="qba-abs-full" class="btn-mini btn-secondary" ${ap.isImmortal?"disabled" :""}>💎 Bơm Đầy Biển Nguyên</button>
<button id="qba-use-relic" class="btn-mini btn-primary" ${ap.isImmortal?"disabled" :""}>✨ Dùng Xá Lợi Cổ Đúng Cấp</button>
</div>`;

const cardsHtml=items.length===0
?`<p class="empty-hint" style="grid-column:1/-1;">Không có vật phẩm nào trong mục này.</p>`
:items.map(slot=>{
const m=itemDb[slot.id];
const usable=Boolean(m.hpRestore||m.mentalRestore||m.staminaRestore||m.category==="relic_gu"||m.category==="physique_gu"||slot.id==="immortal_stone");
return `
<div class="qba-item-card">
<div class="qba-item-head">
<span style="font-size:18px;">${_esc(m.icon)}</span>
<strong style="color:#f0ebe1;font-size:12.5px;flex:1;">${_esc(m.name)}</strong>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">x${slot.count}</span>
</div>
<p class="sub-text" style="font-size:11px;margin:4px 0 6px 0;line-height:1.35;">${_esc(m.desc)}</p>
<div style="display:flex;justify-content:flex-end;">
${usable
?`<button class="btn-mini btn-primary qba-use-item" data-iid="${_esc(slot.id)}">✨ Sử Dụng Ngay</button>`
:`<span class="sub-text" style="font-size:10.5px;">Nguyên liệu / Nuôi Cổ</span>`
}
</div>
</div>`;
}).join("");

body.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
<div style="display:flex;gap:5px;flex-wrap:wrap;">${filterHtml}</div>
<span class="sub-text">Tổng: ${items.length} loại vật phẩm</span>
</div>
${quickUseRow}
<div class="qba-item-grid mt-10">${cardsHtml}</div>
`;

body.querySelectorAll(".qba-fbtn").forEach(btn=>{
btn.addEventListener("click",()=>{this.bagFilter=btn.getAttribute("data-bf")||"all";this.render();});
});
const bAbs1=body.querySelector("#qba-abs-stone");
if (bAbs1) bAbs1.addEventListener("click",()=>{
const r=ap.absorbPrimevalStone(1);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
const bAbsF=body.querySelector("#qba-abs-full");
if (bAbsF) bAbsF.addEventListener("click",()=>{
const r=ap.absorbPrimevalStonesToFull(pl);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
const bRel=body.querySelector("#qba-use-relic");
if (bRel) bRel.addEventListener("click",()=>{
const r=pl.useRelicGu(ap);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
body.querySelectorAll(".qba-use-item").forEach(btn=>{
btn.addEventListener("click",()=>{
const iid=btn.getAttribute("data-iid");
const r=pl.useItem(iid);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
});
}

_renderGuTab(body) {
const g=this._getGame();
const gs=g.guSystem;
const pl=g.player;
const ap=g.aperture;
if (!gs) return;
const ctxTag=this._getActiveContextTag();
const canCastDirect=(ctxTag==="blessed_land"||ctxTag==="five_regions"||ctxTag==="battle");

// 1. Equipped 8-slot bar at top (click slot to select target slot for equipping!)
const slotCards=[];
for (let i=0;i<8;i++) {
const eqGu=gs.getEquippedGuAt(i);
const sel=(this.selectedEquipSlot===i);
const art=eqGu?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(eqGu,28,"gu-inline-art") :_esc(eqGu.icon)) :"—";
slotCards.push(`
<div class="qba-eq-slot ${sel?"selected" :""} ${eqGu?"filled" :"empty"}" data-sidx="${i}" title="Chọn Ô ${i + 1} để lắp Cổ từ bên dưới">
<span class="qba-eq-num">${i + 1}</span>
<div class="qba-eq-art">${art}</div>
<div class="qba-eq-name">${eqGu?_esc(eqGu.name.replace(" Cổ","")) :"Trống"}</div>
${eqGu?`<div class="qba-eq-sub">${eqGu.rank}C</div>` :""}
</div>`);
}

// 2. Owned Gu list
let list=[...(gs.ownedGuList||[])];
if (this.guFilter==="refined") list=list.filter(x=>x.isRefined);
else if (this.guFilter==="wild") list=list.filter(x=> !x.isRefined);
else if (this.guFilter==="immortal") list=list.filter(x=>(x.rank||1)>=6);
list.sort((a,b)=>(b.rank - a.rank)||(b.isRefined?1 :0) - (a.isRefined?1 :0));

const guFilters=[["all","Tất Cả"],["refined","Đã Luyện Hóa"],["wild","Cổ Hoang Dã"],["immortal","Tiên Cổ (6C+)"]];
const gfHtml=guFilters.map(([k,lbl])=>`<button class="btn-mini qba-gfbtn ${this.guFilter===k?"active" :""}" data-gf="${k}">${lbl}</button>`).join("");

const _qLockMap=(typeof gs.getGuLockMap==="function")?gs.getGuLockMap() :new Map();
const listHtml=list.length===0
?`<p class="empty-hint" style="grid-column:1/-1;">Chưa có Cổ Trùng nào trong mục này.</p>`
:list.map(gu=>{
const fullName=global.GuSystem&&global.GuSystem.formatGuNameWithRank?global.GuSystem.formatGuNameWithRank(gu) :`${gu.name} ${gu.rank}C`;
const art=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,32,"gu-inline-art") :_esc(gu.icon);
const eqSlot=gs.equippedGuSlots.indexOf(gu.instanceId);
const noFood=Boolean(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu");
const hungerPct=noFood?100 :Math.floor(gu.hunger||0);
const fDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const fMeta=noFood?null :(fDb[gu.foodItemId]||{icon:"📦",name:gu.foodItemId||"Thức Ăn"});
const fHave=noFood?0 :pl.getItemCount(gu.foodItemId);
const costLbl=gu.rank>=6?`${gu.essenceCost} Tiên Nguyên` :`${gu.essenceCost}% Chân Nguyên`;
const _qlk=_qLockMap.get(gu.instanceId)||null;
const feedBtnHtml=(!noFood&&hungerPct<100)?`<button class="btn-mini btn-secondary qba-gu-feed" data-gid="${_esc(gu.instanceId)}" title="Thức ăn: ${_esc(fMeta.name)} (Có: ${fHave})">🍖 Cho Ăn (${fMeta.icon||"📦"} ${fHave})</button>` :"";

let btns="";
if (!gu.isRefined) {
btns=`<button class="btn-mini btn-accent qba-gu-wildref" data-gid="${_esc(gu.instanceId)}">⚗️ Luyện Hóa (${Math.round(gu.refinementProgress||0)}%)</button>${feedBtnHtml}`;
} else if (_qlk) {
btns=`
<span class="badge" style="border-color:#ff9f43;color:#ff9f43;font-size:10.5px;" title="${_esc(_qlk.reason)}">🔒 ${_esc(_qlk.label)}</span>
${feedBtnHtml}
`;
} else {
btns=`
<button class="btn-mini btn-primary qba-gu-equip" data-gid="${_esc(gu.instanceId)}">${eqSlot>=0?`✅ Ô ${eqSlot + 1} → Đổi Ô ${this.selectedEquipSlot + 1}` :`📥 Lắp Ô ${this.selectedEquipSlot + 1}`}</button>
${canCastDirect?`<button class="btn-mini btn-accent qba-gu-cast" data-gid="${_esc(gu.instanceId)}">⚡ Dùng Ngay</button>` :""}
${feedBtnHtml}
`;
}

return `
<div class="qba-gu-card rank-border-${Number(gu.rank)||1}">
<div style="display:flex;gap:8px;align-items:center;">
${art}
<div style="flex:1;min-width:0;">
<div style="font-weight:bold;color:${gu.rank>=6?"#ffd700" :"#f0ebe1"};font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_esc(fullName)} ${gu.isVital?"⭐" :""}</div>
<div class="sub-text" style="font-size:10.5px;">${_esc(gu.path)} • Uy lực: ${gu.power} • ${costLbl} • ${noFood?`<strong style="color:#7ef7f0;">⏳ Không cần ăn</strong>` :`No: <strong style="color:${hungerPct<30?"#ff6b6b" :(hungerPct<85?"#ffd700" :"#5cc995")};">${hungerPct}%</strong> (${fMeta.icon||""} ${_esc(fMeta.name)}: ${fHave})`}</div>
</div>
</div>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">${btns}</div>
</div>`;
}).join("");

body.innerHTML=`
<div style="margin-bottom:8px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
<strong style="color:#ffd700;font-size:12.5px;">⚡ 8 Ô Cổ Trùng Xuất Chiến (Đang chọn Ô ${this.selectedEquipSlot + 1} để lắp Cổ)</strong>
<div style="display:flex;gap:5px;">
<button id="qba-gu-feedall" class="btn-mini btn-secondary">🍖 Cho Ăn Toàn Bộ</button>
<button id="qba-gu-auto" class="btn-mini btn-accent">⚡ Tự Lắp Mạnh Nhất</button>
</div>
</div>
<div class="qba-eq-grid">${slotCards.join("")}</div>
</div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0;">
<div style="display:flex;gap:5px;flex-wrap:wrap;">${gfHtml}</div>
<span class="sub-text">Kho Cổ: ${list.length} con</span>
</div>
${(()=>{
const kms=typeof gs.getSavedKillerMoves==="function"?gs.getSavedKillerMoves() :(gs.savedKillerMoves||[]);
if (!canCastDirect||kms.length===0) return "";
const kmCards=kms.map(mv=>{
const val=gs.validateKillerMoveComponents(mv);
const mRank=mv.moveRank||(mv.isImmortal?6 :1);
return `<div class="qba-gu-card" style="border-color:${val.valid?"#ff9f43" :"#4b3d33"};">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
<strong style="color:#ffd700;font-size:12px;">${_esc(mv.icon||"⚡")} ${_esc(mv.name)} (${mRank}C)</strong>
<span class="sub-text" style="font-size:10px;">${_esc(mv.path||"")}</span>
</div>
<div style="margin-top:5px;">
${val.valid
?`<button class="btn-mini btn-accent qba-km-cast" data-kmid="${_esc(mv.id)}" style="width:100%;">⚡ Thi Triển Sát Chiêu Ngay</button>`
:`<span class="sub-text" style="color:#ff8a8a;font-size:10.5px;">${_esc(val.reason||"Thiếu Cổ thành phần")}</span>`}
</div>
</div>`;
}).join("");
return `<div style="margin:8px 0 6px 0;"><strong style="color:#ff9f43;font-size:12.5px;">⚡ Toàn Bộ Sát Chiêu Đã Lĩnh Ngộ (${kms.length} chiêu — Thi triển trực tiếp với uy lực &amp; hiệu ứng đầy đủ!)</strong></div><div class="qba-gu-grid" style="margin-bottom:10px;">${kmCards}</div>`;
})()}
<div class="qba-gu-grid">${listHtml}</div>
`;

body.querySelectorAll(".qba-eq-slot").forEach(el=>{
el.addEventListener("click",()=>{
this.selectedEquipSlot=parseInt(el.getAttribute("data-sidx"),10)||0;
this.render();
});
});
body.querySelectorAll(".qba-gfbtn").forEach(btn=>{
btn.addEventListener("click",()=>{this.guFilter=btn.getAttribute("data-gf")||"all";this.render();});
});
const bFA=body.querySelector("#qba-gu-feedall");
if (bFA) bFA.addEventListener("click",()=>{
const r=gs.feedAllHungryGu(pl,99.5);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
const bAuto=body.querySelector("#qba-gu-auto");
if (bAuto) bAuto.addEventListener("click",()=>{
const r=gs.autoEquipBestLoadout(pl);
this._notify(r.message,"system");
if (r.success&&g&&typeof g.autoSaveNow==="function") g.autoSaveNow("auto_equip");
this._syncAllLiveHUDs();this.render();
});
body.querySelectorAll(".qba-gu-equip").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
const r=gs.equipGuToSlot(gid,this.selectedEquipSlot);
this._notify(r.message,r.success?"system" :"warning");
if (r.success&&g&&typeof g.autoSaveNow==="function") g.autoSaveNow("equip_gu");
this._syncAllLiveHUDs();this.render();
});
});
body.querySelectorAll(".qba-gu-feed").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
const r=gs.feedGu(gid,pl);
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
});
body.querySelectorAll(".qba-gu-wildref").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
const r=gs.refineWildGuStep(gid,pl,ap,"auto");
this._notify(r.message,r.success?"cultivation" :"warning");
this._syncAllLiveHUDs();this.render();
});
});
body.querySelectorAll(".qba-gu-cast").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
const gu=gs.getGuByInstanceId(gid);
if (gu) this._castGuInCurrentWorld(gu);
});
});
body.querySelectorAll(".qba-km-cast").forEach(btn=>{
btn.addEventListener("click",()=>{
const kmid=btn.getAttribute("data-kmid");
const mv=(gs.savedKillerMoves||[]).find(m=>m.id===kmid);
if (mv) this._castKillerMoveInCurrentWorld(mv);
});
});
}


_renderGuHouseQuickTab(body) {
const g=this._getGame();
const sys=g&&g.guHouse;
const D=global.VanCoGuHouseData;
if (!sys|| !D) {body.innerHTML=`<p class="empty-hint">Chưa nạp hệ thống Tiên Cổ Ốc.</p>`;return;}
sys._autoFillSlotsIfEmpty();
const canBoard=sys._isInPlayableWorld();
const ownedIds=sys.getOwnedHouseIds();

const slotsHtml=[0,1,2].map(idx=>{
const cfg=sys.getSlotConfig(idx);
const isSel=(sys.selectedUiSlot===idx);
const isAct=Boolean(sys.isBoarded&&sys.activeSlotIdx===idx);
if (!cfg) {
return `<div class="qba-eq-slot ${isSel?"selected" :""}" data-qghslot="${idx}" style="padding:8px 4px;">
<span class="qba-eq-num">Ô ${idx + 1}</span>
<div style="font-size:20px;opacity:0.35;">🏛️</div>
<div class="qba-eq-name">Trống</div>
</div>`;
}
const shPct=Math.round((cfg.state.shieldHp / Math.max(1,cfg.state.maxShieldHp))*100);
return `<div class="qba-eq-slot filled ${isSel?"selected" :""}" data-qghslot="${idx}" style="padding:8px 4px;border-color:${isAct?"#ffd700" :cfg.tpl.color};">
<span class="qba-eq-num">${isAct?"LÁI" :`Ô ${idx + 1}`}</span>
<div style="font-size:22px;">${cfg.tpl.icon}</div>
<div class="qba-eq-name" style="color:${cfg.tpl.color};">${_esc(cfg.tpl.name)}</div>
<div class="qba-eq-sub">🛡️${shPct}%</div>
</div>`;
}).join("");

const listHtml=ownedIds.length===0
?`<p class="empty-hint" style="grid-column:1/-1;">Chưa lắp ghép Tiên Cổ Ốc nào! Hãy vào tab <strong>🏛️ Tiên Cổ Ốc</strong> tại Đại Bản Doanh để ghép (10 tòa thành di động từ Nhị đến Cửu Chuyển).</p>`
:ownedIds.map(hid=>{
const tpl=D.getGuHouseById(hid);
const rec=sys.getOwnedHouse(hid);
if (!tpl|| !rec) return "";
const stats=D.computeGuHouseStats(tpl,rec.level||1,g.player);
const eqSlot=sys.equippedHouseSlots.indexOf(hid);
const targetSlot=(sys.selectedUiSlot||0);
return `
<div class="qba-gu-card" style="border-color:${tpl.color};">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
<strong style="color:${tpl.color};font-size:13px;">${tpl.icon} ${_esc(tpl.name)} (Lv.${rec.level})</strong>
<span class="badge" style="border-color:${tpl.color};color:${tpl.color};font-size:10px;">${eqSlot>=0?`Ô ${eqSlot + 1}` :"Chưa lắp"}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:3px;">🛡️ ${stats.maxShield.toLocaleString("vi-VN")} • ⚔️ ${stats.turretDmg.toLocaleString("vi-VN")}x${tpl.turretShots} • ${tpl.ultimate.icon} ${_esc(tpl.ultimate.name)}</div>
<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px;">
<button class="btn-mini btn-primary qba-gh-equip" data-hid="${hid}">📥 Lắp Ô ${targetSlot + 1}</button>
${canBoard?`<button class="btn-mini btn-accent qba-gh-board" data-hid="${hid}">🏛️ Triệu Hồi & Lái Ngay</button>` :""}
</div>
</div>`;
}).join("");

body.innerHTML=`
<div style="margin-bottom:8px;">
<strong style="color:#ffd700;font-size:12.5px;">🏛️ 3 Ô Tiên Cổ Ốc Xuất Chiến (Đang chọn Ô ${(sys.selectedUiSlot||0) + 1})</strong>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;">${slotsHtml}</div>
</div>
<div class="qba-gu-grid mt-10">${listHtml}</div>
`;

body.querySelectorAll("[data-qghslot]").forEach(el=>{
el.addEventListener("click",()=>{
const idx=parseInt(el.getAttribute("data-qghslot"),10)||0;
sys.selectedUiSlot=idx;
this.render();
});
});
body.querySelectorAll(".qba-gh-equip").forEach(btn=>{
btn.addEventListener("click",()=>{
const r=sys.equipHouseToSlot(btn.getAttribute("data-hid"),sys.selectedUiSlot||0);
this._notify(r.message,"system");
this._syncAllLiveHUDs();this.render();
});
});
body.querySelectorAll(".qba-gh-board").forEach(btn=>{
btn.addEventListener("click",()=>{
const hid=btn.getAttribute("data-hid");
let slot=sys.equippedHouseSlots.indexOf(hid);
if (slot<0) {
slot=sys.selectedUiSlot||0;
sys.equipHouseToSlot(hid,slot);
}
if (sys.activateHouseSlot(slot,true)) this.close();
else this.render();
});
});
}

_renderApertureTab(body) {
const g=this._getGame();
const ap=g.aperture;
const pl=g.player;
const gs=g.guSystem;
const vitalGu=gs&&Array.isArray(gs.ownedGuList)?gs.ownedGuList.find(x=>x.isVital) :null;
const wallPct=Math.min(100,Math.round((ap.wallProgress / Math.max(1,ap.maxWallProgress))*100));
const canBreak=!ap.isImmortal&&ap.wallProgress>=ap.maxWallProgress&& !(ap.rank===5&&ap.subStage>=3);

const showTen=!ap.isImmortal&&ap.aptitude&&ap.aptitude.physique;
let tenHtml="";
if (showTen) {
const cYY=pl.getItemCount("am_duong_chuyen_than_gu");
const cSt=pl.getItemCount("thach_khieu_gu");
const cFr=pl.getItemCount("tinh_khieu_dinh_nguyen_gu");
tenHtml=`
<div class="recipe-preview-box mt-10" style="border-color:#ff9f43;">
<strong style="color:#ffd700;">☯️ Thập Tuyệt Thể — Áp Lực Khiếu Bích: ${Number(ap.wallPressure||0).toFixed(1)}%</strong>
<div class="action-grid-2 mt-5">
<button id="qba-ten-stone" class="btn-mini btn-secondary" ${cSt<=0?"disabled" :""}>🪨 Thạch Khiếu Cổ (-50% | Có: ${cSt})</button>
<button id="qba-ten-freeze" class="btn-mini btn-secondary" ${cFr<=0?"disabled" :""}>⏳ Định Nguyên Cổ (Có: ${cFr})</button>
<button id="qba-ten-yy" class="btn-mini btn-accent" ${cYY<=0?"disabled" :""}>☯️ Âm Dương Chuyển Thân (Có: ${cYY})</button>
</div>
</div>`;
}

let immHtml="";
if (ap.isImmortal&&ap.immortalAperture) {
const ia=ap.immortalAperture;
immHtml=`
<div class="recipe-preview-box mt-10" style="border-color:#5cc995;">
<strong style="color:#7ef7c4;">🌌 Tiên Khiếu: ${_esc(ia.gradeName||(ap.rank>=8?"Động Thiên" :"Phúc Địa"))} • ${(ia.spaceAcres||0).toLocaleString("vi-VN")} mẫu (${((ia.spaceAcres||0)*3600/1000000).toFixed(2)} km²)</strong>
<div class="info-list mt-5">
<div class="info-row"><span>Tiên Nguyên Lục / Thất / Bát / Cửu:</span> <strong style="color:#ffd700;">${Number(ap.immortalEssence[6]||0).toFixed(1)} | ${Number(ap.immortalEssence[7]||0).toFixed(1)} | ${Number(ap.immortalEssence[8]||0).toFixed(1)} | ${Number(ap.immortalEssence[9]||0).toFixed(1)}</strong></div>
<div class="info-row"><span>Nhân Khí tích lũy:</span> <strong>☯ ${Math.floor(ap.humanQi||0)}</strong></div>
</div>
<div class="action-grid-2 mt-5">
<button id="qba-ap-yield" class="btn-mini btn-primary">🌾 Thu Hoạch Sản Vật Tiên Khiếu</button>
<button id="qba-ap-use-immstone" class="btn-mini btn-accent" ${pl.getItemCount("immortal_stone")<=0?"disabled" :""}>🌟 Luyện Hóa 1 Tiên Thạch (+5 Tiên Nguyên)</button>
</div>
</div>`;
}

body.innerHTML=`
<div class="card-box" style="border-color:#b89758;">
<div class="info-list">
<div class="info-row"><span>Cảnh giới hiện tại:</span> <strong class="highlight-gold">${_esc(ap.getRealmDisplayName())}</strong></div>
<div class="info-row"><span>Tư chất / Biển Nguyên:</span> <strong>${_esc(ap.aptitude?ap.aptitude.gradeName :"---")} (${ap.aptitude?ap.aptitude.maxSeaPercent :0}%)</strong></div>
<div class="info-row"><span>Khiếu Bích / Phẩm chất:</span> <strong>${_esc(ap.getApertureWallName())} • ${_esc(ap.getEssenceQualityName())}</strong></div>
<div class="info-row"><span>Cổ Bản Mệnh trấn khiếu:</span> <strong style="color:#7ef7c4;">${vitalGu?_esc(vitalGu.name) :"---"}</strong></div>
</div>
${!ap.isImmortal?`
<div class="mt-10">
<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;">
<span>Tiến độ cọ rửa Khiếu Bích:</span>
<strong>${Math.floor(ap.wallProgress||0)} / ${ap.maxWallProgress||100} (${wallPct}%)</strong>
</div>
<div class="progress-track" style="height:8px;"><div class="progress-fill" style="width:${wallPct}%;background:linear-gradient(90deg,#5cc995,#ffd700);"></div></div>
</div>
<div class="action-grid-2 mt-10">
<button id="qba-ap-cult1" class="btn-mini btn-primary">🧘 Vận Công x1</button>
<button id="qba-ap-cult5" class="btn-mini btn-primary">⚡ Vận Công x5</button>
<button id="qba-ap-abs1" class="btn-mini btn-secondary">💎 Hấp Thu 1 Thạch</button>
<button id="qba-ap-absfull" class="btn-mini btn-secondary">💎 Bơm Đầy Biển Nguyên</button>
<button id="qba-ap-relic" class="btn-mini btn-accent">✨ Dùng Xá Lợi Cổ</button>
<button id="qba-ap-break" class="btn-mini btn-primary" ${canBreak?"" :"disabled"}>⚡ Xung Kích Đột Phá</button>
</div>` :""}
${tenHtml}
${immHtml}
</div>
`;

const bind=(id,fn)=>{const el=body.querySelector(id);if (el) el.addEventListener("click",()=>{fn();this._syncAllLiveHUDs();this.render();});};
bind("#qba-ap-cult1",()=>{const r=ap.cultivateStep(5.0,1.0);this._notify(r.success?`🧘 Vận công +${Math.round(r.rawGain||r.gainedXp||0)} XP!` :(r.reason||"Không đủ Chân Nguyên!"),r.success?"cultivation" :"warning");});
bind("#qba-ap-cult5",()=>{
let cnt=0;let tot=0;
for (let i=0;i<5;i++) {const r=ap.cultivateStep(5.0,1.0);if (!r.success) break;cnt++;tot +=Math.round(r.rawGain||r.gainedXp||0);if (r.canBreakthrough) break;}
this._notify(cnt>0?`⚡ Vận công ${cnt} lần (+${tot} XP)!` :"Không đủ Chân Nguyên để vận công!",cnt>0?"cultivation" :"warning");
});
bind("#qba-ap-abs1",()=>{const r=ap.absorbPrimevalStone(1);this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ap-absfull",()=>{const r=ap.absorbPrimevalStonesToFull(pl);this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ap-relic",()=>{const r=pl.useRelicGu(ap);this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ap-break",()=>{const r=ap.attemptBreakthrough();this._notify(r.message,r.success?"cultivation" :"warning");if (r.success&&global.vanCoSfx) global.vanCoSfx.play("breakthrough");});
bind("#qba-ten-stone",()=>{const r=pl.useItem("thach_khieu_gu");this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ten-freeze",()=>{const r=pl.useItem("tinh_khieu_dinh_nguyen_gu");this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ten-yy",()=>{const r=pl.useItem("am_duong_chuyen_than_gu");this._notify(r.message,r.success?"cultivation" :"warning");});
bind("#qba-ap-yield",()=>{const r=ap.collectApertureYield(pl);this._notify(r.message,r.success?"loot" :"warning");});
bind("#qba-ap-use-immstone",()=>{const r=pl.useItem("immortal_stone");this._notify(r.message,r.success?"cultivation" :"warning");});
}
}

global.QuickBagApertureUI=QuickBagApertureUI;
global.vanCoQuickBag=new QuickBagApertureUI();
})(window);

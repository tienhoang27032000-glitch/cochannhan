(function (global) {
"use strict";

function _esc(s) {
return String(s==null?"" :s)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;");
}

class GuRoleUI {
constructor(uiManager) {
this.ui=uiManager||null;
this.selectedRoleId="flight";
this.searchQuery="";
}

renderIntoContainer(container,opts={}) {
if (!container) return;
const g=(this.ui&&this.ui.game)||global.vanCoTienDoGame;
if (!g|| !g.guSystem|| !g.player) return;
const gs=g.guSystem;
const pl=g.player;
const R=global.GuRoleSystem;
const G=global.GuSystem;
if (!R|| !gs.roleSystem) return;

const defs=R.getDefinitions();
if (!defs.some(d=>d.id===this.selectedRoleId)) this.selectedRoleId=defs[0].id;
const bonuses=gs.getRolePassiveBonuses();
const selDef=R.getRoleDef(this.selectedRoleId)||defs[0];
const cands=gs.roleSystem.getEligibleCandidatesForRole(this.selectedRoleId);
const q=(this.searchQuery||"").trim().toLowerCase();
const filteredCands=q
?cands.filter(c=>(c.gu.name||"").toLowerCase().includes(q)||(c.gu.path||"").toLowerCase().includes(q))
:cands;

const summaryChips=[
bonuses.flightGu?`🪽 Bay x${bonuses.flightMult}` :null,
bonuses.spdPct>0?`💨 +${Math.round(bonuses.spdPct*100)}% Tốc` :null,
bonuses.atkPct>0?`⚔️ +${Math.round(bonuses.atkPct*100)}% ATK` :null,
bonuses.skillDmgPct>0?`🔥 +${Math.round(bonuses.skillDmgPct*100)}% Sát Thương Chiêu` :null,
bonuses.hpPct>0?`❤️ +${Math.round(bonuses.hpPct*100)}% HP` :null,
bonuses.defPct>0?`🛡️ +${Math.round(bonuses.defPct*100)}% DEF` :null,
bonuses.hpRegenPctPerSec>0?`💚 +${(bonuses.hpRegenPctPerSec*100).toFixed(1)}% HP/s` :null,
bonuses.lifestealAdd>0?`🩸 +${Math.round(bonuses.lifestealAdd*100)}% Hút Máu` :null,
bonuses.cultivateSpeedPct>0?`☯️ +${Math.round(bonuses.cultivateSpeedPct*100)}% Tu Luyện` :null,
bonuses.cdReducePct>0?`⏳ -${Math.round(bonuses.cdReducePct*100)}% Hồi Chiêu` :null,
bonuses.essenceCostReducePct>0?`💎 -${Math.round(bonuses.essenceCostReducePct*100)}% Tiêu Hao` :null,
bonuses.stoneDropPct>0?`💰 +${Math.round(bonuses.stoneDropPct*100)}% Nguyên Thạch` :null
].filter(Boolean);

const summaryHtml=summaryChips.length>0
?summaryChips.map(t=>`<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;font-size:10.5px;">${_esc(t)}</span>`).join("")
:`<span class="sub-text">Chưa gán Cổ Trùng chuyên dụng nào — hãy bấm <strong>⚡ Tự Gán Tối Ưu</strong> hoặc chọn từng ô bên dưới!</span>`;

const slotCardsHtml=defs.map(def=>{
const gu=gs.roleSystem.getAssignedGu(def.id);
const isSel=(def.id===this.selectedRoleId);
const ev=gu?gs.roleSystem.evaluateGuForRole(gu,def.id) :null;
const isFed=gu?gs.roleSystem.isGuFedForRole(gu) :true;
const art=gu
?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,34,"gu-inline-art") :_esc(gu.icon||"🪲"))
:`<span style="font-size:22px;opacity:0.75;">${def.icon}</span>`;
const guTitle=gu?(G&&G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :gu.name) :"Chưa gán Cổ";
const statusLine=gu
?(isFed
?`<div style="font-size:10.5px;color:#7ef7c4;margin-top:2px;">${_esc(ev&&ev.bonus?ev.bonus.summary :"Đang kích hoạt")}</div>`
:`<div style="font-size:10.5px;color:#ff6b6b;margin-top:2px;">⚠️ Đói (0%) — Tạm ngừng hiệu lực! Hãy cho ăn.</div>`)
:`<div class="sub-text" style="font-size:10.5px;margin-top:2px;">Chạm để chọn Cổ gán vào ô này</div>`;

return `
<div class="gu-role-card ${isSel?"selected" :""} ${gu?"filled" :"empty"}" data-role-id="${_esc(def.id)}" style="border-color:${isSel?"#ffd700" :(gu?def.color :"rgba(184,151,88,0.32)")};">
<div class="gu-role-card-head">
<div class="gu-role-art-box">${art}</div>
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${def.color};font-size:12px;">${def.icon} ${_esc(def.name)}</strong>
${gu?`<button class="btn-mini btn-danger gr-btn-unassign" data-role-id="${_esc(def.id)}" title="Gỡ Cổ">✕</button>` :""}
</div>
<div style="font-size:11.5px;font-weight:bold;color:${gu?"#f4ece0" :"#8c867a"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_esc(guTitle)}</div>
${statusLine}
</div>
</div>
</div>`;
}).join("");

const candCardsHtml=filteredCands.length===0
?`<p class="empty-hint">${selDef.strictOnly
?"Chưa có Cổ Trùng hỗ trợ bay nào đã luyện hóa trong Kho Cổ! Hãy mua Bạch Vũ Dực, Ngự Vân, Ngự Kiếm... tại Thương Hội rồi luyện hóa."
:"Không tìm thấy Cổ Trùng đã luyện hóa nào phù hợp trong Kho Cổ."}</p>`
:filteredCands.map(c=>{
const gu=c.gu;
const fullName=G&&G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :`${gu.name} ${gu.rank}C`;
const art=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,32,"gu-inline-art") :_esc(gu.icon||"🪲");
const fitTag=c.isIdeal
?`<span class="badge" style="border-color:#ffd700;color:#ffd700;font-size:9.5px;">★ Chuyên Biệt (100%)</span>`
:`<span class="badge" style="border-color:#7f8fa6;color:#b8c6d8;font-size:9.5px;">Phụ Trợ (55%)</span>`;
const otherTag=c.assignedOtherRole
?`<span class="badge" style="border-color:#ff9f43;color:#ff9f43;font-size:9.5px;">Đang ở: ${c.assignedOtherRole.icon} ${_esc(c.assignedOtherRole.shortLabel)}</span>`
:"";
const hungryTag=!c.isFed
?`<span class="badge" style="border-color:#ff6b6b;color:#ff6b6b;font-size:9.5px;">⚠️ Đói 0%</span>`
:"";
const btnHtml=c.isAssignedHere
?`<button class="btn-mini btn-danger gr-cand-unassign" data-role-id="${_esc(this.selectedRoleId)}">✕ Đang Gán (Gỡ)</button>`
:`<button class="btn-mini btn-primary gr-cand-assign" data-gid="${_esc(gu.instanceId)}">✅ Gán Vào Ô Này</button>`;

return `
<div class="gu-role-cand-card rank-border-${Number(gu.rank)||1} ${c.isAssignedHere?"is-active" :""}">
<div style="display:flex;gap:8px;align-items:center;">
${art}
<div style="flex:1;min-width:0;">
<div style="font-weight:bold;color:${gu.rank>=6?"#ffd700" :"#f0ebe1"};font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${_esc(fullName)}</div>
<div style="display:flex;flex-wrap:wrap;gap:4px;margin:2px 0;">${fitTag}${otherTag}${hungryTag}</div>
<div style="font-size:10.5px;color:#7ef7c4;">${_esc(c.bonus.summary)}</div>
</div>
<div style="flex-shrink:0;">${btnHtml}</div>
</div>
</div>`;
}).join("");

container.innerHTML=`
<div class="gu-role-toolbar">
<div class="gu-role-summary-wrap">
<strong style="color:#ffd700;font-size:12px;">✨ Tổng Hiệu Ứng Đang Kích Hoạt (${bonuses.activeCount}/${defs.length} ô${bonuses.starvingCount>0?` • ⚠️ ${bonuses.starvingCount} Cổ đói` :""}):</strong>
<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">${summaryHtml}</div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">
<button id="gr-btn-auto-all" class="btn-primary btn-mini">⚡ Tự Gán Tối Ưu</button>
<button id="gr-btn-clear-all" class="btn-secondary btn-mini">🧹 Gỡ Hết</button>
</div>
</div>

<div class="split-2 mt-10">
<div class="card-box">
<h3>🎯 8 Ô Phân Công Cổ Chuyên Dụng</h3>
<p class="sub-text" style="margin-bottom:6px;">Chọn một ô bên dưới để gán Cổ Trùng tương ứng. Cổ gán vào đây vẫn dùng bình thường ở 8 ô chiến đấu!</p>
<div class="gu-role-slots-grid">${slotCardsHtml}</div>
</div>

<div class="card-box">
<h3 style="color:${selDef.color};">${selDef.icon} Chọn Cổ Cho: ${_esc(selDef.name)}</h3>
<p class="sub-text" style="margin-bottom:6px;">${_esc(selDef.desc)}</p>
<input type="text" id="gr-cand-search" placeholder="🔍 Tìm tên Cổ Trùng hoặc Lưu Phái..." value="${_esc(this.searchQuery)}" style="width:100%;margin-bottom:7px;">
<div class="gu-role-cand-list">${candCardsHtml}</div>
</div>
</div>
`;

const refreshAll=(msg,cat="cultivation")=>{
if (msg&&g.ui&&typeof g.ui.addLog==="function") g.ui.addLog(msg,cat);
if (msg&&g.ui&&typeof g.ui.showToast==="function") g.ui.showToast(msg,cat);
if (g.ui) {
g.ui.updateHubTopbar();
if (g.currentScreen==="battle") g.ui.updateBattleHUD();
}
if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) {
g.fiveRegions.explorer._cachedFlightInfo=null;
g.fiveRegions.explorer._syncSpeedBtn();
}
if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) {
g.blessedLand.explorer._cachedFlightInfo=null;
g.blessedLand.explorer._syncSpeedBtn();
}
if (typeof opts.onChanged==="function") opts.onChanged();
else this.renderIntoContainer(container,opts);
};

const bAuto=container.querySelector("#gr-btn-auto-all");
if (bAuto) bAuto.addEventListener("click",()=>{
const r=gs.autoAssignBestRoles(pl);
if (g.autoSaveNow) g.autoSaveNow("gu_roles");
refreshAll(r.message,r.success?"loot" :"warning");
});

const bClr=container.querySelector("#gr-btn-clear-all");
if (bClr) bClr.addEventListener("click",()=>{
const r=gs.clearAllGuRoles(pl);
if (g.autoSaveNow) g.autoSaveNow("gu_roles");
refreshAll(r.message,"system");
});

container.querySelectorAll(".gu-role-card").forEach(card=>{
card.addEventListener("click",(e)=>{
if (e.target&&e.target.closest&&e.target.closest(".gr-btn-unassign")) return;
this.selectedRoleId=card.getAttribute("data-role-id")||"flight";
this.renderIntoContainer(container,opts);
});
});

container.querySelectorAll(".gr-btn-unassign, .gr-cand-unassign").forEach(btn=>{
btn.addEventListener("click",(e)=>{
e.stopPropagation();
const rid=btn.getAttribute("data-role-id")||this.selectedRoleId;
const r=gs.unassignGuRole(rid,pl);
if (g.autoSaveNow) g.autoSaveNow("gu_roles");
refreshAll(r.message,"system");
});
});

container.querySelectorAll(".gr-cand-assign").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
const r=gs.assignGuToRole(this.selectedRoleId,gid,pl);
if (r.success&&global.vanCoSfx) global.vanCoSfx.play("click");
if (r.success&&g.autoSaveNow) g.autoSaveNow("gu_roles");
refreshAll(r.message,r.success?"loot" :"warning");
});
});

const srch=container.querySelector("#gr-cand-search");
if (srch) {
srch.addEventListener("input",(e)=>{
this.searchQuery=e.target.value;
const pos=srch.selectionStart;
this.renderIntoContainer(container,opts);
const newS=container.querySelector("#gr-cand-search");
if (newS) {newS.focus();try {newS.setSelectionRange(pos,pos);} catch (err) {}}
});
}
}

render() {
const root=document.getElementById("gu-roles-tab-root");
if (root) this.renderIntoContainer(root);
}
}

global.GuRoleUI=GuRoleUI;
})(window);

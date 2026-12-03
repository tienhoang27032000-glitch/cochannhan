(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function _renderGuHouseTab() {
const host=document.getElementById("gu-house-tab-root");
const sys=this.game&&this.game.guHouse;
const pl=this.player;
const D=global.VanCoGuHouseData;
if (!host|| !sys|| !pl|| !D) return;
sys._autoFillSlotsIfEmpty();

const st=global.vanCoSettings;
const kBoard=st?st.getKeyLabel("guHouseBoard") :"N";
const kUlt=st?st.getKeyLabel("guHouseUlt") :"U";
const ownedCount=sys.getOwnedHouseIds().length;

// 3 Dedicated Gu House Slots Banner!
const slotsHtml=[0,1,2].map(sIdx=>{
const cfg=sys.getSlotConfig(sIdx);
const isSel=(sys.selectedUiSlot===sIdx);
if (!cfg) {
return `
<div class="gh-slot-card empty ${isSel?"selected" :""}" data-ghslot="${sIdx}">
<span class="gh-slot-badge">Ô Cổ Ốc ${sIdx + 1}</span>
<div style="font-size:22px;opacity:0.45;">🏛️</div>
<div class="sub-text" style="font-size:11px;">Trống — Chọn ô này rồi lắp Cổ Ốc bên dưới</div>
</div>`;
}
const {tpl,rec,stats}=cfg;
return `
<div class="gh-slot-card filled ${isSel?"selected" :""}" data-ghslot="${sIdx}" style="border-color:${isSel?"#ffd700" :tpl.color};">
<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
<span class="gh-slot-badge" style="color:${tpl.color};">Ô ${sIdx + 1} • Lv.${rec.level}</span>
<button class="btn-mini btn-danger gh-btn-unequip" data-unslot="${sIdx}" style="padding:1px 5px;font-size:10px;" title="Tháo khỏi Ô ${sIdx + 1}">✕</button>
</div>
<div style="font-size:26px;line-height:1.1;">${tpl.icon}</div>
<strong style="color:${tpl.color};font-size:12.5px;">${_esc(tpl.name)}</strong>
<span class="badge" style="font-size:9.5px;border-color:${tpl.color};color:${tpl.color};">${_esc(tpl.roleLabel||"⚔️ Công Kích")}</span>
<div class="sub-text" style="font-size:10.5px;">🛡️ ${stats.maxShield.toLocaleString("vi-VN")} • ⚔️ ${stats.turretDmg.toLocaleString("vi-VN")}x${tpl.turretShots}</div>
</div>`;
}).join("");

const slotsPanel=`
<div class="card-box mb-10" style="border-color:#ffd700;background:linear-gradient(90deg,rgba(22,32,46,0.90),rgba(10,14,22,0.96));">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
<div>
<strong style="color:#ffd700;font-size:15px;">🏛️ 3 Ô Tiên Cổ Ốc Xuất Chiến (Đang sở hữu: ${ownedCount}/${D.GU_HOUSES.length} tòa • Đang chọn Ô ${(sys.selectedUiSlot||0) + 1})</strong>
<div class="sub-text" style="margin-top:2px;">Mỗi Ô có Hộ Thuẫn & Hồi Chiêu độc lập! Trong Chiến Trường / Phúc Địa nhấn trực tiếp Ô Cổ Ốc (hoặc <strong>[${kBoard}]</strong> Triệu Hồi, <strong>[${kUlt}]</strong> Đại Chiêu) để chuyển đổi linh hoạt!</div>
</div>
</div>
<div class="gh-slots-row">${slotsHtml}</div>
${(()=>{
const rInfo=typeof sys.getResonanceInfo==="function"?sys.getResonanceInfo() :null;
if (!rInfo) return "";
return `<div class="sim-box mt-10" style="border-color:${rInfo.color};background:rgba(12,18,28,0.88);padding:8px 10px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<strong style="color:${rInfo.color};font-size:13px;">${_esc(rInfo.name)}</strong>
<span class="badge" style="border-color:${rInfo.color};color:${rInfo.color};">${rInfo.active?"✅ Đang Kích Hoạt (Phím [Y])" :"🔒 Cần 2–3 Tòa"}</span>
</div>
<div class="sub-text" style="font-size:11.5px;margin-top:3px;">${_esc(rInfo.desc)}</div>
</div>`;
})()}
</div>`;

const cardsHtml=D.GU_HOUSES.map(h=>{
const owned=sys.getOwnedHouse(h.id);
const eqSlot=sys.equippedHouseSlots.indexOf(h.id);
const chk=sys.checkAssembleRequirements(h.id);
const lv=owned?(owned.level||1) :1;
const stats=D.computeGuHouseStats(h,lv,pl);
const upCost=owned?D.getUpgradeCost(h,lv) :null;

const guChips=(chk.guChecks||[]).map(gc=>{
const img=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gc.id,20,"gu-inline-art") :_esc(gc.icon);
const _lTip=gc.lockedSource==="killer_move"?`Đang nằm trong Sát Chiêu 【${_esc(gc.otherHouseName)}】 — không thể dùng lắp Cổ Ốc` :(gc.lockedInOther?`Đang nằm trong Tiên Cổ Ốc 【${_esc(gc.otherHouseName)}】` :"");
return `<span class="gh-gu-chip ${gc.has?"has" :"miss"}" title="${_lTip}">${img} ${_esc(gc.name)} ${gc.has?(owned?"🔒" :"✓") :(gc.lockedSource==="killer_move"?"🔒⚡" :(gc.lockedInOther?"🔒🏛️" :"✕"))}</span>`;
}).join("");

const c=h.assembleCost;
const matMeta=c.itemId&&global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[c.itemId];
const costLine=`💎 ${c.stones.toLocaleString("vi-VN")}${c.immortalStones>0?` + 🌟 ${c.immortalStones}` :""}${matMeta?` + ${c.itemCount}x ${matMeta.icon} ${matMeta.name}` :""}`;

let actionArea="";
const RC=global.VanCoRealmCaps;
const apRef=this.aperture||(this.game&&this.game.aperture);
const ghMaxCap=RC?RC.getCaps(apRef).guHouseLevel :10;
const ghNext=RC&&lv<10&&lv>=ghMaxCap?RC.getNextUnlockForCap(apRef,"guHouseLevel",lv) :null;
if (owned) {
const hitCap=lv>=10||lv>=ghMaxCap;
const upLabel=lv>=10?"👑 Đã Đỉnh Phong (Lv.10)" :(lv>=ghMaxCap?(ghNext?`🔒 Cần ${ghNext.realmLabel} (Lv.${ghNext.nextCap})` :`🔒 Trần Lv.${ghMaxCap}`) :`⬆️ Cường Hóa Lv.${lv + 1} (💎 ${upCost.stones.toLocaleString("vi-VN")}${upCost.immortalStones>0?` + 🌟${upCost.immortalStones}` :""})`);
const targetSlotNum=(sys.selectedUiSlot||0) + 1;
const equipLabel=eqSlot>=0?`✅ Đang ở Ô ${eqSlot + 1} → Chuyển Ô ${targetSlotNum}` :`🏛️ Lắp Vào Ô ${targetSlotNum}`;
actionArea=`
<div class="sub-text mt-5" style="color:#7ef7f0;font-size:11px;">🔒 Cổ lõi đang nằm trong Cổ Ốc • Trần cường hóa cảnh giới hiện tại: <strong style="color:#ffd700;">Lv.${ghMaxCap}/10</strong>.</div>
<div class="action-grid-2 mt-5">
<button class="btn-mini ${eqSlot===sys.selectedUiSlot?"btn-secondary" :"btn-primary"} gh-btn-equip" data-hid="${h.id}" ${eqSlot===sys.selectedUiSlot?"disabled" :""}>${eqSlot===sys.selectedUiSlot?`✅ Đang ở Ô ${eqSlot + 1}` :equipLabel}</button>
<button class="btn-mini btn-accent gh-btn-upgrade" data-hid="${h.id}" ${hitCap?"disabled" :""}>${upLabel}</button>
</div>
<button class="btn-mini btn-danger gh-btn-disassemble mt-5" data-hid="${h.id}" style="width:100%;">🔧 Tháo Dỡ 【${_esc(h.name)}】 (Thu Hồi Cổ Lõi + 50% Thạch)</button>`;
} else {
actionArea=`
<div class="sub-text mt-5">Chi phí lắp ghép: <strong style="color:#ffd700;">${costLine}</strong></div>
${chk.missing.length>0?`<div class="sub-text" style="color:#ff8a8a;margin-top:2px;">Còn thiếu: ${_esc(chk.missing.slice(0,3).join(" • "))}</div>` :""}
<button class="btn-primary gh-btn-assemble mt-5" data-hid="${h.id}" style="width:100%;" ${chk.canAssemble?"" :"disabled"}>🔨 Lắp Ghép 【${_esc(h.name)}】 Ngay</button>`;
}

return `
<div class="card-box gh-card ${eqSlot>=0?"gh-equipped" :""}" style="border-color:${owned?h.color :"#3c3429"};justify-content:space-between;gap:8px;">
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<strong style="font-size:15px;color:${h.color};">${h.icon} ${_esc(h.name)} ${owned?`<span style="color:#ffd700;">(Lv.${lv})</span>` :""}</strong>
<div style="display:flex;gap:4px;flex-wrap:wrap;"><span class="badge" style="border-color:${h.color};color:${h.color};">${_esc(h.roleLabel||"⚔️ Công Kích")}</span><span class="badge" style="border-color:${h.color};color:${h.color};">${_esc(h.tierLabel)}</span></div>
</div>
<p class="sub-text mt-5">${_esc(h.desc)}</p>
<div class="info-list mt-5">
<div class="info-row"><span>Hộ Thuẫn / Tốc Độ:</span> <strong style="color:#7ef7f0;">🛡️ ${stats.maxShield.toLocaleString("vi-VN")} | 💨 +${Math.round((h.speedMult - 1)*100)}% SPD</strong></div>
<div class="info-row"><span>Pháo Đài Tự Động:</span> <strong class="highlight-gold">⚔️ ${stats.turretDmg.toLocaleString("vi-VN")} × ${h.turretShots} tia / ${h.turretInterval}s</strong></div>
${(()=>{const _hv=global.VanCoSkillVfx?global.VanCoSkillVfx.resolveGuHouseVisuals(h.id) :null;return _hv?`<div class="info-row"><span>Nội Tại &amp; Đạo Vực Riêng:</span> <strong style="color:#7ef7c4;">✨ ${_esc(_hv.passiveName)}</strong></div>` :"";})()}
<div class="info-row"><span>Đại Chiêu Trấn Phái:</span> <strong style="color:#ff9f43;">${h.ultimate.icon} ${_esc(h.ultimate.name)} (${stats.ultDmg.toLocaleString("vi-VN")})</strong></div>
</div>
<p class="sub-text" style="margin-top:4px;color:#b8d4e8;">${_esc(h.ultimate.desc)}</p>
<div class="gh-gu-list mt-5">${guChips}</div>
</div>
<div>${actionArea}</div>
</div>`;
}).join("");

host.innerHTML=`
${slotsPanel}
<div class="gh-grid">${cardsHtml}</div>
`;

host.querySelectorAll(".gh-slot-card").forEach(card=>{
card.addEventListener("click",()=>{
sys.selectedUiSlot=parseInt(card.getAttribute("data-ghslot"),10)||0;
this.renderGuHouseTab();
});
});
host.querySelectorAll(".gh-btn-unequip").forEach(btn=>{
btn.addEventListener("click",(e)=>{
e.stopPropagation();
const res=sys.unequipSlot(parseInt(btn.getAttribute("data-unslot"),10));
this.addLog(res.message,"system");
this.renderGuHouseTab();
});
});
host.querySelectorAll(".gh-btn-assemble").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.assembleHouse(btn.getAttribute("data-hid"));
this.addLog(res.message,res.success?"loot" :"warning");
this.updateHubTopbar();
if (typeof this.renderGuStorageTab==="function") this.renderGuStorageTab();
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderGuHouseTab();
});
});
host.querySelectorAll(".gh-btn-disassemble").forEach(btn=>{
btn.addEventListener("click",()=>{
const hid=btn.getAttribute("data-hid");
const hTpl=D.getGuHouseById(hid);
if (!confirm(`🔧 Tháo dỡ 【${hTpl?hTpl.name :hid}】?\nToàn bộ Cổ Trùng lõi sẽ được trả về Kho Cổ (lắp lại Ô 1–8 được ngay) và hoàn 50% Nguyên Thạch lắp ghép.`)) return;
const res=sys.disassembleHouse(hid);
this.addLog(res.message,res.success?"system" :"warning");
this.updateHubTopbar();
if (typeof this.renderGuStorageTab==="function") this.renderGuStorageTab();
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderGuHouseTab();
});
});
host.querySelectorAll(".gh-btn-equip").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.equipHouseToSlot(btn.getAttribute("data-hid"),sys.selectedUiSlot||0);
this.addLog(res.message,"system");
this.renderGuHouseTab();
});
});
host.querySelectorAll(".gh-btn-upgrade").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.upgradeHouse(btn.getAttribute("data-hid"));
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderGuHouseTab();
});
});
}

// Updates BOTH the dedicated 3-Slot Gu House Hotbar in the bottom battle bar AND the compact top-right status!
function _updateBattleGuHouseBar(force=false) {
const sys=this.game&&this.game.guHouse;
if (!sys) return;
sys._autoFillSlotsIfEmpty();

const st=global.vanCoSettings;
const kBoard=st?st.getKeyLabel("guHouseBoard") :"N";
const kUlt=st?st.getKeyLabel("guHouseUlt") :"U";

// Build signature across all 3 slots
const resCdNow=Number(sys.resonanceCooldown||0);
const resInfoNow=typeof sys.getResonanceInfo==="function"?sys.getResonanceInfo() :{active:false};
const sigParts=[sys.isBoarded?1 :0,sys.activeSlotIdx,kBoard,kUlt,resInfoNow.active?1 :0,resCdNow.toFixed(1)];
for (let i=0;i<3;i++) {
const c=sys.getSlotConfig(i);
if (!c) {sigParts.push("_");continue;}
const shP=Math.round((c.state.shieldHp / Math.max(1,c.state.maxShieldHp))*100);
sigParts.push(`${c.tpl.id}:${shP}:${c.state.ultimateCooldown.toFixed(1)}:${Math.ceil(c.state.repairCooldown)}`);
}
const sig=sigParts.join("|");
if (!force&&this._lastGuHouseBarSig===sig) return;
this._lastGuHouseBarSig=sig;

// 1. Dedicated 3-Slot Gu House Hotbar Section inside `.combat-bars-wrapper` (PC Battle!)
const hotbarGrid=document.getElementById("gu-house-quickbar");
if (hotbarGrid) {
const activeCfg=sys.getEquippedConfig();
const ultCd=activeCfg?activeCfg.state.ultimateCooldown :0;
const slotsHtml=[0,1,2].map(i=>{
const c=sys.getSlotConfig(i);
const isAct=Boolean(sys.isBoarded&&sys.activeSlotIdx===i);
if (!c) {
return `<div class="skill-slot gh-quick-slot empty" data-ghs="${i}" title="Ô Tiên Cổ Ốc ${i + 1} (Trống — Mở [O] để lắp)"><span class="slot-key">Ốc ${i + 1}</span><div class="slot-icon" style="opacity:0.32;">🏛️</div><span class="slot-cost">Trống</span></div>`;
}
const shPct=Math.max(0,Math.min(100,Math.round((c.state.shieldHp / Math.max(1,c.state.maxShieldHp))*100)));
const rCd=Math.ceil(c.state.repairCooldown);
return `<div class="skill-slot gh-quick-slot filled ${isAct?"is-boarded" :""}" data-ghs="${i}" style="border-color:${isAct?"#ffd700" :c.tpl.color};" title="${_esc(c.tpl.name)} (Ô ${i + 1}) — Nhấn để Triệu Hồi / Thu Hồi">
<span class="slot-key">${isAct?"LÁI" :`Ốc${i + 1}`}</span>
<div class="slot-icon" style="font-size:20px;">${c.tpl.icon}</div>
<span class="slot-cost" style="color:${rCd>0?"#ff6b6b" :"#7ef7f0"};">${rCd>0?`${rCd}s` :`🛡️${shPct}%`}</span>
</div>`;
}).join("");

const ultBtnHtml=`<div class="skill-slot gh-quick-ult ${sys.isBoarded&&ultCd<=0?"ready" :""}" id="gh-quick-ult-slot" title="Đại Chiêu Trấn Phái Tiên Cổ Ốc (Phím ${kUlt})">
<span class="slot-key">${kUlt}</span>
<div class="slot-icon" style="font-size:19px;">${activeCfg?activeCfg.tpl.ultimate.icon :"⚡"}</div>
<span class="slot-cost">${ultCd>0?`${ultCd.toFixed(1)}s` :"Đại Chiêu"}</span>
</div>`;

const resBtnHtml=resInfoNow.active
?`<div class="skill-slot gh-quick-ult ${sys.isBoarded&&resCdNow<=0?"ready" :""}" id="gh-quick-res-slot" style="border-color:${resInfoNow.color};" title="${_esc(resInfoNow.name)} (Phím Y)">
<span class="slot-key">Y</span>
<div class="slot-icon" style="font-size:18px;">🌟</div>
<span class="slot-cost" style="color:${resInfoNow.color};">${resCdNow>0?`${resCdNow.toFixed(1)}s` :"Cộng Hưởng"}</span>
</div>`
:"";
hotbarGrid.innerHTML=slotsHtml + ultBtnHtml + resBtnHtml;
hotbarGrid.querySelectorAll("[data-ghs]").forEach(el=>{
el.addEventListener("click",(e)=>{
e.stopPropagation();
const idx=parseInt(el.getAttribute("data-ghs"),10);
if (sys.getSlotConfig(idx)) sys.activateHouseSlot(idx,true);
else if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");
});
});
const uEl=hotbarGrid.querySelector("#gh-quick-ult-slot");
if (uEl) uEl.addEventListener("click",(e)=>{e.stopPropagation();sys.triggerUltimate();});
const rEl=hotbarGrid.querySelector("#gh-quick-res-slot");
if (rEl) rEl.addEventListener("click",(e)=>{e.stopPropagation();sys.triggerHouseResonance();});
}

// 2. Keep legacy #battle-gu-house-bar hidden on desktop/mobile (replaced by the clean dedicated 3-slot bar!)
const oldTopBar=document.getElementById("battle-gu-house-bar");
if (oldTopBar&& !oldTopBar.classList.contains("hidden")) {
oldTopBar.classList.add("hidden");
}
}

global.GuHouseUI={
renderGuHouseTab:_renderGuHouseTab,
updateBattleGuHouseBar:_updateBattleGuHouseBar
};
})(window);

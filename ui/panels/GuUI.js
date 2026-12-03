(function (global) {
"use strict";
function _renderGuStorage() {
if (!this.guSystem|| !this.player) return;
const d=this.dom;
const G=global.GuSystem;
if (d.hubEquippedGuBar) {
d.hubEquippedGuBar.innerHTML=[0,1,2,3,4,5,6,7].map(idx=>{
const gu=this.guSystem.getEquippedGuAt(idx);
const fullGuTitle=gu&&G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :"Ô trống";
return `
<div class="skill-slot" title="${global.UIManager.escapeHtml(fullGuTitle)}">
<span class="slot-key">Ô ${idx + 1}</span>
<div class="slot-icon">${gu?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,34,"gu-slot-art") :global.UIManager.escapeHtml(gu.icon)) :""}</div>
<span class="slot-cost">${gu?Number(gu.rank) + "C" :""}</span>
</div>
                    `;
}).join("");
const GP=global.VanCoGuProfileSystem;
let netBar=document.getElementById("hub-equipped-gu-net-stats");
if (!netBar&&d.hubEquippedGuBar.parentNode) {
netBar=document.createElement("div");
netBar.id="hub-equipped-gu-net-stats";
netBar.className="gu-net-loadout-strip";
d.hubEquippedGuBar.parentNode.appendChild(netBar);
}
if (netBar&&GP) {
const tot=GP.computeEquippedLoadoutSummary(this.guSystem);
const chips=GP.formatEquipNetChips(tot);
netBar.innerHTML=chips.length>0
?`<span class="sub-text" style="font-size:11px;">⚖️ Tổng chỉ số &amp; hạn chế từ ${tot.activeCount} Cổ Ô 1–8:</span> ` + chips.map(c=>`<span class="badge" style="border-color:${c.color};color:${c.color};font-size:10px;padding:1px 6px;">${global.UIManager.escapeHtml(c.text)}</span>`).join(" ")
:`<span class="sub-text" style="font-size:11px;">⚖️ Lắp Cổ Trùng vào 8 Ô Xuất Chiến để nhận chỉ số riêng (mỗi Cổ có điểm mạnh &amp; hạn chế riêng!).</span>`;
}
}
let list=[...this.guSystem.getFilteredGuList(this.currentGuFilter)];
if (this.guSearchQuery) {
const q=this.guSearchQuery;
list=list.filter(g=>
(g.name||"").toLowerCase().includes(q)||
(g.path||"").toLowerCase().includes(q)
);
}
if (this.guSortBy==="rank_desc") {
list.sort((a,b)=>(b.rank - a.rank)||(b.power - a.power));
} else if (this.guSortBy==="power_desc") {
list.sort((a,b)=>(b.power - a.power)||(b.rank - a.rank));
} else if (this.guSortBy==="hunger_asc") {
list.sort((a,b)=>(a.hunger - b.hunger));
} else if (this.guSortBy==="path_asc") {
list.sort((a,b)=>(a.path||"").localeCompare(b.path||"")||(b.rank - a.rank));
}
const _guLockMap=(typeof this.guSystem.getGuLockMap==="function")?this.guSystem.getGuLockMap() :new Map();
if (list.length===0) {
global.UIManager._setEmptyHint(d.guStorageGrid,"Không tìm thấy Cổ Trùng phù hợp.",true);
} else {
d.guStorageGrid.innerHTML=list.map(gu=>{
const isSel=gu.instanceId===this.selectedGuInstanceId;
const vitalStar=gu.isVital?"★" :"";
const rankName=G.getRankName?G.getRankName(gu.rank) :`${gu.rank} Chuyển`;
const _flySpec=(G&&typeof G.getGuFlightSpec==="function")?G.getGuFlightSpec(gu) :null;
const _lk=_guLockMap.get(gu.instanceId);
const statusTag= !gu.isRefined?"[Hoang Dã]" :(_lk?`[${_lk.shortBadge}]` :((gu.equippedSlot!==null?`[Ô ${gu.equippedSlot + 1}]` :"") + (_flySpec?" 🪽" :"")));
const noFood=Boolean(G&&typeof G.isNoFoodGu==="function"?G.isNoFoodGu(gu) :(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu"));
const hungerPct=noFood?100 :Math.max(0,Math.min(100,Math.floor(gu.hunger||0)));
return `
<div class="item-card rank-border-${Number(gu.rank)||1} ${isSel?"selected" :""}" data-gu-inst="${global.UIManager.escapeHtml(gu.instanceId)}">
<div class="icon gu-card-icon-wrap">${global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,48,"gu-card-art") :global.UIManager.escapeHtml(gu.icon)}</div>
<div class="name">${vitalStar}${global.UIManager.escapeHtml(gu.name)}</div>
<div class="rank-tag">${global.UIManager.escapeHtml(rankName)} ${global.UIManager.escapeHtml(statusTag)}</div>
<div class="gu-hunger-mini" title="${noFood?"⏳ Tự uống nước Quang Âm Trường Hà (Không cần ăn)" :`Độ no: ${hungerPct}%`}">
<div class="gu-hunger-mini-fill ${!noFood&&hungerPct<30?"low" :""}" style="width:${hungerPct}%;${noFood?"background:linear-gradient(90deg,#4ce6ff,#ffd700);" :""}"></div>
</div>
</div>
                    `;
}).join("");
}
d.guStorageGrid.querySelectorAll(".item-card").forEach(card=>{
card.addEventListener("click",()=>{
this.selectedGuInstanceId=card.getAttribute("data-gu-inst");
this.renderGuStorageTab();
});
});
const gu=this.guSystem.getGuByInstanceId(this.selectedGuInstanceId);
if (!gu) {
global.UIManager._setEmptyHint(d.guDetailBox,"Chọn một Cổ Trùng bên trái để xem cấp Chuyển (1–9), Thăng Chuyển trực tiếp, cho ăn hoặc gán vào 8 ô chiến đấu.");
return;
}
const fullGuName=G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :`${gu.name} ${gu.rank} Chuyển`;
const realmCatLabel=G.getRealmCategoryLabel?G.getRealmCategoryLabel(gu.realmCategory) :"Phàm Cổ (1–5 Chuyển)";
const isNoFoodSel=Boolean(G&&typeof G.isNoFoodGu==="function"?G.isNoFoodGu(gu) :(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu"));
const foodMeta=isNoFoodSel?{icon:"⏳",name:"Không cần ăn (Uống nước Quang Âm Trường Hà)"} :(global.PlayerManager.ITEM_DATABASE[gu.foodItemId]||{icon:"📦",name:gu.foodItemId||"Thức Ăn Cổ"});
const foodCount=isNoFoodSel?0 :this.player.getItemCount(gu.foodItemId);
const daoAmp=this.player.calculateDaoAmplification(gu.path,[]);
const effectivePower=Math.round(gu.power*daoAmp.multiplier);
const traitDesc=(gu.killerTrait&&gu.killerTrait.modifierDesc)
?gu.killerTrait.modifierDesc
:"Gia tăng uy năng Sát Chiêu cùng lưu phái";
const upReq=this.guSystem.getGuUpgradeRequirements
?this.guSystem.getGuUpgradeRequirements(gu.instanceId,this.player)
:{canUpgrade:false,reason:"Không hỗ trợ"};
let wildRefineBoxHtml="";
if (!gu.isRefined&&typeof this.guSystem.getWildGuRefinementInfo==="function") {
const wInfo=this.guSystem.getWildGuRefinementInfo(gu.instanceId,this.player,this.aperture,this.selectedSuppressorGuId);
if (wInfo.valid) {
const eligible=wInfo.eligibleSuppressors||[];
const supOptions=[
`<option value="auto" ${this.selectedSuppressorGuId==="auto"?"selected" :""}>🤖 Tự chọn Cổ chuyển cao nhất (${eligible[0]?G.formatGuNameWithRank(eligible[0]) :"Chưa có"})</option>`,
`<option value="none" ${this.selectedSuppressorGuId==="none"?"selected" :""}>✖ Không dùng Cổ áp chế</option>`,
...eligible.map(sg=>
`<option value="${sg.instanceId}" ${this.selectedSuppressorGuId===sg.instanceId?"selected" :""}>🐉 ${sg.icon} ${G.formatGuNameWithRank(sg)} (+${sg.rank - gu.rank} Chuyển)</option>`
)
].join("");
const pctBar=Math.max(0,Math.min(100,Math.round(gu.refinementProgress||0)));
const btnText=wInfo.instantRefine
?`⚡ Áp Chế Luyện Hóa Tức Thì 100% (-${wInfo.stoneCost}💎, -${wInfo.mentalCost} Tinh Thần)`
:`🔥 Luyện Hóa Dã Cổ (-${wInfo.stoneCost.toLocaleString("vi-VN")}💎, -${wInfo.mentalCost} Tinh Thần)`;
wildRefineBoxHtml=`
<div class="recipe-preview-box mt-10" style="border-color:#ff9f43;margin-bottom:4px;">
<p><strong style="color:#ffd700;">🔥 Luyện Hóa Dã Cổ (Bằng Nguyên Thạch & Tinh Thần):</strong></p>
<div class="progress-track mt-5" style="height:10px;">
<div class="progress-fill cultivation-fill" style="width:${pctBar}%;"></div>
</div>
<p class="mt-5">Tiến độ: <strong>${pctBar}% / 100%</strong> | Tỷ lệ thành công: <strong style="color:#5cc995">${Math.round(wInfo.successChance*100)}%</strong> | Tiến độ/lần: <strong>+${wInfo.minGain}%–${wInfo.maxGain}%</strong></p>
<p>Chi phí mỗi lần: <strong>💎 ${wInfo.stoneCost.toLocaleString("vi-VN")} Nguyên Thạch</strong> (Có: ${this.player.primevalStones}) & <strong>🧠 ${wInfo.mentalCost} Tinh Thần</strong> (Có: ${Math.floor(this.player.mental)})</p>
<div class="form-group mt-5" style="margin-bottom:6px;">
<label for="wild-gu-suppressor-select" style="font-size:12px;">🐉 Chọn Cổ Cấp Chuyển Cao Hơn Áp Chế Khí Tức:</label>
<select id="wild-gu-suppressor-select">${supOptions}</select>
</div>
<p class="sub-text" style="color:${wInfo.suppressor?"#7ef7c4" :"#b3aa9c"};">${wInfo.suppressionLabel}</p>
<div class="action-grid-2 mt-5">
<button id="btn-inner-aperture-refine" class="btn-accent" title="Đưa Ý Niệm vào Không Khiếu áp chế & luyện hóa (-25% Nguyên Thạch, +15% tỷ lệ)">🧠 Hóa Niệm Nhập Khiếu (-25%💎)</button>
<button id="btn-refine-wild-gu" class="btn-primary">${btnText}</button>
</div>
</div>
                    `;
}
}
let upgradeBoxHtml="";
if (gu.isRefined) {
if (upReq.canUpgrade) {
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const costParts=[];
const hasStones=this.player.primevalStones>=upReq.stoneCost;
costParts.push(`<span style="color:${hasStones?"#ffd700" :"#ff7b7b"};">💎 ${upReq.stoneCost.toLocaleString("vi-VN")} Nguyên Thạch</span>`);
if (upReq.immortalStoneCost>0) {
const hasImm=(this.player.immortalStones||0)>=upReq.immortalStoneCost;
costParts.push(`<span style="color:${hasImm?"#7ef7f0" :"#ff7b7b"};">🌟 ${upReq.immortalStoneCost} Tiên Thạch</span>`);
}
if (upReq.foodCount>0) {
const fOwned=this.player.getItemCount(upReq.foodItemId);
costParts.push(`<span style="color:${fOwned>=upReq.foodCount?"#7ef7c4" :"#ff7b7b"};">${upReq.foodCount}x ${foodMeta.name} (${fOwned}/${upReq.foodCount})</span>`);
}
if (upReq.catalystItemId&&upReq.catalystCount>0) {
const cMeta=itemDb[upReq.catalystItemId]||{icon:"🔮",name:upReq.catalystItemId};
const cOwned=this.player.getItemCount(upReq.catalystItemId);
costParts.push(`<span style="color:${cOwned>=upReq.catalystCount?"#e0aaff" :"#ff7b7b"};">${upReq.catalystCount}x ${cMeta.icon||""} ${cMeta.name} (${cOwned}/${upReq.catalystCount})</span>`);
}
if (upReq.mentalCost>0) {
const hasMent=this.player.mental>=upReq.mentalCost;
costParts.push(`<span style="color:${hasMent?"#85e3ff" :"#ff7b7b"};">🧠 ${upReq.mentalCost} Tinh Thần</span>`);
}
const rankOk=this.aperture&&(this.aperture.rank>=upReq.reqCultivationRank&&(!upReq.requiresImmortal||this.aperture.isImmortal));
const hungerOk=(gu.hunger||0)>=(upReq.minHunger||80);
upgradeBoxHtml=`
<div class="recipe-preview-box mt-10" style="margin-bottom:4px;border-color:${rankOk?"#d4af37" :"#b84a4a"};">
<p><strong class="highlight-gold">⬆️ Thăng Cấp Lên 【${gu.name} ${upReq.nextRankName}】:</strong></p>
<p style="font-size:12px;line-height:1.45;">Chi phí: <strong>${costParts.join(" + ")}</strong></p>
<p style="font-size:12px;">Tỷ lệ thành công: <strong style="color:#5cc995">${Math.round(upReq.successChance*100)}%</strong> (Trần ${Math.round((upReq.maxChance||0.88)*100)}%) • Tu vi: <strong style="color:${rankOk?"#7ef7c4" :"#ff7b7b"};">${G.getRankName(upReq.reqCultivationRank)}${upReq.requiresImmortal?" (Cổ Tiên)" :""}</strong> • Độ no: <strong style="color:${hungerOk?"#7ef7c4" :"#ff7b7b"};">${Math.round(gu.hunger||0)}%/${upReq.minHunger||80}%</strong></p>
<button id="btn-upgrade-gu-rank" class="btn-primary mt-5" style="width:100%;">
                                🔥 Thăng Lên ${upReq.nextRankName} Ngay
</button>
</div>
                    `;
} else {
upgradeBoxHtml=`
<div class="recipe-preview-box mt-10" style="margin-bottom:4px;">
<p class="sub-text">${upReq.reason}</p>
</div>
                    `;
}
}
const _selLock=_guLockMap.get(gu.instanceId)||null;
const equipBtns=gu.isRefined?(_selLock?`
<div class="sim-box mt-10" style="border-color:#ff9f43;background:rgba(46,24,10,0.65);padding:8px 10px;">
<strong style="color:#ff9f43;font-size:12.5px;">🔒 ${_selLock.label}</strong>
<div class="sub-text" style="color:#ffd8a8;margin-top:3px;">${global.UIManager.escapeHtml(_selLock.reason)}</div>
</div>` :`
<div class="mt-10">
<div class="sub-text" style="margin-bottom:4px;">Gán vào Ô Xuất Chiến (1–8):</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
                        ${[0,1,2,3,4,5,6,7].map(sIdx=>
`<button class="btn-mini btn-equip-gu-slot" data-slot="${sIdx}">Ô ${sIdx + 1}</button>`
).join("")}
</div>
</div>`) :"";
d.guDetailBox.innerHTML=`
<div class="gu-detail-hero">
<div class="gu-detail-portrait rank-border-${Number(gu.rank)||1} ${gu.rank>=6?"immortal-portrait" :""}">
${global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,72,"gu-showcase-art") :global.UIManager.escapeHtml(gu.icon)}
</div>
<div class="gu-detail-hero-meta">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<strong style="font-size:16.5px;color:#ffd700;">${global.UIManager.escapeHtml(fullGuName)}</strong>
<span class="badge">${global.UIManager.escapeHtml(gu.path)}</span>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
<span class="badge" style="border-color:${gu.rank>=6?"#4cd964" :"#b89758"};color:${gu.rank>=6?"#7ef7c4" :"#e2bf75"};">${global.UIManager.escapeHtml(realmCatLabel)}</span>
${gu.isVital?`<span class="badge" style="border-color:#ffd700;color:#ffd700;">★ Cổ Bản Mệnh</span>` :""}
${(G&&typeof G.getGuFlightSpec==="function"&&G.getGuFlightSpec(gu))?`<span class="badge" style="border-color:#4ce6ff;color:#7ef7f0;">🪽 Hỗ Trợ Bay (x${G.computeGuFlightMult(gu)})</span>` :""}
${!gu.isRefined?`<span class="badge" style="border-color:#e05252;color:#ff9c9c;">Hoang Dã</span>` :""}
</div>
</div>
</div>
<p class="sub-text">${global.UIManager.escapeHtml(gu.description)}</p>
<div class="info-list">
<div class="info-row"><span>Phẩm cấp & Giới hạn:</span> <strong class="highlight-gold">${realmCatLabel} (${gu.minRank} → ${gu.maxRank} Chuyển)</strong></div>
<div class="info-row"><span>Trạng thái Luyện Hóa:</span> <strong>${gu.isRefined?"Đã Luyện Hóa (100%)" :`<span style="color:#e05252">Hoang Dã (${gu.refinementProgress}%)</span>`}</strong></div>
<div class="info-row"><span>Độ No / Thức Ăn:</span> <strong>${isNoFoodSel?`<span style="color:#7ef7f0;">⏳ Vĩnh viễn 100% — Tự uống nước Quang Âm Trường Hà (Không cần ăn)</span>` :`${Math.floor(gu.hunger||0)}% | ${foodMeta.icon||"📦"} ${foodMeta.name} (Có: <span style="color:${foodCount>0?"#5cc995" :"#ff6b6b"};">${foodCount}</span>)`}</strong></div>
<div class="info-row"><span>Tiêu hao / Hồi chiêu:</span> <strong>${gu.rank>=6?gu.essenceCost + " viên Tiên Nguyên" :gu.essenceCost + "% Chân Nguyên"} | ${gu.cooldown}s</strong></div>
<div class="info-row"><span>Uy lực (${G.getRankName(gu.rank)}):</span> <strong>${gu.power} (Thực chiến Đạo Ngân: <span class="highlight-gold">${effectivePower}</span>)</strong></div>
${(()=>{
const _fs=(G&&typeof G.getGuFlightSpec==="function")?G.getGuFlightSpec(gu) :null;
if (!_fs) return "";
const _sLbl=(global.VanCoFlightVfx&&global.VanCoFlightVfx.getFlightStyleLabel)?global.VanCoFlightVfx.getFlightStyleLabel(_fs.style) :_fs.style;
const _isPref=(this.guSystem&&this.guSystem.preferredFlightGuInstanceId===gu.instanceId);
return `<div class="info-row"><span>🪽 Animation Bay Riêng:</span> <strong style="color:#7ef7f0;">${global.UIManager.escapeHtml(_sLbl)} (x${G.computeGuFlightMult(gu)})${_isPref?" ★ Đang Chọn Bay Chính" :""}</strong></div>`;
})()}
${(()=>{
const GP=global.VanCoGuProfileSystem;
const prof=GP?GP.getProfile(gu,gu.rank) :null;
if (!prof) return "";
const strLis=prof.strengths.map(s=>`<li>✨ ${global.UIManager.escapeHtml(s)}</li>`).join("");
const drwLis=prof.drawbacks.map(s=>`<li>⚠️ ${global.UIManager.escapeHtml(s)}</li>`).join("");
return `
<div class="info-row"><span>🎭 Bản Chất &amp; Vai Trò Sát Chiêu:</span> <strong style="color:${prof.roleColor};">${global.UIManager.escapeHtml(prof.archetypeName)} • ${global.UIManager.escapeHtml(prof.roleLabel)}</strong></div>
<div class="gu-pros-cons-grid">
<div class="gu-pros-box">
<strong>🌟 Điểm Mạnh Riêng:</strong>
<ul>${strLis||"<li>Ổn định toàn diện</li>"}</ul>
</div>
<div class="gu-cons-box">
<strong>⚠️ Hạn Chế / Đánh Đổi:</strong>
<ul>${drwLis||"<li>Không có nhược điểm lớn</li>"}</ul>
</div>
</div>`;
})()}
<div class="info-row"><span>Đặc tính ghép Sát Chiêu:</span> <strong style="color:#5cc995">${traitDesc}</strong></div>
${(()=>{
const TF=global.VanCoGuTraitFusion;
const trList=Array.isArray(gu.inheritedTraits)?gu.inheritedTraits :[];
if (!TF||trList.length===0) return "";
const chips=trList.map(tr=>{
const base=TF.getTraitById(tr.id);
const col=base?base.color :"#ffd700";
return `<span class="badge" style="border-color:${col};color:${col};" title="${global.UIManager.escapeHtml(TF.formatTraitDesc(tr))}">${global.UIManager.escapeHtml(TF.formatTraitBadge(tr))}</span>`;
}).join(" ");
return `<div class="info-row" style="flex-wrap:wrap;gap:4px;"><span>🐉 Đặc Tính Thôn Phệ (${trList.length}/2):</span> <span>${chips}</span></div>`;
})()}
</div>

                ${wildRefineBoxHtml}
                ${upgradeBoxHtml}

<div class="action-row mt-10">
                    ${gu.isRefined
?`<button id="btn-set-vital-gu" class="btn-secondary" ${gu.isVital?"disabled" :""}>☯ Đặt Làm Cổ Bản Mệnh</button>`
:""
}
${(gu.isRefined&&G&&typeof G.getGuFlightSpec==="function"&&G.getGuFlightSpec(gu))
?`<button id="btn-set-flight-gu" class="btn-secondary" style="border-color:#4ce6ff;color:#7ef7f0;">${this.guSystem.preferredFlightGuInstanceId===gu.instanceId?"🪽 Đang Là Cổ Bay Chính (Bấm Bỏ)" :"🪽 Đặt Làm Cổ Bay Chính"}</button>`
:""
}
${isNoFoodSel?`<button id="btn-feed-gu" class="btn-secondary" disabled title="Xuân Thu Thiền tự uống nước Quang Âm Trường Hà, không cần cho ăn!">⏳ Không Cần Cho Ăn</button>` :`<button id="btn-feed-gu" class="btn-accent">🍖 Cho Cổ Ăn (${foodMeta.icon||""} ${foodMeta.name})</button>`}
<button id="btn-send-gu-to-refine" class="btn-secondary">⚗️ Đưa Sang Lò Hợp Luyện</button>
                    ${(!gu.isVital&& !_selLock)?`<button id="btn-salvage-this-gu" class="btn-danger">♻️ Phân Giải Cổ</button>` :""}
</div>
                ${equipBtns}
            `;
const btnUpgradeRank=document.getElementById("btn-upgrade-gu-rank");
if (btnUpgradeRank) {
btnUpgradeRank.addEventListener("click",()=>{
const res=this.guSystem.upgradeGuRank(gu.instanceId,this.player,this.aperture);
this.addLog(res.message,res.success?"loot" :"warning");
if (this.game) this.game.autoSaveNow("upgrade_gu");
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
const supSelect=document.getElementById("wild-gu-suppressor-select");
if (supSelect) {
supSelect.addEventListener("change",()=>{
this.selectedSuppressorGuId=supSelect.value||"auto";
this.renderGuStorageTab();
});
}
const btnInnerRefine=document.getElementById("btn-inner-aperture-refine");
if (btnInnerRefine) {
btnInnerRefine.addEventListener("click",()=>{
if (this.game&&this.game.apertureFX) {
this.game.apertureFX.openInnerApertureRefinement(gu.instanceId,this.selectedSuppressorGuId);
}
});
}
const btnRefineWild=document.getElementById("btn-refine-wild-gu");
if (btnRefineWild) {
btnRefineWild.addEventListener("click",()=>{
const res=this.guSystem.refineWildGuStep(gu.instanceId,this.player,this.aperture,this.selectedSuppressorGuId);
this.addLog(res.message,res.success?(res.completed?"loot" :"cultivation") :"warning");
if (res.completed&&this.game) this.game.autoSaveNow("refine_wild_gu");
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
const btnVital=document.getElementById("btn-set-vital-gu");
if (btnVital) {
btnVital.addEventListener("click",()=>{
const res=this.guSystem.setVitalGu(gu.instanceId,this.aperture);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
const btnFeed=document.getElementById("btn-feed-gu");
if (btnFeed) {
btnFeed.addEventListener("click",()=>{
const res=this.guSystem.feedGu(gu.instanceId,this.player);
this.addLog(res.message,res.success?"system" :"warning");
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
const btnSendRefine=document.getElementById("btn-send-gu-to-refine");
if (btnSendRefine) {
btnSendRefine.addEventListener("click",()=>{
if (!this.refinementSlots.includes(gu.instanceId)) {
const emptyIdx=this.refinementSlots.findIndex(s=>s===null);
if (emptyIdx!== -1) this.refinementSlots[emptyIdx]=gu.instanceId;
}
this.switchHubTab("tab-refinement");
});
}
const btnSalvageThis=document.getElementById("btn-salvage-this-gu");
if (btnSalvageThis) {
btnSalvageThis.addEventListener("click",()=>{
if (!this.guSystem||typeof this.guSystem.salvageGu!=="function") return;
if (!confirm(`Xác nhận phân giải 【${fullGuName}】 lấy Nguyên Thạch & Cổ Tài?`)) return;
const res=this.guSystem.salvageGu(gu.instanceId,this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success) {
this.selectedGuInstanceId=null;
if (this.game) this.game.autoSaveNow("salvage_gu");
}
this.renderGuStorageTab();
this.updateHubTopbar();
});
}
const btnSetFlight=d.guDetailBox.querySelector("#btn-set-flight-gu");
if (btnSetFlight) {
btnSetFlight.addEventListener("click",()=>{
const res=this.guSystem.setPreferredFlightGu(gu.instanceId);
this.addLog(res.message,res.success?"system" :"warning");
this.renderGuStorageTab();
});
}
d.guDetailBox.querySelectorAll(".btn-equip-gu-slot").forEach(btn=>{
btn.addEventListener("click",()=>{
const slotIdx=parseInt(btn.getAttribute("data-slot"),10);
const res=this.guSystem.equipGuToSlot(gu.instanceId,slotIdx);
this.addLog(res.message,res.success?"system" :"warning");
if (res.success&&this.game&&typeof this.game.autoSaveNow==="function") this.game.autoSaveNow("equip_gu");
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderGuStorageTab();
});
});
}
function _openGuEncyclopediaModal() {
const db=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const allGus=Object.values(db).filter(Boolean);
const ownedIds=new Set((this.guSystem&&Array.isArray(this.guSystem.ownedGuList))?this.guSystem.ownedGuList.map(g=>g.id) :[]);

let modal=document.getElementById("gu-encyclopedia-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="gu-encyclopedia-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="295";
modal.innerHTML=`
<div class="modal-window" style="max-width:960px;width:96vw;max-height:90dvh;display:flex;flex-direction:column;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<h2 id="gu-enc-title" style="margin:0;color:#ffd700;font-size:17px;">📖 Cổ Trùng Đại Toàn Đồ Giám</h2>
<span class="sub-text" style="color:#7ef7c4;">Toàn bộ ${allGus.length} Cổ Trùng Phàm Đạo, Linh Cổ &amp; Tiên Cổ được vẽ mới hoàn toàn bằng Vector Ngọc Bích HD!</span>
</div>
<button id="gu-enc-close" class="btn-mini btn-danger">✕ Đóng</button>
</div>
<div style="padding:8px 14px;border-bottom:1px solid #3a3124;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
<input id="gu-enc-search" type="text" placeholder="🔍 Tìm tên Cổ Trùng hoặc Lưu Phái..." style="flex:1;min-width:180px;">
<select id="gu-enc-cat" style="width:auto;">
<option value="all">Tất Cả Phân Loại (${allGus.length})</option>
<option value="mortal_only">Phàm Cổ (1–5 Chuyển)</option>
<option value="ascendable">Linh Cổ (1–9 Chuyển)</option>
<option value="immortal_only">Tiên Cổ (6–9 Chuyển)</option>
<option value="owned">Chỉ Cổ Đang Sở Hữu</option>
</select>
<select id="gu-enc-path" style="width:auto;"></select>
</div>
<div id="gu-enc-grid" style="overflow-y:auto;padding:12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:10px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#gu-enc-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

const pSel=modal.querySelector("#gu-enc-path");
const paths=[...new Set(allGus.map(g=>g.path).filter(Boolean))].sort();
pSel.innerHTML=`<option value="all">Tất Cả 22 Lưu Phái</option>` + paths.map(p=>`<option value="${global.UIManager.escapeHtml(p)}">${global.UIManager.escapeHtml(p)}</option>`).join("");

const renderGrid=()=>{
const q=(modal.querySelector("#gu-enc-search").value||"").trim().toLowerCase();
const cat=modal.querySelector("#gu-enc-cat").value||"all";
const pFilter=pSel.value||"all";
const filtered=allGus.filter(g=>{
if (cat==="owned"&& !ownedIds.has(g.id)) return false;
if (cat!=="all"&&cat!=="owned"&&g.realmCategory!==cat) return false;
if (pFilter!=="all"&&g.path!==pFilter) return false;
if (q&& !(g.name||"").toLowerCase().includes(q)&& !(g.path||"").toLowerCase().includes(q)) return false;
return true;
}).sort((a,b)=>(a.defaultRank - b.defaultRank)||(a.path||"").localeCompare(b.path||""));

modal.querySelector("#gu-enc-title").textContent=`📖 Cổ Trùng Đại Toàn Đồ Giám (${ownedIds.size} / ${allGus.length} Đã Sở Hữu • Hiển Thị: ${filtered.length})`;
const grid=modal.querySelector("#gu-enc-grid");
grid.innerHTML=filtered.map(g=>{
const has=ownedIds.has(g.id);
const artHtml=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(g,64,"gu-enc-art",g.defaultRank) :g.icon;
const catLbl=g.realmCategory==="immortal_only"?"Tiên Cổ 6–9C" :(g.realmCategory==="ascendable"?"Linh Cổ 1–9C" :"Phàm Cổ 1–5C");
const catCol=g.realmCategory==="immortal_only"?"#ffd700" :(g.realmCategory==="ascendable"?"#7ef7c4" :"#a8c4d9");
return `
<div class="list-card" style="border-color:${has?"#ffd700" :catCol};flex-direction:row;align-items:center;gap:10px;padding:8px 10px;">
<div style="flex-shrink:0;">${artHtml}</div>
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${catCol};font-size:12.5px;">${global.UIManager.escapeHtml(g.name)}</strong>
${has?`<span class="badge" style="border-color:#5cc995;color:#7ef7c4;font-size:9px;">✓ Có</span>` :""}
</div>
<div style="font-size:10.5px;color:#ffd700;margin-top:1px;">${global.UIManager.escapeHtml(g.path)} • ${catLbl}</div>
<div class="sub-text" style="font-size:10.5px;margin-top:2px;line-height:1.3;">${global.UIManager.escapeHtml(g.description||"")}</div>
</div>
</div>`;
}).join("");
};

modal.querySelector("#gu-enc-search").oninput=renderGrid;
modal.querySelector("#gu-enc-cat").onchange=renderGrid;
pSel.onchange=renderGrid;
renderGrid();
modal.classList.remove("hidden");
}

class GuUI {
constructor(uiManager) {this.ui=uiManager||null;}
render() {
if (this.ui) {
_renderGuStorage.call(this.ui);
const bEnc=document.getElementById("btn-gu-encyclopedia");
if (bEnc&& !bEnc._encBound) {
bEnc._encBound=true;
bEnc.addEventListener("click",()=>_openGuEncyclopediaModal.call(this.ui));
}
}
}
}
global.GuUI=GuUI;
})(window);

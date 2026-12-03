(function (global) {
"use strict";
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan}=global.UIManager._helpers;
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
Object.assign(global.UIManager.prototype,{
renderGuStorageTab() {if (this.guUI) this.guUI.render();},
renderGuRolesTab() {if (this.guRoleUI) this.guRoleUI.render();},
renderRefinementTab() {
if (!this.guSystem|| !this.player) return;
const d=this.dom;
const G=global.GuSystem;
if (typeof this.guSystem.getRefinementMasteryInfo==="function") {
const m=this.guSystem.getRefinementMasteryInfo();
if (d.refineMasteryTitle) {
d.refineMasteryTitle.textContent=`🔥 Cấp ${m.level}: ${m.title} (+${Math.round(m.masteryBonus*100)}% Tỷ lệ thành công)`;
}
if (d.refineMasteryDesc) {
const nextStr=m.nextMinExp?`${m.exp} / ${m.nextMinExp} EXP` :`${m.exp} EXP (Đỉnh Phong)`;
const isImmMastery=this.aperture&&this.aperture.isImmortal;
const daoText=isImmMastery
?`Đạo Ngân Luyện Đạo: ${Math.floor(this.player.getEffectiveDaoMarks("Luyện Đạo"))}`
:`Cảnh giới Luyện Đạo: ${this.player.pathAttainment["Luyện Đạo"]||"Phàm Cấp"} (Phàm nhân chưa có Đạo Ngân)`;
d.refineMasteryDesc.textContent=`Kinh nghiệm Luyện Lô: ${nextStr} | ${daoText} | Mỗi lần thất bại cộng +5% Hỏa Hầu (tối đa +25%).`;
}
if (d.refinePityBadge) {
d.refinePityBadge.textContent=`+${Math.round(m.pityBonus*100)}%`;
}
}
const sub=this.currentRefinementSubtab||"furnace";
if (d.refinePanelFurnace) d.refinePanelFurnace.classList.toggle("hidden",sub!=="furnace");
if (d.refinePanelSynthesis) d.refinePanelSynthesis.classList.toggle("hidden",sub!=="synthesis");
if (d.refinePanelSalvage) d.refinePanelSalvage.classList.toggle("hidden",sub!=="salvage");
if (d.refinePanelFusion) d.refinePanelFusion.classList.toggle("hidden",sub!=="fusion");
if (sub==="synthesis") {
this._renderMaterialSynthesisPanel();
return;
}
if (sub==="salvage") {
this._renderSalvageAndWildPanel();
return;
}
if (sub==="fusion") {
this._renderTraitFusionPanel();
return;
}
const slotEls=[d.refineSlot1,d.refineSlot2,d.refineSlot3];
slotEls.forEach((el,idx)=>{
if (!el) return;
const val=this.refinementSlots[idx];
if (!val) {
el.classList.remove("filled");
el.textContent=idx===2?"Cổ Tài Phụ Trợ (Ô 3)" :`Cổ Trùng ${idx + 1} (Ô ${idx + 1})`;
} else {
el.classList.add("filled");
const gu=this.guSystem.getGuByInstanceId(val);
_clearEl(el);
const box=document.createElement("div");
box.style.display="flex";box.style.flexDirection="column";box.style.alignItems="center";box.style.gap="2px";
if (gu) {
if (global.vanCoGuArt) {
const imgWrap=document.createElement("span");
imgWrap.innerHTML=global.vanCoGuArt.renderImgHtml(gu,32,"gu-slot-art");
box.appendChild(imgWrap);
}
const lbl=document.createElement("span");
lbl.style.fontSize="11px";
lbl.textContent=G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :gu.name;
box.appendChild(lbl);
} else {
const itemMeta=global.PlayerManager.ITEM_DATABASE[val];
const labelText=itemMeta?`${itemMeta.icon} ${itemMeta.name}` :String(val);
box.appendChild(document.createTextNode(labelText));
}
box.appendChild(document.createElement("br"));
const sm=document.createElement("small");
sm.style.color="#ff9c9c";
sm.textContent="(Nhấn để gỡ)";
box.appendChild(sm);
el.appendChild(box);
}
});
if (d.refineTechniqueSelect) d.refineTechniqueSelect.value=this.refineTechniqueId;
if (d.refineCatalystSelect) d.refineCatalystSelect.value=this.refineCatalystId;
if (d.chkRefineProtectGu) d.chkRefineProtectGu.checked=Boolean(this.refineProtectGu);
const techMap=G.REFINEMENT_TECHNIQUES||{};
const curTech=techMap[this.refineTechniqueId]||techMap.fire_method;
if (d.refineTechniqueDesc&&curTech) {
d.refineTechniqueDesc.textContent=curTech.desc;
}
const opts={
techniqueId:this.refineTechniqueId,
catalystId:this.refineCatalystId,
protectGu:this.refineProtectGu
};
const preview=this.guSystem.previewRefinement(this.refinementSlots,this.player,this.aperture,opts);
if (preview.valid) {
const riskPct=Math.round((preview.breakRisk||0)*100);
const protectStr=preview.protectGu
?`<span style="color:#5cc995">🛡️ Đang Bảo Cổ (0% vỡ Cổ${preview.protectNeedsSoulCrystal?", tốn 1x 🔮 Đãng Hồn Thạch" :""})</span>`
:`<span style="color:#ff9f43">Rủi ro vỡ Cổ phụ nếu trượt: ${riskPct}%</span>`;
d.refinePreview.innerHTML=`
<p>Thành phẩm: <strong class="highlight-gold">${escapeHtml(preview.resultName)}</strong></p>
<p>Tỷ lệ thành công: <strong style="color:#5cc995;font-size:15px;">${Math.round(preview.successChance*100)}%</strong> (Gồm Thủ Pháp, Đạo Ngân, Luyện Cổ Sư & Hỏa Hầu)</p>
<p>Chi phí: <strong>${preview.essenceCost}${preview.resultRank>=6?" Tiên Nguyên" :"% Chân Nguyên"} | 💎 ${preview.stoneCost.toLocaleString("vi-VN")} Nguyên Thạch</strong></p>
<p>${protectStr}</p>
                `;
d.btnExecuteRefine.disabled=false;
} else {
d.refinePreview.innerHTML=`
<p>Trạng thái Đỉnh Lò: <strong>${escapeHtml(preview.reason)}</strong></p>
<p>Mẹo: Đặt <strong>1 Cổ Trùng + Thức ăn của nó</strong> để Thăng Chuyển trực tiếp, hoặc bấm 1 Bí Phương bên phải!</p>
                `;
d.btnExecuteRefine.disabled=true;
}
const remnantCount=this.player.getItemCount("remnant_recipe");
if (d.btnStudyRemnant) {
d.btnStudyRemnant.textContent=`📜 Giải Mã Tàn Phương (Đang có: ${remnantCount})`;
}
if (d.refineQuickPickerGu) {
const refinedList=this.guSystem.getRefinedGuList();
if (refinedList.length===0) {
_setSubSpan(d.refineQuickPickerGu,"Chưa có Cổ Trùng đã luyện hóa.");
} else {
d.refineQuickPickerGu.innerHTML=refinedList.map(g=>{
const inFurnace=this.refinementSlots.includes(g.instanceId);
const label=G.formatGuNameWithRank?G.formatGuNameWithRank(g) :g.name;
const gArt=global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(g,18,"gu-inline-art") :escapeHtml(g.icon);
return `<button class="picker-chip ${inFurnace?"in-furnace" :""}" data-pick-gu="${escapeHtml(g.instanceId)}">${gArt} ${escapeHtml(label)}</button>`;
}).join("");
d.refineQuickPickerGu.querySelectorAll("[data-pick-gu]").forEach(chip=>{
chip.addEventListener("click",()=>{
const instId=chip.getAttribute("data-pick-gu");
const existingIdx=this.refinementSlots.indexOf(instId);
if (existingIdx!== -1) {
this.refinementSlots[existingIdx]=null;
} else if (!this.refinementSlots[0]) {
this.refinementSlots[0]=instId;
} else if (!this.refinementSlots[1]) {
this.refinementSlots[1]=instId;
} else {
this.refinementSlots[1]=instId;
}
this.renderRefinementTab();
});
});
}
}
if (d.refineQuickPickerItems) {
const matItems=(this.player.inventory||[]).filter(slot=>{
const meta=global.PlayerManager.ITEM_DATABASE[slot.id];
return meta&&slot.count>0&&meta.category!=="relic_gu"&&meta.category!=="recipe_scroll"&&meta.category!=="physique_gu"&&meta.category!=="enslave_gu";
});
if (matItems.length===0) {
_setSubSpan(d.refineQuickPickerItems,"Chưa có Cổ Tài trong hành trang.");
} else {
d.refineQuickPickerItems.innerHTML=matItems.map(slot=>{
const meta=global.PlayerManager.ITEM_DATABASE[slot.id];
const inSlot3=this.refinementSlots[2]===slot.id;
return `<button class="picker-chip ${inSlot3?"in-furnace" :""}" data-pick-item="${escapeHtml(slot.id)}">${escapeHtml(meta.icon)} ${escapeHtml(meta.name)} (x${Number(slot.count)||0})</button>`;
}).join("");
d.refineQuickPickerItems.querySelectorAll("[data-pick-item]").forEach(chip=>{
chip.addEventListener("click",()=>{
const itemId=chip.getAttribute("data-pick-item");
this.refinementSlots[2]=(this.refinementSlots[2]===itemId)?null :itemId;
this.renderRefinementTab();
});
});
}
}
let recipes=this.guSystem.getKnownRecipes().map(r=>{
const check=typeof this.guSystem.canCraftRecipe==="function"
?this.guSystem.canCraftRecipe(r,this.player)
:{ready:false,missing:[]};
return {recipe:r,ready:check.ready,missing:check.missing};
});
if (this.currentRecipeFilter==="ready") {
recipes=recipes.filter(x=>x.ready);
} else if (this.currentRecipeFilter==="immortal") {
recipes=recipes.filter(x=>x.recipe.resultRank>=6);
}
recipes.sort((a,b)=>(b.ready?1 :0) - (a.ready?1 :0));
if (recipes.length===0) {
_clearEl(d.knownRecipesList);
const emptyLi=document.createElement("li");
emptyLi.style.cursor="default";
_setSubSpan(emptyLi,"Chưa có Bí Phương nào khớp bộ lọc này.");
d.knownRecipesList.appendChild(emptyLi);
} else {
d.knownRecipesList.innerHTML=recipes.map(({recipe:r,ready,missing})=>`
<li data-recipe-id="${r.id}" style="${ready?"border-color:#3ca67d;background:rgba(20,54,42,0.45);" :""}">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
<strong>📜 ${r.resultName}</strong>
<span class="badge" style="color:${ready?"#7ef7c4" :"#ff9f43"}">${ready?"✅ Đủ Nguyên Liệu" :"Thiếu Đồ"}</span>
</div>
<span class="sub-text">Nguyên liệu: ${r.ingredientsDesc} | Gốc: ${Math.round(r.baseChance*100)}%</span>
                        ${!ready&&missing.length?`<br><span style="font-size:11px;color:#ff9c9c;">Thiếu: ${missing.join(", ")}</span>` :""}
</li>
                `).join("");
d.knownRecipesList.querySelectorAll("li[data-recipe-id]").forEach(li=>{
li.addEventListener("click",()=>{
const recipeId=li.getAttribute("data-recipe-id");
const fillRes=this.guSystem.autoFillRecipeSlots(recipeId,this.player);
if (fillRes.success) {
this.refinementSlots=fillRes.slots;
this.addLog(fillRes.message,"system");
this.renderRefinementTab();
} else {
this.addLog(fillRes.message,"warning");
}
});
});
}
},
_renderMaterialSynthesisPanel() {
const d=this.dom;
if (!d.materialSynthesisGrid|| !this.player|| !global.GuSystem) return;
const list=global.GuSystem.MATERIAL_SYNTHESIS_RECIPES||[];
d.materialSynthesisGrid.innerHTML=list.map(syn=>{
let canMake=this.player.primevalStones>=syn.stoneCost;
const matsHtml=syn.materials.map(m=>{
const meta=global.PlayerManager.ITEM_DATABASE[m.itemId]||{name:m.itemId,icon:"📦"};
const owned=this.player.getItemCount(m.itemId);
if (owned<m.count) canMake=false;
return `<span style="color:${owned>=m.count?"#7ef7c4" :"#ff9c9c"}">${meta.icon} ${meta.name}: ${owned}/${m.count}</span>`;
}).join("<br>");
return `
<div class="card-box" style="justify-content:space-between;gap:10px;${canMake?"border-color:#3ca67d;" :""}">
<div>
<strong style="color:#e2bf75;font-size:14.5px;">${syn.icon} ${syn.name}</strong>
<p class="sub-text mt-5">${syn.desc}</p>
<div class="recipe-preview-box mt-10" style="margin-bottom:0;font-size:12px;">
                                ${matsHtml}
<span style="color:${this.player.primevalStones>=syn.stoneCost?"#ffd700" :"#ff9c9c"}">💎 Nguyên Thạch: ${this.player.primevalStones}/${syn.stoneCost}</span>
</div>
</div>
<button class="btn-primary btn-do-synthesize" data-syn-id="${syn.id}" ${canMake?"" :"disabled"} style="width:100%;">
                            ${canMake?"⚗️ Tinh Luyện Ngay" :"Thiếu Nguyên Liệu"}
</button>
</div>
                `;
}).join("");
d.materialSynthesisGrid.querySelectorAll(".btn-do-synthesize").forEach(btn=>{
btn.addEventListener("click",()=>{
const synId=btn.getAttribute("data-syn-id");
const res=this.guSystem.synthesizeMaterial(synId,this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("synthesize");
this.renderRefinementTab();
this.updateHubTopbar();
});
});
},
_renderSalvageAndWildPanel() {
const d=this.dom;
const G=global.GuSystem;
if (!this.guSystem|| !this.player) return;
if (d.salvageGuList) {
const salvageable=this.guSystem.ownedGuList
.filter(g=> !g.isVital)
.sort((a,b)=>a.rank - b.rank);
if (salvageable.length===0) {
_setEmptyHint(d.salvageGuList,"Không có Cổ Trùng phụ nào có thể phân giải.");
} else {
d.salvageGuList.innerHTML=salvageable.map(g=>{
const label=G.formatGuNameWithRank?G.formatGuNameWithRank(g) :g.name;
const eqTag=g.equippedSlot!==null?`<span class="badge" style="color:#ffd700">Đang ở Ô ${g.equippedSlot + 1}</span>` :"";
return `
<div class="list-card" style="flex-direction:row;justify-content:space-between;align-items:center;gap:8px;">
<div>
<strong>${escapeHtml(g.icon)} ${escapeHtml(label)}</strong> ${eqTag}
<div class="sub-text">${escapeHtml(g.path)} | Uy lực: ${Number(g.power)||0} | ${g.isRefined?"Đã luyện hóa" :"Hoang dã"}</div>
</div>
<button class="btn-mini btn-danger btn-salvage-one" data-gu-inst="${escapeHtml(g.instanceId)}">♻️ Phân Giải</button>
</div>
                        `;
}).join("");
d.salvageGuList.querySelectorAll(".btn-salvage-one").forEach(btn=>{
btn.addEventListener("click",()=>{
const instId=btn.getAttribute("data-gu-inst");
const res=this.guSystem.salvageGu(instId,this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success&&this.game) this.game.autoSaveNow("salvage_one");
this.renderRefinementTab();
this.updateHubTopbar();
});
});
}
}
if (d.wildGuRefineList) {
const wilds=this.guSystem.ownedGuList.filter(g=> !g.isRefined);
if (wilds.length===0) {
_setEmptyHint(d.wildGuRefineList,"Toàn bộ Cổ Trùng trong kho đều đã được luyện hóa 100%!");
} else {
d.wildGuRefineList.innerHTML=wilds.map(g=>{
const label=G.formatGuNameWithRank?G.formatGuNameWithRank(g) :g.name;
const wInfo=this.guSystem.getWildGuRefinementInfo(g.instanceId,this.player,this.aperture,"auto");
const supText=wInfo.suppressor
?`<span style="color:#7ef7c4">🐉 Tự áp chế bằng ${G.formatGuNameWithRank(wInfo.suppressor)} (+${wInfo.rankDiff}C)</span>`
:`<span class="sub-text">Không có Cổ chuyển cao hơn áp chế</span>`;
const btnLabel=wInfo.instantRefine
?`⚡ Áp Chế 100% (-${wInfo.stoneCost}💎, -${wInfo.mentalCost}🧠)`
:`🔥 Luyện Hóa (-${wInfo.stoneCost}💎, -${wInfo.mentalCost}🧠)`;
return `
<div class="list-card" style="gap:6px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong>${g.icon} ${label}</strong>
<div class="sub-text">Tiến độ: <strong style="color:#ffd700">${g.refinementProgress||0}%</strong> | Tỷ lệ: <strong style="color:#5cc995">${Math.round(wInfo.successChance*100)}%</strong></div>
<div style="font-size:11.5px;">${supText}</div>
</div>
<button class="btn-mini btn-primary btn-refine-wild-quick" data-gu-inst="${g.instanceId}">${btnLabel}</button>
</div>
</div>
                        `;
}).join("");
d.wildGuRefineList.querySelectorAll(".btn-refine-wild-quick").forEach(btn=>{
btn.addEventListener("click",()=>{
const instId=btn.getAttribute("data-gu-inst");
const res=this.guSystem.refineWildGuStep(instId,this.player,this.aperture,"auto");
this.addLog(res.message,res.success?(res.completed?"loot" :"cultivation") :"warning");
if (res.completed&&this.game) this.game.autoSaveNow("refine_wild_gu");
this.renderRefinementTab();
this.updateHubTopbar();
});
});
}
}
},
_renderTraitFusionPanel() {
const host=this.dom&&this.dom.refinePanelFusion;
const TF=global.VanCoGuTraitFusion;
const G=global.GuSystem;
if (!host|| !TF|| !this.guSystem|| !this.player) return;

const refined=this.guSystem.ownedGuList.filter(g=>g&&g.isRefined).sort((a,b)=>(b.rank - a.rank)||(b.power - a.power));
const foods=this.guSystem.ownedGuList.filter(g=>g&& !g.isVital&&(g.equippedSlot===null||g.equippedSlot===undefined)).sort((a,b)=>(a.rank - b.rank)||(a.power - b.power));

if (!this._fusionHostId|| !refined.some(g=>g.instanceId===this._fusionHostId)) {
this._fusionHostId=refined[0]?refined[0].instanceId :"";
}
if (!this._fusionFoodId||this._fusionFoodId===this._fusionHostId|| !foods.some(g=>g.instanceId===this._fusionFoodId)) {
const alt=foods.find(g=>g.instanceId!==this._fusionHostId);
this._fusionFoodId=alt?alt.instanceId :"";
}

const fmtGu=(g)=>G&&G.formatGuNameWithRank?G.formatGuNameWithRank(g) :`${g.name} (${g.rank}C)`;
const hostOpts=refined.map(g=>{
const trCnt=(Array.isArray(g.inheritedTraits)?g.inheritedTraits.length :0);
return `<option value="${escapeHtml(g.instanceId)}" ${g.instanceId===this._fusionHostId?"selected" :""}>${escapeHtml(g.icon)} ${escapeHtml(fmtGu(g))} — ${escapeHtml(g.path)} [${trCnt}/2 đặc tính]</option>`;
}).join("");

const foodOpts=foods.filter(g=>g.instanceId!==this._fusionHostId).map(g=>{
const tr=TF.getTraitForPath(g.path);
return `<option value="${escapeHtml(g.instanceId)}" ${g.instanceId===this._fusionFoodId?"selected" :""}>${escapeHtml(g.icon)} ${escapeHtml(fmtGu(g))} (${escapeHtml(g.path)}) → ${tr.icon} ${escapeHtml(tr.name)}</option>`;
}).join("");

const prev=TF.previewPredatoryFusion(this.guSystem,this._fusionHostId,this._fusionFoodId);
const hostObj=this.guSystem.getGuByInstanceId(this._fusionHostId);
const existingTraits=(hostObj&&Array.isArray(hostObj.inheritedTraits))?hostObj.inheritedTraits :[];
const existingHtml=existingTraits.length>0
?existingTraits.map(tr=>{
const base=TF.getTraitById(tr.id);
const col=base?base.color :"#ffd700";
return `<div style="padding:5px 8px;border:1px solid ${col};border-radius:6px;background:rgba(12,18,28,0.85);font-size:11.5px;"><strong style="color:${col};">${escapeHtml(TF.formatTraitBadge(tr))}</strong><div class="sub-text" style="font-size:10.5px;">${escapeHtml(TF.formatTraitDesc(tr))}</div></div>`;
}).join("")
:`<p class="sub-text">Cổ Chủ Lực chưa kế thừa đặc tính phụ nào (0/2).</p>`;

const previewBoxHtml=prev.valid
?`<div class="recipe-preview-box mt-10" style="border-color:${prev.traitTpl.color};">
<strong style="color:${prev.traitTpl.color};font-size:13.5px;">${prev.traitTpl.icon} Đặc Tính Sẽ Kế Thừa: ${escapeHtml(prev.traitTpl.name)} ${prev.nextTier>=2?"(Đột Phá Bậc Tinh Hoa x1.35!)" :"(Bậc 1)"}</strong>
<p class="sub-text mt-5">${escapeHtml(prev.traitTpl.desc)}</p>
${prev.mode==="replace_oldest"?`<p style="color:#ff9f43;font-size:11.5px;margin-top:4px;">⚠️ Cổ Chủ Lực đã đủ 2 đặc tính — thôn phệ sẽ thay thế đặc tính cũ nhất!</p>` :""}
${prev.isFoodImmortal?`<p style="color:#ff5252;font-size:11.5px;margin-top:4px;">🚨 CẢNH BÁO: Cổ Thức Ăn là Tiên Cổ (Lục Chuyển+), hãy cân nhắc kỹ trước khi hiến tế!</p>` :""}
<div style="font-size:12px;color:#ffd700;margin-top:6px;">Chi phí: <strong>💎 ${prev.stoneCost.toLocaleString("vi-VN")} Nguyên Thạch</strong> • <strong>${prev.mentalCost}🧠 Tinh Thần</strong> • Tiêu hao vĩnh viễn <strong>${escapeHtml(fmtGu(prev.food))}</strong></div>
</div>`
:`<div class="recipe-preview-box mt-10" style="border-color:#ff9f43;"><p class="sub-text">${escapeHtml(prev.reason||"Hãy chọn đủ Cổ Chủ Lực và Cổ Thức Ăn.")}</p></div>`;

const catalogHtml=Object.values(TF.TRAIT_CATALOG).map(tr=>`
<div class="list-card" style="border-color:${tr.color};padding:7px 9px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<strong style="color:${tr.color};font-size:12.5px;">${tr.icon} ${escapeHtml(tr.name)}</strong>
<span class="badge" style="font-size:10px;">${escapeHtml(tr.paths.join(" / "))}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${escapeHtml(tr.desc)}</div>
</div>`).join("");

host.innerHTML=`
<div class="split-2">
<div class="card-box" style="border-color:#c278ff;">
<h3>🐉 Tế Đàn Thôn Phệ Kế Thừa Đặc Tính Cổ</h3>
<p class="sub-text">Dùng 1 con Cổ Trùng khác làm thức ăn để Cổ Chủ Lực hấp thụ vĩnh viễn <strong>1 dòng Đặc Tính Phụ</strong> theo lưu phái của Cổ bị thôn phệ (tối đa 2 dòng/con; thôn phệ trùng dòng để đột phá lên bậc <strong>Tinh Hoa x1.35</strong>).</p>
<div class="form-group mt-10">
<label for="fusion-host-select">1. Chọn Cổ Chủ Lực (Đã luyện hóa):</label>
<select id="fusion-host-select">${hostOpts||`<option value="">Chưa có Cổ đã luyện hóa</option>`}</select>
</div>
<div style="display:flex;flex-direction:column;gap:5px;margin-bottom:10px;">${existingHtml}</div>
<div class="form-group">
<label for="fusion-food-select">2. Chọn Cổ Thức Ăn (Sẽ bị tiêu hao — trừ Cổ Bản Mệnh &amp; Cổ đang lắp):</label>
<select id="fusion-food-select">${foodOpts||`<option value="">Không có Cổ dư nào để hiến tế</option>`}</select>
</div>
${previewBoxHtml}
<button id="btn-execute-trait-fusion" class="btn-primary mt-10" style="width:100%;" ${prev.valid?"" :"disabled"}>🐉 Tiến Hành Thôn Phệ Kế Thừa</button>
</div>
<div class="card-box">
<h3>📖 Bảng 12 Đặc Tính Kế Thừa Theo 21 Lưu Phái</h3>
<div class="scroll-list" style="max-height:470px;display:flex;flex-direction:column;gap:6px;">${catalogHtml}</div>
</div>
</div>`;

const selHost=host.querySelector("#fusion-host-select");
if (selHost) selHost.addEventListener("change",()=>{this._fusionHostId=selHost.value;this._renderTraitFusionPanel();});
const selFood=host.querySelector("#fusion-food-select");
if (selFood) selFood.addEventListener("change",()=>{this._fusionFoodId=selFood.value;this._renderTraitFusionPanel();});
const btnExec=host.querySelector("#btn-execute-trait-fusion");
if (btnExec) btnExec.addEventListener("click",()=>{
if (!prev.valid) return;
if (prev.isFoodImmortal&& !confirm(`Xác nhận hiến tế Tiên Cổ 【${prev.food.name}】 làm thức ăn cho 【${prev.host.name}】?`)) return;
const res=TF.executePredatoryFusion(this.guSystem,this._fusionHostId,this._fusionFoodId,this.player);
this.addLog(res.message,res.success?"loot" :"warning");
if (res.success) {
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (this.game) this.game.autoSaveNow("gu_trait_fusion");
}
this.updateHubTopbar();
this._renderTraitFusionPanel();
});
}
});

})(window);

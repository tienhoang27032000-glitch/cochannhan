(function (global) {
"use strict";
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan}=global.UIManager._helpers;
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
Object.assign(global.UIManager.prototype,{
renderKillerMovesTab() {
if (!this.guSystem) return;
const d=this.dom;
const G=global.GuSystem;
const P=global.VanCoGuProfileSystem;
const refinedGu=this.guSystem.getRefinedGuList();
const allSels=[d.killerCoreSelect,d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select];
const prevVals=allSels.map(s=>s?s.value :"");

const fillGuSelect=(selectEl,placeholder)=>{
if (!selectEl) return;
_clearEl(selectEl);
const defOpt=document.createElement("option");
defOpt.value="";
defOpt.textContent=placeholder;
selectEl.appendChild(defOpt);
for (const gu of refinedGu) {
const opt=document.createElement("option");
opt.value=gu.id;
const fullName=G.formatGuNameWithRank?G.formatGuNameWithRank(gu) :`${gu.name} ${gu.rank} Chuyển`;
const _noFreeForKm=(typeof this.guSystem.hasFreeGuForKillerMove==="function"&& !this.guSystem.hasFreeGuForKillerMove(gu.id));
if (_noFreeForKm) opt.disabled=true;
const prof=P?P.getProfile(gu,gu.rank) :null;
const roleTxt=prof?` • ${prof.roleLabel}` :"";
opt.textContent=`${gu.icon} ${fullName} (${gu.path}${roleTxt} • Lực ${gu.power})${_noFreeForKm?" [🔒 Trong Cổ Ốc]" :""}`;
selectEl.appendChild(opt);
}
};
fillGuSelect(d.killerCoreSelect,"-- Chọn Cổ Cốt Lõi (Trận Nhãn) --");
fillGuSelect(d.killerSub1Select,"-- Chọn Cổ Phụ Trợ I (Bắt buộc) --");
fillGuSelect(d.killerSub2Select,"-- Trống (Phụ Trợ II) --");
fillGuSelect(d.killerSub3Select,"-- Trống (Phụ Trợ III) --");
fillGuSelect(d.killerSub4Select,"-- Trống (Phụ Trợ IV) --");
fillGuSelect(d.killerSub5Select,"-- Trống (Phụ Trợ V) --");
allSels.forEach((sel,i)=>{if (sel&&prevVals[i]) sel.value=prevVals[i];});
this._updateKillerMoveDeductionPreview();

const savedMoves=this.guSystem.getSavedKillerMoves();
const keys=["Z","X","C","V"];
if (savedMoves.length===0) {
_setEmptyHint(d.savedKillerList,"Chưa nắm giữ Sát Chiêu nào. Hãy chọn Cổ Cốt Lõi và 1–5 Cổ Phụ Trợ bên trái để thôi diễn.");
} else {
d.savedKillerList.innerHTML=savedMoves.map(move=>{
const mRank=move.moveRank||1;
const rankName=G.getRankName?G.getRankName(mRank) :`${mRank} Chuyển`;
const M=global.VanCoDaoMatrix;
const mInfo=M?M.getKillerMoveMasteryInfo(move.masteryExp||0) :{tier:1,name:"Sơ Nhập",color:"#b8b0a2",dmgMult:1.0,cdMult:1.0,costMult:1.0,progressPct:0,exp:0,nextExp:100,isMax:false,perk:""};
const cInfo=M?M.getCounterInfoForPath(move.path) :{counters:[]};
const daoAmp=this.player?this.player.calculateDaoAmplification(move.path,[]) :{multiplier:1.0};
const realPower=Math.round(move.power*daoAmp.multiplier*mInfo.dmgMult + Math.round((this.player?this.player.atk :0)*0.30));
const effCd=Number(((move.cooldown||5.5)*mInfo.cdMult).toFixed(1));
const compList=Array.isArray(move.requiredGuIds)?move.requiredGuIds :[];
const compNames=compList.map((id,ci)=>{
const inst=this.guSystem._getHighestOwnedGuOrTemplate?this.guSystem._getHighestOwnedGuOrTemplate(id) :null;
const nm=inst&&G.formatGuNameWithRank?G.formatGuNameWithRank(inst) :id;
return ci===0?`★ ${nm}` :nm;
}).join(" + ");
const compatScore=move.compatibilityScore!==undefined?move.compatibilityScore :65;
const compatTier=move.compatibilityTier||"🔹 Hài Hòa";
const compatCol=move.compatibilityColor||"#7ef7c4";
const structNm=move.structureName||"";
const synMult=move.totalSynergyMult||1.0;
return `
<div class="list-card" style="border-color:${compatCol};">
<div class="list-card-header" style="flex-wrap:wrap;gap:6px;">
<span>${escapeHtml(move.icon||"⚡")} <strong>${escapeHtml(move.name)}</strong></span>
<div style="display:flex;gap:4px;flex-wrap:wrap;">
<span class="badge" style="border-color:${compatCol};color:${compatCol};font-size:10px;">${escapeHtml(compatTier)} (${compatScore}% • x${synMult})</span>
<span class="badge" style="border-color:${mInfo.color};color:${mInfo.color};font-size:10px;">🔥 ${escapeHtml(mInfo.name)} (${move.castCount||0})</span>
<span class="badge" style="font-size:10px;">${escapeHtml(rankName)} • ${compList.length} Cổ</span>
</div>
</div>
${structNm?`<div style="font-size:11px;color:#e0aaff;margin-top:2px;">🏛️ Cấu trúc: <strong>${escapeHtml(structNm)}</strong> • Lưu phái: <strong>${escapeHtml(move.path)}</strong></div>` :""}
<div style="margin:4px 0;">
<div style="display:flex;justify-content:space-between;font-size:11px;color:${mInfo.color};margin-bottom:2px;">
<span>${escapeHtml(mInfo.perk)}</span>
<strong>${mInfo.isMax?"MAX" :`${mInfo.exp}/${mInfo.nextExp}`}</strong>
</div>
<div class="progress-track" style="height:5px;"><div class="progress-fill" style="width:${mInfo.progressPct}%;background:${mInfo.color};"></div></div>
</div>
<div style="font-size:12px;color:#5cc995;margin-top:2px;">
⚔️ Uy lực thực chiến: <strong class="highlight-gold">${realPower.toLocaleString("vi-VN")}</strong> | Hồi chiêu: <strong>${effCd}s</strong> | Tiêu hao: <strong>${mRank>=6?Number((move.essenceCost*mInfo.costMult).toFixed(2)) + " Tiên Nguyên" :Math.max(2,Math.round(move.essenceCost*mInfo.costMult)) + "%"}</strong>
</div>
${cInfo.counters.length>0?`<div style="font-size:11px;color:#00e5ff;margin-top:2px;">💥 Khắc chế (+35% Phá Khí): <strong>${escapeHtml(cInfo.counters.join(", "))}</strong></div>` :""}
<div style="font-size:11.5px;color:#e6dfd5;margin-top:2px;">
🧩 ${compList.length} Cổ thành phần: ${escapeHtml(compNames)}
</div>
<p class="sub-text">${escapeHtml(move.description)}</p>
${(()=>{
const _vChk=this.guSystem.validateKillerMoveComponents(move);
if (!_vChk.valid) return `<div class="sub-text" style="color:#ff6b6b;font-size:11.5px;margin-top:3px;">⚠️ ${escapeHtml(_vChk.reason)}</div>`;
const _isBoundAny=this.guSystem.equippedKillerSlots.includes(move.id);
if (!_isBoundAny) return `<div class="sub-text" style="color:#7ef7c4;font-size:11px;margin-top:3px;">🔓 Chưa gán phím Z/X/C/V — Cổ thành phần vẫn tự do dùng ở Ô 1–8 / Cổ Ốc.</div>`;
return `<div class="sub-text" style="color:#ff9f43;font-size:11px;margin-top:3px;">🔒 Đang gán phím — Cổ thành phần được khóa vào Sát Chiêu này (bấm Gỡ phím nếu muốn dùng riêng ở Ô 1–8).</div>`;
})()}
<div class="action-row mt-5">
${keys.map((k,kIdx)=>{
const isBound=this.guSystem.equippedKillerSlots[kIdx]===move.id;
return `<button class="btn-mini btn-bind-killer ${isBound?"highlight-gold" :""}" data-move-id="${escapeHtml(move.id)}" data-kslot="${kIdx}">${isBound?`✓ Đang ở Phím ${k} (Bấm Gỡ)` :`Gán Phím ${k}`}</button>`;
}).join("")}
<button class="btn-mini btn-danger btn-delete-killer" data-move-id="${escapeHtml(move.id)}">🗑️ Giải Tán</button>
</div>
</div>`;
}).join("");
d.savedKillerList.querySelectorAll(".btn-bind-killer").forEach(btn=>{
btn.addEventListener("click",()=>{
const moveId=btn.getAttribute("data-move-id");
const kSlot=parseInt(btn.getAttribute("data-kslot"),10);
const isAlreadyBound=this.guSystem.equippedKillerSlots[kSlot]===moveId;
const res=isAlreadyBound
?this.guSystem.unequipKillerMoveSlot(kSlot)
:this.guSystem.equipKillerMoveToSlot(moveId,kSlot);
this.addLog(res.message,res.success?"system" :"warning");
if (res.success&&this.game&&typeof this.game.autoSaveNow==="function") this.game.autoSaveNow("bind_killer_move");
if (typeof this.renderGuStorageTab==="function") this.renderGuStorageTab();
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderKillerMovesTab();
});
});
d.savedKillerList.querySelectorAll(".btn-delete-killer").forEach(btn=>{
btn.addEventListener("click",()=>{
const moveId=btn.getAttribute("data-move-id");
const res=this.guSystem.deleteKillerMove(moveId);
this.addLog(res.message,res.success?"system" :"warning");
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("delete_killer_move");
if (typeof this.renderGuStorageTab==="function") this.renderGuStorageTab();
if (typeof this.updateQuickbars==="function") this.updateQuickbars();
this.renderKillerMovesTab();
});
});
}
},
_updateKillerMoveDeductionPreview() {
if (!this.guSystem) return;
const d=this.dom;
const subIds=[d.killerSub1Select,d.killerSub2Select,d.killerSub3Select,d.killerSub4Select,d.killerSub5Select].map(s=>s?s.value :"").filter(Boolean);
const customNm=d.killerCustomName?d.killerCustomName.value :"";
const preview=this.guSystem.previewKillerMoveDeduction(
d.killerCoreSelect?d.killerCoreSelect.value :"",
subIds,
this.player,
customNm
);
d.deduceName.textContent=preview.name||"---";
d.deduceType.textContent=preview.typeLabel||"---";
d.deduceCost.textContent=preview.essenceCost
?(preview.isImmortal?`${preview.essenceCost} viên Tiên Nguyên • CD ${preview.cooldown}s` :`${preview.essenceCost}% Chân Nguyên • CD ${preview.cooldown}s`)
:"0";
d.deduceDesc.textContent=preview.description||"Hãy chọn 1 Cổ Cốt Lõi và 1–5 Cổ Phụ Trợ.";

const bp=d.killerBlueprintDetails;
if (bp) {
const score=preview.compatibilityScore||0;
const stab=preview.stabilityPct||0;
const tier=preview.tier||{name:"Chưa Đủ Cổ",color:"#9e988c"};
const pairHtml=(preview.pairBreakdown||[]).map(pb=>
`<span class="badge" style="border-color:${pb.color};color:${pb.color};font-size:10px;">${escapeHtml(pb.a.replace(" Cổ",""))} ↔ ${escapeHtml(pb.b.replace(" Cổ",""))}: ${escapeHtml(pb.label)}</span>`
).join(" ");
const blockHtml=(preview.hardBlockers||[]).map(t=>`<div class="km-diag-item err">${escapeHtml(t)}</div>`).join("");
const warnHtml=(preview.warnings||[]).map(t=>`<div class="km-diag-item warn">${escapeHtml(t)}</div>`).join("");
const synHtml=(preview.synergyNotes||[]).map(t=>`<div class="km-diag-item ok">${escapeHtml(t)}</div>`).join("");

const statsLine=preview.valid
?`<div class="km-stats-strip">
<span>⚔️ Uy lực: <strong class="highlight-gold">${(preview.power||0).toLocaleString("vi-VN")}</strong></span>
<span>✨ Hệ số tương thích: <strong style="color:${tier.color};">x${preview.totalSynergyMult||1}</strong></span>
${preview.critBonus>0?`<span>💥 Bạo +${Math.round(preview.critBonus*100)}%</span>` :""}
${preview.armorPenPct>0?`<span>🗡️ Xuyên Giáp +${Math.round(preview.armorPenPct*100)}%</span>` :""}
${preview.hpRecoilPct>0?`<span style="color:#ff6b6b;">🩸 Phản phệ -${(preview.hpRecoilPct*100).toFixed(1)}% HP</span>` :""}
${preview.mentalCost>0?`<span style="color:#c278ff;">🧠 -${preview.mentalCost} Tinh Thần</span>` :""}
</div>`
:"";

bp.innerHTML=`
<div class="km-gauges-row">
<div class="km-gauge-box">
<div style="display:flex;justify-content:space-between;font-size:11px;">
<span>Độ Tương Thích:</span>
<strong style="color:${tier.color};">${score}% (${escapeHtml(tier.name)})</strong>
</div>
<div class="progress-track" style="height:6px;margin-top:3px;"><div class="progress-fill" style="width:${score}%;background:${tier.color};"></div></div>
</div>
<div class="km-gauge-box">
<div style="display:flex;justify-content:space-between;font-size:11px;">
<span>Độ Ổn Định Mạch (Tối thiểu 45%):</span>
<strong style="color:${stab>=60?"#7ef7c4" :(stab>=45?"#ff9f43" :"#ff5252")};">${stab}%</strong>
</div>
<div class="progress-track" style="height:6px;margin-top:3px;"><div class="progress-fill" style="width:${stab}%;background:${stab>=60?"#5cc995" :(stab>=45?"#ff9f43" :"#ff5252")};"></div></div>
</div>
</div>
${statsLine}
${pairHtml?`<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">${pairHtml}</div>` :""}
${blockHtml}${warnHtml}${synHtml}
`;
}

if (d.btnDeduceKiller) {
const mentalCost=16 + subIds.length*4;
d.btnDeduceKiller.disabled= !preview.valid;
d.btnDeduceKiller.textContent=preview.valid
?`☯️ Thôi Diễn & Lưu Sát Chiêu (${subIds.length + 1} Cổ • -${mentalCost}🧠 • ${preview.tier?preview.tier.name :""})`
:`❌ Không Thể Thành Chiêu — Sửa Bố Cục Cổ Trùng Phía Trên!`;
}
},
renderDaoAttainmentTab() {
if (!this.player) return;
const d=this.dom;
const pl=this.player;
const paths=global.PlayerManager.DAO_PATHS;
const isImmortal=Boolean(this.aperture&&this.aperture.isImmortal);
if (d.daoMarksRealmBanner) {
if (!isImmortal) {
d.daoMarksRealmBanner.style.borderColor="#ff9f43";
d.daoMarksRealmBanner.innerHTML=`
<p><strong style="color:#ffd700;">🔒 PHÀM NHÂN CHƯA CÓ ĐẠO NGÂN (Hiện tại: ${this.aperture?this.aperture.getRealmDisplayName() :"Phàm Cảnh"})</strong></p>
<p class="sub-text">Ở Phàm Cảnh vẫn có thể tích <strong>Thanh EXP Lĩnh Ngộ</strong> qua 9 bậc (<strong>Phàm Cấp → Chuẩn Đại Sư → Đại Sư → Chuẩn Tông Sư → Tông Sư → Chuẩn Đại Tông Sư → Đại Tông Sư → Chuẩn Vô Thượng → Vô Thượng Đại Tông Sư</strong>) bằng cách <strong>dùng Cổ Trùng, tung Sát Chiêu, Luyện/Thăng Chuyển Cổ, phá Mộng Cảnh &amp; Thu Thú</strong>!</p>
                    `;
} else {
d.daoMarksRealmBanner.style.borderColor="#3ca67d";
d.daoMarksRealmBanner.innerHTML=`
<p><strong style="color:#7ef7c4;">✨ ĐẠO NGÂN &amp; THANH EXP LĨNH NGỘ LƯU PHÁI (${this.aperture.getRealmDisplayName()})</strong></p>
<p class="sub-text">Tích EXP Lĩnh Ngộ qua 9 bậc (tới <strong>Vô Thượng Đại Tông Sư</strong>: +58% uy lực, 0% phản phệ, xóa xung đột đa hệ) bằng cách <strong>dùng Cổ Trùng, tung Sát Chiêu, Tiên Cổ Ốc, Luyện Cổ, phá Mộng Cảnh &amp; Độ Tai Kiếp / Vạn Kiếp</strong>! Tích <strong>300.000 Đạo Ngân</strong> lưu phái chính tại Á Tiên Tôn để Thành Tôn.</p>
                    `;
}
}
const daoLordPath=(isImmortal&&this.aperture.rank>=9)?this.aperture.daoLordPath :null;
d.daoMarksList.innerHTML=Object.keys(paths).map(pathName=>{
const meta=paths[pathName];
const marks=isImmortal?Math.floor(pl.getEffectiveDaoMarks(pathName)) :0;
const prog=(typeof pl.getPathAttainmentProgress==="function")
?pl.getPathAttainmentProgress(pathName)
:{name:pl.pathAttainment[pathName]||"Phàm Cấp",color:"#9e988c",exp:0,nextMin:100,nextName:"Chuẩn Đại Sư",pct:0,isMax:false,perk:""};
const amp=pl.calculateDaoAmplification(pathName,[]);
const isMain=pathName===pl.mainPath;
const isLord=daoLordPath===pathName;
const tag=isLord?" 👑 ĐẠO CHỦ" :(isMain?" ★ Chính" :"");
const mainGoalNote=isMain&&isImmortal&&this.aperture.rank<9?` / 300.000` :"";
const rightInfo=isImmortal
?`${marks.toLocaleString("vi-VN")}${mainGoalNote} ĐN • <strong>x${amp.multiplier}</strong>`
:`0 ĐN (Phàm) • <strong>x${amp.multiplier}</strong>`;
const pfObj=(global.PlayerManager&&global.PlayerManager.DAO_PATH_PASSIVES&&global.PlayerManager.DAO_PATH_PASSIVES[pathName])||null;
const cRule=(global.VanCoDaoMatrix&&global.VanCoDaoMatrix.getCounterInfoForPath)?global.VanCoDaoMatrix.getCounterInfoForPath(pathName) :{counters:[],counteredBy:[]};
const counterTxt=cRule.counters.length>0?` • 💥 Khắc: ${cRule.counters.join(", ")}` :"";
const expText=prog.isMax
?`EXP: ${prog.exp.toLocaleString("vi-VN")} (ĐỈNH PHONG VÔ THƯỢNG)`
:`EXP: ${prog.exp.toLocaleString("vi-VN")} / ${prog.nextMin.toLocaleString("vi-VN")} (${prog.pct}% → ${prog.nextName})`;
return `
<div class="dao-mark-card dao-exp-card" style="${isLord?"border-color:#ffd700;background:rgba(55,40,12,0.52);" :(isMain?"border-color:#67b7d1;" :"")}" title="${escapeHtml(meta.desc)}">
<div class="dao-exp-top">
<span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">${meta.icon} <strong>${pathName}${tag}</strong> <span class="badge" style="border-color:${prog.color};color:${prog.color};font-size:10px;padding:1px 6px;">${prog.name}</span></span>
<span style="color:${isImmortal?meta.color :"#b3aa9c"};font-size:11.5px;">${rightInfo}</span>
</div>
<div class="dao-exp-track">
<div class="dao-exp-fill" style="width:${Math.max(prog.exp>0?2 :0,prog.pct)}%;background:linear-gradient(90deg,${meta.color},${prog.color});"></div>
</div>
<div class="dao-exp-meta">
<span style="color:${prog.color};">${expText}</span>
<span style="color:#8fa69d;">${prog.perk}</span>
</div>
<small class="sub-text" style="display:block;font-size:10px;color:#8fa69d;margin-top:2px;">${pfObj?pfObj.label :""}${counterTxt}</small>
</div>
                `;
}).join("");
const dreams=global.PlayerManager.DREAM_REALMS||[];
const dreamData=global.VanCoDreamData;
d.dreamRealmList.innerHTML=dreams.map(dr=>{
const cleared=(pl.dreamClears&&pl.dreamClears[dr.id])||0;
const tCfg=dreamData?dreamData.getDreamTrialConfig(dr.id) :null;
const modeBadge=tCfg
?`<span class="badge" style="border-color:${tCfg.badgeColor};color:${tCfg.badgeColor};font-size:10.5px;">${tCfg.modeLabel}</span>`
:"";
const rewardLabel=isImmortal
?`+${dr.daoMarksReward.toLocaleString("vi-VN")} ĐN & Lĩnh Ngộ (${dr.useMainPath?pl.mainPath :dr.paths.join(", ")}) & +${dr.humanQiReward} Nhân Khí`
:`+${dr.daoMarksReward} Lĩnh Ngộ (${dr.useMainPath?pl.mainPath :dr.paths.join(", ")}) & +${dr.humanQiReward} Nhân Khí`;
const quickBtn=cleared>0
?`<button class="btn-mini btn-secondary btn-quick-dream" data-dream-id="${dr.id}" title="Đã vượt qua: cho phép quét nhanh không cần chơi lại">⚡ Quét Nhanh</button>`
:"";
return `
<div class="list-card compact-dream-card" style="border-color:${tCfg?tCfg.badgeColor :"#3a3124"};">
<div class="list-card-header" style="gap:6px;">
<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">🌙 <strong>${dr.name}</strong> ${modeBadge}</span>
<button class="btn-info-q btn-dream-info" data-dream-id="${dr.id}" title="Xem giới thiệu & phần thưởng Mộng Cảnh">?</button>
</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:6px;flex-wrap:wrap;">
<span class="sub-text">YC: <strong>${dr.reqRank}C</strong> • Đã phá: <strong style="color:#ffd700;">${cleared}</strong></span>
<div style="display:flex;gap:6px;align-items:center;">
${quickBtn}
<button class="btn-mini btn-primary btn-play-dream" data-dream-id="${dr.id}">🌙 Nhập Mộng (-${dr.mentalCost}🧠)</button>
</div>
</div>
</div>`;
}).join("");
d.dreamRealmList.querySelectorAll(".btn-dream-info").forEach(btn=>{
btn.addEventListener("click",(e)=>{
e.stopPropagation();
const did=btn.getAttribute("data-dream-id");
const drObj=dreams.find(x=>x.id===did);
if (drObj&&global.StageIntroModal) global.StageIntroModal.openForDream(drObj,this.game);
});
});
d.dreamRealmList.querySelectorAll(".btn-play-dream").forEach(btn=>{
btn.addEventListener("click",()=>{
const dreamId=btn.getAttribute("data-dream-id");
if (this.game&&this.game.dreamRealmEngine) {
const res=this.game.dreamRealmEngine.open(dreamId);
if (!res.success) {
this.addLog(res.message,"warning");
} else {
this.addLog(res.message,"cultivation");
}
} else {
const res=this.player.exploreDreamRealm(dreamId);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderDaoAttainmentTab();
this.updateHubTopbar();
}
});
});
d.dreamRealmList.querySelectorAll(".btn-quick-dream").forEach(btn=>{
btn.addEventListener("click",()=>{
const dreamId=btn.getAttribute("data-dream-id");
const res=this.player.exploreDreamRealm(dreamId);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.renderDaoAttainmentTab();
this.updateHubTopbar();
if (this.game) this.game.autoSaveNow("dream_quick");
});
});
}
});

})(window);

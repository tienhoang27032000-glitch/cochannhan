(function (global) {
"use strict";

function _esc(v) {
if (v===null||v===undefined) return "";
return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function _drawInteractiveMapCanvas(canvas,sys) {
if (!canvas|| !sys) return;
const ctx=canvas.getContext("2d");
const D=global.VanCoBlessedLandData;
const W=canvas.width;const H=canvas.height;
const dims=(typeof sys.getGridDims==="function")?sys.getGridDims() :{cols:D.GRID_COLS,rows:D.GRID_ROWS};
const cols=dims.cols;const rows=dims.rows;
const padX=16;const padY=16;
const cellW=(W - padX*2)/cols;
const cellH=(H - padY*2)/rows;

// Background meadow / celestial jade terrain
const bg=ctx.createRadialGradient(W*0.5,H*0.5,30,W*0.5,H*0.5,W*0.62);
bg.addColorStop(0,"#142e24");bg.addColorStop(0.65,"#0c1b17");bg.addColorStop(1,"#060b0f");
ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);

const centerOf=(idx)=>{
const r=Math.floor(idx / cols);const c=idx % cols;
return {x:padX + c*cellW + cellW*0.5,y:padY + r*cellH + cellH*0.5};
};

// Draw glowing Synergy Connection Lines FIRST!
const edges=sys.getAllSynergyEdges();
for (const e of edges) {
const p1=centerOf(e.from);const p2=centerOf(e.to);
ctx.save();
ctx.strokeStyle=e.color||"#7ef7c4";
ctx.globalAlpha=0.72;
ctx.lineWidth=4.5;
ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();
ctx.restore();
}

// Draw 5x4 Plots
const army=sys.game&&sys.game.beastArmy;
for (let i=0;i<cols*rows;i++) {
const r=Math.floor(i / cols);const c=i % cols;
const x=padX + c*cellW + 5;
const y=padY + r*cellH + 5;
const w=cellW - 10;const h=cellH - 10;
const plot=sys.plots[i];
const isSel=(sys.selectedPlotIdx===i);

if (plot) {
const tpl=D.getBuildingType(plot.typeId);
const syn=sys.getPlotSynergyInfo(i);
ctx.fillStyle=tpl?tpl.bgCol :"#172922";
ctx.fillRect(x,y,w,h);
ctx.strokeStyle=isSel?"#ffd700" :(tpl?tpl.color :"#5cc995");
ctx.lineWidth=isSel?3.0 :1.6;
ctx.strokeRect(x,y,w,h);

ctx.font=(cols>=7?"18px sans-serif" :"22px sans-serif");ctx.textAlign="center";ctx.textBaseline="middle";
ctx.fillText(tpl?tpl.icon :"🏡",x + w*0.5,y + h*0.38);

ctx.font="bold 10.5px Georgia";ctx.fillStyle="#f2e9d8";
const shortName=(tpl?tpl.name :"Ô").split(" ").slice(0,2).join(" ");
ctx.fillText(shortName,x + w*0.5,y + h*0.72);

ctx.font="bold 9.5px Georgia";ctx.fillStyle="#ffd700";
ctx.fillText(`Lv.${plot.level||1}${syn.mult>1?` (x${syn.mult})` :""}`,x + w*0.5,y + h*0.89);

// Show grazing beast badge if pasture has a beast!
if (plot.typeId==="beast_pasture"&&plot.beastUid&&army) {
const rec=army.getStoredBeast(plot.beastUid);
if (rec) {
ctx.font="15px sans-serif";ctx.fillText(rec.icon||"🐺",x + w - 14,y + 15);
}
}
} else {
ctx.fillStyle=isSel?"rgba(255,215,0,0.14)" :"rgba(10,16,22,0.58)";
ctx.fillRect(x,y,w,h);
ctx.strokeStyle=isSel?"#ffd700" :"rgba(184,151,88,0.28)";
ctx.lineWidth=isSel?2.6 :1.1;
ctx.strokeRect(x,y,w,h);
ctx.font="11px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
ctx.fillStyle=isSel?"#ffd700" :"rgba(170,185,175,0.45)";
ctx.fillText(`+ Ô #${i + 1}`,x + w*0.5,y + h*0.5);
}
}
}

function _renderBlessedLandTab() {
const host=document.getElementById("blessed-land-tab-root");
const sys=this.game&&this.game.blessedLand;
const pl=this.player;
const ap=this.aperture;
const D=global.VanCoBlessedLandData;
if (!host|| !sys|| !pl|| !D) return;

// Phúc Địa nằm trong Tiên Khiếu: Phàm cảnh chỉ có Không Khiếu nên bị khóa hoàn toàn.
if (typeof sys.isUnlocked==="function"&&!sys.isUnlocked()) {
const curRank=(ap&&ap.rank)?ap.rank :1;

host.innerHTML=`
<div class="card-box" style="border-color:#8a7a5a;text-align:center;padding:26px 16px;">
<div style="font-size:46px;line-height:1;">🔒</div>
<h3 style="color:#ffd700;margin:10px 0 6px;">Phúc Địa Chưa Khai Mở</h3>
<p class="sub-text" style="max-width:520px;margin:0 auto;line-height:1.55;">Phúc Địa / Động Thiên là thế giới nằm bên trong <strong style="color:#7ef7c4;">Tiên Khiếu</strong>. Ở Phàm Cảnh (Nhất → Ngũ Chuyển) ngươi chỉ có <strong>Không Khiếu</strong>, không có Tiên Khiếu nên không thể xây dựng, du ngoạn hay phòng thủ Phúc Địa.</p>
<p class="sub-text" style="margin-top:10px;color:#ffeaa7;">Hiện tại: <strong>${curRank} Chuyển (Phàm Cảnh)</strong> — Hãy tu luyện và đột phá lên <strong>Lục Chuyển (Cổ Tiên)</strong> để Không Khiếu hóa thành Tiên Khiếu, mở ra Phúc Địa.</p>
</div>`;
return;
}

const prod=sys.getProductionSummary();
const bCount=sys.getBuildingCount();
const rank=(ap&&ap.rank)?ap.rank :1;
if (ap&&typeof ap.syncImmortalLandTitle==="function") ap.syncImmortalLandTitle();
const isGrotto=Boolean(sys.isGrottoHeaven&&sys.isGrottoHeaven());
const landTypeName=isGrotto?"Động Thiên" :"Phúc Địa";
const landIcon=isGrotto?"🌌" :"🏡";
const spiritName=isGrotto?"Thiên Linh" :"Địa Linh";
const tabHead=document.getElementById("bl-tab-main-heading");
if (tabHead) tabHead.textContent=`${landIcon} Xây Dựng & Phòng Thủ ${landTypeName}`;
const landTitle=(ap&&ap.isImmortal)?`${ap.immortalAperture.gradeName} (${ap.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu)` :"Tiểu Linh Địa Trong Không Khiếu";
const fCost=D.getFormationUpgradeCost(sys.formationLevel);

// Format currently stored uncollected yields
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const storedParts=[];
if (Math.floor(sys.storedStones||0)>0) storedParts.push(`💎 ${Math.floor(sys.storedStones).toLocaleString("vi-VN")}`);
if (Math.floor(sys.storedImmortalStones||0)>0) storedParts.push(`🌟 ${Math.floor(sys.storedImmortalStones)}`);
for (const [iid,val] of Object.entries(sys.storedItems||{})) {
const cnt=Math.floor(val||0);
if (cnt>0) {
const m=itemDb[iid]||{icon:"📦",name:iid};
storedParts.push(`${m.icon} ${cnt}x ${m.name}`);
}
}
const storedText=storedParts.length>0?storedParts.join(" • ") :"Đang tích tụ sản vật sinh thái...";

// Threat Banner (if Raid/Calamity active!)
let threatBannerHtml="";
if (sys.activeThreat) {
const rInfo=D.RAID_TYPES[sys.activeThreat.type]||D.RAID_TYPES.thief_raid;
threatBannerHtml=`
<div class="card-box mb-10 bl-threat-banner" style="border-color:${rInfo.color};">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div>
<strong style="color:${rInfo.color};font-size:15px;">🚨 KHẨN CẤP: ${rInfo.icon} ${_esc(rInfo.name)} (Còn ${Math.ceil(sys.activeThreat.deadlineSec)}s)</strong>
<p class="sub-text" style="margin-top:3px;">${_esc(rInfo.desc)}</p>
</div>
<button id="bl-btn-defend-now" class="btn-danger" style="padding:9px 16px;font-weight:bold;">⚔️ Dịch Chuyển Về Phòng Thủ Ngay!</button>
</div>
</div>`;
}

// Inspector Panel for selected plot
const gridDims=(typeof sys.getGridDims==="function")?sys.getGridDims() :{cols:D.GRID_COLS,rows:D.GRID_ROWS,maxPlots:D.GRID_COLS*D.GRID_ROWS,maxWildlife:12};
const totalPlots=gridDims.cols*gridDims.rows;
const maxWildCap=gridDims.maxWildlife||12;
const idx=Math.max(0,Math.min(totalPlots - 1,sys.selectedPlotIdx||0));
const selPlot=sys.plots[idx];
let inspectorHtml="";
if (selPlot) {
const tpl=D.getBuildingType(selPlot.typeId);
const syn=sys.getPlotSynergyInfo(idx);
const upCost=D.getUpgradeCost(tpl,selPlot.level||1);
const synListHtml=syn.links.length>0
?syn.links.map(l=>`<span class="badge" style="border-color:${l.color};color:${l.color};">✨ ${_esc(l.name)} (+${Math.round(l.bonus*100)}%)</span>`).join(" ")
:`<span class="sub-text">Chưa có liên kết — ${_esc(tpl.synergyDesc)}</span>`;

let pastureHtml="";
if (selPlot.typeId==="beast_pasture") {
const army=this.game&&this.game.beastArmy;
const beasts=army?army.storedBeasts :[];
const opts=[
`<option value="">— Không thả Linh Thú —</option>`,
...beasts.map(b=>`<option value="${_esc(b.uid)}" ${selPlot.beastUid===b.uid?"selected" :""}>${_esc(b.icon)} ${_esc(b.name)} (${b.rank}C • Lv.${b.level})</option>`)
].join("");
pastureHtml=`
<div class="recipe-preview-box mt-10" style="border-color:#e6a84c;">
<label for="bl-pasture-select" style="font-size:12px;color:#ffd700;display:block;margin-bottom:5px;">🐺 Thả Dị Thú Từ Thú Quyển Vào Nuôi (+30% ô cạnh & tự chiến đấu phòng thủ):</label>
<select id="bl-pasture-select" style="width:100%;">${opts}</select>
</div>`;
}

inspectorHtml=`
<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3a3124;padding-bottom:6px;">
${(()=>{const _rcB=global.VanCoRealmCaps;const _bCap=_rcB?_rcB.getCaps(ap).blessedPlotLevel :5;return `<strong style="color:${tpl.color};font-size:15px;">${tpl.icon} ${_esc(tpl.name)} (Ô #${idx + 1} • Cấp ${selPlot.level}/${_bCap} • Max 5)</strong>`;})()}
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">Hệ số sinh thái: x${syn.mult}</span>
</div>
<p class="sub-text mt-5">${_esc(tpl.desc)}</p>
<div class="mt-5" style="display:flex;gap:5px;flex-wrap:wrap;">${synListHtml}</div>
${pastureHtml}
<div class="action-grid-2 mt-10">
${(()=>{
const _rcB=global.VanCoRealmCaps;
const _pCap=_rcB?_rcB.getCaps(ap).blessedPlotLevel :5;
const _pLv=selPlot.level||1;
const _pNx=(_rcB&&_pLv<5&&_pLv>=_pCap)?_rcB.getNextUnlockForCap(ap,"blessedPlotLevel",_pLv) :null;
const _pDis=_pLv>=5||_pLv>=_pCap;
const _pLbl=_pLv>=5?"👑 Đã Cấp Tối Đa (Lv.5)" :(_pLv>=_pCap?(_pNx?`🔒 Cần ${_pNx.realmLabel} (Lv.${_pNx.nextCap})` :`🔒 Trần Lv.${_pCap}`) :`⬆️ Nâng Cấp Lv.${_pLv + 1} (💎${upCost.stones}${upCost.immortal>0?` + 🌟${upCost.immortal}` :""})`);
return `<button id="bl-btn-upgrade" class="btn-primary" ${_pDis?"disabled" :""}>${_pLbl}</button>`;
})()}
<button id="bl-btn-demolish" class="btn-danger">🔨 Tháo Dỡ (Hoàn 50%💎)</button>
</div>`;
} else {
const buildCards=D.BUILDING_LIST.map(b=>{
const okRank=(rank>=b.reqRank);
return `
<div class="bl-build-item ${okRank?"" :"locked"}" data-btype="${b.id}" style="border-color:${b.color};">
<div style="display:flex;justify-content:space-between;align-items:center;">
<strong style="color:${b.color};font-size:12.5px;">${b.icon} ${_esc(b.name)}</strong>
<span class="sub-text">💎${b.costStones}${b.costImmortal>0?` + 🌟${b.costImmortal}` :""}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${_esc(b.synergyDesc)}</div>
<button class="btn-mini btn-primary bl-btn-place mt-5" data-btype="${b.id}" style="width:100%;" ${okRank?"" :"disabled"}>${okRank?`Xây Tại Ô #${idx + 1}` :`Yêu Cầu ${b.reqRank} Chuyển`}</button>
</div>`;
}).join("");
inspectorHtml=`
<div style="border-bottom:1px solid #3a3124;padding-bottom:6px;">
<strong style="color:#ffd700;font-size:15px;">🌱 Ô Đất Trống #${idx + 1} — Chọn Tài Nguyên Điểm Để Xây Dựng</strong>
<p class="sub-text">Đặt các ô có cộng hưởng sát cạnh nhau (trên/dưới/trái/phải) để nối thành <strong>Chuỗi Sinh Thái</strong> tăng mạnh sản lượng!</p>
</div>
<div class="bl-build-grid mt-10">${buildCards}</div>`;
}

const curAcresNow=Math.floor((ap&&ap.immortalAperture&&ap.immortalAperture.spaceAcres)||0);
const tiersList=D.PLOT_EXPANSION_TIERS||[];
const curTierIdx=Math.max(0,Math.min(tiersList.length - 1,sys.expansionTier||0));
const curTierObj=tiersList[curTierIdx]||tiersList[0];
const nextTierObj=tiersList[curTierIdx + 1]||null;
const shardCnt=pl.getItemCount("aperture_shard");
const nineCnt=pl.getItemCount("nine_heavens_fragment");
const essAvail=Number((ap&&ap.immortalEssence&&ap.immortalEssence[rank])||0);
const essName=ap&&ap.getEssenceQualityName?ap.getEssenceQualityName() :"Tiên Nguyên";
const spaceMarksNow=typeof pl.getEffectiveDaoMarks==="function"?Math.floor(pl.getEffectiveDaoMarks("Không Gian Đạo")) :0;
const mainAttProg=typeof pl.getPathAttainmentProgress==="function"?pl.getPathAttainmentProgress(pl.mainPath||"Lực Đạo") :{index:0,name:"Phàm Cấp"};

const gridUpgradeHtml=nextTierObj
?`<div class="sim-box" style="border-color:#ffd700;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 11px;">
<div style="flex:1;min-width:220px;">
<strong style="color:#ffd700;font-size:13px;">🏗️ Khai Hoang Lưới Ô Xây Dựng: ${_esc(curTierObj.name)} → ${_esc(nextTierObj.name)}</strong>
<div class="sub-text" style="margin-top:2px;">${_esc(nextTierObj.desc)}</div>
<div class="sub-text" style="margin-top:3px;color:${curAcresNow>=nextTierObj.reqAcres?"#7ef7c4" :"#ff9f43"};">Yêu cầu diện tích: <strong>${curAcresNow.toLocaleString("vi-VN")} / ${nextTierObj.reqAcres.toLocaleString("vi-VN")} mẫu</strong> • Chi phí: <strong>💎 ${nextTierObj.costStones.toLocaleString("vi-VN")} + 🌟 ${nextTierObj.costImmortal}</strong></div>
</div>
<button id="bl-btn-expand-grid" class="btn-primary" ${curAcresNow<nextTierObj.reqAcres?"disabled" :""} style="padding:8px 13px;white-space:nowrap;">${curAcresNow<nextTierObj.reqAcres?`🔒 Cần ${nextTierObj.reqAcres.toLocaleString("vi-VN")} mẫu` :`🏗️ Khai Hoang (+5 Ô • +4 Thú)`}</button>
</div>`
:`<div class="sim-box" style="border-color:#7ef7c4;padding:8px 10px;"><strong style="color:#7ef7c4;">👑 Lưới Ô Xây Dựng Đã Đạt Cực Hạn (8×5 = 40 Ô • Tối Đa 28 Linh Thú)!</strong></div>`;

const methodCardsHtml=(D.EXPANSION_METHODS||[]).map(m=>{
const okRank=rank>=m.reqRank;
const okAtt=mainAttProg.index>=(m.reqAttainIndex||0);
const hasAlt=Boolean(m.altItemId&&pl.getItemCount(m.altItemId)>=(m.altItemCount||1)&&(!m.altItem2Id||pl.getItemCount(m.altItem2Id)>=(m.altItem2Count||1)));
const estAcres=m.acresGain + (m.spaceMarkScale>0?Math.min(6500,Math.round(spaceMarksNow*m.spaceMarkScale)) :0);
const costParts=[];
if (hasAlt) {
const alt1Lbl=m.altItemId==="nine_heavens_fragment"?"✨ Mảnh Cửu Thiên" :"🌌 Mảnh Tiên Khiếu";
costParts.push(`<span style="color:#7ef7f0;">${m.altItemCount}x ${alt1Lbl}${m.altItem2Id?` + ${m.altItem2Count}x ✨ Mảnh Cửu Thiên` :""} (Miễn Đá!)</span>`);
} else {
if (m.costStones>0) costParts.push(`💎 ${m.costStones.toLocaleString("vi-VN")}`);
if (m.costImmortal>0) costParts.push(`🌟 ${m.costImmortal}`);
}
if (m.anyMaterialCount>0) costParts.push(`📦 ${m.anyMaterialCount}x Cổ Tài`);
if (m.costEssenceBeads>0) costParts.push(`⚡ ${m.costEssenceBeads} ${essName}`);
if (m.costHumanQi>0) costParts.push(`☯ ${m.costHumanQi} Nhân Khí`);
if (m.costMental>0) costParts.push(`🧠 ${m.costMental}`);
const reqNote=[];
if (!okRank) reqNote.push(`Cần ${m.reqRank}C`);
if (!okAtt) reqNote.push(`Cần ${pl.mainPath} ${m.reqAttainLabel}`);
return `
<div class="bl-expand-card ${(!okRank|| !okAtt)?"locked" :""}" style="border-color:${m.color};">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
<strong style="color:${m.color};font-size:12.5px;">${m.icon} ${_esc(m.name)}</strong>
<span class="badge" style="border-color:${m.color};color:${m.color};font-size:10px;">+${estAcres.toLocaleString("vi-VN")} mẫu</span>
</div>
<div class="sub-text" style="font-size:10.8px;margin-top:3px;line-height:1.4;">${_esc(m.desc)}</div>
<div class="sub-text" style="font-size:10.5px;margin-top:4px;color:#ffeaa7;">Tiêu hao: ${costParts.join(" • ")}</div>
<button class="btn-mini btn-primary bl-btn-expand-method mt-5" data-emethod="${_esc(m.id)}" style="width:100%;" ${(!okRank|| !okAtt)?"disabled" :""}>${reqNote.length>0?`🔒 ${reqNote.join(" • ")}` :`${m.icon} Thực Hiện (+${estAcres.toLocaleString("vi-VN")} mẫu)`}</button>
</div>`;
}).join("");

host.innerHTML=`
${threatBannerHtml}
<div class="card-box mb-10" style="border-color:#5cc995;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:15px;">${landIcon} ${_esc(landTitle)} — ${bCount}/${totalPlots} Ô Đã Xây • ${prod.totalSynergyCount} Chuỗi Sinh Thái</strong> <span class="badge" style="border-color:${isGrotto?"#7ef7f0" :"#5cc995"};color:${isGrotto?"#7ef7f0" :"#7ef7c4"};">${isGrotto?"🌌 Động Thiên (8–9C • Thiên Linh)" :"🏡 Phúc Địa (6–7C • Địa Linh)"}</span>
<div class="sub-text" style="margin-top:3px;">Sản lượng tự động: <strong style="color:#7ef7c4;">💎 +${prod.stonesPerMin}/phút</strong>${prod.immPerMin>0?` • <strong style="color:#ffd700;">🌟 +${prod.immPerMin}/phút</strong>` :""} • Trận Pháp Hộ Địa: <strong style="color:#4ce6ff;">Lv.${sys.formationLevel}/5</strong> • Thắng Phòng Thủ: <strong>${sys.defensesWon}</strong></div>
<div class="sub-text" style="margin-top:3px;color:#ffeaa7;">Kho đang tích tụ: <strong>${storedText}</strong></div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;">
<button id="bl-btn-enter-world" class="btn-primary" style="padding:7px 13px;border-color:#7ef7f0;color:#7ef7f0;">🚪 Tiến Vào ${landTypeName} (Khám Phá)</button>
<button id="bl-btn-collect" class="btn-primary" style="padding:7px 12px;">🌾 Thu Hoạch Tất Cả</button>
${(()=>{
const _rcF=global.VanCoRealmCaps;
const _fCap=_rcF?_rcF.getCaps(ap).blessedFormationLevel :5;
const _fLv=sys.formationLevel||1;
const _fNx=(_rcF&&_fLv<5&&_fLv>=_fCap)?_rcF.getNextUnlockForCap(ap,"blessedFormationLevel",_fLv) :null;
const _fDis=_fLv>=5||_fLv>=_fCap;
const _fLbl=_fLv>=5?"🛡️ Trận Pháp Lv.5 (Max)" :(_fLv>=_fCap?(_fNx?`🔒 Trận Lv.${_fLv}/${_fCap} (Cần ${_fNx.realmLabel})` :`🔒 Trần Lv.${_fCap}`) :`🛡️ Nâng Trận Pháp Lv.${_fLv + 1} (💎${fCost.stones})`);
return `<button id="bl-btn-up-form" class="btn-accent" style="padding:7px 12px;" ${_fDis?"disabled" :""}>${_fLbl}</button>`;
})()}
<button id="bl-btn-drill-thief" class="btn-secondary" style="padding:7px 10px;" title="Chủ động đón đánh Cổ Tiên trộm đồ để kiếm thưởng">🦹 Đánh Đạo Tặc</button>
<button id="bl-btn-drill-calamity" class="btn-danger" style="padding:7px 10px;" title="Chủ động dẫn Thiên Kiếp / Địa Tai / Hạo Kiếp vào ${landTypeName} để độ kiếp trực tiếp">🌩️ Đón Tai Kiếp</button>
</div>
</div>
</div>

<div class="split-2">
<div class="card-box">
<h3>🗺️ Bản Đồ ${landTypeName} Tương Tác (Nhấn vào ô để Xây / Nâng Cấp • ${spiritName} Quản Lý)</h3>
<canvas id="blessedLandMapCanvas" width="520" height="330" style="width:100%;height:auto;border:1.5px solid #5cc995;border-radius:8px;cursor:pointer;"></canvas>
<p class="sub-text mt-5">Đường sáng nối giữa các ô biểu thị <strong>Chuỗi Sinh Thái Cộng Hưởng</strong> đang hoạt động! Nhấn vào ô bất kỳ để chỉnh sửa.</p>
</div>
<div class="card-box">
<h3>🔧 Quản Lý Ô Đất Đã Chọn</h3>
${inspectorHtml}
</div>
</div>
<div class="card-box mt-10" style="border-color:#c278ff;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
<div>
<h3 style="margin:0;color:#e0aaff;">🌌 Mở Rộng ${landTypeName} &amp; Khai Hoang Địa Mạch (${curAcresNow.toLocaleString("vi-VN")} mẫu • Tốc Thời Gian x${ap&&ap.immortalAperture?(ap.immortalAperture.timeRatio||12) :12})</h3>
<span class="sub-text">Càng nhiều mẫu diện tích: Thế giới khám phá 2.5D càng rộng, Tiên Nguyên sinh ra nhanh hơn &amp; mở khóa tới 40 ô xây dựng + 28 Linh Thú!</span>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;">
<span class="badge" style="border-color:#7ef7f0;color:#7ef7f0;">🌌 Mảnh Tiên Khiếu: ${shardCnt}</span>
<span class="badge" style="border-color:#c278ff;color:#e0aaff;">✨ Mảnh Cửu Thiên: ${nineCnt}</span>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">⚡ ${essAvail.toFixed(1)} ${essName}</span>
</div>
</div>
${gridUpgradeHtml}
<div class="bl-expand-grid mt-10">${methodCardsHtml}</div>
<p class="sub-text mt-5" style="color:#9eb5ad;">💡 Mẹo kiếm Mảnh Vỡ miễn phí: Thắng <strong>🦹 Đánh Đạo Tặc / 🌩️ Đón Tai Kiếp</strong>, đập <strong>☄️ Thiên Ngoại Thiên Thạch</strong>, hạ <strong>Cổ Tiên ngoài Ngũ Vực</strong>, chọn <strong>🌌 Thôn Tính</strong> tại Tàn Ảnh Truyền Thừa Ngũ Vực hoặc mua tại <strong>Bảo Hoàng Thiên</strong>!</p>
</div>
<div class="card-box mt-10" style="border-color:#7ef7c4;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<h3 style="margin:0;color:#7ef7c4;">🐾 Sinh Thái Thuần Dưỡng (${sys.getTamedWildlifeCount()}/${maxWildCap} Linh Thú Định Cư)</h3>
<span class="sub-text">Tiến vào ${landTypeName} lại gần 40 loài sinh vật & dị thú và nhấn <strong>[E]</strong> để thuần dưỡng! Phân công vào ô công trình để tăng +25% đặc sản &amp; buff ô đó.</span>
</div>
<div id="bl-tamed-wildlife-grid" class="maps-grid mt-10"></div>
</div>
`;

// Draw interactive map & bind click handler
const cv=host.querySelector("#blessedLandMapCanvas");
_drawInteractiveMapCanvas(cv,sys);
if (cv) {
cv.addEventListener("click",(e)=>{
const rect=cv.getBoundingClientRect();
const lx=((e.clientX - rect.left)/Math.max(1,rect.width))*cv.width;
const ly=((e.clientY - rect.top)/Math.max(1,rect.height))*cv.height;
const padX=16;const padY=16;
const cellW=(cv.width - padX*2)/gridDims.cols;
const cellH=(cv.height - padY*2)/gridDims.rows;
const col=Math.floor((lx - padX)/cellW);
const row=Math.floor((ly - padY)/cellH);
if (col>=0&&col<gridDims.cols&&row>=0&&row<gridDims.rows) {
sys.selectedPlotIdx=row*gridDims.cols + col;
this.renderBlessedLandTab();
}
});
}

// Bind actions
const bDef=host.querySelector("#bl-btn-defend-now");
if (bDef) bDef.addEventListener("click",()=>sys.startDefenseBattle());
const bEntW=host.querySelector("#bl-btn-enter-world");
if (bEntW) bEntW.addEventListener("click",()=>{
try {
const res=sys.openExplorer();
if (res&&res.success===false&&this.addLog) this.addLog(res.message,"warning");
} catch (err) {
console.error("[BlessedLandUI] openExplorer error:",err);
if (this.addLog) this.addLog(`Không thể mở ${landTypeName}: ` + (err&&err.message?err.message :err),"warning");
}
});
const bCol=host.querySelector("#bl-btn-collect");
if (bCol) bCol.addEventListener("click",()=>{
const res=sys.collectAllYield();
this.addLog(res.message,res.success?"loot" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
const bUpF=host.querySelector("#bl-btn-up-form");
if (bUpF) bUpF.addEventListener("click",()=>{
const res=sys.upgradeDefenseFormation();
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
const bDrT=host.querySelector("#bl-btn-drill-thief");
if (bDrT) bDrT.addEventListener("click",()=>sys.startDefenseBattle("thief_raid"));
const bDrC=host.querySelector("#bl-btn-drill-calamity");
if (bDrC) bDrC.addEventListener("click",()=>sys.startDefenseBattle("calamity_siege"));

host.querySelectorAll(".bl-btn-place").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.buildAtPlot(idx,btn.getAttribute("data-btype"));
this.addLog(res.message,res.success?"loot" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
});
const bUp=host.querySelector("#bl-btn-upgrade");
if (bUp) bUp.addEventListener("click",()=>{
const res=sys.upgradePlot(idx);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
const bDem=host.querySelector("#bl-btn-demolish");
if (bDem) bDem.addEventListener("click",()=>{
if (confirm("Tháo dỡ công trình tại ô này (hoàn lại 50% Nguyên Thạch)?")) {
const res=sys.demolishPlot(idx);
this.addLog(res.message,"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
}
});
const bExpGrid=host.querySelector("#bl-btn-expand-grid");
if (bExpGrid) bExpGrid.addEventListener("click",()=>{
const res=sys.expandPlotGrid();
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
host.querySelectorAll(".bl-btn-expand-method").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.executeLandExpansion(btn.getAttribute("data-emethod"));
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
});
const selPasture=host.querySelector("#bl-pasture-select");
if (selPasture) selPasture.addEventListener("change",()=>{
const res=sys.assignBeastToPasture(idx,selPasture.value||null);
this.addLog(res.message,res.success?"system" :"warning");
this.renderBlessedLandTab();
});

// Render Tamed Wildlife Management Cards
const twGrid=host.querySelector("#bl-tamed-wildlife-grid");
const C=global.BlessedLandCreatures;
const tamedArr=Array.isArray(sys.tamedWildlife)?sys.tamedWildlife :[];
if (twGrid&&C) {
if (tamedArr.length===0) {
twGrid.innerHTML=`<p class="empty-hint" style="grid-column:1/-1;">Chưa thuần dưỡng sinh vật nào! Hãy bấm <strong>🚪 Tiến Vào ${landTypeName} (Khám Phá)</strong>, lại gần Bạch Lộc, Tiên Hạc, Trúc Hùng, Kim Thiềm... và nhấn <strong>[E]</strong> để thuần dưỡng!</p>`;
} else {
const builtOpts=[`<option value="">🌿 Thảo Nguyên Trung Tâm (Tự Do)</option>`];
for (let pi=0;pi<sys.plots.length;pi++) {
const p=sys.plots[pi];
if (!p) continue;
const bt=D.getBuildingType(p.typeId);
builtOpts.push(`<option value="${pi}">Ô #${pi + 1}: ${bt?bt.icon :""} ${bt?bt.name :p.typeId}</option>`);
}
twGrid.innerHTML=tamedArr.map(tw=>{
const sp=C.getSpecies(tw.speciesId);
const foodId=(sp&&sp.favoriteFood)||"spirit_herb";
const foodMeta=itemDb[foodId]||{icon:"🌿",name:foodId};
const prodMeta=(sp&&sp.produceItemId&&sp.produceItemId!=="primeval_stone")?(itemDb[sp.produceItemId]||{icon:"📦",name:sp.produceItemId}) :null;
const wMult=(1 + ((tw.level||1) - 1)*0.22)*(tw.assignedPlotIdx!==null&&tw.assignedPlotIdx!==undefined?1.25 :1.0);
const rateParts=[];
if (sp&&sp.bonusStonesPerMin>0) rateParts.push(`+${(sp.bonusStonesPerMin*wMult).toFixed(1)}💎/phút`);
if (prodMeta&&sp&&sp.produceRate>0) rateParts.push(`+${(sp.produceRate*wMult).toFixed(2)} ${prodMeta.icon}/phút`);
const selHtml=builtOpts.map(opt=>{
const valMatch=opt.match(/value="([^"]*)"/);
const vStr=valMatch?valMatch[1] :"";
const isSel=(vStr===""&&(tw.assignedPlotIdx===null||tw.assignedPlotIdx===undefined))||(vStr!==""&&Number(vStr)===tw.assignedPlotIdx);
return isSel?opt.replace("<option ","<option selected ") :opt;
}).join("");
return `
<div class="list-card" style="border-color:#5cc995;display:flex;gap:10px;align-items:center;">
<canvas class="bl-tw-cv" data-spid="${sp.id}" width="84" height="68" style="border-radius:6px;border:1px solid #d4af37;background:#091118;flex-shrink:0;"></canvas>
<div style="flex:1;min-width:0;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:#ffd700;font-size:13px;">${_esc(sp.name)} <span style="color:#7ef7c4;">(Lv.${tw.level||1}/10)</span></strong>
<span class="badge" style="font-size:9.5px;">${_esc(sp.rarity)}</span>
</div>
<div class="sub-text" style="font-size:11px;color:#7ef7c4;margin-top:2px;">Sản lượng: ${rateParts.join(" • ")||"Cộng hưởng"}</div>
<div style="margin-top:5px;">
<select class="bl-tw-assign" data-uid="${_esc(tw.uid)}" style="width:100%;font-size:11px;padding:3px 5px;">${selHtml}</select>
</div>
<div style="display:flex;gap:5px;margin-top:6px;">
<button class="btn-mini btn-primary bl-tw-feed" data-uid="${_esc(tw.uid)}" ${(tw.level||1)>=10?"disabled" :""}>${(tw.level||1)>=10?"Max Lv.10" :`🍖 Bồi Dưỡng (1x ${foodMeta.icon})`}</button>
<button class="btn-mini btn-danger bl-tw-release" data-uid="${_esc(tw.uid)}">🕊️ Phóng Sinh</button>
</div>
</div>
</div>`;
}).join("");

twGrid.querySelectorAll(".bl-tw-cv").forEach(cEl=>{
C.renderPortraitToCanvas(cEl,cEl.getAttribute("data-spid"));
});
twGrid.querySelectorAll(".bl-tw-assign").forEach(sel=>{
sel.addEventListener("change",()=>{
const res=sys.assignTamedToPlot(sel.getAttribute("data-uid"),sel.value===""?null :Number(sel.value));
this.addLog(res.message,res.success?"system" :"warning");
this.renderBlessedLandTab();
});
});
twGrid.querySelectorAll(".bl-tw-feed").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=sys.feedTamedWildlife(btn.getAttribute("data-uid"));
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderBlessedLandTab();
});
});
twGrid.querySelectorAll(".bl-tw-release").forEach(btn=>{
btn.addEventListener("click",()=>{
if (confirm(`Phóng sinh Linh Thú này về thiên nhiên ${landTypeName} (nhận Nhân Khí & Lĩnh Ngộ Nô Đạo)?`)) {
const res=sys.releaseTamedWildlife(btn.getAttribute("data-uid"));
this.addLog(res.message,"loot");
this.updateHubTopbar();
this.renderBlessedLandTab();
}
});
});
}
}
}

global.BlessedLandUI={
renderBlessedLandTab:_renderBlessedLandTab
};
})(window);

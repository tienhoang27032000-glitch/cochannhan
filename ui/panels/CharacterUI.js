(function (global) {
"use strict";

function _esc(val) {
if (val===null||val===undefined) return "";
return String(val)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;")
.replace(/'/g,"&#39;");
}

function _fmtN(v) {
return Math.round(Number(v)||0).toLocaleString("vi-VN");
}

function _fmtPct(v,dec=1) {
const n=(Number(v)||0)*100;
return `${n>=0?"+" :""}${n.toFixed(dec)}%`;
}

function _line(tagKind,tagLabel,text,valText,valColor="#e6dfd5") {
return `
<div class="char-stat-line">
<span class="char-stat-lbl"><span class="char-tag char-tag-${tagKind}">${_esc(tagLabel)}</span> ${text}</span>
<strong style="color:${valColor};white-space:nowrap;">${valText}</strong>
</div>`;
}

function _buildStatBreakdownHtml(pl,ap,gs) {
if (typeof pl.recalculateStats==="function") pl.recalculateStats();
const sb=pl.statBreakdown;
if (!sb) return `<p class="empty-hint">Chưa có dữ liệu phân tích chỉ số.</p>`;

const bt=pl.bodyTrainLevels||{hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0};
const qmD=sb.qmDetail||{sect:{name:"Chưa gia nhập",hpPct:0,atkPct:0,defPct:0,mentalPct:0,dmgPct:0,critChance:0,refineBonus:0},arts:{count:0,hpPct:0,atkPct:0,defPct:0,mentalPct:0,dmgPct:0,critChance:0,lifestealBonus:0,cdReducePct:0},achievements:{count:0,tier:0,hpPct:0,atkPct:0}};
const daoLbl=sb.isImmortal?"Đạo Ngân (Tiên Cảnh)" :"Lĩnh Ngộ (Phàm Cảnh)";
const realmTag=`×${sb.rankMult.toFixed(2)} (Đại Cảnh ${sb.rank}C) × ${sb.subMult.toFixed(2)} (Tiểu Cảnh) = ×${sb.totalRealmMult.toFixed(2)}`;

const makeCoreCard=(icon,title,color,obj,unitLabel,pureDetailText,hasBuff)=>{
const lines=[];
lines.push(_line("base","GỐC",`${_esc(pureDetailText)}`,_fmtN(obj.base),"#7ef7f0"));
lines.push(_line("mul","TÍCH",`Hệ số Cảnh Giới (${realmTag})`,`×${sb.totalRealmMult.toFixed(2)} → ${_fmtN(obj.realmScaled)}`,"#ffd700"));
if (obj.daoApplied>0||obj.daoRaw>0) {
const capStr=(obj.mortalCap!==null&&obj.daoRaw>obj.mortalCap)
?` <span class="char-cap-note">(Thô ${_fmtN(obj.daoRaw)} → Trần Phàm Cảnh ${_fmtN(obj.mortalCap)})</span>`
:"";
lines.push(_line("add","CỘNG",`${daoLbl} (Chính ${_esc(sb.mainPath)}: +${_fmtN(obj.daoMain)} • 21 Đạo: +${_fmtN(obj.dao21)})${capStr}`,`+${_fmtN(obj.daoApplied)}`,"#7ef7c4"));
} else {
lines.push(_line("add","CỘNG",`${daoLbl}`,`+0`,"#8c9aa8"));
}
if (hasBuff&&obj.buffAdd) {
lines.push(_line("add","CỘNG","Buff chiến đấu đang hiệu lực",`+${_fmtN(obj.buffAdd)}`,"#4ce6ff"));
}
if (obj.titleAdd) {
lines.push(_line("add","CỘNG",`Danh Hiệu [${_esc(sb.titleName)}]`,`+${_fmtN(obj.titleAdd)}`,"#e0aaff"));
}
const pctParts=[];
if (obj.qmPct>0||obj.qmRawPct>0) {
const sub=[];
if (qmD.sect&&(qmD.sect[unitLabel + "Pct"]||0)>0) sub.push(`Tông Môn ${_fmtPct(qmD.sect[unitLabel + "Pct"],0)}`);
if (qmD.arts&&(qmD.arts[unitLabel + "Pct"]||0)>0) sub.push(`${qmD.arts.count} Bí Thuật ${_fmtPct(qmD.arts[unitLabel + "Pct"],0)}`);
if (qmD.achievements&&(qmD.achievements[unitLabel + "Pct"]||0)>0) sub.push(`${qmD.achievements.count} Thành Tựu ${_fmtPct(qmD.achievements[unitLabel + "Pct"],0)}`);
const qmCapNote=obj.qmRawPct>0.45?" (Trần 45%)" :"";
pctParts.push(_line("mul","% THẾ LỰC",`${sub.join(" + ")||"Thế Lực"}${qmCapNote}`,_fmtPct(obj.qmPct,1),"#ffeaa7"));
}
if (obj.rolePct) {
pctParts.push(_line("mul","% GÁN CỔ","Ô Phân Công Cổ Chuyên Biệt",_fmtPct(obj.rolePct,1),"#5cc995"));
}
if (obj.eqPct) {
pctParts.push(_line("mul","% 8 Ô CỔ","Tổng nội tại 8 Ô Cổ Xuất Chiến",_fmtPct(obj.eqPct,1),obj.eqPct>=0?"#4ce6ff" :"#ff6b6b"));
}
const pctCapNote=obj.sumPct>1.05?` (Tổng ${_fmtPct(obj.sumPct,1)} → Trần +105%)` :"";
const sumPctLine=_line("mul","TÍCH %",`Tổng hệ số % cộng gộp${pctCapNote}`,`×${obj.effMult.toFixed(3)}`,"#ffd700");

const formula=`(${_fmtN(obj.base)} × ${sb.totalRealmMult.toFixed(2)} + ${_fmtN(obj.daoApplied)}${obj.titleAdd?` + ${_fmtN(obj.titleAdd)}` :""}${hasBuff&&obj.buffAdd?` + ${_fmtN(obj.buffAdd)}` :""}) × ${obj.effMult.toFixed(3)} = ${_fmtN(obj.final)}`;

return `
<div class="char-stat-card" style="border-color:${color};">
<div class="char-stat-head">
<strong style="color:${color};">${icon} ${_esc(title)}</strong>
<span class="char-stat-total" style="color:${color};">${_fmtN(obj.final)}</span>
</div>
<div class="char-stat-formula">${_esc(formula)}</div>
<div class="char-stat-lines">
${lines.join("")}
${pctParts.join("")}
${sumPctLine}
</div>
</div>`;
};

const hpPureDesc=`Máu Thuần gốc (Khởi đầu 110 + Rèn HP Lv.${bt.hp} • Toàn Thân Lv.${bt.balanced}${bt.immortal?` • Tiên Thai Lv.${bt.immortal}` :""} + Đan/Vĩnh viễn)`;
const atkPureDesc=`ST Thuần gốc (Khởi đầu 14 + Rèn ST Lv.${bt.atk} • Toàn Thân Lv.${bt.balanced}${bt.immortal?` • Tiên Thai Lv.${bt.immortal}` :""} + Đan/Vĩnh viễn)`;
const defPureDesc=`DEF Thuần gốc (Khởi đầu 6 + Rèn DEF Lv.${bt.def} • Toàn Thân Lv.${bt.balanced}${bt.immortal?` • Tiên Thai Lv.${bt.immortal}` :""} + Đan/Vĩnh viễn)`;
const menPureDesc=`Tinh Thần Thuần gốc (Khởi đầu 100 + Ôn Dưỡng Lv.${bt.mental} • Toàn Thân Lv.${bt.balanced}${bt.immortal?` • Tiên Thai Lv.${bt.immortal}` :""})`;

const hpCard=makeCoreCard("❤️","Sinh Mệnh Tối Đa (HP)","#ff6b6b",sb.hp,"hp",hpPureDesc,false);
const atkCard=makeCoreCard("⚔️","Công Kích Thực Tế (ATK / ST)","#ff9f43",sb.atk,"atk",atkPureDesc,true);
const defCard=makeCoreCard("🛡️","Phòng Ngự Thực Tế (DEF)","#ffd700",sb.def,"def",defPureDesc,true);

const mObj=sb.mental;
const mLines=[
_line("base","GỐC",_esc(menPureDesc),_fmtN(mObj.base),"#7ef7f0"),
_line("mul","TÍCH",`Hệ số Cảnh Giới (1 + (${sb.rank}-1)×0.38)`,`×${mObj.rankMult.toFixed(2)} → ${_fmtN(mObj.realmScaled)}`,"#ffd700"),
_line("add","CỘNG",`${daoLbl} (Chính +${_fmtN(mObj.daoMain)} • 21 Đạo +${_fmtN(mObj.dao21)})${mObj.mortalCap!==null&&mObj.daoRaw>mObj.mortalCap?` <span class="char-cap-note">(Trần ${_fmtN(mObj.mortalCap)})</span>` :""}`,`+${_fmtN(mObj.daoApplied)}`,"#7ef7c4")
];
if (mObj.titleAdd) mLines.push(_line("add","CỘNG",`Danh Hiệu [${_esc(sb.titleName)}]`,`+${_fmtN(mObj.titleAdd)}`,"#e0aaff"));
if (mObj.qmPct>0) mLines.push(_line("mul","% THẾ LỰC","Tông Môn + Bí Thuật (Trần 45%)",_fmtPct(mObj.qmPct,1),"#ffeaa7"));
if (mObj.eqPct) mLines.push(_line("mul","% 8 Ô CỔ","8 Ô Cổ Xuất Chiến",_fmtPct(mObj.eqPct,1),mObj.eqPct>=0?"#4ce6ff" :"#ff6b6b"));
mLines.push(_line("mul","TÍCH %","Tổng hệ số % Tinh Thần",`×${mObj.effMult.toFixed(3)}`,"#ffd700"));
const mentalCard=`
<div class="char-stat-card" style="border-color:#c278ff;">
<div class="char-stat-head">
<strong style="color:#c278ff;">🧠 Tinh Thần Lực Tối Đa</strong>
<span class="char-stat-total" style="color:#c278ff;">${_fmtN(mObj.final)}</span>
</div>
<div class="char-stat-formula">(${_fmtN(mObj.base)} × ${mObj.rankMult.toFixed(2)} + ${_fmtN(mObj.daoApplied)}${mObj.titleAdd?` + ${_fmtN(mObj.titleAdd)}` :""}) × ${mObj.effMult.toFixed(3)} = ${_fmtN(mObj.final)}</div>
<div class="char-stat-lines">${mLines.join("")}</div>
</div>`;

const sObj=sb.spd;
const vObj=sb.vision;
const sLines=[
_line("base","GỐC",`Tốc Độ Thuần gốc (Trần 780 • Rèn SPD Lv.${bt.spd})`,_fmtN(sObj.base),"#7ef7f0"),
_line("add","CỘNG",`Cảnh Giới (${sb.rank - 1}×8${sb.isPseudo?" + 16 Á Tiên Tôn" :""})`,`+${_fmtN(sObj.rankAdd)}`,"#ffd700"),
_line("add","CỘNG",`${daoLbl} (Tối đa +105${sObj.mortalCap!==null?` • Trần Phàm ${sObj.mortalCap}` :""})`,`+${_fmtN(sObj.daoApplied)}`,"#7ef7c4")
];
if (sObj.titleAdd) sLines.push(_line("add","CỘNG",`Danh Hiệu [${_esc(sb.titleName)}]`,`+${_fmtN(sObj.titleAdd)}`,"#e0aaff"));
if (sObj.buffAdd) sLines.push(_line("add","CỘNG","Buff Tốc Độ phẳng",`+${_fmtN(sObj.buffAdd)}`,"#4ce6ff"));
if (sObj.buffMult!==1) sLines.push(_line("mul","TÍCH","Buff Tốc Độ %",`×${sObj.buffMult.toFixed(2)}`,"#4ce6ff"));
if (sObj.rolePct) sLines.push(_line("mul","TÍCH","Ô Phân Công Cổ Tốc Độ",`×${(1 + sObj.rolePct).toFixed(2)} (${_fmtPct(sObj.rolePct,1)})`,"#5cc995"));
if (sObj.eqAdd) sLines.push(_line("add","CỘNG","8 Ô Cổ Xuất Chiến",`${sObj.eqAdd>=0?"+" :""}${_fmtN(sObj.eqAdd)}`,sObj.eqAdd>=0?"#4ce6ff" :"#ff6b6b"));
sLines.push(_line("base","TẦM NHÌN",`Gốc ${_fmtN(vObj.base)} + Chuyển ${_fmtN(vObj.rankAdd)} + Không Gian ${_fmtN(vObj.spaceDaoAdd)} + Gán Cổ ${_fmtN(vObj.roleAdd)}`,`👁️ ${_fmtN(vObj.final)} px`,"#85c1e9"));
const spdCard=`
<div class="char-stat-card" style="border-color:#4ce6ff;">
<div class="char-stat-head">
<strong style="color:#4ce6ff;">💨 Tốc Độ Thân Pháp &amp; Tầm Nhìn</strong>
<span class="char-stat-total" style="color:#4ce6ff;">${_fmtN(sObj.final)} SPD</span>
</div>
<div class="char-stat-formula">(${_fmtN(sObj.base)} + ${_fmtN(sObj.rankAdd)} + ${_fmtN(sObj.daoApplied)}${sObj.titleAdd?` + ${_fmtN(sObj.titleAdd)}` :""}) × ${(1 + (sObj.rolePct||0)).toFixed(2)}${sObj.eqAdd?` ${sObj.eqAdd>=0?"+" :""}${_fmtN(sObj.eqAdd)}` :""} = ${_fmtN(sObj.final)}</div>
<div class="char-stat-lines">${sLines.join("")}</div>
</div>`;

const cObj=sb.crit;
const lObj=sb.lifesteal;
const cdObj=sb.cdRed;
const cLines=[
_line("base","BẠO KÍCH",`Gốc 10% + Vận Đạo ${_fmtPct(cObj.vanDao,1)} + 21 Đạo ${_fmtPct(cObj.dao21,1)} + Gán Cổ ${_fmtPct(cObj.roleAdd,1)} + 8 Cổ ${_fmtPct(cObj.eqAdd,1)} + Thế Lực ${_fmtPct(cObj.qmAdd,1)}`,`🎯 ${(cObj.final*100).toFixed(1)}% (Trần 88%)`,"#ffd700"),
_line("mul","ST BẠO","Hệ số sát thương khi nổ Bạo Kích","×1.50 (+50%)","#ff9f43"),
_line("add","HÚT MÁU",`21 Đạo ${_fmtPct(lObj.dao21,1)} + Gán Cổ ${_fmtPct(lObj.roleAdd,1)} + 8 Cổ ${_fmtPct(lObj.eqAdd,1)} + Bí Thuật ${_fmtPct(lObj.qmAdd,1)}`,`🩸 ${(lObj.final*100).toFixed(1)}% (Trần đòn 2.5% HP / 6.5%/s)`,"#ff6b6b"),
_line("add","GIẢM CD",`21 Đạo ${_fmtPct(cdObj.dao21,1)} + 8 Cổ ${_fmtPct(cdObj.eqAdd,1)} + Gán Cổ ${_fmtPct(cdObj.roleAdd,1)} + Bí Thuật ${_fmtPct(cdObj.qmAdd,1)}`,`⏳ -${(cdObj.final*100).toFixed(1)}% (Trần 60%)`,"#7ef7f0")
];
if (!sb.isImmortal) {
cLines.push(_line("cap","PHÀM CẢNH",`Hệ số quy đổi chỉ số % phụ từ Lĩnh Ngộ ở ${sb.rank} Chuyển`,`×${cObj.mortalPctScale.toFixed(2)}`,"#b3aa9c"));
}
const critCard=`
<div class="char-stat-card" style="border-color:#ffd700;">
<div class="char-stat-head">
<strong style="color:#ffd700;">🎯 Bạo Kích • 🩸 Hút Máu • ⏳ Giảm Hồi Chiêu</strong>
<span class="char-stat-total" style="color:#ffd700;">${(cObj.final*100).toFixed(1)}% Crit</span>
</div>
<div class="char-stat-formula">Bạo Kích = Min(88%, 10% + Vận Đạo + Bị Động + Thế Lực + 0.6%/Combo) • ST Bạo ×1.50</div>
<div class="char-stat-lines">${cLines.join("")}</div>
</div>`;

const ex=sb.combatExtra;
const da=ex.mainDaoAmp||{multiplier:1.0,sameMarks:0,isDaoLordPath:false};
const attInfo=typeof pl.getPathAttainmentProgress==="function"?pl.getPathAttainmentProgress(sb.mainPath) :{name:"Phàm Cấp",ampBonus:0};
const phys=ap&&ap.aptitude&&ap.aptitude.physique&& !ap.tenExtremeSealed&&ap.aptitude.physique.favoredPaths.includes(sb.mainPath)?ap.aptitude.physique :null;
const marksAmp=da.sameMarks<=2000?(da.sameMarks / 4000) :(0.50 + Math.min(1.45,Math.sqrt((da.sameMarks - 2000) / 10000)*0.16));
const dlMult=(sb.isImmortal&&sb.rank>=9&&ap&&ap.daoLordPath===sb.mainPath)?(1.08 + Math.min(0.12,(ap.naturalDaoMarksRefined||0)/400000)) :1.0;

const skillLines=[
_line("mul","ĐẠO KHUẾCH",`Lưu phái chính [${_esc(sb.mainPath)}]: Gốc 1.00 + Đạo Ngân (+${marksAmp.toFixed(2)})${phys?" + Thập Tuyệt (+0.15)" :""} + Lĩnh Ngộ ${_esc(attInfo.name)} (+${(attInfo.ampBonus||0).toFixed(2)})${dlMult>1?` × Đạo Chủ (×${dlMult.toFixed(2)})` :""}`,`×${da.multiplier.toFixed(2)}`,"#00e5ff"),
_line("mul","ST CHIÊU","Ô Phân Công Cổ Sát Lực (Nhân vào Cổ đơn & Sát Chiêu)",`×${(1 + ex.roleSkillDmgPct).toFixed(2)} (${_fmtPct(ex.roleSkillDmgPct,1)})`,"#ff9f43"),
_line("mul","ST TOÀN CỤC",`Tông Môn + Bí Thuật (Thô ${_fmtPct(ex.qmDmgPctRaw,0)} × 0.65, trần +28%)`,`×${(1 + ex.qmDmgPctEff).toFixed(2)} (${_fmtPct(ex.qmDmgPctEff,1)})`,"#ffd700"),
_line("add","CỘNG ST GỐC","Tỷ lệ ATK cộng thẳng vào sát thương kỹ năng","Cổ đơn +18% ATK • Sát Chiêu +30% ATK","#7ef7c4"),
_line("add","PHỤ TRỢ",`Tiết kiệm Nguyên: -${(ex.essenceCostReducePct*100).toFixed(0)}% • Hồi Nguyên: +${(ex.essenceRegenPct*100).toFixed(0)}% • Hồi HP Dưỡng Sinh: +${(ex.hpRegenPctPerSec*100).toFixed(2)}%/s`,`Tốc Tu: +${(ex.cultivateSpeedPct*100).toFixed(0)}%`,"#5cc995"),
_line("add","LUYỆN & CHỢ",`Tăng tỷ lệ Luyện Cổ: +${(ex.refinementBonus*100).toFixed(1)}% • Giảm giá Thương Hội: -${(ex.tradeDiscount*100).toFixed(1)}% • Thú Triều: +${(ex.beastPowerPct*100).toFixed(0)}%`,`${_esc(pl.getAlignmentTitle())}`,"#e0aaff")
];
const skillCard=`
<div class="char-stat-card char-stat-card-wide" style="border-color:#00e5ff;">
<div class="char-stat-head">
<strong style="color:#00e5ff;">💥 Khuếch Đại Sát Thương Kỹ Năng, Đạo Ngân &amp; Phụ Trợ</strong>
<span class="char-stat-total" style="color:#00e5ff;">Đạo Chính ×${da.multiplier.toFixed(2)}</span>
</div>
<div class="char-stat-formula">Sát thương Cổ Đơn = (Uy lực Cổ × Khuếch Đại Đạo × Đặc Tính × Gán Cổ + 18% ATK) × Thế Lực × Combo × Bạo</div>
<div class="char-stat-lines">${skillLines.join("")}</div>
</div>`;

const vsObj=sb.shield||{maxVirtualShield:pl.maxVirtualShield||0,hpRatio:0.20,fromHp:0,fromDef:0,baseShield:0,pathPct:0,rolePct:0,eqPct:0,totalMult:1,regenDelaySec:4.5,regenRatePct:0.09};
const vsLines=[
_line("base","TỪ HP",`${Math.round((vsObj.hpRatio||0.20)*100)}% Sinh Mệnh tối đa (${_fmtN(sb.hp.final)})`,`+${_fmtN(vsObj.fromHp)}`,"#7ef7f0"),
_line("add","TỪ DEF",`Phòng Ngự thực tế (${_fmtN(sb.def.final)}) × 1.8`,`+${_fmtN(vsObj.fromDef)}`,"#ffd700")
];
if (vsObj.pathPct>0) vsLines.push(_line("mul","% LƯU PHÁI",`Nội tại [${_esc(sb.mainPath)}]`,_fmtPct(vsObj.pathPct,0),"#4ce6ff"));
if (vsObj.rolePct>0) vsLines.push(_line("mul","% GÁN CỔ","Ô Phân Công Cổ Hộ Thể (×65%)",_fmtPct(vsObj.rolePct,1),"#5cc995"));
if (vsObj.eqPct>0) vsLines.push(_line("mul","% 8 Ô CỔ","8 Ô Cổ Xuất Chiến (×55%)",_fmtPct(vsObj.eqPct,1),"#7ef7c4"));
vsLines.push(_line("mul","TÍCH %","Tổng hệ số Giáp Ảo",`×${(vsObj.totalMult||1).toFixed(3)}`,"#ffd700"));
vsLines.push(_line("add","HỒI PHỤC",`Sau ${vsObj.regenDelaySec}s không trúng đòn`,`+${((vsObj.regenRatePct||0.09)*100).toFixed(1)}%/s`,"#4ce6ff"));
const vsCard=`
<div class="char-stat-card" style="border-color:#4ce6ff;">
<div class="char-stat-head">
<strong style="color:#4ce6ff;">🔷 Giáp Ảo — Linh Cương Hộ Thể</strong>
<span class="char-stat-total" style="color:#4ce6ff;">${_fmtN(vsObj.maxVirtualShield)}</span>
</div>
<div class="char-stat-formula">(${_fmtN(vsObj.fromHp)} + ${_fmtN(vsObj.fromDef)}) × ${(vsObj.totalMult||1).toFixed(3)} = ${_fmtN(vsObj.maxVirtualShield)} • Hấp thụ sát thương trước HP</div>
<div class="char-stat-lines">${vsLines.join("")}</div>
</div>`;

return `
<div class="char-breakdown-grid">
${hpCard}
${vsCard}
${atkCard}
${defCard}
${mentalCard}
${spdCard}
${critCard}
${skillCard}
</div>`;
}

function _renderCharacterTab() {
if (!this.aperture|| !this.player) return;
const d=this.dom;
const ap=this.aperture;
const pl=this.player;
if (typeof pl.recalculateStats==="function") pl.recalculateStats();

const idBar=document.getElementById("char-identity-badges");
if (idBar) {
const aptName=(ap.aptitude&&ap.aptitude.gradeName)||"Chưa khai khiếu";
const eqT=pl.getEquippedTitle?pl.getEquippedTitle() :null;
idBar.innerHTML=`
<span class="badge" style="border-color:#ffd700;color:#ffd700;">👤 ${_esc(pl.name)}</span>
<span class="badge" style="border-color:#7ef7f0;color:#7ef7f0;">⚡ ${_esc(ap.getRealmDisplayName())}</span>
<span class="badge" style="border-color:#ff9f43;color:#ff9f43;">☯️ ${_esc(aptName)}</span>
<span class="badge" style="border-color:#c278ff;color:#e0aaff;">🌌 Lưu Phái Chính: ${_esc(pl.mainPath)}</span>
<span class="badge" style="border-color:#5cc995;color:#7ef7c4;">🌍 ${_esc(pl.getRegionName())} • ${_esc(pl.getFactionOriginName())}</span>
${eqT?`<span class="badge" style="border-color:${eqT.color||"#ffd700"};color:${eqT.color||"#ffd700"};">${_esc(eqT.name)}</span>` :""}
`;
}

if (d.hubSkinSelect) {
d.hubSkinSelect.value=pl.skinId||"phuong_nguyen";
}
const skinCfg=pl.getSkinConfig?pl.getSkinConfig() :null;
if (d.hubSkinDesc&&skinCfg) {
d.hubSkinDesc.textContent=`[${skinCfg.title}] ${skinCfg.desc}`;
}
if (d.hubSkinCanvas&&global.PlayerManager) {
if (!this._skinPreviewDir) this._skinPreviewDir="down";
if (this._skinPreviewWalk===undefined) this._skinPreviewWalk=true;
if (this._skinPreviewFly===undefined) this._skinPreviewFly=false;
if (this._skinPreviewSwim===undefined) this._skinPreviewSwim=false;
if (this._skinPreviewFlyIdx===undefined) this._skinPreviewFlyIdx=-1;
const getPrevOpts=()=>{
const fInf=(this.guSystem&&typeof this.guSystem.getFlightSupportInfo==="function")?this.guSystem.getFlightSupportInfo() :null;
const cat=(global.VanCoFlightVfx&&Array.isArray(global.VanCoFlightVfx.FLIGHT_STYLE_CATALOG))?global.VanCoFlightVfx.FLIGHT_STYLE_CATALOG :[];
const custom=(this._skinPreviewFlyIdx>=0&&cat.length>0)?cat[this._skinPreviewFlyIdx % cat.length] :null;
return {
facing:this._skinPreviewDir||"down",
isMoving:Boolean(this._skinPreviewWalk),
isFlying:Boolean(this._skinPreviewFly),
isSwimming:Boolean(this._skinPreviewSwim)&& !this._skinPreviewFly,
flyStyle:custom?custom.style :((fInf&&fInf.canFly)?fInf.flyStyle :"lotus_throne"),
flyColor:custom?custom.color :((fInf&&fInf.canFly)?fInf.flyColor :"#5ef2b8"),
walkPhase:performance.now()*0.01
};
};
const dirBar=document.getElementById("hub-skin-dir-bar");
if (dirBar&& !dirBar._bound8Dir) {
dirBar._bound8Dir=true;
dirBar.querySelectorAll(".hub-sdir-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
this._skinPreviewDir=btn.getAttribute("data-sdir")||"down";
dirBar.querySelectorAll(".hub-sdir-btn").forEach(b=>{
const act=(b===btn);
b.classList.toggle("active",act);
b.style.borderColor=act?"#ffd700" :"";
b.style.color=act?"#ffd700" :"";
});
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
});
});
const wBtn=document.getElementById("hub-skin-walk-toggle");
if (wBtn) {
wBtn.addEventListener("click",()=>{
this._skinPreviewWalk= !this._skinPreviewWalk;
wBtn.textContent=this._skinPreviewWalk?"🚶 Đi lại: BẬT" :"🧍 Đứng yên";
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
if ((this._skinPreviewWalk||this._skinPreviewFly)&& !this._skinPreviewRaf) this.renderCharacterTab();
});
}
const fBtn=document.getElementById("hub-skin-fly-toggle");
const sBtn=document.getElementById("hub-skin-swim-toggle");
const syncModeBtns=()=>{
if (fBtn) {fBtn.textContent=this._skinPreviewFly?"🪽 Bay: BẬT" :"🪽 Bay: TẮT";fBtn.style.borderColor=this._skinPreviewFly?"#7ef7f0" :"";fBtn.style.color=this._skinPreviewFly?"#7ef7f0" :"";}
if (sBtn) {sBtn.textContent=this._skinPreviewSwim?"🏊 Bơi: BẬT" :"🏊 Bơi: TẮT";sBtn.style.borderColor=this._skinPreviewSwim?"#4ce6ff" :"";sBtn.style.color=this._skinPreviewSwim?"#4ce6ff" :"";}
};
if (fBtn) {
fBtn.addEventListener("click",()=>{
this._skinPreviewFly= !this._skinPreviewFly;
if (this._skinPreviewFly) this._skinPreviewSwim=false;
syncModeBtns();
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
if ((this._skinPreviewWalk||this._skinPreviewFly||this._skinPreviewSwim)&& !this._skinPreviewRaf) this.renderCharacterTab();
});
}
if (sBtn) {
sBtn.addEventListener("click",()=>{
this._skinPreviewSwim= !this._skinPreviewSwim;
if (this._skinPreviewSwim) this._skinPreviewFly=false;
syncModeBtns();
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
if ((this._skinPreviewWalk||this._skinPreviewFly||this._skinPreviewSwim)&& !this._skinPreviewRaf) this.renderCharacterTab();
});
}
const fcBtn=document.getElementById("hub-skin-fly-cycle");
if (fcBtn) {
fcBtn.addEventListener("click",()=>{
const cat=(global.VanCoFlightVfx&&Array.isArray(global.VanCoFlightVfx.FLIGHT_STYLE_CATALOG))?global.VanCoFlightVfx.FLIGHT_STYLE_CATALOG :[];
if (cat.length===0) return;
this._skinPreviewFly=true;
this._skinPreviewSwim=false;
this._skinPreviewFlyIdx=(this._skinPreviewFlyIdx + 1) % cat.length;
const cur=cat[this._skinPreviewFlyIdx];
fcBtn.textContent=`🔄 ${cur.label.slice(0,18)}`;
fcBtn.title=cur.label;
syncModeBtns();
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
if (!this._skinPreviewRaf) this.renderCharacterTab();
});
}
}
global.PlayerManager.renderSkinPreview(d.hubSkinCanvas.getContext("2d"),pl.skinId,getPrevOpts());
if (!this._skinPreviewRaf&&(this._skinPreviewWalk||this._skinPreviewFly||this._skinPreviewSwim)) {
const stepSkinPrev=()=>{
const charPanel=document.getElementById("tab-character");
const isVis=Boolean(charPanel&&charPanel.classList.contains("active")&&this.game&&this.game.currentScreen==="hub"&&(this._skinPreviewWalk||this._skinPreviewFly||this._skinPreviewSwim));
if (!isVis) {this._skinPreviewRaf=null;return;}
if (this.dom&&this.dom.hubSkinCanvas&&this.player&&global.PlayerManager) {
global.PlayerManager.renderSkinPreview(this.dom.hubSkinCanvas.getContext("2d"),this.player.skinId,getPrevOpts());
}
this._skinPreviewRaf=requestAnimationFrame(stepSkinPrev);
};
this._skinPreviewRaf=requestAnimationFrame(stepSkinPrev);
}
}

if (d.statHp) d.statHp.textContent=`${Math.ceil(pl.hp).toLocaleString("vi-VN")} / ${pl.maxHp.toLocaleString("vi-VN")}`;
if (d.statVShield) d.statVShield.textContent=`${Math.ceil(pl.virtualShield||0).toLocaleString("vi-VN")} / ${(pl.maxVirtualShield||0).toLocaleString("vi-VN")}`;
if (d.statAtk) d.statAtk.textContent=pl.atk.toLocaleString("vi-VN");
if (d.statDef) d.statDef.textContent=pl.def.toLocaleString("vi-VN");
if (d.statSpd) d.statSpd.textContent=pl.spd;
if (d.statMental) d.statMental.textContent=`${Math.floor(pl.mental).toLocaleString("vi-VN")} / ${pl.maxMental.toLocaleString("vi-VN")}`;
if (d.statAlignment) d.statAlignment.textContent=pl.getAlignmentTitle();

const bdHost=document.getElementById("char-stat-breakdown-root");
if (bdHost) {
bdHost.innerHTML=_buildStatBreakdownHtml(pl,ap,this.guSystem);
}
const pasHost=document.getElementById("char-passives-root");
const PS=global.VanCoPassiveSystem;
if (pasHost&&PS) {
const pList=PS.getUnlockedRealmPassives(ap.rank||1);
const pSig=PS.getPathPassive(pl.mainPath);
const sigHtml=pSig?`
<div class="char-stat-card char-stat-card-wide" style="border-color:${pSig.color};background:rgba(16,28,42,0.92);margin-bottom:10px;">
<div class="char-stat-head">
<strong style="color:${pSig.color};">${pSig.icon} NỘI TẠI LƯU PHÁI CHÍNH 【${_esc(pl.mainPath)}】 — ${_esc(pSig.name)}</strong>
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">✅ Đang Kích Hoạt</span>
</div>
<div style="font-size:12px;color:#e6dfd5;line-height:1.45;">${_esc(pSig.desc)}</div>
</div>` :"";
const cards=pList.map(p=>`
<div class="char-stat-card" style="border-color:${p.unlocked?p.color :"#333a45"};opacity:${p.unlocked?1 :0.58};">
<div class="char-stat-head">
<strong style="color:${p.unlocked?p.color :"#9aa2ac"};">${p.icon} ${_esc(p.name)}</strong>
<span class="badge" style="border-color:${p.unlocked?"#5cc995" :"#666"};color:${p.unlocked?"#7ef7c4" :"#999"};font-size:10px;">${p.unlocked?"✅ Đã Mở" :`🔒 Cần ${p.reqRank} Chuyển`}</span>
</div>
<div style="font-size:11.5px;color:#e6dfd5;line-height:1.42;">${_esc(p.shortDesc)}</div>
<div class="sub-text" style="font-size:10.5px;color:#85c1e9;">${_esc(p.detail)}</div>
</div>`).join("");
pasHost.innerHTML=`${sigHtml}<div class="char-breakdown-grid">${cards}</div>`;
}

const RC=global.VanCoRealmCaps;
const rCaps=RC?RC.getCaps(ap) :null;
const btSum=document.getElementById("hub-pure-base-summary");
if (btSum) {
const capTag=rCaps?` • 🔒 Trần [${rCaps.realmLabel}]: Luyện Thể Lv.${rCaps.bodyTrain.hp} | Toàn Thân Lv.${rCaps.bodyTrain.balanced}${rCaps.isImmortal?` | Tiên Thai Lv.${rCaps.bodyTrain.immortal}` :""} | Cổ Ốc Lv.${rCaps.guHouseLevel} | Linh Thú Lv.${rCaps.beastLevel}` :"";
btSum.textContent=`Chỉ số gốc: ❤️${pl.baseMaxHp} • ⚔️${pl.baseAtk} • 🛡️${pl.baseDef} • 💨${pl.baseSpd} • 🧠${pl.baseMaxMental}${capTag}`;
}
const btGrid=document.getElementById("hub-body-training-grid");
if (btGrid&&typeof pl.getBodyTrainingOptions==="function") {
const opts=pl.getBodyTrainingOptions();
btGrid.innerHTML=opts.map(o=>{
const locked=Boolean(o.reqImmortal&&(!ap|| !ap.isImmortal));
const hitCap=Boolean(o.maxLevel!==undefined&&o.level>=o.maxLevel);
const maxed=Boolean(hitCap||(o.id==="spd"&&pl.baseSpd>=780));
const canExpandMore=Boolean(hitCap&&o.nextUnlock&& !(o.id==="spd"&&pl.baseSpd>=780));
const costParts=[];
if (o.costImmortal>0) costParts.push(`🌟 ${o.costImmortal.toLocaleString("vi-VN")} Tiên Thạch`);
if (o.costStones>0) {
if (Array.isArray(o.matIds)&&o.matCount>0) {
if (o.hasMat) costParts.push(`💎 ${o.costStones.toLocaleString("vi-VN")} + ${o.matCount}x ${o.matLabel}`);
else costParts.push(`💎 ${(o.costStones + (o.fallbackExtraStones||0)).toLocaleString("vi-VN")} (Thay ${o.matCount}x Cổ Tài)`);
} else {
costParts.push(`💎 ${o.costStones.toLocaleString("vi-VN")}`);
}
}
if (o.costMerit>0) costParts.push(`🏅 ${o.costMerit.toLocaleString("vi-VN")} Cống Hiến`);
if (o.costHumanQi>0) costParts.push(`☯ ${o.costHumanQi.toLocaleString("vi-VN")} Nhân Khí`);
const costTxt=costParts.join(" + ");
const lvBadge=locked?"🔒 6C+" :(o.maxLevel!==undefined?`Lv.${o.level}/${o.maxLevel}` :`Lv.${o.level}`);
const badgeCol=locked?"#8c9aa8" :(canExpandMore?"#ff9f43" :o.color);
const btnLbl=locked?"🔒 Cần 6C+" :(canExpandMore?`🔒 Đột phá ${o.nextUnlock.realmLabel}` :(maxed?"👑 Đã Tối Đa" :"⚡ Rèn x1"));
return `
<div class="body-train-card ${locked?"locked" :""}" style="border-color:${canExpandMore?"#ff9f43" :o.color};">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${o.color};font-size:12px;">${o.icon} ${_esc(o.name)}</strong>
<span class="badge" style="border-color:${badgeCol};color:${badgeCol};font-size:9.5px;">${_esc(lvBadge)}</span>
</div>
<div class="sub-text" style="font-size:10.5px;margin-top:2px;color:#7ef7c4;">${_esc(o.previewText)}</div>
${canExpandMore?`<div class="sub-text" style="font-size:10px;margin-top:2px;color:#ff9f43;">🔒 Chạm trần cảnh giới — lên <strong>${_esc(o.nextUnlock.realmLabel)}</strong> mở tới Lv.${o.nextUnlock.nextCap}!</div>` :""}
<div class="sub-text" style="font-size:10.5px;margin-top:2px;color:#ffeaa7;">Chi phí: ${_esc(costTxt)}</div>
<div style="display:flex;gap:5px;margin-top:5px;">
<button class="btn-mini btn-primary btn-body-train" data-bkind="${_esc(o.id)}" data-btimes="1" style="flex:1;" ${(locked||maxed)?"disabled" :""}>${_esc(btnLbl)}</button>
<button class="btn-mini btn-accent btn-body-train" data-bkind="${_esc(o.id)}" data-btimes="5" ${(locked||maxed)?"disabled" :""}>x5</button>
<button class="btn-mini btn-secondary btn-body-train" data-bkind="${_esc(o.id)}" data-btimes="10" ${(locked||maxed)?"disabled" :""}>x10</button>
</div>
</div>`;
}).join("");
btGrid.querySelectorAll(".btn-body-train").forEach(btn=>{
btn.addEventListener("click",()=>{
const kind=btn.getAttribute("data-bkind");
const times=parseInt(btn.getAttribute("data-btimes"),10)||1;
const res=pl.trainBodyStat(kind,times);
this.addLog(res.message,res.success?"cultivation" :"warning");
this.updateHubTopbar();
this.renderCharacterTab();
if (res.success&&this.game) this.game.autoSaveNow("body_train");
});
});
}

const tGrid=document.getElementById("hub-titles-grid");
const TS=global.VanCoTitleSystem;
if (tGrid&&TS) {
TS.evaluateAndUnlock(this.game,false);
const unlockedSet=new Set(Array.isArray(pl.unlockedTitles)?pl.unlockedTitles :["so_nhap_co_do"]);
const eqId=pl.equippedTitleId||"so_nhap_co_do";
tGrid.innerHTML=TS.JIANGHU_TITLES.map(t=>{
const isUnl=unlockedSet.has(t.id);
const isEq=(t.id===eqId);
const bonStr=TS.formatTitleBonuses(t);
return `
<div class="list-card" style="border-color:${isEq?"#ffd700" :(isUnl?t.color :"#333842")};opacity:${isUnl?1 :0.64};">
<div class="list-card-header" style="gap:6px;flex-wrap:wrap;">
<strong style="color:${isUnl?t.color :"#9aa2ac"};font-size:13px;">${_esc(t.name)}</strong>
<span class="badge" style="border-color:${isEq?"#ffd700" :(isUnl?"#5cc995" :"#555")};color:${isEq?"#ffd700" :(isUnl?"#7ef7c4" :"#888")};">${isEq?"✅ Đang Đeo" :(isUnl?"🔓 Đã Mở" :"🔒 Chưa Đạt")}</span>
</div>
<div class="sub-text" style="font-size:11px;margin-top:2px;">Điều kiện: ${_esc(t.reqText)}</div>
<div style="font-size:11.5px;color:#7ef7c4;margin-top:3px;">✨ Cộng chỉ số: <strong>${_esc(bonStr)}</strong></div>
${isUnl&& !isEq?`<button class="btn-mini btn-primary btn-equip-title mt-5" data-tid="${_esc(t.id)}">🏅 Trang Bị Danh Hiệu</button>` :""}
</div>`;
}).join("");
tGrid.querySelectorAll(".btn-equip-title").forEach(btn=>{
btn.addEventListener("click",()=>{
const res=pl.equipTitle(btn.getAttribute("data-tid"));
this.addLog(res.message,res.success?"loot" :"warning");
this.updateHubTopbar();
this.renderCharacterTab();
if (this.game) this.game.autoSaveNow("equip_title");
});
});
}
}

global.CharacterUI={
renderCharacterTab:_renderCharacterTab
};
})(window);

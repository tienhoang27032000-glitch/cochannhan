(function (global) {
"use strict";

const MAX_KILLER_GUS=6; // 1 Core Gu + up to 5 Auxiliary Gu
const HARMONIZER_PATHS=new Set(["Trí Đạo","Luyện Đạo","Vận Đạo"]);

const COMPAT_TIERS=[
{min:0,  id:"broken",  name:"❌ Đứt Mạch / Bất Tương Thích",color:"#ff5252",dmgMult:0.00,costMult:1.50,cdMult:1.30,backlashDelta:0.35,critBonus:0,   armorPenBonus:0},
{min:45, id:"rough",   name:"⚠️ Miễn Cưỡng (Bất Ổn)",       color:"#ff9f43",dmgMult:0.70,costMult:1.22,cdMult:1.15,backlashDelta:0.15,critBonus:0,   armorPenBonus:0},
{min:60, id:"stable",  name:"🔹 Hài Hòa (Đạt Chuẩn)",       color:"#7ef7c4",dmgMult:0.95,costMult:1.00,cdMult:1.00,backlashDelta:0.00,critBonus:0.03,armorPenBonus:0.04},
{min:75, id:"refined", name:"💎 Tinh Diệu (Tương Thích Cao)",color:"#4ce6ff",dmgMult:1.10,costMult:0.92,cdMult:0.94,backlashDelta:-0.05,critBonus:0.06,armorPenBonus:0.08},
{min:87, id:"seamless",name:"🌟 Thiên Y Vô Phùng",          color:"#e0aaff",dmgMult:1.24,costMult:0.85,cdMult:0.88,backlashDelta:-0.10,critBonus:0.10,armorPenBonus:0.12},
{min:96, id:"supreme", name:"👑 Vô Thượng Chân Truyền",     color:"#ffd700",dmgMult:1.38,costMult:0.78,cdMult:0.82,backlashDelta:-1.00,critBonus:0.14,armorPenBonus:0.18}
];

function _getCompatTier(score,isValid) {
if (!isValid||score<45) return COMPAT_TIERS[0];
let picked=COMPAT_TIERS[1];
for (let i=1;i<COMPAT_TIERS.length;i++) {
if (score>=COMPAT_TIERS[i].min) picked=COMPAT_TIERS[i];
}
return picked;
}

function _getPathRelation(pathA,pathB,hasSovereignFetus) {
if (hasSovereignFetus) return {kind:"sovereign",label:"☯️ Vạn Đạo Bất Xung",scoreDelta:14,weight:1.24,color:"#ffd700"};
if (!pathA|| !pathB) return {kind:"neutral",label:"Trung Tính",scoreDelta:0,weight:0.85,color:"#b3aa9c"};
if (pathA===pathB) return {kind:"same",label:"✨ Đồng Lưu Phái",scoreDelta:15,weight:1.26,color:"#7ef7c4"};
const paths=(global.PlayerManager&&global.PlayerManager.DAO_PATHS)||{};
const infoA=paths[pathA];
const infoB=paths[pathB];
const isSyn=Boolean((infoA&&Array.isArray(infoA.synergyWith)&&infoA.synergyWith.includes(pathB))||(infoB&&Array.isArray(infoB.synergyWith)&&infoB.synergyWith.includes(pathA)));
if (isSyn) return {kind:"synergy",label:"💠 Đạo Ngân Tương Sinh",scoreDelta:13,weight:1.22,color:"#4ce6ff"};
const isConf=Boolean((infoA&&Array.isArray(infoA.conflictWith)&&infoA.conflictWith.includes(pathB))||(infoB&&Array.isArray(infoB.conflictWith)&&infoB.conflictWith.includes(pathA)));
if (isConf) return {kind:"conflict",label:"💥 Đạo Ngân Xung Khắc",scoreDelta:-26,weight:0.28,color:"#ff5252"};
if (HARMONIZER_PATHS.has(pathA)||HARMONIZER_PATHS.has(pathB)) {
return {kind:"harmonizer",label:"⚖️ Điều Hòa Chuyển Hóa",scoreDelta:7,weight:0.98,color:"#e0aaff"};
}
return {kind:"neutral",label:"➖ Khác Hệ (Trung Tính)",scoreDelta:-4,weight:0.70,color:"#b3aa9c"};
}

function evaluateComposition(coreGu,subGus,player=null,opts={}) {
const G=global.GuSystem;
const P=global.VanCoGuProfileSystem;
const subs=Array.isArray(subGus)?subGus.filter(Boolean).slice(0,MAX_KILLER_GUS - 1) :[];
if (!coreGu||subs.length===0) {
return {
valid:false,
compatibilityScore:0,
stabilityPct:0,
tier:COMPAT_TIERS[0],
hardBlockers:["Cần chọn ít nhất 1 Cổ Cốt Lõi và 1 Cổ Phụ Trợ (tối đa 6 Cổ Trùng) để cấu thành Sát Chiêu."],
warnings:[],
synergyNotes:[],
pairBreakdown:[],
structureName:"Chưa thành hình",
structureMult:1.0
};
}

const allGus=[coreGu,...subs];
const totalCount=allGus.length;
const hasSovereignFetus=allGus.some(g=>g.id==="chi_ton_tien_thai_gu");

// Player attainment bonuses (Trí Đạo & Core Path help stabilize complex 4-6 Gu moves!)
const coreAtt=(player&&typeof player.getPathAttainmentProgress==="function")
?player.getPathAttainmentProgress(coreGu.path)
:{index:0,name:"Phàm Cấp"};
const triAtt=(player&&typeof player.getPathAttainmentProgress==="function")
?player.getPathAttainmentProgress("Trí Đạo")
:{index:0,name:"Phàm Cấp"};

const coreProf=P?P.getProfile(coreGu,coreGu.rank) :null;
const subProfs=subs.map(s=>P?P.getProfile(s,s.rank) :null);
const allProfs=[coreProf,...subProfs];

const hardBlockers=[];
const warnings=[];
const synergyNotes=[];
const pairBreakdown=[];

// 1. Count harmonizers (Trí Đạo / Luyện Đạo / Vận Đạo / Guide role)
let harmonizerSlots=0;
for (let i=0;i<allGus.length;i++) {
const g=allGus[i];
const pr=allProfs[i];
if (HARMONIZER_PATHS.has(g.path)||(pr&&pr.combatRole==="guide")) harmonizerSlots +=1;
}

// 2. Pairwise Path Compatibility (Core vs every Sub, AND Sub vs Sub!)
let compatScore=54; // Starting base before evaluation
let stability=68;   // Starting circuit stability
let rawConflicts=0;
let sameOrSynPairs=0;
let neutralPairs=0;

// Complexity tax for 4, 5, 6 Gu (harder to weave more Gu without mastery/guide/synergy!)
const complexityTaxByCount={2:0,3:2,4:9,5:17,6:26};
const compTax=complexityTaxByCount[totalCount]||0;
if (compTax>0) {
stability -=compTax;
const masteryRelief=Math.min(compTax,coreAtt.index*3 + triAtt.index*3 + (harmonizerSlots>0?Math.min(12,harmonizerSlots*6) :0));
stability +=masteryRelief;
if (masteryRelief>0) {
synergyNotes.push(`🧠 Khống chế mạch ${totalCount} Cổ: Lĩnh Ngộ (${coreAtt.name} / Trí Đạo ${triAtt.name}) & Cổ Điều Hòa giảm -${masteryRelief}% áp lực phức tạp.`);
}
}

const subLinkWeights=new Array(subs.length).fill(1.0);

for (let i=0;i<subs.length;i++) {
const sub=subs[i];
const rel=_getPathRelation(coreGu.path,sub.path,hasSovereignFetus);
let sDelta=rel.scoreDelta;
let stabDelta=rel.scoreDelta;
if (rel.kind==="conflict") {
rawConflicts +=1;
// Attainment reduces conflict severity!
if (coreAtt.index>=6) {sDelta=-4;stabDelta=-5;}      // Đại Tông Sư+
else if (coreAtt.index>=4) {sDelta=-12;stabDelta=-12;} // Tông Sư+
else if (coreAtt.index>=3) {sDelta=-18;stabDelta=-18;} // Chuẩn Tông Sư
} else if (rel.kind==="same"||rel.kind==="synergy") {
sameOrSynPairs +=1;
} else if (rel.kind==="neutral") {
neutralPairs +=1;
}
compatScore +=sDelta;
stability +=stabDelta;
subLinkWeights[i]=rel.weight;
pairBreakdown.push({
a:coreGu.name,b:sub.name,
pathA:coreGu.path,pathB:sub.path,
kind:rel.kind,label:rel.label,color:rel.color,
isCorePair:true
});
}

// Also check Sub-vs-Sub pairs! (True multi-Gu weaving!)
for (let i=0;i<subs.length;i++) {
for (let j=i + 1;j<subs.length;j++) {
const rel=_getPathRelation(subs[i].path,subs[j].path,hasSovereignFetus);
if (rel.kind==="conflict") {
rawConflicts +=1;
const pen=coreAtt.index>=6?-3 :(coreAtt.index>=4?-8 :-15);
compatScore +=pen;
stability +=pen;
subLinkWeights[i]*=0.72;
subLinkWeights[j]*=0.72;
pairBreakdown.push({
a:subs[i].name,b:subs[j].name,
pathA:subs[i].path,pathB:subs[j].path,
kind:rel.kind,label:"💥 Phụ–Phụ Xung Khắc",color:"#ff5252",
isCorePair:false
});
} else if (rel.kind==="same"||rel.kind==="synergy") {
compatScore +=5;
stability +=4;
sameOrSynPairs +=1;
subLinkWeights[i]=Math.min(1.45,subLinkWeights[i] + 0.08);
subLinkWeights[j]=Math.min(1.45,subLinkWeights[j] + 0.08);
} else if (rel.kind==="neutral") {
compatScore -=2;
stability -=2;
}
}
}

// Harmonizers & Attainment mitigate conflicts
const mitigatedConflicts=hasSovereignFetus?rawConflicts :Math.min(rawConflicts,harmonizerSlots + (coreAtt.index>=6?2 :(coreAtt.index>=4?1 :0)));
const severeUnmitigatedConflicts=Math.max(0,rawConflicts - mitigatedConflicts);
if (mitigatedConflicts>0&&rawConflicts>0) {
const refund=mitigatedConflicts*10;
compatScore +=refund;
stability +=refund;
synergyNotes.push(`⚖️ Cổ Điều Hòa / Tông Sư đã hóa giải ${mitigatedConflicts}/${rawConflicts} cặp xung đột Đạo Ngân!`);
}
if (severeUnmitigatedConflicts>0) {
const msg=`💥 Có ${severeUnmitigatedConflicts} cặp Đạo Ngân Xung Khắc chưa được điều hòa! Hãy thay Cổ tương sinh/đồng hệ, ghép thêm Cổ Trí Đạo/Luyện Đạo hoặc đạt Tông Sư ${coreGu.path}.`;
if (severeUnmitigatedConflicts>=2||(totalCount<=3&&severeUnmitigatedConflicts>=1)) {
hardBlockers.push(msg);
} else {
warnings.push(msg);
}
}
if (neutralPairs>=3&&harmonizerSlots===0&& !hasSovereignFetus) {
warnings.push(`⚠️ Có tới ${neutralPairs} Cổ khác hệ rời rạc không liên kết với ${coreGu.path} — mạch chân nguyên bị loãng mạnh! Hãy thêm Cổ đồng hệ, tương sinh hoặc Trí/Luyện Đạo điều hòa.`);
compatScore -=8;
stability -=10;
}

// 3. Structural Role Balance Check! (Cannot just stack 4-6 pure attack Gu!)
const roleCounts={};
const distinctRoles=new Set();
const modTagCounts={};
for (let i=0;i<allGus.length;i++) {
const pr=allProfs[i];
const r=pr?pr.combatRole :"core_strike";
roleCounts[r]=(roleCounts[r]||0) + 1;
distinctRoles.add(r);
const mTag=(allGus[i].killerTrait&&allGus[i].killerTrait.modifierTag)||"none";
modTagCounts[mTag]=(modTagCounts[mTag]||0) + 1;
}

const strikeCount=roleCounts.core_strike||0;
const nonStrikeCount=totalCount - strikeCount;
if (strikeCount>=3&&nonStrikeCount===0) {
hardBlockers.push(`❌ Quá tải Chủ Công (${strikeCount}/${totalCount} con đều là Cổ Công Kích thuần, thiếu Cổ Phụ Trợ / Dẫn Đường / Khuếch Đại / Hộ Thể)! Không thể khóa mạch Sát Chiêu.`);
} else if (strikeCount>=4&&nonStrikeCount<=1) {
stability -=26;
compatScore -=18;
warnings.push(`⚠️ Cấu trúc mất cân bằng (${strikeCount} Cổ Chủ Công chồng chéo) — hãy thay bớt bằng Cổ Dẫn Đường, Khống Chế, Thân Pháp hoặc Hộ Thể!`);
} else if (strikeCount>=3&&nonStrikeCount<2) {
stability -=12;
compatScore -=8;
warnings.push(`⚠️ Nhiều Cổ Chủ Công (${strikeCount} con) gây nghẽn mạch (-12% Ổn Định).`);
}

// Check duplicate modifierTag redundancy
for (const [tag,cnt] of Object.entries(modTagCounts)) {
if (tag!=="none"&&cnt>=3) {
stability -=10*(cnt - 2);
compatScore -=8*(cnt - 2);
warnings.push(`⚠️ Trùng lặp ${cnt} Cổ cùng hiệu ứng phụ trợ — hiệu quả bị suy giảm mạnh!`);
}
}

// Structure Resonance Bonus!
let structureName="Song Cổ Khởi Thức";
let structureMult=1.0;
const hasGuide=Boolean(roleCounts.guide);
const hasAmp=Boolean(roleCounts.amplifier);
const hasCtrlOrMob=Boolean(roleCounts.controller||roleCounts.mobility);
const hasSustain=Boolean(roleCounts.sustain);

if (totalCount>=5&&distinctRoles.size>=4&&severeUnmitigatedConflicts===0) {
structureName=totalCount===6?"👑 Lục Hợp Vô Thượng Trận" :"🌟 Ngũ Hành Đại Chu Thiên";
structureMult=totalCount===6?1.20 :1.16;
compatScore +=16;
stability +=12;
synergyNotes.push(`${structureName}: Phối hợp hoàn mỹ ${distinctRoles.size} vai trò (${totalCount} Cổ) → x${structureMult.toFixed(2)} Uy lực & +12% Ổn Định!`);
} else if (totalCount>=4&&distinctRoles.size>=3&&severeUnmitigatedConflicts===0) {
structureName="💎 Tứ Tượng Chu Thiên Trận";
structureMult=1.12;
compatScore +=11;
stability +=8;
synergyNotes.push(`${structureName}: ${distinctRoles.size} vai trò bổ trợ hoàn chỉnh → x1.12 Uy lực!`);
} else if (totalCount>=3&&distinctRoles.size>=3) {
structureName="✨ Tam Tài Liên Hoàn Thức";
structureMult=1.08;
compatScore +=8;
stability +=6;
synergyNotes.push(`${structureName}: 3 vai trò bổ trợ (Chủ Công + Phụ Trợ + Điều Hòa/Khống Chế) → x1.08 Uy lực!`);
} else if (distinctRoles.size>=2) {
structureName="🔹 Song Tuyệt Phối Hợp";
structureMult=1.03;
compatScore +=4;
stability +=3;
} else {
structureName="⚠️ Đơn Điều Trùng Lặp";
structureMult=0.88;
}
if (hasGuide&&totalCount>=3) {
stability +=8;
synergyNotes.push("👁️ Có Cổ Dẫn Đường / Điều Hòa làm trụ mạch (+8% Ổn Định).");
}
if (hasAmp&&hasCtrlOrMob) {
compatScore +=5;
synergyNotes.push("🔥 Kết hợp Khuếch Đại + Khống Chế/Thân Pháp (+5% Tương Thích).");
}
if (hasSustain&&allProfs.some(p=>p&&p.hpRecoilPct>=0.02)) {
stability +=6;
compatScore +=6;
synergyNotes.push("💚 Cổ Hộ Thể / Dưỡng Sinh trung hòa phản phệ Huyết Đạo (+6% Ổn Định & Tương Thích)!");
}

// 4. Rank Alignment Check! (Core Gu must be the anchor!)
const subRankFits=new Array(subs.length).fill(1.0);
for (let i=0;i<subs.length;i++) {
const sub=subs[i];
const diff=sub.rank - coreGu.rank;
const pr=subProfs[i];
const isPureSupport=Boolean(pr&&(pr.combatRole==="guide"||sub.id==="tuu_trung_gu"));
if (diff>=2) {
hardBlockers.push(`❌ Khách Át Chủ: Cổ phụ 【${sub.name} (${sub.rank}C)】 cao hơn Cổ cốt lõi 【${coreGu.name} (${coreGu.rank}C)】 từ ${diff} bậc! Hãy đưa 【${sub.name}】 lên làm Cổ Cốt Lõi.`);
subRankFits[i]=0.20;
} else if (diff===1) {
stability -=18;
compatScore -=12;
subRankFits[i]=0.52;
warnings.push(`⚠️ Cổ phụ 【${sub.name} (${sub.rank}C)】 cao hơn Cổ cốt lõi 1 bậc — dễ gây lệch mạch (-18% Ổn Định). Nên đổi làm Cổ Cốt Lõi!`);
} else if (diff===0) {
subRankFits[i]=1.00;
compatScore +=3;
stability +=2;
} else if (diff=== -1) {
subRankFits[i]=0.80;
} else if (diff=== -2) {
subRankFits[i]=isPureSupport?0.72 :0.55;
if (!isPureSupport) stability -=5;
} else {
// diff <= -3
subRankFits[i]=isPureSupport?0.60 :0.32;
if (!isPureSupport) {
stability -=12;
compatScore -=6;
warnings.push(`⚠️ Cổ phụ 【${sub.name} (${sub.rank}C)】 thấp hơn Cổ cốt lõi ${Math.abs(diff)} bậc — khó theo kịp áp suất chân nguyên (-12% Ổn Định).`);
}
}
}

// 5. Final Score & Validity
const finalCompat=Math.max(0,Math.min(100,Math.round(compatScore)));
const finalStab=Math.max(0,Math.min(100,Math.round(stability)));
const legacySafe=Boolean(opts&&opts.legacyRecalc);
if (!legacySafe&&finalStab<45) {
hardBlockers.push(`❌ Độ Ổn Định mạch quá thấp (${finalStab}% < 45%) — thúc giục sẽ lập tức vỡ trận! Hãy thay Cổ đồng hệ/tương sinh, cân bằng vai trò hoặc thêm Cổ Trí Đạo/Trinh Sát.`);
}
const isValid=legacySafe?true :(hardBlockers.length===0&&finalStab>=45&&finalCompat>=45);
const effScore=legacySafe?Math.max(55,Math.round((finalCompat*0.6 + finalStab*0.4))) :Math.round((finalCompat*0.6 + finalStab*0.4));
const tier=_getCompatTier(effScore,isValid);

// 6. NON-LINEAR SYNERGY-WEIGHTED DAMAGE & STATS CALCULATION!
const moveRank=coreGu.rank;
const coreTrait=coreGu.killerTrait||{deliveryType:"crescent_barrage",modifierTag:"moon_slash",modifierDesc:"Tăng cường uy lực công kích"};
const modifiers=[coreTrait.modifierTag];
const traitDescriptions=[`[Cốt lõi • ${G?G.formatGuNameWithRank(coreGu) :coreGu.name}]: ${coreTrait.modifierDesc}`];

// Base power starts from Core Gu (weighted by Core Gu's own power)
let weightedPower=coreGu.power*0.95;
let rawEssenceSum=coreGu.essenceCost;
let shieldAmount=coreGu.shieldAmount?Math.round(coreGu.shieldAmount*1.12) :0;
let healAmount=coreGu.castType==="heal"?Math.round(coreGu.power*1.10) :0;
let speedBoost=coreGu.speedBoost||0;
let lifesteal=coreGu.lifesteal||0;
let essenceDiscount=1.0;

// Inherit combat profile traits & drawbacks from component Gu worms
let extraCrit=(coreProf?coreProf.critAdd :0) + (tier.critBonus||0);
let extraArmorPen=(coreProf?coreProf.armorPenPct :0) + (tier.armorPenBonus||0);
let extraPoise=(coreProf?coreProf.poiseBonus :0);
let hpRecoilPct=(coreProf?coreProf.hpRecoilPct :0);
let mentalCost=(coreProf?coreProf.mentalCost :0);

const seenRoleCount={};
if (coreProf) seenRoleCount[coreProf.combatRole]=1;

for (let i=0;i<subs.length;i++) {
const sub=subs[i];
const subProf=subProfs[i];
const subRole=subProf?subProf.combatRole :"core_strike";
const subTrait=sub.killerTrait||{modifierTag:"power_boost",modifierDesc:"Gia tăng uy năng"};
if (!modifiers.includes(subTrait.modifierTag)) modifiers.push(subTrait.modifierTag);

seenRoleCount[subRole]=(seenRoleCount[subRole]||0) + 1;
const roleOrder=seenRoleCount[subRole];

// Role complementarity weight (stacking redundant roles drops sharply!)
const baseRoleW={
amplifier:0.34,
controller:0.28,
guide:0.26,
mobility:0.25,
sustain:0.24,
core_strike:0.22
}[subRole]||0.25;
const dimFactor=roleOrder===1?1.0 :(roleOrder===2?0.68 :(roleOrder===3?0.40 :0.24));
const linkW=subLinkWeights[i]||0.75;
const rankW=subRankFits[i]||0.75;

const subContribution=Math.round(sub.power*baseRoleW*dimFactor*linkW*rankW);
weightedPower +=subContribution;

// Essence cost scaling
if (moveRank>=6) {
if (sub.rank<=5) rawEssenceSum +=0.015;
else {
const subScale=sub.rank<moveRank?Math.pow(0.40,moveRank - sub.rank) :1.0;
rawEssenceSum +=sub.essenceCost*0.32*subScale;
}
} else {
rawEssenceSum +=sub.essenceCost*0.52;
}

if (sub.shieldAmount) shieldAmount +=Math.round(sub.shieldAmount*rankW*0.78);
if (sub.castType==="heal") healAmount +=Math.round(sub.power*rankW*0.75);
if (sub.speedBoost) speedBoost=Math.max(speedBoost,Number((sub.speedBoost*0.95).toFixed(2)));
if (sub.lifesteal) lifesteal=Math.min(0.45,lifesteal + sub.lifesteal*0.65);
if (subTrait.modifierTag==="essence_saver") essenceDiscount*=0.74;

if (subProf) {
extraCrit +=subProf.critAdd*0.32*linkW;
extraArmorPen +=subProf.armorPenPct*0.30*linkW;
extraPoise +=Math.round(subProf.poiseBonus*0.35);
hpRecoilPct +=subProf.hpRecoilPct*0.45;
mentalCost +=Math.round(subProf.mentalCost*0.45);
}

const pctEff=Math.round(baseRoleW*dimFactor*linkW*rankW*100);
traitDescriptions.push(
`[Phụ ${i + 1} • ${G?G.formatGuNameWithRank(sub) :sub.name}]: ${subTrait.modifierDesc} (+${subContribution} lực • Hiệu suất ${pctEff}%)`
);
}

// Sustain role reduces blood recoil by 45%
if (hasSustain&&hpRecoilPct>0) hpRecoilPct*=0.55;

const totalMult=Math.max(0.55,tier.dmgMult*structureMult);
const finalPower=Math.max(20,Math.round(weightedPower*totalMult));
const finalEssenceCost=moveRank>=6
?Math.max(0.12,Number((rawEssenceSum*essenceDiscount*tier.costMult).toFixed(2)))
:Math.max(1,Math.round(rawEssenceSum*essenceDiscount*tier.costMult));
const cooldown=Number(Math.max(2.6,(3.8 + Math.min(5,moveRank)*0.38 + subs.length*0.32)*tier.cdMult).toFixed(1));

const baseProjCount=Math.min(12,1 + moveRank + (modifiers.includes("moon_slash")?2 :0) + (totalCount>=5?2 :0));
const baseAoeRadius=Math.round((coreGu.radius||65) + moveRank*15 + subs.length*14);
const phantomIconsByRank={1:"🐗",2:"🐻",3:"🐯",4:"🦣",5:"🐉",6:"🐉",7:"👥",8:"🐉",9:"🐉"};

return {
valid:isValid,
compatibilityScore:effScore,
rawCompat:finalCompat,
stabilityPct:finalStab,
tier:tier,
structureName:structureName,
structureMult:structureMult,
totalSynergyMult:Number(totalMult.toFixed(2)),
hardBlockers,
warnings,
synergyNotes,
pairBreakdown,
moveRank,
finalPower,
finalEssenceCost,
cooldown,
backlashDelta:tier.backlashDelta||0,
critBonus:Number(Math.min(0.42,extraCrit).toFixed(3)),
armorPenPct:Number(Math.min(0.50,extraArmorPen).toFixed(3)),
poiseBonus:Math.min(35,extraPoise),
hpRecoilPct:Number(Math.min(0.08,hpRecoilPct).toFixed(3)),
mentalCost:Math.min(45,Math.round(mentalCost)),
traitSummaryText:traitDescriptions.join(" | "),
combatProfile:{
deliveryType:coreTrait.deliveryType,
moveRank:moveRank,
primaryColor:coreGu.projectileColor||coreGu.visualColor||"#7ef7f0",
secondaryColor:(subs[0]&&(subs[0].projectileColor||subs[0].visualColor))||"#e2bf75",
projectileCount:baseProjCount,
projectileSpeed:(coreGu.projectileSpeed||450) + (modifiers.includes("swift_step")?95 :0),
range:(coreGu.range||310) + moveRank*24 + (hasGuide?45 :0),
aoeRadius:baseAoeRadius,
phantomIcon:phantomIconsByRank[moveRank]||"🐯",
phantomCount:Math.min(6,Math.max(1,Math.floor((moveRank + 1) / 2) + (totalCount>=5?1 :0))),
modifiers:modifiers,
speedBoost:speedBoost,
boostDuration:5 + Math.min(6,moveRank),
shieldAmount:Math.round(shieldAmount*Math.max(0.85,tier.dmgMult*0.9)),
healAmount:Math.round(healAmount*Math.max(0.85,tier.dmgMult*0.9)),
lifesteal:Number(lifesteal.toFixed(2)),
critBonus:Number(Math.min(0.42,extraCrit).toFixed(3)),
armorPenPct:Number(Math.min(0.50,extraArmorPen).toFixed(3)),
poiseBonus:Math.min(35,extraPoise),
hpRecoilPct:Number(Math.min(0.08,hpRecoilPct).toFixed(3)),
mentalCost:Math.min(45,Math.round(mentalCost)),
backlashDelta:tier.backlashDelta||0,
compatibilityScore:effScore,
compatibilityTierName:tier.name,
structureName:structureName
}
};
}

// Smart Helper: given a Core Gu (or none), greedily picks the best compatible 3..6 Gu combination owned & free!
function suggestBestComposition(guSystem,preferredCoreId,player) {
if (!guSystem||typeof guSystem.getRefinedGuList!=="function") return null;
const freeGus=guSystem.getRefinedGuList().filter(g=>guSystem.hasFreeGuForKillerMove(g.id));
if (freeGus.length<2) return null;

let core=preferredCoreId?freeGus.find(g=>g.id===preferredCoreId) :null;
if (!core) {
core=[...freeGus].sort((a,b)=>(b.rank - a.rank)||(b.power - a.power))[0];
}
const pool=freeGus.filter(g=>g.id!==core.id&&g.rank<=core.rank);
if (pool.length===0) return null;

const chosen=[];
let bestEval=null;
for (let step=0;step<MAX_KILLER_GUS - 1;step++) {
let bestCand=null;
let bestScore=bestEval?(bestEval.valid?(bestEval.finalPower*(0.7 + bestEval.compatibilityScore / 120)) : -1) : -1;
for (const cand of pool) {
if (chosen.includes(cand)) continue;
const trial=evaluateComposition(core,[...chosen,cand],player);
if (!trial.valid) continue;
const metric=trial.finalPower*(0.7 + trial.compatibilityScore / 120);
if (metric>bestScore) {
bestScore=metric;
bestCand=cand;
bestEval=trial;
}
}
if (!bestCand) break;
chosen.push(bestCand);
}
if (chosen.length===0) {
// Fallback: try 1 single valid partner
for (const cand of pool) {
const trial=evaluateComposition(core,[cand],player);
if (trial.valid) {chosen.push(cand);bestEval=trial;break;}
}
}
if (chosen.length===0) return null;
return {coreId:core.id,subIds:chosen.map(g=>g.id),evalRes:bestEval};
}

global.VanCoKillerMoveArchitect={
MAX_KILLER_GUS,
COMPAT_TIERS,
evaluateComposition,
suggestBestComposition
};
})(window);

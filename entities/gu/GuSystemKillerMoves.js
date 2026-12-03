(function (global) {
"use strict";
const GuSystem=global.GuSystem;
const {RANK_NAMES,RANK_POWER_MULTIPLIERS,RANK_ESSENCE_COST_BASE,REALM_CATEGORY_LABELS,WILD_REFINE_CONFIG,GU_DATABASE,LEGACY_GU_ALIASES,REFINEMENT_RECIPES,REFINEMENT_TECHNIQUES,REFINEMENT_CATALYSTS,REFINEMENT_MASTERY_TIERS,MATERIAL_SYNTHESIS_RECIPES,PRESET_KILLER_MOVES}=GuSystem._INTERNAL;
Object.assign(GuSystem.prototype,{
_getKillerMoveSignature(requiredGuIds) {
if (!Array.isArray(requiredGuIds)||requiredGuIds.length===0) return "";
const resolved=requiredGuIds
.map(id=>{
const s=String(id||"").trim();
if (!s) return "";
return LEGACY_GU_ALIASES[s]?LEGACY_GU_ALIASES[s].id :s;
})
.filter(Boolean);
if (resolved.length===0) return "";
const core=resolved[0];
const subs=resolved.slice(1).sort();
return `${core}|${subs.join(",")}`;
},
_makeShortKillerMoveId(requiredGuIds) {
const sig=this._getKillerMoveSignature(requiredGuIds);
let h=0x811c9dc5;
for (let i=0;i<sig.length;i++) {
h ^=sig.charCodeAt(i);
h=Math.imul(h,0x01000193);
}
const hex=(h>>>0).toString(16).padStart(8,"0");
const coreRaw=(Array.isArray(requiredGuIds)&&requiredGuIds[0])?String(requiredGuIds[0]) :"gu";
const coreShort=coreRaw.replace(/[^a-zA-Z0-9_]/g,"").slice(0,24)||"gu";
return `km_c_${coreShort}_${hex}`;
},
autoEquipBestLoadout(player) {
const lockMap=this.getGuLockMap();
const refined=this.ownedGuList.filter(g=>g.isRefined&& !lockMap.has(g.instanceId));
if (refined.length===0) {
return {success:false,message:"Chưa có Cổ Trùng nào đã luyện hóa để tự động lắp!"};
}
const scoreGu=(g)=>{
const amp=player?player.calculateDaoAmplification(g.path,[]).multiplier :1.0;
return g.rank*10000 + Math.round((g.power||10)*amp);
};
const sorted=[...refined].sort((a,b)=>scoreGu(b) - scoreGu(a));
const chosen=[];
const pickedIds=new Set();
const bestDef=sorted.find(g=>g.type==="defensive");
const bestHeal=sorted.find(g=>g.castType==="heal");
if (bestDef) {chosen.push(bestDef);pickedIds.add(bestDef.instanceId);}
if (bestHeal&& !pickedIds.has(bestHeal.instanceId)) {chosen.push(bestHeal);pickedIds.add(bestHeal.instanceId);}
for (const g of sorted) {
if (chosen.length>=8) break;
if (pickedIds.has(g.instanceId)) continue;
chosen.push(g);
pickedIds.add(g.instanceId);
}
chosen.sort((a,b)=>{
const aSup=(a.type==="defensive"||a.castType==="heal")?1 :0;
const bSup=(b.type==="defensive"||b.castType==="heal")?1 :0;
if (aSup!==bSup) return aSup - bSup;
return scoreGu(b) - scoreGu(a);
});
this.equippedGuSlots=[null,null,null,null,null,null,null,null];
for (const g of this.ownedGuList) g.equippedSlot=null;
chosen.forEach((g,idx)=>{
this.equippedGuSlots[idx]=g.instanceId;
g.equippedSlot=idx;
});
if (global.vanCoTienDoGame&&global.vanCoTienDoGame.player&&typeof global.vanCoTienDoGame.player.recalculateStats==="function") {
global.vanCoTienDoGame.player.recalculateStats();
}
return {
success:true,
message:`⚔️ Đã tự động lắp ${chosen.length} Cổ Trùng mạnh nhất vào 8 Ô Xuất Chiến (kèm ưu tiên Phòng Ngự & Trị Liệu)!`
};
},
_getHighestOwnedGuOrTemplate(templateId) {
let resolvedId=templateId;
if (!GU_DATABASE[resolvedId]&&LEGACY_GU_ALIASES[resolvedId]) {
resolvedId=LEGACY_GU_ALIASES[resolvedId].id;
}
const ownedMatches=this.ownedGuList
.filter(g=>g.id===resolvedId&&g.isRefined)
.sort((a,b)=>b.rank - a.rank);
if (ownedMatches.length>0) {
this._syncGuInstanceStats(ownedMatches[0]);
return ownedMatches[0];
}
const tpl=GU_DATABASE[resolvedId];
if (!tpl) return null;
const stats=GuSystem.computeStatsForRank(tpl,tpl.defaultRank||tpl.minRank||1);
return {
...tpl,
rank:stats.rank,
power:stats.power,
shieldAmount:stats.shieldAmount,
essenceCost:stats.essenceCost,
range:stats.range,
radius:stats.radius
};
},
_buildDynamicKillerMoveProfile(coreGu,subGus,player=null,opts={}) {
const A=global.VanCoKillerMoveArchitect;
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player)||null;
if (A&&typeof A.evaluateComposition==="function") {
return A.evaluateComposition(coreGu,subGus,plRef,opts);
}
return {
valid:true,
moveRank:coreGu.rank,
finalPower:Math.max(20,Math.round(coreGu.power*1.4)),
finalEssenceCost:coreGu.essenceCost,
cooldown:4.5,
compatibilityScore:65,
stabilityPct:65,
tier:{id:"stable",name:"🔹 Hài Hòa",color:"#7ef7c4"},
structureName:"Song Cổ Khởi Thức",
structureMult:1.0,
totalSynergyMult:1.0,
traitSummaryText:"",
combatProfile:{
deliveryType:(coreGu.killerTrait&&coreGu.killerTrait.deliveryType)||"crescent_barrage",
moveRank:coreGu.rank,
primaryColor:coreGu.projectileColor||coreGu.visualColor||"#7ef7f0",
secondaryColor:"#e2bf75",
projectileCount:2 + coreGu.rank,
projectileSpeed:480,
range:340,
aoeRadius:90,
phantomIcon:"🐯",
phantomCount:1,
modifiers:[],
speedBoost:0,
boostDuration:6,
shieldAmount:0,
healAmount:0,
lifesteal:0
}
};
},
_recalculateSavedKillerMoves(player=null) {
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player)||null;
for (const move of this.savedKillerMoves) {
if (!Array.isArray(move.requiredGuIds)||move.requiredGuIds.length===0) continue;
const coreGu=this._getHighestOwnedGuOrTemplate(move.requiredGuIds[0]);
const subGus=move.requiredGuIds.slice(1,6).map(id=>this._getHighestOwnedGuOrTemplate(id)).filter(Boolean);
if (!coreGu||subGus.length===0) continue;
const built=this._buildDynamicKillerMoveProfile(coreGu,subGus,plRef,{legacyRecalc:true});
move.moveRank=built.moveRank;
move.isImmortal=built.moveRank>=6;
move.power=built.finalPower;
move.essenceCost=built.finalEssenceCost;
move.cooldown=built.cooldown;
move.combatProfile=built.combatProfile;
move.compatibilityScore=built.compatibilityScore;
move.stabilityPct=built.stabilityPct;
move.compatibilityTier=built.tier?built.tier.name :"Hài Hòa";
move.compatibilityColor=built.tier?built.tier.color :"#7ef7c4";
move.structureName=built.structureName||"Song Cổ Khởi Thức";
move.totalSynergyMult=built.totalSynergyMult||1.0;
move.typeLabel=`${built.moveRank>=6?"Tiên Đạo" :"Phàm Đạo"} Sát Chiêu (${GuSystem.getRankName(built.moveRank)} - ${coreGu.path})`;
if (!Number.isFinite(Number(move.masteryExp))) move.masteryExp=0;
if (!Number.isFinite(Number(move.castCount))) move.castCount=0;
}
},
_normalizeKillerSubArgs(subOrSub1,maybeSub2,maybePlayer) {
// Supports BOTH new signature (coreId, [sub1..sub5], player, customName) AND legacy (coreId, sub1, sub2, player)
if (Array.isArray(subOrSub1)) {
return {
subIds:subOrSub1.filter(Boolean).slice(0,5),
player:maybeSub2||null,
customName:typeof maybePlayer==="string"?maybePlayer :""
};
}
return {
subIds:[subOrSub1,maybeSub2].filter(Boolean),
player:maybePlayer||null,
customName:""
};
},
previewKillerMoveDeduction(coreId,subOrSub1,maybeSub2,maybePlayer) {
const norm=this._normalizeKillerSubArgs(subOrSub1,maybeSub2,maybePlayer);
const chosenIds=[coreId,...norm.subIds].filter(Boolean);
const uniqueIds=[...new Set(chosenIds)].slice(0,6);
if (!coreId||uniqueIds.length<2) {
return {
valid:false,
name:"---",
typeLabel:"---",
essenceCost:0,
compatibilityScore:0,
stabilityPct:0,
tier:{id:"broken",name:"Chưa Đủ Cổ Trùng",color:"#9e988c"},
structureName:"Cần ít nhất 2 Cổ (1 Cốt Lõi + 1–5 Phụ Trợ)",
hardBlockers:["Cần chọn ít nhất 1 Cổ Cốt Lõi và 1 Cổ Phụ Trợ khác nhau (tối đa 6 Cổ Trùng) để bắt đầu thôi diễn."],
warnings:[],
synergyNotes:[],
pairBreakdown:[],
description:"Cần chọn ít nhất 1 Cổ Cốt Lõi và 1 Cổ Phụ Trợ khác nhau (tối đa 6 Cổ Trùng) để cấu thành Sát Chiêu."
};
}
for (const uid of uniqueIds) {
if (!this.hasFreeGuForKillerMove(uid)) {
const hLock=this.getHouseLockForTemplate(uid);
const tpl=GU_DATABASE[uid];
const lockMsg=hLock
?`[${tpl?tpl.name :uid}] đang nằm trong ${hLock.label} — không thể dùng cho Sát Chiêu! Hãy Tháo Dỡ Tiên Cổ Ốc (hoặc kiếm thêm bản sao khác).`
:`Chưa sở hữu bản sao trống của [${tpl?tpl.name :uid}] để thôi diễn Sát Chiêu.`;
return {
valid:false,
lockedInHouse:true,
name:"🔒 Cổ Đang Nằm Trong Tiên Cổ Ốc!",
typeLabel:"Không Thể Dùng Hợp Sát Chiêu",
essenceCost:0,
compatibilityScore:0,
stabilityPct:0,
tier:{id:"broken",name:"🔒 Bị Khóa Trong Cổ Ốc",color:"#ff9f43"},
structureName:"Không khả dụng",
hardBlockers:[lockMsg],
warnings:[],
synergyNotes:[],
pairBreakdown:[],
description:lockMsg
};
}
}
const coreGu=this._getHighestOwnedGuOrTemplate(uniqueIds[0]);
const subGus=uniqueIds.slice(1).map(id=>this._getHighestOwnedGuOrTemplate(id)).filter(Boolean);
if (!coreGu||subGus.length===0) {
return {valid:false,hardBlockers:["Dữ liệu cổ trùng không hợp lệ."],warnings:[],synergyNotes:[],pairBreakdown:[],description:"Dữ liệu cổ trùng không hợp lệ."};
}
const built=this._buildDynamicKillerMoveProfile(coreGu,subGus,norm.player);
const isImmortalMove=built.moveRank>=6;
const rankLabel=`${GuSystem.getRankName(built.moveRank)} ${isImmortalMove?"Tiên Đạo" :"Phàm Đạo"}`;
const cleanCustom=String(norm.customName||"").replace(/[\x00-\x1F\x7F<>]/g,"").trim().slice(0,42);
const autoSubShort=subGus.slice(0,2).map(s=>s.name.replace(" Cổ","")).join(" ") + (subGus.length>2?` +${subGus.length - 2} Cổ` :"");
const moveName=cleanCustom||`${coreGu.name.replace(" Cổ","")} • ${autoSubShort} Sát`;
const fullDesc=built.valid
?`[${rankLabel} | ${uniqueIds.length} Cổ | ${built.structureName} | Tương thích ${built.compatibilityScore}% (x${built.totalSynergyMult}) | Uy lực: ${built.finalPower} | CD: ${built.cooldown}s] ${built.traitSummaryText}`
:(built.hardBlockers&&built.hardBlockers[0])||"Tổ hợp Cổ Trùng không thể cấu thành Sát Chiêu!";

const customData=built.valid?{
id:this._makeShortKillerMoveId(uniqueIds),
masteryExp:0,
castCount:0,
name:moveName,
icon:isImmortalMove?"🌟" :coreGu.icon,
moveRank:built.moveRank,
path:coreGu.path,
type:coreGu.type,
typeLabel:`${rankLabel} Sát Chiêu (${coreGu.path})`,
requiredGuIds:uniqueIds,
essenceCost:built.finalEssenceCost,
cooldown:built.cooldown,
power:built.finalPower,
isImmortal:isImmortalMove,
compatibilityScore:built.compatibilityScore,
stabilityPct:built.stabilityPct,
compatibilityTier:built.tier.name,
compatibilityColor:built.tier.color,
structureName:built.structureName,
totalSynergyMult:built.totalSynergyMult,
combatProfile:built.combatProfile,
description:fullDesc
} :null;

return {
valid:built.valid,
isPreset:false,
customData:customData,
name:built.valid?`${moveName} (${GuSystem.getRankName(built.moveRank)})` :"❌ Thôi Diễn Bất Thành!",
typeLabel:built.valid?`${rankLabel} Sát Chiêu • ${uniqueIds.length} Cổ (${built.structureName})` :(built.tier?built.tier.name :"Tổ hợp Bất Tương Thích"),
isImmortal:isImmortalMove,
moveRank:built.moveRank,
power:built.finalPower,
cooldown:built.cooldown,
essenceCost:built.finalEssenceCost,
compatibilityScore:built.compatibilityScore,
stabilityPct:built.stabilityPct,
tier:built.tier,
structureName:built.structureName,
structureMult:built.structureMult,
totalSynergyMult:built.totalSynergyMult,
critBonus:built.critBonus,
armorPenPct:built.armorPenPct,
hpRecoilPct:built.hpRecoilPct,
mentalCost:built.mentalCost,
hardBlockers:built.hardBlockers||[],
warnings:built.warnings||[],
synergyNotes:built.synergyNotes||[],
pairBreakdown:built.pairBreakdown||[],
description:fullDesc
};
},
deduceAndSaveKillerMove(coreId,subOrSub1,maybeSub2,maybePlayer) {
const norm=this._normalizeKillerSubArgs(subOrSub1,maybeSub2,maybePlayer);
const player=norm.player;
const preview=this.previewKillerMoveDeduction(coreId,norm.subIds,player,norm.customName);
if (!coreId||norm.subIds.length===0) {
return {
success:false,
message:"Hãy chọn ít nhất 1 Cổ Cốt Lõi và 1 Cổ Phụ Trợ (tối đa 6 Cổ Trùng) để thôi diễn Sát Chiêu!"
};
}
if (preview&&preview.lockedInHouse) {
return {
success:false,
message:preview.description||"🔒 Cổ Trùng đang nằm trong Tiên Cổ Ốc, không thể dùng hợp Sát Chiêu!"
};
}
const deduceMentalCost=16 + norm.subIds.length*4; // 20..36 Mental depending on 2..6 Gu complexity!
if (player&&player.mental<deduceMentalCost) {
return {
success:false,
message:`Tinh thần lực không đủ (cần ${deduceMentalCost}🧠 để thôi diễn Sát Chiêu ${norm.subIds.length + 1} Cổ)!`
};
}
if (player) {
player.mental=Math.max(0,player.mental - deduceMentalCost);
}
if (!preview.valid|| !preview.customData) {
const reason=(preview.hardBlockers&&preview.hardBlockers[0])||"Các cổ trùng bài xích hoặc mất cân bằng cấu trúc!";
if (player&&player.hp>10) {
const recoil=Math.max(5,Math.round(player.maxHp*0.04));
player.hp=Math.max(1,player.hp - recoil);
}
return {
success:false,
message:`💥 Thôi diễn thất bại (-${deduceMentalCost}🧠 & phản phệ nhẹ)! ${reason}`
};
}
const moveObj=JSON.parse(JSON.stringify(preview.customData));
const lockMap=this.getGuLockMap();
for (const reqId of (moveObj.requiredGuIds||[])) {
const freeCopy=this.ownedGuList.find(g=>{
if (g.id!==reqId|| !g.isRefined) return false;
const lk=lockMap.get(g.instanceId);
return !lk||lk.source!=="gu_house";
});
if (!freeCopy) {
const tpl=GU_DATABASE[reqId];
return {
success:false,
message:`🔒 [${tpl?tpl.name :reqId}] đang nằm trong Tiên Cổ Ốc nên không thể dùng hợp Sát Chiêu! Hãy Tháo Dỡ Cổ Ốc trước.`
};
}
}
const newSig=this._getKillerMoveSignature(moveObj.requiredGuIds);
const existingIdx=this.savedKillerMoves.findIndex(m=>m&&(m.id===moveObj.id||(newSig&&this._getKillerMoveSignature(m.requiredGuIds)===newSig)));
if (existingIdx!== -1) {
const prevMove=this.savedKillerMoves[existingIdx];
moveObj.id=prevMove.id;
moveObj.masteryExp=prevMove.masteryExp||0;
moveObj.castCount=prevMove.castCount||0;
if (Array.isArray(prevMove.lockedGuInstanceIds)) moveObj.lockedGuInstanceIds=[...prevMove.lockedGuInstanceIds];
this.savedKillerMoves[existingIdx]=moveObj;
const removed=this.enforceExclusiveGuLocks();
if (player&&typeof player.recalculateStats==="function") player.recalculateStats();
const remNote=removed.length>0?` (Đã rút ${removed.join(", ")} khỏi Ô 1–8 vào Sát Chiêu)` :"";
return {
success:true,
move:moveObj,
message:`⚡ Đã cập nhật Sát Chiêu 【${moveObj.name}】 (${moveObj.requiredGuIds.length} Cổ • ${moveObj.compatibilityTier} ${moveObj.compatibilityScore}% • Uy lực: ${moveObj.power})!${remNote}`
};
}
// Ensure unique ID even in extreme edge cases
if (this.savedKillerMoves.some(m=>m&&m.id===moveObj.id)) {
moveObj.id=`${moveObj.id}_${this.savedKillerMoves.length + 1}`;
}
this.savedKillerMoves.push(moveObj);
if (player) {
const _kmR=Math.max(1,moveObj.moveRank||1);
const _nBonus=Math.max(1,moveObj.requiredGuIds.length - 1);
player.addDaoMarks("Trí Đạo",3 + _nBonus);
if (typeof player.addPathAttainmentExp==="function") {
if (moveObj.path) player.addPathAttainmentExp(moveObj.path,10*_kmR + _nBonus*4);
player.addPathAttainmentExp("Trí Đạo",6*_kmR + _nBonus*3);
}
}
if (!this.equippedKillerSlots.includes(moveObj.id)) {
const emptyKSlot=this.equippedKillerSlots.findIndex(s=>s===null);
if (emptyKSlot!== -1) {
this.equippedKillerSlots[emptyKSlot]=moveObj.id;
}
}
const removed=this.enforceExclusiveGuLocks();
if (player&&typeof player.recalculateStats==="function") player.recalculateStats();
const remNote=removed.length>0?` • Đã rút [${removed.join(", ")}] khỏi Ô 1–8 vì đã hợp vào Sát Chiêu!` :"";
return {
success:true,
move:moveObj,
message:`⚡ Thôi diễn thành công 【${moveObj.name} (${GuSystem.getRankName(moveObj.moveRank)})】 (${moveObj.requiredGuIds.length} Cổ • ${moveObj.compatibilityTier} ${moveObj.compatibilityScore}% • Hệ số x${moveObj.totalSynergyMult} • Uy lực: ${moveObj.power})!${remNote}`
};
},
addKillerMoveMasteryExp(moveId,gain=12,countCast=false) {
const move=this.savedKillerMoves.find(m=>m&&m.id===moveId);
if (!move) return null;
const M=global.VanCoDaoMatrix;
const prevExp=Math.max(0,Math.floor(Number(move.masteryExp)||0));
const prevInfo=M?M.getKillerMoveMasteryInfo(prevExp) :null;
move.masteryExp=prevExp + Math.max(1,Math.round(Number(gain)||0));
if (countCast) move.castCount=(Math.floor(Number(move.castCount)||0)) + 1;
const nextInfo=M?M.getKillerMoveMasteryInfo(move.masteryExp) :null;
const tierUp=Boolean(prevInfo&&nextInfo&&nextInfo.tier>prevInfo.tier);
return {move,prevInfo,nextInfo,tierUp};
},
getSavedKillerMoves() {
this._recalculateSavedKillerMoves();
return this.savedKillerMoves;
},
equipKillerMoveToSlot(moveId,kSlotIdx) {
if (kSlotIdx<0||kSlotIdx>3) {
return {success:false,message:"Ô Sát Chiêu không hợp lệ."};
}
const move=this.savedKillerMoves.find(m=>m.id===moveId);
if (!move) {
return {success:false,message:"Không tìm thấy Sát Chiêu này."};
}
const valRes=this.validateKillerMoveComponents(move);
if (!valRes.valid) return {success:false,message:valRes.reason};
for (let i=0;i<4;i++) {
if (i!==kSlotIdx&&this.equippedKillerSlots[i]===move.id) {
this.equippedKillerSlots[i]=null;
}
}
this.equippedKillerSlots[kSlotIdx]=move.id;
const removed=this.enforceExclusiveGuLocks();
const remNote=removed.length>0?` (Đã rút ${removed.join(", ")} khỏi Ô 1–8)` :"";
const keys=["Z","X","C","V"];
return {
success:true,
message:`Đã gán Sát Chiêu [${move.name} (${GuSystem.getRankName(move.moveRank)})] vào phím [${keys[kSlotIdx]}].${remNote}`
};
},
getEquippedKillerMoveAt(kSlotIdx) {
const moveId=this.equippedKillerSlots[kSlotIdx];
if (!moveId) return null;
return this.savedKillerMoves.find(m=>m.id===moveId)||null;
},
validateKillerMoveComponents(move) {
if (!move|| !Array.isArray(move.requiredGuIds)||move.requiredGuIds.length===0) {
return {valid:false,code:"corrupt",shortToast:"⚠️ Sát Chiêu Bị Lỗi!",reason:"Dữ liệu Sát Chiêu bị lỗi."};
}
const lockMap=this.getGuLockMap();
const isFed=(g)=>Boolean(GuSystem.isNoFoodGu(g)||(g.hunger===undefined||g.hunger>0));
for (const reqGuId of move.requiredGuIds) {
const resolvedId=LEGACY_GU_ALIASES[reqGuId]?LEGACY_GU_ALIASES[reqGuId].id :reqGuId;
const cands=this.ownedGuList
.filter(g=>{
if (!g||g.id!==resolvedId|| !g.isRefined) return false;
const lk=lockMap.get(g.instanceId);
return !lk||lk.source!=="gu_house";
})
.sort((a,b)=>{
const aFed=isFed(a)?1 :0;
const bFed=isFed(b)?1 :0;
if (aFed!==bFed) return bFed - aFed;
return (b.rank - a.rank)||(b.power - a.power);
});
const owned=cands[0]||null;
if (!owned) {
const tpl=GU_DATABASE[resolvedId];
const guName=tpl?tpl.name :reqGuId;
const inHouse=this.ownedGuList.find(g=>g&&g.id===resolvedId&&g.isRefined&&lockMap.get(g.instanceId)&&lockMap.get(g.instanceId).source==="gu_house");
if (inHouse) {
const lk=lockMap.get(inHouse.instanceId);
return {
valid:false,
code:"in_house",
shortToast:`🔒 ${guName} Đang Trong Cổ Ốc!`,
reason:`🔒 [${guName}] đang nằm trong ${lk.label}, không thể vận hành Sát Chiêu [${move.name}]!`
};
}
const unrefined=this.ownedGuList.find(g=>g&&g.id===resolvedId&& !g.isRefined);
if (unrefined) {
return {
valid:false,
code:"unrefined",
shortToast:`⚠️ ${guName} Chưa Luyện Hóa!`,
reason:`[${guName}] vẫn là Cổ Hoang Dã chưa luyện hóa 100%! Hãy luyện hóa trước khi dùng Sát Chiêu [${move.name}].`
};
}
return {
valid:false,
code:"missing",
shortToast:`⚠️ Thiếu Cổ: ${guName}!`,
reason:`Thiếu cổ trùng thành phần [${guName}] trong Kho Cổ! Sát chiêu [${move.name}] không thể vận hành.`
};
}
if (!isFed(owned)) {
return {
valid:false,
code:"hungry",
shortToast:`🍖 ${owned.name} Đói 0%!`,
reason:`Cổ trùng thành phần [${GuSystem.formatGuNameWithRank(owned)}] đang đói kiệt sức (0%)! Hãy bấm Cho Ăn trước.`
};
}
}
return {valid:true};
}
});

})(window);

(function (global) {
"use strict";

const MAX_INHERITED_TRAITS=2;

const TRAIT_CATALOG={
swift_wind:{
id:"swift_wind",
name:"Tật Phong Truy Ảnh",
icon:"💨",
color:"#6ce6b8",
paths:["Phong Đạo","Không Gian Đạo"],
mods:{speedMult:0.24,rangeMult:0.18},
desc:"+24% tốc độ bay đạn & +18% tầm thi triển"
},
blood_siphon:{
id:"blood_siphon",
name:"Huyết Thực Hấp Tinh",
icon:"🩸",
color:"#ff5e6c",
paths:["Huyết Đạo","Mộc Đạo"],
mods:{lifestealAdd:0.12,powerMult:0.06},
desc:"+12% Hút Máu trực tiếp & +6% uy lực"
},
time_haste:{
id:"time_haste",
name:"Quang Âm Tốc Phóng",
icon:"⏳",
color:"#7ef7f0",
paths:["Thời Gian Đạo","Trí Đạo"],
mods:{cdRed:0.18,powerMult:0.05},
desc:"-18% Thời gian hồi chiêu & +5% uy lực"
},
armor_pierce:{
id:"armor_pierce",
name:"Phá Giáp Xuyên Tâm",
icon:"⚔️",
color:"#e6f2fa",
paths:["Kim Đạo","Kiếm Đạo"],
mods:{armorPenPct:0.28,pierceBonus:1},
desc:"Xuyên 28% Phòng Ngự/Hộ Thuẫn & +1 mục tiêu xuyên thấu"
},
blazing_ember:{
id:"blazing_ember",
name:"Phần Thiên Dư Diễm",
icon:"🔥",
color:"#ff7b29",
paths:["Viêm Đạo"],
mods:{powerMult:0.16,statusEffect:"burn"},
desc:"+16% Uy lực & đòn đánh kèm Thiêu Đốt"
},
frost_chill:{
id:"frost_chill",
name:"Hàn Sương Trì Trệ",
icon:"❄️",
color:"#74eaff",
paths:["Băng Đạo","Thủy Đạo"],
mods:{powerMult:0.10,slowEffect:0.35,statusEffect:"chill"},
desc:"+10% Uy lực & làm chậm 35% tốc độ địch"
},
thunder_arc:{
id:"thunder_arc",
name:"Lôi Đình Bạo Phát",
icon:"⚡",
color:"#c278ff",
paths:["Lôi Đạo"],
mods:{powerMult:0.16,lightningProc:0.30},
desc:"+16% Uy lực & 30% cơ hội kích phát tia sét phụ"
},
soul_shock:{
id:"soul_shock",
name:"Chấn Hồn Xuyên Phách",
icon:"👻",
color:"#b388ff",
paths:["Hồn Đạo","Âm Đạo"],
mods:{powerMult:0.14,mentalRestore:6},
desc:"+14% Uy lực & hồi +6 Tinh Thần mỗi lần thi triển"
},
venom_corrode:{
id:"venom_corrode",
name:"Ám Độc Ăn Mòn",
icon:"☠️",
color:"#a259ff",
paths:["Độc Đạo","Ám Đạo"],
mods:{powerMult:0.12,statusEffect:"poison"},
desc:"+12% Uy lực & gây Trúng Độc ăn mòn giáp địch"
},
mountain_crush:{
id:"mountain_crush",
name:"Thái Sơn Áp Đỉnh",
icon:"🪨",
color:"#e0a85c",
paths:["Lực Đạo","Thổ Đạo"],
mods:{powerMult:0.20,poiseBonus:8},
desc:"+20% Uy lực & +8 điểm Phá Thế Boss"
},
luck_economy:{
id:"luck_economy",
name:"Hồng Vận Tiết Nguyên",
icon:"🍀",
color:"#ffd700",
paths:["Vận Đạo","Luyện Đạo"],
mods:{costRed:0.20,powerMult:0.08},
desc:"-20% tiêu hao Chân/Tiên Nguyên & +8% uy lực"
},
radiant_ward:{
id:"radiant_ward",
name:"Quang Minh Cố Nguyên",
icon:"☀️",
color:"#ffe066",
paths:["Quang Đạo","Nô Đạo"],
mods:{powerMult:0.14,shieldHealMult:0.22},
desc:"+14% Uy lực & +22% hiệu quả Hộ Thuẫn/Trị Liệu"
}
};

function getTraitForPath(pathName) {
for (const tr of Object.values(TRAIT_CATALOG)) {
if (tr.paths.includes(pathName)) return tr;
}
return TRAIT_CATALOG.mountain_crush;
}

function getTraitById(traitId) {
return TRAIT_CATALOG[traitId]||null;
}

function getScaledMods(traitEntry) {
const base=getTraitById(traitEntry&&traitEntry.id);
if (!base) return {};
const tier=Math.max(1,Math.min(2,Number(traitEntry.tier)||1));
const scale=tier>=2?1.35 :1.0;
const out={};
for (const [k,v] of Object.entries(base.mods)) {
if (typeof v==="number") {
out[k]=(k==="pierceBonus"||k==="mentalRestore"||k==="poiseBonus")
?Math.max(1,Math.round(v*scale))
:Number((v*scale).toFixed(3));
} else {
out[k]=v;
}
}
return out;
}

function computeAggregateTraitMods(gu) {
const agg={
powerMult:1.0,
cdRed:0,
costRed:0,
speedMult:1.0,
rangeMult:1.0,
lifestealAdd:0,
armorPenPct:0,
pierceBonus:0,
slowEffect:0,
lightningProc:0,
mentalRestore:0,
poiseBonus:0,
shieldHealMult:1.0,
statusEffect:null
};
const list=(gu&&Array.isArray(gu.inheritedTraits))?gu.inheritedTraits :[];
for (const entry of list) {
const m=getScaledMods(entry);
if (m.powerMult) agg.powerMult +=m.powerMult;
if (m.cdRed) agg.cdRed=Math.min(0.42,agg.cdRed + m.cdRed);
if (m.costRed) agg.costRed=Math.min(0.45,agg.costRed + m.costRed);
if (m.speedMult) agg.speedMult +=m.speedMult;
if (m.rangeMult) agg.rangeMult +=m.rangeMult;
if (m.lifestealAdd) agg.lifestealAdd=Math.min(0.35,agg.lifestealAdd + m.lifestealAdd);
if (m.armorPenPct) agg.armorPenPct=Math.min(0.55,agg.armorPenPct + m.armorPenPct);
if (m.pierceBonus) agg.pierceBonus +=m.pierceBonus;
if (m.slowEffect) agg.slowEffect=Math.max(agg.slowEffect,m.slowEffect);
if (m.lightningProc) agg.lightningProc=Math.min(0.65,agg.lightningProc + m.lightningProc);
if (m.mentalRestore) agg.mentalRestore +=m.mentalRestore;
if (m.poiseBonus) agg.poiseBonus +=m.poiseBonus;
if (m.shieldHealMult) agg.shieldHealMult +=m.shieldHealMult;
if (m.statusEffect&& !agg.statusEffect) agg.statusEffect=m.statusEffect;
}
return agg;
}

function formatTraitBadge(entry) {
const base=getTraitById(entry&&entry.id);
if (!base) return "";
const tierTag=(entry.tier||1)>=2?" [Tinh Hoa]" :"";
return `${base.icon} ${base.name}${tierTag}`;
}

function formatTraitDesc(entry) {
const base=getTraitById(entry&&entry.id);
if (!base) return "";
const tierTag=(entry.tier||1)>=2?" (Bậc 2 — Tinh Hoa x1.35)" :" (Bậc 1)";
return `${base.desc}${tierTag}`;
}

function previewPredatoryFusion(guSystem,hostInstId,foodInstId) {
if (!guSystem|| !hostInstId|| !foodInstId) {
return {valid:false,reason:"Hãy chọn 1 Cổ Chủ Lực và 1 Cổ Thức Ăn khác nhau."};
}
if (hostInstId===foodInstId) {
return {valid:false,reason:"Cổ Chủ Lực và Cổ Thức Ăn không được trùng nhau!"};
}
const host=guSystem.getGuByInstanceId(hostInstId);
const food=guSystem.getGuByInstanceId(foodInstId);
if (!host|| !food) return {valid:false,reason:"Không tìm thấy dữ liệu Cổ Trùng."};
if (!host.isRefined) return {valid:false,reason:"Cổ Chủ Lực phải được luyện hóa 100% trước khi thôn phệ!"};
if (food.isVital) return {valid:false,reason:"Không thể hiến tế Cổ Bản Mệnh làm thức ăn!"};
if (food.equippedSlot!==null&&food.equippedSlot!==undefined) {
return {valid:false,reason:`[${food.name}] đang trang bị ở Ô ${food.equippedSlot + 1} — hãy tháo ra trước khi hiến tế!`};
}
const foodLock=(typeof guSystem.getGuLockInfo==="function")?guSystem.getGuLockInfo(food.instanceId) :null;
if (foodLock) {
return {valid:false,reason:`🔒 [${food.name}] ${foodLock.reason}`};
}

const traitTpl=getTraitForPath(food.path);
const existing=Array.isArray(host.inheritedTraits)?host.inheritedTraits :[];
const sameEntry=existing.find(x=>x.id===traitTpl.id);
let mode="add";
if (sameEntry) {
if ((sameEntry.tier||1)>=2) {
return {valid:false,reason:`[${host.name}] đã đạt đặc tính 【${traitTpl.name}】 bậc Tinh Hoa tối đa!`};
}
mode="upgrade";
} else if (existing.length>=MAX_INHERITED_TRAITS) {
mode="replace_oldest";
}

const stoneCost=Math.round(45 + (host.rank||1)*38 + (food.rank||1)*18);
const mentalCost=12;
return {
valid:true,
host,
food,
traitTpl,
mode,
nextTier:mode==="upgrade"?2 :1,
stoneCost,
mentalCost,
isFoodImmortal:(food.rank||1)>=6
};
}

function executePredatoryFusion(guSystem,hostInstId,foodInstId,player) {
const prev=previewPredatoryFusion(guSystem,hostInstId,foodInstId);
if (!prev.valid) return {success:false,message:prev.reason};
if (!player) return {success:false,message:"Thiếu dữ liệu người chơi."};
if (player.primevalStones<prev.stoneCost) {
return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${prev.stoneCost.toLocaleString("vi-VN")})!`};
}
if (player.mental<prev.mentalCost) {
return {success:false,message:`Thiếu Tinh Thần Lực (Cần ${prev.mentalCost}🧠)!`};
}

player.primevalStones -=prev.stoneCost;
player.mental=Math.max(0,player.mental - prev.mentalCost);

const {host,food,traitTpl,mode}=prev;
if (!Array.isArray(host.inheritedTraits)) host.inheritedTraits=[];

if (mode==="upgrade") {
const found=host.inheritedTraits.find(x=>x.id===traitTpl.id);
if (found) {
found.tier=2;
found.sourceName=food.name;
found.sourceRank=food.rank||1;
}
} else {
if (host.inheritedTraits.length>=MAX_INHERITED_TRAITS) {
host.inheritedTraits.shift();
}
host.inheritedTraits.push({
id:traitTpl.id,
tier:1,
sourceName:food.name,
sourceRank:food.rank||1
});
}
host.hunger=100;

const idx=guSystem.ownedGuList.findIndex(g=>g.instanceId===food.instanceId);
if (idx>=0) guSystem.ownedGuList.splice(idx,1);
if (typeof guSystem._recalculateSavedKillerMoves==="function") guSystem._recalculateSavedKillerMoves();
if (typeof guSystem.addRefinementExp==="function") guSystem.addRefinementExp(18);
if (typeof player.addPathAttainmentExp==="function") player.addPathAttainmentExp("Luyện Đạo",10);

const tierLabel=mode==="upgrade"?"đột phá lên bậc 【Tinh Hoa】" :"kế thừa thành công đặc tính";
return {
success:true,
host,
traitTpl,
message:`🐉 [Thôn Phệ Kế Thừa] 【${host.name}】 đã thôn phệ 【${food.name}】, ${tierLabel} ${traitTpl.icon} 【${traitTpl.name}】 (${traitTpl.desc})!`
};
}

global.VanCoGuTraitFusion={
MAX_INHERITED_TRAITS,
TRAIT_CATALOG,
getTraitForPath,
getTraitById,
getScaledMods,
computeAggregateTraitMods,
formatTraitBadge,
formatTraitDesc,
previewPredatoryFusion,
executePredatoryFusion
};
})(window);

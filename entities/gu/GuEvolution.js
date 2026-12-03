(function (global) {
"use strict";

function _getUpgradeReqs(instanceId,player) {
const gu=this.getGuByInstanceId(instanceId);
if (!gu) return {canUpgrade:false,reason:"Không tìm thấy Cổ Trùng."};
if (!gu.isRefined) return {canUpgrade:false,reason:"Phải Luyện Hóa Cổ Hoang Dã trước khi thăng Chuyển!"};
this._syncGuInstanceStats(gu);
if (gu.rank>=gu.maxRank) {
return {
canUpgrade:false,
atMaxRank:true,
reason:gu.realmCategory==="mortal_only"
?`[${gu.name}] là Phàm Cổ, đã đạt giới hạn tối đa ở ${global.GuSystem.getRankName(gu.maxRank)}!`
:`[${gu.name}] đã đạt đỉnh phong ${global.GuSystem.getRankName(gu.maxRank)}!`
};
}
const nextRank=gu.rank + 1;
const isImmortalStep=nextRank>=6;
if (isImmortalStep&&this.hasImmortalGu(gu.id,gu.instanceId)) {
return {
canUpgrade:false,
blockedUnique:true,
reason:`Tiên Cổ là duy nhất! Ngươi đã sở hữu Tiên Cổ 【${gu.name}】, không thể thăng cấp thêm con Tiên Cổ thứ hai cùng loại!`
};
}

// v98 Escalated Gu Evolution Costs & Requirements — preserves progression pacing & prevents late-game surge!
const stoneCostByNextRank={
2:150,
3:520,
4:1550,
5:4200,
6:11500,
7:28000,
8:68000,
9:160000
};
const immortalStoneCostByNextRank={
6:6,
7:16,
8:36,
9:80
};
const foodCountByNextRank={
2:3,
3:5,
4:8,
5:12,
6:18,
7:26,
8:38,
9:55
};
const mentalCostByNextRank={
2:22,
3:34,
4:48,
5:68,
6:90,
7:115,
8:145,
9:180
};
const catalystByNextRank={
3:{itemId:"spirit_herb",count:2},
4:{itemId:"hundred_year_ginseng",count:2},
5:{itemId:"soul_crystal",count:4},
6:{itemId:"soul_crystal",count:6},
7:{itemId:"soul_crystal",count:10},
8:{itemId:"soul_crystal",count:15},
9:{itemId:"soul_crystal",count:24}
};
const baseChanceByNextRank={
2:0.60,
3:0.45,
4:0.33,
5:0.24,
6:0.18,
7:0.13,
8:0.09,
9:0.06
};
const maxChanceByNextRank={
2:0.80,
3:0.76,
4:0.70,
5:0.64,
6:0.56,
7:0.48,
8:0.40,
9:0.34
};

const luyenMarks=(player&&typeof player.getEffectiveDaoMarks==="function")?player.getEffectiveDaoMarks("Luyện Đạo") :0;
const triMarks=(player&&typeof player.getEffectiveDaoMarks==="function")?player.getEffectiveDaoMarks("Trí Đạo") :0;
const vanMarks=(player&&typeof player.getEffectiveDaoMarks==="function")?player.getEffectiveDaoMarks("Vận Đạo") :0;
const bonusChance=(luyenMarks*0.0007) + (triMarks*0.00045) + (vanMarks*0.0005) + (player?(player.refinementBonus||0)*0.75 :0);
const capChance=maxChanceByNextRank[nextRank]||0.55;
const finalChance=Math.min(capChance,Number(((baseChanceByNextRank[nextRank]||0.2) + bonusChance).toFixed(2)));

const isNoFood=Boolean(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu");
let foodItemId=isNoFood?"time_river_dew" :(gu.foodItemId||"spirit_herb");
let foodCount=foodCountByNextRank[nextRank]||3;
const rawCat=catalystByNextRank[nextRank]||null;
let catalystItemId=rawCat?rawCat.itemId :null;
let catalystCount=rawCat?rawCat.count :0;

if (foodItemId==="immortal_stone") {
foodCount=0;
} else if (catalystItemId&&catalystItemId===foodItemId) {
foodCount +=catalystCount;
catalystItemId=null;
catalystCount=0;
}

const minHunger=isNoFood?0 :(nextRank>=6?92 :85);

return {
canUpgrade:true,
currentRank:gu.rank,
nextRank:nextRank,
nextRankName:global.GuSystem.getRankName(nextRank),
reqCultivationRank:nextRank,
requiresImmortal:isImmortalStep,
minHunger:minHunger,
stoneCost:stoneCostByNextRank[nextRank]||2500,
immortalStoneCost:isImmortalStep?(immortalStoneCostByNextRank[nextRank]||6) :0,
mentalCost:mentalCostByNextRank[nextRank]||30,
foodItemId:foodItemId,
foodCount:foodCount,
catalystItemId:catalystItemId,
catalystCount:catalystCount,
successChance:finalChance,
maxChance:capChance
};
}

function _upgradeRank(instanceId,player,aperture) {
const gu=this.getGuByInstanceId(instanceId);
if (!gu) return {success:false,message:"Không tìm thấy Cổ Trùng."};
const req=this.getGuUpgradeRequirements(instanceId,player);
if (!req.canUpgrade) {
return {success:false,message:req.reason};
}
if (aperture&&(aperture.rank<req.reqCultivationRank||(req.requiresImmortal&& !aperture.isImmortal))) {
return {
success:false,
message:req.requiresImmortal
?`Cảnh giới chưa đủ! Phải Phá Khiếu Thăng Tiên đạt tối thiểu ${global.GuSystem.getRankName(req.reqCultivationRank)} mới có thể thăng [${gu.name}] lên ${req.nextRankName}!`
:`Tu vi chưa đủ! Cần đạt tối thiểu ${global.GuSystem.getRankName(req.reqCultivationRank)} để thăng [${gu.name}] lên ${req.nextRankName}!`
};
}
if ((gu.hunger||0)<req.minHunger) {
return {
success:false,
message:`[${gu.name}] đang thiếu dinh dưỡng (${Math.round(gu.hunger||0)}%)! Cần cho ăn đạt tối thiểu ${req.minHunger}% Độ No trước khi thăng Chuyển.`
};
}
if (player.primevalStones<req.stoneCost) {
return {
success:false,
message:`Không đủ Nguyên Thạch! Cần 💎 ${req.stoneCost.toLocaleString("vi-VN")} Nguyên Thạch để hợp luyện thăng lên ${req.nextRankName}.`
};
}
if (req.immortalStoneCost>0&&(player.immortalStones||0)<req.immortalStoneCost) {
return {
success:false,
message:`Thăng cấp Tiên Cổ lên ${req.nextRankName} cần 🌟 ${req.immortalStoneCost} Tiên Nguyên Thạch!`
};
}
if (req.mentalCost>0&&player.mental<req.mentalCost) {
return {
success:false,
message:`Tinh Thần Lực không đủ! Cần 🧠 ${req.mentalCost} Tinh Thần để khống chế hỏa hầu thăng Chuyển.`
};
}
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
if (req.foodCount>0) {
const foodMeta=itemDb[req.foodItemId]||{name:"Cổ Tài"};
if (player.getItemCount(req.foodItemId)<req.foodCount) {
return {
success:false,
message:`Thiếu phụ liệu bản mệnh: Cần ${req.foodCount}x [${foodMeta.name}] (Hiện có: ${player.getItemCount(req.foodItemId)}) để thăng Chuyển cho ${gu.name}!`
};
}
}
if (req.catalystItemId&&req.catalystCount>0) {
const catMeta=itemDb[req.catalystItemId]||{name:req.catalystItemId};
if (player.getItemCount(req.catalystItemId)<req.catalystCount) {
return {
success:false,
message:`Thiếu phụ liệu thăng bậc cao: Cần ${req.catalystCount}x [${catMeta.name}] (Hiện có: ${player.getItemCount(req.catalystItemId)})!`
};
}
}

player.primevalStones -=req.stoneCost;
if (req.immortalStoneCost>0) {
player.removeItem("immortal_stone",req.immortalStoneCost);
}
if (req.foodCount>0) {
player.removeItem(req.foodItemId,req.foodCount);
}
if (req.catalystItemId&&req.catalystCount>0) {
player.removeItem(req.catalystItemId,req.catalystCount);
}
if (req.mentalCost>0) {
player.mental=Math.max(0,player.mental - req.mentalCost);
}

if (Math.random()<=req.successChance) {
const oldRankName=global.GuSystem.getRankName(gu.rank);
gu.rank=req.nextRank;
gu.hunger=100;
this._syncGuInstanceStats(gu);
if (gu.isVital&&aperture) {
aperture.vitalGuName=`${gu.name} (${global.GuSystem.getRankName(gu.rank)} - ${gu.path})`;
}
player.addPathAttainmentExp("Luyện Đạo",8*gu.rank);
if (gu.path&&gu.path!=="Luyện Đạo") player.addPathAttainmentExp(gu.path,6*gu.rank);
if (player.isImmortalCultivator()) player.addDaoMarks("Luyện Đạo",6*gu.rank);
if (aperture) aperture.humanQi +=5*gu.rank;
this._recalculateSavedKillerMoves();
return {
success:true,
gu:gu,
message:`🔥 Thăng Chuyển đại thành! 【${gu.name}】 đã tấn thăng từ ${oldRankName} lên 【${global.GuSystem.getRankName(gu.rank)}】 (Uy lực gốc đạt: ${gu.power})!`
};
} else {
const drop=req.nextRank>=6?50 :45;
gu.hunger=(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu")?100 :Math.max(5,(gu.hunger||100) - drop);
player.addPathAttainmentExp("Luyện Đạo",3);
if (player.isImmortalCultivator()) player.addDaoMarks("Luyện Đạo",3);
return {
success:false,
message:`Thăng Chuyển [${gu.name}] lên ${req.nextRankName} thất bại! Tổn hao nguyên liệu & Tinh Thần, Cổ trùng suy nhược (Độ no còn ${Math.round(gu.hunger)}%), may mắn bảo toàn tính mạng (${player.isImmortalCultivator()?"+3 Đạo Ngân Luyện Đạo" :"+3 Lĩnh Ngộ Luyện Đạo"}).`
};
}
}

class GuEvolution {
constructor(guSystem) {this.guSystem=guSystem||null;}
getRequirements(instanceId,player) {
return _getUpgradeReqs.call(this.guSystem,instanceId,player);
}
evolveRank(instanceId,player,aperture) {
return _upgradeRank.call(this.guSystem,instanceId,player,aperture);
}
getEvolutionLineageSummary(gu) {
if (!gu) return "";
const G=global.GuSystem;
const curName=G&&G.getRankName?G.getRankName(gu.rank) :`${gu.rank} Chuyển`;
const maxName=G&&G.getRankName?G.getRankName(gu.maxRank) :`${gu.maxRank} Chuyển`;
if (gu.realmCategory==="mortal_only") return `Phàm Cổ (${curName} → Tối đa ${maxName})`;
if (gu.realmCategory==="immortal_only") return `Tiên Cổ Duy Nhất (${curName} → Đỉnh Phong ${maxName})`;
return `Linh Cổ Thăng Tiên (${curName} → Có thể tiến hóa lên ${maxName})`;
}
}
global.GuEvolution=GuEvolution;
})(window);

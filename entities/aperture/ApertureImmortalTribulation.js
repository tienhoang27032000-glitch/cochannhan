(function (global) {
"use strict";
const {MIN_ASCENSION_HUMAN_QI,VENERABLE_REQ_DAO_MARKS,VENERABLE_REQ_MYRIAD_TRIBULATIONS,APTITUDE_TIERS,TEN_EXTREME_PHYSIQUES,MORTAL_SUBSTAGES,MORTAL_RANKS,IMMORTAL_RANKS,BLESSED_LAND_GRADES,RITUAL_STEPS_DATA}=global.VanCoApertureData;
Object.assign(global.ApertureSystem.prototype,{
_generateInitialApertureNodes(acres) {
const count=Math.min(10,Math.max(5,Math.floor(acres / 1400)));
const types=[
{name:"Mỏ Nguyên Thạch",color:"#4cd964",icon:"💎"},
{name:"Vườn Linh Thảo",color:"#5cc995",icon:"🌿"},
{name:"Đàn Hoang Thú",color:"#e08e45",icon:"🐺"},
{name:"Mạch Đạo Ngân",color:"#b75cff",icon:"☯"},
{name:"Suối Linh Tuyền",color:"#5aa9e6",icon:"💧"}
];
const nodes=[];
for (let i=0;i<count;i++) {
const t=types[i % types.length];
nodes.push({
id:`node_${i}`,
name:t.name,
color:t.color,
icon:t.icon,
normX:0.16 + ((i % 5)*0.17) + (Math.random() - 0.5)*0.04,
normY:i<5?0.52 :0.78,
level:1
});
}
return nodes;
},
getApertureYieldCooldownRemaining() {
if (!this.isImmortal|| !this.immortalAperture) return 0;
const last=this.immortalAperture.lastYieldAt||0;
const elapsedSec=(Date.now() - last) / 1000;
return Math.max(0,Math.ceil(180 - elapsedSec));
},
getApertureYieldProfile() {
const ap=this.immortalAperture||{};
const rank=Math.max(6,Math.min(9,this.rank||6));
const rankOffset=rank - 6;
const isPseudo=typeof this.isPseudoVenerable==="function"&&this.isPseudoVenerable();
const gradeMultMap={SMALL:1.0,MEDIUM:1.35,LARGE:1.75,SUPER:2.30};
const gradeMult=gradeMultMap[ap.gradeId]||1.35;
const acres=Math.max(1500,ap.spaceAcres||3200);
const spaceBonus=1 + Math.min(1.5,Math.max(0,(acres - 2000) / 15000));
const pseudoMult=isPseudo?1.30 :1.0;
const baseStones={6:450,7:1100,8:2600,9:6500}[rank]||450;
const baseImmStones={6:2,7:5,8:12,9:28}[rank]||2;
const baseEssence={6:4.5,7:6.5,8:9.0,9:12.0}[rank]||4.5;
const baseHumanQi={6:12,7:20,8:32,9:50}[rank]||12;
const stonesYield=Math.round(baseStones*gradeMult*spaceBonus*pseudoMult);
const immortalStonesYield=Math.max(2,Math.round(baseImmStones*gradeMult*(1 + Math.min(0.75,(acres - 2000) / 22000))*pseudoMult));
const essenceYield=Number((baseEssence*gradeMult*(1 + Math.min(0.60,acres / 30000))*(isPseudo?1.15 :1.0)).toFixed(1));
const humanQiYield=Math.round(baseHumanQi*gradeMult*(isPseudo?1.25 :1.0));
const herbScale=Math.max(1,Math.round((gradeMult + rankOffset*0.65)*(isPseudo?1.2 :1.0)));
const spiritHerbCount=2 + herbScale*2;
const moonOrchidCount=2 + herbScale*2;
const ginsengCount=1 + herbScale;
const soulCrystalCount=1 + herbScale;
const bonusMatCount=2 + herbScale;
const remnantChance=(ap.gradeId==="SUPER"||ap.gradeId==="LARGE"||rank>=8)?0.40 :0.25;
return {
stonesYield,
immortalStonesYield,
essenceYield,
essenceName:(IMMORTAL_RANKS[rank]&&IMMORTAL_RANKS[rank].essenceName)||"Tiên Nguyên",
humanQiYield,
spiritHerbCount,
moonOrchidCount,
ginsengCount,
soulCrystalCount,
bonusMatCount,
remnantChance
};
},
collectApertureYield(player) {
if (!this.isImmortal|| !this.immortalAperture.active) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên mới sở hữu Phúc Địa / Động Thiên để thu hoạch sản vật!"};
}
const cdRem=this.getApertureYieldCooldownRemaining();
if (cdRem>0) {
const m=Math.floor(cdRem / 60);
const s=String(cdRem % 60).padStart(2,"0");
return {
success:false,
cooldownRemaining:cdRem,
message:`⏳ ${this.getImmortalLandTypeName()} đang tái sinh nguyên khí! Cần chờ thêm ${m}:${s} nữa mới có thể thu hoạch đợt kế tiếp.`
};
}
this.immortalAperture.lastYieldAt=Date.now();
const y=this.getApertureYieldProfile();
const bonusMatPool=[
"red_iron_ore","beast_blood_core","wind_essence_crystal","jade_bone","bronze_ore","ration_meat",
"spirit_liquor","ice_essence_shard","spring_water_pearl","earth_fire_core","thunder_crystal",
"venom_nectar","shadow_obsidian","yellow_earth_sand","star_wisdom_fruit","void_space_crystal",
"time_river_dew","desolate_beast_meat"
];
const shuffled=[...bonusMatPool].sort(()=>Math.random() - 0.5);
const pickedMats=shuffled.slice(0,2);
const gotRemnant=Math.random()<=y.remnantChance;
if (player) {
player.primevalStones +=y.stonesYield;
player.addItem("immortal_stone",y.immortalStonesYield);
player.addItem("spirit_herb",y.spiritHerbCount);
player.addItem("moon_orchid",y.moonOrchidCount);
player.addItem("hundred_year_ginseng",y.ginsengCount);
player.addItem("soul_crystal",y.soulCrystalCount);
for (const mId of pickedMats) {
player.addItem(mId,y.bonusMatCount);
}
if (gotRemnant) {
player.addItem("remnant_recipe",1);
}
}
this.immortalEssence[this.rank]=Number(((this.immortalEssence[this.rank]||0) + y.essenceYield).toFixed(2));
this.humanQi +=y.humanQiYield;
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const bonusMatLabels=pickedMats.map(id=>`+${y.bonusMatCount} ${(itemDb[id]&&itemDb[id].name)||id}`).join(", ");
const remnantNote=gotRemnant?", +1 📜 Cổ Phương Tàn Quyển" :"";
return {
success:true,
yieldProfile:y,
message:`🌱 Đại thu hoạch ${this.immortalAperture.gradeName} (${this.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu): 💎 +${y.stonesYield.toLocaleString("vi-VN")} Nguyên Thạch, 🌟 +${y.immortalStonesYield} Tiên Thạch, ✨ +${y.essenceYield} viên ${y.essenceName}, ☯ +${y.humanQiYield} Nhân Khí, +${y.spiritHerbCount} Thanh Linh Thảo, +${y.moonOrchidCount} Nguyệt Lan Hoa, +${y.ginsengCount} Khổ Sâm, +${y.soulCrystalCount} Đãng Hồn Thạch, ${bonusMatLabels}${remnantNote}!`
};
},
getManualTribulationRequirements() {
if (this.isPseudoVenerable()) {
return {
isMyriadTribulation:true,
tribulationName:"Vạn Kiếp (Myriad Tribulation)",
essenceCost:65,
humanQiCost:260,
mentalCost:165,
hpDamagePct:0.65,
tribulationsNeededForNextStage:VENERABLE_REQ_MYRIAD_TRIBULATIONS
};
}
const rankOffset=Math.max(0,this.rank - 6);
const subReq=MORTAL_SUBSTAGES[this.subStage]
?MORTAL_SUBSTAGES[this.subStage].immortalTribulationsReq
:14;
const nameByRank={
6:this.subStage<2?"Địa Tai" :"Thiên Kiếp",
7:this.subStage<2?"Thiên Kiếp" :"Hạo Kiếp",
8:"Hạo Kiếp",
9:"Hỗn Độn Kiếp"
};
return {
isMyriadTribulation:false,
tribulationName:nameByRank[this.rank]||"Tai Kiếp",
essenceCost:14 + rankOffset*12 + this.subStage*6,
humanQiCost:65 + rankOffset*40 + this.subStage*20,
mentalCost:70 + rankOffset*20 + this.subStage*8,
hpDamagePct:0.50,
tribulationsNeededForNextStage:subReq + rankOffset*6
};
},
_triggerApertureCalamity(player,isManual=true) {
if (!this.isImmortal) {
return {success:false,message:"Phàm nhân chưa có Tiên Khiếu để độ Tai Kiếp!"};
}
if (this.rank===9&&this.subStage===3) {
return {
success:false,
message:"Ngươi đã đứng trên đỉnh cao nhất vạn cổ 【Cửu Chuyển Đỉnh Phong — Vô Địch Thiên Hạ】!"
};
}
const isPseudo=this.isPseudoVenerable();
const req=this.getManualTribulationRequirements();
const currentEssenceBeads=this.immortalEssence[this.rank]||0;
const essenceName=IMMORTAL_RANKS[this.rank].essenceName;
if (!isManual&&isPseudo) {
this.immortalAperture.calamityCountdownDays=1200;
this.immortalAperture.grandTribulationsPassed=(this.immortalAperture.grandTribulationsPassed||0) + 1;
const naturalDaoGain=6000;
this.immortalAperture.spaceAcres +=350;
if (player) {
player.hp=Math.max(1,player.hp - Math.round(player.maxHp*0.18));
const natAttExp=950;
if (typeof player.addDaoMarksFromTribulation==="function") {
player.addDaoMarksFromTribulation(naturalDaoGain,0.85,natAttExp);
}
}
return {
success:true,
isManual:false,
didAdvance:false,
newRealmName:this.getRealmDisplayName(),
message:`🌩️ [Hạo Kiếp Định Kỳ 1200 Ngày — Á Tiên Tôn] Động Thiên vượt qua 1 đợt Hạo Kiếp tự nhiên (+350 mẫu, +${naturalDaoGain.toLocaleString("vi-VN")} Đạo Ngân, +950 EXP Lĩnh Ngộ)! Hãy chủ động Độ Vạn Kiếp (3 lần) để chuẩn bị Thành Tôn.`
};
}
if (isManual) {
if (currentEssenceBeads<req.essenceCost) {
return {
success:false,
message:`Không đủ ${essenceName}! Cần tối thiểu ${req.essenceCost} viên (Hiện có: ${currentEssenceBeads.toFixed(1)} viên). Hãy dùng Tiên Nguyên Thạch hoặc chờ Phúc Địa sản sinh.`
};
}
if (this.humanQi<req.humanQiCost) {
return {
success:false,
message:`Nhân Khí không đủ để dẫn động ${req.tribulationName} (Cần ${req.humanQiCost} Nhân Khí, hiện có: ${Math.floor(this.humanQi)})! Hãy vượt các Bản Đồ hoặc thăm dò Mộng Cảnh.`
};
}
if (player) {
if (player.mental<req.mentalCost) {
return {
success:false,
message:`Tinh Thần Lực quá suy yếu (${Math.floor(player.mental)}/${req.mentalCost})! Độ ${req.tribulationName} lúc này sẽ tan hồn phách.`
};
}
const minHpNeeded=Math.round(player.maxHp*(req.hpDamagePct + 0.08));
if (player.hp<minHpNeeded) {
return {
success:false,
message:`Sinh Mệnh quá thấp (${Math.ceil(player.hp)}/${minHpNeeded})! Không đủ sức chống đỡ ${req.tribulationName} oanh kích.`
};
}
}
this.immortalEssence[this.rank]=Math.max(0,currentEssenceBeads - req.essenceCost);
this.humanQi=Math.max(0,this.humanQi - req.humanQiCost);
if (player) {
player.mental=Math.max(0,player.mental - req.mentalCost);
const tribDamage=Math.round(player.maxHp*req.hpDamagePct);
player.hp=Math.max(1,player.hp - tribDamage);
}
} else if (player) {
const naturalDamage=Math.round(player.maxHp*0.16);
player.hp=Math.max(1,player.hp - naturalDamage);
}
this.immortalAperture.calamityCountdownDays=1200;
if (isPseudo&&isManual) {
this.immortalAperture.myriadTribulationsPassed=(this.immortalAperture.myriadTribulationsPassed||0) + 1;
this.immortalAperture.grandTribulationsPassed=(this.immortalAperture.grandTribulationsPassed||0) + 1;
const acreGain=1200;
const daoMarkGain=35000;
const myrAttExp=2400;
this.immortalAperture.spaceAcres +=acreGain;
if (player&&typeof player.addDaoMarksFromTribulation==="function") {
player.addDaoMarksFromTribulation(daoMarkGain,0.85,myrAttExp);
}
const mCount=this.immortalAperture.myriadTribulationsPassed;
this.wallProgress=Math.min(VENERABLE_REQ_MYRIAD_TRIBULATIONS,mCount);
this.maxWallProgress=VENERABLE_REQ_MYRIAD_TRIBULATIONS;
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
}
const readyNote=mCount>=VENERABLE_REQ_MYRIAD_TRIBULATIONS
?"🎉 ĐÃ HOÀN THÀNH ĐỦ 3 LẦN VẠN KIẾP! Hãy kiểm tra 30 Vạn Đạo Ngân & Đột Phá Phong Tỏa Thiên Đạo để chính thức Thành Tôn!"
:`Tiến độ Vạn Kiếp Thành Tôn: ${mCount}/${VENERABLE_REQ_MYRIAD_TRIBULATIONS} lần.`;
return {
success:true,
isManual:true,
isMyriad:true,
didAdvance:mCount===VENERABLE_REQ_MYRIAD_TRIBULATIONS,
newRealmName:this.getRealmDisplayName(),
message:`🌩️ [ĐỘ VẠN KIẾP THÀNH CÔNG — LẦN ${mCount}] Ngươi vượt qua Vạn Kiếp hủy thiên diệt địa (+${acreGain} mẫu Động Thiên, +${daoMarkGain.toLocaleString("vi-VN")} Đạo Ngân, +${myrAttExp.toLocaleString("vi-VN")} EXP Lĩnh Ngộ)! ${readyNote}`
};
}
this.immortalAperture.earthlyCalamitiesPassed +=1;
this.immortalAperture.heavenlyTribulationsPassed +=1;
if (this.rank>=8) {
this.immortalAperture.grandTribulationsPassed=(this.immortalAperture.grandTribulationsPassed||0) + 1;
}
this.immortalAperture.subStageTribulationsRequired=req.tribulationsNeededForNextStage;
this.immortalAperture.subStageTribulationsPassed=(this.immortalAperture.subStageTribulationsPassed||0) + 1;
const daoGainByRank={
6:450,
7:1800,
8:5500,
9:18000
};
const attExpByRank={6:120,7:320,8:750,9:2800};
const acreGain=110*(this.rank - 5);
const daoMarkGain=daoGainByRank[this.rank]||650;
const tribAttExp=attExpByRank[this.rank]||120;
this.immortalAperture.spaceAcres +=acreGain;
if (player&&typeof player.addDaoMarksFromTribulation==="function") {
player.addDaoMarksFromTribulation(daoMarkGain,0.80,tribAttExp);
}
let breakthroughMsg="";
let didAdvance=false;
if (this.immortalAperture.subStageTribulationsPassed>=this.immortalAperture.subStageTribulationsRequired) {
didAdvance=true;
this.immortalAperture.subStageTribulationsPassed=0;
if (this.subStage<3) {
this.subStage +=1;
this.immortalEssence[this.rank] +=3;
breakthroughMsg=`🎉 Đạo cơ viên mãn, tu vi đột phá lên 【${this.getRealmDisplayName()}】 (+3 viên ${IMMORTAL_RANKS[this.rank].essenceName})!`;
} else if (this.rank===8&&this.subStage===3) {
this.subStage=4;
this.immortalAperture.gradeName="Thái Cổ Động Thiên (Á Tiên Tôn)";
this.immortalEssence[8]=(this.immortalEssence[8]||0) + 15;
breakthroughMsg=`🌟 Đột phá giới hạn Bát Chuyển Đỉnh Phong, bước vào cảnh giới 【Á TIÊN TÔN】! Để chứng đạo Cửu Chuyển Tôn Giả & trở thành Đạo Chủ, ngươi cần: (1) Tích lũy 300.000 Đạo Ngân lưu phái chính, (2) Đột phá Phong Tỏa Thiên Đạo, (3) Độ qua 3 lần Vạn Kiếp!`;
} else if (this.rank<8) {
this.rank +=1;
this.subStage=0;
this.immortalEssence[this.rank]=Math.max(8,(this.immortalEssence[this.rank]||0) + 8);
if (this.rank===8) {
this.syncImmortalLandTitle();
}
const grottoNote=this.rank===8?` Phúc Địa đã thăng hoa thành 【${this.immortalAperture.gradeName}】 (Địa Linh hóa Thiên Linh)!` :"";
breakthroughMsg=`🌟 Vượt qua Đại Kiếp sinh tử, chính thức bước vào đại cảnh giới mới 【${this.getRealmDisplayName()}】, sở hữu ${IMMORTAL_RANKS[this.rank].essenceName}!${grottoNote}`;
}
const nextReq=this.getManualTribulationRequirements().tribulationsNeededForNextStage;
this.immortalAperture.subStageTribulationsRequired=nextReq;
}
if (this.isPseudoVenerable()) {
this.wallProgress=Math.min(VENERABLE_REQ_MYRIAD_TRIBULATIONS,this.immortalAperture.myriadTribulationsPassed||0);
this.maxWallProgress=VENERABLE_REQ_MYRIAD_TRIBULATIONS;
} else {
this.wallProgress=this.immortalAperture.subStageTribulationsPassed;
this.maxWallProgress=this.immortalAperture.subStageTribulationsRequired;
}
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
}
const progressStr=this.isPseudoVenerable()
?`(Vạn Kiếp: ${this.immortalAperture.myriadTribulationsPassed||0}/${VENERABLE_REQ_MYRIAD_TRIBULATIONS})`
:`(${this.immortalAperture.subStageTribulationsPassed}/${this.immortalAperture.subStageTribulationsRequired} ${req.tribulationName} để lên tiểu cảnh giới kế tiếp)`;
const prefixLabel=isManual?`⚡ [Chủ Động Độ ${req.tribulationName}]` :`🌩️ [${req.tribulationName} Định Kỳ 1200 Ngày]`;
return {
success:true,
isManual:isManual,
didAdvance:didAdvance,
newRealmName:this.getRealmDisplayName(),
message:didAdvance
?`${prefixLabel} Thành công (+${acreGain} mẫu Tiên Khiếu, +${daoMarkGain.toLocaleString("vi-VN")} Đạo Ngân, +${tribAttExp.toLocaleString("vi-VN")} EXP Lĩnh Ngộ)! ${breakthroughMsg}`
:`${prefixLabel} Vượt qua 1 đợt ${req.tribulationName} (+${acreGain} mẫu Tiên Khiếu, +${daoMarkGain.toLocaleString("vi-VN")} Đạo Ngân, +${tribAttExp.toLocaleString("vi-VN")} EXP Lĩnh Ngộ)! Tiến độ tu vi: 【${this.getRealmDisplayName()}】 ${progressStr}.`
};
},
applyDeathCultivationPenalty(player) {
const details=[];
const oldRealmName=this.getRealmDisplayName();
const preservedRank=this.rank||1;
const droppedSubStage=false;
const penaltyScope="Tổn Hao Nhẹ (Bảo Toàn Cảnh Giới)";

if (!this.isImmortal) {
const curMax=Math.max(1,Math.round(this.maxWallProgress||100));
const beforeWall=Math.floor(this.wallProgress||0);
// Chỉ trừ nhẹ 6% thanh Khiếu Bích trong cùng tiểu cảnh — KHÔNG BAO GIỜ rớt tiểu cảnh hay đại cảnh!
const wallLoss=beforeWall>0?Math.min(beforeWall,Math.max(3,Math.round(curMax*0.06))) :0;
if (wallLoss>0) {
this.wallProgress=Math.max(0,beforeWall - wallLoss);
details.push(`Tổn hao nhẹ -${wallLoss} điểm tu vi Khiếu Bích (~6%, còn ${this.wallProgress}/${curMax}) — Tiểu cảnh & Đại cảnh giới được bảo toàn!`);
} else {
details.push(`Tiến độ Khiếu Bích đang ở 0/${curMax} — Tiểu cảnh & Đại cảnh giới được bảo toàn nguyên vẹn!`);
}
} else {
const isPseudo=Boolean(typeof this.isPseudoVenerable==="function"&&this.isPseudoVenerable());
const isVen=Boolean(this.rank>=9);
if (isPseudo||isVen) {
// Á Tiên Tôn & Cửu Chuyển: KHÔNG mất Vạn Kiếp, KHÔNG rớt cảnh — chỉ hao nhẹ 0.5% Đạo Ngân (tối đa 200 điểm)
const mainP=(player&&player.mainPath)?player.mainPath :"Quang Đạo";
const curMarks=(player&&player.daoMarks)?Math.max(0,Math.floor(player.daoMarks[mainP]||0)) :0;
const safeFloor=isVen?VENERABLE_REQ_DAO_MARKS :0;
const maxDeduct=Math.max(0,curMarks - safeFloor);
const markLoss=maxDeduct>0?Math.min(maxDeduct,Math.min(200,Math.max(10,Math.round(curMarks*0.005)))) :0;
if (markLoss>0&&player&&typeof player.addDaoMarks==="function") {
player.addDaoMarks(mainP,-markLoss);
details.push(`Tiên Khiếu rung động nhẹ, tổn hao -${markLoss.toLocaleString("vi-VN")} Đạo Ngân ${mainP} — Toàn bộ tiến độ Vạn Kiếp & Cảnh giới được bảo toàn!`);
} else {
details.push(`Đạo cơ vững chắc — Toàn bộ tiến độ Vạn Kiếp & Cảnh giới được bảo toàn nguyên vẹn!`);
}
} else {
// Cổ Tiên Lục–Bát Chuyển: Chỉ trừ tối đa 1 đợt Tai Kiếp nếu đã tích >= 2 đợt, còn không chỉ trừ cực nhẹ 1% Đạo Ngân (tối đa 120) — KHÔNG rớt tiểu cảnh!
const reqInfo=this.getManualTribulationRequirements();
const reqNeed=Math.max(1,this.immortalAperture.subStageTribulationsRequired||reqInfo.tribulationsNeededForNextStage||14);
const curPassed=Math.max(0,Math.floor(this.immortalAperture.subStageTribulationsPassed||0));
if (curPassed>=2) {
this.immortalAperture.subStageTribulationsPassed=curPassed - 1;
this.wallProgress=this.immortalAperture.subStageTribulationsPassed;
this.maxWallProgress=reqNeed;
details.push(`Tiên Khiếu rung động nhẹ, mất -1 đợt tiến độ Độ Tai Kiếp (còn ${this.wallProgress}/${reqNeed}) — Tiểu cảnh & Đại cảnh giới được bảo toàn!`);
} else {
const mainP=(player&&player.mainPath)?player.mainPath :"Quang Đạo";
const curMarks=(player&&player.daoMarks)?Math.max(0,Math.floor(player.daoMarks[mainP]||0)) :0;
const markLoss=curMarks>0?Math.min(curMarks,Math.min(120,Math.max(5,Math.round(curMarks*0.01)))) :0;
if (markLoss>0&&player&&typeof player.addDaoMarks==="function") {
player.addDaoMarks(mainP,-markLoss);
details.push(`Tổn hao nhẹ -${markLoss.toLocaleString("vi-VN")} Đạo Ngân ${mainP} — Tiến độ Độ Kiếp (${curPassed}/${reqNeed}) & Cảnh giới được bảo toàn!`);
} else {
details.push(`Tiểu cảnh & Đại cảnh giới được bảo toàn nguyên vẹn (${curPassed}/${reqNeed})!`);
}
}
}
}
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
}
return {
oldRealmName:oldRealmName,
newRealmName:this.getRealmDisplayName(),
preservedRank:preservedRank,
penaltyScope:penaltyScope,
droppedSubStage:droppedSubStage,
details:details,
summary:details.join(" ")
};
}
});

})(window);

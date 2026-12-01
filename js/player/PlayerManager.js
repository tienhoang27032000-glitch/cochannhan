(function (global) {
"use strict";
const {CHARACTER_SKINS,FIVE_REGIONS,FACTION_ORIGINS,DAO_PATHS,DAO_PATH_PASSIVES,ITEM_DATABASE,DREAM_REALMS}=global.VanCoPlayerData;
const PATH_ATTAINMENT_TIERS=[
{index:0,name:"Phàm Cấp",                    minExp:0,     color:"#9e988c",ampBonus:0.00,conflictPenalty:0.25,backlashReduce:0.00,perk:"Cơ bản"},
{index:1,name:"Chuẩn Đại Sư",                minExp:100,   color:"#a3d9a5",ampBonus:0.04,conflictPenalty:0.22,backlashReduce:0.04,perk:"+4% Uy lực • -4% Phản phệ"},
{index:2,name:"Đại Sư",                      minExp:350,   color:"#5cc995",ampBonus:0.08,conflictPenalty:0.18,backlashReduce:0.10,perk:"+8% Uy lực • Miễn Nghịch Khắc • -10% Phản phệ"},
{index:3,name:"Chuẩn Tông Sư",               minExp:900,   color:"#4ce6ff",ampBonus:0.13,conflictPenalty:0.13,backlashReduce:0.14,perk:"+13% Uy lực • Giảm 48% xung đột Đạo Ngân"},
{index:4,name:"Tông Sư",                     minExp:2200,  color:"#3b9eff",ampBonus:0.19,conflictPenalty:0.08,backlashReduce:1.00,perk:"+19% Uy lực • 0% Phản phệ • Giảm 68% xung đột"},
{index:5,name:"Chuẩn Đại Tông Sư",           minExp:5500,  color:"#b77cff",ampBonus:0.26,conflictPenalty:0.04,backlashReduce:1.00,perk:"+26% Uy lực • Giảm 84% xung đột Đạo Ngân"},
{index:6,name:"Đại Tông Sư",                 minExp:14000, color:"#e056fd",ampBonus:0.34,conflictPenalty:0.00,backlashReduce:1.00,perk:"+34% Uy lực • Xóa bỏ 100% xung đột đa hệ"},
{index:7,name:"Chuẩn Vô Thượng Đại Tông Sư", minExp:36000, color:"#ff9f43",ampBonus:0.44,conflictPenalty:0.00,backlashReduce:1.00,perk:"+44% Uy lực • Xóa xung đột • Chạm ngưỡng Vô Thượng"},
{index:8,name:"Vô Thượng Đại Tông Sư",       minExp:90000, color:"#ffd700",ampBonus:0.58,conflictPenalty:0.00,backlashReduce:1.00,perk:"+58% Uy lực • Đỉnh phong vạn cổ lưu phái"}
];

function _getPathAttainmentInfo(expVal) {
const exp=Math.max(0,Math.floor(Number(expVal)||0));
let cur=PATH_ATTAINMENT_TIERS[0];
let next=PATH_ATTAINMENT_TIERS[1]||null;
for (let i=0;i<PATH_ATTAINMENT_TIERS.length;i++) {
if (exp>=PATH_ATTAINMENT_TIERS[i].minExp) {
cur=PATH_ATTAINMENT_TIERS[i];
next=PATH_ATTAINMENT_TIERS[i + 1]||null;
} else {
break;
}
}
const isMax= !next;
const span=next?Math.max(1,next.minExp - cur.minExp) :1;
const pct=isMax?100 :Math.max(0,Math.min(100,((exp - cur.minExp) / span)*100));
return {
index:cur.index,
name:cur.name,
color:cur.color,
ampBonus:cur.ampBonus,
conflictPenalty:cur.conflictPenalty,
backlashReduce:cur.backlashReduce,
perk:cur.perk,
exp:exp,
curMin:cur.minExp,
nextMin:next?next.minExp :cur.minExp,
nextName:next?next.name :null,
remaining:next?Math.max(0,next.minExp - exp) :0,
pct:Number(pct.toFixed(1)),
isMax:isMax
};
}
class PlayerManager {
constructor(apertureSystem) {
this.aperture=apertureSystem||null;
this.reset();
}
reset() {
this.name="Cổ Nguyệt Phương Nguyên";
this.skinId="phuong_nguyen";
this.region="nam_cuong";
this.origin="righteous_clan";
this.alignment=20;
this.fame=0;
this.kills=0;
this.x=600;
this.y=600;
this.vx=0;
this.vy=0;
this.z=0;
this.vz=0;
this.isJumping=false;
this.jumpCount=0;
this.maxJumps=1;
this.jumpSquash=0;
this.isInWater=false;
this._waterRippleTimer=0;
this._jumpRings=[];
this.radius=14;
this.facing="down";
this.aimAngle=0;
this.isMoving=false;
this.isSprinting=false;
this.animState="idle";
this.animTimer=0;
this.animFrame=0;
this.walkPhase=0;
this.attackAnimCooldown=0;
this.baseMaxHp=110;
this.hp=110;
this.maxHp=110;
this.baseAtk=14;
this.atk=14;
this.baseDef=6;
this.def=6;
this.baseSpd=140;
this.spd=140;
this.baseVision=260;
this.vision=260;
this.baseMaxMental=100;
this.mental=100;
this.maxMental=100;
this.stamina=100;
this.maxStamina=100;
this.primevalStones=60;
this.meritPoints=100;
this.immortalStones=0;
this.refinementBonus=0;
this.tradeDiscount=0;
this.activeBuffs=[];
this.mainPath="Quang Đạo";
this.daoMarks={};
this.pathAttainment={};
this.pathAttainmentExp={};
for (const pathName of Object.keys(DAO_PATHS)) {
this.daoMarks[pathName]=0;
this.pathAttainment[pathName]="Phàm Cấp";
this.pathAttainmentExp[pathName]=0;
}
this.dreamClears={};
this.bodyTrainLevels={hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0};
this.inventory=[];
this.unlockedTitles=["so_nhap_co_do"];
this.equippedTitleId="so_nhap_co_do";
this._appliedTitleTrade=0;
this._appliedTitleRefine=0;
}
initializeNewCharacter(name,originKey="righteous_clan",regionKey="nam_cuong",skinKey="phuong_nguyen") {
this.reset();
this.name=(name&&name.trim())?name.trim() :"Cổ Nguyệt Phương Nguyên";
this.skinId=CHARACTER_SKINS[skinKey]?skinKey :"phuong_nguyen";
this.region=FIVE_REGIONS[regionKey]?regionKey :"nam_cuong";
this.origin=FACTION_ORIGINS[originKey]?originKey :"righteous_clan";
const regCfg=FIVE_REGIONS[this.region];
const oriCfg=FACTION_ORIGINS[this.origin];
this.primevalStones=oriCfg.primevalStones;
this.meritPoints=oriCfg.meritPoints||0;
this.alignment=oriCfg.alignment;
this.refinementBonus=oriCfg.refinementBonus||0;
this.tradeDiscount=oriCfg.tradeDiscount||0;
this.baseMaxHp +=(oriCfg.bonusStats.hp||0) + (regCfg.bonusStats.hp||0);
this.baseAtk +=(oriCfg.bonusStats.atk||0) + (regCfg.bonusStats.atk||0);
this.baseDef +=(oriCfg.bonusStats.def||0) + (regCfg.bonusStats.def||0);
this.baseMaxMental +=(oriCfg.bonusStats.mental||0) + (regCfg.bonusStats.mental||0);
for (const item of oriCfg.initialItems) {
this.addItem(item.id,item.count);
}
if (regCfg.initialDaoMarks) {
for (const [p,val] of Object.entries(regCfg.initialDaoMarks)) {
this.addPathAttainmentExp(p,val);
}
}
if (oriCfg.extraDaoMarks) {
for (const [p,val] of Object.entries(oriCfg.extraDaoMarks)) {
this.addPathAttainmentExp(p,val);
}
}
if (this.aperture&&this.aperture.aptitude&&this.aperture.aptitude.physique) {
const phy=this.aperture.aptitude.physique;
this.mainPath=phy.favoredPaths[0];
for (const p of phy.favoredPaths) {
this.addPathAttainmentExp(p,25);
}
this.addItem("thach_khieu_gu",1);
}
this.addItem("no_le_gu_r1",2);
this.recalculateStats();
this.hp=this.maxHp;
this.mental=this.maxMental;
}
setSkin(skinKey) {
if (!CHARACTER_SKINS[skinKey]) return false;
this.skinId=skinKey;
return CHARACTER_SKINS[skinKey];
}
getSkinConfig() {
return CHARACTER_SKINS[this.skinId]||CHARACTER_SKINS.phuong_nguyen;
}
static getSkinInfo(skinKey) {
return CHARACTER_SKINS[skinKey]||CHARACTER_SKINS.phuong_nguyen;
}
static getOriginDescription(originKey,regionKey="nam_cuong") {
const ori=FACTION_ORIGINS[originKey]||FACTION_ORIGINS.righteous_clan;
const reg=FIVE_REGIONS[regionKey]||FIVE_REGIONS.nam_cuong;
return `[${reg.name} — ${ori.name}] ${ori.desc} (${reg.desc})`;
}
getRegionName() {
return (FIVE_REGIONS[this.region]&&FIVE_REGIONS[this.region].name)||"Nam Cương";
}
getFactionOriginName() {
return (FACTION_ORIGINS[this.origin]&&FACTION_ORIGINS[this.origin].name)||"Chính Đạo Gia Tộc";
}
useRelicGu(aperture) {
const ap=aperture||this.aperture;
if (!ap|| !ap.isAwakened) {
return {success:false,message:"Ngươi chưa Khai Khiếu, không thể sử dụng Xá Lợi Cổ!"};
}
if (ap.isImmortal) {
return {success:false,message:"Xá Lợi Cổ chỉ có tác dụng với Phàm Khiếu từ Nhất Chuyển đến Ngũ Chuyển!"};
}
const relicMap={
1:"bronze_relic_gu",
2:"red_iron_relic_gu",
3:"white_silver_relic_gu",
4:"yellow_gold_relic_gu",
5:"purple_crystal_relic_gu"
};
const requiredRelicId=relicMap[ap.rank];
const relicMeta=ITEM_DATABASE[requiredRelicId];
if (this.getItemCount(requiredRelicId)<=0) {
return {
success:false,
message:`Không có [${relicMeta.name}] trong hành trang! Hãy mua tại Thương Hội/Đấu Giá hoặc đổi trong Gia Tộc Khố Phòng.`
};
}
if (ap.subStage===3&&ap.wallProgress>=ap.maxWallProgress) {
return {
success:false,
message:`Ngươi đã đạt ${ap.getRealmDisplayName()} viên mãn! Hãy bấm nút 'Xung Kích Đột Phá' hoặc 'Phá Khiếu Thăng Tiên'.`
};
}
this.removeItem(requiredRelicId,1);
if (ap.subStage<3) {
ap.subStage +=1;
ap.wallProgress=0;
const rankCfg=global.ApertureSystem.MORTAL_RANKS[ap.rank];
const subCfg=global.ApertureSystem.MORTAL_SUBSTAGES[ap.subStage];
ap.maxWallProgress=Math.round(rankCfg.baseWallReq*subCfg.statMult);
if (!ap.aptitude|| !ap.aptitude.physique) {
ap.wallPressure=Math.max(8,(ap.wallPressure||0) - 55);
if (ap.wallPressure<70) ap._pressureWarned=false;
}
ap.humanQi +=8*ap.rank;
this.recalculateStats();
this.hp=this.maxHp;
return {
success:true,
message:`✨ Đã dung hợp [${relicMeta.name}]! Quang mang rực rỡ, Không Khiếu lập tức đột phá lên 【${ap.getRealmDisplayName()}】 (${ap.getApertureWallName()})!`
};
} else {
ap.wallProgress=ap.maxWallProgress;
if (!ap.aptitude|| !ap.aptitude.physique) {
ap.wallPressure=Math.max(8,(ap.wallPressure||0) - 45);
if (ap.wallPressure<70) ap._pressureWarned=false;
}
return {
success:true,
message:`✨ Đã dung hợp [${relicMeta.name}]! Khiếu Bích Tinh Mạc đạt trạng thái viên mãn 100%, sẵn sàng xung kích Đại Cảnh Giới!`
};
}
}
exploreDreamRealm(dreamId) {
const dream=DREAM_REALMS.find(d=>d.id===dreamId);
if (!dream) return {success:false,message:"Không tìm thấy Mộng Cảnh này."};
const rank=this.aperture?this.aperture.rank :1;
if (rank<dream.reqRank) {
return {
success:false,
message:`Tu vi chưa đủ! Cần đạt tối thiểu ${dream.reqRank} Chuyển để chịu đựng uy áp của [${dream.name}].`
};
}
if (this.mental<dream.mentalCost) {
return {
success:false,
message:`Tinh Thần Lực không đủ (${Math.floor(this.mental)}/${dream.mentalCost})! Hãy dùng Thanh Linh Thảo hoặc Đãng Hồn Thạch Đan để hồi phục.`
};
}
this.mental=Math.max(0,this.mental - dream.mentalCost);
const isImmortal=this.isImmortalCultivator();
const triScore=isImmortal?(this.daoMarks["Trí Đạo"]||0) :(this.pathAttainmentExp["Trí Đạo"]||0);
const honScore=isImmortal?(this.daoMarks["Hồn Đạo"]||0) :(this.pathAttainmentExp["Hồn Đạo"]||0);
const chance=Math.min(0.95,0.72 + (triScore + honScore)*0.0015);
if (Math.random()<=chance) {
this.dreamClears[dream.id]=(this.dreamClears[dream.id]||0) + 1;
const targetPaths=dream.useMainPath?[this.mainPath] :dream.paths.filter(p=>DAO_PATHS[p]);
for (const p of targetPaths) {
this.addPathAttainmentExp(p,dream.daoMarksReward);
if (isImmortal) {
this.addDaoMarks(p,dream.daoMarksReward);
}
}
if (this.aperture) {
this.aperture.humanQi +=dream.humanQiReward;
}
return {
success:true,
message:isImmortal
?`🌙 Thăm dò [${dream.name}] thành công! Hấp thu chân ý nhận +${dream.daoMarksReward.toLocaleString("vi-VN")} Đạo Ngân & Lĩnh Ngộ (${targetPaths.join(", ")}) và +${dream.humanQiReward} Nhân Khí!`
:`🌙 Thăm dò [${dream.name}] thành công! Nâng cao +${dream.daoMarksReward} Lĩnh Ngộ Lưu Phái (${targetPaths.join(", ")}) và +${dream.humanQiReward} Nhân Khí! (Phàm nhân chưa có Đạo Ngân)`
};
} else {
const minGain=Math.max(4,Math.floor(dream.daoMarksReward*0.3));
const firstPath=dream.useMainPath?this.mainPath :dream.paths[0];
this.addPathAttainmentExp(firstPath,minGain);
if (isImmortal) {
this.addDaoMarks(firstPath,minGain);
}
return {
success:false,
message:isImmortal
?`Mộng cảnh mê hoặc tâm thần khiến ngươi phải rút lui sớm, nhưng vẫn kịp lĩnh ngộ +${minGain} Đạo Ngân ${firstPath}.`
:`Mộng cảnh mê hoặc tâm thần khiến ngươi phải rút lui sớm, nhưng vẫn kịp tăng +${minGain} Lĩnh Ngộ ${firstPath}.`
};
}
}
recalculateStats() {
let rank=1;
let subStage=0;
let isImmortal=false;
let isPseudo=false;
let isDaoLord=false;
if (this.aperture&&this.aperture.isAwakened) {
rank=this.aperture.rank;
subStage=this.aperture.subStage;
isImmortal=this.aperture.isImmortal;
isPseudo=typeof this.aperture.isPseudoVenerable==="function"&&this.aperture.isPseudoVenerable();
isDaoLord=Boolean(isImmortal&&rank>=9&&this.aperture.daoLordPath);
}
const playerRankTable={
1:1.0,
2:1.85,
3:3.4,
4:6.2,
5:11.2,
6:48.0,
7:120.0,
8:295.0,
9:1450.0
};
const rankMult=playerRankTable[rank]||(isImmortal?48.0 :1.0);
let subMult=1 + subStage*0.16;
if (isImmortal) {
if (isPseudo) subMult=1.56;
else if (rank>=9) subMult=1.28 + subStage*0.18 + (isDaoLord?0.18 :0);
else subMult=1.0 + subStage*0.12;
}
const totalRealmMult=rankMult*subMult;
const curveMarks=(m)=>{
const v=Math.max(0,m||0);
if (v<=2000) return v;
return 2000 + Math.sqrt(v - 2000)*18;
};
const mainMarks=isImmortal?curveMarks(this.daoMarks[this.mainPath]||0) :curveMarks((this.pathAttainmentExp[this.mainPath]||0)*0.35);
let bonusHp=mainMarks*1.1;
let bonusAtk=mainMarks*0.24;
let bonusDef=mainMarks*0.18;
let bonusSpd=0;
let bonusMental=mainMarks*0.08;
let bonusCrit=0;
let bonusLifesteal=0;
let bonusCdRed=0;
const passivesMap=DAO_PATH_PASSIVES||{};
for (const pName of Object.keys(DAO_PATHS)) {
const rawScore=isImmortal?(this.daoMarks[pName]||0) :((this.pathAttainmentExp[pName]||0)*0.45);
if (rawScore<=0) continue;
const cm=curveMarks(rawScore);
const pf=passivesMap[pName];
if (!pf) continue;
if (pf.hp) bonusHp +=cm*pf.hp;
if (pf.atk) bonusAtk +=cm*pf.atk;
if (pf.def) bonusDef +=cm*pf.def;
if (pf.spd) bonusSpd +=cm*pf.spd;
if (pf.mental) bonusMental +=cm*pf.mental;
if (pf.crit) bonusCrit +=Math.min(0.18,cm*pf.crit*0.18);
if (pf.lifesteal) bonusLifesteal +=Math.min(0.05,cm*pf.lifesteal*0.07);
if (pf.cdRed) bonusCdRed +=Math.min(0.25,cm*pf.cdRed*0.15);
}
this.daoPassiveCrit=Math.min(0.30,bonusCrit);
this.daoPassiveLifesteal=Math.min(0.06,bonusLifesteal);
this.daoPassiveCdRed=Math.min(0.32,bonusCdRed);
let calcMaxHp=Math.round(this.baseMaxHp*totalRealmMult + bonusHp);
let calcAtk=Math.round(this.baseAtk*totalRealmMult + bonusAtk);
let calcDef=Math.round(this.baseDef*totalRealmMult + bonusDef);
let calcSpd=Math.round(this.baseSpd + (rank - 1)*8 + (isPseudo?16 :0) + Math.min(105,bonusSpd));
let calcVision=Math.round(this.baseVision + (rank - 1)*20 + Math.min(120,isImmortal?curveMarks(this.daoMarks["Không Gian Đạo"]||0)*0.08 :0));
let calcMaxMental=Math.round(this.baseMaxMental*(1 + (rank - 1)*0.38) + bonusMental);
for (const buff of this.activeBuffs) {
if (!buff.statMods) continue;
if (buff.statMods.atk) calcAtk +=buff.statMods.atk;
if (buff.statMods.def) calcDef +=buff.statMods.def;
if (buff.statMods.spd) calcSpd +=buff.statMods.spd;
if (buff.statMods.vision) calcVision +=buff.statMods.vision;
if (buff.statMods.spdMult) calcSpd=Math.round(calcSpd*buff.statMods.spdMult);
}
const gRef=global.vanCoTienDoGame;
const TS=global.VanCoTitleSystem;
if (TS&&gRef&&gRef.aperture&&gRef.aperture.isAwakened) {
TS.evaluateAndUnlock(gRef,true);
}
const eqTitle=this.getEquippedTitle();
const tBon=(eqTitle&&eqTitle.bonuses)||{};
if (tBon.hp) calcMaxHp +=tBon.hp;
if (tBon.atk) calcAtk +=tBon.atk;
if (tBon.def) calcDef +=tBon.def;
if (tBon.spd) calcSpd +=tBon.spd;
if (tBon.mental) calcMaxMental +=tBon.mental;
const nextTTrade=tBon.tradeDiscount||0;
const nextTRefine=tBon.refinementBonus||0;
const prevTTrade=this._appliedTitleTrade||0;
const prevTRefine=this._appliedTitleRefine||0;
if (nextTTrade!==prevTTrade) {
this.tradeDiscount=Math.max(0,Math.min(0.5,Number(((this.tradeDiscount||0) - prevTTrade + nextTTrade).toFixed(3))));
this._appliedTitleTrade=nextTTrade;
}
if (nextTRefine!==prevTRefine) {
this.refinementBonus=Math.max(0,Math.min(0.5,Number(((this.refinementBonus||0) - prevTRefine + nextTRefine).toFixed(3))));
this._appliedTitleRefine=nextTRefine;
}
const qm=gRef&&gRef.questManager;
if (qm&&typeof qm.getPassiveBonuses==="function") {
const pb=qm.getPassiveBonuses();
if (pb.hpPct) calcMaxHp=Math.round(calcMaxHp*(1 + pb.hpPct));
if (pb.atkPct) calcAtk=Math.round(calcAtk*(1 + pb.atkPct));
if (pb.defPct) calcDef=Math.round(calcDef*(1 + pb.defPct));
if (pb.mentalPct) calcMaxMental=Math.round(calcMaxMental*(1 + pb.mentalPct));
}
const gsRoleRef=gRef&&gRef.guSystem;
if (gsRoleRef&&typeof gsRoleRef.getRolePassiveBonuses==="function") {
const rb=gsRoleRef.getRolePassiveBonuses();
if (rb.hpPct) calcMaxHp=Math.round(calcMaxHp*(1 + rb.hpPct));
if (rb.atkPct) calcAtk=Math.round(calcAtk*(1 + rb.atkPct));
if (rb.defPct) calcDef=Math.round(calcDef*(1 + rb.defPct));
if (rb.spdPct) calcSpd=Math.round(calcSpd*(1 + rb.spdPct));
if (rb.visionAdd) calcVision +=rb.visionAdd;
if (rb.critAdd) this.daoPassiveCrit=Math.min(0.65,(this.daoPassiveCrit||0) + rb.critAdd);
if (rb.lifestealAdd) this.daoPassiveLifesteal=Math.min(0.10,(this.daoPassiveLifesteal||0) + rb.lifestealAdd);
}
const GP=global.VanCoGuProfileSystem;
if (GP&&gsRoleRef&&typeof GP.computeEquippedLoadoutSummary==="function") {
const eqB=GP.computeEquippedLoadoutSummary(gsRoleRef);
if (eqB.hpPct) calcMaxHp=Math.round(calcMaxHp*(1 + eqB.hpPct));
if (eqB.atkPct) calcAtk=Math.round(calcAtk*(1 + eqB.atkPct));
if (eqB.defPct) calcDef=Math.round(calcDef*(1 + eqB.defPct));
if (eqB.spdAdd) calcSpd +=eqB.spdAdd;
if (eqB.mentalPct) calcMaxMental=Math.round(calcMaxMental*(1 + eqB.mentalPct));
if (eqB.critAdd) this.daoPassiveCrit=Math.min(0.70,(this.daoPassiveCrit||0) + eqB.critAdd);
if (eqB.lifestealAdd) this.daoPassiveLifesteal=Math.min(0.14,(this.daoPassiveLifesteal||0) + eqB.lifestealAdd);
if (eqB.cdRedPct) this.daoPassiveCdRed=Math.min(0.45,(this.daoPassiveCdRed||0) + eqB.cdRedPct);
}
if (this.isSprinting&&this.stamina>5) {
calcSpd=Math.round(calcSpd*1.42);
}
this.maxHp=Math.max(10,calcMaxHp);
this.hp=Math.min(this.hp,this.maxHp);
this.atk=Math.max(1,calcAtk);
this.def=Math.max(0,calcDef);
this.spd=Math.max(40,calcSpd);
this.vision=Math.max(120,calcVision);
this.maxMental=Math.max(20,calcMaxMental);
this.mental=Math.min(this.mental,this.maxMental);
}

grantPermanentPureStats(deltas={},opts={}) {
if (!deltas||typeof deltas!=="object") return {changed:false,parts:[]};
const parts=[];
let changed=false;
const prevMaxHp=this.maxHp||100;
const prevMaxMental=this.maxMental||100;
if (deltas.hp>0) {
const add=Math.round(deltas.hp);
this.baseMaxHp=Math.min(50000,(this.baseMaxHp||110) + add);
parts.push(`+${add} HP Thuần`);
changed=true;
}
if (deltas.atk>0) {
const add=Math.round(deltas.atk);
this.baseAtk=Math.min(10000,(this.baseAtk||14) + add);
parts.push(`+${add} ST Thuần`);
changed=true;
}
if (deltas.def>0) {
const add=Math.round(deltas.def);
this.baseDef=Math.min(10000,(this.baseDef||6) + add);
parts.push(`+${add} DEF Thuần`);
changed=true;
}
if (deltas.spd>0) {
const add=Math.round(deltas.spd);
const nextSpd=Math.min(480,(this.baseSpd||140) + add);
const actualAdd=nextSpd - (this.baseSpd||140);
if (actualAdd>0) {
this.baseSpd=nextSpd;
parts.push(`+${actualAdd} SPD Thuần`);
changed=true;
}
}
if (deltas.mental>0) {
const add=Math.round(deltas.mental);
this.baseMaxMental=Math.min(20000,(this.baseMaxMental||100) + add);
parts.push(`+${add} Tinh Thần Thuần`);
changed=true;
}
if (changed) {
this.recalculateStats();
const hpGain=Math.max(0,this.maxHp - prevMaxHp);
const mGain=Math.max(0,this.maxMental - prevMaxMental);
if (opts.fullHeal) this.hp=this.maxHp;
else if (hpGain>0&&this.hp>0) this.hp=Math.min(this.maxHp,this.hp + hpGain);
if (mGain>0) this.mental=Math.min(this.maxMental,this.mental + mGain);
}
return {changed,parts,hpGain:Math.max(0,this.maxHp - prevMaxHp),atkNow:this.atk,defNow:this.def};
}
getBodyTrainingOptions() {
if (!this.bodyTrainLevels||typeof this.bodyTrainLevels!=="object") {
this.bodyTrainLevels={hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0};
}
const lv=this.bodyTrainLevels;
const ap=this.aperture;
const rank=(ap&&ap.rank)?ap.rank :1;
const isImm=Boolean(ap&&ap.isImmortal);
const multMap={1:1.0,2:1.85,3:3.4,4:6.2,5:11.2,6:48.0,7:120.0,8:295.0,9:1450.0};
const rM=multMap[rank]||1.0;
const sM=isImm?((typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable())?1.56 :(1 + (ap.subStage||0)*0.12)) :(1 + (ap.subStage||0)*0.16);
const realmMult=rM*sM;
const mMult=1 + (rank - 1)*0.38;
const itemCount=(ids)=>{
let total=0;
for (const id of ids) total +=this.getItemCount(id);
return total;
};
return [
{
id:"hp",icon:"❤️",name:"Rèn Khí Huyết (+HP Thuần)",color:"#ff6b6b",
level:lv.hp||0,
gains:{hp:15},
previewText:`+15 HP Thuần (≈ +${Math.round(15*realmMult).toLocaleString("vi-VN")} HP thực tế)`,
costStones:Math.round(90 + (lv.hp||0)*45),
matIds:["beast_blood_core","ration_meat","desolate_beast_meat"],
matLabel:"Tinh Huyết / Thịt Thú",
matCount:1,
hasMat:itemCount(["beast_blood_core","ration_meat","desolate_beast_meat"])>=1,
fallbackExtraStones:60
},
{
id:"atk",icon:"⚔️",name:"Rèn Sát Lực (+ST Thuần / ATK)",color:"#ff9f43",
level:lv.atk||0,
gains:{atk:3},
previewText:`+3 ST Thuần (≈ +${Math.round(3*realmMult).toLocaleString("vi-VN")} ATK thực tế & cộng thẳng vào chiêu!)`,
costStones:Math.round(110 + (lv.atk||0)*55),
matIds:["red_iron_ore","bronze_ore","earth_fire_core","thunder_crystal"],
matLabel:"Khoáng Thạch / Tinh Hạch",
matCount:1,
hasMat:itemCount(["red_iron_ore","bronze_ore","earth_fire_core","thunder_crystal"])>=1,
fallbackExtraStones:75
},
{
id:"def",icon:"🛡️",name:"Tôi Luyện Thiết Cốt (+DEF Thuần)",color:"#ffd700",
level:lv.def||0,
gains:{def:2},
previewText:`+2 DEF Thuần (≈ +${Math.round(2*realmMult).toLocaleString("vi-VN")} DEF thực tế)`,
costStones:Math.round(100 + (lv.def||0)*50),
matIds:["jade_bone","yellow_earth_sand","bronze_ore","ice_essence_shard"],
matLabel:"Cốt Tủy / Tinh Sa / Khoáng",
matCount:1,
hasMat:itemCount(["jade_bone","yellow_earth_sand","bronze_ore","ice_essence_shard"])>=1,
fallbackExtraStones:65
},
{
id:"spd",icon:"💨",name:"Rèn Thân Pháp (+SPD Thuần)",color:"#4ce6ff",
level:lv.spd||0,
maxLevel:85,
gains:{spd:4},
previewText:`+4 Tốc Độ Thuần (Gốc hiện tại: ${this.baseSpd}/480)`,
costStones:Math.round(105 + (lv.spd||0)*52),
matIds:["wind_essence_crystal","spirit_herb","spring_water_pearl"],
matLabel:"Phong Tinh / Linh Thảo",
matCount:1,
hasMat:itemCount(["wind_essence_crystal","spirit_herb","spring_water_pearl"])>=1,
fallbackExtraStones:65
},
{
id:"mental",icon:"🧠",name:"Ôn Dưỡng Thần Hồn (+Tinh Thần)",color:"#c278ff",
level:lv.mental||0,
gains:{mental:10},
previewText:`+10 Tinh Thần Thuần (≈ +${Math.round(10*mMult).toLocaleString("vi-VN")} Tinh Thần thực tế)`,
costStones:Math.round(95 + (lv.mental||0)*48),
matIds:["soul_crystal","moon_orchid","spirit_liquor","star_wisdom_fruit"],
matLabel:"Đãng Hồn / Nguyệt Lan / Linh Tửu",
matCount:1,
hasMat:itemCount(["soul_crystal","moon_orchid","spirit_liquor","star_wisdom_fruit"])>=1,
fallbackExtraStones:70
},
{
id:"balanced",icon:"🔥",name:"Bồi Nguyên Toàn Thân (Cống Hiến + Nhân Khí)",color:"#7ef7c4",
level:lv.balanced||0,
gains:{hp:14,atk:3,def:2,spd:2,mental:8},
previewText:`+14 HP, +3 ST, +2 DEF, +2 SPD, +8 Tinh Thần thuần!`,
costMerit:Math.round(120 + (lv.balanced||0)*60),
costHumanQi:Math.round(8 + Math.min(40,(lv.balanced||0)*2))
},
{
id:"immortal",icon:"🌟",name:"Tẩy Tủy Tiên Thai (Cổ Tiên • Tiên Thạch)",color:"#ffd700",
level:lv.immortal||0,
reqImmortal:true,
gains:{hp:50,atk:10,def:7,spd:5,mental:28},
previewText:`+50 HP, +10 ST, +7 DEF, +5 SPD, +28 Tinh Thần thuần (≈ +${Math.round(50*realmMult).toLocaleString("vi-VN")} HP & +${Math.round(10*realmMult).toLocaleString("vi-VN")} ATK)!`,
costImmortal:Math.max(2,2 + Math.floor((lv.immortal||0)/2))
}
];
}
trainBodyStat(kind,times=1) {
const count=Math.max(1,Math.min(10,Math.floor(Number(times)||1)));
let done=0;
let lastErr="";
const totGains={hp:0,atk:0,def:0,spd:0,mental:0};
for (let t=0;t<count;t++) {
const opts=this.getBodyTrainingOptions();
const opt=opts.find(o=>o.id===kind);
if (!opt) {lastErr="Hạng mục rèn luyện không tồn tại.";break;}
if (opt.reqImmortal&&(!this.aperture|| !this.aperture.isImmortal)) {
lastErr="Chỉ Cổ Tiên (Lục Chuyển trở lên) mới có thể Tẩy Tủy Tiên Thai!";
break;
}
if (opt.maxLevel&&opt.level>=opt.maxLevel) {
lastErr=`【${opt.name}】 đã đạt giới hạn tối đa (Lv.${opt.maxLevel})!`;
break;
}
if (opt.id==="spd"&&(this.baseSpd||140)>=480) {
lastErr="Tốc Độ Thuần (SPD gốc) đã đạt cực hạn 480!";
break;
}
if (opt.costImmortal>0) {
if ((this.immortalStones||0)<opt.costImmortal) {
lastErr=`Thiếu Tiên Nguyên Thạch (Cần 🌟 ${opt.costImmortal})!`;
break;
}
this.consumeItem("immortal_stone",opt.costImmortal);
} else if (opt.costMerit>0||opt.costHumanQi>0) {
if ((this.meritPoints||0)<(opt.costMerit||0)) {
lastErr=`Thiếu Điểm Cống Hiến (Cần 🏅 ${opt.costMerit})!`;
break;
}
if (!this.aperture||(this.aperture.humanQi||0)<(opt.costHumanQi||0)) {
lastErr=`Thiếu Nhân Khí (Cần ☯ ${opt.costHumanQi})!`;
break;
}
this.meritPoints -=opt.costMerit;
this.aperture.humanQi -=opt.costHumanQi;
} else {
const useMat=opt.hasMat;
const needStones=useMat?opt.costStones :(opt.costStones + (opt.fallbackExtraStones||0));
if (this.primevalStones<needStones) {
lastErr=`Thiếu Nguyên Thạch (Cần 💎 ${needStones.toLocaleString("vi-VN")}${!useMat?` — có ${opt.matLabel} sẽ rẻ hơn` :""})!`;
break;
}
this.primevalStones -=needStones;
if (useMat&&Array.isArray(opt.matIds)) {
for (const mid of opt.matIds) {
if (this.getItemCount(mid)>=1) {this.consumeItem(mid,1);break;}
}
}
}
this.bodyTrainLevels[opt.id]=(this.bodyTrainLevels[opt.id]||0) + 1;
for (const k of Object.keys(opt.gains)) {
totGains[k]=(totGains[k]||0) + opt.gains[k];
}
done +=1;
}
if (done===0) return {success:false,message:lastErr||"Không đủ tài nguyên rèn luyện."};
const res=this.grantPermanentPureStats(totGains);
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
return {
success:true,
done,
message:`💪 [Luyện Thể x${done}] Thành công! Nhận vĩnh viễn: ${res.parts.join(", ")} (HP tối đa: ${this.maxHp.toLocaleString("vi-VN")} • ATK: ${this.atk.toLocaleString("vi-VN")} • DEF: ${this.def.toLocaleString("vi-VN")})!`
};
}

isImmortalCultivator() {
return Boolean(this.aperture&&this.aperture.isImmortal);
}
getEffectiveDaoMarks(pathName) {
if (!this.isImmortalCultivator()) return 0;
return Math.max(0,this.daoMarks[pathName]||0);
}
getPathAttainmentProgress(pathName) {
const exp=(this.pathAttainmentExp&&this.pathAttainmentExp[pathName])||0;
return _getPathAttainmentInfo(exp);
}
_updatePathAttainmentLabel(pathName) {
const info=this.getPathAttainmentProgress(pathName);
this.pathAttainment[pathName]=info.name;
return info;
}
addPathAttainmentExp(pathName,amount=1,opts={}) {
if (!DAO_PATHS[pathName]|| !Number.isFinite(Number(amount))||Number(amount)<=0) return false;
const gain=Math.max(1,Math.round(Number(amount)));
const prevInfo=this.getPathAttainmentProgress(pathName);
this.pathAttainmentExp[pathName]=Math.max(0,(this.pathAttainmentExp[pathName]||0) + gain);
const nextInfo=this._updatePathAttainmentLabel(pathName);
if (!this.isImmortalCultivator()) {
let highestPath=this.mainPath;
let highestVal=this.pathAttainmentExp[highestPath]||0;
for (const [p,val] of Object.entries(this.pathAttainmentExp)) {
if (val>highestVal) {
highestVal=val;
highestPath=p;
}
}
this.mainPath=highestPath;
}
if (nextInfo.index>prevInfo.index) {
this.recalculateStats();
if (!opts||opts.silent!==true) {
const gRef=global.vanCoTienDoGame;
const msg=`✨ [ĐỐN NGỘ LƯU PHÁI] 【${pathName}】 đột phá cảnh giới: ${prevInfo.name} → 【${nextInfo.name}】 (${nextInfo.perk})!`;
if (gRef&&gRef.ui&&typeof gRef.ui.addLog==="function") {
gRef.ui.addLog(msg,"cultivation");
}
if (gRef&&gRef.currentScreen==="battle"&&gRef.combat&&typeof gRef.combat.spawnFloatingText==="function") {
gRef.combat.spawnFloatingText(this.x,this.y - 52,`✨ ${pathName} → ${nextInfo.name}!`,nextInfo.color||"#ffd700");
}
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
}
}
return true;
}
grantInitialImmortalDaoMarks() {
if (!this.isImmortalCultivator()) return;
const regCfg=FIVE_REGIONS[this.region];
const oriCfg=FACTION_ORIGINS[this.origin];
if (regCfg&&regCfg.initialDaoMarks) {
for (const [p,val] of Object.entries(regCfg.initialDaoMarks)) {
this.addDaoMarks(p,val*15);
}
}
if (oriCfg&&oriCfg.extraDaoMarks) {
for (const [p,val] of Object.entries(oriCfg.extraDaoMarks)) {
this.addDaoMarks(p,val*15);
}
}
if (this.aperture&&this.aperture.aptitude&&this.aperture.aptitude.physique) {
for (const p of this.aperture.aptitude.physique.favoredPaths) {
this.addDaoMarks(p,350);
}
}
this.addDaoMarks(this.mainPath,200);
}
addDaoMarks(pathName,amount=1) {
if (!DAO_PATHS[pathName]) return false;
if (!this.isImmortalCultivator()) {
this.daoMarks[pathName]=0;
return false;
}
this.daoMarks[pathName]=Math.max(0,(this.daoMarks[pathName]||0) + amount);
let highestPath=this.mainPath;
let highestVal=this.daoMarks[highestPath]||0;
for (const [p,val] of Object.entries(this.daoMarks)) {
if (val>highestVal) {
highestVal=val;
highestPath=p;
}
}
this.mainPath=highestPath;
this._updatePathAttainmentLabel(pathName);
this.recalculateStats();
return true;
}
addDaoMarksFromTribulation(totalMarks,mainRatio=0.80,attainmentExpTotal=0) {
if (!this.isImmortalCultivator()) return false;
const mainShare=Math.floor(totalMarks*mainRatio);
const rest=Math.max(0,totalMarks - mainShare);
const pathInfo=DAO_PATHS[this.mainPath];
const secondary=(pathInfo&&pathInfo.synergyWith&&pathInfo.synergyWith[0])||"Luyện Đạo";
this.addDaoMarks(this.mainPath,mainShare);
if (rest>0) {
this.addDaoMarks(secondary,rest);
}
if (attainmentExpTotal>0) {
const expMain=Math.max(1,Math.floor(attainmentExpTotal*mainRatio));
const expRest=Math.max(0,Math.floor(attainmentExpTotal) - expMain);
this.addPathAttainmentExp(this.mainPath,expMain);
if (expRest>0) this.addPathAttainmentExp(secondary,expRest);
}
return true;
}
calculateDaoAmplification(primaryPath,secondaryPaths=[]) {
const sameMarks=this.getEffectiveDaoMarks(primaryPath);
let amplification=1.0;
if (sameMarks<=2000) {
amplification +=sameMarks / 2000;
} else {
amplification +=1.0 + Math.sqrt((sameMarks - 2000) / 10000)*0.45;
}
if (
this.aperture&&
this.aperture.aptitude&&
this.aperture.aptitude.physique&&
!this.aperture.tenExtremeSealed&&
this.aperture.aptitude.physique.favoredPaths.includes(primaryPath)
) {
amplification +=this.aperture.aptitude.physique.guPowerBonus;
}
const attInfo=this.getPathAttainmentProgress(primaryPath);
if (attInfo&&attInfo.ampBonus>0) {
amplification +=attInfo.ampBonus;
}
const pathInfo=DAO_PATHS[primaryPath];
let conflictPenalty=0;
if (pathInfo) {
for (const secPath of secondaryPaths) {
if (pathInfo.conflictWith.includes(secPath)) {
conflictPenalty +=attInfo?attInfo.conflictPenalty :0.25;
} else if (pathInfo.synergyWith.includes(secPath)) {
amplification +=0.14;
}
}
}
let daoLordBonusMult=1.0;
if (this.aperture&&this.aperture.rank>=9&&this.aperture.daoLordPath===primaryPath) {
const refinedNat=this.aperture.naturalDaoMarksRefined||0;
daoLordBonusMult=1.35 + Math.min(0.35,refinedNat / 500000);
}
const finalMultiplier=Math.max(0.45,Number(((amplification - conflictPenalty)*daoLordBonusMult).toFixed(2)));
return {
multiplier:finalMultiplier,
sameMarks:sameMarks,
conflictPenalty:Number(conflictPenalty.toFixed(2)),
hasConflict:conflictPenalty>0.12,
isDaoLordPath:daoLordBonusMult>1.0
};
}
update(dt,input,mapManager) {
let buffChanged=false;
for (let i=this.activeBuffs.length - 1;i>=0;i--) {
this.activeBuffs[i].duration -=dt;
if (this.activeBuffs[i].duration<=0) {
this.activeBuffs.splice(i,1);
buffChanged=true;
}
}
if (buffChanged) this.recalculateStats();
if (this.mental<this.maxMental) {
const mentalRegen=Math.max(1.5,this.maxMental*0.015);
this.mental=Math.min(this.maxMental,this.mental + mentalRegen*dt);
}
const _sinceDmgMs=performance.now() - (this.lastDamagedAt||0);
if (this.hp>0&&this.hp<this.maxHp&& !this.postDeathWounded&&_sinceDmgMs>=4000) {
const hpRegen=Math.max(0.25,this.maxHp*0.0006);
this.hp=Math.min(this.maxHp,this.hp + hpRegen*dt);
}
if (input&&typeof input.mouseWorldX==="number"&&typeof input.mouseWorldY==="number") {
this.aimAngle=Math.atan2(input.mouseWorldY - this.y,input.mouseWorldX - this.x);
}
let moveX=0;
let moveY=0;
if (input&&(Math.abs(input.analogX||0)>0.05||Math.abs(input.analogY||0)>0.05)) {
moveX=input.analogX;
moveY=input.analogY;
} else if (input) {
if (input.up) moveY -=1;
if (input.down) moveY +=1;
if (input.left) moveX -=1;
if (input.right) moveX +=1;
}
this.isMoving=(moveX!==0||moveY!==0);
const wantsSprint=Boolean(input&&input.sprint&&this.isMoving&&this.stamina>5);
if (wantsSprint!==this.isSprinting) {
this.isSprinting=wantsSprint;
this.recalculateStats();
}
// Vertical Jump Physics (Gravity & Smooth Landing)
if (this.isJumping||this.z>0||this.vz!==0) {
this.z +=this.vz*dt;
this.vz -=980*dt;
if (this.z<=0) {
const landedHard=(this.vz< -180);
this.z=0;
this.vz=0;
this.isJumping=false;
this.jumpCount=0;
this.jumpSquash=landedHard? -0.22 : -0.10;
// If player vaulted over a rock and landed directly on an interior wall tile, nudge cleanly out!
if (mapManager&& !mapManager.isWalkable(this.x,this.y,this.radius,0)) {
const safe=mapManager.getRandomWalkablePoint(this.x,this.y,16,80);
if (safe) {this.x=safe.x;this.y=safe.y;}
}
if (mapManager&&typeof mapManager.isWaterAt==="function"&&mapManager.isWaterAt(this.x,this.y)) {
mapManager.spawnWaterRipple(this.x,this.y + 8,true);
this._spawnJumpRing(this.x,this.y + 8,"#7ef7f0",28,true);
} else if (landedHard) {
this._spawnJumpRing(this.x,this.y + 10,"rgba(226,191,117,0.65)",22,false);
}
}
}
if (Math.abs(this.jumpSquash)>0.005) {
this.jumpSquash *=Math.max(0,1 - dt*14);
} else {
this.jumpSquash=0;
}
if (this._jumpRings&&this._jumpRings.length>0) {
for (let i=this._jumpRings.length - 1;i>=0;i--) {
this._jumpRings[i].life -=dt;
if (this._jumpRings[i].life<=0) this._jumpRings.splice(i,1);
}
}

// On water: NEVER walk! Must either FLY across (if holding flying Gu & sprinting/buffed) or SWIM!
const onWater=Boolean(mapManager&&typeof mapManager.isWaterAt==="function"&&mapManager.isWaterAt(this.x,this.y));
const _gRefW=global.vanCoTienDoGame;
const _inNoGuStage=Boolean(_gRefW&&_gRefW.activeStage&&_gRefW.activeStage.id==="stage_21");
const _isBoardedHouse=Boolean(_gRefW&&_gRefW.guHouse&&_gRefW.guHouse.isBoarded);
let _flyOverInfo=null;
if (onWater&& !_inNoGuStage&& !_isBoardedHouse&&_gRefW&&_gRefW.guSystem&&typeof _gRefW.guSystem.getFlightSupportInfo==="function") {
const fi=_gRefW.guSystem.getFlightSupportInfo();
if (fi&&fi.canFly) _flyOverInfo=fi;
}
this._waterFlyInfo=_flyOverInfo;
this.isFlyingOverWater=Boolean(onWater&&this.z<=2&& !_isBoardedHouse&&_flyOverInfo);
this.isSwimming=Boolean(onWater&&this.z<=2&& !_isBoardedHouse&& !this.isFlyingOverWater);
this.isInWater=this.isSwimming;

if (this.isMoving) {
const len=Math.hypot(moveX,moveY);
moveX /=len;
moveY /=len;
this.facing=global.CharacterArtRenderer
?global.CharacterArtRenderer.facingFromVector(moveX,moveY,this.facing)
:(Math.abs(moveX)>Math.abs(moveY)?(moveX>0?"right" :"left") :(moveY>0?"down" :"up"));
this.walkPhase=(this.walkPhase||0) + dt*(this.isSwimming?8.4 :(this.isSprinting?13.2 :9.6));
// Swimming slows to 0.68x; flying across water with flying Gu gets 1.12x glide!
const terrainMult=this.z>4?1.08 :(this.isFlyingOverWater?1.12 :(this.isSwimming?0.68 :1.0));
this.vx=moveX*this.spd*terrainMult;
this.vy=moveY*this.spd*terrainMult;
const nextX=this.x + this.vx*dt;
const nextY=this.y + this.vy*dt;
if (!mapManager||mapManager.isWalkable(nextX,this.y,this.radius,this.z)) {
this.x=nextX;
}
if (!mapManager||mapManager.isWalkable(this.x,nextY,this.radius,this.z)) {
this.y=nextY;
}
const staminaDrain=this.isSprinting?4.0 :0.25;
this.stamina=Math.max(0,this.stamina - staminaDrain*dt);
if (this.isInWater&&mapManager&&typeof mapManager.spawnWaterRipple==="function") {
this._waterRippleTimer -=dt;
if (this._waterRippleTimer<=0) {
this._waterRippleTimer=this.isSprinting?0.16 :0.24;
mapManager.spawnWaterRipple(this.x,this.y + 10,false);
}
}
} else {
this.vx=0;
this.vy=0;
if (this.stamina<this.maxStamina) {
this.stamina=Math.min(this.maxStamina,this.stamina + 2.0*dt);
}
if (this.isInWater&&mapManager&&typeof mapManager.spawnWaterRipple==="function") {
this._waterRippleTimer -=dt;
if (this._waterRippleTimer<=0) {
this._waterRippleTimer=0.72;
mapManager.spawnWaterRipple(this.x,this.y + 10,false);
}
}
}
if (this.attackAnimCooldown>0) {
this.attackAnimCooldown -=dt;
this.animState="attack";
} else if (this.isSwimming) {
this.animState="swim";
} else if (this.isMoving) {
this.animState=this.isSprinting?"run" :"walk";
} else {
this.animState="idle";
}
const _gReg=global.vanCoTienDoGame;
if (this.hp>0&&this.hp<this.maxHp&& !this.postDeathWounded&&_gReg&&_gReg.guSystem&&typeof _gReg.guSystem.getRolePassiveBonuses==="function") {
const _rbU=_gReg.guSystem.getRolePassiveBonuses();
if (_rbU.hpRegenPctPerSec>0) {
const _inHitDelay=(performance.now() - (this.lastDamagedAt||0))<4000;
const _regEff=_inHitDelay?0.45 :1.0;
this.hp=Math.min(this.maxHp,this.hp + this.maxHp*_rbU.hpRegenPctPerSec*_regEff*dt);
}
}
this.animTimer +=dt*(this.isSprinting?10 :6);
this.animFrame=Math.floor(this.animTimer) % 4;
}
triggerAttackAnimation() {
this.attackAnimCooldown=0.25;
}
_spawnJumpRing(x,y,color="#7ef7c4",maxR=28,isSplash=false) {
if (!this._jumpRings) this._jumpRings=[];
if (this._jumpRings.length>=10) this._jumpRings.shift();
this._jumpRings.push({x,y,color,maxR,isSplash,life:0.34,maxLife:0.34});
}
triggerJump(mapManager=null) {
if (this.hp<=0) return false;
const inSwimWater=Boolean(this.isSwimming||(this.isInWater&& !this.isFlyingOverWater&&this.z<=2));
if (inSwimWater) return {jumped:false,blockedBySwim:true};
if (this.jumpCount>=1||this.z>2) return false;
this.vz=345;
this.z=Math.max(this.z,2);
this.jumpCount=1;
this.isJumping=true;
this.jumpSquash=0.18;
this._spawnJumpRing(this.x,this.y + 12,"rgba(255,234,167,0.68)",24,false);
return {jumped:true,isDoubleJump:false};
}
addBuff(buffData) {
const existingIdx=this.activeBuffs.findIndex(b=>b.id===buffData.id);
const newBuff={
id:buffData.id,
name:buffData.name||"Cổ Thuật",
icon:buffData.icon||"✨",
duration:buffData.duration||8,
maxDuration:buffData.duration||8,
statMods:buffData.statMods||{},
shieldHp:buffData.shieldHp||0,
visualColor:buffData.visualColor||"#e0be77"
};
if (existingIdx>=0) {
this.activeBuffs[existingIdx]=newBuff;
} else {
this.activeBuffs.push(newBuff);
}
this.recalculateStats();
}
takeDamage(rawDamage,sourceName="Đòn tấn công",attackerRank=null,attackerRef=null) {
let effRaw=rawDamage;
if (!sourceName.includes("Khiếu Bích")&& !sourceName.includes("Đồng Hóa")) {
const pRank=this.aperture?(this.aperture.rank||1) :1;
const effAtkRank=(attackerRef&&attackerRef.isVenerable)?9 :(attackerRank||(attackerRef&&attackerRef.rank)||null);
if (pRank>=9&&effAtkRank&&effAtkRank<9) {
const atkIsPseudo=Boolean(attackerRef&&(attackerRef.isPseudoVenerable||String(attackerRef.rankBadge||"").includes("Á Tiên Tôn")));
effRaw=Math.max(1,effRaw*(atkIsPseudo?0.05 :0.01));
}
}
let actualDamage=effRaw;
if (!sourceName.includes("Khiếu Bích")&& !sourceName.includes("Đồng Hóa")) {
// Mọi đòn đánh đều xuyên tối thiểu 20% sát thương sau áp chế cảnh giới qua phòng ngự
const minPenetration=Math.max(1,effRaw*0.20);
actualDamage=Math.max(minPenetration,effRaw - this.def*0.55);
}
for (const buff of this.activeBuffs) {
if (buff.shieldHp&&buff.shieldHp>0) {
const absorbed=Math.min(buff.shieldHp,actualDamage);
buff.shieldHp -=absorbed;
actualDamage -=absorbed;
if (buff.shieldHp<=0) buff.duration=0;
if (actualDamage<=0) break;
}
}
if (actualDamage>0) this.lastDamagedAt=performance.now();
this.hp=Math.max(0,Number((this.hp - actualDamage).toFixed(1)));
const diedNow=(this.hp<=0);
if (diedNow) {
this.hp=0;
this.isDeadVisual=true;
const gRef=global.vanCoTienDoGame;
if (gRef&& !gRef.isPermadead&& !gRef._deathModalActive&&typeof gRef.handlePlayerDeath==="function") {
if (gRef.currentScreen==="battle") {
const stName=gRef.activeStage?gRef.activeStage.name :"Bản Đồ Lịch Luyện";
gRef.handlePlayerDeath(stName,{context:"battle"});
} else if (gRef.fiveRegions&&gRef.fiveRegions.explorer&&gRef.fiveRegions.explorer.active) {
const ex=gRef.fiveRegions.explorer;
const regName=(ex.regionCfg&&ex.regionCfg.name)?`Ngũ Vực — ${ex.regionCfg.name}` :"Ngũ Vực";
gRef.handlePlayerDeath(regName,{context:"five_regions",explorer:ex});
} else if (gRef.blessedLand&&gRef.blessedLand.explorer&&gRef.blessedLand.explorer.active) {
const _blNm=(gRef.aperture&&gRef.aperture.rank>=8)?"Động Thiên" :"Phúc Địa";gRef.handlePlayerDeath(_blNm,{context:"blessed_land",explorer:gRef.blessedLand.explorer});
}
}
}
return {
damageTaken:Number(actualDamage.toFixed(1)),
isDead:diedNow,
source:sourceName
};
}
heal(amount) {
if (this.hp<=0||this.isDeadVisual) return 0;
const before=this.hp;
this.hp=Math.min(this.maxHp,Number((this.hp + amount).toFixed(1)));
if (this.hp>before) this.postDeathWounded=false;
return Number((this.hp - before).toFixed(1));
}
addItem(itemId,count=1) {
if (!ITEM_DATABASE[itemId]||count<=0) return false;
if (itemId==="primeval_stone") {
this.primevalStones +=count;
return true;
}
if (itemId==="immortal_stone") {
this.immortalStones +=count;
const existing=this.inventory.find(i=>i.id===itemId);
if (existing) existing.count +=count;
else this.inventory.push({id:itemId,count:count});
return true;
}
const existing=this.inventory.find(i=>i.id===itemId);
if (existing) {
existing.count +=count;
} else {
this.inventory.push({id:itemId,count:count});
}
return true;
}
removeItem(itemId,count=1) {
if (itemId==="primeval_stone") {
if (this.primevalStones<count) return false;
this.primevalStones -=count;
return true;
}
const idx=this.inventory.findIndex(i=>i.id===itemId);
if (itemId==="immortal_stone") {
const invCount=idx>=0?this.inventory[idx].count :0;
const available=Math.max(this.immortalStones||0,invCount);
if (available<count) return false;
const nextVal=Math.max(0,available - count);
this.immortalStones=nextVal;
if (idx>=0) {
if (nextVal<=0) this.inventory.splice(idx,1);
else this.inventory[idx].count=nextVal;
} else if (nextVal>0) {
this.inventory.push({id:"immortal_stone",count:nextVal});
}
return true;
}
if (idx=== -1||this.inventory[idx].count<count) return false;
this.inventory[idx].count -=count;
if (this.inventory[idx].count<=0) {
this.inventory.splice(idx,1);
}
return true;
}
consumeItem(itemId,count=1) {
return this.removeItem(itemId,count);
}
getItemCount(itemId) {
if (itemId==="primeval_stone") return this.primevalStones;
const found=this.inventory.find(i=>i.id===itemId);
return found?found.count :0;
}
useItem(itemId) {
const meta=ITEM_DATABASE[itemId];
if (!meta) return {success:false,message:"Vật phẩm không tồn tại."};
if (this.getItemCount(itemId)<=0) {
return {success:false,message:`Không còn ${meta.name} trong hành trang.`};
}
if (meta.category==="relic_gu") {
if (!this.aperture||this.aperture.rank!==meta.targetRank) {
return {
success:false,
message:`[${meta.name}] chỉ dùng được khi ngươi đang ở cảnh giới ${meta.targetRank} Chuyển!`
};
}
return this.useRelicGu(this.aperture);
}
if (meta.category==="physique_gu") {
if (!this.aperture) {
return {success:false,message:"Chưa có dữ liệu Không Khiếu!"};
}
let res={success:false,message:"Không thể sử dụng Cổ Trùng này."};
if (itemId==="am_duong_chuyen_than_gu"&&typeof this.aperture.applyYinYangRotationGu==="function") {
res=this.aperture.applyYinYangRotationGu();
} else if (itemId==="thach_khieu_gu"&&typeof this.aperture.applyStoneApertureGu==="function") {
res=this.aperture.applyStoneApertureGu();
} else if (itemId==="tinh_khieu_dinh_nguyen_gu"&&typeof this.aperture.applyFreezePressureGu==="function") {
res=this.aperture.applyFreezePressureGu();
}
if (res.success) {
this.removeItem(itemId,1);
this.recalculateStats();
}
return res;
}
if (itemId==="immortal_stone") {
if (!this.aperture|| !this.aperture.isImmortal) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên mới có thể luyện hóa Tiên Nguyên Thạch thành Tiên Nguyên!"};
}
this.removeItem(itemId,1);
const curRank=this.aperture.rank||6;
const gainBeads=5;
this.aperture.immortalEssence[curRank]=Number(((this.aperture.immortalEssence[curRank]||0) + gainBeads).toFixed(2));
const essName=this.aperture.getEssenceQualityName?this.aperture.getEssenceQualityName() :"Tiên Nguyên";
return {success:true,message:`🌟 Đã luyện hóa 1 Tiên Nguyên Thạch thành +${gainBeads} viên ${essName}!`};
}
if (itemId==="aperture_shard") {
if (!this.aperture|| !this.aperture.isImmortal|| !this.aperture.immortalAperture) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên (đã có Tiên Khiếu) mới có thể dung hợp Mảnh Vỡ Tiên Khiếu!"};
}
this.removeItem(itemId,1);
const acreGain=750;
const daoGain=150;
this.aperture.immortalAperture.spaceAcres=(this.aperture.immortalAperture.spaceAcres||2500) + acreGain;
this.addDaoMarks(this.mainPath||"Không Gian Đạo",daoGain);
this.addPathAttainmentExp(this.mainPath||"Không Gian Đạo",90);
return {success:true,message:`🌌 Đã dung hợp 1x Mảnh Vỡ Tiên Khiếu! Tiên Khiếu mở rộng +${acreGain.toLocaleString("vi-VN")} mẫu (Tổng: ${this.aperture.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu), +${daoGain} Đạo Ngân ${this.mainPath} & +90 EXP Lĩnh Ngộ!`};
}
if (itemId==="nine_heavens_fragment") {
if (!this.aperture|| !this.aperture.isImmortal|| !this.aperture.immortalAperture) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên (đã có Tiên Khiếu) mới có thể ghép Mảnh Vỡ Thái Cổ Cửu Thiên!"};
}
this.removeItem(itemId,1);
const acreGain=2200;
const spaceGain=400;
this.aperture.immortalAperture.spaceAcres=(this.aperture.immortalAperture.spaceAcres||2500) + acreGain;
this.aperture.immortalAperture.timeRatio=Math.min(120,Number(((this.aperture.immortalAperture.timeRatio||12) + 2).toFixed(1)));
this.addDaoMarks("Không Gian Đạo",spaceGain);
this.addPathAttainmentExp("Không Gian Đạo",260);
return {success:true,message:`✨ Đã dung hợp 1x Mảnh Vỡ Thái Cổ Cửu Thiên! Tiên Khiếu mở rộng +${acreGain.toLocaleString("vi-VN")} mẫu (Tổng: ${this.aperture.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu), +${spaceGain} ĐN Không Gian Đạo & +2 tỷ lệ dòng chảy thời gian!`};
}
if (meta.category==="stat_elixir") {
this.removeItem(itemId,1);
const gRes=this.grantPermanentPureStats({
hp:meta.permBaseHp||0,
atk:meta.permBaseAtk||0,
def:meta.permBaseDef||0,
spd:meta.permBaseSpd||0,
mental:meta.permBaseMental||0
},{fullHeal:itemId==="blood_vitality_pill"||itemId==="immortal_marrow_elixir"});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
return {
success:true,
message:`✨ Đã phục dụng 【${meta.name}】! Dược lực dung nhập cân cốt tăng vĩnh viễn: ${gRes.parts.join(", ")} (HP: ${this.maxHp.toLocaleString("vi-VN")} • ATK: ${this.atk.toLocaleString("vi-VN")} • DEF: ${this.def.toLocaleString("vi-VN")})!`
};
}
if (itemId==="remnant_recipe") {
return {
success:false,
message:"Hãy chuyển sang phân khu [⚗️ Luyện Đạo Các] và bấm nút 'Giải Mã Tàn Phương'!"
};
}
if (!meta.hpRestore&& !meta.staminaRestore&& !meta.mentalRestore) {
return {
success:false,
message:`${meta.name} là cổ tài nuôi dưỡng / hợp luyện. Hãy sử dụng trong mục [Kho Cổ] hoặc [Luyện Đạo Các].`
};
}
this.removeItem(itemId,1);
const effects=[];
if (meta.hpRestore) {
const healed=this.heal(meta.hpRestore);
effects.push(`+${healed} Sinh Mệnh`);
}
if (meta.staminaRestore) {
this.stamina=Math.min(this.maxStamina,this.stamina + meta.staminaRestore);
effects.push(`+${meta.staminaRestore}% Thể Lực`);
}
if (meta.mentalRestore) {
this.mental=Math.min(this.maxMental,this.mental + meta.mentalRestore);
effects.push(`+${meta.mentalRestore} Tinh Thần Lực`);
}
return {
success:true,
message:`Đã sử dụng ${meta.name} (${effects.join(", ")}).`
};
}
getAlignmentTitle() {
if (this.alignment>=50) return `Chính Đạo Tiên Phong (+${this.alignment})`;
if (this.alignment>=15) return `Chính Đạo Cổ Sư (+${this.alignment})`;
if (this.alignment<= -50) return `Đại Ma Đầu (${this.alignment})`;
if (this.alignment<= -15) return `Ma Đạo Cổ Sư (${this.alignment})`;
return `Tán Tu Trung Lập (${this.alignment})`;
}
getEquippedTitle() {
const TS=global.VanCoTitleSystem;
if (!TS) return {id:"so_nhap_co_do",name:"🌱 Sơ Nhập Cổ Đồ",color:"#b8d4c8",bonuses:{}};
return TS.getTitleById(this.equippedTitleId||"so_nhap_co_do");
}
equipTitle(titleId) {
const TS=global.VanCoTitleSystem;
if (!TS) return {success:false,message:"Hệ thống danh hiệu chưa sẵn sàng."};
if (!Array.isArray(this.unlockedTitles)|| !this.unlockedTitles.includes(titleId)) {
return {success:false,message:"Ngươi chưa mở khóa danh hiệu này!"};
}
this.equippedTitleId=titleId;
this.recalculateStats();
const t=TS.getTitleById(titleId);
return {success:true,title:t,message:`🏅 Đã trang bị danh hiệu 【${t.name}】 (${TS.formatTitleBonuses(t)})!`};
}
static _drawRoundedRect(ctx,x,y,w,h,r) {
const rr=Math.min(r,w/2,h/2);
ctx.beginPath();
ctx.moveTo(x+rr,y);
ctx.lineTo(x+w-rr,y);
ctx.quadraticCurveTo(x+w,y,x+w,y+rr);
ctx.lineTo(x+w,y+h-rr);
ctx.quadraticCurveTo(x+w,y+h,x+w-rr,y+h);
ctx.lineTo(x+rr,y+h);
ctx.quadraticCurveTo(x,y+h,x,y+h-rr);
ctx.lineTo(x,y+rr);
ctx.quadraticCurveTo(x,y,x+rr,y);
ctx.closePath();
}
static drawSkinPixelSprite(ctx,skinCfg,state={}) {
const skin=skinCfg||CHARACTER_SKINS.phuong_nguyen;
if (!global.CharacterArtRenderer) return;
if (state&&state.allowCache&&typeof global.CharacterArtRenderer.drawCharacterCached==="function") {
global.CharacterArtRenderer.drawCharacterCached(ctx,skin,state);
} else if (typeof global.CharacterArtRenderer.drawCharacter==="function") {
global.CharacterArtRenderer.drawCharacter(ctx,skin,state);
}
}
static renderSkinPreview(ctx,skinKey,opts={}) {
if (!ctx) return;
const skin=CHARACTER_SKINS[skinKey]||CHARACTER_SKINS.phuong_nguyen;
if (global.CharacterArtRenderer&&typeof global.CharacterArtRenderer.renderPortraitPreview==="function") {
global.CharacterArtRenderer.renderPortraitPreview(ctx,skin,opts);
}
}
render(ctx,camera) {
if (!ctx) return;
const screenX=Math.round(this.x - (camera?camera.x :0));
const screenY=Math.round(this.y - (camera?camera.y :0));
const skin=this.getSkinConfig();
ctx.save();
ctx.translate(screenX,screenY);
const pRank=(this.aperture&&this.aperture.rank)?this.aperture.rank :1;
const rt=performance.now()*0.0028;
const haloColors={1:"#38c992",2:"#e6483d",3:"#dce8f2",4:"#f7c948",5:"#b75cff",6:"#4cd964",7:"#ff3b30",8:"#99d6ff",9:"#ffd700"};
const hCol=haloColors[pRank]||"#38c992";

// Rotating Dao Formation Array under feet
ctx.save();
ctx.translate(0,13);
ctx.scale(1,0.44);
ctx.rotate(rt*(pRank>=6?0.9 :0.5));
const arrayR=18 + Math.min(11,pRank*1.1);
ctx.strokeStyle=hCol;
ctx.globalAlpha=pRank>=6?0.68 :0.38;
ctx.lineWidth=pRank>=6?2.2 :1.3;
ctx.beginPath();
ctx.arc(0,0,arrayR,0,Math.PI*2);
ctx.stroke();

ctx.beginPath();
ctx.arc(0,0,arrayR - 4.5,0,Math.PI*2);
ctx.stroke();

if (pRank>=5) {
ctx.beginPath();
for (let i=0;i<6;i++) {
const a=(i*Math.PI)/3;
const x=Math.cos(a)*arrayR;
const y=Math.sin(a)*arrayR;
if (i===0) ctx.moveTo(x,y);
else ctx.lineTo(x,y);
}
ctx.closePath();
ctx.globalAlpha=0.32;
ctx.stroke();
}
ctx.restore();

// Dynamic Ground Shadow when Jumping (shrinks & softens with height!)
const zH=Math.max(0,this.z||0);
if (zH>1) {
const shScale=Math.max(0.45,1 - zH / 120);
ctx.fillStyle=`rgba(0,0,0,${(0.42*shScale).toFixed(2)})`;
ctx.beginPath();
ctx.ellipse(0,15,11*shScale,4.2*shScale,0,0,Math.PI*2);
ctx.fill();
}

// Airborne Khinh Công Jump Rings / Dust / Water Splash Rings
if (this._jumpRings&&this._jumpRings.length>0) {
ctx.save();
for (let i=0;i<this._jumpRings.length;i++) {
const jr=this._jumpRings[i];
const ratio=jr.life / jr.maxLife;
const rad=6 + (jr.maxR - 6)*(1 - ratio);
const rx=jr.x - this.x;
const ry=jr.y - this.y;
ctx.globalAlpha=Math.max(0,ratio*0.85);
ctx.strokeStyle=jr.color;
ctx.lineWidth=jr.isSplash?2.2 :1.8;
ctx.beginPath();
ctx.ellipse(rx,ry,rad,rad*0.48,0,0,Math.PI*2);
ctx.stroke();
}
ctx.restore();
}

// Elevate Character, Orbs, Shield & Slash cleanly by -zH with crisp squash-and-stretch!
ctx.save();
ctx.translate(0,-zH);
if (Math.abs(this.jumpSquash||0)>0.01) {
const sy=1 + this.jumpSquash;
const sx=1 - this.jumpSquash*0.55;
ctx.scale(sx,sy);
}

// Immortal Essence Orbs (Rank 6-9)
if (pRank>=6) {
ctx.save();
const orbCnt=Math.min(6,pRank - 4);
for (let oi=0;oi<orbCnt;oi++) {
const oa=rt*1.5 + (oi*Math.PI*2)/orbCnt;
const ox=Math.cos(oa)*(23 + (pRank>=9?4 :0));
const oy=-4 + Math.sin(oa)*12;
const oGrad=ctx.createRadialGradient(ox,oy,0.5,ox,oy,4.5);
oGrad.addColorStop(0,"#ffffff");
oGrad.addColorStop(0.5,hCol);
oGrad.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=oGrad;
ctx.beginPath();
ctx.arc(ox,oy,4.5,0,Math.PI*2);
ctx.fill();
}
ctx.restore();
}

// Defensive Buff Shimmering Shield Dome
for (const buff of this.activeBuffs) {
if (buff.statMods&&(buff.statMods.def>0||buff.shieldHp>0)) {
const sc=buff.visualColor||"#e0be77";
ctx.save();
const sGrad=ctx.createRadialGradient(0,-2,10,0,-2,26);
sGrad.addColorStop(0,"rgba(255,255,255,0)");
sGrad.addColorStop(0.75,"rgba(255,255,255,0.06)");
sGrad.addColorStop(1,sc);
ctx.globalAlpha=0.35 + Math.sin(rt*3)*0.1;
ctx.fillStyle=sGrad;
ctx.beginPath();
ctx.arc(0,-2,25,0,Math.PI*2);
ctx.fill();
ctx.globalAlpha=0.85;
ctx.strokeStyle=sc;
ctx.lineWidth=2.0;
ctx.beginPath();
ctx.arc(0,-2,25,0,Math.PI*2);
ctx.stroke();
ctx.restore();
break;
}
}

const wp=this.walkPhase||0;
const legOffset=this.isMoving?Math.sin(wp)*3.2 :0;
const armSwing=(this.animState==="attack")? -6.5 :(legOffset*0.85);
const _pDet=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const _gMap=(global.vanCoTienDoGame&&global.vanCoTienDoGame.map)?global.vanCoTienDoGame.map :null;
const _liq=(this.isSwimming&&_gMap&&typeof _gMap.getLiquidStyle==="function")?_gMap.getLiquidStyle() :null;
const _wCol=_liq?(_liq.kind==="blood"?"rgba(145, 16, 28, 0.56)" :(_liq.kind==="lava"?"rgba(195, 58, 16, 0.56)" :(_liq.kind==="poison"?"rgba(68, 28, 92, 0.54)" :(_liq.kind==="time_river"?"rgba(105, 128, 86, 0.52)" :"rgba(24, 128, 168, 0.48)")))) :"rgba(24, 128, 168, 0.48)";
const _fCol=(_liq&&_liq.foam)||"rgba(220, 252, 255, 0.88)";
const _wf=this._waterFlyInfo;
const _isFallen=(this.hp<=0||this.isDeadVisual);
if (_isFallen) {
ctx.translate(0,8);
ctx.rotate(Math.PI*0.48);
ctx.globalAlpha=0.72;
} else if (this.isFlyingOverWater&&zH<=2) {
ctx.translate(0,-14);
}
PlayerManager.drawSkinPixelSprite(ctx,skin,{
bobY:0,
legOffset:legOffset,
armSwing:armSwing,
walkPhase:wp,
facing:this.facing,
isMoving:this.isMoving,
isSwimming:Boolean(this.isSwimming),
isFlying:Boolean(this.isFlyingOverWater),
flyStyle:(_wf&&_wf.flyStyle)||"wings",
flyColor:(_wf&&_wf.flyColor)||"#7ef7f0",
waterColor:_wCol,
waterFoam:_fCol,
allowCache:(_pDet===0)
});

// Crescent Dao-Energy Slash Arc on Attack
const _pFx=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (this.animState==="attack"&&_pFx>=1) {
const prog=Math.max(0,Math.min(1,1 - (this.attackAnimCooldown||0)/0.25));
const slashCol=this.lastCastColor||skin.weaponColor||"#e3c178";
ctx.save();
ctx.rotate(this.aimAngle);
ctx.lineCap="round";
ctx.globalAlpha=(1 - prog*0.65)*0.45;
ctx.strokeStyle=slashCol;ctx.lineWidth=9.5*(1 - prog*0.4);
ctx.beginPath();ctx.arc(4,0,24 + prog*6,-1.05,1.05);ctx.stroke();
ctx.globalAlpha=(1 - prog*0.45)*0.95;
ctx.strokeStyle=slashCol;ctx.lineWidth=4.2*(1 - prog*0.3);
ctx.beginPath();ctx.arc(6,0,25 + prog*6,-0.92,0.92);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.9;
ctx.beginPath();ctx.arc(7,0,26 + prog*6,-0.68,0.68);ctx.stroke();
ctx.restore();
}
// Close Jump Elevation Transform
ctx.restore();
if (this.hp<=0||this.isDeadVisual) {
ctx.save();
ctx.fillStyle="rgba(165,18,28,0.42)";
ctx.beginPath();ctx.ellipse(0,11,18,6.5,0,0,Math.PI*2);ctx.fill();
const sRise=((rt*18) % 24);
ctx.strokeStyle="rgba(190,245,255,0.65)";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,4 - sRise,6 + sRise*0.18,0,Math.PI*2);ctx.stroke();
ctx.restore();
}

// Translucent Live Water Ring around ankles when wading in water!
if (this.isInWater&& !this.isSwimming&&zH<=2) {
const wPulse=Math.sin(rt*4.2)*1.6;
ctx.save();
ctx.fillStyle="rgba(26,115,148,0.34)";
ctx.beginPath();
ctx.ellipse(0,12,11.5 + wPulse*0.5,4.2,0,0,Math.PI*2);
ctx.fill();
ctx.strokeStyle="rgba(190,248,255,0.72)";
ctx.lineWidth=1.4;
ctx.beginPath();
ctx.ellipse(0,12,12.5 + wPulse,4.8,0,0,Math.PI*2);
ctx.stroke();
ctx.restore();
}
const eqT=this.getEquippedTitle();
if (eqT&&eqT.name) {
ctx.font="bold 9.5px Georgia";
ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.75)";
ctx.fillText(eqT.name,1,24);
ctx.fillStyle=eqT.color||"#ffd700";
ctx.fillText(eqT.name,0,23);
}
ctx.restore();
}
toSaveData() {
return {
name:this.name,
skinId:this.skinId,
region:this.region,
origin:this.origin,
alignment:this.alignment,
fame:this.fame,
kills:this.kills,
baseMaxHp:this.baseMaxHp,
hp:this.hp,
baseAtk:this.baseAtk,
baseDef:this.baseDef,
baseSpd:this.baseSpd,
baseVision:this.baseVision,
baseMaxMental:this.baseMaxMental,
mental:this.mental,
stamina:this.stamina,
primevalStones:this.primevalStones,
meritPoints:this.meritPoints,
immortalStones:this.immortalStones,
refinementBonus:Math.max(0,Number(((this.refinementBonus||0) - (this._appliedTitleRefine||0)).toFixed(3))),
tradeDiscount:Math.max(0,Number(((this.tradeDiscount||0) - (this._appliedTitleTrade||0)).toFixed(3))),
mainPath:this.mainPath,
daoMarks:this.daoMarks,
pathAttainment:this.pathAttainment,
pathAttainmentExp:this.pathAttainmentExp,
dreamClears:this.dreamClears,
inventory:this.inventory,
unlockedTitles:Array.isArray(this.unlockedTitles)?[...this.unlockedTitles] :["so_nhap_co_do"],
equippedTitleId:this.equippedTitleId||"so_nhap_co_do",
bodyTrainLevels:{...(this.bodyTrainLevels||{hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0})}
};
}
fromSaveData(data) {
if (!data||typeof data!=="object") return;
this.reset();
const safeNum=(v,fb,min= -Infinity,max=Infinity)=>{
const n=Number(v);
return Number.isFinite(n)?Math.max(min,Math.min(max,n)) :fb;
};
const rawName=typeof data.name==="string"?data.name.replace(/[\x00-\x1F\x7F<>]/g,"").trim() :"";
this.name=rawName?rawName.slice(0,32) :"Cổ Nguyệt Phương Nguyên";
this.skinId=CHARACTER_SKINS[data.skinId]?data.skinId :"phuong_nguyen";
this.region=FIVE_REGIONS[data.region]?data.region :"nam_cuong";
this.origin=FACTION_ORIGINS[data.origin]?data.origin :"righteous_clan";
this.alignment=Math.round(safeNum(data.alignment,20,-1000,1000));
this.fame=Math.floor(safeNum(data.fame,0,0,99999999));
this.kills=Math.floor(safeNum(data.kills,0,0,99999999));
this.baseMaxHp=Math.round(safeNum(data.baseMaxHp,110,50,50000));
this.baseAtk=Math.round(safeNum(data.baseAtk,14,5,10000));
this.baseDef=Math.round(safeNum(data.baseDef,6,1,10000));
this.baseSpd=Math.round(safeNum(data.baseSpd,140,60,800));
this.baseVision=Math.round(safeNum(data.baseVision,260,120,1500));
this.baseMaxMental=Math.round(safeNum(data.baseMaxMental,100,40,20000));
this.bodyTrainLevels={hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0};
if (data.bodyTrainLevels&&typeof data.bodyTrainLevels==="object") {
for (const bk of Object.keys(this.bodyTrainLevels)) {
this.bodyTrainLevels[bk]=Math.floor(safeNum(data.bodyTrainLevels[bk],0,0,9999));
}
}
this.primevalStones=Math.floor(safeNum(data.primevalStones,60,0,999999999));
this.meritPoints=Math.floor(safeNum(data.meritPoints,100,0,999999999));
this.immortalStones=Math.floor(safeNum(data.immortalStones,0,0,999999999));
this.refinementBonus=safeNum(data.refinementBonus,0,0,0.5);
this.tradeDiscount=safeNum(data.tradeDiscount,0,0,0.5);
this.mainPath=DAO_PATHS[data.mainPath]?data.mainPath :"Quang Đạo";
if (data.pathAttainmentExp&&typeof data.pathAttainmentExp==="object") {
for (const p of Object.keys(DAO_PATHS)) {
this.pathAttainmentExp[p]=safeNum(data.pathAttainmentExp[p],0,0,99999999);
}
}
if (data.daoMarks&&typeof data.daoMarks==="object") {
if (this.isImmortalCultivator()) {
for (const p of Object.keys(DAO_PATHS)) {
this.daoMarks[p]=safeNum(data.daoMarks[p],0,0,99999999);
}
} else {
for (const [p,val] of Object.entries(data.daoMarks)) {
if (DAO_PATHS[p]) {
this.daoMarks[p]=0;
const numVal=safeNum(val,0,0,99999999);
if (!data.pathAttainmentExp&&numVal>0) {
this.pathAttainmentExp[p]=Math.max(this.pathAttainmentExp[p]||0,numVal);
}
}
}
}
}
for (const p of Object.keys(DAO_PATHS)) {
if (!this.isImmortalCultivator()) this.daoMarks[p]=0;
this._updatePathAttainmentLabel(p);
}
if (data.dreamClears&&typeof data.dreamClears==="object") {
this.dreamClears={...data.dreamClears};
}
if (Array.isArray(data.inventory)) {
this.inventory=data.inventory
.filter(s=>s&&typeof s==="object"&&typeof s.id==="string"&&ITEM_DATABASE[s.id])
.map(s=>({id:s.id,count:Math.max(1,Math.floor(safeNum(s.count,1,1,9999999)))}));
}
if (Array.isArray(data.unlockedTitles)) {
this.unlockedTitles=data.unlockedTitles.filter(x=>typeof x==="string");
if (!this.unlockedTitles.includes("so_nhap_co_do")) this.unlockedTitles.unshift("so_nhap_co_do");
}
if (typeof data.equippedTitleId==="string"&&this.unlockedTitles.includes(data.equippedTitleId)) {
this.equippedTitleId=data.equippedTitleId;
}
this.recalculateStats();
this.hp=Math.min(this.maxHp,safeNum(data.hp,this.maxHp,1,this.maxHp));
this.mental=Math.min(this.maxMental,safeNum(data.mental,this.maxMental,0,this.maxMental));
this.stamina=safeNum(data.stamina,100,0,100);
}
}
PlayerManager.CHARACTER_SKINS=CHARACTER_SKINS;
PlayerManager.FIVE_REGIONS=FIVE_REGIONS;
PlayerManager.FACTION_ORIGINS=FACTION_ORIGINS;
PlayerManager.ORIGIN_CONFIGS=FACTION_ORIGINS;
PlayerManager.DAO_PATHS=DAO_PATHS;
PlayerManager.DAO_PATH_PASSIVES=DAO_PATH_PASSIVES;
PlayerManager.ITEM_DATABASE=ITEM_DATABASE;
PlayerManager.DREAM_REALMS=DREAM_REALMS;
PlayerManager.PATH_ATTAINMENT_TIERS=PATH_ATTAINMENT_TIERS;
PlayerManager.getPathAttainmentInfo=_getPathAttainmentInfo;
global.PlayerManager=PlayerManager;
})(window);

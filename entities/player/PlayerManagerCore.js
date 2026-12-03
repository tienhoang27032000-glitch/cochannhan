(function (global) {
"use strict";
const {CHARACTER_SKINS,FIVE_REGIONS,FACTION_ORIGINS,DAO_PATHS,DAO_PATH_PASSIVES,ITEM_DATABASE,DREAM_REALMS}=global.VanCoPlayerData;
const PATH_ATTAINMENT_TIERS=[
{index:0,name:"Phàm Cấp",                    minExp:0,     color:"#9e988c",ampBonus:0.00,conflictPenalty:0.25,backlashReduce:0.00,perk:"Cơ bản"},
{index:1,name:"Chuẩn Đại Sư",                minExp:100,   color:"#a3d9a5",ampBonus:0.03,conflictPenalty:0.22,backlashReduce:0.04,perk:"+3% Uy lực • -4% Phản phệ"},
{index:2,name:"Đại Sư",                      minExp:350,   color:"#5cc995",ampBonus:0.06,conflictPenalty:0.18,backlashReduce:0.10,perk:"+6% Uy lực • Miễn Nghịch Khắc • -10% Phản phệ"},
{index:3,name:"Chuẩn Tông Sư",               minExp:900,   color:"#4ce6ff",ampBonus:0.09,conflictPenalty:0.13,backlashReduce:0.14,perk:"+9% Uy lực • Giảm 48% xung đột Đạo Ngân"},
{index:4,name:"Tông Sư",                     minExp:2200,  color:"#3b9eff",ampBonus:0.13,conflictPenalty:0.08,backlashReduce:1.00,perk:"+13% Uy lực • 0% Phản phệ • Giảm 68% xung đột"},
{index:5,name:"Chuẩn Đại Tông Sư",           minExp:5500,  color:"#b77cff",ampBonus:0.17,conflictPenalty:0.04,backlashReduce:1.00,perk:"+17% Uy lực • Giảm 84% xung đột Đạo Ngân"},
{index:6,name:"Đại Tông Sư",                 minExp:14000, color:"#e056fd",ampBonus:0.22,conflictPenalty:0.00,backlashReduce:1.00,perk:"+22% Uy lực • Xóa bỏ 100% xung đột đa hệ"},
{index:7,name:"Chuẩn Vô Thượng Đại Tông Sư", minExp:36000, color:"#ff9f43",ampBonus:0.28,conflictPenalty:0.00,backlashReduce:1.00,perk:"+28% Uy lực • Xóa xung đột • Chạm ngưỡng Vô Thượng"},
{index:8,name:"Vô Thượng Đại Tông Sư",       minExp:90000, color:"#ffd700",ampBonus:0.35,conflictPenalty:0.00,backlashReduce:1.00,perk:"+35% Uy lực • Đỉnh phong vạn cổ lưu phái"}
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
static getSkinInfo(skinKey) {
return CHARACTER_SKINS[skinKey]||CHARACTER_SKINS.phuong_nguyen;
}
static getOriginDescription(originKey,regionKey="nam_cuong") {
const ori=FACTION_ORIGINS[originKey]||FACTION_ORIGINS.righteous_clan;
const reg=FIVE_REGIONS[regionKey]||FIVE_REGIONS.nam_cuong;
return `[${reg.name} — ${ori.name}] ${ori.desc} (${reg.desc})`;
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
this.virtualShield=30;
this.maxVirtualShield=30;
this.virtualShieldRegenDelay=4.5;
this.virtualShieldRegenRate=0.09;
this._shatterPassiveCd=0;
this._shatterDrTimer=0;
this._undyingPassiveCd=0;
this._undyingInvulnTimer=0;
this._passiveHitCounter=0;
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
this.virtualShield=this.maxVirtualShield;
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
2:1.75,
3:3.1,
4:5.5,
5:9.8,
6:26.0,
7:68.0,
8:175.0,
9:1150.0
};
const rankMult=playerRankTable[rank]||(isImmortal?26.0 :1.0);
let subMult=1 + subStage*0.14;
if (isImmortal) {
if (isPseudo) subMult=1.40;
else if (rank>=9) subMult=1.18 + subStage*0.12 + (isDaoLord?0.12 :0);
else subMult=1.0 + subStage*0.10;
}
const totalRealmMult=rankMult*subMult;
const curveMarks=(m)=>{
const v=Math.max(0,m||0);
if (v<=2000) return v;
return 2000 + Math.sqrt(v - 2000)*18;
};
const mainMarks=isImmortal?curveMarks(this.daoMarks[this.mainPath]||0) :curveMarks((this.pathAttainmentExp[this.mainPath]||0)*0.14);
const mainHpBonus=mainMarks*1.1;
const mainAtkBonus=mainMarks*0.24;
const mainDefBonus=mainMarks*0.18;
const mainMentalBonus=mainMarks*0.08;
let pathHpBonus=0;
let pathAtkBonus=0;
let pathDefBonus=0;
let pathSpdBonus=0;
let pathMentalBonus=0;
let bonusCrit=0;
let bonusLifesteal=0;
let bonusCdRed=0;
const passivesMap=DAO_PATH_PASSIVES||{};
for (const pName of Object.keys(DAO_PATHS)) {
const rawScore=isImmortal?(this.daoMarks[pName]||0) :((this.pathAttainmentExp[pName]||0)*0.12);
if (rawScore<=0) continue;
const cm=curveMarks(rawScore);
const pf=passivesMap[pName];
if (!pf) continue;
if (pf.hp) pathHpBonus +=cm*pf.hp;
if (pf.atk) pathAtkBonus +=cm*pf.atk;
if (pf.def) pathDefBonus +=cm*pf.def;
if (pf.spd) pathSpdBonus +=cm*pf.spd;
if (pf.mental) pathMentalBonus +=cm*pf.mental;
if (pf.crit) bonusCrit +=Math.min(0.18,cm*pf.crit*0.18);
if (pf.lifesteal) bonusLifesteal +=Math.min(0.05,cm*pf.lifesteal*0.07);
if (pf.cdRed) bonusCdRed +=Math.min(0.25,cm*pf.cdRed*0.15);
}
let bonusHp=mainHpBonus + pathHpBonus;
let bonusAtk=mainAtkBonus + pathAtkBonus;
let bonusDef=mainDefBonus + pathDefBonus;
let bonusSpd=pathSpdBonus;
let bonusMental=mainMentalBonus + pathMentalBonus;
const rawDaoHp=bonusHp;const rawDaoAtk=bonusAtk;const rawDaoDef=bonusDef;const rawDaoSpd=bonusSpd;const rawDaoMental=bonusMental;
let mortalCapObj=null;
let mortalPctScale=1.0;
// Phàm Cảnh (1-5 Chuyển) chưa có Đạo Ngân thật — giới hạn trần cộng chỉ số từ Lĩnh Ngộ theo Tiểu Cảnh & Đại Cảnh!
if (!isImmortal) {
mortalCapObj=(global.VanCoRealmCaps&&typeof global.VanCoRealmCaps.getCaps==="function")
?global.VanCoRealmCaps.getCaps(this.aperture).mortalAttainmentCap
:{
hp:Math.round(110*totalRealmMult),
atk:Math.round(16*totalRealmMult),
def:Math.round(11*totalRealmMult),
spd:Math.round(12 + (rank - 1)*8 + subStage*2),
mental:Math.round(45*(1 + (rank - 1)*0.45 + subStage*0.10))
};
if (mortalCapObj) {
bonusHp=Math.min(mortalCapObj.hp,bonusHp);
bonusAtk=Math.min(mortalCapObj.atk,bonusAtk);
bonusDef=Math.min(mortalCapObj.def,bonusDef);
bonusSpd=Math.min(mortalCapObj.spd,bonusSpd);
bonusMental=Math.min(mortalCapObj.mental,bonusMental);
}
mortalPctScale=Math.min(1.0,0.32 + (rank - 1)*0.16);
bonusCrit*=mortalPctScale;
bonusLifesteal*=mortalPctScale;
bonusCdRed*=mortalPctScale;
}
const daoCritBase=Math.min(0.30,bonusCrit);
const daoLifeBase=Math.min(0.06,bonusLifesteal);
const daoCdBase=Math.min(0.32,bonusCdRed);
this.daoPassiveCrit=daoCritBase;
this.daoPassiveLifesteal=daoLifeBase;
this.daoPassiveCdRed=daoCdBase;
const spdRankAdd=(rank - 1)*8 + (isPseudo?16 :0);
const spdDaoAdd=Math.min(105,bonusSpd);
const visRankAdd=(rank - 1)*20;
const visSpaceAdd=Math.min(120,isImmortal?curveMarks(this.daoMarks["Không Gian Đạo"]||0)*0.08 :0);
const mentalRankMult=1 + (rank - 1)*0.38;
let calcMaxHp=Math.round(this.baseMaxHp*totalRealmMult + bonusHp);
let calcAtk=Math.round(this.baseAtk*totalRealmMult + bonusAtk);
let calcDef=Math.round(this.baseDef*totalRealmMult + bonusDef);
let calcSpd=Math.round(this.baseSpd + spdRankAdd + spdDaoAdd);
let calcVision=Math.round(this.baseVision + visRankAdd + visSpaceAdd);
let calcMaxMental=Math.round(this.baseMaxMental*mentalRankMult + bonusMental);
let buffAtkAdd=0;let buffDefAdd=0;let buffSpdAdd=0;let buffVisAdd=0;let buffSpdMult=1.0;
for (const buff of this.activeBuffs) {
if (!buff.statMods) continue;
if (buff.statMods.atk) {calcAtk +=buff.statMods.atk;buffAtkAdd +=buff.statMods.atk;}
if (buff.statMods.def) {calcDef +=buff.statMods.def;buffDefAdd +=buff.statMods.def;}
if (buff.statMods.spd) {calcSpd +=buff.statMods.spd;buffSpdAdd +=buff.statMods.spd;}
if (buff.statMods.vision) {calcVision +=buff.statMods.vision;buffVisAdd +=buff.statMods.vision;}
if (buff.statMods.spdMult) {calcSpd=Math.round(calcSpd*buff.statMods.spdMult);buffSpdMult *=buff.statMods.spdMult;}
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
const prePctHp=calcMaxHp;
const prePctAtk=calcAtk;
const prePctDef=calcDef;
const prePctMental=calcMaxMental;
let addHpPct=0;
let addAtkPct=0;
let addDefPct=0;
let addMentalPct=0;
let qmPb=null;
let qmDetail=null;
let qmHpUsed=0;let qmAtkUsed=0;let qmDefUsed=0;let qmMentalUsed=0;
const qm=gRef&&gRef.questManager;
if (qm&&typeof qm.getPassiveBonuses==="function") {
qmPb=qm.getPassiveBonuses();
if (typeof qm.getPassiveBonusBreakdown==="function") qmDetail=qm.getPassiveBonusBreakdown();
qmHpUsed=Math.min(0.45,qmPb.hpPct||0);
qmAtkUsed=Math.min(0.45,qmPb.atkPct||0);
qmDefUsed=Math.min(0.45,qmPb.defPct||0);
qmMentalUsed=Math.min(0.45,qmPb.mentalPct||0);
addHpPct +=qmHpUsed;
addAtkPct +=qmAtkUsed;
addDefPct +=qmDefUsed;
addMentalPct +=qmMentalUsed;
}
let roleB=null;
const gsRoleRef=gRef&&gRef.guSystem;
if (gsRoleRef&&typeof gsRoleRef.getRolePassiveBonuses==="function") {
roleB=gsRoleRef.getRolePassiveBonuses();
addHpPct +=roleB.hpPct||0;
addAtkPct +=roleB.atkPct||0;
addDefPct +=roleB.defPct||0;
if (roleB.spdPct) calcSpd=Math.round(calcSpd*(1 + roleB.spdPct));
if (roleB.visionAdd) calcVision +=roleB.visionAdd;
if (roleB.critAdd) this.daoPassiveCrit=Math.min(0.55,(this.daoPassiveCrit||0) + roleB.critAdd);
if (roleB.lifestealAdd) this.daoPassiveLifesteal=Math.min(0.10,(this.daoPassiveLifesteal||0) + roleB.lifestealAdd);
}
let eqB=null;
const GP=global.VanCoGuProfileSystem;
if (GP&&gsRoleRef&&typeof GP.computeEquippedLoadoutSummary==="function") {
eqB=GP.computeEquippedLoadoutSummary(gsRoleRef);
addHpPct +=eqB.hpPct||0;
addAtkPct +=eqB.atkPct||0;
addDefPct +=eqB.defPct||0;
addMentalPct +=eqB.mentalPct||0;
if (eqB.spdAdd) calcSpd +=eqB.spdAdd;
if (eqB.critAdd) this.daoPassiveCrit=Math.min(0.65,(this.daoPassiveCrit||0) + eqB.critAdd);
if (eqB.lifestealAdd) this.daoPassiveLifesteal=Math.min(0.14,(this.daoPassiveLifesteal||0) + eqB.lifestealAdd);
if (eqB.cdRedPct) this.daoPassiveCdRed=Math.min(0.42,(this.daoPassiveCdRed||0) + eqB.cdRedPct);
}
const effHpMult=addHpPct!==0?Math.max(0.50,1 + Math.min(1.05,addHpPct)) :1.0;
const effAtkMult=addAtkPct!==0?Math.max(0.50,1 + Math.min(1.05,addAtkPct)) :1.0;
const effDefMult=addDefPct!==0?Math.max(0.50,1 + Math.min(1.05,addDefPct)) :1.0;
const effMentalMult=addMentalPct!==0?Math.max(0.50,1 + Math.min(1.05,addMentalPct)) :1.0;
if (addHpPct!==0) calcMaxHp=Math.round(calcMaxHp*effHpMult);
if (addAtkPct!==0) calcAtk=Math.round(calcAtk*effAtkMult);
if (addDefPct!==0) calcDef=Math.round(calcDef*effDefMult);
if (addMentalPct!==0) calcMaxMental=Math.round(calcMaxMental*effMentalMult);
const sprintActive=Boolean(this.isSprinting&&this.stamina>5);
if (sprintActive) {
calcSpd=Math.round(calcSpd*1.42);
}
const prevMaxVShield=this.maxVirtualShield||0;
this.maxHp=Math.max(10,calcMaxHp);
this.hp=Math.min(this.hp,this.maxHp);
this.atk=Math.max(1,calcAtk);
this.def=Math.max(0,calcDef);
this.spd=Math.max(40,calcSpd);
this.vision=Math.max(120,calcVision);
this.maxMental=Math.max(20,calcMaxMental);
this.mental=Math.min(this.mental,this.maxMental);
const PS=global.VanCoPassiveSystem;
const vsCalc=(PS&&typeof PS.computeVirtualShieldStats==="function")
?PS.computeVirtualShieldStats(this,this.aperture,roleB,eqB)
:{maxVirtualShield:Math.max(25,Math.round(this.maxHp*0.20 + this.def*1.8)),hpRatio:0.20,fromHp:Math.round(this.maxHp*0.20),fromDef:Math.round(this.def*1.8),baseShield:Math.round(this.maxHp*0.20 + this.def*1.8),pathPct:0,rolePct:0,eqPct:0,totalMult:1,regenDelaySec:4.5,regenRatePct:0.09,pathPassive:null};
this.maxVirtualShield=vsCalc.maxVirtualShield;
this.virtualShieldRegenDelay=vsCalc.regenDelaySec;
this.virtualShieldRegenRate=vsCalc.regenRatePct;
if (typeof this.virtualShield!=="number"|| !Number.isFinite(this.virtualShield)) {
this.virtualShield=this.maxVirtualShield;
} else if (prevMaxVShield<=0) {
this.virtualShield=this.maxVirtualShield;
} else if (this.maxVirtualShield>prevMaxVShield) {
this.virtualShield=Math.min(this.maxVirtualShield,this.virtualShield + (this.maxVirtualShield - prevMaxVShield));
} else {
this.virtualShield=Math.min(this.maxVirtualShield,this.virtualShield);
}
// Record exact live breakdown for Character Sheet UI!
const vanMarksNow=isImmortal?(this.daoMarks["Vận Đạo"]||0) :0;
const critFromVan=vanMarksNow*0.0014;
const critFromQm=(qmPb&&qmPb.critChance)||0;
const totalCritChance=Math.min(0.88,0.10 + critFromVan + (this.daoPassiveCrit||0) + critFromQm);
const lifeFromQm=(qmPb&&qmPb.lifestealBonus)||0;
const totalPassiveLifesteal=Math.min(0.22,(this.daoPassiveLifesteal||0) + lifeFromQm);
const cdFromRole=(roleB&&roleB.cdReducePct)||0;
const cdFromQm=(qmPb&&qmPb.cdReducePct)||0;
const totalCdRed=Math.min(0.60,(this.daoPassiveCdRed||0) + cdFromRole + cdFromQm);
const mainDaoAmp=typeof this.calculateDaoAmplification==="function"?this.calculateDaoAmplification(this.mainPath,[]) :{multiplier:1.0,sameMarks:0,isDaoLordPath:false};
this.statBreakdown={
rank,subStage,isImmortal,isPseudo,isDaoLord,
rankMult,subMult,totalRealmMult,mentalRankMult,
mainPath:this.mainPath,
titleName:eqTitle?eqTitle.name :"Chưa đeo",
qmDetail,
qmRaw:qmPb,
roleB:roleB||{},
eqB:eqB||{},
hp:{
final:this.maxHp,base:this.baseMaxHp,realmScaled:Math.round(this.baseMaxHp*totalRealmMult),
daoMain:Math.round(mainHpBonus),dao21:Math.round(pathHpBonus),daoRaw:Math.round(rawDaoHp),daoApplied:Math.round(bonusHp),
mortalCap:mortalCapObj?mortalCapObj.hp :null,
titleAdd:tBon.hp||0,prePct:prePctHp,
qmPct:qmHpUsed,qmRawPct:(qmPb&&qmPb.hpPct)||0,rolePct:(roleB&&roleB.hpPct)||0,eqPct:(eqB&&eqB.hpPct)||0,
sumPct:addHpPct,effMult:effHpMult
},
atk:{
final:this.atk,base:this.baseAtk,realmScaled:Math.round(this.baseAtk*totalRealmMult),
daoMain:Math.round(mainAtkBonus),dao21:Math.round(pathAtkBonus),daoRaw:Math.round(rawDaoAtk),daoApplied:Math.round(bonusAtk),
mortalCap:mortalCapObj?mortalCapObj.atk :null,
buffAdd:buffAtkAdd,titleAdd:tBon.atk||0,prePct:prePctAtk,
qmPct:qmAtkUsed,qmRawPct:(qmPb&&qmPb.atkPct)||0,rolePct:(roleB&&roleB.atkPct)||0,eqPct:(eqB&&eqB.atkPct)||0,
sumPct:addAtkPct,effMult:effAtkMult
},
def:{
final:this.def,base:this.baseDef,realmScaled:Math.round(this.baseDef*totalRealmMult),
daoMain:Math.round(mainDefBonus),dao21:Math.round(pathDefBonus),daoRaw:Math.round(rawDaoDef),daoApplied:Math.round(bonusDef),
mortalCap:mortalCapObj?mortalCapObj.def :null,
buffAdd:buffDefAdd,titleAdd:tBon.def||0,prePct:prePctDef,
qmPct:qmDefUsed,qmRawPct:(qmPb&&qmPb.defPct)||0,rolePct:(roleB&&roleB.defPct)||0,eqPct:(eqB&&eqB.defPct)||0,
sumPct:addDefPct,effMult:effDefMult
},
spd:{
final:this.spd,base:this.baseSpd,rankAdd:spdRankAdd,daoRaw:Math.round(rawDaoSpd),daoApplied:Math.round(spdDaoAdd),
mortalCap:mortalCapObj?mortalCapObj.spd :null,
buffAdd:buffSpdAdd,buffMult:buffSpdMult,titleAdd:tBon.spd||0,
rolePct:(roleB&&roleB.spdPct)||0,eqAdd:(eqB&&eqB.spdAdd)||0,sprintActive
},
mental:{
final:this.maxMental,base:this.baseMaxMental,rankMult:mentalRankMult,realmScaled:Math.round(this.baseMaxMental*mentalRankMult),
daoMain:Math.round(mainMentalBonus),dao21:Math.round(pathMentalBonus),daoRaw:Math.round(rawDaoMental),daoApplied:Math.round(bonusMental),
mortalCap:mortalCapObj?mortalCapObj.mental :null,
titleAdd:tBon.mental||0,prePct:prePctMental,
qmPct:qmMentalUsed,qmRawPct:(qmPb&&qmPb.mentalPct)||0,eqPct:(eqB&&eqB.mentalPct)||0,
sumPct:addMentalPct,effMult:effMentalMult
},
vision:{
final:this.vision,base:this.baseVision,rankAdd:visRankAdd,spaceDaoAdd:Math.round(visSpaceAdd),
buffAdd:buffVisAdd,roleAdd:(roleB&&roleB.visionAdd)||0
},
crit:{
final:totalCritChance,base:0.10,vanDao:critFromVan,dao21:daoCritBase,
roleAdd:(roleB&&roleB.critAdd)||0,eqAdd:(eqB&&eqB.critAdd)||0,qmAdd:critFromQm,
passiveCapped:this.daoPassiveCrit||0,critMult:1.50,mortalPctScale
},
lifesteal:{
final:totalPassiveLifesteal,dao21:daoLifeBase,
roleAdd:(roleB&&roleB.lifestealAdd)||0,eqAdd:(eqB&&eqB.lifestealAdd)||0,qmAdd:lifeFromQm,
passiveCapped:this.daoPassiveLifesteal||0,mortalPctScale
},
cdRed:{
final:totalCdRed,dao21:daoCdBase,eqAdd:(eqB&&eqB.cdRedPct)||0,
roleAdd:cdFromRole,qmAdd:cdFromQm,passiveCapped:this.daoPassiveCdRed||0,mortalPctScale
},
shield:vsCalc,
combatExtra:{
mainDaoAmp,
roleSkillDmgPct:(roleB&&roleB.skillDmgPct)||0,
qmDmgPctEff:Math.min(0.28,((qmPb&&qmPb.dmgPct)||0)*0.65),
qmDmgPctRaw:(qmPb&&qmPb.dmgPct)||0,
essenceCostReducePct:(roleB&&roleB.essenceCostReducePct)||0,
essenceRegenPct:(roleB&&roleB.essenceRegenPct)||0,
hpRegenPctPerSec:(roleB&&roleB.hpRegenPctPerSec)||0,
cultivateSpeedPct:(roleB&&roleB.cultivateSpeedPct)||0,
beastPowerPct:(roleB&&roleB.beastPowerPct)||0,
refinementBonus:(this.refinementBonus||0) + ((qmPb&&qmPb.refineBonus)||0),
tradeDiscount:Math.min(0.50,(this.tradeDiscount||0) + ((qmPb&&qmPb.shopDiscount)||0))
}
};
}
grantPermanentPureStats(deltas={},opts={}) {
if (!deltas||typeof deltas!=="object") return {changed:false,parts:[]};
const parts=[];
let changed=false;
const prevMaxHp=this.maxHp||100;
const prevMaxMental=this.maxMental||100;
if (deltas.hp>0) {
const add=Math.round(deltas.hp);
this.baseMaxHp=Math.min(250000,(this.baseMaxHp||110) + add);
parts.push(`+${add} HP Thuần`);
changed=true;
}
if (deltas.atk>0) {
const add=Math.round(deltas.atk);
this.baseAtk=Math.min(50000,(this.baseAtk||14) + add);
parts.push(`+${add} ST Thuần`);
changed=true;
}
if (deltas.def>0) {
const add=Math.round(deltas.def);
this.baseDef=Math.min(50000,(this.baseDef||6) + add);
parts.push(`+${add} DEF Thuần`);
changed=true;
}
if (deltas.spd>0) {
const add=Math.round(deltas.spd);
const nextSpd=Math.min(780,(this.baseSpd||140) + add);
const actualAdd=nextSpd - (this.baseSpd||140);
if (actualAdd>0) {
this.baseSpd=nextSpd;
parts.push(`+${actualAdd} SPD Thuần`);
changed=true;
}
}
if (deltas.mental>0) {
const add=Math.round(deltas.mental);
this.baseMaxMental=Math.min(100000,(this.baseMaxMental||100) + add);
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
const multMap={1:1.0,2:1.75,3:3.1,4:5.5,5:9.8,6:26.0,7:68.0,8:175.0,9:1150.0};
const rM=multMap[rank]||1.0;
const sM=isImm?((typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable())?1.40 :(1 + (ap.subStage||0)*0.10)) :(1 + (ap.subStage||0)*0.14);
const realmMult=rM*sM;
const mMult=1 + (rank - 1)*0.38;
const RC=global.VanCoRealmCaps;
const caps=RC?RC.getCaps(ap) :null;
const btCap=(k,fb)=>(caps&&caps.bodyTrain&&caps.bodyTrain[k]!==undefined)?caps.bodyTrain[k] :fb;
const nextHint=(k,curLv)=>RC?RC.getNextUnlockForCap(ap,`body:${k}`,curLv) :null;
const itemCount=(ids)=>{
let total=0;
for (const id of ids) total +=this.getItemCount(id);
return total;
};
const roundNice=(v)=>{
if (v>=1000000) return Math.round(v / 10000)*10000;
if (v>=100000) return Math.round(v / 1000)*1000;
if (v>=10000) return Math.round(v / 500)*500;
if (v>=1000) return Math.round(v / 50)*50;
return Math.max(10,Math.round(v / 10)*10);
};
const calcBasic=(baseS,curLv)=>{
const l=Math.max(0,curLv||0);
const costStones=roundNice(baseS*(1 + l*0.35 + Math.pow(l,1.92)*0.022 + Math.pow(l,2.35)*0.0022));
const matCount=1 + Math.floor(l / 16);
const costImmortal=l>=80?Math.max(1,Math.round(1 + (l - 80)*0.14 + Math.pow(l - 80,1.35)*0.022)) :0;
const fallbackExtraStones=Math.max(30,Math.round(costStones*0.35));
return {costStones,matCount,costImmortal,fallbackExtraStones};
};
const calcBalanced=(curLv)=>{
const l=Math.max(0,curLv||0);
const costMerit=roundNice(140*(1 + l*0.45 + Math.pow(l,1.95)*0.045 + Math.pow(l,2.30)*0.004));
const costHumanQi=Math.round(10 + l*4.5 + Math.pow(l,1.55)*0.72);
const costImmortal=l>=40?Math.max(2,Math.round(2 + (l - 40)*0.30 + Math.pow(l - 40,1.35)*0.055)) :0;
return {costMerit,costHumanQi,costImmortal};
};
const calcImmortal=(curLv)=>{
const l=Math.max(0,curLv||0);
const costImmortal=Math.max(5,Math.round(5 + l*1.4 + Math.pow(l,1.55)*0.25));
const costStones=roundNice(16000*(1 + l*0.40 + Math.pow(l,1.85)*0.032));
const costHumanQi=Math.round(90 + l*22 + Math.pow(l,1.45)*4.2);
return {costImmortal,costStones,costHumanQi};
};

const hpC=calcBasic(100,lv.hp||0);
const atkC=calcBasic(120,lv.atk||0);
const defC=calcBasic(110,lv.def||0);
const spdC=calcBasic(115,lv.spd||0);
const menC=calcBasic(105,lv.mental||0);
const balC=calcBalanced(lv.balanced||0);
const immC=calcImmortal(lv.immortal||0);

const hpMats=["beast_blood_core","ration_meat","desolate_beast_meat"];
const atkMats=["red_iron_ore","bronze_ore","earth_fire_core","thunder_crystal"];
const defMats=["jade_bone","yellow_earth_sand","bronze_ore","ice_essence_shard"];
const spdMats=["wind_essence_crystal","spirit_herb","spring_water_pearl"];
const menMats=["soul_crystal","moon_orchid","spirit_liquor","star_wisdom_fruit"];

return [
{
id:"hp",icon:"❤️",name:"Rèn Khí Huyết (+HP Thuần)",color:"#ff6b6b",
level:lv.hp||0,
maxLevel:btCap("hp",250),
nextUnlock:nextHint("hp",lv.hp||0),
gains:{hp:15},
previewText:`+15 HP Thuần (≈ +${Math.round(15*realmMult).toLocaleString("vi-VN")} HP thực tế)`,
costStones:hpC.costStones,
costImmortal:hpC.costImmortal,
matIds:hpMats,
matLabel:"Tinh Huyết / Thịt Thú",
matCount:hpC.matCount,
hasMat:itemCount(hpMats)>=hpC.matCount,
fallbackExtraStones:hpC.fallbackExtraStones
},
{
id:"atk",icon:"⚔️",name:"Rèn Sát Lực (+ST Thuần / ATK)",color:"#ff9f43",
level:lv.atk||0,
maxLevel:btCap("atk",250),
nextUnlock:nextHint("atk",lv.atk||0),
gains:{atk:3},
previewText:`+3 ST Thuần (≈ +${Math.round(3*realmMult).toLocaleString("vi-VN")} ATK thực tế & cộng thẳng vào chiêu!)`,
costStones:atkC.costStones,
costImmortal:atkC.costImmortal,
matIds:atkMats,
matLabel:"Khoáng Thạch / Tinh Hạch",
matCount:atkC.matCount,
hasMat:itemCount(atkMats)>=atkC.matCount,
fallbackExtraStones:atkC.fallbackExtraStones
},
{
id:"def",icon:"🛡️",name:"Tôi Luyện Thiết Cốt (+DEF Thuần)",color:"#ffd700",
level:lv.def||0,
maxLevel:btCap("def",250),
nextUnlock:nextHint("def",lv.def||0),
gains:{def:2},
previewText:`+2 DEF Thuần (≈ +${Math.round(2*realmMult).toLocaleString("vi-VN")} DEF thực tế)`,
costStones:defC.costStones,
costImmortal:defC.costImmortal,
matIds:defMats,
matLabel:"Cốt Tủy / Tinh Sa / Khoáng",
matCount:defC.matCount,
hasMat:itemCount(defMats)>=defC.matCount,
fallbackExtraStones:defC.fallbackExtraStones
},
{
id:"spd",icon:"💨",name:"Rèn Thân Pháp (+SPD Thuần)",color:"#4ce6ff",
level:lv.spd||0,
maxLevel:btCap("spd",160),
nextUnlock:nextHint("spd",lv.spd||0),
gains:{spd:4},
previewText:`+4 Tốc Độ Thuần (Gốc hiện tại: ${this.baseSpd}/780)`,
costStones:spdC.costStones,
costImmortal:spdC.costImmortal,
matIds:spdMats,
matLabel:"Phong Tinh / Linh Thảo",
matCount:spdC.matCount,
hasMat:itemCount(spdMats)>=spdC.matCount,
fallbackExtraStones:spdC.fallbackExtraStones
},
{
id:"mental",icon:"🧠",name:"Ôn Dưỡng Thần Hồn (+Tinh Thần)",color:"#c278ff",
level:lv.mental||0,
maxLevel:btCap("mental",250),
nextUnlock:nextHint("mental",lv.mental||0),
gains:{mental:10},
previewText:`+10 Tinh Thần Thuần (≈ +${Math.round(10*mMult).toLocaleString("vi-VN")} Tinh Thần thực tế)`,
costStones:menC.costStones,
costImmortal:menC.costImmortal,
matIds:menMats,
matLabel:"Đãng Hồn / Nguyệt Lan / Linh Tửu",
matCount:menC.matCount,
hasMat:itemCount(menMats)>=menC.matCount,
fallbackExtraStones:menC.fallbackExtraStones
},
{
id:"balanced",icon:"🔥",name:"Bồi Nguyên Toàn Thân (Cống Hiến + Nhân Khí)",color:"#7ef7c4",
level:lv.balanced||0,
maxLevel:btCap("balanced",120),
nextUnlock:nextHint("balanced",lv.balanced||0),
gains:{hp:14,atk:3,def:2,spd:2,mental:8},
previewText:`+14 HP, +3 ST, +2 DEF, +2 SPD, +8 Tinh Thần thuần!`,
costMerit:balC.costMerit,
costHumanQi:balC.costHumanQi,
costImmortal:balC.costImmortal
},
{
id:"immortal",icon:"🌟",name:"Tẩy Tủy Tiên Thai (Cổ Tiên • Tiên Thạch)",color:"#ffd700",
level:lv.immortal||0,
maxLevel:btCap("immortal",80),
nextUnlock:nextHint("immortal",lv.immortal||0),
reqImmortal:true,
gains:{hp:50,atk:10,def:7,spd:5,mental:28},
previewText:`+50 HP, +10 ST, +7 DEF, +5 SPD, +28 Tinh Thần thuần (≈ +${Math.round(50*realmMult).toLocaleString("vi-VN")} HP & +${Math.round(10*realmMult).toLocaleString("vi-VN")} ATK)!`,
costImmortal:immC.costImmortal,
costStones:immC.costStones,
costHumanQi:immC.costHumanQi
}
];
}
}
PlayerManager._INTERNAL={CHARACTER_SKINS,FIVE_REGIONS,FACTION_ORIGINS,DAO_PATHS,DAO_PATH_PASSIVES,ITEM_DATABASE,DREAM_REALMS,PATH_ATTAINMENT_TIERS,_getPathAttainmentInfo};
global.PlayerManager=PlayerManager;
})(window);

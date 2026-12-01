(function (global) {
"use strict";
const {RANK_NAMES,RANK_POWER_MULTIPLIERS,RANK_ESSENCE_COST_BASE,REALM_CATEGORY_LABELS,WILD_REFINE_CONFIG,GU_DATABASE,LEGACY_GU_ALIASES,REFINEMENT_RECIPES,REFINEMENT_TECHNIQUES,REFINEMENT_CATALYSTS,REFINEMENT_MASTERY_TIERS,MATERIAL_SYNTHESIS_RECIPES,PRESET_KILLER_MOVES}=global.VanCoGuData;
class GuSystem {
constructor() {
this.refinement=global.GuRefinement?new global.GuRefinement(this) :null;
this.synthesis=global.GuSynthesis?new global.GuSynthesis(this) :null;
this.evolution=global.GuEvolution?new global.GuEvolution(this) :null;
this.roleSystem=global.GuRoleSystem?new global.GuRoleSystem(this) :null;
this.reset();
}
getWildGuRefinementInfo(instanceId,player,aperture,suppressorInstanceId="auto") {
return this.refinement.getWildInfo(instanceId,player,aperture,suppressorInstanceId);
}
refineWildGuStep(instanceId,player,aperture,suppressorInstanceId="auto") {
return this.refinement.refineWildStep(instanceId,player,aperture,suppressorInstanceId);
}
previewRefinement(slots,player,aperture,options={}) {
return this.refinement.previewFurnace(slots,player,aperture,options);
}
executeRefinement(slots,player,aperture,options={}) {
return this.refinement.executeFurnace(slots,player,aperture,options);
}
getGuUpgradeRequirements(instanceId,player) {
return this.evolution.getRequirements(instanceId,player);
}
upgradeGuRank(instanceId,player,aperture) {
return this.evolution.evolveRank(instanceId,player,aperture);
}
synthesizeMaterial(synId,player) {
return this.synthesis.synthesizeMaterial(synId,player);
}
salvageGu(instanceId,player) {
return this.synthesis.salvageOne(instanceId,player);
}
salvageDuplicateMortalGus(player) {
return this.synthesis.salvageDuplicates(player);
}
reset() {
this.ownedGuList=[];
this.nextInstanceCounter=1;
this.equippedGuSlots=[null,null,null,null,null,null,null,null];
this.savedKillerMoves=[];
this.equippedKillerSlots=[null,null,null,null];
this.unlockedRecipeIds=REFINEMENT_RECIPES
.filter(r=>r.unlockedByDefault)
.map(r=>r.id);
this.refinementExp=0;
this.refinementPityStreak=0;
this.preferredFlightGuInstanceId=null;
this.roleSlots=global.GuRoleSystem?global.GuRoleSystem.createEmptyRoleSlots() :{flight:null,speed:null,power:null,defense:null,vitality:null,cultivation:null,recon:null,efficiency:null};
}
assignGuToRole(roleId,instanceId,player=null) {
if (!this.roleSystem&&global.GuRoleSystem) this.roleSystem=new global.GuRoleSystem(this);
return this.roleSystem?this.roleSystem.assignGuToRole(roleId,instanceId,player) :{success:false,message:"Hệ thống phân công Cổ chưa sẵn sàng."};
}
unassignGuRole(roleId,player=null) {
if (!this.roleSystem&&global.GuRoleSystem) this.roleSystem=new global.GuRoleSystem(this);
return this.roleSystem?this.roleSystem.unassignRole(roleId,player) :{success:false,message:"Hệ thống phân công Cổ chưa sẵn sàng."};
}
autoAssignBestRoles(player=null) {
if (!this.roleSystem&&global.GuRoleSystem) this.roleSystem=new global.GuRoleSystem(this);
return this.roleSystem?this.roleSystem.autoAssignBestRoles(player) :{success:false,message:"Hệ thống phân công Cổ chưa sẵn sàng."};
}
clearAllGuRoles(player=null) {
if (!this.roleSystem&&global.GuRoleSystem) this.roleSystem=new global.GuRoleSystem(this);
return this.roleSystem?this.roleSystem.clearAllRoles(player) :{success:false,message:"Hệ thống phân công Cổ chưa sẵn sàng."};
}
getRolePassiveBonuses() {
if (!this.roleSystem&&global.GuRoleSystem) this.roleSystem=new global.GuRoleSystem(this);
return this.roleSystem?this.roleSystem.getBonuses() :{atkPct:0,skillDmgPct:0,hpPct:0,defPct:0,spdPct:0,explorerSpdMult:1.0,dashCdReducePct:0,critAdd:0,lifestealAdd:0,hpRegenPctPerSec:0,cdReducePct:0,essenceCostReducePct:0,cultivateSpeedPct:0,essenceRegenPct:0,visionAdd:0,stoneDropPct:0,beastPowerPct:0,flightGu:null,flightMult:1.0,activeCount:0,starvingCount:0};
}
getRefinementMasteryInfo() {
const exp=this.refinementExp||0;
let current=REFINEMENT_MASTERY_TIERS[0];
let next=REFINEMENT_MASTERY_TIERS[1]||null;
for (let i=0;i<REFINEMENT_MASTERY_TIERS.length;i++) {
if (exp>=REFINEMENT_MASTERY_TIERS[i].minExp) {
current=REFINEMENT_MASTERY_TIERS[i];
next=REFINEMENT_MASTERY_TIERS[i + 1]||null;
}
}
const pityBonus=Math.min(0.35,(this.refinementPityStreak||0)*0.07);
return {
level:current.level,
title:current.title,
exp:exp,
nextMinExp:next?next.minExp :null,
masteryBonus:current.bonus,
pityStreak:this.refinementPityStreak||0,
pityBonus:pityBonus
};
}
static getRankName(rank) {
return RANK_NAMES[rank]||`${rank} Chuyển`;
}
static getRealmCategoryLabel(category) {
return REALM_CATEGORY_LABELS[category]||"Phàm Cổ (1–5 Chuyển)";
}
static formatGuNameWithRank(guOrTpl,customRank) {
if (!guOrTpl) return "Chưa rõ";
const r=customRank!==undefined?customRank :(guOrTpl.rank||guOrTpl.defaultRank||1);
return `${guOrTpl.name} ${GuSystem.getRankName(r)}`;
}
static computeStatsForRank(tpl,requestedRank) {
const minR=tpl.minRank||1;
const maxR=tpl.maxRank||5;
const clampedRank=Math.max(minR,Math.min(maxR,requestedRank||tpl.defaultRank||minR));
const mult=RANK_POWER_MULTIPLIERS[clampedRank]||1.0;
const P=global.VanCoGuProfileSystem;
const prof=P?P.getProfile(tpl,clampedRank) :null;
const pMult=prof?(prof.powerMult||1.0) :1.0;
const eMult=prof?(prof.essenceMult||1.0) :1.0;
const cMult=prof?(prof.cdMult||1.0) :1.0;
const rMult=prof?(prof.rangeMult||1.0) :1.0;
const basePower=tpl.basePower||tpl.power||22;
const calcPower=Math.max(10,Math.round(basePower*mult*pMult));
const calcShield=tpl.baseShield
?Math.max(25,Math.round(tpl.baseShield*mult*(tpl.type==="defensive"?1.08 :1.0)))
:(tpl.type==="defensive"?Math.round(calcPower*1.45) :0);
const baseEss=RANK_ESSENCE_COST_BASE[clampedRank]||5;
const essenceCost=clampedRank>=6
?Math.max(0.05,Number((baseEss*eMult).toFixed(2)))
:Math.max(1,Math.round(baseEss*eMult));
const baseCd=Number(tpl.cooldown)||1.6;
const cooldown=Number(Math.max(0.45,baseCd*cMult).toFixed(2));
const tradeValue=Math.max(20,Math.round((tpl.baseTradeValue||40)*mult*0.85));
return {
rank:clampedRank,
minRank:minR,
maxRank:maxR,
realmCategory:tpl.realmCategory||"mortal_only",
power:calcPower,
shieldAmount:calcShield,
essenceCost:essenceCost,
cooldown:cooldown,
range:Math.round(((tpl.range||280) + (clampedRank - 1)*24)*rMult),
radius:(tpl.radius||24) + (clampedRank - 1)*4,
tradeValue:tradeValue,
profile:prof
};
}
_syncGuInstanceStats(gu) {
if (!gu) return null;
let tpl=GU_DATABASE[gu.id];
if (!tpl&&LEGACY_GU_ALIASES[gu.id]) {
const alias=LEGACY_GU_ALIASES[gu.id];
gu.id=alias.id;
if (!gu.rank||gu.rank<alias.rank) gu.rank=alias.rank;
tpl=GU_DATABASE[gu.id];
}
if (!tpl) return gu;
const stats=GuSystem.computeStatsForRank(tpl,gu.rank);
gu.name=tpl.name;
gu.icon=tpl.icon;
gu.rank=stats.rank;
gu.minRank=stats.minRank;
gu.maxRank=stats.maxRank;
gu.realmCategory=stats.realmCategory;
gu.path=tpl.path;
gu.type=tpl.type;
gu.subType=tpl.subType||null;
gu.castType=tpl.castType;
gu.power=stats.power;
gu.shieldAmount=stats.shieldAmount;
gu.essenceCost=stats.essenceCost;
gu.cooldown=stats.cooldown;
gu.range=stats.range;
gu.radius=stats.radius;
gu.tradeValue=stats.tradeValue;
gu.profile=stats.profile||null;
gu.killerTrait=tpl.killerTrait||gu.killerTrait;
gu.description=tpl.description;
gu.noFoodNeeded=Boolean(tpl.noFoodNeeded||gu.id==="xuan_thu_thien_gu");
gu.foodItemId=gu.noFoodNeeded?null :(tpl.foodItemId||"spirit_herb");
if (gu.noFoodNeeded) {
gu.hunger=100;
} else if (typeof gu.hunger!=="number"|| !Number.isFinite(gu.hunger)) {
gu.hunger=100;
} else {
gu.hunger=Math.max(0,Math.min(100,gu.hunger));
}
if (!Array.isArray(gu.inheritedTraits)) gu.inheritedTraits=[];
return gu;
}
static isNoFoodGu(guOrId) {
if (!guOrId) return false;
if (typeof guOrId==="string") {
if (guOrId==="xuan_thu_thien_gu") return true;
const tpl=GU_DATABASE[guOrId];
return Boolean(tpl&&tpl.noFoodNeeded);
}
if (guOrId.noFoodNeeded||guOrId.id==="xuan_thu_thien_gu") return true;
const tpl=GU_DATABASE[guOrId.id];
return Boolean(tpl&&tpl.noFoodNeeded);
}
initializeStartingGu(vitalGuTemplateId,originType="righteous_clan") {
this.reset();
const resolved=LEGACY_GU_ALIASES[vitalGuTemplateId]||{id:vitalGuTemplateId,rank:1};
const vitalId=GU_DATABASE[resolved.id]?resolved.id :"nguyet_quang_gu";
const vitalInstance=this.addGuToStorage(vitalId,{
rank:resolved.rank||1,
isRefined:true,
refinementProgress:100,
isVital:true
});
this.equipGuToSlot(vitalInstance.instanceId,0);
const starterIds=["phong_nhan_gu","thiet_bi_gu","thanh_phong_gu","hoi_xuong_gu"];
if (originType==="demonic_inheritor"||originType==="inheritance") {
starterIds.push("huyet_nguyet_gu");
} else {
starterIds.push("hung_luc_gu");
}
for (const gId of starterIds) {
if (gId===vitalId) continue;
this.addGuToStorage(gId,{
rank:1,
isRefined:false,
refinementProgress:0,
isVital:false
});
}
if (
this.hasRefinedGuByTemplate("nguyet_quang_gu")&&
this.hasRefinedGuByTemplate("phong_nhan_gu")&&
this.hasRefinedGuByTemplate("thanh_phong_gu")
) {
const preset=JSON.parse(JSON.stringify(PRESET_KILLER_MOVES[0]));
this.savedKillerMoves.push(preset);
this.equippedKillerSlots[0]=preset.id;
this.preferredFlightGuInstanceId=(typeof data.preferredFlightGuInstanceId==='string'&&data.preferredFlightGuInstanceId)?data.preferredFlightGuInstanceId :null;
this._recalculateSavedKillerMoves();
}
}
addGuToStorage(templateId,options={}) {
let resolvedId=templateId;
let forcedRank=options.rank;
if (!GU_DATABASE[resolvedId]&&LEGACY_GU_ALIASES[resolvedId]) {
resolvedId=LEGACY_GU_ALIASES[templateId].id;
if (forcedRank===undefined) {
forcedRank=LEGACY_GU_ALIASES[templateId].rank;
}
}
const tpl=GU_DATABASE[resolvedId];
if (!tpl) return null;
const instanceId=options.instanceId||`gu_inst_${this.nextInstanceCounter++}`;
const isRefined=options.isRefined!==undefined?Boolean(options.isRefined) :true;
const stats=GuSystem.computeStatsForRank(tpl,forcedRank!==undefined?forcedRank :tpl.defaultRank);
if (stats.rank>=6&&this.hasImmortalGu(tpl.id)) {
return null;
}
const guInstance={
instanceId:instanceId,
id:tpl.id,
name:tpl.name,
icon:tpl.icon,
rank:stats.rank,
minRank:stats.minRank,
maxRank:stats.maxRank,
realmCategory:stats.realmCategory,
path:tpl.path,
type:tpl.type,
subType:tpl.subType||null,
castType:tpl.castType,
essenceCost:stats.essenceCost,
cooldown:tpl.cooldown,
range:stats.range,
radius:stats.radius,
power:stats.power,
speedBoost:tpl.speedBoost||0,
projectileSpeed:tpl.projectileSpeed||440,
projectileColor:tpl.projectileColor||"#38c992",
visualColor:tpl.visualColor||"#e0be77",
slowEffect:tpl.slowEffect||0,
lifesteal:tpl.lifesteal||0,
shieldAmount:stats.shieldAmount,
buffDuration:tpl.buffDuration||8,
noFoodNeeded:Boolean(tpl.noFoodNeeded||tpl.id==="xuan_thu_thien_gu"),
foodItemId:(tpl.noFoodNeeded||tpl.id==="xuan_thu_thien_gu")?null :(tpl.foodItemId||"spirit_herb"),
tradeValue:stats.tradeValue,
rarity:tpl.rarity,
killerTrait:tpl.killerTrait||null,
description:tpl.description,
isRefined:isRefined,
refinementProgress:isRefined?100 :(options.refinementProgress||15),
isVital:Boolean(options.isVital),
hunger:(tpl.noFoodNeeded||tpl.id==="xuan_thu_thien_gu")?100 :(options.hunger!==undefined?options.hunger :100),
equippedSlot:null,
inheritedTraits:Array.isArray(options.inheritedTraits)?options.inheritedTraits.map(t=>({...t})) :[]
};
this.ownedGuList.push(guInstance);
this._recalculateSavedKillerMoves();
return guInstance;
}
update(dt) {
const hungerDecay=0.03*dt;
for (const gu of this.ownedGuList) {
if (GuSystem.isNoFoodGu(gu)) {
gu.hunger=100;
continue;
}
if (gu.hunger>0) {
gu.hunger=Math.max(0,Number((gu.hunger - hungerDecay).toFixed(2)));
}
}
}
feedGu(instanceId,player) {
const gu=this.getGuByInstanceId(instanceId);
if (!gu) return {success:false,message:"Không tìm thấy Cổ Trùng này."};
if (!player) return {success:false,message:"Thiếu dữ liệu người chơi."};
this._syncGuInstanceStats(gu);
if (GuSystem.isNoFoodGu(gu)) {
gu.hunger=100;
return {
success:false,
noFoodNeeded:true,
message:`⏳ ${GuSystem.formatGuNameWithRank(gu)} tự uống nước Quang Âm Trường Hà, vĩnh viễn không cần cho ăn!`
};
}
if (gu.hunger>=99.9) {
gu.hunger=100;
return {
success:false,
alreadyFull:true,
message:`${GuSystem.formatGuNameWithRank(gu)} hiện đã no tròn (100%), chưa cần cho ăn thêm.`
};
}
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodMeta=itemDb[gu.foodItemId]||{icon:"📦",name:gu.foodItemId||"Thức Ăn Cổ"};
if (!gu.foodItemId||player.getItemCount(gu.foodItemId)<=0) {
return {
success:false,
missingFood:true,
foodName:foodMeta.name,
message:`Thiếu 1x [${foodMeta.icon||"📦"} ${foodMeta.name}] trong túi đồ để nuôi ${GuSystem.formatGuNameWithRank(gu)} (Độ no hiện tại: ${Math.floor(gu.hunger)}%)! Hãy mua tại Thương Hội hoặc khai thác bản đồ.`
};
}
player.removeItem(gu.foodItemId,1);
gu.hunger=100;
return {
success:true,
message:`🍖 Đã cho [${GuSystem.formatGuNameWithRank(gu)}] ăn 1x ${foodMeta.icon||""} ${foodMeta.name}. Độ no đạt 100%!`
};
}
attemptCaptureWildGu(player,regionDangerRank=1) {
const targetRank=Math.min(5,Math.max(1,regionDangerRank));
const candidates=Object.values(GU_DATABASE).filter(
g=>g.minRank<=targetRank&&g.maxRank>=targetRank
);
const chosenTpl=candidates[Math.floor(Math.random()*candidates.length)]||GU_DATABASE.nguyet_quang_gu;
const wildInstance=this.addGuToStorage(chosenTpl.id,{
rank:targetRank,
isRefined:false,
refinementProgress:0,
isVital:false,
hunger:85
});
return {
success:true,
guInstance:wildInstance,
message:`Đã trấn áp và thu giữ một con [${GuSystem.formatGuNameWithRank(wildInstance)} - Hoang Dã]! Hãy về [Kho Cổ] để Luyện Hóa.`
};
}
getEligibleSuppressorGus(wildGu) {
if (!wildGu) return [];
return this.ownedGuList
.filter(g=>g.isRefined&&g.rank>wildGu.rank&&(g.hunger===undefined||g.hunger>0))
.sort((a,b)=>(b.rank - a.rank)||(b.power - a.power));
}
setVitalGu(instanceId,aperture) {
const gu=this.getGuByInstanceId(instanceId);
if (!gu|| !gu.isRefined) {
return {success:false,message:"Chỉ cổ trùng đã luyện hóa hoàn toàn mới có thể liên kết Bản Mệnh."};
}
const currentVital=this.ownedGuList.find(g=>g.isVital);
if (currentVital&&currentVital.instanceId!==gu.instanceId) {
if (gu.path!==currentVital.path&&gu.rank<currentVital.rank) {
return {
success:false,
message:`Đổi Cổ Bản Mệnh khác lưu phái đòi hỏi Cổ Trùng mới phải có Chuyển số không thấp hơn Cổ Bản Mệnh hiện tại (${GuSystem.getRankName(currentVital.rank)})!`
};
}
currentVital.isVital=false;
}
gu.isVital=true;
if (aperture) {
aperture.vitalGuId=gu.id;
aperture.vitalGuName=`${gu.name} (${GuSystem.getRankName(gu.rank)} - ${gu.path})`;
}
return {
success:true,
message:`[${GuSystem.formatGuNameWithRank(gu)}] đã trở thành Cổ Bản Mệnh trấn giữ Không Khiếu của ngươi!`
};
}
getKnownRecipes() {
return REFINEMENT_RECIPES.filter(r=>this.unlockedRecipeIds.includes(r.id));
}
studyRemnantRecipe(player) {
if (!player||player.getItemCount("remnant_recipe")<=0) {
return {
success:false,
message:"Không có [📜 Cổ Phương Tàn Quyển] trong túi đồ! Hãy vượt các Bản Đồ Lịch Luyện hoặc mua tại Thương Hội."
};
}
const lockedRecipes=REFINEMENT_RECIPES.filter(r=> !this.unlockedRecipeIds.includes(r.id));
if (lockedRecipes.length===0) {
return {
success:false,
message:"Ngươi đã lĩnh ngộ toàn bộ Bí Phương Hợp Luyện hiện có trong thiên hạ!"
};
}
player.removeItem("remnant_recipe",1);
const unlocked=lockedRecipes[0];
this.unlockedRecipeIds.push(unlocked.id);
player.addPathAttainmentExp("Trí Đạo",4);
player.addPathAttainmentExp("Luyện Đạo",3);
const isImm=typeof player.isImmortalCultivator==="function"&&player.isImmortalCultivator();
if (isImm) {
player.addPathAttainmentExp("Trí Đạo",4);if (typeof player.isImmortalCultivator==="function"&&player.isImmortalCultivator()) player.addDaoMarks("Trí Đạo",4);
player.addDaoMarks("Luyện Đạo",3);
}
return {
success:true,
recipe:unlocked,
message:`📜 Giải mã Tàn Quyển thành công! Lĩnh ngộ cổ phương 【${unlocked.resultName}】 (${isImm?"+4 ĐN Trí Đạo, +3 ĐN Luyện Đạo" :"+4 Lĩnh Ngộ Trí Đạo, +3 Lĩnh Ngộ Luyện Đạo"})!`
};
}
autoFillRecipeSlots(recipeId,player) {
const recipe=REFINEMENT_RECIPES.find(r=>r.id===recipeId);
if (!recipe) return {success:false,message:"Không tìm thấy bí phương."};
const slots=[null,null,null];
const usedInstances=new Set();
for (let i=0;i<recipe.requiredGuIds.length;i++) {
const reqGuId=recipe.requiredGuIds[i];
const _lkMap=this.getGuLockMap();
const matchGu=this.ownedGuList.find(
g=>g.id===reqGuId&&g.isRefined&& !usedInstances.has(g.instanceId)&& !_lkMap.has(g.instanceId)
);
if (!matchGu) {
const tpl=GU_DATABASE[reqGuId];
return {
success:false,
message:`Thiếu Cổ Trùng đầu vào: [${tpl?tpl.name :reqGuId}] đã luyện hóa!`
};
}
usedInstances.add(matchGu.instanceId);
slots[i]=matchGu.instanceId;
}
if (recipe.requiredItemId) {
if (!player||player.getItemCount(recipe.requiredItemId)<=0) {
const itemMeta=global.PlayerManager.ITEM_DATABASE[recipe.requiredItemId];
return {
success:false,
message:`Thiếu cổ tài phụ trợ: [${itemMeta?itemMeta.name :recipe.requiredItemId}] trong túi đồ!`
};
}
slots[2]=recipe.requiredItemId;
}
return {
success:true,
slots:slots,
message:`Đã đặt đủ nguyên liệu theo cổ phương [${recipe.resultName}] vào Đỉnh Lò.`
};
}
canCraftRecipe(recipe,player) {
if (!recipe|| !player) return {ready:false,missing:["Thiếu dữ liệu"]};
const missing=[];
const usedIds=new Set();
for (const reqGuId of (recipe.requiredGuIds||[])) {
const match=this.ownedGuList.find(g=>g.id===reqGuId&&g.isRefined&& !usedIds.has(g.instanceId));
if (match) usedIds.add(match.instanceId);
else {
const tpl=GU_DATABASE[reqGuId];
missing.push(tpl?tpl.name :reqGuId);
}
}
if (recipe.requiredItemId&&player.getItemCount(recipe.requiredItemId)<=0) {
const meta=global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[recipe.requiredItemId];
missing.push(meta?meta.name :recipe.requiredItemId);
}
return {ready:missing.length===0,missing};
}
feedAllHungryGu(player,threshold=99.5) {
if (!player) return {success:false,message:"Thiếu dữ liệu người chơi."};
const effThreshold=Math.max(threshold,99.5);
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
let fedCount=0;
let hungryCount=0;
const missingFoods=new Set();
for (const gu of this.ownedGuList) {
this._syncGuInstanceStats(gu);
if (GuSystem.isNoFoodGu(gu)) {
gu.hunger=100;
continue;
}
if (gu.hunger>=effThreshold) continue;
hungryCount +=1;
if (gu.foodItemId&&player.getItemCount(gu.foodItemId)>0) {
const res=this.feedGu(gu.instanceId,player);
if (res.success) fedCount +=1;
} else {
const fMeta=itemDb[gu.foodItemId];
missingFoods.add(fMeta?`${fMeta.icon||""} ${fMeta.name}`.trim() :(gu.foodItemId||"Thức Ăn Cổ"));
}
}
if (fedCount===0) {
if (hungryCount>0||missingFoods.size>0) {
const listStr=Array.from(missingFoods).slice(0,5).join(", ");
return {
success:false,
message:`Chưa cho ăn được con nào (${hungryCount} Cổ đang đói) — Thiếu thức ăn: ${listStr}!`
};
}
return {success:false,message:"Toàn bộ Cổ Trùng trong kho đều đã no tròn (100%)!"};
}
const missingNote=missingFoods.size>0?` (Còn thiếu thức ăn: ${Array.from(missingFoods).slice(0,4).join(", ")})` :"";
return {
success:true,
message:`🍖 Đã cho ăn no ${fedCount}/${hungryCount} Cổ Trùng đang đói!${missingNote}`
};
}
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
}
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
}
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
}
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
}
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
}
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
id:`km_custom_${uniqueIds.join("_")}`,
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
}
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
const existingIdx=this.savedKillerMoves.findIndex(m=>m.id===moveObj.id);
if (existingIdx!== -1) {
const prevMastery=this.savedKillerMoves[existingIdx].masteryExp||0;
const prevCasts=this.savedKillerMoves[existingIdx].castCount||0;
moveObj.masteryExp=prevMastery;
moveObj.castCount=prevCasts;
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
const emptyKSlot=this.equippedKillerSlots.findIndex(s=>s===null);
if (emptyKSlot!== -1) {
this.equippedKillerSlots[emptyKSlot]=moveObj.id;
}
const removed=this.enforceExclusiveGuLocks();
if (player&&typeof player.recalculateStats==="function") player.recalculateStats();
const remNote=removed.length>0?` • Đã rút [${removed.join(", ")}] khỏi Ô 1–8 vì đã hợp vào Sát Chiêu!` :"";
return {
success:true,
move:moveObj,
message:`⚡ Thôi diễn thành công 【${moveObj.name} (${GuSystem.getRankName(moveObj.moveRank)})】 (${moveObj.requiredGuIds.length} Cổ • ${moveObj.compatibilityTier} ${moveObj.compatibilityScore}% • Hệ số x${moveObj.totalSynergyMult} • Uy lực: ${moveObj.power})!${remNote}`
};
}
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
}
getSavedKillerMoves() {
this._recalculateSavedKillerMoves();
return this.savedKillerMoves;
}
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
this.equippedKillerSlots[kSlotIdx]=move.id;
const removed=this.enforceExclusiveGuLocks();
const remNote=removed.length>0?` (Đã rút ${removed.join(", ")} khỏi Ô 1–8)` :"";
const keys=["Z","X","C","V"];
return {
success:true,
message:`Đã gán Sát Chiêu [${move.name} (${GuSystem.getRankName(move.moveRank)})] vào phím [${keys[kSlotIdx]}].${remNote}`
};
}
getEquippedKillerMoveAt(kSlotIdx) {
const moveId=this.equippedKillerSlots[kSlotIdx];
if (!moveId) return null;
return this.savedKillerMoves.find(m=>m.id===moveId)||null;
}
validateKillerMoveComponents(move) {
if (!move|| !Array.isArray(move.requiredGuIds)) {
return {valid:false,reason:"Dữ liệu Sát Chiêu bị lỗi."};
}
const lockMap=this.getGuLockMap();
for (const reqGuId of move.requiredGuIds) {
const resolvedId=LEGACY_GU_ALIASES[reqGuId]?LEGACY_GU_ALIASES[reqGuId].id :reqGuId;
const owned=this.ownedGuList.find(g=>{
if (g.id!==resolvedId|| !g.isRefined) return false;
const lk=lockMap.get(g.instanceId);
return !lk||lk.source!=="gu_house";
});
if (!owned) {
const tpl=GU_DATABASE[resolvedId];
const inHouse=this.ownedGuList.find(g=>g.id===resolvedId&&g.isRefined&&lockMap.get(g.instanceId)&&lockMap.get(g.instanceId).source==="gu_house");
if (inHouse) {
const lk=lockMap.get(inHouse.instanceId);
return {
valid:false,
reason:`🔒 [${tpl?tpl.name :reqGuId}] đang nằm trong ${lk.label}, không thể vận hành Sát Chiêu [${move.name}]!`
};
}
return {
valid:false,
reason:`Thiếu cổ trùng thành phần [${tpl?tpl.name :reqGuId}] trong Kho Cổ! Sát chiêu [${move.name}] không thể vận hành.`
};
}
if (!GuSystem.isNoFoodGu(owned)&&owned.hunger<=0) {
return {
valid:false,
reason:`Cổ trùng thành phần [${GuSystem.formatGuNameWithRank(owned)}] đang đói kiệt sức (0%)! Hãy cho ăn trước.`
};
}
}
return {valid:true};
}
getGuLockMap() {
const lockMap=new Map();
const g=global.vanCoTienDoGame;
const gh=g&&g.guHouse;
const D=global.VanCoGuHouseData;

// 1. Lock Gu worms assembled inside Owned Immortal Gu Houses (highest priority!)
if (gh&&gh.ownedHouses&&D) {
for (const [hid,rec] of Object.entries(gh.ownedHouses)) {
if (!rec) continue;
const tpl=D.getGuHouseById(hid);
if (!tpl) continue;
const lockedInsts=[];
if (Array.isArray(rec.lockedGuInstanceIds)&&rec.lockedGuInstanceIds.length>0) {
for (const iid of rec.lockedGuInstanceIds) {
const inst=this.getGuByInstanceId(iid);
if (inst&& !lockMap.has(inst.instanceId)) {
lockedInsts.push(inst);
}
}
}
if (lockedInsts.length<(tpl.requiredGuIds||[]).length) {
const coveredIds=new Set(lockedInsts.map(x=>x.id));
for (const reqId of (tpl.requiredGuIds||[])) {
if (coveredIds.has(reqId)) continue;
const cands=this.ownedGuList
.filter(x=>x.id===reqId&&x.isRefined&& !lockMap.has(x.instanceId)&& !lockedInsts.includes(x))
.sort((a,b)=>(b.rank - a.rank)||(b.power - a.power));
if (cands[0]) {
lockedInsts.push(cands[0]);
coveredIds.add(reqId);
}
}
rec.lockedGuInstanceIds=lockedInsts.map(x=>x.instanceId);
}
for (const inst of lockedInsts) {
lockMap.set(inst.instanceId,{
locked:true,
source:"gu_house",
houseId:hid,
ownerName:tpl.name,
label:`🏛️ Tiên Cổ Ốc: ${tpl.name}`,
shortBadge:"🏛️ Cổ Ốc",
reason:`Đang lắp trong Tiên Cổ Ốc 【${tpl.icon} ${tpl.name}】 — không thể lắp vào Ô 1–8 (hãy Tháo Dỡ Cổ Ốc nếu muốn lấy lại Cổ).`
});
}
}
}

// 2. Lock Gu worms composed into Killer Moves (savedKillerMoves / equippedKillerSlots)!
const keys=["Z","X","C","V"];
const moves=Array.isArray(this.savedKillerMoves)?this.savedKillerMoves :[];
for (const mv of moves) {
if (!mv|| !Array.isArray(mv.requiredGuIds)) continue;
const slotIdx=this.equippedKillerSlots.indexOf(mv.id);
const slotTag=slotIdx>=0?`Phím ${keys[slotIdx]}` :"Chưa gán phím";
for (const rawId of mv.requiredGuIds) {
const resolvedId=LEGACY_GU_ALIASES[rawId]?LEGACY_GU_ALIASES[rawId].id :rawId;
const cands=this.ownedGuList
.filter(x=>{
if (x.id!==resolvedId|| !x.isRefined) return false;
const ex=lockMap.get(x.instanceId);
return !ex||ex.source!=="gu_house";
})
.sort((a,b)=>(b.rank - a.rank)||(b.power - a.power));
const target=cands[0];
if (!target) continue;
const existing=lockMap.get(target.instanceId);
if (!existing) {
lockMap.set(target.instanceId,{
locked:true,
source:"killer_move",
moveId:mv.id,
moveNames:[mv.name],
slotTag:slotTag,
ownerName:mv.name,
label:`⚡ Sát Chiêu: ${mv.name} (${slotTag})`,
shortBadge:"⚡ Sát Chiêu",
reason:`Đang nằm trong Sát Chiêu 【${mv.name}】 (${slotTag}) — không thể lắp vào Ô 1–8 (hãy Giải Tán Sát Chiêu nếu muốn dùng riêng).`
});
} else if (existing.source==="killer_move") {
if (!existing.moveNames.includes(mv.name)) {
existing.moveNames.push(mv.name);
existing.label=`⚡ Sát Chiêu: ${existing.moveNames[0]} (+${existing.moveNames.length - 1})`;
existing.reason=`Đang nằm trong ${existing.moveNames.length} Sát Chiêu (${existing.moveNames.slice(0,2).join(", ")}) — không thể lắp vào Ô 1–8.`;
}
}
}
}
return lockMap;
}
getGuLockInfo(instanceId) {
if (!instanceId) return null;
return this.getGuLockMap().get(instanceId)||null;
}
isGuLockedInHouse(instanceId) {
const info=this.getGuLockInfo(instanceId);
return Boolean(info&&info.source==="gu_house");
}
isGuLockedInKillerMove(instanceId) {
const info=this.getGuLockInfo(instanceId);
return Boolean(info&&info.source==="killer_move");
}
hasFreeGuForKillerMove(templateId) {
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
const lockMap=this.getGuLockMap();
return this.ownedGuList.some(g=>{
if (g.id!==resolvedId|| !g.isRefined) return false;
const lk=lockMap.get(g.instanceId);
return !lk||lk.source!=="gu_house";
});
}
getHouseLockForTemplate(templateId) {
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
const lockMap=this.getGuLockMap();
for (const g of this.ownedGuList) {
if (g.id===resolvedId&&g.isRefined) {
const lk=lockMap.get(g.instanceId);
if (lk&&lk.source==="gu_house") return lk;
}
}
return null;
}
enforceExclusiveGuLocks() {
const lockMap=this.getGuLockMap();
const removedNames=[];
for (let i=0;i<8;i++) {
const instId=this.equippedGuSlots[i];
if (!instId) continue;
const lock=lockMap.get(instId);
if (lock) {
const gu=this.getGuByInstanceId(instId);
this.equippedGuSlots[i]=null;
if (gu) {
gu.equippedSlot=null;
removedNames.push(GuSystem.formatGuNameWithRank(gu));
}
}
}
for (const gu of this.ownedGuList) {
const idx=this.equippedGuSlots.indexOf(gu.instanceId);
gu.equippedSlot=idx>=0?idx :null;
}
return removedNames;
}
unequipKillerMoveSlot(kSlotIdx) {
if (kSlotIdx<0||kSlotIdx>3) return {success:false,message:"Ô Sát Chiêu không hợp lệ."};
const prevId=this.equippedKillerSlots[kSlotIdx];
if (!prevId) return {success:false,message:"Phím Sát Chiêu này đang trống."};
const mv=this.savedKillerMoves.find(m=>m.id===prevId);
this.equippedKillerSlots[kSlotIdx]=null;
const keys=["Z","X","C","V"];
return {success:true,message:`Đã gỡ Sát Chiêu 【${mv?mv.name :prevId}】 khỏi phím [${keys[kSlotIdx]}].`};
}
deleteKillerMove(moveId) {
const idx=this.savedKillerMoves.findIndex(m=>m.id===moveId);
if (idx===-1) return {success:false,message:"Không tìm thấy Sát Chiêu này."};
const mv=this.savedKillerMoves[idx];
this.savedKillerMoves.splice(idx,1);
for (let i=0;i<4;i++) {
if (this.equippedKillerSlots[i]===moveId) this.equippedKillerSlots[i]=null;
}
return {
success:true,
message:`🗑️ Đã giải tán Sát Chiêu 【${mv.name}】 — các Cổ Trùng thành phần đã được giải phóng để lắp lại vào Ô 1–8!`
};
}
equipGuToSlot(instanceId,slotIdx) {
if (slotIdx<0||slotIdx>7) {
return {success:false,message:"Ô kỹ năng phải từ 1 đến 8."};
}
const gu=this.getGuByInstanceId(instanceId);
if (!gu) return {success:false,message:"Không tìm thấy Cổ Trùng."};
if (!gu.isRefined) {
return {
success:false,
message:`[${GuSystem.formatGuNameWithRank(gu)}] là Cổ Hoang Dã chưa được luyện hóa, không thể trang bị!`
};
}
const lockInfo=this.getGuLockInfo(gu.instanceId);
if (lockInfo) {
return {
success:false,
message:`🔒 [${GuSystem.formatGuNameWithRank(gu)}] ${lockInfo.reason}`
};
}
if (gu.equippedSlot!==null&&gu.equippedSlot!==slotIdx) {
this.equippedGuSlots[gu.equippedSlot]=null;
}
const prevInstanceId=this.equippedGuSlots[slotIdx];
if (prevInstanceId&&prevInstanceId!==instanceId) {
const prevGu=this.getGuByInstanceId(prevInstanceId);
if (prevGu) prevGu.equippedSlot=null;
}
this.equippedGuSlots[slotIdx]=gu.instanceId;
gu.equippedSlot=slotIdx;
if (global.vanCoTienDoGame&&global.vanCoTienDoGame.player&&typeof global.vanCoTienDoGame.player.recalculateStats==="function") {
global.vanCoTienDoGame.player.recalculateStats();
}
return {
success:true,
message:`Đã trang bị [${GuSystem.formatGuNameWithRank(gu)}] vào Ô Xuất Chiến ${slotIdx + 1}.`
};
}
getEquippedGuAt(slotIdx) {
const instId=this.equippedGuSlots[slotIdx];
if (!instId) return null;
return this.getGuByInstanceId(instId);
}
getGuByInstanceId(instanceId) {
if (!instanceId) return null;
return this.ownedGuList.find(g=>g.instanceId===instanceId)||null;
}
hasImmortalGu(templateId,excludeInstanceId=null) {
if (!templateId) return false;
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.some(
g=>g.id===resolvedId&&g.rank>=6&&g.instanceId!==excludeInstanceId
);
}
getImmortalGuByTemplate(templateId) {
if (!templateId) return null;
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.find(g=>g.id===resolvedId&&g.rank>=6)||null;
}
hasRefinedGuByTemplate(templateId) {
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.some(g=>g.id===resolvedId&&g.isRefined);
}
getRefinedGuList() {
const byIdHighest=new Map();
for (const gu of this.ownedGuList) {
if (!gu.isRefined) continue;
this._syncGuInstanceStats(gu);
const prev=byIdHighest.get(gu.id);
if (!prev||gu.rank>prev.rank) {
byIdHighest.set(gu.id,gu);
}
}
return Array.from(byIdHighest.values());
}
removeGuByInstanceId(instanceId) {
const idx=this.ownedGuList.findIndex(g=>g.instanceId===instanceId);
if (idx=== -1) return false;
const gu=this.ownedGuList[idx];
if (gu.equippedSlot!==null) {
this.equippedGuSlots[gu.equippedSlot]=null;
}
if (this.roleSystem&&typeof this.roleSystem.onGuRemoved==="function") this.roleSystem.onGuRemoved(instanceId);
this.ownedGuList.splice(idx,1);
return true;
}
getFilteredGuList(filter="all") {
return this.ownedGuList.filter(gu=>{
this._syncGuInstanceStats(gu);
switch (filter) {
case "all":return true;
case "rank-1":return gu.rank===1;
case "rank-2":return gu.rank===2;
case "rank-3":return gu.rank===3;
case "rank-4":return gu.rank===4;
case "rank-5":return gu.rank===5;
case "immortal":return gu.rank>=6;
case "offensive":return gu.type==="offensive";
case "defensive":return gu.type==="defensive";
case "movement":return gu.type==="movement";
case "support":return gu.type==="support";
default:return true;
}
});
}
toSaveData() {
return {
ownedGuList:this.ownedGuList,
nextInstanceCounter:this.nextInstanceCounter,
equippedGuSlots:this.equippedGuSlots,
savedKillerMoves:this.savedKillerMoves,
equippedKillerSlots:this.equippedKillerSlots,
unlockedRecipeIds:this.unlockedRecipeIds,
refinementExp:this.refinementExp||0,
refinementPityStreak:this.refinementPityStreak||0,
preferredFlightGuInstanceId:this.preferredFlightGuInstanceId||null,
roleSlots:this.roleSlots?{...this.roleSlots} :{}
};
}
fromSaveData(data) {
if (!data||typeof data!=="object") return;
this.reset();
if (Array.isArray(data.ownedGuList)) {
const synced=data.ownedGuList
.filter(g=>g&&typeof g==="object"&&typeof g.id==="string")
.map(g=>this._syncGuInstanceStats(g))
.filter(g=>g&&GU_DATABASE[g.id]);
const seenImmortal=new Map();
const cleaned=[];
for (const g of synced) {
if (g&&g.rank>=6) {
const prev=seenImmortal.get(g.id);
if (!prev) {
seenImmortal.set(g.id,g);
cleaned.push(g);
} else if (g.rank>prev.rank) {
const idx=cleaned.indexOf(prev);
if (idx!== -1) cleaned[idx]=g;
seenImmortal.set(g.id,g);
}
} else if (g) {
cleaned.push(g);
}
}
this.ownedGuList=cleaned;
}
const validIds=new Set(this.ownedGuList.map(g=>g.instanceId));
this.nextInstanceCounter=(typeof data.nextInstanceCounter==="number"&&Number.isFinite(data.nextInstanceCounter))
?Math.max(this.ownedGuList.length + 1,Math.floor(data.nextInstanceCounter))
:(this.ownedGuList.length + 1);
this.equippedGuSlots=[null,null,null,null,null,null,null,null];
if (Array.isArray(data.equippedGuSlots)) {
for (let i=0;i<8;i++) {
const instId=data.equippedGuSlots[i];
if (typeof instId==="string"&&validIds.has(instId)) {
this.equippedGuSlots[i]=instId;
}
}
}
for (const g of this.ownedGuList) {
const idx=this.equippedGuSlots.indexOf(g.instanceId);
g.equippedSlot=idx>=0?idx :null;
}
if (Array.isArray(data.savedKillerMoves)) {
this.savedKillerMoves=data.savedKillerMoves.filter(m=>m&&typeof m==="object"&&typeof m.id==="string"&&Array.isArray(m.requiredGuIds));
}
const validMoveIds=new Set(this.savedKillerMoves.map(m=>m.id));
this.equippedKillerSlots=[null,null,null,null];
if (Array.isArray(data.equippedKillerSlots)) {
for (let i=0;i<4;i++) {
const mId=data.equippedKillerSlots[i];
if (typeof mId==="string"&&validMoveIds.has(mId)) {
this.equippedKillerSlots[i]=mId;
}
}
}
if (Array.isArray(data.unlockedRecipeIds)) {
this.unlockedRecipeIds=data.unlockedRecipeIds.filter(r=>typeof r==="string");
}
this.refinementExp=(typeof data.refinementExp==="number"&&Number.isFinite(data.refinementExp))?Math.max(0,Math.floor(data.refinementExp)) :0;
this.refinementPityStreak=(typeof data.refinementPityStreak==="number"&&Number.isFinite(data.refinementPityStreak))?Math.max(0,Math.min(5,Math.floor(data.refinementPityStreak))) :0;
this.preferredFlightGuInstanceId=(typeof data.preferredFlightGuInstanceId==="string"&&validIds.has(data.preferredFlightGuInstanceId))?data.preferredFlightGuInstanceId :null;
this.roleSlots=global.GuRoleSystem?global.GuRoleSystem.createEmptyRoleSlots() :{flight:null,speed:null,power:null,defense:null,vitality:null,cultivation:null,recon:null,efficiency:null};
if (data.roleSlots&&typeof data.roleSlots==="object") {
for (const rk of Object.keys(this.roleSlots)) {
const val=data.roleSlots[rk];
if (typeof val==="string"&&validIds.has(val)) this.roleSlots[rk]=val;
}
}
if (this.roleSlots.flight&& !this.preferredFlightGuInstanceId) this.preferredFlightGuInstanceId=this.roleSlots.flight;
else if (this.preferredFlightGuInstanceId&& !this.roleSlots.flight) this.roleSlots.flight=this.preferredFlightGuInstanceId;
this._recalculateSavedKillerMoves();
}


static getGuFlightSpec(guOrId) {
const id=(typeof guOrId==="string")?guOrId :(guOrId&&guOrId.id);
if (!id) return null;
const tpl=GU_DATABASE[id];
if (tpl&&tpl.canFly) {
return {
style:tpl.flyStyle||"wings",
color:tpl.flyColor||tpl.visualColor||"#7ef7f0",
baseMult:Number(tpl.flySpeedBase)||3.2
};
}
// Existing genuine flying Gu worms ONLY (ground-only movement Gu worms cannot fly!)
const BUILTIN_FLIGHT_GUS={
cuong_phong_du_hac_gu: {style:"crane_wind_wings",      color:"#7ef7c4",baseMult:3.2},
u_minh_anh_diep_gu:    {style:"shadow_butterfly_wings",color:"#9fa8da",baseMult:3.1},
phong_hoa_luan_gu:     {style:"wind_fire_wheels",      color:"#ff9f43",baseMult:3.5},
loi_duc_gu:            {style:"lightning_wings",       color:"#c278ff",baseMult:4.1},
toan_phong_gu:         {style:"tornado_vortex",        color:"#38e8a8",baseMult:4.2},
thanh_lien_kiem_gu:    {style:"immortal_sword_light",  color:"#7ef7c4",baseMult:3.6},
thien_phong_kiem_gu:   {style:"flying_sword",          color:"#74b9ff",baseMult:4.3},
khong_minh_gu:         {style:"space_rift_platform",   color:"#7ef7f0",baseMult:4.5},
khong_gian_thuan_di_gu:{style:"space_rift_platform",   color:"#38e8a8",baseMult:4.8},
dinh_tien_du_gu:       {style:"jade_butterfly_wings",  color:"#7ef7c4",baseMult:6.4},
phi_kiem_tien_gu:      {style:"immortal_sword_light",  color:"#e6f9ff",baseMult:6.8},
kiem_don_tien_gu:      {style:"sword_array",           color:"#ffffff",baseMult:7.8}
};
return BUILTIN_FLIGHT_GUS[id]||null;
}

static computeGuFlightMult(gu) {
if (!gu) return 1.0;
const spec=GuSystem.getGuFlightSpec(gu);
if (!spec) return 1.0;
const rank=Math.max(1,Number(gu.rank)||1);
const tpl=GU_DATABASE[gu.id];
const minR=(tpl&&Number(tpl.minRank))||1;
const extraRanks=Math.max(0,rank - minR);
const perRank=rank>=6?0.65 :0.42;
return Number(Math.min(10.5,spec.baseMult + extraRanks*perRank).toFixed(1));
}

setPreferredFlightGu(instanceId) {
const g=(this.ownedGuList||[]).find(item=>item.instanceId===instanceId);
if (!g|| !g.isRefined) return {success:false,message:"Cần luyện hóa Cổ Trùng này trước khi đặt làm Cổ bay chính!"};
const spec=GuSystem.getGuFlightSpec(g);
if (!spec) return {success:false,message:"Cổ Trùng này không hỗ trợ phi hành!"};
this.preferredFlightGuInstanceId=(this.preferredFlightGuInstanceId===instanceId)?null :instanceId;
if (this.roleSlots&&typeof this.roleSlots==="object") {
this.roleSlots.flight=this.preferredFlightGuInstanceId;
}
if (global.vanCoTienDoGame&&global.vanCoTienDoGame.player&&typeof global.vanCoTienDoGame.player.recalculateStats==="function") {
global.vanCoTienDoGame.player.recalculateStats();
}
const activeNow=this.preferredFlightGuInstanceId===instanceId;
const sLabel=(global.VanCoFlightVfx&&global.VanCoFlightVfx.getFlightStyleLabel)?global.VanCoFlightVfx.getFlightStyleLabel(spec.style) :spec.style;
return {
success:true,
active:activeNow,
message:activeNow
?`🪽 Đã chọn 【${g.name}】 làm Cổ Bay Chính (${sLabel})!`
:`🪽 Đã trả về chế độ tự động chọn Cổ Bay mạnh nhất.`
};
}

getFlightSupportInfo() {
let bestGu=null;
let bestMult=0;
let flyStyle="white_feather_wings";
let flyColor="#7ef7f0";

const list=Array.isArray(this.ownedGuList)?this.ownedGuList :[];
// 1. Honor player's explicitly chosen preferred flight Gu if valid & fed!
if (this.preferredFlightGuInstanceId) {
const pref=list.find(g=>g&&g.instanceId===this.preferredFlightGuInstanceId&&g.isRefined&&(g.hunger===undefined||g.hunger>0));
if (pref) {
const pSpec=GuSystem.getGuFlightSpec(pref);
if (pSpec) {
bestGu=pref;
bestMult=GuSystem.computeGuFlightMult(pref);
flyStyle=pSpec.style;
flyColor=pSpec.color;
}
}
}
// 2. Otherwise pick highest-speed refined & fed flight Gu (slight tie-break for equipped slot)
if (!bestGu) {
for (let i=0;i<list.length;i++) {
const g=list[i];
if (!g|| !g.isRefined||(g.hunger!==undefined&&g.hunger<=0)) continue;
const spec=GuSystem.getGuFlightSpec(g);
if (!spec) continue;
const mult=GuSystem.computeGuFlightMult(g);
const eqBonus=(g.equippedSlot!==null&&g.equippedSlot!==undefined)?0.05 :0;
if (mult + eqBonus>bestMult + (bestGu&&bestGu.equippedSlot!==null?0.05 :0)) {
bestMult=mult;
bestGu=g;
flyStyle=spec.style;
flyColor=spec.color;
}
}
}

const canFly=Boolean(bestGu);
return {
canFly:canFly,
maxModeIdx:canFly?1 :0,
bestGu:bestGu,
flyMult:canFly?bestMult :1.0,
flyStyle:flyStyle,
flyColor:flyColor,
reason:canFly
?""
:"🔒 Cần sở hữu & luyện hóa Cổ Trùng hỗ trợ bay (Bạch Vũ Dực, Ngự Vân, Hắc Điêu Dực, Ngự Kiếm, Huyết Bức Dực, Lôi Dực, Kim Ô Phi Dực...) để bay!"
};
}
}
GuSystem.RANK_NAMES=RANK_NAMES;
GuSystem.GU_DATABASE=GU_DATABASE;
GuSystem.LEGACY_GU_ALIASES=LEGACY_GU_ALIASES;
GuSystem.REFINEMENT_RECIPES=REFINEMENT_RECIPES;
GuSystem.PRESET_KILLER_MOVES=PRESET_KILLER_MOVES;
GuSystem.REFINEMENT_TECHNIQUES=REFINEMENT_TECHNIQUES;
GuSystem.REFINEMENT_CATALYSTS=REFINEMENT_CATALYSTS;
GuSystem.REFINEMENT_MASTERY_TIERS=REFINEMENT_MASTERY_TIERS;
GuSystem.MATERIAL_SYNTHESIS_RECIPES=MATERIAL_SYNTHESIS_RECIPES;
GuSystem.WILD_REFINE_CONFIG=WILD_REFINE_CONFIG;
GuSystem.RANK_ESSENCE_COST_BASE=RANK_ESSENCE_COST_BASE;
global.GuSystem=GuSystem;
})(window);

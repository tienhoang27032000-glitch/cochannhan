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
gu.speedBoost=tpl.speedBoost||0;
gu.projectileSpeed=tpl.projectileSpeed||440;
gu.projectileColor=tpl.projectileColor||"#38c992";
gu.visualColor=tpl.visualColor||"#e0be77";
gu.slowEffect=tpl.slowEffect||0;
gu.lifesteal=tpl.lifesteal||0;
gu.buffDuration=tpl.buffDuration||8;
gu.rarity=tpl.rarity;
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
}
GuSystem._INTERNAL={RANK_NAMES,RANK_POWER_MULTIPLIERS,RANK_ESSENCE_COST_BASE,REALM_CATEGORY_LABELS,WILD_REFINE_CONFIG,GU_DATABASE,LEGACY_GU_ALIASES,REFINEMENT_RECIPES,REFINEMENT_TECHNIQUES,REFINEMENT_CATALYSTS,REFINEMENT_MASTERY_TIERS,MATERIAL_SYNTHESIS_RECIPES,PRESET_KILLER_MOVES};
global.GuSystem=GuSystem;
})(window);

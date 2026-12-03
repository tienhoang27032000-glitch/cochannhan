(function (global) {
"use strict";
const GuSystem=global.GuSystem;
const {RANK_NAMES,RANK_POWER_MULTIPLIERS,RANK_ESSENCE_COST_BASE,REALM_CATEGORY_LABELS,WILD_REFINE_CONFIG,GU_DATABASE,LEGACY_GU_ALIASES,REFINEMENT_RECIPES,REFINEMENT_TECHNIQUES,REFINEMENT_CATALYSTS,REFINEMENT_MASTERY_TIERS,MATERIAL_SYNTHESIS_RECIPES,PRESET_KILLER_MOVES}=GuSystem._INTERNAL;
Object.assign(GuSystem.prototype,{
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
.sort((a,b)=>{
const aEq=this.equippedGuSlots.includes(a.instanceId)?1 :0;
const bEq=this.equippedGuSlots.includes(b.instanceId)?1 :0;
if (aEq!==bEq) return aEq - bEq;
return (b.rank - a.rank)||(b.power - a.power);
});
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

// 2. Lock Gu worms ONLY for Killer Moves currently bound to Z/X/C/V (unbound saved moves never steal Slots 1-8!)
const keys=["Z","X","C","V"];
const moves=Array.isArray(this.savedKillerMoves)?this.savedKillerMoves :[];
for (const mv of moves) {
if (!mv|| !Array.isArray(mv.requiredGuIds)) continue;
const slotIdx=this.equippedKillerSlots.indexOf(mv.id);
if (slotIdx<0) {
// Unbound Killer Move: keep components free for Slots 1–8 & Gu Houses
mv.lockedGuInstanceIds=[];
continue;
}
const slotTag=`Phím ${keys[slotIdx]}`;
const resolvedReqIds=mv.requiredGuIds.map(rawId=>LEGACY_GU_ALIASES[rawId]?LEGACY_GU_ALIASES[rawId].id :rawId);
const resolvedReqSet=new Set(resolvedReqIds);
const isFedGu=(x)=>Boolean(GuSystem.isNoFoodGu(x)||(x.hunger===undefined||x.hunger>0));
const mvLockedByTpl=new Map();
if (Array.isArray(mv.lockedGuInstanceIds)) {
for (const iid of mv.lockedGuInstanceIds) {
const inst=this.getGuByInstanceId(iid);
if (!inst|| !inst.isRefined|| !resolvedReqSet.has(inst.id)) continue;
const ex=lockMap.get(inst.instanceId);
if (ex&&ex.source==="gu_house") continue;
// Prefer unequipped & fed alternative if this copy is equipped or starving
if (this.equippedGuSlots.includes(inst.instanceId)|| !isFedGu(inst)) {
const freeAlt=this.ownedGuList.find(x=>x.id===inst.id&&x.isRefined&& !this.equippedGuSlots.includes(x.instanceId)&&isFedGu(x)&&(!(lockMap.get(x.instanceId)&&lockMap.get(x.instanceId).source==="gu_house")));
if (freeAlt) continue;
}
if (!mvLockedByTpl.has(inst.id)) mvLockedByTpl.set(inst.id,inst);
}
}
const chosenInsts=[];
for (const resolvedId of resolvedReqIds) {
let target=mvLockedByTpl.get(resolvedId)||null;
if (!target) {
const cands=this.ownedGuList
.filter(x=>{
if (x.id!==resolvedId|| !x.isRefined) return false;
const ex=lockMap.get(x.instanceId);
return !ex||ex.source!=="gu_house";
})
.sort((a,b)=>{
const aEq=this.equippedGuSlots.includes(a.instanceId)?1 :0;
const bEq=this.equippedGuSlots.includes(b.instanceId)?1 :0;
if (aEq!==bEq) return aEq - bEq;
const aFed=isFedGu(a)?1 :0;
const bFed=isFedGu(b)?1 :0;
if (aFed!==bFed) return bFed - aFed;
return (b.rank - a.rank)||(b.power - a.power);
});
target=cands[0]||null;
}
if (!target) continue;
chosenInsts.push(target);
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
reason:`Đang nằm trong Sát Chiêu 【${mv.name}】 (${slotTag}) — không thể lắp vào Ô 1–8 (hãy Gỡ phím ${slotTag} hoặc Giải Tán Sát Chiêu nếu muốn dùng riêng).`
});
} else if (existing.source==="killer_move") {
if (!existing.moveNames.includes(mv.name)) {
existing.moveNames.push(mv.name);
existing.label=`⚡ Sát Chiêu: ${existing.moveNames[0]} (+${existing.moveNames.length - 1})`;
existing.reason=`Đang nằm trong ${existing.moveNames.length} Sát Chiêu (${existing.moveNames.slice(0,2).join(", ")}) — không thể lắp vào Ô 1–8.`;
}
}
}
mv.lockedGuInstanceIds=chosenInsts.map(x=>x.instanceId);
}
return lockMap;
},
getGuLockInfo(instanceId) {
if (!instanceId) return null;
return this.getGuLockMap().get(instanceId)||null;
},
isGuLockedInHouse(instanceId) {
const info=this.getGuLockInfo(instanceId);
return Boolean(info&&info.source==="gu_house");
},
isGuLockedInKillerMove(instanceId) {
const info=this.getGuLockInfo(instanceId);
return Boolean(info&&info.source==="killer_move");
},
hasFreeGuForKillerMove(templateId) {
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
const lockMap=this.getGuLockMap();
return this.ownedGuList.some(g=>{
if (g.id!==resolvedId|| !g.isRefined) return false;
const lk=lockMap.get(g.instanceId);
return !lk||lk.source!=="gu_house";
});
},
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
},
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
},
unequipKillerMoveSlot(kSlotIdx) {
if (kSlotIdx<0||kSlotIdx>3) return {success:false,message:"Ô Sát Chiêu không hợp lệ."};
const prevId=this.equippedKillerSlots[kSlotIdx];
if (!prevId) return {success:false,message:"Phím Sát Chiêu này đang trống."};
const mv=this.savedKillerMoves.find(m=>m.id===prevId);
this.equippedKillerSlots[kSlotIdx]=null;
if (mv) mv.lockedGuInstanceIds=[];
const keys=["Z","X","C","V"];
return {success:true,message:`Đã gỡ Sát Chiêu 【${mv?mv.name :prevId}】 khỏi phím [${keys[kSlotIdx]}] — các Cổ thành phần đã được giải phóng để dùng ở Ô 1–8!`};
},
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
},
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
for (let i=0;i<8;i++) {
if (i!==slotIdx&&this.equippedGuSlots[i]===gu.instanceId) {
this.equippedGuSlots[i]=null;
}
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
},
getEquippedGuAt(slotIdx) {
const instId=this.equippedGuSlots[slotIdx];
if (!instId) return null;
return this.getGuByInstanceId(instId);
},
getGuByInstanceId(instanceId) {
if (!instanceId) return null;
return this.ownedGuList.find(g=>g.instanceId===instanceId)||null;
},
hasImmortalGu(templateId,excludeInstanceId=null) {
if (!templateId) return false;
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.some(
g=>g.id===resolvedId&&g.rank>=6&&g.instanceId!==excludeInstanceId
);
},
getImmortalGuByTemplate(templateId) {
if (!templateId) return null;
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.find(g=>g.id===resolvedId&&g.rank>=6)||null;
},
hasRefinedGuByTemplate(templateId) {
const resolvedId=LEGACY_GU_ALIASES[templateId]?LEGACY_GU_ALIASES[templateId].id :templateId;
return this.ownedGuList.some(g=>g.id===resolvedId&&g.isRefined);
},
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
},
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
},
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
},
toSaveData() {
const compactOwned=(this.ownedGuList||[]).map(g=>({
instanceId:g.instanceId,
id:g.id,
rank:g.rank,
isRefined:Boolean(g.isRefined),
refinementProgress:Math.round(g.refinementProgress||0),
isVital:Boolean(g.isVital),
hunger:Number((g.hunger!==undefined?g.hunger :100).toFixed(1)),
equippedSlot:(typeof g.equippedSlot==="number"&&g.equippedSlot>=0&&g.equippedSlot<=7)?g.equippedSlot :null,
inheritedTraits:Array.isArray(g.inheritedTraits)&&g.inheritedTraits.length>0?g.inheritedTraits.map(t=>({id:t.id,tier:t.tier||1})) :[]
}));
return {
ownedGuList:compactOwned,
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
},
fromSaveData(data) {
if (!data||typeof data!=="object") return;
this.reset();
const instRemap=new Map();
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
instRemap.set(prev.instanceId,g.instanceId);
seenImmortal.set(g.id,g);
} else {
instRemap.set(g.instanceId,prev.instanceId);
}
} else if (g) {
cleaned.push(g);
}
}
this.ownedGuList=cleaned;
}
const resolveInst=(iid)=>{
let cur=iid;
let guard=0;
while (typeof cur==="string"&&instRemap.has(cur)&&guard<5) {cur=instRemap.get(cur);guard++;}
return cur;
};
const validIds=new Set(this.ownedGuList.map(g=>g.instanceId));
this.nextInstanceCounter=(typeof data.nextInstanceCounter==="number"&&Number.isFinite(data.nextInstanceCounter))
?Math.max(this.ownedGuList.length + 1,Math.floor(data.nextInstanceCounter))
:(this.ownedGuList.length + 1);
this.equippedGuSlots=[null,null,null,null,null,null,null,null];
const usedEqInsts=new Set();
if (Array.isArray(data.equippedGuSlots)) {
for (let i=0;i<8;i++) {
const instId=resolveInst(data.equippedGuSlots[i]);
if (typeof instId==="string"&&validIds.has(instId)&& !usedEqInsts.has(instId)) {
this.equippedGuSlots[i]=instId;
usedEqInsts.add(instId);
}
}
}
for (const g of this.ownedGuList) {
const idx=this.equippedGuSlots.indexOf(g.instanceId);
g.equippedSlot=idx>=0?idx :null;
}
if (Array.isArray(data.savedKillerMoves)) {
this.savedKillerMoves=data.savedKillerMoves
.filter(m=>m&&typeof m==="object"&&typeof m.id==="string"&&Array.isArray(m.requiredGuIds)&&m.requiredGuIds.length>0)
.map(m=>({
...m,
lockedGuInstanceIds:Array.isArray(m.lockedGuInstanceIds)
?m.lockedGuInstanceIds.map(resolveInst).filter(id=>typeof id==="string"&&validIds.has(id))
:undefined
}));
}
this.equippedKillerSlots=[null,null,null,null];
if (Array.isArray(data.equippedKillerSlots)) {
for (let i=0;i<4;i++) {
const mId=data.equippedKillerSlots[i];
if (typeof mId==="string"&&mId) this.equippedKillerSlots[i]=mId;
}
}
this._sanitizeAndDedupeKillerMoves();
if (Array.isArray(data.unlockedRecipeIds)) {
this.unlockedRecipeIds=data.unlockedRecipeIds.filter(r=>typeof r==="string");
}
this.refinementExp=(typeof data.refinementExp==="number"&&Number.isFinite(data.refinementExp))?Math.max(0,Math.floor(data.refinementExp)) :0;
this.refinementPityStreak=(typeof data.refinementPityStreak==="number"&&Number.isFinite(data.refinementPityStreak))?Math.max(0,Math.min(5,Math.floor(data.refinementPityStreak))) :0;
const prefFly=resolveInst(data.preferredFlightGuInstanceId);
this.preferredFlightGuInstanceId=(typeof prefFly==="string"&&validIds.has(prefFly))?prefFly :null;
this.roleSlots=global.GuRoleSystem?global.GuRoleSystem.createEmptyRoleSlots() :{flight:null,speed:null,power:null,defense:null,vitality:null,cultivation:null,recon:null,efficiency:null};
if (data.roleSlots&&typeof data.roleSlots==="object") {
for (const rk of Object.keys(this.roleSlots)) {
const val=resolveInst(data.roleSlots[rk]);
if (typeof val==="string"&&validIds.has(val)) this.roleSlots[rk]=val;
}
}
if (this.roleSlots.flight&& !this.preferredFlightGuInstanceId) this.preferredFlightGuInstanceId=this.roleSlots.flight;
else if (this.preferredFlightGuInstanceId&& !this.roleSlots.flight) this.roleSlots.flight=this.preferredFlightGuInstanceId;
this._recalculateSavedKillerMoves();
},
_sanitizeAndDedupeKillerMoves() {
if (!Array.isArray(this.savedKillerMoves)) this.savedKillerMoves=[];
if (!Array.isArray(this.equippedKillerSlots)) this.equippedKillerSlots=[null,null,null,null];
const getSig=(ids)=>typeof this._getKillerMoveSignature==="function"
?this._getKillerMoveSignature(ids)
:(Array.isArray(ids)?`${ids[0]||""}|${ids.slice(1).slice().sort().join(",")}` :"");
const makeShortId=(ids)=>typeof this._makeShortKillerMoveId==="function"
?this._makeShortKillerMoveId(ids)
:`km_c_${Math.random().toString(36).slice(2,10)}`;

const bySig=new Map();
const usedIds=new Set();
const idRemap=new Map();
const collidedQueueById=new Map();
const deduped=[];

for (const rawMove of this.savedKillerMoves) {
if (!rawMove||typeof rawMove!=="object"|| !Array.isArray(rawMove.requiredGuIds)||rawMove.requiredGuIds.length===0) continue;
const sig=getSig(rawMove.requiredGuIds);
const origId=String(rawMove.id||"").trim()||makeShortId(rawMove.requiredGuIds);

// Case A: Exact same Gu composition (true duplicate!) -> merge & keep higher mastery
if (sig&&bySig.has(sig)) {
const kept=bySig.get(sig);
kept.masteryExp=Math.max(kept.masteryExp||0,rawMove.masteryExp||0);
kept.castCount=Math.max(kept.castCount||0,rawMove.castCount||0);
if (origId!==kept.id) {
idRemap.set(origId,kept.id);
if (origId.length>80) idRemap.set(origId.slice(0,80),kept.id);
}
continue;
}

const mv={...rawMove};
// Case B: Distinct Gu composition, but ID collided (e.g. legacy 80-char truncation) or overly long ID
if (usedIds.has(origId)) {
let freshId=makeShortId(mv.requiredGuIds);
while (usedIds.has(freshId)) freshId=`${freshId}_${deduped.length + 1}`;
mv.id=freshId;
if (!collidedQueueById.has(origId)) collidedQueueById.set(origId,[]);
collidedQueueById.get(origId).push(freshId);
} else {
mv.id=origId;
}
usedIds.add(mv.id);
if (sig) bySig.set(sig,mv);
if (origId.length>80&& !idRemap.has(origId.slice(0,80))) {
idRemap.set(origId.slice(0,80),mv.id);
}
deduped.push(mv);
}

this.savedKillerMoves=deduped;
const validMoveIds=new Set(deduped.map(m=>m.id));
const seenInSlots=new Set();
const cleanSlots=[null,null,null,null];
const recoverSlots=[];

for (let i=0;i<4;i++) {
let mId=this.equippedKillerSlots[i];
if (typeof mId!=="string"|| !mId) continue;
if (!validMoveIds.has(mId)&&idRemap.has(mId)) mId=idRemap.get(mId);
if (!validMoveIds.has(mId)&&mId.length>80&&validMoveIds.has(mId.slice(0,80))) mId=mId.slice(0,80);
if (!validMoveIds.has(mId)) {
recoverSlots.push(i);
continue;
}
if (seenInSlots.has(mId)) {
const q=collidedQueueById.get(mId);
const alt=(q&&q.length>0)?q.shift() :null;
if (alt&&validMoveIds.has(alt)&& !seenInSlots.has(alt)) {
cleanSlots[i]=alt;
seenInSlots.add(alt);
} else {
recoverSlots.push(i);
}
continue;
}
cleanSlots[i]=mId;
seenInSlots.add(mId);
}
// Backfill any slot that was previously occupied but lost due to legacy duplicate/truncation!
if (recoverSlots.length>0) {
const unusedMoves=deduped.filter(m=>m&& !seenInSlots.has(m.id));
for (const sIdx of recoverSlots) {
if (cleanSlots[sIdx]!==null) continue;
const pick=unusedMoves.shift();
if (!pick) break;
cleanSlots[sIdx]=pick.id;
seenInSlots.add(pick.id);
}
}
this.equippedKillerSlots=cleanSlots;
},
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
},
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
});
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
})(window);

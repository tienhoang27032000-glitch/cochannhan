(function (global) {
"use strict";
const D=global.VanCoGuHouseData;
const MAX_SLOTS=(D&&D.MAX_EQUIPPED_GU_HOUSES)||3;
class GuHouseSystem {
constructor(game) {
this.game=game||null;
this.reset();
}
reset() {
this.ownedHouses={}; // { [houseId]: { id, level:1, assembledAt } }
this.equippedHouseSlots=[null,null,null];
this.activeSlotIdx=0;
this.equippedHouseId=null;
this.isBoarded=false;
this.houseStates={}; // { [houseId]: { shieldHp, maxShieldHp, ultimateCooldown, repairCooldown } }
this.shieldHp=0;
this.maxShieldHp=0;
this.turretTimer=0;
this.ultimateCooldown=0;
this.repairCooldown=0;
this.hitFlashTimer=0;
this.ultFlashTimer=0;
this.wingmanTimer=0;
this.resonanceCooldown=0;
this.resonanceFlashTimer=0;
this.selectedUiSlot=0;
}
_ensureHouseState(houseId) {
const tpl=D.getGuHouseById(houseId);
const rec=this.ownedHouses[houseId];
if (!tpl|| !rec) return null;
const baseStats=D.computeGuHouseStats(tpl,rec.level||1,this.game?this.game.player :null);
const rCnt=this.equippedHouseSlots.filter(h=>h&&this.ownedHouses[h]).length;
const resShieldMult=rCnt>=3?1.24 :(rCnt===2?1.12 :1.0);
const stats={...baseStats,maxShield:Math.round(baseStats.maxShield*resShieldMult)};
let st=this.houseStates[houseId];
if (!st) {
st={shieldHp:stats.maxShield,maxShieldHp:stats.maxShield,ultimateCooldown:0,repairCooldown:0};
this.houseStates[houseId]=st;
} else {
st.maxShieldHp=stats.maxShield;
if (st.shieldHp>stats.maxShield) st.shieldHp=stats.maxShield;
}
return st;
}
_syncActiveAliasFromSlot() {
const hid=this.equippedHouseSlots[this.activeSlotIdx]||this.equippedHouseSlots.find(Boolean)||null;
if (hid) {
const idx=this.equippedHouseSlots.indexOf(hid);
if (idx>=0) this.activeSlotIdx=idx;
}
this.equippedHouseId=hid;
if (hid&&this.ownedHouses[hid]) {
const st=this._ensureHouseState(hid);
if (st) {
this.shieldHp=st.shieldHp;
this.maxShieldHp=st.maxShieldHp;
this.ultimateCooldown=st.ultimateCooldown;
this.repairCooldown=st.repairCooldown;
return;
}
}
this.shieldHp=0;
this.maxShieldHp=0;
this.ultimateCooldown=0;
this.repairCooldown=0;
this.isBoarded=false;
}
_autoFillSlotsIfEmpty() {
const ownedKeys=Object.keys(this.ownedHouses);
if (ownedKeys.length===0) return;
if (this.equippedHouseSlots.some(Boolean)) {
this._syncActiveAliasFromSlot();
return;
}
for (let i=0;i<Math.min(MAX_SLOTS,ownedKeys.length);i++) {
this.equippedHouseSlots[i]=ownedKeys[i];
this._ensureHouseState(ownedKeys[i]);
}
this.activeSlotIdx=0;
this._syncActiveAliasFromSlot();
}
getOwnedHouse(houseId) {
return this.ownedHouses[houseId]||null;
}
getOwnedHouseIds() {
return Object.keys(this.ownedHouses);
}
getSlotConfig(slotIdx) {
const idx=Math.max(0,Math.min(MAX_SLOTS - 1,Number(slotIdx)||0));
const hid=this.equippedHouseSlots[idx];
if (!hid|| !this.ownedHouses[hid]) return null;
const tpl=D.getGuHouseById(hid);
if (!tpl) return null;
const rec=this.ownedHouses[hid];
const stats=D.computeGuHouseStats(tpl,rec.level||1,this.game?this.game.player :null);
const state=this._ensureHouseState(hid);
return {slotIdx:idx,tpl,rec,stats,state};
}
getEquippedConfig() {
this._autoFillSlotsIfEmpty();
return this.getSlotConfig(this.activeSlotIdx);
}
getReserveSlotConfigs() {
const list=[];
for (let i=0;i<MAX_SLOTS;i++) {
if (i===this.activeSlotIdx) continue;
const c=this.getSlotConfig(i);
if (c) list.push(c);
}
return list;
}
getResonanceInfo() {
const equipped=[];
for (let i=0;i<MAX_SLOTS;i++) {
const c=this.getSlotConfig(i);
if (c) equipped.push(c);
}
const count=equipped.length;
if (count<2) {
return {
active:false,count,tier:0,isTriad:false,
name:"Chưa Kích Hoạt Cộng Hưởng",
color:"#8fa0ab",
shieldMult:1.0,dmgMult:1.0,wingmanInterval:0,
desc:"Lắp từ 2 tòa Tiên Cổ Ốc trở lên để mở khóa Yểm Trợ Trên Không & Trận Pháp Cộng Hưởng (đủ 3 vai trò Công–Thủ–Phụ Trợ đạt Tam Tài Đại Trận!)."
};
}
const roles=new Set(equipped.map(c=>c.tpl.role||"attack"));
const isTriad=(count>=3&&roles.has("attack")&&roles.has("defense")&&roles.has("support"));
if (isTriad) {
return {
active:true,count,tier:3,isTriad:true,
name:"🌟 Tam Tài Vạn Cổ Đại Trận (Công • Thủ • Phụ Trợ)",
color:"#ffd700",
shieldMult:1.28,dmgMult:1.22,wingmanInterval:1.75,
desc:"2 tòa dự bị bay hộ vệ 2 cánh tự bắn yểm trợ mỗi 1.75s • +28% Hộ Thuẫn • +22% Sát thương • Mở khóa 【⚡ Cộng Hưởng [Y]】!"
};
}
if (count>=3) {
return {
active:true,count,tier:2,isTriad:false,
name:"🏛️ Tam Ốc Liên Hoàn Trận (3 Tòa Xuất Chiến)",
color:"#7ef7f0",
shieldMult:1.20,dmgMult:1.16,wingmanInterval:2.05,
desc:"2 tòa dự bị bay hộ vệ 2 cánh tự bắn yểm trợ mỗi 2.05s • +20% Hộ Thuẫn • +16% Sát thương • Mở khóa 【⚡ Cộng Hưởng [Y]】!"
};
}
return {
active:true,count,tier:1,isTriad:false,
name:"⚔️ Song Ốc Hộ Pháp Trận (2 Tòa Xuất Chiến)",
color:"#7ef7c4",
shieldMult:1.12,dmgMult:1.10,wingmanInterval:2.45,
desc:"1 tòa dự bị bay hộ vệ trên không tự bắn yểm trợ mỗi 2.45s • +12% Hộ Thuẫn • +10% Sát thương • Mở khóa 【⚡ Cộng Hưởng [Y]】!"
};
}
triggerHouseResonance() {
const g=this.game;
if (!g|| !g.player|| !this._isInPlayableWorld()) return false;
if (g.isBattlePaused||g.isPermadead||g.player.hp<=0) return false;
const res=this.getResonanceInfo();
if (!res.active) {
this._spawnWorldNotice("Cần lắp ít nhất 2 tòa Tiên Cổ Ốc để phát động Cộng Hưởng!","#ff9f43");
return false;
}
if (this.resonanceCooldown>0) return false;
if (!this.isBoarded) {
if (!this.toggleBoard(false)) return false;
}
const activeCfg=this.getEquippedConfig();
const reserves=this.getReserveSlotConfigs();
if (!activeCfg||reserves.length===0) return false;

this.resonanceCooldown=res.isTriad?15.0 :18.0;
this.resonanceFlashTimer=0.95;

const shHeal=Math.round(activeCfg.state.maxShieldHp*(res.isTriad?0.30 :0.22));
activeCfg.state.shieldHp=Math.min(activeCfg.state.maxShieldHp,activeCfg.state.shieldHp + shHeal);
this.shieldHp=activeCfg.state.shieldHp;
g.player.heal(Math.round(g.player.maxHp*(res.isTriad?0.12 :0.07)));

if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._spawnWorldNotice(`⚡ CỘNG HƯỞNG 【${res.name}】! (+${shHeal.toLocaleString("vi-VN")}🛡️)`,res.color);

if ((g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active)||(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)) {
const ex=(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)?g.fiveRegions.explorer :g.blessedLand.explorer;
const totalPow=reserves.reduce((s,c)=>s + c.stats.ultDmg*0.65,activeCfg.stats.ultDmg*0.5);
ex.aoeRings.push({x:ex.pl.x,y:ex.pl.y,r:28,maxR:280,color:res.color,life:0.7,maxLife:0.7});
if (typeof ex._damagePropsInRadius==="function") ex._damagePropsInRadius(ex.pl.x,ex.pl.y,280,totalPow,activeCfg.tpl.path);
else if (typeof ex._damageBlessedPropsInRadius==="function") ex._damageBlessedPropsInRadius(ex.pl.x,ex.pl.y,280,totalPow);
this._notifyUI();
return true;
}

if (g.combat) {
const px=g.player.x;const py=g.player.y;
const aimAng=g.player.aimAngle||0;
g.combat.triggerScreenShake(8,0.32);
const totalRingDmg=Math.round((activeCfg.stats.ultDmg*0.45 + reserves.reduce((s,c)=>s + c.stats.ultDmg*0.55,0))*res.dmgMult);
g.combat.spawnAoEEffect({
owner:"player",
name:res.name,
skillRank:Math.max(activeCfg.tpl.rank,...reserves.map(c=>c.tpl.rank)),
path:activeCfg.tpl.path,
x:px,y:py,
radius:250,
damage:totalRingDmg,
color:res.color,
duration:0.55,
statusEffect:"stun"
});
reserves.forEach((rc,idx)=>{
const side=idx===0? -1 :1;
const wx=px + side*62;const wy=py - 46;
const shots=res.isTriad?5 :4;
for (let k=0;k<shots;k++) {
const a=aimAng + (k - (shots - 1)*0.5)*0.22;
g.combat.spawnProjectile({
owner:"player",
name:`${rc.tpl.name} Cộng Hưởng`,
skillRank:rc.tpl.rank,
path:rc.tpl.path,
x:wx,y:wy,
angle:a,
speed:600,
maxRange:560,
radius:20,
damage:Math.round(rc.stats.turretDmg*2.1*res.dmgMult),
color:rc.tpl.turretColor||rc.tpl.color,
pierce:4,
homing:true
});
}
});
if (g.ui) g.ui.addLog(`⚡ [Cộng Hưởng Tiên Cổ Ốc] Kích hoạt 【${res.name}】 — ${reserves.length} tòa dự bị đồng loạt oanh kích & hồi +${shHeal.toLocaleString("vi-VN")} Hộ Thuẫn!`,"combat");
}
this._notifyUI();
return true;
}
checkAssembleRequirements(houseId) {
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const gs=g&&g.guSystem;
const tpl=D.getGuHouseById(houseId);
if (!tpl|| !pl|| !ap|| !gs) return {canAssemble:false,missing:["Hệ thống chưa sẵn sàng"],guChecks:[]};

const lockMap=(typeof gs.getGuLockMap==="function")?gs.getGuLockMap() :new Map();
const usedTemp=new Set();
const guChecks=tpl.requiredGuIds.map(gid=>{
const dbTpl=(global.GuSystem&&global.GuSystem.GU_DATABASE&&global.GuSystem.GU_DATABASE[gid])||{id:gid,name:gid,icon:"🪲"};
if (this.ownedHouses[houseId]) {
return {id:gid,name:dbTpl.name,icon:dbTpl.icon||"🪲",has:true,lockedInOther:false};
}
const freeOwned=gs.ownedGuList
.filter(x=>{
if (x.id!==gid|| !x.isRefined||usedTemp.has(x.instanceId)) return false;
const lk=lockMap.get(x.instanceId);
return !lk;
})
.sort((a,b)=>(b.rank - a.rank)||(b.power - a.power))[0];
if (freeOwned) {
usedTemp.add(freeOwned.instanceId);
return {id:gid,name:dbTpl.name,icon:dbTpl.icon||"🪲",has:true,lockedInOther:false,lockedSource:null,instanceId:freeOwned.instanceId};
}
const anyLocked=gs.ownedGuList.find(x=>x.id===gid&&x.isRefined&&lockMap.has(x.instanceId));
const lkObj=anyLocked?lockMap.get(anyLocked.instanceId) :null;
const otherName=lkObj?lkObj.ownerName :"";
const lockedSource=lkObj?lkObj.source :null;
return {
id:gid,
name:dbTpl.name,
icon:dbTpl.icon||"🪲",
has:false,
lockedInOther:Boolean(lkObj),
lockedSource:lockedSource,
otherHouseName:otherName
};
});
if (this.ownedHouses[houseId]) {
return {canAssemble:false,alreadyOwned:true,missing:[],guChecks};
}

const missing=[];
if ((ap.rank||1)<tpl.reqRank) {
missing.push(`Cần tu vi ${tpl.reqRank} Chuyển`);
}
for (const gc of guChecks) {
if (!gc.has) {
if (gc.lockedSource==="killer_move") {
missing.push(`${gc.name} (đang trong Sát Chiêu 【${gc.otherHouseName}】 — hãy Giải Tán Sát Chiêu trước)`);
} else if (gc.lockedInOther) {
missing.push(`${gc.name} (đang trong Tiên Cổ Ốc 【${gc.otherHouseName}】)`);
} else {
missing.push(`Thiếu ${gc.name}`);
}
}
}
const c=tpl.assembleCost;
if (pl.primevalStones<c.stones) missing.push(`Thiếu ${c.stones.toLocaleString("vi-VN")}💎 Nguyên Thạch`);
if ((c.immortalStones||0)>0&&(pl.immortalStones||0)<c.immortalStones) missing.push(`Thiếu ${c.immortalStones}🌟 Tiên Thạch`);
if (c.itemId&&pl.getItemCount(c.itemId)<(c.itemCount||1)) {
const meta=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[c.itemId])||{name:c.itemId};
missing.push(`Thiếu ${c.itemCount||1}x ${meta.name}`);
}
return {canAssemble:missing.length===0,alreadyOwned:false,missing,guChecks};
}
assembleHouse(houseId) {
const g=this.game;
const pl=g&&g.player;
const tpl=D.getGuHouseById(houseId);
const check=this.checkAssembleRequirements(houseId);
if (check.alreadyOwned) return {success:false,message:`Ngươi đã lắp ghép 【${tpl.name}】 rồi!`};
if (!check.canAssemble) return {success:false,message:`Chưa đủ điều kiện lắp ghép 【${tpl.name}】: ${check.missing.slice(0,3).join("; ")}`};

const c=tpl.assembleCost;
const lockedIds=(check.guChecks||[]).map(gc=>gc.instanceId).filter(Boolean);
if (lockedIds.length<tpl.requiredGuIds.length) {
return {success:false,message:`Không đủ Cổ Trùng lõi trống để lắp ghép 【${tpl.name}】!`};
}
if (pl.primevalStones<c.stones) return {success:false,message:`Thiếu Nguyên Thạch (Cần ${c.stones.toLocaleString("vi-VN")}💎)!`};
if ((c.immortalStones||0)>0&&(pl.immortalStones||0)<c.immortalStones) return {success:false,message:`Thiếu Tiên Nguyên Thạch (Cần ${c.immortalStones}🌟)!`};
if (c.itemId&&(c.itemCount||0)>0&&pl.getItemCount(c.itemId)<c.itemCount) return {success:false,message:"Thiếu vật liệu lắp ghép Tiên Cổ Ốc!"};

pl.primevalStones -=c.stones;
if ((c.immortalStones||0)>0) pl.removeItem("immortal_stone",c.immortalStones);
if (c.itemId&&(c.itemCount||0)>0) pl.removeItem(c.itemId,c.itemCount);

this.ownedHouses[houseId]={
id:houseId,
level:1,
assembledAt:new Date().toLocaleTimeString("vi-VN"),
lockedGuInstanceIds:lockedIds
};
this._ensureHouseState(houseId);

const removedFromBar=(g.guSystem&&typeof g.guSystem.enforceExclusiveGuLocks==="function")
?g.guSystem.enforceExclusiveGuLocks()
:[];

let targetSlot=this.equippedHouseSlots.indexOf(null);
if (targetSlot<0) targetSlot=Math.max(0,Math.min(MAX_SLOTS - 1,this.selectedUiSlot||0));
this.equippedHouseSlots[targetSlot]=houseId;
this.activeSlotIdx=targetSlot;
this._syncActiveAliasFromSlot();

if (typeof pl.addPathAttainmentExp==="function") {
pl.addPathAttainmentExp("Luyện Đạo",18 + tpl.rank*6);
pl.addPathAttainmentExp(tpl.path,15 + tpl.rank*5);
}
if (g.autoSaveNow) g.autoSaveNow("gu_house_assemble");
this._notifyUI();
const remMsg=removedFromBar.length>0?` (Đã đưa ${removedFromBar.join(", ")} từ Ô 1–8 vào lõi Cổ Ốc)` :"";
return {
success:true,
message:`🏛️ [LẮP GHÉP THÀNH CÔNG] Tòa 【${tpl.icon} ${tpl.name}】 đã lắp vào Ô Cổ Ốc ${targetSlot + 1}!${remMsg} Vào Chiến Trường/Phúc Địa nhấn phím [N] để triệu hồi & lái ngay!`
};
}
equipHouseToSlot(houseId,slotIdx=null) {
if (!this.ownedHouses[houseId]) return {success:false,message:"Chưa sở hữu Cổ Ốc này."};
const idx=(typeof slotIdx==="number")?Math.max(0,Math.min(MAX_SLOTS - 1,slotIdx)) :Math.max(0,Math.min(MAX_SLOTS - 1,this.selectedUiSlot||0));
// Prevent duplicate in another slot by swapping
const prevIdx=this.equippedHouseSlots.indexOf(houseId);
if (prevIdx>=0&&prevIdx!==idx) {
this.equippedHouseSlots[prevIdx]=this.equippedHouseSlots[idx]||null;
}
this.equippedHouseSlots[idx]=houseId;
this.activeSlotIdx=idx;
this._ensureHouseState(houseId);
this._syncActiveAliasFromSlot();
const cfg=this.getSlotConfig(idx);
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("gu_house_equip");
this._notifyUI();
return {success:true,message:`🏛️ Đã lắp 【${cfg.tpl.icon} ${cfg.tpl.name}】 vào Ô Tiên Cổ Ốc ${idx + 1}!`};
}
equipHouse(houseId) {
return this.equipHouseToSlot(houseId,this.selectedUiSlot||0);
}
unequipSlot(slotIdx) {
const idx=Math.max(0,Math.min(MAX_SLOTS - 1,Number(slotIdx)||0));
const prev=this.equippedHouseSlots[idx];
if (!prev) return {success:false,message:"Ô này đang trống."};
this.equippedHouseSlots[idx]=null;
if (this.activeSlotIdx===idx) this.isBoarded=false;
this._syncActiveAliasFromSlot();
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("gu_house_unequip");
this._notifyUI();
return {success:true,message:`Đã tháo Cổ Ốc khỏi Ô ${idx + 1}.`};
}
disassembleHouse(houseId) {
const g=this.game;
const pl=g&&g.player;
const rec=this.ownedHouses[houseId];
const tpl=D.getGuHouseById(houseId);
if (!rec|| !tpl) return {success:false,message:"Không tìm thấy Tiên Cổ Ốc để tháo dỡ."};
for (let i=0;i<MAX_SLOTS;i++) {
if (this.equippedHouseSlots[i]===houseId) {
this.equippedHouseSlots[i]=null;
if (this.activeSlotIdx===i) this.isBoarded=false;
}
}
delete this.ownedHouses[houseId];
delete this.houseStates[houseId];
const refundStones=Math.round((tpl.assembleCost&&tpl.assembleCost.stones||0)*0.5);
const refundImm=Math.floor((tpl.assembleCost&&tpl.assembleCost.immortalStones||0)*0.5);
if (pl) {
if (refundStones>0) pl.primevalStones +=refundStones;
if (refundImm>0) pl.addItem("immortal_stone",refundImm);
}
this._syncActiveAliasFromSlot();
if (g&&g.autoSaveNow) g.autoSaveNow("gu_house_disassemble");
this._notifyUI();
return {
success:true,
message:`🔧 Đã tháo dỡ 【${tpl.icon} ${tpl.name}】 — Toàn bộ Cổ Trùng lõi đã trở về Kho Cổ (có thể lắp lại Ô 1–8)${refundStones>0?` & hoàn trả 💎 +${refundStones.toLocaleString("vi-VN")}` :""}${refundImm>0?` + 🌟 ${refundImm}` :""}!`
};
}
upgradeHouse(houseId) {
const g=this.game;
const pl=g&&g.player;
const rec=this.ownedHouses[houseId];
const tpl=D.getGuHouseById(houseId);
if (!rec|| !tpl|| !pl) return {success:false,message:"Không tìm thấy Cổ Ốc."};
if (rec.level>=10) return {success:false,message:`【${tpl.name}】 đã đạt cấp tối đa (Lv.10)!`};
const RC=global.VanCoRealmCaps;
const apRef=g&&g.aperture;
const maxAllowedLv=RC?RC.getCaps(apRef).guHouseLevel :10;
if (rec.level>=maxAllowedLv) {
const nx=RC?RC.getNextUnlockForCap(apRef,"guHouseLevel",rec.level) :null;
return {
success:false,
message:nx
?`🔒 Trần cường hóa Cổ Ốc ở cảnh giới hiện tại là Lv.${maxAllowedLv}! Hãy đột phá lên 【${nx.realmLabel}】 để mở khóa Lv.${nx.nextCap}.`
:`【${tpl.name}】 đã đạt trần cường hóa cảnh giới (Lv.${maxAllowedLv})!`
};
}
const cost=D.getUpgradeCost(tpl,rec.level);
if (pl.primevalStones<cost.stones) return {success:false,message:`Thiếu Nguyên Thạch (Cần ${cost.stones.toLocaleString("vi-VN")}💎)!`};
if (cost.immortalStones>0&&(pl.immortalStones||0)<cost.immortalStones) return {success:false,message:`Thiếu Tiên Thạch (Cần ${cost.immortalStones}🌟)!`};
pl.primevalStones -=cost.stones;
if (cost.immortalStones>0) pl.removeItem("immortal_stone",cost.immortalStones);
rec.level +=1;
const st=this._ensureHouseState(houseId);
if (st) st.shieldHp=st.maxShieldHp;
this._syncActiveAliasFromSlot();
if (g.autoSaveNow) g.autoSaveNow("gu_house_upgrade");
this._notifyUI();
return {success:true,message:`⬆️ Cường hóa thành công 【${tpl.name}】 lên Cấp ${rec.level}! (+18% Hộ Thuẫn, +16% Hỏa Lực)`};
}
_notifyUI() {
const g=this.game;
if (!g) return;
if (g.ui&&typeof g.ui.updateBattleGuHouseBar==="function") g.ui.updateBattleGuHouseBar(true);
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.requestSync==="function") {
global.vanCoMobileControls.requestSync(true);
}
if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active&&typeof g.blessedLand.explorer._syncGuHotbar==="function") {
g.blessedLand.explorer._syncGuHotbar(true);
}
if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active&&typeof g.fiveRegions.explorer._syncGuHotbar==="function") {
g.fiveRegions.explorer._syncGuHotbar(true);
}
}
prepareForBattle() {
this._autoFillSlotsIfEmpty();
this.isBoarded=false;
this.turretTimer=0.3;
this.hitFlashTimer=0;
this.ultFlashTimer=0;
for (let i=0;i<MAX_SLOTS;i++) {
const hid=this.equippedHouseSlots[i];
if (hid&&this.ownedHouses[hid]) {
const st=this._ensureHouseState(hid);
if (st) {
st.shieldHp=st.maxShieldHp;
st.ultimateCooldown=0;
st.repairCooldown=0;
}
}
}
this._syncActiveAliasFromSlot();
this._notifyUI();
}
cleanupAfterBattle() {
this.isBoarded=false;
this._notifyUI();
}
_isInPlayableWorld() {
const g=this.game;
if (!g|| !g.player) return false;
if (g.currentScreen==="battle") return true;
if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) return true;
if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) return true;
return false;
}
_spawnWorldNotice(text,color="#7ef7f0") {
const g=this.game;
if (!g|| !g.player) return;
if (g.currentScreen==="battle"&&g.combat) {
g.combat.spawnFloatingText(g.player.x,g.player.y - 40,text,color);
} else if (g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active) {
const ex=g.blessedLand.explorer;
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 42,text,color,life:1.3,maxLife:1.3});
} else if (g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active) {
const ex=g.fiveRegions.explorer;
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 42,text,color,life:1.3,maxLife:1.3});
}
}
activateHouseSlot(slotIdx,notify=true) {
const g=this.game;
if (!this._isInPlayableWorld()) return false;
if (g.isBattlePaused||g.isPermadead||g.player.hp<=0) return false;
if (g.currentScreen==="battle"&&g.activeStage&&g.activeStage.id==="stage_21") {
if (notify) this._spawnWorldNotice("🌊 Nghịch Lưu Hà cấm toàn bộ Cổ Trùng & Tiên Cổ Ốc — chỉ được đấm đá!","#ff6b6b");
return false;
}
this._autoFillSlotsIfEmpty();
const idx=Math.max(0,Math.min(MAX_SLOTS - 1,Number(slotIdx)||0));
const cfg=this.getSlotConfig(idx);
if (!cfg) {
if (notify) this._spawnWorldNotice(`Ô Cổ Ốc ${idx + 1} đang trống — Mở [O] để lắp!`,"#ff9f43");
return false;
}
// Clicking the currently boarded slot stows it; clicking another slot switches directly into it!
if (this.isBoarded&&this.activeSlotIdx===idx) {
this.isBoarded=false;
if (notify) {
if (g.currentScreen==="battle"&&g.combat) g.combat._spawnParticleBurst(g.player.x,g.player.y,cfg.tpl.color,8);
this._spawnWorldNotice(`↩️ Thu hồi 【${cfg.tpl.name}】 (tự hồi Hộ Thuẫn)`,"#7ef7f0");
}
this._notifyUI();
return true;
}
if (cfg.state.repairCooldown>0) {
if (notify) this._spawnWorldNotice(`🔧 【${cfg.tpl.name}】 đang tu sửa (${cfg.state.repairCooldown.toFixed(1)}s)!`,"#ff9f43");
return false;
}
this.activeSlotIdx=idx;
if (cfg.state.shieldHp<=0) cfg.state.shieldHp=Math.round(cfg.state.maxShieldHp*0.65);
this.isBoarded=true;
this.turretTimer=0.25;
this._syncActiveAliasFromSlot();
if (notify) {
if (g.currentScreen==="battle"&&g.combat) {
g.combat._spawnParticleBurst(g.player.x,g.player.y,cfg.tpl.color,10);
g.combat.triggerScreenShake(4,0.18);
}
if (global.vanCoSfx) global.vanCoSfx.play("dash");
this._spawnWorldNotice(`🏛️ TRIỆU HỒI 【${cfg.tpl.name}】 (Ô ${idx + 1})!`,cfg.tpl.color);
}
this._notifyUI();
return true;
}
toggleBoard(notify=true) {
this._autoFillSlotsIfEmpty();
return this.activateHouseSlot(this.activeSlotIdx,notify);
}
absorbIncomingDamage(rawDamage,sourceName="") {
if (!this.isBoarded) return {absorbed:0,remaining:rawDamage};
const cfg=this.getEquippedConfig();
if (!cfg||cfg.state.shieldHp<=0) return {absorbed:0,remaining:rawDamage};
if (sourceName.includes("Khiếu Bích")||sourceName.includes("Đồng Hóa")) return {absorbed:0,remaining:rawDamage};
const dmg=Math.max(1,Math.round(rawDamage*0.78));
const absorbed=Math.min(cfg.state.shieldHp,dmg);
cfg.state.shieldHp=Math.max(0,cfg.state.shieldHp - absorbed);
this.shieldHp=cfg.state.shieldHp;
this.hitFlashTimer=0.14;
const remaining=Math.max(0,dmg - absorbed);
const g=this.game;

if (cfg.state.shieldHp<=0) {
this.isBoarded=false;
cfg.state.repairCooldown=16.0;
this.repairCooldown=16.0;
if (g&&g.combat&&g.player) {
g.combat.iframeTimer=Math.max(g.combat.iframeTimer||0,0.85);
g.combat.triggerScreenShake(7,0.24);
g.combat._spawnParticleBurst(g.player.x,g.player.y,"#ff6b6b",10);
g.combat.spawnFloatingText(g.player.x,g.player.y - 42,`💥 Hộ Thuẫn ${cfg.tpl.name} vỡ — Đổi sang Ô Cổ Ốc khác hoặc chờ 16s!`,"#ff6b6b");
}
this._notifyUI();
}
return {absorbed,remaining};
}
}
GuHouseSystem._INTERNAL={D,MAX_SLOTS};
global.GuHouseSystem=GuHouseSystem;
})(window);

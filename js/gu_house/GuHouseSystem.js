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

// ============================================================================
// BATTLE & BLESSED LAND INTEGRATION (3 INDEPENDENT SLOTS!)
// ============================================================================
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

triggerUltimate() {
const g=this.game;
if (!g|| !g.player|| !this._isInPlayableWorld()) return false;
if (g.isBattlePaused||g.isPermadead||g.player.hp<=0) return false;
if (!this.isBoarded) {
if (!this.toggleBoard(false)) return false;
}
const cfg=this.getEquippedConfig();
if (!cfg) return false;
const {tpl,stats,state}=cfg;
if (state.ultimateCooldown>0) return false;
const ult=tpl.ultimate;

if (g.aperture&& !g.aperture.hasEnoughEssence(ult.essenceCost,tpl.rank,tpl.path)) {
this._spawnWorldNotice("Không đủ Chân/Tiên Nguyên cho Đại Chiêu Cổ Ốc!","#ff6b6b");
return false;
}
if (g.aperture) g.aperture.consumeEssence(ult.essenceCost,tpl.rank,tpl.path);

state.ultimateCooldown=ult.cooldown||10.0;
this.ultimateCooldown=state.ultimateCooldown;
this.ultFlashTimer=0.65;
if (g.player&&tpl.path&&typeof g.player.addPathAttainmentExp==="function") g.player.addPathAttainmentExp(tpl.path,6 + (tpl.rank||1)*2);

// If inside Blessed Land Explorer, unleash dramatic AoE shockwave & rock-shattering burst!
if ((g.blessedLand&&g.blessedLand.explorer&&g.blessedLand.explorer.active)||(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)) {
const ex=(g.fiveRegions&&g.fiveRegions.explorer&&g.fiveRegions.explorer.active)?g.fiveRegions.explorer :g.blessedLand.explorer;
ex.aoeRings.push({x:ex.pl.x,y:ex.pl.y,r:24,maxR:240,color:tpl.color,life:0.65,maxLife:0.65});
if (typeof ex._damageBlessedPropsInRadius==="function") ex._damageBlessedPropsInRadius(ex.pl.x,ex.pl.y,240,stats.ultDmg);
else if (typeof ex._damagePropsInRadius==="function") ex._damagePropsInRadius(ex.pl.x,ex.pl.y,240,stats.ultDmg);
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(state.maxShieldHp*0.35));
this.shieldHp=state.shieldHp;
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._spawnWorldNotice(`🏛️ 【${ult.name}】!`,tpl.color);
this._notifyUI();
return true;
}

if (!g.combat) return false;
const px=g.player.x;const py=g.player.y;
const aimAngle=g.player.aimAngle||0;
const uDmg=stats.ultDmg;

g.combat.triggerScreenShake(6 + Math.min(5,tpl.rank*0.6),0.26);
g.combat.spawnFloatingText(px,py - 48,`🏛️ 【${ult.name}】!`,tpl.color);
if (typeof g.combat.triggerKillerCutin==="function") g.combat.triggerKillerCutin(`🏛️ 『 ${ult.name} 』`,`${tpl.name} • ${tpl.tierLabel}`,tpl.color,1.55);
if (typeof g.combat.spawnCastSigil==="function") g.combat.spawnCastSigil({x:px,y:py,color:tpl.color,maxR:125,isKiller:true,duration:0.75});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g.ui) g.ui.addLog(`🏛️ [${tpl.name}] Kích hoạt Đại Chiêu Trấn Phái 【${ult.name}】 (Uy lực: ${uDmg.toLocaleString("vi-VN")})!`,"combat");

const restoreShield=(pct)=>{
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(state.maxShieldHp*pct));
this.shieldHp=state.shieldHp;
};

if (tpl.id==="bach_cot_xa") {
for (let i=0;i<8;i++) {
const a=aimAngle + (Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"bone_spear",x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:540,maxRange:450,radius:20,damage:Math.round(uDmg*0.54),color:"#dce8f2",pierce:5,armorPenPct:0.3,spinning:true,statusEffect:"bleed"});
}
for (let k=0;k<3;k++) {
g.combat.spawnOrbiter({name:"Cốt Luân Hộ Xa",skillRank:tpl.rank,color:"#edf4fa",damage:Math.round(uDmg*0.24),radius:72,initialAngle:(Math.PI*2*k)/3,duration:7.0,speed:5.5});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"bone_cage",x:px,y:py,radius:185,damage:Math.round(uDmg*0.68),color:"#dce8f2",duration:0.50,statusEffect:"stun",knockbackForce:120});
} else if (tpl.id==="thanh_moc_linh_cu") {
restoreShield(0.35);
g.player.heal(Math.round(g.player.maxHp*0.18));
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 35);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"lotus_bloom",x:px,y:py,radius:215,damage:Math.round(uDmg*0.75),color:"#5cc995",duration:0.55,statusEffect:"stun"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"lotus_bloom",x:px,y:py,skillRank:tpl.rank,radius:190,color:"#5cc995",damagePerTick:Math.round(uDmg*0.18),tickTimer:0.45,duration:5.0,statusEffect:"chill",pullForce:0});
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"wood_leaf",x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:500,maxRange:470,radius:19,damage:Math.round(uDmg*0.48),color:"#7ef7c4",pierce:3,homing:true});
}
} else if (tpl.id==="huyet_ha_xa") {
restoreShield(0.32);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"blood_vortex",x:px,y:py,radius:225,damage:Math.round(uDmg*0.78),color:"#e03e3e",duration:0.55,lifesteal:0.14,statusEffect:"bleed"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"blood_vortex",x:px,y:py,skillRank:tpl.rank,radius:205,color:"#e03e3e",damagePerTick:Math.round(uDmg*0.22),tickTimer:0.42,duration:4.8,statusEffect:"bleed",pullForce:55});
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"blood_drop",x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:480,maxRange:490,radius:22,damage:Math.round(uDmg*0.48),color:"#ff3b30",pierce:3,homing:true,lifesteal:0.28,statusEffect:"bleed"});
}
} else if (tpl.id==="han_suong_bang_dien") {
restoreShield(0.35);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"frost_nova",x:px,y:py,radius:240,damage:Math.round(uDmg*0.85),color:"#74eaff",duration:0.55,slowEffect:0.68,statusEffect:"chill"});
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"ice_pillar",aoeStyle:"frost_nova",targetX:px + Math.cos(a)*145,targetY:py + Math.sin(a)*145,currentYOffset:220 + k*20,radius:95,damage:Math.round(uDmg*0.42),color:"#bff0ff",statusEffect:"chill"});
}
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"ice_lance",x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:520,maxRange:510,radius:20,damage:Math.round(uDmg*0.50),color:"#bff0ff",pierce:4,spinning:true,statusEffect:"chill"});
}
} else if (tpl.id==="can_thuy_lau_dai") {
restoreShield(0.40);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:px,y:py,radius:255,damage:Math.round(uDmg*0.90),color:"#4ce6ff",duration:0.58,slowEffect:0.65,statusEffect:"chill",knockbackForce:105});
for (let k=0;k<4;k++) {
g.combat.spawnOrbiter({name:"Thủy Kính Hộ Đài",skillRank:tpl.rank,color:"#7ef7f0",damage:Math.round(uDmg*0.26),radius:84,initialAngle:(Math.PI*k)/2,duration:7.5,speed:4.8});
}
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"water_wave",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:510,maxRange:530,radius:24,damage:Math.round(uDmg*0.52),color:"#7ef7f0",pierce:4,slowEffect:0.55,statusEffect:"chill"});
}
} else if (tpl.id==="kinh_hong_loan_dau_dai") {
if (typeof g.combat.triggerChainLightning==="function") {
g.combat.triggerChainLightning(px,py,Math.round(uDmg*0.92),6,"#b75cff",tpl.rank);
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"thunder_storm",x:px,y:py,radius:220,damage:Math.round(uDmg*0.65),color:"#b75cff",duration:0.50,statusEffect:"stun"});
for (let k=0;k<4;k++) {
const a=aimAngle + (Math.PI*2*k)/4;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"lightning_pillar",aoeStyle:"thunder_storm",targetX:px + Math.cos(a)*165,targetY:py + Math.sin(a)*165,currentYOffset:210,radius:95,damage:Math.round(uDmg*0.48),color:"#c278ff",statusEffect:"stun"});
}
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:"Viêm Đạo",vfxShape:"fire_orb",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:560,maxRange:560,radius:22,damage:Math.round(uDmg*0.55),color:"#ff6b35",pierce:4,statusEffect:"burn"});
}
} else if (tpl.id==="dong_hai_long_cung") {
for (const off of [-0.28,0,0.28]) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_beam",x:px,y:py,angle:aimAngle + off,length:650,width:40,damage:Math.round(uDmg*0.86),color:"#ffd700",statusEffect:"stun"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:px,y:py,radius:250,damage:Math.round(uDmg*0.78),color:"#4ce6ff",duration:0.55,statusEffect:"stun",knockbackForce:140});
} else if (tpl.id==="u_minh_hon_dien") {
restoreShield(0.40);
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 60);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"soul_scream",x:px,y:py,radius:265,damage:Math.round(uDmg*0.88),color:"#c278ff",duration:0.58,lifesteal:0.30,statusEffect:"stun"});
if (g.combat.groundZones.length>=6) g.combat.groundZones.shift();
g.combat.groundZones.push({isKillerMove:true,path:tpl.path,vfxStyle:"soul_scream",x:px,y:py,skillRank:tpl.rank,radius:220,color:"#c278ff",damagePerTick:Math.round(uDmg*0.24),tickTimer:0.45,duration:5.2,statusEffect:"stun",pullForce:65});
for (let s=0;s<2;s++) {
if (g.combat.summons.length<6) g.combat.spawnSummon({name:"U Minh Hồn Vệ",skillRank:tpl.rank,icon:"👻",color:"#c278ff",x:px + (s===0? -48 :48),y:py,hp:Math.round(uDmg*2.2),atk:Math.round(uDmg*0.35),duration:14});
}
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"soul_skull",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:540,maxRange:590,radius:22,damage:Math.round(uDmg*0.54),color:"#d29eff",pierce:4,homing:true,lifesteal:0.30});
}
} else if (tpl.id==="chan_duong_lau") {
restoreShield(0.45);
g.combat.addMomentum(40);
g.combat.guaranteedNextCrit=true;
for (let k=0;k<4;k++) {
const a=aimAngle + (Math.PI*k)/2;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"star_drop",aoeStyle:"luck_sun",targetX:px + Math.cos(a)*170,targetY:py + Math.sin(a)*170,currentYOffset:240,radius:115,damage:Math.round(uDmg*0.55),color:"#ffe066",statusEffect:"stun"});
}
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"luck_coin",x:px + Math.cos(a)*32,y:py + Math.sin(a)*32,angle:a,speed:590,maxRange:630,radius:24,damage:Math.round(uDmg*0.62),color:"#ffe066",pierce:5,spinning:true,statusEffect:"burn"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"luck_sun",x:px,y:py,radius:275,damage:Math.round(uDmg*0.95),color:"#ffd700",duration:0.58,statusEffect:"stun"});
} else {
for (let i=0;i<14;i++) {
const a=(Math.PI*2*i)/14;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxShape:"sword_qi",x:px + Math.cos(a)*34,y:py + Math.sin(a)*34,angle:a,speed:690,maxRange:690,radius:22,damage:Math.round(uDmg*0.60),color:"#c2f0ff",pierce:5,armorPenPct:0.40,homing:true,statusEffect:"bleed"});
}
for (let k=0;k<4;k++) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_beam",x:px,y:py,angle:aimAngle + (Math.PI*k)/2,length:690,width:36,damage:Math.round(uDmg*0.86),color:"#b75cff",statusEffect:"bleed"});
}
for (let k=0;k<6;k++) {
const a=(Math.PI*2*k)/6;
if (g.combat.fallingStrikes.length>=12) g.combat.fallingStrikes.shift();
g.combat.fallingStrikes.push({isKillerMove:true,name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_drop",aoeStyle:"sword_domain",targetX:px + Math.cos(a)*185,targetY:py + Math.sin(a)*185,currentYOffset:250 + k*18,radius:105,damage:Math.round(uDmg*0.52),color:"#c2f0ff",statusEffect:"bleed"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,vfxStyle:"sword_domain",x:px,y:py,radius:240,damage:Math.round(uDmg*0.65),color:"#c2f0ff",duration:0.55,statusEffect:"bleed"});
}
this._notifyUI();
return true;
}

update(dt) {
const g=this.game;
if (!g|| !g.player) return;
if (this.hitFlashTimer>0) this.hitFlashTimer=Math.max(0,this.hitFlashTimer - dt);
if (this.ultFlashTimer>0) this.ultFlashTimer=Math.max(0,this.ultFlashTimer - dt);
if (this.resonanceCooldown>0) this.resonanceCooldown=Math.max(0,this.resonanceCooldown - dt);
if (this.resonanceFlashTimer>0) this.resonanceFlashTimer=Math.max(0,this.resonanceFlashTimer - dt);

// Tick cooldowns & stowed shield regeneration for ALL 3 equipped Gu House slots independently!
const activeHid=this.isBoarded?this.equippedHouseSlots[this.activeSlotIdx] :null;
for (let i=0;i<MAX_SLOTS;i++) {
const hid=this.equippedHouseSlots[i];
if (!hid|| !this.ownedHouses[hid]) continue;
const st=this._ensureHouseState(hid);
if (!st) continue;
if (st.ultimateCooldown>0) st.ultimateCooldown=Math.max(0,st.ultimateCooldown - dt);
if (st.repairCooldown>0) {
st.repairCooldown=Math.max(0,st.repairCooldown - dt);
if (st.repairCooldown<=0) st.shieldHp=Math.round(st.maxShieldHp*0.75);
} else if (hid!==activeHid&&st.shieldHp<st.maxShieldHp) {
st.shieldHp=Math.min(st.maxShieldHp,st.shieldHp + st.maxShieldHp*0.045*dt);
}
}
this._syncActiveAliasFromSlot();

const cfg=this.getEquippedConfig();
if (!cfg|| !this.isBoarded) return;
const {tpl,stats,state}=cfg;

// Unique Per-House Active Passives (All 10 Immortal Gu Houses!)
if (tpl.regenHpPerSec&&g.player.hp<g.player.maxHp) {
g.player.heal(tpl.regenHpPerSec*dt);
if (tpl.id==="thanh_moc_linh_cu") g.player.mental=Math.min(g.player.maxMental,g.player.mental + 3.5*dt);
}
if (g.currentScreen==="battle"&&g.combat&&g.enemies) {
this._housePassiveTimer=(this._housePassiveTimer||2.5) - dt;
if (this._housePassiveTimer<=0) {
this._housePassiveTimer=3.4;
const nearFoes=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,210);
if (tpl.id==="chan_duong_lau") {
g.combat.addMomentum(10);
} else if (tpl.id==="u_minh_hon_dien"&&nearFoes.length>0) {
g.player.mental=Math.min(g.player.maxMental,g.player.mental + 14);
} else if (tpl.id==="han_suong_bang_dien"&&nearFoes.length>0) {
g.combat.spawnAoEEffect({owner:"player",name:"Hàn Sương Lĩnh Vực",skillRank:tpl.rank,path:tpl.path,vfxStyle:"frost_nova",x:g.player.x,y:g.player.y,radius:165,damage:Math.round(stats.turretDmg*0.65),color:"#74eaff",duration:0.4,slowEffect:0.55,statusEffect:"chill"});
} else if (tpl.id==="dong_hai_long_cung"&&nearFoes.length>0) {
g.combat.spawnAoEEffect({owner:"player",name:"Long Uy Hộ Thể",skillRank:tpl.rank,path:tpl.path,vfxStyle:"dragon_tide",x:g.player.x,y:g.player.y,radius:175,damage:Math.round(stats.turretDmg*0.75),color:"#ffd700",duration:0.42,statusEffect:"stun",knockbackForce:115});
} else if (tpl.id==="van_kiem_tien_dien"&&nearFoes.length>0) {
const t0=nearFoes[0];
const ang=Math.atan2(t0.y - g.player.y,t0.x - g.player.x);
g.combat.spawnProjectile({owner:"player",name:"Vạn Kiếm Hộ Chủ",skillRank:tpl.rank,path:tpl.path,vfxShape:"sword_qi",x:g.player.x,y:g.player.y,angle:ang,speed:700,maxRange:520,radius:19,damage:Math.round(stats.turretDmg*1.25),color:"#c2f0ff",pierce:4,armorPenPct:0.35,homing:true,statusEffect:"bleed"});
} else if (tpl.id==="kinh_hong_loan_dau_dai"&&nearFoes.length>0) {
g.combat.addMomentum(8);
if (typeof g.combat.triggerChainLightning==="function") g.combat.triggerChainLightning(g.player.x,g.player.y,Math.round(stats.turretDmg*0.85),3,"#b75cff",tpl.rank);
} else if ((tpl.id==="bach_cot_xa"||tpl.id==="can_thuy_lau_dai")&&nearFoes.length>0) {
const isBone=tpl.id==="bach_cot_xa";
g.combat.spawnAoEEffect({owner:"player",name:isBone?"Cốt Giáp Phản Chấn" :"Thủy Kính Phản Chiếu",skillRank:tpl.rank,path:tpl.path,vfxStyle:isBone?"bone_cage" :"dragon_tide",x:g.player.x,y:g.player.y,radius:140,damage:Math.round(stats.turretDmg*0.72),color:tpl.color,duration:0.38,knockbackForce:85,statusEffect:isBone?"bleed" :"chill"});
}
}
}

// Slight speed bonus while piloting in Battle Arena
if (g.currentScreen==="battle"&&g.player.isMoving&&tpl.speedMult>1.0) {
const extraMult=(tpl.speedMult - 1.0)*0.65;
const nx=g.player.x + (g.player.vx||0)*extraMult*dt;
const ny=g.player.y + (g.player.vy||0)*extraMult*dt;
if (!g.map||g.map.isWalkable(nx,g.player.y,g.player.radius,g.player.z||0)) g.player.x=nx;
if (!g.map||g.map.isWalkable(g.player.x,ny,g.player.radius,g.player.z||0)) g.player.y=ny;
}

// Auto-Turret Multi-Directional Firing in Battle Arena!
if (g.currentScreen==="battle") {
this.turretTimer -=dt;
if (this.turretTimer<=0&&g.enemies&&g.combat) {
const targets=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,tpl.turretRange||420);
if (targets.length>0) {
this.turretTimer=tpl.turretInterval||0.8;
targets.sort((a,b)=>Math.hypot(a.x - g.player.x,a.y - g.player.y) - Math.hypot(b.x - g.player.x,b.y - g.player.y));
const shots=Math.min(tpl.turretShots||2,Math.max(1,targets.length));
for (let s=0;s<shots;s++) {
const tgt=targets[s % targets.length];
const ang=Math.atan2(tgt.y - g.player.y,tgt.x - g.player.x);
const turretOffAng=ang + (s - (shots - 1)*0.5)*0.35;
const _ghV=global.VanCoSkillVfx?global.VanCoSkillVfx.resolveGuHouseVisuals(tpl.id) :{proj:"sword_qi"};
const _tShape=(tpl.id==="kinh_hong_loan_dau_dai"&&(s % 2===1))?"fire_orb" :_ghV.proj;
g.combat.spawnProjectile({
owner:"player",
name:`${tpl.name} Pháo Đài`,
skillRank:tpl.rank,
path:tpl.path,
vfxShape:_tShape,
x:g.player.x + Math.cos(turretOffAng)*30,
y:g.player.y + Math.sin(turretOffAng)*24,
angle:ang,
speed:540,
maxRange:(tpl.turretRange||420) + 80,
radius:15,
damage:stats.turretDmg,
color:tpl.turretColor||tpl.color,
pierce:tpl.rank>=6?3 :2,
homing:tpl.rank>=4,
spinning:tpl.id==="bach_cot_xa"||tpl.id==="han_suong_bang_dien",
lifesteal:tpl.lifesteal||0,
slowEffect:tpl.chillSlow||0,
statusEffect:tpl.id==="huyet_ha_xa"?"bleed" :((tpl.id==="can_thuy_lau_dai"||tpl.id==="han_suong_bang_dien")?"chill" :(tpl.id==="kinh_hong_loan_dau_dai"?"burn" :null))
});
}
if (tpl.lifesteal&&state.shieldHp<state.maxShieldHp) {
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(stats.turretDmg*tpl.lifesteal*0.35));
this.shieldHp=state.shieldHp;
}
} else {
this.turretTimer=0.25;
}
}
const resInfo=this.getResonanceInfo();
if (resInfo.active&&g.enemies&&g.combat) {
this.wingmanTimer -=dt;
if (this.wingmanTimer<=0) {
const reserves=this.getReserveSlotConfigs();
const wTargets=g.enemies.getHostileTargetsInRadius(g.player.x,g.player.y,520);
if (wTargets.length>0&&reserves.length>0) {
this.wingmanTimer=resInfo.wingmanInterval||2.1;
wTargets.sort((a,b)=>Math.hypot(a.x - g.player.x,a.y - g.player.y) - Math.hypot(b.x - g.player.x,b.y - g.player.y));
reserves.forEach((rc,idx)=>{
const tgt=wTargets[idx % wTargets.length];
const side=idx===0? -1 :1;
const wx=g.player.x + side*58;const wy=g.player.y - 44;
const ang=Math.atan2(tgt.y - wy,tgt.x - wx);
const _wV=global.VanCoSkillVfx?global.VanCoSkillVfx.resolveGuHouseVisuals(rc.tpl.id) :{proj:"sword_qi"};
g.combat.spawnProjectile({
owner:"player",
name:`${rc.tpl.name} Yểm Trợ`,
skillRank:rc.tpl.rank,
path:rc.tpl.path,
vfxShape:_wV.proj,
x:wx,y:wy,
angle:ang,
speed:580,
maxRange:560,
radius:15,
damage:Math.round(rc.stats.turretDmg*0.85*resInfo.dmgMult),
color:rc.tpl.turretColor||rc.tpl.color,
pierce:3,
homing:true
});
});
} else {
this.wingmanTimer=0.35;
}
}
}
}
}

toSaveData() {
return {
ownedHouses:JSON.parse(JSON.stringify(this.ownedHouses)),
equippedHouseSlots:[...this.equippedHouseSlots],
activeSlotIdx:this.activeSlotIdx||0,
equippedHouseId:this.equippedHouseId||null
};
}

fromSaveData(data) {
this.reset();
if (!data||typeof data!=="object") return;
if (data.ownedHouses&&typeof data.ownedHouses==="object") {
for (const [k,v] of Object.entries(data.ownedHouses)) {
if (D.getGuHouseById(k)&&v&&typeof v==="object") {
this.ownedHouses[k]={
id:k,
level:Math.max(1,Math.min(10,Math.floor(Number(v.level)||1))),
assembledAt:String(v.assembledAt||""),
lockedGuInstanceIds:Array.isArray(v.lockedGuInstanceIds)?v.lockedGuInstanceIds.filter(x=>typeof x==="string") :[]
};
this._ensureHouseState(k);
}
}
}
if (Array.isArray(data.equippedHouseSlots)) {
for (let i=0;i<MAX_SLOTS;i++) {
const hid=data.equippedHouseSlots[i];
this.equippedHouseSlots[i]=(hid&&this.ownedHouses[hid])?hid :null;
}
} else if (data.equippedHouseId&&this.ownedHouses[data.equippedHouseId]) {
this.equippedHouseSlots[0]=data.equippedHouseId;
}
this.activeSlotIdx=Math.max(0,Math.min(MAX_SLOTS - 1,Number(data.activeSlotIdx)||0));
this._autoFillSlotsIfEmpty();
this._syncActiveAliasFromSlot();
}
}

global.GuHouseSystem=GuHouseSystem;
})(window);

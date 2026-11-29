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
g.player.heal(Math.round(g.player.maxHp*(res.isTriad?0.20 :0.12)));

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

const guChecks=tpl.requiredGuIds.map(gid=>{
const owned=gs.ownedGuList.find(x=>x.id===gid&&x.isRefined);
const dbTpl=(global.GuSystem&&global.GuSystem.GU_DATABASE&&global.GuSystem.GU_DATABASE[gid])||{id:gid,name:gid,icon:"🪲"};
return {id:gid,name:dbTpl.name,icon:dbTpl.icon||"🪲",has:Boolean(owned)};
});
if (this.ownedHouses[houseId]) {
return {canAssemble:false,alreadyOwned:true,missing:[],guChecks};
}

const missing=[];
if ((ap.rank||1)<tpl.reqRank) {
missing.push(`Cần tu vi ${tpl.reqRank} Chuyển`);
}
for (const gc of guChecks) {
if (!gc.has) missing.push(`Thiếu ${gc.name}`);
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
pl.primevalStones -=c.stones;
if ((c.immortalStones||0)>0) pl.consumeItem("immortal_stone",c.immortalStones);
if (c.itemId&&(c.itemCount||0)>0) pl.consumeItem(c.itemId,c.itemCount);

this.ownedHouses[houseId]={
id:houseId,
level:1,
assembledAt:new Date().toLocaleTimeString("vi-VN")
};
this._ensureHouseState(houseId);

// Auto-equip into first empty Gu House Slot (0..2), or selectedUiSlot if all 3 are full!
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
return {
success:true,
message:`🏛️ [LẮP GHÉP THÀNH CÔNG] Tòa 【${tpl.icon} ${tpl.name}】 đã tự động lắp vào Ô Cổ Ốc ${targetSlot + 1}! Vào Chiến Trường hoặc Phúc Địa nhấn Ô Cổ Ốc ${targetSlot + 1} (hoặc phím [N]) để lái ngay!`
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
if (cost.immortalStones>0) pl.consumeItem("immortal_stone",cost.immortalStones);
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
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g.ui) g.ui.addLog(`🏛️ [${tpl.name}] Kích hoạt Đại Chiêu Trấn Phái 【${ult.name}】 (Uy lực: ${uDmg.toLocaleString("vi-VN")})!`,"combat");

const restoreShield=(pct)=>{
state.shieldHp=Math.min(state.maxShieldHp,state.shieldHp + Math.round(state.maxShieldHp*pct));
this.shieldHp=state.shieldHp;
};

if (tpl.id==="bach_cot_xa") {
for (let i=0;i<8;i++) {
const a=aimAngle + (Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:520,maxRange:440,radius:20,damage:Math.round(uDmg*0.52),color:"#dce8f2",pierce:4,spinning:true,statusEffect:"bleed"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:175,damage:Math.round(uDmg*0.65),color:"#dce8f2",duration:0.45,statusEffect:"stun",knockbackForce:110});
} else if (tpl.id==="thanh_moc_linh_cu") {
restoreShield(0.35);
g.player.heal(Math.round(g.player.maxHp*0.35));
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:210,damage:Math.round(uDmg*0.75),color:"#5cc995",duration:0.50,statusEffect:"stun"});
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*26,y:py + Math.sin(a)*26,angle:a,speed:490,maxRange:460,radius:18,damage:Math.round(uDmg*0.46),color:"#7ef7c4",pierce:3,homing:true});
}
} else if (tpl.id==="huyet_ha_xa") {
restoreShield(0.30);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:220,damage:Math.round(uDmg*0.75),color:"#e03e3e",duration:0.50,lifesteal:0.25,statusEffect:"bleed"});
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:470,maxRange:480,radius:22,damage:Math.round(uDmg*0.48),color:"#ff3b30",pierce:3,homing:true,lifesteal:0.25,statusEffect:"bleed"});
}
} else if (tpl.id==="han_suong_bang_dien") {
restoreShield(0.35);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:235,damage:Math.round(uDmg*0.85),color:"#74eaff",duration:0.52,slowEffect:0.65,statusEffect:"chill"});
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*28,y:py + Math.sin(a)*28,angle:a,speed:510,maxRange:500,radius:20,damage:Math.round(uDmg*0.50),color:"#bff0ff",pierce:4,spinning:true,statusEffect:"chill"});
}
} else if (tpl.id==="can_thuy_lau_dai") {
restoreShield(0.40);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:250,damage:Math.round(uDmg*0.90),color:"#4ce6ff",duration:0.55,slowEffect:0.65,statusEffect:"chill",knockbackForce:95});
for (let i=0;i<8;i++) {
const a=(Math.PI*2*i)/8;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:500,maxRange:520,radius:24,damage:Math.round(uDmg*0.52),color:"#7ef7f0",pierce:4,slowEffect:0.55,statusEffect:"chill"});
}
} else if (tpl.id==="kinh_hong_loan_dau_dai") {
if (typeof g.combat.triggerChainLightning==="function") {
g.combat.triggerChainLightning(px,py,Math.round(uDmg*0.90),6,"#b75cff",tpl.rank);
}
for (let i=0;i<10;i++) {
const a=(Math.PI*2*i)/10;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:"Viêm Đạo",x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:560,maxRange:560,radius:22,damage:Math.round(uDmg*0.55),color:"#ff6b35",pierce:4,statusEffect:"burn"});
}
} else if (tpl.id==="dong_hai_long_cung") {
for (const off of [-0.28,0,0.28]) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,angle:aimAngle + off,length:640,width:38,damage:Math.round(uDmg*0.85),color:"#ffd700",statusEffect:"stun"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:240,damage:Math.round(uDmg*0.75),color:"#4ce6ff",duration:0.50,statusEffect:"stun",knockbackForce:130});
} else if (tpl.id==="u_minh_hon_dien") {
restoreShield(0.40);
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:260,damage:Math.round(uDmg*0.88),color:"#c278ff",duration:0.55,lifesteal:0.30,statusEffect:"stun"});
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*30,y:py + Math.sin(a)*30,angle:a,speed:540,maxRange:580,radius:22,damage:Math.round(uDmg*0.54),color:"#d29eff",pierce:4,homing:true,lifesteal:0.30});
}
} else if (tpl.id==="chan_duong_lau") {
restoreShield(0.45);
g.combat.addMomentum(35);
g.combat.guaranteedNextCrit=true;
for (let i=0;i<12;i++) {
const a=(Math.PI*2*i)/12;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*32,y:py + Math.sin(a)*32,angle:a,speed:580,maxRange:620,radius:24,damage:Math.round(uDmg*0.62),color:"#ffe066",pierce:5,statusEffect:"burn"});
}
g.combat.spawnAoEEffect({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,radius:270,damage:Math.round(uDmg*0.95),color:"#ffd700",duration:0.55,statusEffect:"stun"});
} else {
for (let i=0;i<14;i++) {
const a=(Math.PI*2*i)/14;
g.combat.spawnProjectile({owner:"player",name:ult.name,skillRank:tpl.rank,path:tpl.path,x:px + Math.cos(a)*34,y:py + Math.sin(a)*34,angle:a,speed:680,maxRange:680,radius:22,damage:Math.round(uDmg*0.60),color:"#c2f0ff",pierce:5,homing:true,statusEffect:"bleed"});
}
for (let k=0;k<4;k++) {
g.combat.spawnLaserBeam({owner:"player",name:ult.name,skillRank:tpl.rank,x:px,y:py,angle:aimAngle + (Math.PI*k)/2,length:680,width:34,damage:Math.round(uDmg*0.85),color:"#b75cff",statusEffect:"bleed"});
}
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

// Passive HP regeneration for Thanh Mộc Linh Cư!
if (tpl.regenHpPerSec&&g.player.hp<g.player.maxHp) {
g.player.heal(tpl.regenHpPerSec*dt);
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
g.combat.spawnProjectile({
owner:"player",
name:`${tpl.name} Pháo Đài`,
skillRank:tpl.rank,
path:tpl.path,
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
g.combat.spawnProjectile({
owner:"player",
name:`${rc.tpl.name} Yểm Trợ`,
skillRank:rc.tpl.rank,
path:rc.tpl.path,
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
assembledAt:String(v.assembledAt||"")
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

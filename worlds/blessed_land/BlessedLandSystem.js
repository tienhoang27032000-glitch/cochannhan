(function (global) {
"use strict";

const D=global.VanCoBlessedLandData;

class BlessedLandSystem {
constructor(game) {
this.game=game||null;
this.defenseArena=global.BlessedLandDefenseArena?new global.BlessedLandDefenseArena(this) :null;
this.explorer=global.BlessedLandExplorer?new global.BlessedLandExplorer(this) :null;
this.reset();
}

reset() {
this.expansionTier=0; // 0..4 => 5x4 (20) -> 5x5 (25) -> 6x5 (30) -> 7x5 (35) -> 8x5 (40)
this.totalExpansionsDone=0;
const dims=this.getGridDims();
this.plots=new Array(dims.cols*dims.rows).fill(null);
this.plots[7]={typeId:"spirit_spring",level:1,beastUid:null}; // Center-ish starter Nguyên Tuyền!
this.formationLevel=1; // 1..5
this.selectedPlotIdx=7;
this.selectedBuildType="bamboo_grove";
this.storedStones=0;
this.storedImmortalStones=0;
this.storedItems={}; // { [itemId]: float_progress_or_count }
this.activeThreat=null; // { type:"thief_raid"|"calamity_siege", startedAt, deadlineSec }
this.nextThreatCooldown=210; // ~3.5 mins between periodic raids when >=2 buildings exist
this.defensesWon=0;
this.worldSeed=Math.floor(100000 + Math.random()*900000000);
this.discoveredSpecies=[];
this.tamedWildlife=[]; // [{ uid, speciesId, name, level:1, exp:0, assignedPlotIdx:null }]
this.nextWildUid=1;
this._accTick=0;
}

// Phúc Địa nằm trong Tiên Khiếu: chỉ Cổ Tiên (Lục Chuyển trở lên, đã có Tiên Khiếu) mới có thể tiến vào.
// Phàm cảnh (Nhất → Ngũ Chuyển) chỉ có Không Khiếu nên hoàn toàn không có Phúc Địa.
isUnlocked() {
const ap=this.game&&this.game.aperture;
return Boolean(ap&&ap.isImmortal&&ap.immortalAperture);
}
isGrottoHeaven() {
const ap=this.game&&this.game.aperture;
return Boolean(ap&&ap.isImmortal&&(ap.rank||1)>=8);
}
getLandTypeName() {
return this.isGrottoHeaven()?"Động Thiên" :"Phúc Địa";
}
getLandIcon() {
return this.isGrottoHeaven()?"🌌" :"🏡";
}
getSpiritName() {
return this.isGrottoHeaven()?"Thiên Linh" :"Địa Linh";
}
getLockedMessage() {
return "🔒 Phúc Địa (6–7 Chuyển) & Động Thiên (8–9 Chuyển) nằm trong Tiên Khiếu — chỉ Cổ Tiên mới có! Hãy đột phá lên Lục Chuyển để khai mở Tiên Khiếu.";
}
_denyLocked() {
return {success:false,locked:true,message:this.getLockedMessage()};
}

getGridDims() {
const cfg=(D&&typeof D.getPlotTierConfig==="function")?D.getPlotTierConfig(this.expansionTier||0) :{cols:D.GRID_COLS,rows:D.GRID_ROWS,maxPlots:D.GRID_COLS*D.GRID_ROWS,maxWildlife:12};
return {cols:cfg.cols||D.GRID_COLS,rows:cfg.rows||D.GRID_ROWS,maxPlots:cfg.maxPlots||(cfg.cols*cfg.rows),maxWildlife:cfg.maxWildlife||12,tierCfg:cfg};
}
getMaxWildlifeCap() {
return this.getGridDims().maxWildlife||12;
}
_rcToIdx(r,c) {const cols=this.getGridDims().cols;return r*cols + c;}
_idxToRC(idx) {const cols=this.getGridDims().cols;return {r:Math.floor(idx / cols),c:idx % cols};}

getBuildingCount() {
let n=0;
for (let i=0;i<this.plots.length;i++) if (this.plots[i]) n +=1;
return n;
}

getPlotSynergyInfo(idx) {
const plot=this.plots[idx];
if (!plot) return {mult:1.0,links:[]};
const {r,c}=this._idxToRC(idx);
const dirs=[[-1,0],[1,0],[0,-1],[0,1]];
let bonus=0;
const links=[];
for (const [dr,dc] of dirs) {
const nr=r + dr;const nc=c + dc;
const _gdS=this.getGridDims();
if (nr<0||nr>=_gdS.rows||nc<0||nc>=_gdS.cols) continue;
const nIdx=this._rcToIdx(nr,nc);
const nb=this.plots[nIdx];
if (!nb) continue;
const syn=D.getPairSynergy(plot.typeId,nb.typeId);
if (syn) {
bonus +=syn.bonus;
links.push({toIdx:nIdx,name:syn.name,bonus:syn.bonus,color:syn.color});
}
// Extra +30% ecology boost if adjacent pasture actually has a living beast grazing in it!
if (nb.typeId==="beast_pasture"&&nb.beastUid) {
bonus +=0.30;
}
}
// Own pasture with a grazing beast boosts itself by +35%
if (plot.typeId==="beast_pasture"&&plot.beastUid) {
bonus +=0.35;
}
// Tamed wildlife assigned to this plot boosts its output (+18% + 3% per level)!
if (Array.isArray(this.tamedWildlife)) {
for (const tw of this.tamedWildlife) {
if (tw&&tw.assignedPlotIdx===idx) {
bonus +=0.18 + ((tw.level||1) - 1)*0.03;
}
}
}
return {mult:Number((1 + bonus).toFixed(2)),links};
}

getAllSynergyEdges() {
const edges=[];
const _gdE=this.getGridDims();
for (let r=0;r<_gdE.rows;r++) {
for (let c=0;c<_gdE.cols;c++) {
const idx=this._rcToIdx(r,c);
const p=this.plots[idx];
if (!p) continue;
for (const [dr,dc] of [[0,1],[1,0]]) {
const nr=r + dr;const nc=c + dc;
if (nr>=_gdE.rows||nc>=_gdE.cols) continue;
const nIdx=this._rcToIdx(nr,nc);
const nb=this.plots[nIdx];
if (!nb) continue;
const syn=D.getPairSynergy(p.typeId,nb.typeId);
if (syn) edges.push({from:idx,to:nIdx,name:syn.name,color:syn.color,bonus:syn.bonus});
}
}
}
return edges;
}

getProductionSummary() {
const ap=this.game&&this.game.aperture;
const rankScale=ap?(1 + Math.max(0,(ap.rank||1) - 1)*0.22 + (ap.isImmortal?0.6 :0)) :1.0;
let stonesPerMin=0;
let immPerMin=0;
const itemsPerMin={};
let totalSynergyCount=this.getAllSynergyEdges().length;

for (let i=0;i<this.plots.length;i++) {
const plot=this.plots[i];
if (!plot) continue;
const tpl=D.getBuildingType(plot.typeId);
if (!tpl) continue;
const syn=this.getPlotSynergyInfo(i);
const lvMult=1 + ((plot.level||1) - 1)*0.45;
const rate=tpl.baseYieldPerMin*lvMult*syn.mult*rankScale;
if (tpl.yieldType==="stones") {
stonesPerMin +=rate;
} else if (tpl.yieldType==="immortal") {
immPerMin +=rate;
} else if (tpl.itemId) {
itemsPerMin[tpl.itemId]=(itemsPerMin[tpl.itemId]||0) + rate;
}
}
const C=global.BlessedLandCreatures;
if (C&&Array.isArray(this.tamedWildlife)) {
for (const tw of this.tamedWildlife) {
if (!tw) continue;
const sp=C.getSpecies(tw.speciesId);
if (!sp) continue;
const wMult=(1 + ((tw.level||1) - 1)*0.22)*(tw.assignedPlotIdx!==null&&tw.assignedPlotIdx!==undefined?1.25 :1.0);
if (sp.bonusStonesPerMin>0) {
stonesPerMin +=sp.bonusStonesPerMin*wMult;
}
if (sp.produceItemId==="immortal_stone"&&sp.produceRate>0) {
immPerMin +=sp.produceRate*wMult;
} else if (sp.produceItemId&&sp.produceItemId!=="primeval_stone"&&sp.produceRate>0) {
itemsPerMin[sp.produceItemId]=(itemsPerMin[sp.produceItemId]||0) + sp.produceRate*wMult;
}
}
}
return {
stonesPerMin:Number(stonesPerMin.toFixed(1)),
immPerMin:Number(immPerMin.toFixed(2)),
itemsPerMin,
totalSynergyCount
};
}

// ============================================================================
// BUILD / UPGRADE / DEMOLISH / GRAZE BEASTS
// ============================================================================
buildAtPlot(idx,typeId) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap||idx<0||idx>=this.plots.length) return {success:false,message:"Ô đất không hợp lệ."};
if (this.plots[idx]) return {success:false,message:"Ô này đã có công trình! Hãy nâng cấp hoặc tháo dỡ trước."};
const tpl=D.getBuildingType(typeId);
if (!tpl) return {success:false,message:"Không tìm thấy loại Tài Nguyên Điểm."};
if ((ap.rank||1)<tpl.reqRank) {
return {success:false,message:`Cần tu vi tối thiểu ${tpl.reqRank} Chuyển để xây dựng 【${tpl.name}】!`};
}
if (pl.primevalStones<tpl.costStones) {
return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${tpl.costStones.toLocaleString("vi-VN")})!`};
}
if ((tpl.costImmortal||0)>0&&(pl.immortalStones||0)<tpl.costImmortal) {
return {success:false,message:`Thiếu Tiên Nguyên Thạch (Cần 🌟 ${tpl.costImmortal})!`};
}
pl.primevalStones -=tpl.costStones;
if ((tpl.costImmortal||0)>0) pl.consumeItem("immortal_stone",tpl.costImmortal);
this.plots[idx]={typeId:tpl.id,level:1,beastUid:null};
this.selectedPlotIdx=idx;
const syn=this.getPlotSynergyInfo(idx);
const synNote=syn.links.length>0?` ✨ Kích hoạt ${syn.links.length} chuỗi sinh thái (x${syn.mult})!` :"";
if (g.autoSaveNow) g.autoSaveNow("blessed_build");
return {success:true,message:`🏡 Đã xây dựng 【${tpl.icon} ${tpl.name}】 tại Ô #${idx + 1}!${synNote}`};
}

upgradePlot(idx) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const plot=this.plots[idx];
if (!pl|| !plot) return {success:false,message:"Ô đất trống."};
if ((plot.level||1)>=5) return {success:false,message:"Công trình này đã đạt Cấp 5 (Đỉnh Phong)!"};
const RC=global.VanCoRealmCaps;
const apRef=g&&g.aperture;
const maxPlotLv=RC?RC.getCaps(apRef).blessedPlotLevel :5;
if ((plot.level||1)>=maxPlotLv) {
const nx=RC?RC.getNextUnlockForCap(apRef,"blessedPlotLevel",plot.level||1) :null;
return {
success:false,
message:nx
?`🔒 Trần nâng cấp công trình ở cảnh giới hiện tại là Cấp ${maxPlotLv}! Hãy đột phá lên 【${nx.realmLabel}】 để mở Cấp ${nx.nextCap}.`
:`🔒 Công trình đã chạm trần cảnh giới hiện tại (Cấp ${maxPlotLv})!`
};
}
const tpl=D.getBuildingType(plot.typeId);
const cost=D.getUpgradeCost(tpl,plot.level||1);
if (pl.primevalStones<cost.stones) return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${cost.stones.toLocaleString("vi-VN")})!`};
if (cost.immortal>0&&(pl.immortalStones||0)<cost.immortal) return {success:false,message:`Thiếu Tiên Thạch (Cần 🌟 ${cost.immortal})!`};
pl.primevalStones -=cost.stones;
if (cost.immortal>0) pl.consumeItem("immortal_stone",cost.immortal);
plot.level=(plot.level||1) + 1;
if (g.autoSaveNow) g.autoSaveNow("blessed_upgrade");
return {success:true,message:`⬆️ Nâng cấp 【${tpl.icon} ${tpl.name}】 lên Cấp ${plot.level}! (+45% tốc độ sản xuất)`};
}

demolishPlot(idx) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const plot=this.plots[idx];
if (!pl|| !plot) return {success:false,message:"Ô đất trống."};
const tpl=D.getBuildingType(plot.typeId);
const refund=Math.round((tpl?tpl.costStones :80)*0.5);
pl.primevalStones +=refund;
this.plots[idx]=null;
if (g.autoSaveNow) g.autoSaveNow("blessed_demolish");
return {success:true,message:`🔨 Đã tháo dỡ 【${tpl?tpl.name :"Công trình"}】 và thu hồi +${refund}💎 Nguyên Thạch.`};
}

assignBeastToPasture(idx,beastUid) {
if (!this.isUnlocked()) return this._denyLocked();
const plot=this.plots[idx];
if (!plot||plot.typeId!=="beast_pasture") return {success:false,message:"Chỉ có thể thả Dị Thú vào ô Bãi Chăn Dị Thú!"};
if (!beastUid) {
plot.beastUid=null;
return {success:true,message:"Đã thu hồi Dị Thú khỏi bãi chăn nuôi."};
}
const army=this.game&&this.game.beastArmy;
const rec=army?army.getStoredBeast(beastUid) :null;
if (!rec) return {success:false,message:"Không tìm thấy Linh Thú này trong Thú Quyển!"};
// Remove beast from any other pasture first
for (const p of this.plots) {
if (p&&p.beastUid===beastUid) p.beastUid=null;
}
plot.beastUid=beastUid;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("blessed_beast");
return {success:true,message:`🐺 Đã thả 【${rec.icon} ${rec.name}】 vào ${this.getLandTypeName()}! Thú sẽ tự tăng EXP, buff +30% cho các ô xung quanh và trực tiếp tham chiến phòng thủ!`};
}

upgradeDefenseFormation() {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
if (!pl) return {success:false,message:"Hệ thống chưa sẵn sàng."};
if (this.formationLevel>=5) return {success:false,message:"Trận Pháp Hộ Địa đã đạt Cấp 5 (Tối Thượng)!"};
const RCf=global.VanCoRealmCaps;
const apF=g&&g.aperture;
const maxFormLv=RCf?RCf.getCaps(apF).blessedFormationLevel :5;
if (this.formationLevel>=maxFormLv) {
const nx=RCf?RCf.getNextUnlockForCap(apF,"blessedFormationLevel",this.formationLevel) :null;
return {
success:false,
message:nx
?`🔒 Trần Trận Pháp Hộ Địa ở cảnh giới hiện tại là Cấp ${maxFormLv}! Hãy đột phá lên 【${nx.realmLabel}】 để mở Cấp ${nx.nextCap}.`
:`🔒 Trận Pháp đã chạm trần cảnh giới hiện tại (Cấp ${maxFormLv})!`
};
}
const cost=D.getFormationUpgradeCost(this.formationLevel);
if (pl.primevalStones<cost.stones) return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${cost.stones.toLocaleString("vi-VN")})!`};
if (cost.immortal>0&&(pl.immortalStones||0)<cost.immortal) return {success:false,message:`Thiếu Tiên Thạch (Cần 🌟 ${cost.immortal})!`};
pl.primevalStones -=cost.stones;
if (cost.immortal>0) pl.consumeItem("immortal_stone",cost.immortal);
this.formationLevel +=1;
if (g.autoSaveNow) g.autoSaveNow("blessed_formation");
return {success:true,message:`🛡️ Đã cường hóa Trận Pháp Hộ Địa lên Cấp ${this.formationLevel}! (+30% HP Địa Linh Trụ & tăng hỏa lực Tháp Trận)`};
}

collectAllYield() {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
if (!pl) return {success:false,message:"Hệ thống chưa sẵn sàng."};
const wholeStones=Math.floor(this.storedStones||0);
const wholeImm=Math.floor(this.storedImmortalStones||0);
const collectedLabels=[];

if (wholeStones>0) {
pl.primevalStones +=wholeStones;
this.storedStones -=wholeStones;
collectedLabels.push(`+${wholeStones.toLocaleString("vi-VN")}💎 Nguyên Thạch`);
}
if (wholeImm>0) {
pl.addItem("immortal_stone",wholeImm);
this.storedImmortalStones -=wholeImm;
collectedLabels.push(`+${wholeImm}🌟 Tiên Thạch`);
}
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
for (const [itemId,val] of Object.entries(this.storedItems||{})) {
const whole=Math.floor(val||0);
if (whole>0) {
pl.addItem(itemId,whole);
this.storedItems[itemId]=val - whole;
const meta=itemDb[itemId]||{name:itemId,icon:"📦"};
collectedLabels.push(`+${whole}x ${meta.icon} ${meta.name}`);
}
}
if (collectedLabels.length===0) {
return {success:false,message:`${this.getLandTypeName()} đang tích tụ sản vật — hãy chờ thêm một chút hoặc xây thêm Tài Nguyên Điểm!`};
}
if (g.autoSaveNow) g.autoSaveNow("blessed_collect");
return {success:true,message:`🌾 [Thu Hoạch ${this.getLandTypeName()}] Đã thu về: ${collectedLabels.join(", ")}!`};
}

// ============================================================================
// REAL-TIME TICK (PASSIVE ECOLOGY PRODUCTION + GRAZING BEASTS + THREAT TIMER)
// ============================================================================
update(dt) {
const g=this.game;
if (!g|| !g.player||g.isPermadead) return;
if (!this.isUnlocked()) {
// Phàm cảnh không có Tiên Khiếu => không có Phúc Địa: không sản xuất, không có địch tập kích.
if (this.activeThreat) {this.activeThreat=null;this._syncSidebarAlertBadge();}
return;
}
const bCount=this.getBuildingCount();
if (bCount<=0) return;

// Accumulate ecology yields smoothly every 1 second
this._accTick +=dt;
if (this._accTick>=1.0) {
const stepSec=this._accTick;
this._accTick=0;
const prod=this.getProductionSummary();
const minFrac=stepSec / 60;
const capStones=Math.max(400,(g.aperture?g.aperture.rank :1)*650);

this.storedStones=Math.min(capStones,(this.storedStones||0) + prod.stonesPerMin*minFrac);
if (prod.immPerMin>0) {
this.storedImmortalStones=Math.min(20,(this.storedImmortalStones||0) + prod.immPerMin*minFrac);
}
for (const [itemId,perMin] of Object.entries(prod.itemsPerMin)) {
const cur=this.storedItems[itemId]||0;
this.storedItems[itemId]=Math.min(25,cur + perMin*minFrac);
}

// Passive healing & EXP for beasts grazing in Pastures!
const army=g.beastArmy;
if (army) {
for (const p of this.plots) {
if (p&&p.typeId==="beast_pasture"&&p.beastUid) {
const rec=army.getStoredBeast(p.beastUid);
if (rec) {
const bData=global.VanCoBeastArmyData;
const st=bData?bData.computeBeastStats(rec,g.player) :{maxHp:rec.maxHp||150};
rec.maxHp=st.maxHp;
if (rec.hp<rec.maxHp) rec.hp=Math.min(rec.maxHp,Math.round(rec.hp + rec.maxHp*0.04));
rec.exp=(rec.exp||0) + Math.max(1,Math.round((p.level||1)*1.2));
if (bData&&rec.level<30&&rec.exp>=bData.getExpForNextLevel(rec.level)) {
rec.exp -=bData.getExpForNextLevel(rec.level);
rec.level +=1;
const ns=bData.computeBeastStats(rec,g.player);
rec.maxHp=ns.maxHp;rec.hp=ns.maxHp;
}
} else {
p.beastUid=null;
}
}
}
}

// Periodic Raid / Calamity Threat Logic (only when >=2 buildings built & not currently inside defense)
if (!this.activeThreat&&bCount>=2&& !(this.defenseArena&&this.defenseArena.active)) {
this.nextThreatCooldown -=stepSec;
if (this.nextThreatCooldown<=0) {
this.nextThreatCooldown=220 + Math.random()*80;
const isImm=Boolean(g.aperture&&g.aperture.isImmortal);
const rType=(Math.random()<(isImm?0.52 :0.35))?"calamity_siege" :"thief_raid";
this.triggerThreatAlert(rType);
}
} else if (this.activeThreat&& !(this.defenseArena&&this.defenseArena.active)) {
this.activeThreat.deadlineSec -=stepSec;
if (this.activeThreat.deadlineSec<=0) {
// Player ignored the raid -> thieves steal 40% of uncollected yield!
const stolenStones=Math.round((this.storedStones||0)*0.40);
this.storedStones=Math.max(0,(this.storedStones||0) - stolenStones);
for (const k of Object.keys(this.storedItems)) {
this.storedItems[k]=Math.max(0,(this.storedItems[k]||0)*0.65);
}
const tInfo=D.RAID_TYPES[this.activeThreat.type]||D.RAID_TYPES.thief_raid;
this.activeThreat=null;
if (g.ui) {
g.ui.addLog(`⚠️ [${this.getLandTypeName()} Bị Tổn Thất] Không kịp về phòng thủ ${tInfo.name}! Bị tổn thất -${stolenStones}💎 & 35% sản vật chưa thu hoạch!`,"danger");
}
this._syncSidebarAlertBadge();
}
}
}
}

triggerThreatAlert(raidType="thief_raid") {
if (!this.isUnlocked()) return;
const info=D.RAID_TYPES[raidType]||D.RAID_TYPES.thief_raid;
this.activeThreat={type:info.id,deadlineSec:180};
const g=this.game;
if (g&&g.ui) {
g.ui.addLog(`🚨 [CẢNH BÁO ${this.getLandTypeName().toUpperCase()}] ${info.icon} ${info.name}! Hãy mở tab 【${this.getLandIcon()} ${this.getLandTypeName()} & Sinh Thái】 để dịch chuyển về trực tiếp chiến đấu bảo vệ cơ nghiệp!`,"danger");
}
this._syncSidebarAlertBadge();
}

getTamedWildlifeCount() {
return Array.isArray(this.tamedWildlife)?this.tamedWildlife.length :0;
}
tameWildSpecies(speciesId,useStonesFallback=false) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const C=global.BlessedLandCreatures;
if (!pl|| !C) return {success:false,message:"Hệ thống chưa sẵn sàng."};
const sp=C.getSpecies(speciesId);
if (!sp) return {success:false,message:"Không xác định được loài sinh vật."};
if (!Array.isArray(this.tamedWildlife)) this.tamedWildlife=[];
const maxWCap=this.getMaxWildlifeCap();
if (this.tamedWildlife.length>=maxWCap) {
return {success:false,message:`${this.getLandTypeName()} đã đạt tối đa ${maxWCap} Linh Thú thuần dưỡng! Hãy Khai Hoang mở rộng lưới ô Phúc Địa để tăng sức chứa hoặc phóng sinh bớt.`};
}
const foodId=sp.favoriteFood||"spirit_herb";
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodMeta=itemDb[foodId]||{name:foodId,icon:"🌿"};
const stoneCost=sp.rarity==="Linh Thú"?95 :(sp.rarity==="Hiếm"?55 :30);

if (!useStonesFallback&&pl.getItemCount(foodId)>=1) {
pl.consumeItem(foodId,1);
} else if (useStonesFallback) {
if (pl.primevalStones<stoneCost) {
return {success:false,message:`Không đủ ${stoneCost}💎 Nguyên Thạch để kết tụ linh thực dụ dỗ ${sp.name}!`};
}
pl.primevalStones -=stoneCost;
} else {
return {success:false,message:`Thiếu 1x ${foodMeta.icon} ${foodMeta.name} (hoặc dùng ${stoneCost}💎 Nguyên Thạch)!`};
}

this.markSpeciesDiscovered(sp.id);
const uid=`wild_${this.nextWildUid++}_${Math.floor(Math.random()*999)}`;
this.tamedWildlife.push({
uid,
speciesId:sp.id,
name:sp.name,
level:1,
exp:0,
assignedPlotIdx:null
});
if (g.autoSaveNow) g.autoSaveNow("blessed_tame_wildlife");
return {
success:true,
message:`💖 [Thuần Dưỡng Thành Công] 【${sp.name}】 (${sp.rarity}) đã quy thuận và định cư trong ${this.getLandTypeName()}! (${this.tamedWildlife.length}/12)`
};
}
feedTamedWildlife(uid) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const C=global.BlessedLandCreatures;
if (!pl|| !C|| !Array.isArray(this.tamedWildlife)) return {success:false,message:"Hệ thống chưa sẵn sàng."};
const tw=this.tamedWildlife.find(x=>x&&x.uid===uid);
if (!tw) return {success:false,message:"Không tìm thấy Linh Thú này."};
if ((tw.level||1)>=10) return {success:false,message:`【${tw.name}】 đã đạt Cấp 10 (Đỉnh Phong)!`};
const sp=C.getSpecies(tw.speciesId);
const foodId=(sp&&sp.favoriteFood)||"spirit_herb";
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodMeta=itemDb[foodId]||{name:foodId,icon:"🌿"};
if (pl.getItemCount(foodId)<1) {
return {success:false,message:`Cần 1x ${foodMeta.icon} ${foodMeta.name} để bồi dưỡng 【${tw.name}】!`};
}
pl.consumeItem(foodId,1);
tw.level=(tw.level||1) + 1;
if (g.autoSaveNow) g.autoSaveNow("blessed_feed_wildlife");
return {success:true,message:`🍖 Đã cho 【${tw.name}】 ăn 1x ${foodMeta.name} → Thăng lên Cấp ${tw.level}/10 (+22% sản lượng đặc sản)!`};
}
assignTamedToPlot(uid,plotIdx) {
if (!this.isUnlocked()) return this._denyLocked();
if (!Array.isArray(this.tamedWildlife)) return {success:false,message:"Chưa có sinh vật thuần dưỡng."};
const tw=this.tamedWildlife.find(x=>x&&x.uid===uid);
if (!tw) return {success:false,message:"Không tìm thấy Linh Thú."};
if (plotIdx===null||plotIdx===""||plotIdx===undefined) {
tw.assignedPlotIdx=null;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("blessed_assign_wildlife");
return {success:true,message:`🌿 Đã thả 【${tw.name}】 tự do dạo chơi tại Thảo Nguyên Trung Tâm.`};
}
const idx=Number(plotIdx);
if (!Number.isInteger(idx)||idx<0||idx>=this.plots.length|| !this.plots[idx]) {
return {success:false,message:"Ô công trình không hợp lệ."};
}
tw.assignedPlotIdx=idx;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("blessed_assign_wildlife");
return {success:true,message:`🏡 Đã phân công 【${tw.name}】 cư ngụ tại Ô #${idx + 1} (+25% đặc sản & buff sản lượng ô)!`};
}
releaseTamedWildlife(uid) {
if (!Array.isArray(this.tamedWildlife)) return {success:false,message:"Không có sinh vật."};
const idx=this.tamedWildlife.findIndex(x=>x&&x.uid===uid);
if (idx<0) return {success:false,message:"Không tìm thấy Linh Thú."};
const tw=this.tamedWildlife[idx];
this.tamedWildlife.splice(idx,1);
const g=this.game;
const qiGain=15 + (tw.level||1)*4;
if (g&&g.aperture) g.aperture.humanQi +=qiGain;
if (g&&g.player&&typeof g.player.addPathAttainmentExp==="function") {
g.player.addPathAttainmentExp("Nô Đạo",20 + (tw.level||1)*5);
}
if (g&&g.autoSaveNow) g.autoSaveNow("blessed_release_wildlife");
return {success:true,message:`🕊️ Đã phóng sinh 【${tw.name}】 về thiên nhiên ${this.getLandTypeName()} (+${qiGain} Nhân Khí & +Lĩnh Ngộ Nô Đạo)!`};
}
markSpeciesDiscovered(speciesId) {
if (!speciesId) return false;
if (!Array.isArray(this.discoveredSpecies)) this.discoveredSpecies=[];
if (this.discoveredSpecies.includes(speciesId)) return false;
this.discoveredSpecies.push(speciesId);
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("blessed_species");
return true;
}
regenerateWorldSeed() {
this.worldSeed=Math.floor(100000 + Math.random()*900000000);
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("blessed_seed_reroll");
return this.worldSeed;
}

// ============================================================================
// BLESSED LAND EXPANSION: PLOT GRID EXPANSION (20 -> 40) & 6 ACRE METHODS!
// ============================================================================
_syncExplorerAfterExpansion() {
if (this.explorer&&typeof this.explorer._computeWorldExtent==="function") {
this.explorer._computeWorldExtent();
}
}

expandPlotGrid() {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap|| !ap.immortalAperture) return {success:false,message:"Chưa khai mở Tiên Khiếu!"};
const tiers=D.PLOT_EXPANSION_TIERS||[];
const curTier=Math.max(0,Math.min(tiers.length - 1,this.expansionTier||0));
if (curTier>=tiers.length - 1) {
return {success:false,message:`Lưới ô ${this.getLandTypeName()} đã khai hoang đạt cực hạn (${this.plots.length} ô)!`};
}
const curCfg=tiers[curTier];
const nextCfg=tiers[curTier + 1];
const curAcres=Math.floor(ap.immortalAperture.spaceAcres||0);
if (curAcres<nextCfg.reqAcres) {
return {success:false,message:`Diện tích chưa đủ để khai hoang! Cần đạt tối thiểu ${nextCfg.reqAcres.toLocaleString("vi-VN")} mẫu (Hiện có: ${curAcres.toLocaleString("vi-VN")} mẫu). Hãy mở rộng diện tích trước!`};
}
if (pl.primevalStones<nextCfg.costStones) {
return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${nextCfg.costStones.toLocaleString("vi-VN")})!`};
}
if (nextCfg.costImmortal>0&&(pl.immortalStones||0)<nextCfg.costImmortal) {
return {success:false,message:`Thiếu Tiên Nguyên Thạch (Cần 🌟 ${nextCfg.costImmortal})!`};
}

pl.primevalStones -=nextCfg.costStones;
if (nextCfg.costImmortal>0) pl.consumeItem("immortal_stone",nextCfg.costImmortal);

const oldCols=curCfg.cols;
const oldRows=curCfg.rows;
const newCols=nextCfg.cols;
const newRows=nextCfg.rows;
const newPlots=new Array(newCols*newRows).fill(null);
const idxRemap=new Map();
for (let r=0;r<oldRows;r++) {
for (let c=0;c<oldCols;c++) {
const oldIdx=r*oldCols + c;
const newIdx=r*newCols + c;
newPlots[newIdx]=this.plots[oldIdx]||null;
idxRemap.set(oldIdx,newIdx);
}
}
this.plots=newPlots;
this.expansionTier=curTier + 1;
this.totalExpansionsDone=(this.totalExpansionsDone||0) + 1;
if (idxRemap.has(this.selectedPlotIdx)) this.selectedPlotIdx=idxRemap.get(this.selectedPlotIdx);
if (Array.isArray(this.tamedWildlife)) {
for (const tw of this.tamedWildlife) {
if (tw&&typeof tw.assignedPlotIdx==="number"&&idxRemap.has(tw.assignedPlotIdx)) {
tw.assignedPlotIdx=idxRemap.get(tw.assignedPlotIdx);
}
}
}
if (nextCfg.bonusAcres>0) {
ap.immortalAperture.spaceAcres=(ap.immortalAperture.spaceAcres||2500) + nextCfg.bonusAcres;
}
this._syncExplorerAfterExpansion();
if (g.autoSaveNow) g.autoSaveNow("blessed_expand_grid");
return {
success:true,
message:`🏗️ [KHAI HOANG THÀNH CÔNG] ${this.getLandTypeName()} mở rộng lên 【${nextCfg.name}】 (${nextCfg.maxPlots} ô xây dựng • tối đa ${nextCfg.maxWildlife} Linh Thú • +${nextCfg.bonusAcres.toLocaleString("vi-VN")} mẫu)!`
};
}

executeLandExpansion(methodId) {
if (!this.isUnlocked()) return this._denyLocked();
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap|| !ap.immortalAperture) return {success:false,message:"Chưa khai mở Tiên Khiếu!"};
const m=(D.EXPANSION_METHODS||[]).find(x=>x.id===methodId);
if (!m) return {success:false,message:"Phương pháp mở rộng không tồn tại."};

const curRank=ap.rank||6;
if (curRank<m.reqRank) {
return {success:false,message:`Cần tu vi tối thiểu ${m.reqRank} Chuyển để thực hiện 【${m.name}】!`};
}
const mainPath=pl.mainPath||"Lực Đạo";
const attProg=(typeof pl.getPathAttainmentProgress==="function")?pl.getPathAttainmentProgress(mainPath) :{index:0,name:"Phàm Cấp"};
if (m.reqAttainIndex>0&&attProg.index<m.reqAttainIndex) {
return {success:false,message:`Cần Cảnh Giới Lĩnh Ngộ lưu phái chính (${mainPath}) đạt tối thiểu 【${m.reqAttainLabel}】 để thôn tính không gây phản phệ! (Hiện tại: ${attProg.name})`};
}
if (m.costMental>0&&(pl.mental||0)<m.costMental) {
return {success:false,message:`Tinh Thần Lực không đủ (Cần 🧠 ${m.costMental}, hiện có ${Math.floor(pl.mental||0)})!`};
}
if (m.costHumanQi>0&&(ap.humanQi||0)<m.costHumanQi) {
return {success:false,message:`Nhân Khí không đủ (Cần ☯ ${m.costHumanQi}, hiện có ${Math.floor(ap.humanQi||0)})!`};
}
if (m.costEssenceBeads>0) {
const curEss=Number((ap.immortalEssence&&ap.immortalEssence[curRank])||0);
if (curEss<m.costEssenceBeads) {
const eName=ap.getEssenceQualityName?ap.getEssenceQualityName() :"Tiên Nguyên";
return {success:false,message:`Thiếu ${eName} (Cần ${m.costEssenceBeads} viên, hiện có ${curEss.toFixed(1)} viên)!`};
}
}

let useAltItems=false;
if (m.altItemId) {
const has1=pl.getItemCount(m.altItemId)>=(m.altItemCount||1);
const has2= !m.altItem2Id||(pl.getItemCount(m.altItem2Id)>=(m.altItem2Count||1));
if (has1&&has2) useAltItems=true;
}

const usedMatList=[];
if (m.anyMaterialCount>0&&Array.isArray(m.materialPool)) {
let totalAvail=0;
for (const mid of m.materialPool) totalAvail +=pl.getItemCount(mid);
if (totalAvail<m.anyMaterialCount) {
return {success:false,message:`Cần ít nhất ${m.anyMaterialCount} Cổ Tài (khoáng thạch, linh thảo, cốt tủy hoặc Đãng Hồn Thạch) để bồi đắp địa mạch! (Hiện có: ${totalAvail})`};
}
}

if (!useAltItems) {
if (m.costStones>0&&pl.primevalStones<m.costStones) {
return {success:false,message:`Thiếu Nguyên Thạch (Cần 💎 ${m.costStones.toLocaleString("vi-VN")}${m.altItemId?" hoặc dùng Mảnh Vỡ tương ứng" :""})!`};
}
if (m.costImmortal>0&&(pl.immortalStones||0)<m.costImmortal) {
return {success:false,message:`Thiếu Tiên Nguyên Thạch (Cần 🌟 ${m.costImmortal}${m.altItemId?" hoặc dùng Mảnh Vỡ tương ứng" :""})!`};
}
}

if (m.costMental>0) pl.mental=Math.max(0,pl.mental - m.costMental);
if (m.costHumanQi>0) ap.humanQi=Math.max(0,ap.humanQi - m.costHumanQi);
if (m.costEssenceBeads>0) {
ap.immortalEssence[curRank]=Math.max(0,Number(((ap.immortalEssence[curRank]||0) - m.costEssenceBeads).toFixed(2)));
}
if (useAltItems) {
pl.consumeItem(m.altItemId,m.altItemCount||1);
if (m.altItem2Id) pl.consumeItem(m.altItem2Id,m.altItem2Count||1);
} else {
if (m.costStones>0) pl.primevalStones -=m.costStones;
if (m.costImmortal>0) pl.consumeItem("immortal_stone",m.costImmortal);
}
if (m.anyMaterialCount>0&&Array.isArray(m.materialPool)) {
let rem=m.anyMaterialCount;
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
for (const mid of m.materialPool) {
if (rem<=0) break;
const have=pl.getItemCount(mid);
if (have>0) {
const take=Math.min(have,rem);
pl.consumeItem(mid,take);
rem -=take;
const meta=itemDb[mid]||{name:mid};
usedMatList.push(`${take}x ${meta.name}`);
}
}
}

let totalAcres=m.acresGain||300;
if (m.spaceMarkScale>0) {
const spaceMarks=typeof pl.getEffectiveDaoMarks==="function"?pl.getEffectiveDaoMarks("Không Gian Đạo") :0;
const extraSpace=Math.min(6500,Math.round(spaceMarks*m.spaceMarkScale));
totalAcres +=extraSpace;
}
ap.immortalAperture.spaceAcres=(ap.immortalAperture.spaceAcres||2500) + totalAcres;

const targetDaoPath=m.daoPathMode==="space"?"Không Gian Đạo" :mainPath;
if (m.daoMarksGain>0) pl.addDaoMarks(targetDaoPath,m.daoMarksGain);
if (m.expGain>0&&typeof pl.addPathAttainmentExp==="function") pl.addPathAttainmentExp(targetDaoPath,m.expGain);
if (m.stabilityRestore>0) {
ap.immortalAperture.originCoreStability=Math.min(100,(ap.immortalAperture.originCoreStability||100) + m.stabilityRestore);
}
if (m.timeRatioBonus>0) {
ap.immortalAperture.timeRatio=Math.min(120,Number(((ap.immortalAperture.timeRatio||12) + m.timeRatioBonus).toFixed(1)));
}

this.totalExpansionsDone=(this.totalExpansionsDone||0) + 1;
this._syncExplorerAfterExpansion();
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g.autoSaveNow) g.autoSaveNow("blessed_expand_acres");

const costTag=useAltItems?" (Dùng Mảnh Vỡ — Miễn Phí Đá!)" :(usedMatList.length>0?` (Dùng ${usedMatList.join(", ")})` :"");
const extraNotes=[];
if (m.daoMarksGain>0) extraNotes.push(`+${m.daoMarksGain.toLocaleString("vi-VN")} ĐN ${targetDaoPath}`);
if (m.expGain>0) extraNotes.push(`+${m.expGain} EXP`);
if (m.timeRatioBonus>0) extraNotes.push(`+${m.timeRatioBonus} Tốc Thời Gian`);
if (m.stabilityRestore>0) extraNotes.push(`+${m.stabilityRestore}% Ổn Định`);
return {
success:true,
acresGained:totalAcres,
message:`${m.icon} [${m.name}] thành công${costTag}! ${this.getLandTypeName()} mở rộng +${totalAcres.toLocaleString("vi-VN")} mẫu (Tổng: ${ap.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu) • ${extraNotes.join(" • ")}!`
};
}

openExplorer() {
if (!this.isUnlocked()) return this._denyLocked();
if (!this.explorer) return {success:false,message:`Chưa nạp chế độ khám phá ${this.getLandTypeName()}.`};
this.explorer.open();
return {success:true};
}
startDefenseBattle(forcedType=null) {
if (!this.isUnlocked()) return this._denyLocked();
if (!this.defenseArena) return {success:false,message:"Hệ thống phòng thủ chưa sẵn sàng."};
const rType=forcedType||(this.activeThreat?this.activeThreat.type :"thief_raid");
this.defenseArena.open(rType);
return {success:true};
}

onDefenseCompleted(result) {
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl) return;
const rank=(ap&&ap.rank)?ap.rank :1;
const rInfo=D.RAID_TYPES[result.raidType]||D.RAID_TYPES.thief_raid;

if (result.success) {
this.activeThreat=null;
this.defensesWon +=1;
const bonusStones=Math.round((130 + rank*125)*(1 + this.getBuildingCount()*0.08));
const daoGain=Math.round(18 + rank*14);
pl.primevalStones +=bonusStones;
if (typeof pl.addPathAttainmentExp==="function") pl.addPathAttainmentExp(pl.mainPath||"Luyện Đạo",daoGain);
let defAcresGain=0;
let shardDropped=false;
if (ap&&ap.isImmortal) {
pl.addDaoMarks(pl.mainPath||"Luyện Đạo",daoGain*3);
defAcresGain=result.raidType==="calamity_siege"?420 :260;
if (ap.immortalAperture) ap.immortalAperture.spaceAcres=(ap.immortalAperture.spaceAcres||2500) + defAcresGain;
if (Math.random()<(result.raidType==="calamity_siege"?0.65 :0.45)) {
pl.addItem("aperture_shard",1);
shardDropped=true;
}
}
if (ap) ap.humanQi +=Math.round(10 + rank*4);
const dropItem=rank>=6?"immortal_stone" :(result.raidType==="calamity_siege"?"soul_crystal" :"remnant_recipe");
pl.addItem(dropItem,1);
const meta=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[dropItem])||{name:dropItem,icon:"📦"};

const rewardLine=`+${bonusStones.toLocaleString("vi-VN")}💎 • +${daoGain} Lĩnh Ngộ${defAcresGain>0?` • +${defAcresGain} mẫu` :""} • 1x ${meta.icon} ${meta.name}${shardDropped?" • 1x 🌌 Mảnh Vỡ Tiên Khiếu" :""}`;
if (g.ui) g.ui.addLog(`🏆 [PHÒNG THỦ PHÚC ĐỊA THÀNH CÔNG] Đã đẩy lùi ${rInfo.name}! Bảo toàn 100% sản vật & thưởng: ${rewardLine}!`,"loot");
if (g.autoSaveNow) g.autoSaveNow("blessed_defense_win");
this._syncSidebarAlertBadge();
return rewardLine;
} else {
// Partial loss if core fell
const lostStones=Math.round((this.storedStones||0)*0.30);
this.storedStones=Math.max(0,(this.storedStones||0) - lostStones);
this.activeThreat=null;
if (g.ui) g.ui.addLog(`💥 [Địa Linh Trụ Thất Thủ] Địch cướp mất ${lostStones}💎 chưa thu hoạch trước khi rút lui. Hãy nâng cấp Trận Pháp Hộ Địa & thả thêm Linh Thú giữ nhà!`,"warning");
this._syncSidebarAlertBadge();
return `Tổn thất -${lostStones}💎 chưa thu hoạch (các công trình vẫn được Địa Linh bảo toàn).`;
}
}

_syncSidebarAlertBadge() {
const badge=document.getElementById("bl-sidebar-alert-dot");
if (!badge) return;
badge.classList.toggle("hidden",!this.activeThreat);
}

toSaveData() {
return {
expansionTier:this.expansionTier||0,
totalExpansionsDone:this.totalExpansionsDone||0,
plots:this.plots.map(p=>p?{...p} :null),
formationLevel:this.formationLevel,
storedStones:Number((this.storedStones||0).toFixed(2)),
storedImmortalStones:Number((this.storedImmortalStones||0).toFixed(2)),
storedItems:{...this.storedItems},
defensesWon:this.defensesWon,
worldSeed:this.worldSeed,
discoveredSpecies:Array.isArray(this.discoveredSpecies)?[...this.discoveredSpecies] :[],
tamedWildlife:Array.isArray(this.tamedWildlife)?this.tamedWildlife.map(x=>({...x})) :[],
nextWildUid:this.nextWildUid||1
};
}

fromSaveData(data) {
this.reset();
if (!data||typeof data!=="object") return;
const maxTier=(D.PLOT_EXPANSION_TIERS?D.PLOT_EXPANSION_TIERS.length - 1 :0);
this.expansionTier=Math.max(0,Math.min(maxTier,Math.floor(Number(data.expansionTier)||0)));
this.totalExpansionsDone=Math.max(0,Math.floor(Number(data.totalExpansionsDone)||0));
const dims=this.getGridDims();
const expectedLen=dims.cols*dims.rows;
this.plots=new Array(expectedLen).fill(null);
if (Array.isArray(data.plots)) {
const copyLen=Math.min(expectedLen,data.plots.length);
for (let i=0;i<copyLen;i++) {
const p=data.plots[i];
if (!p||typeof p!=="object"|| !D.getBuildingType(p.typeId)) continue;
this.plots[i]={
typeId:p.typeId,
level:Math.max(1,Math.min(5,Math.floor(Number(p.level)||1))),
beastUid:p.beastUid||null
};
}
}
this.formationLevel=Math.max(1,Math.min(5,Math.floor(Number(data.formationLevel)||1)));
this.storedStones=Math.max(0,Number(data.storedStones)||0);
this.storedImmortalStones=Math.max(0,Number(data.storedImmortalStones)||0);
if (data.storedItems&&typeof data.storedItems==="object") {
this.storedItems={...data.storedItems};
}
this.defensesWon=Math.max(0,Math.floor(Number(data.defensesWon)||0));
this.worldSeed=(Number.isFinite(Number(data.worldSeed))&&Number(data.worldSeed)>0)?Math.floor(Number(data.worldSeed)) :Math.floor(100000 + Math.random()*900000000);
this.discoveredSpecies=Array.isArray(data.discoveredSpecies)?data.discoveredSpecies.filter(x=>typeof x==="string") :[];
if (Array.isArray(data.tamedWildlife)) {
this.tamedWildlife=data.tamedWildlife.filter(x=>x&&typeof x==="object"&&typeof x.speciesId==="string").map((x,i)=>({
uid:String(x.uid||`wild_ld_${i}`),
speciesId:x.speciesId,
name:String(x.name||x.speciesId),
level:Math.max(1,Math.min(10,Math.floor(Number(x.level)||1))),
exp:Math.max(0,Number(x.exp)||0),
assignedPlotIdx:(typeof x.assignedPlotIdx==="number"&&x.assignedPlotIdx>=0&&x.assignedPlotIdx<this.plots.length)?x.assignedPlotIdx :null
}));
}
if (Number.isFinite(Number(data.nextWildUid))) this.nextWildUid=Math.max(1,Math.floor(Number(data.nextWildUid)));
this._syncSidebarAlertBadge();
}
}

global.BlessedLandSystem=BlessedLandSystem;
})(window);

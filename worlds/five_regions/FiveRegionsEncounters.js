(function (global) {
"use strict";

// ==============================================================================
// FIVE REGIONS LIVING WORLD & DYNAMIC ENCOUNTERS (v88)
// - Procedural World Anomalies (Heavenly Meteorites, Immortal Inheritance Remnants, Spirit Springs)
// - Dynamic Roaming Cultivators (Demonic Rogue Cultivators, Escort Caravans, Righteous Patrols)
// - Open-World Gu Combat, Caravan Escort Ambush, Inheritance Trials & Regional Notoriety!
// ==============================================================================

const ANOMALY_CELL_PX=6800;

const REGIONAL_TITLES={
nam_cuong:{
demonic:["Huyết Sát Tán Tu","Bạch Cốt Ma Tu","Độc Lâm Tà Sư","Hắc Phong Đạo Tặc"],
caravan:["Thương Đội Thương Gia","Đội Buôn Trúc Sơn","Lữ Thương Nam Cương"],
patrol:["Tuần Tra Sứ Cổ Nguyệt","Hộ Pháp Bạch Gia","Đệ Tử Thương Gia Thành"]
},
tay_mac:{
demonic:["Sa Tặc Ma Tu","Xích Nham Tà Sư","Hỏa Hạt Đạo Nhân","Huyết Mạc Kiếp Phỉ"],
caravan:["Lạc Đà Thương Đội","Liên Minh Thương Đoàn","Đội Buôn Ốc Đảo"],
patrol:["Tuần Sa Vệ Sĩ","Hộ Pháp Phòng Gia","Chấp Pháp Tiêu Gia"]
},
trung_chau:{
demonic:["Ma Đạo Ám Sát Giả","Tà Tu Cổ Hồn","Hắc Liên Dị Sư","Phản Phái Tán Tu"],
caravan:["Thương Hội Thiên Hà","Đội Buôn Ngọc Thành","Lữ Thương Trung Châu"],
patrol:["Đệ Tử Linh Duyên Trai","Tuần Sứ Thiên Liên Phái","Hộ Pháp Chiến Tiên Tông"]
},
bac_nguyen:{
demonic:["Băng Nguyên Ma Tu","Lang Đạo Kiếp Phỉ","Huyết Phong Tà Sư","Bắc Cương Ác Tu"],
caravan:["Thương Đội Vương Đình","Đội Buôn Hoàng Kim","Lữ Thương Băng Nguyên"],
patrol:["Chiến Sĩ Hắc Gia","Tuần Kỵ Lưu Gia","Hộ Vệ Trường Sinh Thiên"]
},
dong_hai:{
demonic:["Hải Tặc Ma Tu","Huyết Lãng Tà Sư","Ám Uyên Đạo Nhân","Hải Khấu Cổ Sư"],
caravan:["Hải Thương Minh Châu","Thuyền Buôn Bích Ba","Thương Đội Vạn Đảo"],
patrol:["Tuần Hải Chấp Pháp","Hộ Vệ Long Cung","Sứ Giả Thanh Hải"]
}
};

function _hash2D(ix,iy,seed) {
let h=(Math.imul(ix | 0,374761393) + Math.imul(iy | 0,668265263) + Math.imul(seed | 0,1442695041)) | 0;
h=(h ^ (h >>> 13)) | 0;
h=Math.imul(h,1274126177);
h=(h ^ (h >>> 16)) >>> 0;
return h / 4294967296;
}

// Sức mạnh chuẩn từng Chuyển (1 -> 7 Chuyển) đồng bộ 100% với Bản Đồ Lịch Luyện (GameEngine._createStageEnemy)
const STAGE_EQUIVALENT_STATS={
1:{hp:125,  atk:16,   def:10,   spd:112, stones:42,   immStones:0, name:"Nhất Chuyển"},
2:{hp:245,  atk:29,   def:20,   spd:118, stones:92,   immStones:0, name:"Nhị Chuyển"},
3:{hp:460,  atk:51,   def:40,   spd:124, stones:185,  immStones:0, name:"Tam Chuyển"},
4:{hp:860,  atk:92,   def:76,   spd:130, stones:390,  immStones:0, name:"Tứ Chuyển"},
5:{hp:1620, atk:165,  def:145,  spd:136, stones:850,  immStones:0, name:"Ngũ Chuyển"},
6:{hp:7400, atk:1050, def:780,  spd:146, stones:2400, immStones:2, name:"Lục Chuyển Cổ Tiên"},
7:{hp:21000,atk:2850, def:2350, spd:156, stones:6200, immStones:6, name:"Thất Chuyển Cổ Tiên"}
};

// Tỷ lệ spawn Cổ Sư Ngũ Vực từ 1 -> 7 Chuyển (tổng 100%):
// Spawn nhiều nhất là 3 Chuyển (30%), càng lên chuyển cao tỷ lệ càng giảm mạnh (4C:15% -> 5C:8% -> 6C:3.8% -> 7C:1.2%)
const CULTIVATOR_RANK_WEIGHTS=[
{rank:1,weight:18.0},
{rank:2,weight:24.0},
{rank:3,weight:30.0},
{rank:4,weight:15.0},
{rank:5,weight:8.0},
{rank:6,weight:3.8},
{rank:7,weight:1.2}
];

function _rollCultivatorRank() {
let r=Math.random()*100;
for (let i=0;i<CULTIVATOR_RANK_WEIGHTS.length;i++) {
r -=CULTIVATOR_RANK_WEIGHTS[i].weight;
if (r<=0) return CULTIVATOR_RANK_WEIGHTS[i].rank;
}
return 3;
}

function _pickWildGuForRank(rank) {
const db=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const targetR=Math.max(1,Math.min(5,Number(rank)||1));
const pool=Object.values(db).filter(g=>g&&g.id&&(g.minRank||1)<=targetR&&(g.maxRank||5)>=targetR&&(g.defaultRank||1)<=5);
if (pool.length===0) return "phong_nhan_gu";
return pool[Math.floor(Math.random()*pool.length)].id;
}

class FiveRegionsEncounters {
constructor(explorer) {
this.ex=explorer;
this.roamers=[];
this.enemyProjectiles=[];
this.enemyTelegraphs=[];
this._anomalyCache=new Map();
this._spawnTimer=2.5;
this._springTick=0;
}

reset() {
this.roamers=[];
this.enemyProjectiles=[];
this.enemyTelegraphs=[];
this._anomalyCache.clear();
this._spawnTimer=2.2;
this._springTick=0;
}

// ============================================================================
// 1. INFINITE PROCEDURAL WORLD ANOMALIES (METEORITES, INHERITANCES, SPRINGS)
// ============================================================================
getAnomalyInCell(ax,ay) {
const key=`${ax}_${ay}`;
if (this._anomalyCache.has(key)) return this._anomalyCache.get(key);
const wg=this.ex&&this.ex.worldGen;
if (!wg) return null;

const sAnom=(wg.seed ^ 0x6f31a8d5) | 0;
const hRoll=_hash2D(ax,ay,sAnom);
const hKind=_hash2D(ax + 13,ay - 29,sAnom + 11);
const hOffX=_hash2D(ax - 37,ay + 19,sAnom + 23);
const hOffY=_hash2D(ax + 53,ay - 41,sAnom + 47);

let res=null;
if (hRoll<0.46) {
const margin=760;
const wx=Math.round(ax*ANOMALY_CELL_PX + margin + hOffX*(ANOMALY_CELL_PX - margin*2));
const wy=Math.round(ay*ANOMALY_CELL_PX + margin + hOffY*(ANOMALY_CELL_PX - margin*2));
const samp=wg.sampleTerrain(wx,wy);
// Keep anomalies on dry land and away from settlement centers
const nearSt=wg.getSettlementsNearRect(wx - 450,wy - 450,wx + 450,wy + 450);
const tooClose=nearSt.some(st=>Math.hypot(wx - st.x,wy - st.y)<st.radius + 160);
if (!samp.isWater&& !tooClose) {
const kind=hKind<0.42?"meteorite" :(hKind<0.76?"inheritance" :"spirit_spring");
const id=`anom_${wg.regionId}_${ax}_${ay}`;
const claimed=Boolean(this.ex.sys&&this.ex.sys.claimedAnomalies&&this.ex.sys.claimedAnomalies[id]);
const meta={
meteorite:{name:"☄️ Thiên Ngoại Thiên Thạch",color:"#ff9f43",accent:"#ffd700",radius:34},
inheritance:{name:"📜 Tàn Ảnh Truyền Thừa Cổ Tiên",color:"#ffd700",accent:"#c278ff",radius:30},
spirit_spring:{name:"🌀 Linh Mạch Tuyền Nhãn",color:"#4ce6ff",accent:"#7ef7c4",radius:44}
}[kind];
res={
id,ax,ay,x:wx,y:wy,kind,
name:meta.name,color:meta.color,accent:meta.accent,radius:meta.radius,
hp:260,maxHp:260,hitFlash:0,claimed
};
}
}
if (this._anomalyCache.size>160) {
const oldK=this._anomalyCache.keys().next().value;
this._anomalyCache.delete(oldK);
}
this._anomalyCache.set(key,res);
return res;
}

getAnomaliesNearRect(minX,minY,maxX,maxY) {
const pad=420;
const ax0=Math.floor((minX - pad)/ANOMALY_CELL_PX);
const ax1=Math.floor((maxX + pad)/ANOMALY_CELL_PX);
const ay0=Math.floor((minY - pad)/ANOMALY_CELL_PX);
const ay1=Math.floor((maxY + pad)/ANOMALY_CELL_PX);
const out=[];
const nAX=Math.max(0,Math.min(40,Math.floor(ax1 - ax0) + 1));
const nAY=Math.max(0,Math.min(40,Math.floor(ay1 - ay0) + 1));
for (let iy=0;iy<nAY;iy++) {
const ay=ay0 + iy;
for (let ix=0;ix<nAX;ix++) {
const a=this.getAnomalyInCell(ax0 + ix,ay);
if (a&& !a.claimed) out.push(a);
}
}
return out;
}

findNearestAnomaly(wx,wy) {
const cx=Math.floor(wx / ANOMALY_CELL_PX);
const cy=Math.floor(wy / ANOMALY_CELL_PX);
let best=null;let bestD=Infinity;
for (let r=0;r<=6;r++) {
for (let dy=-r;dy<=r;dy++) {
for (let dx=-r;dx<=r;dx++) {
if (r>0&&Math.abs(dx)<r&&Math.abs(dy)<r) continue;
const a=this.getAnomalyInCell(cx + dx,cy + dy);
if (!a||a.claimed) continue;
const d=Math.hypot(a.x - wx,a.y - wy);
if (d<bestD) {bestD=d;best=a;}
}
}
if (best) return best;
}
return best;
}

damageAnomaly(anom,rawDmg) {
if (!anom||anom.claimed||anom.kind!=="meteorite") return false;
anom.hp -=Math.max(24,Math.round(rawDmg));
anom.hitFlash=0.14;
const ex=this.ex;
if (anom.hp<=0) {
anom.claimed=true;
if (ex.sys&&typeof ex.sys.recordAnomalyClaimed==="function") {
ex.sys.recordAnomalyClaimed(anom);
}
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const rank=(ap&&ap.rank)?ap.rank :1;
const stones=Math.round((55 + rank*38)*(0.85 + Math.random()*0.35));
const orePool=["red_iron_ore","wind_essence_crystal","jade_bone","soul_crystal"];
const oreId=orePool[Math.floor(Math.random()*orePool.length)];
const itemMeta=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[oreId])||{icon:"💎",name:"Thiên Ngoại Tinh Thiết"};
if (pl) {
pl.primevalStones +=stones;
pl.addItem(oreId,2);
if (rank>=6&&Math.random()<0.45) pl.addItem("immortal_stone",1);
if (rank>=6&&Math.random()<0.45) pl.addItem("aperture_shard",1);
if (rank>=6&&Math.random()<0.18) pl.addItem("nine_heavens_fragment",1);
if (Math.random()<0.35) {
const _pElx=rank>=6?["immortal_marrow_elixir","blood_vitality_pill","tiger_strength_pill","iron_body_pill","wind_agility_pill"] :["blood_vitality_pill","tiger_strength_pill","iron_body_pill","wind_agility_pill"];
pl.addItem(_pElx[Math.floor(Math.random()*_pElx.length)],1);
}
if (typeof pl.addPathAttainmentExp==="function") pl.addPathAttainmentExp(pl.mainPath||"Luyện Đạo",14 + rank*4);
}
ex.aoeRings.push({x:anom.x,y:anom.y,r:16,maxR:140,color:"#ffd700",life:0.55,maxLife:0.55});
ex.floats.push({x:anom.x,y:anom.y - 34,text:`☄️ Phá Thiên Thạch! +${stones}💎 & 2x ${itemMeta.name}!`,color:"#ffd700",life:2.1,maxLife:2.1});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g&&g.ui) {
g.ui.addLog(`☄️ [Thiên Địa Dị Tượng] Đập vỡ 【Thiên Ngoại Thiên Thạch】 tại ${ex.regionCfg.name}, thu được +${stones.toLocaleString("vi-VN")}💎 và 2x ${itemMeta.icon} ${itemMeta.name}!`,"loot");
g.ui.updateHubTopbar();
}
}
return true;
}

// ============================================================================
// 2. DYNAMIC ROAMING CULTIVATORS (ROGUE, CARAVAN, PATROL)
// ============================================================================
_spawnRoamer(forceType=null,nearX=null,nearY=null,forcedRank=null) {
const ex=this.ex;
const wg=ex.worldGen;
const g=ex.sys&&ex.sys.game;
if (!wg|| !g|| !g.player) return null;

const notoriety=(ex.sys&&typeof ex.sys.getNotoriety==="function")?ex.sys.getNotoriety(ex.regionId) :0;

const baseX=(typeof nearX==="number")?nearX :ex.pl.x;
const baseY=(typeof nearY==="number")?nearY :ex.pl.y;
let sx=baseX;let sy=baseY;let foundDry=false;
for (let tries=0;tries<14;tries++) {
const a=Math.random()*Math.PI*2;
const d=(typeof nearX==="number")?(160 + Math.random()*160) :(620 + Math.random()*580);
const tx=Math.round(baseX + Math.cos(a)*d);
const ty=Math.round(baseY + Math.sin(a)*d);
if (wg.sampleTerrain(tx,ty).isWater) continue;
const nearSt=wg.getSettlementsNearRect(tx - 300,ty - 300,tx + 300,ty + 300);
if (nearSt.some(st=>Math.hypot(tx - st.x,ty - st.y)<st.radius + 80)) continue;
sx=tx;sy=ty;foundDry=true;break;
}
if (!foundDry) return null;

const cRank=(typeof forcedRank==="number"&&forcedRank>=1&&forcedRank<=7)
?Math.floor(forcedRank)
:_rollCultivatorRank();
const rankStats=STAGE_EQUIVALENT_STATS[cRank]||STAGE_EQUIVALENT_STATS[3];

const roll=Math.random();
const kind=forceType||(roll<0.44?"demonic" :(roll<0.76?"caravan" :"patrol"));
const titles=REGIONAL_TITLES[ex.regionId]||REGIONAL_TITLES.nam_cuong;
const titlePool=titles[kind]||titles.demonic;
const baseTitle=titlePool[Math.floor(Math.random()*titlePool.length)];
const title=cRank>=6?(kind==="demonic"?`Ma Tiên • ${baseTitle}` :(kind==="caravan"?`Tiên Thương • ${baseTitle}` :`Cổ Tiên • ${baseTitle}`)) :baseTitle;
const skinMap={
demonic:["u_hon","hong_lien","hac_lau_lan"],
caravan:["thuong_tam_tu","phuong_chinh"],
patrol:["phuong_chinh","bach_ngung_bang","phuong_cuu_ca"]
};
const sList=skinMap[kind]||skinMap.demonic;
const skinKey=sList[Math.floor(Math.random()*sList.length)];

// Chỉ số ngang chuẩn từng Chuyển trên Bản Đồ Lịch Luyện (±6% biến thiên nhẹ theo tính chất)
const variance=0.94 + Math.random()*0.12;
const hpRoleMult=kind==="patrol"?1.06 :(kind==="demonic"?1.00 :0.92);
const atkRoleMult=kind==="demonic"?1.05 :(kind==="patrol"?1.00 :0.92);
const defRoleMult=kind==="patrol"?1.06 :(kind==="demonic"?0.98 :0.94);
const maxHp=Math.max(80,Math.round(rankStats.hp*hpRoleMult*variance));
const atk=Math.max(10,Math.round(rankStats.atk*atkRoleMult*variance));
const def=Math.max(5,Math.round(rankStats.def*defRoleMult*variance));
const spd=kind==="caravan"?Math.round(rankStats.spd*0.62) :rankStats.spd;
const hostile=(kind==="demonic"&&notoriety>=15)||(kind==="patrol"&&notoriety>0);

const regionDefaultPaths={nam_cuong:"Mộc Đạo",tay_mac:"Viêm Đạo",trung_chau:"Kiếm Đạo",bac_nguyen:"Băng Đạo",dong_hai:"Thủy Đạo"};
const rPathPool=kind==="demonic"?["Huyết Đạo","Hồn Đạo","Độc Đạo","Ám Đạo"] :[regionDefaultPaths[ex.regionId]||"Lực Đạo","Kim Đạo","Phong Đạo","Quang Đạo"];
const daoPath=rPathPool[Math.floor(Math.random()*rPathPool.length)];
const rankTag=cRank>=6?`[${cRank}C Tiên]` :`[${cRank}C]`;
const roamer={
id:`roam_${Date.now()}_${Math.floor(Math.random()*9999)}`,
kind,
daoPath,
rankName:rankStats.name,
name:`${kind==="demonic"?"😈" :(kind==="caravan"?"🐪" :"⚔️")} ${rankTag} ${title} (${daoPath})`,
rank:cRank,
skinKey,
x:sx,y:sy,homeX:sx,homeY:sy,
vx:0,vy:0,spd,
r:cRank>=6?18 :16,
hp:maxHp,maxHp,atk,def,
hostile,
escortActive:false,
isEscortTarget:false,
atkCd:1.2,
telegraphCd:4.5,
moveTimer:1.5,
hitFlash:0,
facing:"down"
};
this.roamers.push(roamer);
return roamer;
}

damageRoamer(rm,rawDmg,attackPath=null,ignoreFlatDef=false,suppressFloat=false) {
if (!rm||rm.hp<=0) return 0;
// Hitting any neutral/friendly roamer immediately turns them hostile!
if (!rm.hostile) {
rm.hostile=true;
this.ex.floats.push({x:rm.x,y:rm.y - 34,text:`⚔️ ${rm.name} nổi giận khai chiến!`,color:"#ff6b6b",life:1.4,maxLife:1.4});
if (rm.kind==="caravan"||rm.kind==="patrol") {
if (this.ex.sys&&typeof this.ex.sys.addNotoriety==="function") {
this.ex.sys.addNotoriety(this.ex.regionId,15);
}
}
}
const M=global.VanCoDaoMatrix;
const cMatch=(M&&attackPath)?M.evaluateCounterMatchup(attackPath,rm,this.ex.sys&&this.ex.sys.game&&this.ex.sys.game.player) :{relation:"neutral",multiplier:1.0};
const preDef=Math.max(1,rawDmg*cMatch.multiplier);
const minPen=Math.max(1,Math.round(preDef*0.20));
const dmg=ignoreFlatDef
?Math.max(1,Math.round(preDef))
:Math.max(minPen,Math.round(preDef - (rm.def||0)*0.72));
if (cMatch.relation==="counter") {
this.ex.floats.push({x:rm.x,y:rm.y - 42,text:cMatch.label,color:"#00e5ff",life:1.1,maxLife:1.1});
}
rm.hp=Math.max(0,rm.hp - dmg);
rm.hitFlash=0.14;
if (!suppressFloat) {
this.ex.floats.push({x:rm.x + (Math.random() - 0.5)*16,y:rm.y - 26,text:`-${dmg}`,color:"#ffd700",life:0.85,maxLife:0.85});
}
if (rm.hp<=0) {
this._onRoamerDefeated(rm);
}
return dmg;
}

_onRoamerDefeated(rm) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const gs=g&&g.guSystem;
const rank=Math.max(1,Math.min(7,Number(rm.rank)||1));
const rSt=STAGE_EQUIVALENT_STATS[rank]||STAGE_EQUIVALENT_STATS[3];

ex.aoeRings.push({x:rm.x,y:rm.y,r:14,maxR:rank>=6?125 :95,color:rank>=6?"#7ef7f0" :"#ffd700",life:0.45,maxLife:0.45});
const stones=Math.round(rSt.stones*(rm.kind==="caravan"?1.45 :1.0));
const immGain=rSt.immStones||0;
if (pl) {
pl.primevalStones +=stones;
if (immGain>0) pl.addItem("immortal_stone",immGain);
}
if (ex.sys&&typeof ex.sys.recordBrawlWin==="function") ex.sys.recordBrawlWin();

let extraNote=immGain>0?` + 🌟 ${immGain} Tiên Thạch` :"";
if (rm.kind==="demonic") {
if (g&&g.questManager) g.questManager.addReputation(ex.regionId,12);
if (gs&&Math.random()<0.65) {
const wGuId=_pickWildGuForRank(rank);
const inst=gs.addGuToStorage(wGuId,{rank:Math.min(5,rank),isRefined:false,refinementProgress:0});
if (inst) extraNote=` + 🪲 ${inst.name} (Hoang Dã)`;
}
} else if (rm.kind==="caravan"||rm.kind==="patrol") {
if (ex.sys&&typeof ex.sys.addNotoriety==="function") ex.sys.addNotoriety(ex.regionId,20);
if (gs&&Math.random()<0.55) {
const wGuId=_pickWildGuForRank(rank);
const inst=gs.addGuToStorage(wGuId,{rank:Math.min(5,rank),isRefined:false,refinementProgress:0});
if (inst) extraNote=` + 🪲 ${inst.name}`;
}
}

if (pl&&Math.random()<0.30) {
const _rElx=["blood_vitality_pill","tiger_strength_pill","iron_body_pill","wind_agility_pill"];
const _pickE=_rElx[Math.floor(Math.random()*_rElx.length)];
pl.addItem(_pickE,1);
const _eM=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[_pickE])||{icon:"💊",name:"Đan Luyện Thể"};
extraNote +=` + ${_eM.icon} ${_eM.name}`;
}
if (g&&g.aperture&&g.aperture.isImmortal&&pl&&Math.random()<0.42) {
pl.addItem("aperture_shard",1);
extraNote +=" + 🌌 Mảnh Vỡ Tiên Khiếu";
}
ex.floats.push({x:rm.x,y:rm.y - 38,text:`🏆 Hạ ${rm.name}! +${stones}💎${extraNote}`,color:"#7ef7c4",life:2.0,maxLife:2.0});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (g&&g.ui) {
g.ui.addLog(`⚔️ [Đấu Pháp Ngũ Vực] Đánh bại ${rm.name} tại ${ex.regionCfg.name}, thu được +${stones.toLocaleString("vi-VN")}💎${extraNote}!`,"loot");
g.ui.updateHubTopbar();
}

// Check if an active Caravan Escort ambush just finished!
const idx=this.roamers.indexOf(rm);
if (idx>=0) this.roamers.splice(idx,1);
const escortOwner=this.roamers.find(x=>x.kind==="caravan"&&x.escortActive);
if (escortOwner) {
const remainingRaiders=this.roamers.filter(x=>x.hostile&&x.kind==="demonic");
if (remainingRaiders.length===0) {
escortOwner.escortActive=false;
const bonusStones=Math.round(75 + rank*45);
if (pl) {
pl.primevalStones +=bonusStones;
pl.addItem("spirit_herb",2);
}
if (g&&g.questManager) g.questManager.addReputation(ex.regionId,25);
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 44,text:`🛡️ Hộ Tống Thành Công! +${bonusStones}💎 & +25 Danh Vọng!`,color:"#ffd700",life:2.2,maxLife:2.2});
if (g&&g.ui) {
g.ui.addLog(`🛡️ [Hộ Tống Thương Đội] Bảo vệ an toàn ${escortOwner.name}! Thưởng +${bonusStones.toLocaleString("vi-VN")}💎, 2x Linh Thảo & +25 Danh Vọng ${ex.regionCfg.name}!`,"loot");
g.ui.updateHubTopbar();
}
}
}
}

// ============================================================================
// 3. INTERACTIVE MODALS FOR ROAMERS & INHERITANCE ANOMALIES
// ============================================================================
interactWithTarget(target) {
if (!target) return false;
if (target.kind==="inheritance") {
this._openInheritanceModal(target);
return true;
}
if (target.kind==="demonic"||target.kind==="caravan"||target.kind==="patrol") {
this._openRoamerModal(target);
return true;
}
return false;
}

_openInheritanceModal(anom) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap) return;

let modal=document.getElementById("fr-encounter-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-encounter-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="296";
modal.innerHTML=`
<div class="modal-window" style="max-width:540px;width:94vw;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-em-title" style="margin:0;font-size:16px;color:#ffd700;">📜 Kỳ Ngộ</h2>
<button id="fr-em-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-em-body" class="modal-body" style="max-height:76dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-em-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

modal.querySelector("#fr-em-title").textContent=`📜 Tàn Ảnh Truyền Thừa Cổ Tiên (${ex.regionCfg.name})`;
const body=modal.querySelector("#fr-em-body");
body.innerHTML=`
<p class="sim-desc">Một luồng tàn niệm Cổ Tiên lưu lại giữa ${ex.regionCfg.name} đang tỏa ánh kim quang. Hãy chọn tâm pháp cảm ngộ để tiếp nhận truyền thừa:</p>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
<button id="fr-inh-1" class="btn-primary" style="text-align:left;padding:10px 12px;">📜 <strong>Lĩnh Ngộ Cổ Phương:</strong> Thu nhận 1x Cổ Phương Tàn Quyển + Lĩnh Ngộ Luyện Đạo</button>
<button id="fr-inh-2" class="btn-accent" style="text-align:left;padding:10px 12px;">☯️ <strong>Hấp Thu Nhân Khí:</strong> Cộng hưởng thiên địa nhận +12 Nhân Khí &amp; +35 Lĩnh Ngộ Lưu Phái</button>
<button id="fr-inh-3" class="btn-secondary" style="text-align:left;padding:10px 12px;">💎 <strong>Khai Mở Bảo Tàng:</strong> Thu lấy túi di sản Nguyên Thạch &amp; Đãng Hồn Thạch</button>
${(ap&&ap.isImmortal)?`<button id="fr-inh-4" class="btn-primary" style="text-align:left;padding:10px 12px;border-color:#c278ff;color:#e0aaff;">🌌 <strong>Thôn Tính Mảnh Tiên Khiếu:</strong> Mở rộng ngay +${(450 + Math.max(0,(ap.rank||6) - 6)*320).toLocaleString("vi-VN")} mẫu Phúc Địa &amp; nhận 1x 🌌 Mảnh Vỡ Tiên Khiếu!</button>` :""}
</div>`;

const claim=(mode)=>{
if (anom.claimed) {modal.classList.add("hidden");return;}
anom.claimed=true;
if (ex.sys&&typeof ex.sys.recordAnomalyClaimed==="function") ex.sys.recordAnomalyClaimed(anom);
const rank=(ap&&ap.rank)?ap.rank :1;
let msg="";
if (mode===1) {
pl.addItem("remnant_recipe",1);
if (typeof pl.addPathAttainmentExp==="function") pl.addPathAttainmentExp("Luyện Đạo",28 + rank*6);
msg="📜 Nhận 1x Cổ Phương Tàn Quyển & +Lĩnh Ngộ Luyện Đạo!";
} else if (mode===2) {
ap.humanQi +=12;
if (typeof pl.addPathAttainmentExp==="function") pl.addPathAttainmentExp(pl.mainPath||"Lực Đạo",35 + rank*8);
msg="☯️ Nhận +12 Nhân Khí & +Lĩnh Ngộ Lưu Phái!";
} else if (mode===4&&ap&&ap.isImmortal&&ap.immortalAperture) {
const acGain=450 + Math.max(0,(ap.rank||6) - 6)*320;
ap.immortalAperture.spaceAcres=(ap.immortalAperture.spaceAcres||2500) + acGain;
pl.addItem("aperture_shard",1);
pl.addDaoMarks(pl.mainPath||"Không Gian Đạo",120);
msg=`🌌 Thôn tính mảnh truyền thừa! +${acGain.toLocaleString("vi-VN")} mẫu Phúc Địa & 1x 🌌 Mảnh Vỡ Tiên Khiếu!`;
} else {
const stGain=Math.round(85 + rank*45);
pl.primevalStones +=stGain;
pl.addItem("soul_crystal",1);
msg=`💎 Nhận +${stGain} Nguyên Thạch & 1x Đãng Hồn Thạch!`;
}
ex.aoeRings.push({x:anom.x,y:anom.y,r:16,maxR:135,color:"#ffd700",life:0.55,maxLife:0.55});
ex.floats.push({x:anom.x,y:anom.y - 34,text:msg,color:"#ffd700",life:2.0,maxLife:2.0});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
if (g&&g.ui) {g.ui.addLog(`📜 [Truyền Thừa Cổ Tiên] ${msg}`,"loot");g.ui.updateHubTopbar();}
modal.classList.add("hidden");
};
body.querySelector("#fr-inh-1").addEventListener("click",()=>claim(1));
body.querySelector("#fr-inh-2").addEventListener("click",()=>claim(2));
body.querySelector("#fr-inh-3").addEventListener("click",()=>claim(3));
const b4=body.querySelector("#fr-inh-4");if (b4) b4.addEventListener("click",()=>claim(4));
modal.classList.remove("hidden");
}

_openRoamerModal(rm) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap) return;

let modal=document.getElementById("fr-encounter-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-encounter-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="296";
modal.innerHTML=`
<div class="modal-window" style="max-width:540px;width:94vw;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-em-title" style="margin:0;font-size:16px;color:#ffd700;">🤝 Gặp Gỡ Cổ Sư</h2>
<button id="fr-em-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-em-body" class="modal-body" style="max-height:76dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-em-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

modal.querySelector("#fr-em-title").textContent=`${rm.name} (${rm.rankName||`${rm.rank} Chuyển`} • ${ex.regionCfg.name})`;
const body=modal.querySelector("#fr-em-body");
const statBanner=`<div class="sim-box" style="border-color:${rm.rank>=6?"#7ef7f0" :"#b89758"};margin-bottom:8px;padding:7px 10px;font-size:12px;">
<strong>${rm.rank>=6?"🌟 Cổ Tiên" :"☯️ Cổ Sư"} ${rm.rankName||`${rm.rank} Chuyển`}</strong> • Lưu phái: <strong style="color:#ffd700;">${rm.daoPath}</strong><br>
❤️ Sinh Mệnh: <strong>${Math.ceil(rm.hp).toLocaleString("vi-VN")}/${Math.ceil(rm.maxHp).toLocaleString("vi-VN")}</strong> • ⚔️ Công: <strong>${rm.atk.toLocaleString("vi-VN")}</strong> • 🛡️ Thủ: <strong>${(rm.def||0).toLocaleString("vi-VN")}</strong>
</div>`;

if (rm.kind==="demonic") {
const toll=Math.max(15,rm.rank*18);
body.innerHTML=`
${statBanner}<p class="sim-desc">Tên Ma Đạo Tán Tu này đang lùng sục cổ tài hoang dã, ánh mắt đầy sát ý nhìn chằm chằm vào túi hành trang của ngươi!</p>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
<button id="fr-rm-fight" class="btn-danger" style="padding:10px;">⚔️ Khai Chiến Đoạt Cổ (Hạ gục đoạt Cổ Trùng hoang dã &amp; +12 Danh Vọng)</button>
<button id="fr-rm-pay" class="btn-secondary" style="padding:10px;" ${pl.primevalStones<toll?"disabled" :""}>💰 Nộp ${toll}💎 Lộ Phí Mua Bình An</button>
</div>`;
body.querySelector("#fr-rm-fight").addEventListener("click",()=>{
rm.hostile=true;
modal.classList.add("hidden");
ex.floats.push({x:rm.x,y:rm.y - 34,text:"⚔️ ĐẤU PHÁP BẮT ĐẦU!","#color":"#ff5252",color:"#ff5252",life:1.4,maxLife:1.4});
});
body.querySelector("#fr-rm-pay").addEventListener("click",()=>{
if (pl.primevalStones<toll) return;
pl.primevalStones -=toll;
const idx=this.roamers.indexOf(rm);if (idx>=0) this.roamers.splice(idx,1);
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 34,text:`💰 Đã nộp ${toll}💎 lộ phí!`,color:"#7ef7c4",life:1.3,maxLife:1.3});
if (g&&g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
} else if (rm.kind==="caravan") {
body.innerHTML=`
${statBanner}<p class="sim-desc">Thương đội ${ex.regionCfg.name} đang vận chuyển hàng hóa qua vùng hoang dã. Ngươi muốn hành xử theo Chính Đạo hay Ma Đạo?</p>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
<button id="fr-rm-escort" class="btn-primary" style="padding:10px;" ${rm.escortActive?"disabled" :""}>🛡️ Hộ Tống Thương Đội (Diệt 2 Ma Tu phục kích → +25 Danh Vọng &amp; Thưởng Lớn)</button>
<button id="fr-rm-trade" class="btn-accent" style="padding:10px;">⚖️ Mua Nhanh 2x Linh Thảo + 1x Nhân Sâm Trăm Năm (45💎)</button>
<button id="fr-rm-rob" class="btn-danger" style="padding:10px;">😈 Tập Kích Cướp Thương Đội (Đoạt nhiều Nguyên Thạch &amp; Cổ, +25 Truy Nã)</button>
</div>`;
body.querySelector("#fr-rm-escort").addEventListener("click",()=>{
rm.escortActive=true;
this._spawnRoamer("demonic",rm.x + 180,rm.y - 120,rm.rank);
this._spawnRoamer("demonic",rm.x - 180,rm.y + 120,rm.rank);
this.roamers.forEach(x=>{if (x.kind==="demonic") x.hostile=true;});
modal.classList.add("hidden");
ex.floats.push({x:rm.x,y:rm.y - 38,text:"🚨 Ma Tu tập kích thương đội! Hãy tiêu diệt chúng!",color:"#ffd700",life:1.8,maxLife:1.8});
});
body.querySelector("#fr-rm-trade").addEventListener("click",()=>{
if (pl.primevalStones<45) {ex.floats.push({x:ex.pl.x,y:ex.pl.y - 34,text:"Không đủ 45💎!",color:"#ff6b6b",life:1.2,maxLife:1.2});return;}
pl.primevalStones -=45;
pl.addItem("spirit_herb",2);
pl.addItem("hundred_year_ginseng",1);
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 34,text:"⚖️ Mua thành công gói hành thương (-45💎)!",color:"#7ef7c4",life:1.4,maxLife:1.4});
if (g&&g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
body.querySelector("#fr-rm-rob").addEventListener("click",()=>{
rm.hostile=true;
if (ex.sys&&typeof ex.sys.addNotoriety==="function") ex.sys.addNotoriety(ex.regionId,25);
modal.classList.add("hidden");
ex.floats.push({x:rm.x,y:rm.y - 38,text:"😈 Tập kích thương đội! (+25 Truy Nã)",color:"#ff5252",life:1.6,maxLife:1.6});
});
} else {
// Righteous Patrol Envoy
body.innerHTML=`
${statBanner}<p class="sim-desc">Chấp pháp tuần tra sứ của ${ex.regionCfg.name} chắp tay hành lễ: <em>"Đạo hữu du ngoạn vất vả, có cần chỉ điểm kỳ ngộ quanh đây không?"</em></p>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
<button id="fr-rm-guide" class="btn-primary" style="padding:10px;">🧭 Xin Chỉ Điểm Thiên Địa Dị Tượng Gần Nhất + Nhận 1x Linh Thảo</button>
<button id="fr-rm-spar" class="btn-accent" style="padding:10px;">⚔️ Luận Võ Cắt Nghĩa (Đấu Pháp Giao Hữu)</button>
</div>`;
body.querySelector("#fr-rm-guide").addEventListener("click",()=>{
pl.addItem("spirit_herb",1);
const anom=this.findNearestAnomaly(ex.pl.x,ex.pl.y);
if (anom) {
ex._compassTarget={x:anom.x,y:anom.y,name:anom.name,id:anom.id};
const dm=Math.round(Math.hypot(anom.x - ex.pl.x,anom.y - ex.pl.y)/16);
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 38,text:`🧭 La Bàn chỉ tới ${anom.name} (${dm}m) + 1x Linh Thảo!`,color:"#7ef7c4",life:2.0,maxLife:2.0});
} else {
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 34,text:"🌿 Nhận 1x Linh Thảo!",color:"#7ef7c4",life:1.4,maxLife:1.4});
}
if (g&&g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
body.querySelector("#fr-rm-spar").addEventListener("click",()=>{
rm.hostile=true;
modal.classList.add("hidden");
ex.floats.push({x:rm.x,y:rm.y - 34,text:"⚔️ Luận Võ Đấu Pháp Bắt Đầu!",color:"#ffd700",life:1.4,maxLife:1.4});
});
}
modal.classList.remove("hidden");
}

// ============================================================================
// 4. REAL-TIME UPDATE & RENDERING FOR ANOMALIES, ROAMERS & ENEMY ATTACKS
// ============================================================================
update(dt) {
const ex=this.ex;
const pl=ex.pl;
const g=ex.sys&&ex.sys.game;
const plObj=g&&g.player;
const ap=g&&g.aperture;

// 1. Spirit Spring Vortex passive healing & essence regen when standing nearby!
this._springTick +=dt;
const nearAnoms=this.getAnomaliesNearRect(pl.x - 160,pl.y - 160,pl.x + 160,pl.y + 160);
for (const an of nearAnoms) {
if (an.hitFlash>0) an.hitFlash=Math.max(0,an.hitFlash - dt);
if (an.kind==="spirit_spring"&&Math.hypot(pl.x - an.x,pl.y - an.y)<=an.radius + 35) {
ex.speedBuffTimer=Math.max(ex.speedBuffTimer,3.0);
if (this._springTick>=0.5) {
this._springTick=0;
if (plObj&&plObj.hp<plObj.maxHp) plObj.heal(Math.max(4,Math.round(plObj.maxHp*0.04)));
if (ap&& !ap.isImmortal&&ap.aptitude) {
ap.currentEssence=Math.min(ap.aptitude.maxSeaPercent,(ap.currentEssence||0) + 4.5);
}
ex.aoeRings.push({x:an.x,y:an.y,r:10,maxR:an.radius + 16,color:"#7ef7c4",life:0.45,maxLife:0.45});
}
}
}

// 2. Spawn / Despawn Dynamic Roaming Cultivators
this._spawnTimer -=dt;
if (this._spawnTimer<=0) {
this._spawnTimer=6.5 + Math.random()*5.5;
if (this.roamers.length<3) {
this._spawnRoamer();
}
}

const notoriety=(ex.sys&&typeof ex.sys.getNotoriety==="function")?ex.sys.getNotoriety(ex.regionId) :0;
for (let i=this.roamers.length - 1;i>=0;i--) {
const rm=this.roamers[i];
if (rm.hitFlash>0) rm.hitFlash=Math.max(0,rm.hitFlash - dt);
const dist=Math.hypot(pl.x - rm.x,pl.y - rm.y);
if (dist>2800&& !rm.escortActive) {
this.roamers.splice(i,1);
continue;
}

if (rm.kind==="patrol"&&notoriety>0&&dist<340) rm.hostile=true;
const _pRankNow=(ap&&ap.rank)?ap.rank :1;
if (rm.kind==="demonic"&&dist<185&&(rm.rank<=_pRankNow + 1||notoriety>=15)) rm.hostile=true;

if (rm.hostile) {
// Real-time Cultivator Duel AI!
const ang=Math.atan2(pl.y - rm.y,pl.x - rm.x);
rm.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(Math.cos(ang),Math.sin(ang),rm.facing) :"down";
rm.walkPhase=(rm.walkPhase||0) + dt*9.2;
const prefD=210;
if (dist>prefD + 40) {
rm.x +=Math.cos(ang)*rm.spd*dt;rm.y +=Math.sin(ang)*rm.spd*dt;
} else if (dist<prefD - 45) {
rm.x -=Math.cos(ang)*rm.spd*0.75*dt;rm.y -=Math.sin(ang)*rm.spd*0.75*dt;
} else {
const strafe=ang + Math.PI*0.5;
rm.x +=Math.cos(strafe)*rm.spd*0.65*dt;rm.y +=Math.sin(strafe)*rm.spd*0.65*dt;
}
rm.atkCd -=dt;
if (rm.atkCd<=0&&dist<540) {
rm.atkCd=1.35 + Math.random()*0.45;
const col=rm.kind==="demonic"?"#ff4d4d" :(rm.kind==="patrol"?"#7ef7f0" :"#ffd700");
this.enemyProjectiles.push({
x:rm.x + Math.cos(ang)*16,y:rm.y + Math.sin(ang)*16,
vx:Math.cos(ang)*370,vy:Math.sin(ang)*370,
r:rm.rank>=6?13 :10,dmg:rm.atk,rank:rm.rank,attackerRef:rm,color:col,life:1.45,maxLife:1.45
});
}
rm.telegraphCd -=dt;
if (rm.telegraphCd<=0&&dist<420) {
rm.telegraphCd=5.2;
this.enemyTelegraphs.push({
x:pl.x,y:pl.y,radius:rm.rank>=6?105 :86,dmg:Math.round(rm.atk*1.45),
rank:rm.rank,attackerRef:rm,
timer:0.85,maxTimer:0.85,color:rm.kind==="demonic"?"#ff5252" :"#ffd700"
});
}
} else {
// Peaceful roaming patrol
rm.moveTimer -=dt;
if (rm.moveTimer<=0) {
rm.moveTimer=2.2 + Math.random()*2.8;
const a=Math.random()*Math.PI*2;
rm.vx=Math.cos(a)*rm.spd*0.42*(Math.random()<0.35?0 :1);
rm.vy=Math.sin(a)*rm.spd*0.42*(Math.random()<0.35?0 :1);
}
const nx=rm.x + rm.vx*dt;const ny=rm.y + rm.vy*dt;
if (!ex._isWaterAtWorld(nx,ny)) {rm.x=nx;rm.y=ny;}
else {rm.vx= -rm.vx;rm.vy= -rm.vy;}
if (Math.hypot(rm.x - rm.homeX,rm.y - rm.homeY)>340) {
rm.vx=(rm.homeX - rm.x)*0.35;rm.vy=(rm.homeY - rm.y)*0.35;
}
}
}

// 3. Update Enemy Projectiles & Telegraphed AoEs
for (let i=this.enemyProjectiles.length - 1;i>=0;i--) {
const ep=this.enemyProjectiles[i];
ep.x +=ep.vx*dt;ep.y +=ep.vy*dt;ep.life -=dt;
if (ep.life<=0) {this.enemyProjectiles.splice(i,1);continue;}
if (pl.z<18&&Math.hypot(ep.x - pl.x,ep.y - pl.y)<=pl.r + ep.r) {
this.enemyProjectiles.splice(i,1);
this._hurtPlayerInOpenWorld(ep.dmg,ep.rank||null,ep.attackerRef||null);
}
}
for (let i=this.enemyTelegraphs.length - 1;i>=0;i--) {
const tg=this.enemyTelegraphs[i];
tg.timer -=dt;
if (tg.timer<=0) {
this.enemyTelegraphs.splice(i,1);
ex.aoeRings.push({x:tg.x,y:tg.y,r:14,maxR:tg.radius,color:tg.color,life:0.38,maxLife:0.38});
if (pl.z<22&&Math.hypot(pl.x - tg.x,pl.y - tg.y)<=tg.radius + pl.r) {
this._hurtPlayerInOpenWorld(tg.dmg,tg.rank||null,tg.attackerRef||null);
}
}
}
}

_hurtPlayerInOpenWorld(rawDmg,attackerRank=null,attackerRef=null) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const plObj=g&&g.player;
if (!plObj) return;
const srcLabel=(attackerRef&&attackerRef.name)?attackerRef.name :"Cổ Sư Ngũ Vực";
if (g.guHouse&&g.guHouse.isBoarded&&g.guHouse.shieldHp>0) {
const abs=g.guHouse.absorbIncomingDamage(rawDmg,srcLabel);
if (abs.remaining<=0) {
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 32,text:`🛡️ Cổ Ốc đỡ -${abs.absorbed}`,color:"#7ef7f0",life:0.9,maxLife:0.9});
return;
}
rawDmg=abs.remaining;
}
const dmgRes=plObj.takeDamage(rawDmg,srcLabel,attackerRank,attackerRef);
const taken=(dmgRes&&typeof dmgRes.damageTaken==="number")?dmgRes.damageTaken :rawDmg;
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 30,text:`💥 -${Math.round(taken)} HP`,color:"#ff5252",life:0.95,maxLife:0.95});
if (global.vanCoSfx) global.vanCoSfx.play("hit");

if (plObj.hp<=0) {
this.enemyProjectiles=[];
this.enemyTelegraphs=[];
const regName=(ex.regionCfg&&ex.regionCfg.name)?`Ngũ Vực — ${ex.regionCfg.name}` :"Ngũ Vực Khám Phá";
if (g&& !g._deathModalActive&&typeof g.handlePlayerDeath==="function") {
g.handlePlayerDeath(regName,{context:"five_regions",explorer:ex});
}
}
}

renderWorldLayer(ctx,camX,camY,viewW,viewH,t,ox=0,oy=0) {
const ex=this.ex;
// 1. Render Visible World Anomalies
const anoms=this.getAnomaliesNearRect(camX,camY,camX + viewW,camY + viewH);
for (const an of anoms) {
ctx.save();
ctx.translate(an.x - ox,an.y - oy);
if (an.kind==="spirit_spring") {
// Swirling jade-cyan spirit vortex
const g=ctx.createRadialGradient(0,0,4,0,0,an.radius);
g.addColorStop(0,"rgba(126,247,240,0.65)");g.addColorStop(0.6,"rgba(76,230,255,0.25)");g.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,an.radius,0,Math.PI*2);ctx.fill();
ctx.rotate(t*2.4);
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=2.2;
for (let k=0;k<3;k++) {const a=(k*Math.PI*2)/3;ctx.beginPath();ctx.arc(0,0,an.radius*0.62,a,a + 1.2);ctx.stroke();}
ctx.rotate(-t*2.4);
} else if (an.kind==="meteorite") {
// Cratered Star-Iron Meteorite with HP bar
const sh=an.hitFlash>0?(Math.random() - 0.5)*5 :0;
ctx.fillStyle="rgba(255,140,40,0.28)";ctx.beginPath();ctx.ellipse(0,6,38,18,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#3b261d";ctx.strokeStyle="#ff9f43";ctx.lineWidth=2.0;
ctx.beginPath();ctx.moveTo(-24 + sh,8);ctx.lineTo(-18 + sh,-18);ctx.lineTo(0 + sh,-28);ctx.lineTo(20 + sh,-16);ctx.lineTo(24 + sh,8);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(-8 + sh,-20);ctx.lineTo(2 + sh,-6);ctx.lineTo(12 + sh,-14);ctx.stroke();
const hpPct=Math.max(0,an.hp / an.maxHp);
ctx.fillStyle="#080c14";ctx.fillRect(-26,-38,52,5);
ctx.fillStyle="#ff9f43";ctx.fillRect(-26,-38,52*hpPct,5);
} else {
// Floating Golden Immortal Inheritance Projection
const bob=Math.sin(t*3.2)*5;
const g=ctx.createRadialGradient(0,-16 + bob,3,0,-16 + bob,32);
g.addColorStop(0,"rgba(255,215,0,0.58)");g.addColorStop(1,"rgba(194,120,255,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-16 + bob,32,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(0,-34 + bob);ctx.lineTo(12,-16 + bob);ctx.lineTo(0,2 + bob);ctx.lineTo(-12,-16 + bob);ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.font="bold 10.5px Georgia";ctx.textAlign="center";ctx.fillStyle=an.accent;
ctx.fillText(an.name,0,an.kind==="spirit_spring"? -an.radius - 6 : -45);
ctx.restore();
}

// 2. Render Roaming Cultivators
const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
for (const rm of this.roamers) {
if (rm.x<camX - 60||rm.x>camX + viewW + 60||rm.y<camY - 60||rm.y>camY + viewH + 60) continue;
ctx.save();ctx.translate(rm.x - ox,rm.y - oy);
ctx.fillStyle="rgba(0,0,0,0.38)";ctx.beginPath();ctx.ellipse(0,13,12,4.5,0,0,Math.PI*2);ctx.fill();
if (rm.rank>=6) {
ctx.strokeStyle=rm.rank>=7?"#ffd700" :"#7ef7f0";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,12,21,8,0,0,Math.PI*2);ctx.stroke();
}
if (rm.hostile) {
ctx.strokeStyle="#ff5252";ctx.lineWidth=1.8;
ctx.beginPath();ctx.ellipse(0,12,17,6.5,0,0,Math.PI*2);ctx.stroke();
}
if (global.CharacterArtRenderer) {
ctx.scale(1.1,1.1);
const _eDet=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
if (_eDet<=2&&typeof global.CharacterArtRenderer.drawCharacterCached==="function") {
global.CharacterArtRenderer.drawCharacterCached(ctx,skins[rm.skinKey]||skins.phuong_nguyen,{facing:rm.facing,isMoving:true});
} else {
global.CharacterArtRenderer.drawCharacter(ctx,skins[rm.skinKey]||skins.phuong_nguyen,{bobY:0,walkPhase:rm.walkPhase||(t*3.2),facing:rm.facing,isMoving:true});
}
}
ctx.restore();

// HP Bar & Nameplate above roamer
ctx.save();ctx.translate(rm.x - ox,rm.y - oy);
if (rm.hostile||rm.hp<rm.maxHp) {
const hpPct=Math.max(0,rm.hp / Math.max(1,rm.maxHp));
ctx.fillStyle="#070a10";ctx.fillRect(-24,-34,48,4.5);
ctx.fillStyle=rm.hostile?"#ff4d4d" :"#5cc995";ctx.fillRect(-24,-34,48*hpPct,4.5);
}
ctx.font="bold 10px Georgia";ctx.textAlign="center";
ctx.fillStyle=rm.rank>=7?"#ffd700" :(rm.rank===6?"#7ef7f0" :(rm.hostile?"#ff8a8a" :(rm.kind==="caravan"?"#ffd700" :"#7ef7c4")));
ctx.fillText(rm.name,0,-40);
ctx.restore();
}

// 3. Render Enemy Telegraphs & Dao Projectiles
for (const tg of this.enemyTelegraphs) {
const pct=1 - (tg.timer / tg.maxTimer);
ctx.save();
ctx.fillStyle="rgba(255,65,65,0.18)";ctx.beginPath();ctx.arc(tg.x - ox,tg.y - oy,tg.radius,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=tg.color;ctx.lineWidth=2.0;ctx.stroke();
ctx.fillStyle="rgba(255,95,65,0.32)";ctx.beginPath();ctx.arc(tg.x - ox,tg.y - oy,tg.radius*pct,0,Math.PI*2);ctx.fill();
ctx.restore();
}
for (const ep of this.enemyProjectiles) {
ctx.save();
ctx.fillStyle=ep.color;ctx.beginPath();ctx.arc(ep.x - ox,ep.y - oy,ep.r,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;ctx.stroke();
ctx.restore();
}
}
}

FiveRegionsEncounters.STAGE_EQUIVALENT_STATS=STAGE_EQUIVALENT_STATS;
FiveRegionsEncounters.CULTIVATOR_RANK_WEIGHTS=CULTIVATOR_RANK_WEIGHTS;
FiveRegionsEncounters.rollCultivatorRank=_rollCultivatorRank;
global.FiveRegionsEncounters=FiveRegionsEncounters;
})(window);

(function (global) {
"use strict";

const D=global.VanCoFiveRegionsData;

class FiveRegionsSystem {
constructor(game) {
this.game=game||null;
this.explorer=global.FiveRegionsExplorer?new global.FiveRegionsExplorer(this) :null;
this.reset();
}

reset() {
this.seeds={};
for (const rid of D.FIVE_REGIONS_ORDER) {
this.seeds[rid]=Math.floor(100000 + Math.random()*900000000);
}
this.discoveredSettlements={}; // { [settlementId]: { name, regionId, isTown, x, y } }
this.totalSettlementsFound=0;
this.lastRegionId="nam_cuong";
}

getSeed(regionId) {
if (!this.seeds[regionId]) {
this.seeds[regionId]=Math.floor(100000 + Math.random()*900000000);
}
return this.seeds[regionId];
}

rerollSeed(regionId) {
const ns=Math.floor(100000 + Math.random()*900000000);
this.seeds[regionId]=ns;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_seed");
return ns;
}

getDiscoveredCountInRegion(regionId) {
let c=0;
for (const v of Object.values(this.discoveredSettlements)) {
if (v&&v.regionId===regionId) c +=1;
}
return c;
}

recordSettlementDiscovery(st) {
if (!st|| !st.id) return null;
if (this.discoveredSettlements[st.id]) return null;
this.discoveredSettlements[st.id]={
name:st.name,regionId:st.regionId,isTown:Boolean(st.isTown),x:st.x,y:st.y
};
this.totalSettlementsFound=Object.keys(this.discoveredSettlements).length;

const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const rank=(ap&&ap.rank)?ap.rank :1;
const stoneReward=Math.round((st.isTown?65 :32)*(1 + (rank - 1)*0.32));
const qiReward=st.isTown?4 :2;
if (pl) pl.primevalStones +=stoneReward;
if (ap) ap.humanQi +=qiReward;
if (g&&g.questManager) g.questManager.addReputation(st.regionId,st.isTown?16 :8);
if (g&&g.ui) {
g.ui.addLog(`🌍 [Khám Phá ${D.getRegionConfig(st.regionId).name}] Phát hiện ${st.isTown?"Thành Thị" :"Ngôi Làng"} 【${st.name}】! Thưởng +${stoneReward.toLocaleString("vi-VN")}💎 & +${qiReward} Nhân Khí!`,"loot");
g.ui.updateHubTopbar();
}
if (g&&g.autoSaveNow) g.autoSaveNow("five_regions_discover");
return {stoneReward,qiReward};
}

openRegion(regionId="nam_cuong") {
if (!this.explorer) return {success:false,message:"Chưa nạp hệ thống Du Ngoạn Ngũ Vực."};
this.lastRegionId=D.FIVE_REGIONS_CONFIG[regionId]?regionId :"nam_cuong";
this.explorer.open(this.lastRegionId);
return {success:true};
}

toSaveData() {
return {
seeds:{...this.seeds},
discoveredSettlements:{...this.discoveredSettlements},
lastRegionId:this.lastRegionId||"nam_cuong"
};
}

fromSaveData(data) {
this.reset();
if (!data||typeof data!=="object") return;
if (data.seeds&&typeof data.seeds==="object") {
for (const rid of D.FIVE_REGIONS_ORDER) {
const v=Number(data.seeds[rid]);
if (Number.isFinite(v)&&v>0) this.seeds[rid]=Math.floor(v);
}
}
if (data.discoveredSettlements&&typeof data.discoveredSettlements==="object") {
this.discoveredSettlements={...data.discoveredSettlements};
this.totalSettlementsFound=Object.keys(this.discoveredSettlements).length;
}
if (data.lastRegionId&&D.FIVE_REGIONS_CONFIG[data.lastRegionId]) {
this.lastRegionId=data.lastRegionId;
}
}
}

global.FiveRegionsSystem=FiveRegionsSystem;
})(window);

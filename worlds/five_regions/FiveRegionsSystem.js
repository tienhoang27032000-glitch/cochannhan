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
this.claimedAnomalies={};
this.totalAnomaliesClaimed=0;
this.notoriety={nam_cuong:0,tay_mac:0,trung_chau:0,bac_nguyen:0,dong_hai:0};
this.brawlsWon=0;
this.auctionsWon=0;
this.purchasedAuctionLots={};
this.defendedSettlements={};
this.siegesWon=0;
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

getNotoriety(regionId) {
return Math.max(0,Math.floor(Number((this.notoriety&&this.notoriety[regionId])||0)));
}
addNotoriety(regionId,delta) {
if (!this.notoriety) this.notoriety={nam_cuong:0,tay_mac:0,trung_chau:0,bac_nguyen:0,dong_hai:0};
const rid=D.FIVE_REGIONS_CONFIG[regionId]?regionId :"nam_cuong";
this.notoriety[rid]=Math.max(0,Math.floor((this.notoriety[rid]||0) + Number(delta||0)));
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_notoriety");
return this.notoriety[rid];
}
recordAnomalyClaimed(anom) {
if (!anom|| !anom.id) return false;
if (!this.claimedAnomalies) this.claimedAnomalies={};
if (this.claimedAnomalies[anom.id]) return false;
this.claimedAnomalies[anom.id]={kind:anom.kind,name:anom.name,regionId:this.lastRegionId||"nam_cuong"};
this.totalAnomaliesClaimed=Object.keys(this.claimedAnomalies).length;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_anomaly");
return true;
}
recordBrawlWin() {
this.brawlsWon=(this.brawlsWon||0) + 1;
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_brawl");
}
recordAuctionWon(lotId) {
this.auctionsWon=(this.auctionsWon||0) + 1;
if (lotId) {
if (!this.purchasedAuctionLots) this.purchasedAuctionLots={};
this.purchasedAuctionLots[lotId]=true;
}
if (this.game&&this.game.player) this.game.player.recalculateStats();
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_auction");
}
recordSettlementDefended(settlementId) {
this.siegesWon=(this.siegesWon||0) + 1;
if (settlementId) {
if (!this.defendedSettlements) this.defendedSettlements={};
this.defendedSettlements[settlementId]=true;
}
if (this.game&&this.game.autoSaveNow) this.game.autoSaveNow("five_regions_siege");
}
isSettlementDefended(settlementId) {
return Boolean(this.defendedSettlements&&this.defendedSettlements[settlementId]);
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
claimedAnomalies:{...this.claimedAnomalies},
notoriety:{...this.notoriety},
brawlsWon:this.brawlsWon||0,
auctionsWon:this.auctionsWon||0,
purchasedAuctionLots:{...(this.purchasedAuctionLots||{})},
defendedSettlements:{...(this.defendedSettlements||{})},
siegesWon:this.siegesWon||0,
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
if (data.claimedAnomalies&&typeof data.claimedAnomalies==="object") {
this.claimedAnomalies={...data.claimedAnomalies};
this.totalAnomaliesClaimed=Object.keys(this.claimedAnomalies).length;
}
if (data.notoriety&&typeof data.notoriety==="object") {
for (const rid of D.FIVE_REGIONS_ORDER) {
this.notoriety[rid]=Math.max(0,Math.floor(Number(data.notoriety[rid])||0));
}
}
if (Number.isFinite(Number(data.brawlsWon))) this.brawlsWon=Math.max(0,Math.floor(Number(data.brawlsWon)));
if (Number.isFinite(Number(data.auctionsWon))) this.auctionsWon=Math.max(0,Math.floor(Number(data.auctionsWon)));
if (data.purchasedAuctionLots&&typeof data.purchasedAuctionLots==="object") this.purchasedAuctionLots={...data.purchasedAuctionLots};
if (data.defendedSettlements&&typeof data.defendedSettlements==="object") this.defendedSettlements={...data.defendedSettlements};
if (Number.isFinite(Number(data.siegesWon))) this.siegesWon=Math.max(0,Math.floor(Number(data.siegesWon)));
}
}

global.FiveRegionsSystem=FiveRegionsSystem;
})(window);

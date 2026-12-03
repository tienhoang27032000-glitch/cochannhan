(function (global) {
"use strict";
const {SECTS_DB,SECT_RANKS,REPUTATION_TIERS,ANCIENT_RUINS,SECRET_ARTS_DB,QUEST_CHAINS,HIDDEN_QUESTS_DB,ACHIEVEMENTS_DB,NPC_RELATION_TIERS}=global.VanCoQuestData;
class QuestManager {
constructor(gameEngine) {
this.game=gameEngine||null;
this.reset();
}
reset() {
this.sect={
id:null,
rankLevel:0,
contribution:0,
lastStipendAt:0
};
this.reputation={
nam_cuong:15,
bac_nguyen:0,
trung_chau:0,
dong_hai:0,
tay_mac:0
};
this.exploredRuins=[];
this.learnedSecretArts=[];
this.chainStepIndex={};
this.chainStepProgress={};
for (const c of QUEST_CHAINS) {
this.chainStepIndex[c.chainId]=0;
}
this.unlockedHiddenQuests=[];
this.hiddenQuestProgress={};
this.claimedHiddenQuests=[];
this.claimedAchievements=[];
this.stats={
mechanicsCleared:0,
eventsCompleted:0,
auctionsWon:0,
tribulationsCleared:0,
secretRealmsExplored:0,
giftsGiven:0
};
}
getCurrentSect() {
if (!this.sect.id) return null;
return SECTS_DB.find(s=>s.id===this.sect.id)||null;
}
getCurrentSectRankInfo() {
return SECT_RANKS[this.sect.rankLevel]||SECT_RANKS[0];
}
joinSect(sectId) {
const sect=SECTS_DB.find(s=>s.id===sectId);
if (!sect) return {success:false,message:"Tông môn không tồn tại."};
const ap=this.game&&this.game.aperture;
if (ap&&ap.rank<sect.reqRank) {
return {success:false,message:`Cần đạt tối thiểu ${sect.reqRank} Chuyển để gia nhập 【${sect.name}】!`};
}
if (this.sect.id===sectId) {
return {success:false,message:`Ngươi đã là đệ tử của 【${sect.name}】 rồi.`};
}
const switched=Boolean(this.sect.id);
this.sect.id=sectId;
this.sect.rankLevel=0;
this.sect.contribution=switched?Math.floor(this.sect.contribution*0.25) :20;
this.addReputation(sect.region,20);
if (this.game&&this.game.player) this.game.player.recalculateStats();
return {
success:true,
message:`🏯 Đã gia nhập 【${sect.icon} ${sect.name}】 với thân phận ${SECT_RANKS[0].title}! (${sect.perkDesc})`
};
}
contributeToSect(stoneAmount=50) {
const sect=this.getCurrentSect();
const pl=this.game&&this.game.player;
if (!sect|| !pl) return {success:false,message:"Hãy gia nhập một Tông Môn trước khi cống hiến!"};
if (pl.primevalStones<stoneAmount) {
return {success:false,message:`Không đủ Nguyên Thạch (Cần 💎 ${stoneAmount})!`};
}
pl.primevalStones -=stoneAmount;
const contribGain=Math.max(10,Math.round(stoneAmount*0.8));
const meritGain=Math.max(10,Math.round(stoneAmount*0.6));
this.sect.contribution +=contribGain;
pl.meritPoints=(pl.meritPoints||0) + meritGain;
this.addReputation(sect.region,Math.max(5,Math.round(stoneAmount*0.25)));
return {
success:true,
message:`🏅 Đã cống hiến 💎 ${stoneAmount} Nguyên Thạch cho 【${sect.name}】 (+${contribGain} Cống Hiến Tông Môn, +${meritGain} Điểm Cống Hiến Khố Phòng)!`
};
}
promoteSectRank() {
const sect=this.getCurrentSect();
const ap=this.game&&this.game.aperture;
if (!sect) return {success:false,message:"Chưa gia nhập Tông Môn."};
const nextIdx=this.sect.rankLevel + 1;
const nextRank=SECT_RANKS[nextIdx];
if (!nextRank) return {success:false,message:"Ngươi đã đạt chức vị cao nhất trong Tông Môn!"};
if (ap&&ap.rank<nextRank.reqRank) {
return {success:false,message:`Cần đạt tu vi ${nextRank.reqRank} Chuyển để tấn phong 【${nextRank.title}】!`};
}
if (this.sect.contribution<nextRank.reqContribution) {
return {success:false,message:`Cần ${nextRank.reqContribution} điểm Cống Hiến Tông Môn (Hiện có: ${this.sect.contribution})!`};
}
this.sect.rankLevel=nextIdx;
this.addReputation(sect.region,45);
if (this.game&&this.game.player) this.game.player.recalculateStats();
return {
success:true,
message:`👑 Tấn phong thành công chức vụ 【${nextRank.title}】 tại 【${sect.name}】! Tăng +${Math.round(nextRank.statBonusPct*100)}% Toàn Thuộc Tính & bổng lộc định kỳ tăng mạnh!`
};
}
getSectStipendCooldown() {
const elapsed=(Date.now() - (this.sect.lastStipendAt||0)) / 1000;
return Math.max(0,Math.ceil(180 - elapsed));
}
claimSectStipend() {
const sect=this.getCurrentSect();
const pl=this.game&&this.game.player;
if (!sect|| !pl) return {success:false,message:"Chưa gia nhập Tông Môn!"};
const cd=this.getSectStipendCooldown();
if (cd>0) {
return {success:false,message:`⏳ Bổng lộc Tông Môn đang chuẩn bị (Chờ ${Math.floor(cd / 60)}:${String(cd % 60).padStart(2,"0")})!`};
}
const rInfo=this.getCurrentSectRankInfo();
this.sect.lastStipendAt=Date.now();
pl.primevalStones +=rInfo.dailyStones;
pl.meritPoints=(pl.meritPoints||0) + rInfo.dailyMerit;
if (rInfo.dailyImmStones) pl.addItem("immortal_stone",rInfo.dailyImmStones);
return {
success:true,
message:`🎁 Đã lĩnh bổng lộc 【${rInfo.title} — ${sect.name}】: 💎 +${rInfo.dailyStones} Nguyên Thạch, 🏅 +${rInfo.dailyMerit} Cống Hiến${rInfo.dailyImmStones?`, 🌟 +${rInfo.dailyImmStones} Tiên Thạch` :""}!`
};
}
addReputation(regionKey,amount) {
const key=this.reputation[regionKey]!==undefined?regionKey :"nam_cuong";
this.reputation[key]=Math.max(0,Math.floor((this.reputation[key]||0) + amount));
return this.reputation[key];
}
getRegionReputationTier(regionKey) {
const pts=this.reputation[regionKey]||0;
let best=REPUTATION_TIERS[0];
for (const t of REPUTATION_TIERS) {
if (pts>=t.min) best=t;
}
return {...best,points:pts};
}
getMaxRegionReputation() {
return Math.max(0,...Object.values(this.reputation));
}
exploreRuin(ruinId) {
const ruin=ANCIENT_RUINS.find(r=>r.id===ruinId);
const pl=this.game&&this.game.player;
const ap=this.game&&this.game.aperture;
if (!ruin|| !pl|| !ap) return {success:false,message:"Di tích không tồn tại."};
if (this.exploredRuins.includes(ruinId)) {
return {success:false,message:`Ngươi đã khám phá hết bí mật của 【${ruin.name}】 rồi.`};
}
if (ap.rank<ruin.reqRank) {
return {success:false,message:`Cần tu vi tối thiểu ${ruin.reqRank} Chuyển để bước vào 【${ruin.name}】!`};
}
const regPts=this.reputation[ruin.region]||0;
if (regPts<ruin.reqRep) {
return {success:false,message:`Cần ${ruin.reqRep} Danh Vọng tại ${ruin.regionName} để dò hỏi vị trí 【${ruin.name}】 (Hiện có: ${regPts})!`};
}
if (pl.mental<ruin.mentalCost) {
return {success:false,message:`Không đủ Tinh Thần Lực (${Math.floor(pl.mental)}/${ruin.mentalCost}) để giải mã văn bia di tích!`};
}
pl.mental=Math.max(0,pl.mental - ruin.mentalCost);
this.exploredRuins.push(ruinId);
pl.primevalStones +=ruin.rewardStones||0;
ap.humanQi +=ruin.rewardHumanQi||0;
if (ruin.rewardImmStones) pl.addItem("immortal_stone",ruin.rewardImmStones);
this.addReputation(ruin.region,ruin.rewardRep||30);
let extraNotes=[];
if (ruin.secretArtId&&this.learnSecretArt(ruin.secretArtId)) {
const art=SECRET_ARTS_DB[ruin.secretArtId];
extraNotes.push(`📖 Lĩnh ngộ Bí Thuật 【${art.name}】`);
}
if (ruin.unlocksHiddenQuest&&this.unlockHiddenQuest(ruin.unlocksHiddenQuest)) {
const hq=HIDDEN_QUESTS_DB.find(q=>q.id===ruin.unlocksHiddenQuest);
extraNotes.push(`🔍 Mở khóa Nhiệm Vụ Ẩn 【${hq?hq.title :"Bí Ẩn"}】`);
}
if (this.game) this.game.autoSaveNow("explore_ruin");
return {
success:true,
ruin,
message:`🗿 Khám phá 【${ruin.name}】 thành công! Thu +${ruin.rewardStones}💎, +${ruin.rewardHumanQi} Nhân Khí, +${ruin.rewardRep} Danh Vọng ${ruin.regionName}${extraNotes.length?" | " + extraNotes.join(" & ") :""}!`
};
}
learnSecretArt(artId) {
if (!SECRET_ARTS_DB[artId]||this.learnedSecretArts.includes(artId)) return false;
this.learnedSecretArts.push(artId);
if (this.game&&this.game.player) this.game.player.recalculateStats();
return true;
}
getPassiveBonuses() {
const res={
hpPct:0,
atkPct:0,
defPct:0,
mentalPct:0,
dmgPct:0,
critChance:0,
lifestealBonus:0,
refineBonus:0,
cdReducePct:0,
stoneDropPct:0,
shopDiscount:0
};
const sect=this.getCurrentSect();
if (sect) {
const rInfo=this.getCurrentSectRankInfo();
res.hpPct +=rInfo.statBonusPct;
res.atkPct +=rInfo.statBonusPct;
res.defPct +=rInfo.statBonusPct;
if (sect.id==="co_nguyet_clan") res.stoneDropPct +=0.10;
else if (sect.id==="thuong_gia_guild") {res.shopDiscount +=0.10;res.critChance +=0.10;}
else if (sect.id==="truong_sinh_thien") {res.hpPct +=0.12;res.atkPct +=0.12;}
else if (sect.id==="tien_hac_mon") {res.refineBonus +=0.10;res.mentalPct +=0.15;}
else if (sect.id==="anh_tong_cult") {res.dmgPct +=0.15;}
}
for (const artId of this.learnedSecretArts) {
const art=SECRET_ARTS_DB[artId];
if (!art|| !art.bonuses) continue;
for (const [k,v] of Object.entries(art.bonuses)) {
if (res[k]!==undefined) res[k] +=v;
}
}
const maxTier=this.getRegionReputationTier(
Object.keys(this.reputation).sort((a,b)=>(this.reputation[b]||0) - (this.reputation[a]||0))[0]
);
const achTier=Math.floor((Array.isArray(this.claimedAchievements)?this.claimedAchievements.length :0) / 4);
if (achTier>0) {
res.hpPct +=achTier*0.04;
res.atkPct +=achTier*0.03;
res.stoneDropPct +=achTier*0.05;
}
res.shopDiscount=Math.min(0.35,res.shopDiscount + (maxTier.discount||0));
return res;
}
getPassiveBonusBreakdown() {
const sect=this.getCurrentSect();
const rInfo=sect?this.getCurrentSectRankInfo() :null;
const sectPart={name:sect?`${sect.name} (${rInfo?rInfo.title :""})` :"Chưa gia nhập",hpPct:0,atkPct:0,defPct:0,mentalPct:0,dmgPct:0,critChance:0,refineBonus:0,shopDiscount:0};
if (sect&&rInfo) {
sectPart.hpPct +=rInfo.statBonusPct||0;
sectPart.atkPct +=rInfo.statBonusPct||0;
sectPart.defPct +=rInfo.statBonusPct||0;
if (sect.id==="thuong_gia_guild") {sectPart.shopDiscount +=0.10;sectPart.critChance +=0.10;}
else if (sect.id==="truong_sinh_thien") {sectPart.hpPct +=0.12;sectPart.atkPct +=0.12;}
else if (sect.id==="tien_hac_mon") {sectPart.refineBonus +=0.10;sectPart.mentalPct +=0.15;}
else if (sect.id==="anh_tong_cult") {sectPart.dmgPct +=0.15;}
}
const artsPart={count:0,hpPct:0,atkPct:0,defPct:0,mentalPct:0,dmgPct:0,critChance:0,lifestealBonus:0,refineBonus:0,cdReducePct:0};
for (const artId of (this.learnedSecretArts||[])) {
const art=SECRET_ARTS_DB[artId];
if (!art|| !art.bonuses) continue;
artsPart.count +=1;
for (const [k,v] of Object.entries(art.bonuses)) {
if (artsPart[k]!==undefined) artsPart[k] +=v;
}
}
const achCount=Array.isArray(this.claimedAchievements)?this.claimedAchievements.length :0;
const achTier=Math.floor(achCount / 4);
const achPart={count:achCount,tier:achTier,hpPct:achTier*0.04,atkPct:achTier*0.03,stoneDropPct:achTier*0.05};
const maxTier=this.getRegionReputationTier(
Object.keys(this.reputation).sort((a,b)=>(this.reputation[b]||0) - (this.reputation[a]||0))[0]
);
return {sect:sectPart,arts:artsPart,achievements:achPart,repDiscount:(maxTier&&maxTier.discount)||0};
}
unlockHiddenQuest(hqId) {
if (!HIDDEN_QUESTS_DB.some(q=>q.id===hqId)) return false;
if (this.unlockedHiddenQuests.includes(hqId)||this.claimedHiddenQuests.includes(hqId)) return false;
this.unlockedHiddenQuests.push(hqId);
if (this.hiddenQuestProgress[hqId]===undefined) this.hiddenQuestProgress[hqId]=0;
return true;
}
recordEvent(eventType,key=null,amount=1) {
if (eventType==="mechanic_clear") this.stats.mechanicsCleared +=amount;
if (eventType==="battle_event") this.stats.eventsCompleted +=amount;
if (eventType==="auction_win") {
this.stats.auctionsWon +=amount;
this.unlockHiddenQuest("hq_auction_tycoon");
}
if (eventType==="tribulation_trial") this.stats.tribulationsCleared +=amount;
if (eventType==="secret_realm") this.stats.secretRealmsExplored +=amount;
if (eventType==="npc_affinity"&&amount>=50) {
this.unlockHiddenQuest("hq_npc_confidant");
}
for (const chain of QUEST_CHAINS) {
const idx=this.chainStepIndex[chain.chainId]||0;
const step=chain.steps[idx];
if (!step) continue;
if (step.eventType===eventType&&(!step.targetKey||String(step.targetKey)===String(key))) {
const prev=this.chainStepProgress[step.id]||0;
const next=Math.min(step.target,prev + amount);
this.chainStepProgress[step.id]=next;
if (next>=step.target) {
this._completeChainStep(chain,step);
}
}
}
for (const hqId of this.unlockedHiddenQuests) {
if (this.claimedHiddenQuests.includes(hqId)) continue;
const hq=HIDDEN_QUESTS_DB.find(q=>q.id===hqId);
if (!hq||hq.eventType!==eventType) continue;
if (hq.targetKey&&String(hq.targetKey)!==String(key)) continue;
const prev=this.hiddenQuestProgress[hqId]||0;
const next=eventType==="npc_affinity"
?Math.max(prev,amount)
:Math.min(hq.target,prev + amount);
this.hiddenQuestProgress[hqId]=next;
if (next>=hq.target) {
this._completeHiddenQuest(hq);
}
}
}
_completeChainStep(chain,step) {
const pl=this.game&&this.game.player;
const ui=this.game&&this.game.ui;
this.chainStepIndex[chain.chainId]=(this.chainStepIndex[chain.chainId]||0) + 1;
if (pl) {
pl.primevalStones +=step.rewardStones||0;
pl.meritPoints=(pl.meritPoints||0) + (step.rewardMerit||0);
if (step.rewardItem) pl.addItem(step.rewardItem,1);
if (step.rewardImmStones) pl.addItem("immortal_stone",step.rewardImmStones);
}
if (step.rewardRepRegion&&step.rewardRep) {
this.addReputation(step.rewardRepRegion,step.rewardRep);
}
if (step.rewardSecretArt) {
this.learnSecretArt(step.rewardSecretArt);
}
if (ui) {
ui.addLog(
`📜 Hoàn thành Nhiệm Vụ Chuỗi 【${step.title}】! Nhận 💎 +${step.rewardStones||0}, 🏅 +${step.rewardMerit||0}${step.rewardImmStones?`, 🌟 +${step.rewardImmStones} Tiên Thạch` :""}${step.rewardSecretArt?" & 📖 Bí Thuật Hồng Liên!" :""}`,
"loot"
);
}
}
_completeHiddenQuest(hq) {
if (this.claimedHiddenQuests.includes(hq.id)) return;
this.claimedHiddenQuests.push(hq.id);
const pl=this.game&&this.game.player;
const ap=this.game&&this.game.aperture;
const ui=this.game&&this.game.ui;
if (pl) {
pl.primevalStones +=hq.rewardStones||0;
if (hq.rewardItem) pl.addItem(hq.rewardItem,1);
if (hq.rewardImmStones) pl.addItem("immortal_stone",hq.rewardImmStones);
}
if (ap&&hq.rewardHumanQi) ap.humanQi +=hq.rewardHumanQi;
if (ui) {
ui.addLog(`🔍 Hoàn thành Nhiệm Vụ Ẩn 【${hq.title}】! Nhận 💎 +${hq.rewardStones||0}, ☯ +${hq.rewardHumanQi||0} Nhân Khí!`,"loot");
}
}
getAchievementProgress(ach) {
const g=this.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const gs=g&&g.guSystem;
const enemies=g&&g.enemies;
const fr=g&&g.fiveRegions;
const bl=g&&g.blessedLand;
const rf=g&&g.reverseFlow;
const gh=g&&g.guHouse;
switch (ach.statKey) {
case "kills":return pl?(pl.kills||0) :0;
case "stagesCleared":return g&&g.stageClears?Object.keys(g.stageClears).filter(k=>(g.stageClears[k]||0)>0).length :0;
case "mechanicsCleared":return this.stats.mechanicsCleared||0;
case "maxKillerMastery":{
const list=(gs&&Array.isArray(gs.savedKillerMoves))?gs.savedKillerMoves :[];
return list.reduce((mx,m)=>Math.max(mx,Math.floor(Number(m&&m.masteryExp)||0)),0);
}
case "eventsCompleted":return this.stats.eventsCompleted||0;
case "ruinsExplored":return this.exploredRuins.length;
case "auctionsWon":return (this.stats.auctionsWon||0) + (fr?(fr.auctionsWon||0) :0);
case "sectRank":return this.sect.id?this.sect.rankLevel :0;
case "maxRegionRep":return this.getMaxRegionReputation();
case "maxNpcRelation":
if (!enemies|| !Array.isArray(enemies.npcs)) return 0;
return Math.max(0,...enemies.npcs.map(n=>n.relation||0));
case "rank":return ap?(ap.rank||1) :1;
case "tribulationsCleared":return this.stats.tribulationsCleared||0;
case "uniqueGuOwned":{
const list=(gs&&Array.isArray(gs.ownedGuList))?gs.ownedGuList :[];
return new Set(list.filter(Boolean).map(x=>x.id)).size;
}
case "immortalGuOwned":{
const list=(gs&&Array.isArray(gs.ownedGuList))?gs.ownedGuList :[];
return list.filter(x=>x&&(x.rank||1)>=6).length;
}
case "traitFusions":{
const list=(gs&&Array.isArray(gs.ownedGuList))?gs.ownedGuList :[];
return list.reduce((s,x)=>s + (Array.isArray(x&&x.inheritedTraits)?x.inheritedTraits.length :0),0);
}
case "guHousesOwned":return gh&&typeof gh.getOwnedHouseIds==="function"?gh.getOwnedHouseIds().length :0;
case "settlementsFound":return fr?(fr.totalSettlementsFound||0) :0;
case "anomaliesClaimed":return fr?(fr.totalAnomaliesClaimed||0) :0;
case "regionBrawls":return fr?(fr.brawlsWon||0) :0;
case "regionSieges":return fr?(fr.siegesWon||0) :0;
case "regionAuctions":return fr?(fr.auctionsWon||0) :0;
case "blessedBuildings":return bl&&typeof bl.getBuildingCount==="function"?bl.getBuildingCount() :0;
case "speciesDiscovered":return bl&&Array.isArray(bl.discoveredSpecies)?bl.discoveredSpecies.length :0;
case "wildlifeTamed":return bl&&Array.isArray(bl.tamedWildlife)?bl.tamedWildlife.length :0;
case "blessedDefenses":return bl?(bl.defensesWon||0) :0;
case "rfBestFloor":return rf?(rf.bestFloor||0) :0;
case "titlesUnlocked":return pl&&Array.isArray(pl.unlockedTitles)?pl.unlockedTitles.length :1;
default:return 0;
}
}
getReadyAchievementCount() {
let c=0;
for (const ach of ACHIEVEMENTS_DB) {
if (!this.claimedAchievements.includes(ach.id)&&this.getAchievementProgress(ach)>=ach.target) c +=1;
}
return c;
}
claimAllReadyAchievements() {
let count=0;let totStones=0;let totQi=0;let totImm=0;
for (const ach of ACHIEVEMENTS_DB) {
if (this.claimedAchievements.includes(ach.id)) continue;
if (this.getAchievementProgress(ach)<ach.target) continue;
const r=this.claimAchievement(ach.id);
if (r&&r.success) {
count +=1;
totStones +=ach.rewardStones||0;
totQi +=ach.rewardHumanQi||0;
totImm +=ach.rewardImmStones||0;
}
}
if (count===0) return {success:false,message:"Chưa có thành tựu mới nào đủ điều kiện nhận thưởng!"};
if (this.game&&this.game.player) this.game.player.recalculateStats();
return {
success:true,count,
message:`🏆 Đã nhận trọn ${count} Thành Tựu! Tổng thưởng: 💎 +${totStones.toLocaleString("vi-VN")}, ☯ +${totQi} Nhân Khí${totImm>0?`, 🌟 +${totImm} Tiên Thạch` :""}!`
};
}
claimAchievement(achId) {
const ach=ACHIEVEMENTS_DB.find(a=>a.id===achId);
if (!ach) return {success:false,message:"Thành tựu không tồn tại."};
if (this.claimedAchievements.includes(achId)) return {success:false,message:"Đã nhận thưởng thành tựu này rồi."};
const cur=this.getAchievementProgress(ach);
if (cur<ach.target) return {success:false,message:`Chưa đạt mốc thành tựu (${cur}/${ach.target})!`};
this.claimedAchievements.push(achId);
const pl=this.game&&this.game.player;
const ap=this.game&&this.game.aperture;
if (pl) {
pl.primevalStones +=ach.rewardStones||0;
if (ach.rewardImmStones) pl.addItem("immortal_stone",ach.rewardImmStones);
}
if (ap&&ach.rewardHumanQi) ap.humanQi +=ach.rewardHumanQi;
if (pl&&typeof pl.recalculateStats==="function") pl.recalculateStats();
if (this.game) this.game.autoSaveNow("claim_achievement");
return {
success:true,
message:`🏆 Đạt Thành Tựu 【${ach.icon} ${ach.name}】! Thưởng 💎 +${ach.rewardStones||0}, ☯ +${ach.rewardHumanQi||0} Nhân Khí${ach.rewardImmStones?`, 🌟 +${ach.rewardImmStones} Tiên Thạch` :""}!`
};
}
getNpcRelationTier(relationScore) {
const score=Number(relationScore)||0;
let tier=NPC_RELATION_TIERS[0];
for (const t of NPC_RELATION_TIERS) {
if (score>=t.min) tier=t;
}
return tier;
}
giftNpc(npc,itemId) {
const pl=this.game&&this.game.player;
if (!npc|| !pl) return {success:false,message:"Không thể tặng quà lúc này."};
if (pl.getItemCount(itemId)<=0) return {success:false,message:"Không còn vật phẩm này trong hành trang!"};
const meta=global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[itemId];
if (!meta) return {success:false,message:"Vật phẩm không hợp lệ."};
pl.removeItem(itemId,1);
const gain=meta.rarity==="epic"||meta.rarity==="legendary"?28 :(meta.rarity==="rare"?18 :10);
npc.relation=(npc.relation||0) + gain;
this.stats.giftsGiven +=1;
this.recordEvent("npc_affinity",npc.id,npc.relation);
const tier=this.getNpcRelationTier(npc.relation);
return {
success:true,
message:`🎁 Đã tặng [${meta.name}] cho ${npc.name}! Hảo cảm +${gain} (Hiện tại: ${npc.relation} — ${tier.label}, giảm ${Math.round(tier.discount*100)}% giá mua)!`
};
}
toSaveData() {
return {
sect:this.sect,
reputation:this.reputation,
exploredRuins:this.exploredRuins,
learnedSecretArts:this.learnedSecretArts,
chainStepIndex:this.chainStepIndex,
chainStepProgress:this.chainStepProgress,
unlockedHiddenQuests:this.unlockedHiddenQuests,
hiddenQuestProgress:this.hiddenQuestProgress,
claimedHiddenQuests:this.claimedHiddenQuests,
claimedAchievements:this.claimedAchievements,
stats:this.stats
};
}
fromSaveData(data) {
this.reset();
if (!data||typeof data!=="object") return;
if (data.sect&&typeof data.sect==="object") {
this.sect={...this.sect,...data.sect};
}
if (data.reputation&&typeof data.reputation==="object") {
this.reputation={...this.reputation,...data.reputation};
}
if (Array.isArray(data.exploredRuins)) this.exploredRuins=[...data.exploredRuins];
if (Array.isArray(data.learnedSecretArts)) this.learnedSecretArts=[...data.learnedSecretArts];
if (data.chainStepIndex&&typeof data.chainStepIndex==="object") {
this.chainStepIndex={...this.chainStepIndex,...data.chainStepIndex};
}
if (data.chainStepProgress&&typeof data.chainStepProgress==="object") {
this.chainStepProgress={...data.chainStepProgress,...data.chainStepProgress};
}
if (Array.isArray(data.unlockedHiddenQuests)) this.unlockedHiddenQuests=[...data.unlockedHiddenQuests];
if (data.hiddenQuestProgress&&typeof data.hiddenQuestProgress==="object") {
this.hiddenQuestProgress={...data.hiddenQuestProgress,...data.hiddenQuestProgress};
}
if (Array.isArray(data.claimedHiddenQuests)) this.claimedHiddenQuests=[...data.claimedHiddenQuests];
if (Array.isArray(data.claimedAchievements)) this.claimedAchievements=[...data.claimedAchievements];
if (data.stats&&typeof data.stats==="object") {
this.stats={...this.stats,...data.stats};
}
}
}
QuestManager.SECTS_DB=SECTS_DB;
QuestManager.SECT_RANKS=SECT_RANKS;
QuestManager.REPUTATION_TIERS=REPUTATION_TIERS;
QuestManager.ANCIENT_RUINS=ANCIENT_RUINS;
QuestManager.SECRET_ARTS_DB=SECRET_ARTS_DB;
QuestManager.QUEST_CHAINS=QUEST_CHAINS;
QuestManager.HIDDEN_QUESTS_DB=HIDDEN_QUESTS_DB;
QuestManager.ACHIEVEMENTS_DB=ACHIEVEMENTS_DB;
QuestManager.NPC_RELATION_TIERS=NPC_RELATION_TIERS;
global.QuestManager=QuestManager;
})(window);

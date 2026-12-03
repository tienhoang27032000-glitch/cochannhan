(function (global) {
"use strict";
function esc(val) {
if (val===null||val===undefined) return "";
return String(val)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;")
.replace(/'/g,"&#39;");
}
function _updateBattleHUD() {
if (!this.player|| !this.aperture) return;
const d=this.dom;
const pl=this.player;
const ap=this.aperture;
if (!this._hudPrev) this._hudPrev={};
const hp=this._hudPrev;
if (hp.pName!==pl.name) {hp.pName=pl.name;d.battlePlayerName.textContent=pl.name;}
if (!this._btTitleEl) this._btTitleEl=document.getElementById("battle-title-badge");
if (this._btTitleEl&&typeof pl.getEquippedTitle==="function") {
const eqT=pl.getEquippedTitle();
if (hp.tName!==eqT.name) {hp.tName=eqT.name;this._btTitleEl.textContent=eqT.name;this._btTitleEl.style.color=eqT.color||"#ffd700";}
}
const rName=ap.getRealmDisplayName();
if (hp.rName!==rName) {hp.rName=rName;d.battleRealmBadge.textContent=rName;}
const hpPct=Math.round(Math.max(0,Math.min(100,(pl.hp / pl.maxHp)*100))*2)/2;
const hpTxt=`${Math.ceil(pl.hp)} / ${pl.maxHp}`;
if (hp.hpTxt!==hpTxt) {hp.hpTxt=hpTxt;d.battleHpText.textContent=hpTxt;}
if (hp.hpPct!==hpPct) {hp.hpPct=hpPct;d.battleHpFill.style.width=`${hpPct}%`;}
const vsMax=Math.max(1,pl.maxVirtualShield||1);
const vsCur=Math.max(0,Math.ceil(pl.virtualShield||0));
const vsPct=Math.round(Math.max(0,Math.min(100,(vsCur / vsMax)*100))*2)/2;
const vsTxt=`${vsCur.toLocaleString("vi-VN")} / ${vsMax.toLocaleString("vi-VN")}`;
if (d.battleVShieldText&&hp.vsTxt!==vsTxt) {hp.vsTxt=vsTxt;d.battleVShieldText.textContent=vsTxt;}
if (d.battleVShieldFill&&hp.vsPct!==vsPct) {hp.vsPct=vsPct;d.battleVShieldFill.style.width=`${vsPct}%`;}
d.battleEssenceName.textContent=ap.getEssenceQualityName();
d.battleEssenceFill.className=`progress-fill ${ap.getEssenceCssClass()}`;
if (!ap.isImmortal) {
const curEss=Number(ap.currentEssence.toFixed(1));
const maxCap=ap.aptitude.maxSeaPercent;
d.battleEssenceText.textContent=`${curEss}% / ${maxCap}%`;
d.battleEssenceCapMarker.style.left=`${maxCap}%`;
d.battleEssenceCapMarker.classList.remove("hidden");
d.battleEssenceFill.style.width=`${curEss}%`;
} else {
const immRegen=typeof ap.getImmortalEssenceRegenPerSec==="function"?ap.getImmortalEssenceRegenPerSec() :0;
d.battleEssenceName.textContent=`${ap.getEssenceQualityName()} (+${immRegen.toFixed(2)}/s)`;
d.battleEssenceText.textContent=`${(ap.immortalEssence[ap.rank]||0).toFixed(2)} viên`;
d.battleEssenceCapMarker.classList.add("hidden");
d.battleEssenceFill.style.width="100%";
}
if (d.battlePressureWarning&&d.battlePressureVal) {
const isTenExtremeActive= !ap.isImmortal&&ap.aptitude&&ap.aptitude.physique&& !ap.tenExtremeSealed;
if (isTenExtremeActive) {
const pVal=Number(ap.wallPressure.toFixed(1));
const freezeSuffix=(ap.pressureFreezeTimer||0)>0?` ⏳${Math.ceil(ap.pressureFreezeTimer)}s` :"";
d.battlePressureVal.textContent=`${pVal.toFixed(1)}%${freezeSuffix}`;
d.battlePressureWarning.classList.remove("hidden");
d.battlePressureWarning.classList.toggle("critical",pVal>=80&&(ap.pressureFreezeTimer||0)<=0);
} else {
d.battlePressureWarning.classList.add("hidden");
}
}
if (d.battleActiveBuffs) {
const buffSig=pl.activeBuffs.map(b=>`${b.name||""}:${Math.ceil(b.duration)}`).join("|");
if (this._lastBattleBuffSig!==buffSig) {
this._lastBattleBuffSig=buffSig;
global.UIManager._clearEl(d.battleActiveBuffs);
for (const b of pl.activeBuffs) {
const badge=document.createElement("div");
badge.className="buff-badge";
badge.textContent=`${b.icon||"✨"} ${b.name||"Cổ Thuật"} (${Math.ceil(b.duration)}s)`;
d.battleActiveBuffs.appendChild(badge);
}
}
}
if (this.game&&this.game.activeStage) {
const st=this.game.activeStage;
d.battleStageTitle.textContent=`${st.icon||"⚔️"} ${st.name}`;
if (st.isTrainingMap) {
global.UIManager._clearEl(d.battleStageObjective);
const tag=document.createElement("span");
tag.style.color="#7ef7f0";
tag.textContent="🥋 Map Luyện Tập Tự Do";
const kEl=document.createElement("strong");
kEl.textContent=String(st.kills||0);
d.battleStageObjective.append(
tag,
document.createTextNode(" | Đã hạ: "),
kEl,
document.createTextNode(" quái — Mở 🛠️ Studio để vẽ map & spawn quái!")
);
d.battleStageProgressFill.style.width="100%";
} else if (st.isSpecialResourceStage||st.noBoss) {
global.UIManager._clearEl(d.battleStageObjective);
const tag=document.createElement("span");
tag.style.color="#7ef7c4";
tag.textContent="🌾 Farm Tự Do (Không Boss)";
const kEl=document.createElement("strong");
kEl.textContent=String(st.kills||0);
const hEl=document.createElement("strong");
hEl.textContent=String(st.harvests||0);
d.battleStageObjective.append(
tag,
document.createTextNode(" | Diệt: "),
kEl,
document.createTextNode(" quái | Khai thác: "),
hEl,
document.createTextNode(" mỏ — Rút lui bất cứ lúc nào!")
);
const cyclePct=st.kills>0&&st.kills % 10===0?100 :((st.kills % 10) / 10)*100;
d.battleStageProgressFill.style.width=`${cyclePct}%`;
} else if (!st.bossSpawned) {
const mobListStr=(Array.isArray(st.mobPool)&&st.mobPool.length>0)?st.mobPool.map(m=>m.name).join(", ") :st.mobName;
d.battleStageObjective.textContent=`Mục tiêu: Tiêu diệt ${st.kills}/${st.targetKills} mục tiêu (${mobListStr}; Tinh Anh +2) để dẫn dụ Thủ Lĩnh xuất hiện`;
const pct=Math.min(100,(st.kills / st.targetKills)*100);
d.battleStageProgressFill.style.width=`${pct}%`;
} else if (!st.bossDefeated) {
global.UIManager._clearEl(d.battleStageObjective);
const strongObj=document.createElement("strong");
if (st.bossTotalCount>1&&this.enemies&&Array.isArray(this.enemies.beasts)) {
const activeBosses=this.enemies.beasts.filter(b=>b.isStageBoss&& !b.isDead);
const bossStatusStr=activeBosses.map(b=>{
const bPct=Math.ceil((b.hp / Math.max(1,b.maxHp))*100);
const shText=b.shieldHp>0?" [🛡️Khiên]" :"";
return `${b.name.split(" (")[0]}: ${bPct}% HP${shText}`;
}).join(" | ");
const isVenBattle=Array.isArray(st.venerableBosses)&&st.venerableBosses.length>0;
strongObj.style.color=isVenBattle?"#00e5ff" :"#ff8a65";
strongObj.textContent=isVenBattle
?`👑 TÔN GIẢ CỬU CHUYỂN (Còn ${st.bossesRemaining}/${st.bossTotalCount}): ${bossStatusStr}`
:`⚔️ THỦ LĨNH XUẤT TRẬN (Còn ${st.bossesRemaining}/${st.bossTotalCount}): ${bossStatusStr}`;
} else {
const bEntity=(this.enemies&&Array.isArray(this.enemies.beasts))?this.enemies.beasts.find(b=>b.isStageBoss&& !b.isDead) :null;
const bPath=(bEntity&&global.VanCoDaoMatrix)?global.VanCoDaoMatrix.resolveTargetDaoPath(bEntity) :"";
strongObj.style.color="#ff6b6b";
strongObj.textContent=`⚠️ THỦ LĨNH: 【${st.bossName}】${bPath?` [${bPath}]` :""}!`;
}
d.battleStageObjective.appendChild(strongObj);
d.battleStageProgressFill.style.width="100%";
} else {
d.battleStageObjective.textContent="🎉 Đã hoàn thành chinh phạt bản đồ!";
}
}
this.updateQuickbars();
if (typeof this.updateBattleBeastBar==="function") this.updateBattleBeastBar(false);
if (typeof this.updateBattleGuHouseBar==="function") this.updateBattleGuHouseBar(false);
if (typeof this.updateBattleBountyAlert==="function") this.updateBattleBountyAlert();
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.requestSync==="function") {
global.vanCoMobileControls.requestSync(false);
}
}
function _updateQuickbars() {
if (!this.guSystem|| !this.aperture|| !this.dom.guQuickbar) return;
if (!this._cachedGuSlotRefs) {
this._cachedGuSlotRefs=Array.from(this.dom.guQuickbar.querySelectorAll(".gu-slot")).map(slotEl=>({
slotEl,
iconEl:slotEl.querySelector(".slot-icon"),
costEl:slotEl.querySelector(".slot-cost"),
cdOverlay:slotEl.querySelector(".cooldown-overlay"),
noEssenceEl:slotEl.querySelector(".no-essence-overlay")
}));
}
this._cachedGuSlotRefs.forEach(({iconEl,costEl,cdOverlay,noEssenceEl},idx)=>{
const gu=this.guSystem.getEquippedGuAt(idx);
if (!gu) {
if (iconEl.dataset.guArtKey!=="") {
iconEl.dataset.guArtKey="";
iconEl.textContent="";
}
costEl.textContent="";
cdOverlay.style.height="0%";
noEssenceEl.classList.add("hidden");
return;
}
const artKey=`${gu.id}_${gu.rank||1}`;
if (iconEl.dataset.guArtKey!==artKey) {
iconEl.dataset.guArtKey=artKey;
if (global.vanCoGuArt) {
iconEl.innerHTML=global.vanCoGuArt.renderImgHtml(gu,34,"gu-slot-art");
} else {
iconEl.textContent=gu.icon;
}
}
const costCalc=this.aperture.calculateEssenceCost(gu.essenceCost,gu.rank,gu.path);
costEl.textContent=costCalc.isImmortalCost?`${costCalc.cost}T` :`${costCalc.cost}%`;
const cdRem=this.combat?this.combat.getGuCooldownRemaining(gu.instanceId) :0;
const cdPct=gu.cooldown>0?Math.min(100,(cdRem / gu.cooldown)*100) :0;
cdOverlay.style.height=`${cdPct}%`;
const enough=this.aperture.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path);
noEssenceEl.classList.toggle("hidden",enough);
});
if (!this._cachedKillerSlotRefs) {
this._cachedKillerSlotRefs=Array.from(this.dom.killerQuickbar.querySelectorAll(".killer-slot")).map(kSlotEl=>({
kSlotEl,
iconEl:kSlotEl.querySelector(".slot-icon"),
costEl:kSlotEl.querySelector(".slot-cost"),
cdOverlay:kSlotEl.querySelector(".cooldown-overlay")
}));
}
this._cachedKillerSlotRefs.forEach(({iconEl,costEl,cdOverlay},idx)=>{
const move=this.guSystem.getEquippedKillerMoveAt(idx);
if (!move) {
if (iconEl.dataset.kmArtKey!=="") {
iconEl.dataset.kmArtKey="";
iconEl.textContent="";
}
costEl.textContent="";
cdOverlay.style.height="0%";
return;
}
const coreGuId=(Array.isArray(move.requiredGuIds)&&move.requiredGuIds[0])||"";
const kmRank0=move.moveRank||(move.isImmortal?6 :1);
const kmKey=coreGuId?`${coreGuId}_${kmRank0}` :`em_${move.icon||"☯"}`;
if (iconEl.dataset.kmArtKey!==kmKey) {
iconEl.dataset.kmArtKey=kmKey;
if (coreGuId&&global.vanCoGuArt) {
iconEl.innerHTML=global.vanCoGuArt.renderImgHtml(coreGuId,34,"gu-slot-art gu-km-art",kmRank0);
} else {
iconEl.textContent=move.icon||"☯";
}
}
const kmRank=move.moveRank||(move.isImmortal?6 :1);
const kmCostCalc=this.aperture.calculateEssenceCost(move.essenceCost,kmRank,move.path);
costEl.textContent=kmCostCalc.isImmortalCost?`${kmCostCalc.cost}T` :`${kmCostCalc.cost}%`;
const cdRem=this.combat?this.combat.getKillerMoveCooldownRemaining(move.id) :0;
const cdPct=move.cooldown>0?Math.min(100,(cdRem / move.cooldown)*100) :0;
cdOverlay.style.height=`${cdPct}%`;
});
}
function _showStageVictoryModal(stage,rewardData) {
const d=this.dom;
if (!d.stageVictoryModal|| !d.stageRewardSummary) return;
d.stageResultTitle.textContent=`🎉 Chinh Phạt 【${stage?stage.name :"Bản Đồ"}】 Thành Công!`;
global.UIManager._clearEl(d.stageRewardSummary);
if (rewardData&&typeof rewardData==="object") {
const intro=document.createElement("p");
const bStrong=document.createElement("strong");
bStrong.textContent=rewardData.bossName||"";
const sStrong=document.createElement("strong");
sStrong.textContent=rewardData.stageName||"";
const cSpan=document.createElement("span");
cSpan.style.color=rewardData.clearTypeColor||"#ffd700";
cSpan.textContent=rewardData.clearTypeText||"";
intro.append(
document.createTextNode("Chúc mừng đạo hữu đã đánh bại "),
bStrong,
document.createTextNode(" tại "),
sStrong,
document.createTextNode("! "),
cSpan
);
d.stageRewardSummary.appendChild(intro);
const list=document.createElement("div");
list.className="info-list mt-10";
const addRow=(label,value,cls="highlight-gold",color=null)=>{
const row=document.createElement("div");
row.className="info-row";
const lSpan=document.createElement("span");
lSpan.textContent=label;
const vEl=document.createElement("strong");
if (cls) vEl.className=cls;
if (color) vEl.style.color=color;
vEl.textContent=value;
row.append(lSpan,vEl);
list.appendChild(row);
};
const _stBonusTxt=rewardData.stoneBonusPct>0?` (+${rewardData.stoneBonusPct}% thưởng)` :"";
addRow("💎 Nguyên Thạch thu được:",`+${Number(rewardData.actualStones||0).toLocaleString("vi-VN")}${_stBonusTxt}`);
addRow("🏅 Điểm Cống Hiến Thế Lực:",`+${Number(rewardData.actualMerit||0).toLocaleString("vi-VN")}`);
addRow("☯ Nhân Khí tích lũy:",`+${rewardData.actualHumanQi||0}`);
addRow(`🪲 Cổ Trùng ngẫu nhiên (${rewardData.stageRank||1} Chuyển, 0–2 con):`,rewardData.guRewardText||"0 con","","#ffd700");
addRow("🎁 Vật phẩm rơi ra (Xá Lợi Cổ 5%):",rewardData.itemsText||"Không rơi thêm bảo vật hiếm","","#5cc995");
d.stageRewardSummary.appendChild(list);
} else {
const p=document.createElement("p");
p.textContent=String(rewardData||"Đã hoàn thành chinh phạt bản đồ!");
d.stageRewardSummary.appendChild(p);
}
d.stageVictoryModal.classList.remove("hidden");
}
function _updateInteractionBanner(promptInfo) {
if (!this.dom.interactionPrompt) return;
const _sig=promptInfo?(typeof promptInfo==="object"?`${promptInfo.action||""}|${promptInfo.target||""}` :String(promptInfo)) :"";
if (this._lastInteractPromptSig===_sig) return;
this._lastInteractPromptSig=_sig;
if (promptInfo) {
global.UIManager._clearEl(this.dom.interactionPrompt);
if (typeof promptInfo==="object"&&promptInfo.target) {
const keyBadge=document.createElement("span");
keyBadge.className="key-badge";
keyBadge.textContent="E";
const targetEl=document.createElement("strong");
targetEl.textContent=String(promptInfo.target);
this.dom.interactionPrompt.append(
document.createTextNode("Nhấn "),
keyBadge,
document.createTextNode(` ${promptInfo.action||"tương tác"} `),
targetEl
);
} else {
this.dom.interactionPrompt.textContent=String(promptInfo);
}
this.dom.interactionPrompt.classList.remove("hidden");
} else {
this.dom.interactionPrompt.classList.add("hidden");
}
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.requestSync==="function") {
global.vanCoMobileControls.requestSync(false);
}
}
function _showBattleDefeatModal(stageName,penalty,opts={}) {
const d=this.dom;
if (!d.battleDefeatModal|| !d.battleDefeatSummary) return;
global.UIManager._clearEl(d.battleDefeatSummary);
const p1=document.createElement("p");
const stEl=document.createElement("strong");
stEl.className="highlight-gold";
stEl.textContent=String(stageName||"Chiến Trường");
p1.append(document.createTextNode("Ngươi đã cạn kiệt Sinh Mệnh (0 HP) tại "),stEl,document.createTextNode("!"));
d.battleDefeatSummary.appendChild(p1);
const box=document.createElement("div");
box.className="mt-10";
const headP=document.createElement("p");
const headStrong=document.createElement("strong");
const scopeTag=(penalty&&penalty.penaltyScope)?` [${penalty.penaltyScope}]` :"";
headStrong.textContent=`⚖️ Tổn Thất Tu Vi${scopeTag}:`;
headStrong.style.color=(penalty&&penalty.droppedSubStage)?"#ff6b6b" :"#ffd700";
headP.appendChild(headStrong);
box.appendChild(headP);
const lines=(penalty&&Array.isArray(penalty.details)&&penalty.details.length>0)
?penalty.details
:["Đạo cơ chấn động, tổn thất một phần tiến độ tu luyện trong cùng tiểu cảnh."];
for (const line of lines) {
const lp=document.createElement("p");
lp.style.color="#ff9c9c";
lp.textContent=`• ${line}`;
box.appendChild(lp);
}
const realmP=document.createElement("p");
realmP.className="mt-5";
const oldR=penalty&&penalty.oldRealmName?penalty.oldRealmName :"";
const newR=penalty&&penalty.newRealmName?penalty.newRealmName :(this.aperture?this.aperture.getRealmDisplayName() :"---");
const realmStrong=document.createElement("strong");
realmStrong.className="highlight-gold";
realmStrong.textContent=(oldR&&oldR!==newR)?`${oldR} → ${newR}` :newR;
realmP.append(document.createTextNode("Cảnh giới hiện tại: "),realmStrong);
box.appendChild(realmP);
d.battleDefeatSummary.appendChild(box);
const hpLine=document.createElement("p");
hpLine.className="mt-5";
hpLine.style.color="#ff6b6b";
hpLine.innerHTML=`❤️ Sinh Mệnh khi ra ngoài: <strong>1 / ${this.player?this.player.maxHp :100} HP</strong>`;
box.appendChild(hpLine);
d.battleDefeatModal.style.zIndex="9999";
d.battleDefeatModal.classList.remove("hidden");
}
function _showPermadeathModal(reason) {
const d=this.dom;
if (!d.permadeathModal|| !d.permadeathSummary) return;
if (d.battleDefeatModal) d.battleDefeatModal.classList.add("hidden");
if (d.stageVictoryModal) d.stageVictoryModal.classList.add("hidden");
this.closeNpcInteractionModal();
global.UIManager._clearEl(d.permadeathSummary);
const p1=document.createElement("p");
const s1=document.createElement("strong");
s1.style.color="#ff5252";
s1.style.fontSize="15px";
s1.textContent=`💀 ${this.player?this.player.name :"Cổ Sư"} đã tử vong vĩnh viễn!`;
p1.appendChild(s1);
const p2=document.createElement("p");
p2.className="mt-5";
const s2=document.createElement("strong");
s2.textContent="Nguyên nhân: ";
p2.append(s2,document.createTextNode(String(reason||"Không Khiếu bạo tạc!")));
const p3=document.createElement("p");
p3.className="mt-5";
const s3=document.createElement("strong");
s3.textContent="Cảnh giới lúc ngã xuống: ";
p3.append(s3,document.createTextNode(this.aperture?this.aperture.getRealmDisplayName() :"---"));
d.permadeathSummary.append(p1,p2,p3);
d.permadeathModal.classList.remove("hidden");
}
global._VanCoBattleUIHelpers={esc,_updateBattleHUD,_updateQuickbars,_showStageVictoryModal,_updateInteractionBanner,_showBattleDefeatModal,_showPermadeathModal};
})(window);

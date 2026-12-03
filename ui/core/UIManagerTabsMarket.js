(function (global) {
"use strict";
const {escapeHtml,_clearEl,_setEmptyHint,_setSubSpan}=global.UIManager._helpers;
const {CARAVAN_SHOP_ITEMS,AUCTION_HOUSE_ITEMS,TREASURE_YELLOW_HEAVEN_ITEMS,CLAN_TREASURY_ITEMS,TRUE_INHERITANCES}=global.VanCoMarketCatalogs;
Object.assign(global.UIManager.prototype,{
renderInventoryTab() {if (this.inventoryUI) this.inventoryUI.render();},
renderMarketTab() {
if (!this.player|| !this.guSystem|| !this.game) return;
const d=this.dom;
const passiveDisc=(this.game.questManager&&typeof this.game.questManager.getPassiveBonuses==="function")
?(this.game.questManager.getPassiveBonuses().shopDiscount||0)
:0;
const discount=Math.min(0.45,(this.player.tradeDiscount||0) + passiveDisc);
this.game.ensureMarketRotation(false);
this.updateMarketCountdownText();
const marketKey=this.currentMarketTab||"caravan";
if (marketKey==="live_auction"&&this.battleUI) {
this.battleUI.renderLiveAuctionPanel(d.marketContent);
return;
}
if (marketKey==="stone_gambling"&&this.game&&this.game.stoneGambling) {
this.game.stoneGambling.renderPanel(d.marketContent);
return;
}
let catalog=CARAVAN_SHOP_ITEMS;
if (marketKey==="auction") catalog=AUCTION_HOUSE_ITEMS;
else if (marketKey==="treasure_heaven") catalog=TREASURE_YELLOW_HEAVEN_ITEMS;
const enriched=catalog.map((entry,idx)=>{
const stockKey=entry.stockKey||`${entry.type}_${entry.id}_${entry.guRank||0}_${idx}`;
const stock=this.game.getMarketItemStock(marketKey,stockKey);
const isUniqueImmortalOwned=
entry.type==="gu"&&
(entry.guRank||1)>=6&&
typeof this.guSystem.hasImmortalGu==="function"&&
this.guSystem.hasImmortalGu(entry.id);
return {entry,idx,stockKey,stock,isUniqueImmortalOwned};
});
enriched.sort((a,b)=>{
const aAvail=(a.stock>0&& !a.isUniqueImmortalOwned)?1 :0;
const bAvail=(b.stock>0&& !b.isUniqueImmortalOwned)?1 :0;
if (aAvail!==bAvail) return bAvail - aAvail;
const aEx=(a.entry.type==="exchange_immortal"||a.entry.type==="exchange_stones")?1 :0;
const bEx=(b.entry.type==="exchange_immortal"||b.entry.type==="exchange_stones")?1 :0;
if (aAvail===1&&aEx!==bEx) return bEx - aEx;
return a.idx - b.idx;
});
const displayedMarket=this.marketInStockOnly
?enriched.filter(x=>x.entry.unlimited||(x.stock>0&& !x.isUniqueImmortalOwned))
:enriched;
d.marketContent.innerHTML=displayedMarket.length===0
?`<p class="empty-hint" style="grid-column:1/-1;">Đợt hàng này chưa có mặt hàng nào khả dụng. Hãy chờ đồng hồ đếm ngược làm mới!</p>`
:displayedMarket.map(({entry,idx,stockKey,stock,isUniqueImmortalOwned})=>{
const isImmortalCurr=entry.currency==="immortal";
const finalPrice=isImmortalCurr
?entry.price
:Math.max(1,Math.round(entry.price*(1 - discount)));
const priceStr=finalPrice.toLocaleString("vi-VN");
const currencyLabel=isImmortalCurr?`🌟 ${priceStr} Tiên Thạch` :`💎 ${priceStr} Nguyên Thạch`;
const lightBadge=entry.light?`<span class="badge highlight-gold">${entry.light}</span>` :"";
const chancePct=entry.spawnChance!==undefined
?(entry.spawnChance*100<1?(entry.spawnChance*100).toFixed(1) :Math.round(entry.spawnChance*100))
:50;
const isUnlimited=Boolean(entry.unlimited)||stock>=9999;
const inStock=isUnlimited||stock>0;
const isExchangeLimited=entry.type==="exchange_stones";
const stockBadge=isUnlimited
?`<span style="color:#5cc995">♾️ Luôn Mở</span>`
:(inStock
?(isExchangeLimited
?`<span style="color:#5cc995">📦 Giới hạn còn: <strong>${stock}/${entry.maxStock||stock}</strong> lượt</span>`
:`<span style="color:#5cc995">📦 Đợt này còn: <strong>${stock}</strong></span>`)
:`<span style="color:#ff8a8a">⏳ ${isExchangeLimited?"Hết lượt đổi đợt này" :"Chưa có hàng đợt này"}</span>`);
const rateBadge=`<span class="sub-text">Tỷ lệ xuất hiện: <strong>${chancePct}%</strong>/đợt</span>`;
let btnHtml="";
if (isUniqueImmortalOwned) {
btnHtml=`<button class="btn-secondary" disabled style="width:100%;">🔒 Đã Sở Hữu (Tiên Cổ Là Duy Nhất)</button>`;
} else if (!inStock) {
btnHtml=`<button class="btn-secondary" disabled style="width:100%;">⏳ Chưa Có Hàng — Chờ Đợt Sau (${currencyLabel})</button>`;
} else {
const canBuy5=entry.type==="item"&& !isImmortalCurr&&(isUnlimited||stock>=5);
if (canBuy5) {
const price5Str=(finalPrice*5).toLocaleString("vi-VN");
btnHtml=`<div class="action-grid-2">
<button class="btn-primary btn-market-buy" data-idx="${idx}" data-stock-key="${stockKey}" data-buy-qty="1">Mua 1 (${currencyLabel})</button>
<button class="btn-accent btn-market-buy" data-idx="${idx}" data-stock-key="${stockKey}" data-buy-qty="5">Mua x5 (💎 ${price5Str})</button>
</div>`;
} else {
const actionVerb=(entry.type==="exchange_immortal"||entry.type==="exchange_stones")?"Đổi Ngay" :"Mua Ngay";
btnHtml=`<button class="btn-primary btn-market-buy" data-idx="${idx}" data-stock-key="${stockKey}" data-buy-qty="1" style="width:100%;">${actionVerb} (${currencyLabel})</button>`;
}
}
const extraCardClass=(!inStock&& !isUniqueImmortalOwned)?"market-card-out-of-stock" :"";
const ownedStyle=isUniqueImmortalOwned?"opacity:0.72;border-color:#3ca67d;" :"";
return `
<div class="card-box ${extraCardClass}" style="justify-content:space-between;gap:10px;${ownedStyle}">
<div>
<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
<strong style="color:#e2bf75;font-size:14.5px;display:inline-flex;align-items:center;gap:7px;">${(entry.type==="gu"&&global.vanCoGuArt)?global.vanCoGuArt.renderImgHtml(entry.id,30,"gu-inline-art",entry.guRank||1) :entry.icon} <span>${entry.name}</span></strong>
                                ${lightBadge}
</div>
<p class="sub-text mt-5">${entry.desc}</p>
<div class="market-stock-row">
                                ${stockBadge}
                                ${rateBadge}
</div>
</div>
                        ${btnHtml}
</div>
                `;
}).join("");
d.marketContent.querySelectorAll(".btn-market-buy").forEach(btn=>{
btn.addEventListener("click",()=>{
const idx=parseInt(btn.getAttribute("data-idx"),10);
const stockKey=btn.getAttribute("data-stock-key");
const buyQty=Math.max(1,parseInt(btn.getAttribute("data-buy-qty")||"1",10));
const entry=catalog[idx];
if (!entry) return;
if (
entry.type==="gu"&&
(entry.guRank||1)>=6&&
typeof this.guSystem.hasImmortalGu==="function"&&
this.guSystem.hasImmortalGu(entry.id)
) {
this.addLog(`🔒 Tiên Cổ là duy nhất trong thiên địa! Ngươi đã sở hữu 【${entry.name}】, không thể mua thêm con thứ hai.`,"warning");
this.renderMarketTab();
return;
}
const curStock=this.game.getMarketItemStock(marketKey,stockKey);
if (!entry.unlimited&&curStock<buyQty) {
this.addLog(`⏳ 【${entry.name}】 hiện không đủ tồn kho trong đợt này (Còn: ${curStock})! Hãy đợi đợt hàng mới sau 5 phút.`,"warning");
this.renderMarketTab();
return;
}
const isImmortalCurr=entry.currency==="immortal";
const unitPrice=isImmortalCurr
?entry.price
:Math.max(1,Math.round(entry.price*(1 - discount)));
const finalPrice=unitPrice*buyQty;
if (isImmortalCurr) {
if (this.player.immortalStones<finalPrice) {
this.addLog(`Không đủ Tiên Nguyên Thạch (Cần 🌟 ${finalPrice.toLocaleString("vi-VN")})! Hãy cày Bí Cảnh Tài Nguyên Tiên Cấp.`,"warning");
return;
}
this.player.removeItem("immortal_stone",finalPrice);
} else {
if (this.player.primevalStones<finalPrice) {
this.addLog(`Không đủ Nguyên Thạch (Cần 💎 ${finalPrice.toLocaleString("vi-VN")})!`,"warning");
return;
}
this.player.primevalStones -=finalPrice;
}
if (!entry.unlimited) {
this.game.consumeMarketItemStock(marketKey,stockKey,buyQty);
}
if (entry.type==="exchange_immortal") {
this.player.addItem("immortal_stone",1);
this.addLog(`🌟 Đã tụ hợp ${finalPrice.toLocaleString("vi-VN")} Nguyên Thạch đổi thành công 1 viên Tiên Nguyên Thạch tại Bảo Hoàng Thiên!`,"loot");
} else if (entry.type==="exchange_stones") {
const stonesGain=(entry.stoneReward||3000)*buyQty;
this.player.primevalStones +=stonesGain;
this.addLog(`💎 Đã quy đổi ${finalPrice.toLocaleString("vi-VN")} Tiên Nguyên Thạch nhận +${stonesGain.toLocaleString("vi-VN")} Nguyên Thạch (Còn ${this.game.getMarketItemStock(marketKey,stockKey)} lượt trong đợt này)!`,"loot");
} else if (entry.type==="gu") {
const newGu=this.guSystem.addGuToStorage(entry.id,{
rank:entry.guRank||1,
isRefined:false,
refinementProgress:0,
isVital:false
});
if (!newGu) {
this.addLog(`🔒 Tiên Cổ là duy nhất! Không thể sở hữu 2 con cùng loại.`,"warning");
} else {
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(newGu)
:newGu.name;
this.addLog(`⚖️ Đã mua 【${fullGuName}】 (Chưa Luyện Hóa)! Hãy vào Kho Cổ dùng Nguyên Thạch & Tinh Thần để Luyện Hóa.`,"loot");
}
} else {
const qty=(entry.count||1)*buyQty;
this.player.addItem(entry.id,qty);
this.addLog(`⚖️ Đã mua ${qty}x [${entry.name}] thành công.`,"loot");
}
if (this.game) this.game.autoSaveNow("market_buy");
this.updateHubTopbar();
this.renderMarketTab();
});
});
},
renderFactionTab() {
if (!this.player|| !this.game) return;
const d=this.dom;
const quests=(this.enemies&&this.enemies.getActiveQuests)?this.enemies.getActiveQuests() :[];
d.questList.innerHTML=quests.map(q=>`
<div class="list-card">
<div class="list-card-header">
<span>📜 ${escapeHtml(q.title)}</span>
<span>${q.completed?"✅ Đã hoàn thành" :`${Number(q.progress)||0}/${Number(q.target)||1}`}</span>
</div>
<p class="sub-text">${escapeHtml(q.description)}</p>
<p style="font-size:11.5px;color:#5cc995;">Thưởng: ${escapeHtml(q.rewardText)}</p>
</div>
            `).join("");
this.game.ensureMarketRotation(false);
this.updateMarketCountdownText();
const enrichedTreasury=CLAN_TREASURY_ITEMS.map((item,idx)=>{
const stockKey=item.stockKey||`${item.type}_${item.id}_${item.guRank||0}_${idx}`;
const stock=this.game.getMarketItemStock("clan_treasury",stockKey);
return {item,idx,stockKey,stock};
});
enrichedTreasury.sort((a,b)=>(b.stock>0?1 :0) - (a.stock>0?1 :0)||a.idx - b.idx);
d.clanTreasury.innerHTML=enrichedTreasury.map(({item,idx,stockKey,stock})=>{
const inStock=stock>0;
const pct=Math.round((item.spawnChance||0.3)*100);
return `
<div class="list-card ${inStock?"" :"market-card-out-of-stock"}">
<div class="list-card-header">
<span style="display:inline-flex;align-items:center;gap:6px;">${(item.type==="gu"&&global.vanCoGuArt)?global.vanCoGuArt.renderImgHtml(item.id,26,"gu-inline-art",item.guRank||1) :item.icon} <span>${item.name}</span></span>
<span>🏅 ${item.meritCost.toLocaleString("vi-VN")} Cống Hiến</span>
</div>
<p class="sub-text">${item.desc}</p>
<div class="market-stock-row">
<span>${inStock?`<strong style="color:#5cc995">📦 Còn: ${stock}</strong>` :`<span style="color:#ff8a8a">⏳ Chưa về đợt này</span>`}</span>
<span class="sub-text">Tỷ lệ: ${pct}%/đợt</span>
</div>
<button class="btn-mini btn-redeem-merit mt-5" data-idx="${idx}" data-stock-key="${stockKey}" ${inStock?"" :"disabled"}>
                            ${inStock?"Đổi Vật Phẩm" :"⏳ Chờ Đợt Sau (5 phút)"}
</button>
</div>
                `;
}).join("");
d.clanTreasury.querySelectorAll(".btn-redeem-merit").forEach(btn=>{
btn.addEventListener("click",()=>{
const idx=parseInt(btn.getAttribute("data-idx"),10);
const stockKey=btn.getAttribute("data-stock-key");
const item=CLAN_TREASURY_ITEMS[idx];
if (!item) return;
if (this.game.getMarketItemStock("clan_treasury",stockKey)<=0) {
this.addLog(`⏳ [${item.name}] hiện chưa có hàng trong Gia Tộc Khố Phòng đợt này!`,"warning");
this.renderFactionTab();
return;
}
if ((this.player.meritPoints||0)<item.meritCost) {
this.addLog(`Điểm Cống Hiến không đủ (Cần 🏅 ${item.meritCost.toLocaleString("vi-VN")})! Hãy vượt các Bản Đồ Lịch Luyện để tích lũy.`,"warning");
return;
}
this.player.meritPoints -=item.meritCost;
this.game.consumeMarketItemStock("clan_treasury",stockKey,1);
if (item.type==="gu") {
this.guSystem.addGuToStorage(item.id,{
rank:item.guRank||1,
isRefined:false,
refinementProgress:0
});
this.addLog(`🏛️ Đã dùng ${item.meritCost.toLocaleString("vi-VN")} Điểm Cống Hiến đổi lấy [${item.name}] (Chưa Luyện Hóa — cần Luyện Hóa tại Kho Cổ)!`,"loot");
} else {
this.player.addItem(item.id,1);
this.addLog(`🏛️ Đã dùng ${item.meritCost.toLocaleString("vi-VN")} Điểm Cống Hiến đổi lấy [${item.name}] từ Gia Tộc Khố Phòng!`,"loot");
}
if (this.game) this.game.autoSaveNow("treasury_redeem");
this.updateHubTopbar();
this.renderFactionTab();
});
});
d.inheritanceList.innerHTML=TRUE_INHERITANCES.map(inh=>{
const isClaimed=this.game.isInheritanceClaimed(inh.id);
const rankOk=this.aperture.rank>=inh.reqRank;
const stageOk=this.game.getStageClearCount(inh.reqStageCleared)>0;
const canClaim= !isClaimed&&rankOk&&stageOk;
return `
<div class="list-card">
<div class="list-card-header">
<span>🕯️ ${inh.name}</span>
<span>${isClaimed?"✅ Đã Kế Thừa" :`${inh.reqRank} Chuyển`}</span>
</div>
<p class="sub-text">${inh.desc}</p>
<button class="btn-mini btn-claim-inheritance mt-5" data-id="${inh.id}" ${canClaim?"" :"disabled"}>
                            ${isClaimed?"Đã Nhận Chân Truyền" :(canClaim?"✨ Kế Thừa Chân Truyền Ngay!" :"Chưa Đủ Điều Kiện")}
</button>
</div>
                `;
}).join("");
d.inheritanceList.querySelectorAll(".btn-claim-inheritance").forEach(btn=>{
btn.addEventListener("click",()=>{
const inhId=btn.getAttribute("data-id");
const inh=TRUE_INHERITANCES.find(i=>i.id===inhId);
if (!inh) return;
this.game.claimInheritance(inh);
this.renderFactionTab();
this.updateHubTopbar();
});
});
const bountyHost=document.getElementById("bounty-intrigue-host");
if (bountyHost&&typeof this.renderBountyPanel==="function") {
this.renderBountyPanel(bountyHost);
}
const worldHost=document.getElementById("world-expansion-host");
if (worldHost&&this.battleUI&&typeof this.battleUI.renderWorldExpansionPanel==="function") {
this.battleUI.renderWorldExpansionPanel(worldHost);
}
},
renderSettingsTab() {if (this.saveUI) this.saveUI.render();}
});

})(window);

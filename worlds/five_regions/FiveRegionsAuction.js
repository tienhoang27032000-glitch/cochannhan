(function (global) {
"use strict";

const REGIONAL_SPECIALTY_GUS={
nam_cuong:["huyet_nguyet_gu","thanh_lien_kiem_gu","thanh_truc_phi_diep_gu","bach_hoa_tien_lo_gu","bich_xa_doc_nha_gu","cuu_vi_me_hon_gu","thanh_long_luc_gu"],
tay_mac:["sa_bao_gu","doc_hat_gu","hoa_long_gu","sa_hoang_giap_trung_gu","phuong_hoang_vu_gu","thai_duong_than_quang_gu","xich_hoa_nha_gu"],
trung_chau:["sinh_co_moc_gu","y_niem_thien_la_gu","cuu_tieu_cam_am_gu","kiem_khi_ho_the_gu","luyen_tai_ngoc_diep_gu","nhat_nguyet_luon_gu"],
bac_nguyen:["bang_tuyet_phong_gu","cam_ly_van_gu","han_tuyet_kiem_gu","hoang_kim_su_vuong_gu","thien_van_kim_thiem_gu","ben_loi_ky_lan_gu"],
dong_hai:["thuy_tien_giap_gu","hai_trieu_phan_dung_gu","bich_ba_linh_ngu_gu","thuy_kinh_phan_chieu_gu","khong_gian_thuan_di_gu","tue_nguyet_luu_thuy_gu"]
};

const REGIONAL_BIDDERS={
nam_cuong:[
{name:"Thương Gia Thiếu Chủ",style:"Hào Phóng",mult:1.58,color:"#ffd700"},
{name:"Cổ Nguyệt Trưởng Lão",style:"Cẩn Trọng",mult:1.34,color:"#7ef7c4"},
{name:"Hắc Lâm Tán Tu",style:"Liều Lĩnh",mult:1.46,color:"#ff8a8a"}
],
tay_mac:[
{name:"Phòng Gia Đại Quản Sự",style:"Hào Phóng",mult:1.62,color:"#ffd700"},
{name:"Sa Mạc Thương Đoàn Chủ",style:"Cẩn Trọng",mult:1.36,color:"#7ef7f0"},
{name:"Xích Nham Ma Tu",style:"Liều Lĩnh",mult:1.48,color:"#ff6b35"}
],
trung_chau:[
{name:"Linh Duyên Tiên Tử",style:"Hào Phóng",mult:1.65,color:"#7ef7f0"},
{name:"Thiên Liên Trưởng Lão",style:"Cẩn Trọng",mult:1.38,color:"#ffd700"},
{name:"Ám Ảnh Hắc Thị Khách",style:"Liều Lĩnh",mult:1.50,color:"#c278ff"}
],
bac_nguyen:[
{name:"Hắc Gia Thiếu Tộc Trưởng",style:"Hào Phóng",mult:1.60,color:"#ffd700"},
{name:"Lưu Gia Quân Sư",style:"Cẩn Trọng",mult:1.35,color:"#8ee4ff"},
{name:"Băng Nguyên Độc Hành Khách",style:"Liều Lĩnh",mult:1.47,color:"#ff9f43"}
],
dong_hai:[
{name:"Minh Châu Hải Thương Chủ",style:"Hào Phóng",mult:1.64,color:"#4ce6ff"},
{name:"Thanh Hải Cung Chấp Sự",style:"Cẩn Trọng",mult:1.36,color:"#7ef7c4"},
{name:"Hải Uyên Tán Tiên",style:"Liều Lĩnh",mult:1.52,color:"#ffd700"}
]
};

function _hashStr(str) {
let h=2166136261;
for (let i=0;i<str.length;i++) {
h ^=str.charCodeAt(i);
h=Math.imul(h,16777619);
}
return (h >>> 0) / 4294967296;
}

class FiveRegionsAuction {
constructor(explorer) {
this.ex=explorer;
this._activeSession=null;
}

generateLotsForTown(settlement) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const ap=g&&g.aperture;
const pRank=Math.max(1,Math.min(5,(ap&&ap.rank)?ap.rank :1));
const rid=settlement.regionId||ex.regionId||"nam_cuong";
const guDb=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const soldMap=(ex.sys&&ex.sys.purchasedAuctionLots)||{};

const guPool=(REGIONAL_SPECIALTY_GUS[rid]||REGIONAL_SPECIALTY_GUS.nam_cuong).filter(gid=>guDb[gid]);
const r1=_hashStr(`${settlement.id}_lot1`);
const chosenGuId=guPool[Math.floor(r1*guPool.length) % Math.max(1,guPool.length)]||"phong_nhan_gu";
const guTpl=guDb[chosenGuId]||{id:"phong_nhan_gu",name:"Phong Nhận Cổ",icon:"🪲",path:"Phong Đạo",defaultRank:1};
const guRank=Math.max(guTpl.minRank||1,Math.min(guTpl.maxRank||5,pRank));
const guBasePrice=Math.round((95 + guRank*95)*(0.92 + r1*0.20));

const r2=_hashStr(`${settlement.id}_lot2`);
const relicByRank={1:"bronze_relic_gu",2:"red_iron_relic_gu",3:"white_silver_relic_gu",4:"yellow_gold_relic_gu",5:"purple_crystal_relic_gu"};
const isRelic=(r2<0.45&&pRank<=5);
const lot2ItemId=isRelic?(relicByRank[pRank]||"bronze_relic_gu") :"remnant_recipe";
const lot2Meta=itemDb[lot2ItemId]||{icon:"📜",name:"Cổ Phương Tàn Quyển",desc:"Bí kíp hợp luyện cổ trùng"};
const lot2BasePrice=Math.round((isRelic?(140 + pRank*110) :(120 + pRank*65))*(0.92 + r2*0.20));

const r3=_hashStr(`${settlement.id}_lot3`);
const lot3Choices=[
{itemId:"hundred_year_ginseng",qty:2,base:115},
{itemId:"soul_crystal",qty:2,base:135},
{itemId:pRank>=3?"no_le_gu_r3" :"no_le_gu_r2",qty:1,base:150}
];
const l3Pick=lot3Choices[Math.floor(r3*lot3Choices.length) % lot3Choices.length];
const l3Meta=itemDb[l3Pick.itemId]||{icon:"📦",name:l3Pick.itemId,desc:"Kỳ trân dị bảo"};

return [
{
lotId:`${settlement.id}_0`,
title:`🪲 ${guTpl.name} (${guRank} Chuyển)`,
subtitle:`Đặc sản ${ex.regionCfg.name} • ${guTpl.path} (Chưa luyện hóa)`,
kind:"gu",
guId:guTpl.id,
guRank,
startPrice:guBasePrice,
buyoutPrice:Math.round(guBasePrice*1.85),
sold:Boolean(soldMap[`${settlement.id}_0`])
},
{
lotId:`${settlement.id}_1`,
title:`${lot2Meta.icon} ${lot2Meta.name}`,
subtitle:lot2Meta.desc,
kind:"item",
itemId:lot2ItemId,
qty:1,
startPrice:lot2BasePrice,
buyoutPrice:Math.round(lot2BasePrice*1.85),
sold:Boolean(soldMap[`${settlement.id}_1`])
},
{
lotId:`${settlement.id}_2`,
title:`${l3Meta.icon} ${l3Meta.name} (x${l3Pick.qty})`,
subtitle:l3Meta.desc,
kind:"item",
itemId:l3Pick.itemId,
qty:l3Pick.qty,
startPrice:l3Pick.base,
buyoutPrice:Math.round(l3Pick.base*1.85),
sold:Boolean(soldMap[`${settlement.id}_2`])
}
];
}

openTownAuctionModal(settlement) {
if (!settlement|| !settlement.isTown) return;
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
if (!pl) return;

let modal=document.getElementById("fr-auction-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-auction-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="298";
modal.innerHTML=`
<div class="modal-window" style="max-width:620px;width:95vw;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-auc-title" style="margin:0;font-size:16.5px;color:#ffd700;">🏛️ Đấu Giá Ngầm Thành Thị</h2>
<button id="fr-auc-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-auc-body" class="modal-body" style="max-height:80dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-auc-close").addEventListener("click",()=>{
this._activeSession=null;
modal.classList.add("hidden");
});
modal.addEventListener("click",(e)=>{
if (e.target===modal) {
this._activeSession=null;
modal.classList.add("hidden");
}
});
}

const renderAuctionView=()=>{
const body=modal.querySelector("#fr-auc-body");
modal.querySelector("#fr-auc-title").textContent=`🏛️ Sảnh Đấu Giá Ngầm — ${settlement.name}`;

if (this._activeSession) {
const ses=this._activeSession;
const lot=ses.lot;
const step10=Math.max(8,Math.round(lot.startPrice*0.10));
const step25=Math.max(18,Math.round(lot.startPrice*0.25));
const bid10=ses.currentBid + step10;
const bid25=ses.currentBid + step25;
const isPlayerHighest=(ses.highestBidder==="Bạn");

const npcsHtml=ses.bidders.map(b=>`
<div style="padding:6px 8px;background:rgba(10,14,22,0.9);border:1px solid ${b.dropped?"#333" :b.color};border-radius:6px;opacity:${b.dropped?0.52 :1};">
<div style="display:flex;justify-content:space-between;font-size:11.5px;">
<strong style="color:${b.color};">${b.name}</strong>
<span class="sub-text">${b.dropped?"Đã rút lui" :b.style}</span>
</div>
<div style="font-size:10.5px;color:#cfd8dc;margin-top:2px;">${b.lastLine}</div>
</div>`).join("");

body.innerHTML=`
<div class="sim-box" style="border-color:#ffd700;margin-bottom:10px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:15px;">${lot.title}</strong>
<div class="sub-text">${lot.subtitle}</div>
</div>
<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">Túi: 💎 ${Math.floor(pl.primevalStones).toLocaleString("vi-VN")}</span>
</div>
<div style="margin-top:8px;padding:8px 10px;background:rgba(24,18,10,0.92);border:1px solid #d4af37;border-radius:6px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
<span>Giá cao nhất hiện tại: <strong style="color:#ffd700;font-size:15px;">💎 ${ses.currentBid.toLocaleString("vi-VN")}</strong></span>
<span>Người giữ giá: <strong style="color:${isPlayerHighest?"#7ef7c4" :"#ff8a8a"};">${ses.highestBidder}</strong></span>
</div>
</div>

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;margin-bottom:10px;">
${npcsHtml}
</div>

<div style="max-height:110px;overflow-y:auto;padding:6px 8px;background:rgba(7,10,16,0.92);border:1px solid #2c3540;border-radius:6px;font-size:11.5px;margin-bottom:10px;">
${ses.logs.map(l=>`<div style="margin-bottom:3px;">${l}</div>`).join("")}
</div>

<div style="display:flex;gap:6px;flex-wrap:wrap;">
<button id="fr-auc-bid10" class="btn-primary" style="flex:1;" ${pl.primevalStones<bid10?"disabled" :""}>💰 Trả Giá 💎${bid10}</button>
<button id="fr-auc-bid25" class="btn-accent" style="flex:1;" ${pl.primevalStones<bid25?"disabled" :""}>🔥 Ép Giá 💎${bid25}</button>
<button id="fr-auc-buyout" class="btn-secondary" style="flex:1;" ${pl.primevalStones<lot.buyoutPrice?"disabled" :""}>⚡ Mua Đứt 💎${lot.buyoutPrice}</button>
</div>
<div style="display:flex;gap:6px;margin-top:7px;">
${isPlayerHighest?`<button id="fr-auc-gavel" class="btn-primary" style="flex:1;border-color:#7ef7c4;">🔨 Chốt Giá Giữ Hiện Tại (💎${ses.currentBid})</button>` :""}
<button id="fr-auc-leave" class="btn-danger" style="flex:1;">↩️ Rời Sảnh Đấu Giá</button>
</div>`;

const concludeWin=(finalPrice)=>{
if (pl.primevalStones<finalPrice) return;
pl.primevalStones -=finalPrice;
lot.sold=true;
if (ex.sys&&typeof ex.sys.recordAuctionWon==="function") {
ex.sys.recordAuctionWon(lot.lotId);
}
if (g&&g.questManager) g.questManager.addReputation(settlement.regionId||ex.regionId,18);

let awardMsg="";
if (lot.kind==="gu"&&g&&g.guSystem) {
const inst=g.guSystem.addGuToStorage(lot.guId,{rank:lot.guRank,isRefined:false,refinementProgress:0});
awardMsg=inst?`🪲 ${inst.name} (${lot.guRank} Chuyển)` :lot.title;
} else if (lot.kind==="item") {
pl.addItem(lot.itemId,lot.qty||1);
awardMsg=lot.title;
}
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 38,text:`🔨 Đấu Giá Thành Công: ${awardMsg}!`,color:"#ffd700",life:2.2,maxLife:2.2});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (g&&g.ui) {
g.ui.addLog(`🏛️ [Đấu Giá Ngầm ${settlement.name}] Trúng đấu giá 【${awardMsg}】 với giá 💎${finalPrice.toLocaleString("vi-VN")} (+18 Danh Vọng)!`,"loot");
g.ui.updateHubTopbar();
}
this._activeSession=null;
renderAuctionView();
};

const placeBid=(newBid,isIntimidate=false)=>{
if (pl.primevalStones<newBid) return;
ses.currentBid=newBid;
ses.highestBidder="Bạn";
ses.logs.unshift(`<span style="color:#7ef7c4;">• Bạn ra giá <strong>💎${newBid}</strong>${isIntimidate?" (Khí thế áp đảo!)" :""}!</span>`);

let anyNpcRaised=false;
for (const b of ses.bidders) {
if (b.dropped) continue;
const maxWilling=Math.round(lot.startPrice*b.mult*(isIntimidate?0.88 :1.0));
if (ses.currentBid>=maxWilling||(isIntimidate&&b.style==="Cẩn Trọng")) {
b.dropped=true;
b.lastLine="\"Giá này vượt quá dự tính, tại hạ xin nhường!\"";
ses.logs.unshift(`<span style="color:#9e988c;">• ${b.name} lắc đầu rút lui khỏi vòng đấu giá.</span>`);
} else if (!anyNpcRaised&&Math.random()<(b.style==="Liều Lĩnh"?0.72 :0.55)) {
const npcRaise=Math.min(maxWilling,ses.currentBid + Math.max(6,Math.round(lot.startPrice*(b.style==="Liều Lĩnh"?0.14 :0.08))));
if (npcRaise>ses.currentBid) {
ses.currentBid=npcRaise;
ses.highestBidder=b.name;
anyNpcRaised=true;
b.lastLine=`"Ta trả 💎${npcRaise}! Có vị đạo hữu nào theo không?"`;
ses.logs.unshift(`<span style="color:${b.color};">• ${b.name} nâng giá lên <strong>💎${npcRaise}</strong>!</span>`);
}
}
}
if (global.vanCoSfx) global.vanCoSfx.play("click");
if (ses.bidders.every(b=>b.dropped)&&ses.highestBidder==="Bạn") {
concludeWin(ses.currentBid);
return;
}
renderAuctionView();
};

body.querySelector("#fr-auc-bid10").addEventListener("click",()=>placeBid(bid10,false));
body.querySelector("#fr-auc-bid25").addEventListener("click",()=>placeBid(bid25,true));
body.querySelector("#fr-auc-buyout").addEventListener("click",()=>concludeWin(lot.buyoutPrice));
const bGavel=body.querySelector("#fr-auc-gavel");
if (bGavel) {
bGavel.addEventListener("click",()=>{
const activeNpcs=ses.bidders.filter(b=> !b.dropped&&Math.round(lot.startPrice*b.mult)>ses.currentBid);
if (activeNpcs.length>0&&Math.random()<0.45) {
const sniper=activeNpcs[0];
const snipeVal=Math.min(Math.round(lot.startPrice*sniper.mult),ses.currentBid + step10);
ses.currentBid=snipeVal;
ses.highestBidder=sniper.name;
sniper.lastLine=`"Khoan đã! Tại hạ trả 💎${snipeVal}!"`;
ses.logs.unshift(`<span style="color:${sniper.color};">• ${sniper.name} bất ngờ hô giá phút chót: <strong>💎${snipeVal}</strong>!</span>`);
renderAuctionView();
} else {
concludeWin(ses.currentBid);
}
});
}
body.querySelector("#fr-auc-leave").addEventListener("click",()=>{
this._activeSession=null;
renderAuctionView();
});
return;
}

const lots=this.generateLotsForTown(settlement);
const rid=settlement.regionId||ex.regionId||"nam_cuong";
const bidderTemplates=REGIONAL_BIDDERS[rid]||REGIONAL_BIDDERS.nam_cuong;

body.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
<span class="sub-text">Mỗi Thành Thị tổ chức đấu giá ngầm 3 kỳ trân đặc hữu. Tranh giá với 3 Cổ Sư địa phương để đoạt bảo vật!</span>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">💎 Hiện có: ${Math.floor(pl.primevalStones).toLocaleString("vi-VN")}</span>
</div>
<div style="display:flex;flex-direction:column;gap:8px;">
${lots.map((lot,idx)=>`
<div class="sim-box" style="border-color:${lot.sold?"#3a3e47" :"#d4af37"};display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div style="flex:1;min-width:200px;">
<strong style="color:${lot.sold?"#8a929a" :"#ffd700"};font-size:13.5px;">${lot.title}</strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${lot.subtitle}</div>
<div style="font-size:11.5px;color:#7ef7c4;margin-top:3px;">Giá khởi điểm: <strong>💎${lot.startPrice}</strong> • Mua đứt: <strong>💎${lot.buyoutPrice}</strong></div>
</div>
${lot.sold
?`<span class="badge" style="border-color:#5cc995;color:#7ef7c4;">✅ Đã Đấu Giá Xong</span>`
:`<button class="btn-primary fr-auc-enter-lot" data-lidx="${idx}" ${pl.primevalStones<lot.startPrice?"disabled" :""}>🔨 Tranh Giá</button>`
}
</div>`).join("")}
</div>`;

body.querySelectorAll(".fr-auc-enter-lot").forEach(btn=>{
btn.addEventListener("click",()=>{
const lot=lots[parseInt(btn.getAttribute("data-lidx"),10)];
if (!lot||lot.sold||pl.primevalStones<lot.startPrice) return;
this._activeSession={
lot,
currentBid:lot.startPrice,
highestBidder:"Chưa có ai",
bidders:bidderTemplates.map(bt=>({...bt,dropped:false,lastLine:"Đang quan sát bảo vật..."})),
logs:[`<span style="color:#ffd700;">🔔 Phiên đấu giá 【${lot.title}】 bắt đầu! Giá khởi điểm 💎${lot.startPrice}.</span>`]
};
renderAuctionView();
});
});
};

renderAuctionView();
modal.classList.remove("hidden");
}
}

global.FiveRegionsAuction=FiveRegionsAuction;
})(window);

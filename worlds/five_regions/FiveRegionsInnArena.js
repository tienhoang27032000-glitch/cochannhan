(function (global) {
"use strict";

const ARENA_CHALLENGERS={
nam_cuong:[
{name:"Cổ Nguyệt Kiếm Sĩ",path:"Kiếm Đạo",title:"Tán Tu Tân Tú",mult:0.85,wagerStones:60,guId:"phong_nhan_gu"},
{name:"Bạch Gia Băng Sư",path:"Băng Đạo",title:"Trấn Phủ Cao Thủ",mult:1.05,wagerStones:140,guId:"bach_cot_xa_gu"},
{name:"Thương Gia Độc Sư",path:"Độc Đạo",title:"Địa Vực Quái Kiệt",mult:1.28,wagerStones:260,guId:"huyet_nguyet_gu"}
],
tay_mac:[
{name:"Sa Mạc Hành Giả",path:"Thổ Đạo",title:"Tán Tu Tân Tú",mult:0.85,wagerStones:65,guId:"sa_bao_gu"},
{name:"Xích Diễm Thương Sư",path:"Viêm Đạo",title:"Trấn Phủ Cao Thủ",mult:1.08,wagerStones:150,guId:"hoa_long_gu"},
{name:"Phòng Gia Dị Khách",path:"Độc Đạo",title:"Địa Vực Quái Kiệt",mult:1.30,wagerStones:280,guId:"doc_hat_gu"}
],
trung_chau:[
{name:"Thiên Liên Đệ Tử",path:"Mộc Đạo",title:"Tán Tu Tân Tú",mult:0.88,wagerStones:70,guId:"sinh_co_moc_gu"},
{name:"Linh Duyên Kiếm Khách",path:"Kiếm Đạo",title:"Trấn Phủ Cao Thủ",mult:1.10,wagerStones:160,guId:"phi_kiem_gu"},
{name:"Chiến Tiên Tông Lực Sĩ",path:"Lực Đạo",title:"Địa Vực Quái Kiệt",mult:1.32,wagerStones:300,guId:"tinh_hai_gu"}
],
bac_nguyen:[
{name:"Hoàng Kim Chiến Kỵ",path:"Lực Đạo",title:"Tán Tu Tân Tú",mult:0.88,wagerStones:65,guId:"bang_nhan_gu"},
{name:"Hắc Gia Băng Sư",path:"Băng Đạo",title:"Trấn Phủ Cao Thủ",mult:1.10,wagerStones:155,guId:"tuyet_ngan_gu"},
{name:"Lưu Gia Quái Kiệt",path:"Vận Đạo",title:"Địa Vực Quái Kiệt",mult:1.30,wagerStones:285,guId:"cam_ly_van_gu"}
],
dong_hai:[
{name:"Thanh Hải Thủy Sư",path:"Thủy Đạo",title:"Tán Tu Tân Tú",mult:0.86,wagerStones:65,guId:"thuy_tien_gu"},
{name:"Minh Châu Lôi Khách",path:"Lôi Đạo",title:"Trấn Phủ Cao Thủ",mult:1.08,wagerStones:155,guId:"thuy_long_gu"},
{name:"Hải Uyên Ẩn Sĩ",path:"Quang Đạo",title:"Địa Vực Quái Kiệt",mult:1.32,wagerStones:295,guId:"kim_long_gu"}
]
};

class FiveRegionsInnArena {
constructor(explorer) {
this.ex=explorer;
this._duel=null;
}

openInnArenaModal(settlement) {
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const gs=g&&g.guSystem;
if (!pl|| !ap|| !gs) return;

let modal=document.getElementById("fr-arena-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-arena-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="299";
modal.innerHTML=`
<div class="modal-window" style="max-width:640px;width:95vw;border-color:#ff9f43;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-ar-title" style="margin:0;font-size:16.5px;color:#ffd700;">🥊 Võ Đài Quán Trọ &amp; Cược Cổ</h2>
<button id="fr-ar-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-ar-body" class="modal-body" style="max-height:82dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-ar-close").addEventListener("click",()=>{this._duel=null;modal.classList.add("hidden");});
modal.addEventListener("click",(e)=>{if (e.target===modal) {this._duel=null;modal.classList.add("hidden");}});
}

const rid=settlement.regionId||ex.regionId||"nam_cuong";
const challengers=ARENA_CHALLENGERS[rid]||ARENA_CHALLENGERS.nam_cuong;
const pRank=Math.max(1,Math.min(5,ap.rank||1));
const guDb=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};

const renderView=()=>{
const body=modal.querySelector("#fr-ar-body");
modal.querySelector("#fr-ar-title").textContent=`🥊 Võ Đài Tỷ Thí & Cược Cổ — ${settlement.name}`;

// Active Duel Turn View
if (this._duel) {
const d=this._duel;
const pPct=Math.max(0,Math.round((d.pHp / d.pMaxHp)*100));
const ePct=Math.max(0,Math.round((d.eHp / d.eMaxHp)*100));
const M=global.VanCoDaoMatrix;

const equippedGus=[];
for (let i=0;i<4;i++) {const gu=gs.getEquippedGuAt(i);if (gu&&gu.isRefined) equippedGus.push(gu);}
const equippedKms=[];
for (let k=0;k<4;k++) {const mv=gs.getEquippedKillerMoveAt(k);if (mv) equippedKms.push(mv);}

const actionBtns=[
...equippedGus.map((gu,idx)=>{
const cRel=(M&&M.evaluateCounterMatchup(gu.path,{daoPath:d.opp.path},pl).relation==="counter")?" 💥Khắc!" :"";
return `<button class="btn-primary fr-ar-act" data-atype="gu" data-aidx="${idx}" style="font-size:11.5px;padding:7px 9px;">${gu.icon} ${gu.name}${cRel}</button>`;
}),
...equippedKms.map((mv,idx)=>{
const cRel=(M&&M.evaluateCounterMatchup(mv.path,{daoPath:d.opp.path},pl).relation==="counter")?" 💥Khắc!" :"";
return `<button class="btn-accent fr-ar-act" data-atype="km" data-aidx="${idx}" style="font-size:11.5px;padding:7px 9px;">⚡ ${mv.name} (+Thuần Thục)${cRel}</button>`;
}),
`<button class="btn-secondary fr-ar-act" data-atype="guard" data-aidx="0" style="font-size:11.5px;padding:7px 9px;">🛡️ Vận Công Hộ Thể (+18% HP &amp; Giảm 60% Sát Thương)</button>`
].join("");

body.innerHTML=`
<div class="split-2" style="gap:8px;margin-bottom:10px;">
<div class="sim-box" style="border-color:#7ef7c4;">
<strong style="color:#7ef7c4;">${pl.name} (${ap.rank} Chuyển)</strong>
<div class="progress-track mt-5" style="height:10px;"><div class="progress-fill" style="width:${pPct}%;background:#5cc995;"></div></div>
<div class="sub-text mt-5">❤️ ${d.pHp} / ${d.pMaxHp} HP</div>
</div>
<div class="sim-box" style="border-color:#ff6b6b;">
<strong style="color:#ff8a8a;">${d.opp.name} [${d.opp.path}]</strong>
<div class="progress-track mt-5" style="height:10px;"><div class="progress-fill" style="width:${ePct}%;background:#ff5252;"></div></div>
<div class="sub-text mt-5">❤️ ${d.eHp} / ${d.eMaxHp} HP • Cược: ${d.wagerLabel}</div>
</div>
</div>
<div style="max-height:145px;overflow-y:auto;padding:8px 10px;background:rgba(7,10,16,0.92);border:1px solid #2e3844;border-radius:6px;font-size:12px;margin-bottom:10px;">
${d.logs.map(l=>`<div style="margin-bottom:4px;">${l}</div>`).join("")}
</div>
${d.finished
?`<button id="fr-ar-back" class="btn-primary" style="width:100%;">↩️ Quay Lại Sảnh Võ Đài</button>`
:`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;">${actionBtns}</div>`
}`;

if (d.finished) {
body.querySelector("#fr-ar-back").addEventListener("click",()=>{this._duel=null;renderView();});
return;
}

body.querySelectorAll(".fr-ar-act").forEach(btn=>{
btn.addEventListener("click",()=>{
const aType=btn.getAttribute("data-atype");
const aIdx=parseInt(btn.getAttribute("data-aidx"),10)||0;
let guarding=false;

if (aType==="guard") {
guarding=true;
const heal=Math.round(d.pMaxHp*0.18);
d.pHp=Math.min(d.pMaxHp,d.pHp + heal);
d.logs.unshift(`<span style="color:#7ef7c4;">• 🛡️ Bạn vận công hộ thể, hồi +${heal} HP &amp; giảm 60% sát thương nhận vào!</span>`);
} else if (aType==="km"&&equippedKms[aIdx]) {
const mv=equippedKms[aIdx];
const match=M?M.evaluateCounterMatchup(mv.path,{daoPath:d.opp.path},pl) :{relation:"neutral",multiplier:1.0};
const mInfo=M?M.getKillerMoveMasteryInfo(mv.masteryExp||0) :{dmgMult:1.0};
const dmg=Math.max(25,Math.round((pl.atk*2.2 + (mv.power||50)*0.45)*match.multiplier*mInfo.dmgMult*(0.92 + Math.random()*0.18)));
d.eHp=Math.max(0,d.eHp - dmg);
if (typeof gs.addKillerMoveMasteryExp==="function") gs.addKillerMoveMasteryExp(mv.id,22,true);
d.logs.unshift(`<span style="color:#ffd700;">• ⚡ Thi triển Sát Chiêu 【${mv.name}】 gây <strong>-${dmg} HP</strong>${match.relation==="counter"?" (💥 PHÁ KHÍ +35%!)":""} (+22 Thuần Thục)!</span>`);
} else if (equippedGus[aIdx]) {
const gu=equippedGus[aIdx];
const match=M?M.evaluateCounterMatchup(gu.path,{daoPath:d.opp.path},pl) :{relation:"neutral",multiplier:1.0};
const dmg=Math.max(18,Math.round((pl.atk*1.45 + (gu.power||25)*0.4)*match.multiplier*(0.92 + Math.random()*0.18)));
d.eHp=Math.max(0,d.eHp - dmg);
d.logs.unshift(`<span style="color:#7ef7f0;">• ${gu.icon} Thôi động 【${gu.name}】 gây <strong>-${dmg} HP</strong>${match.relation==="counter"?" (💥 PHÁ KHÍ +35%!)":""}!</span>`);
}

if (d.eHp<=0) {
d.finished=true;
const winStones=d.stakeStones*2;
pl.primevalStones +=winStones;
let bonusMsg=`+${winStones.toLocaleString("vi-VN")}💎`;
if (d.isGuBet&&d.opp.guId) {
const wonGu=gs.addGuToStorage(d.opp.guId,{rank:pRank,isRefined:false,refinementProgress:0});
if (wonGu) bonusMsg +=` & 🪲 ${wonGu.name} (${pRank}C)`;
}
if (g.questManager) g.questManager.addReputation(rid,15);
d.logs.unshift(`<strong style="color:#ffd700;">🏆 CHIẾN THẮNG VÕ ĐÀI! Đoạt lấy ${bonusMsg} &amp; +15 Danh Vọng!</strong>`);
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (g.ui) {g.ui.addLog(`🥊 [Võ Đài ${settlement.name}] Đánh bại ${d.opp.name}, thắng cược ${bonusMsg}!`,"loot");g.ui.updateHubTopbar();}
if (g.autoSaveNow) g.autoSaveNow("inn_arena_win");
renderView();
return;
}

// Opponent Counter-Attack
const rawEDmg=Math.max(12,Math.round(d.eAtk*(0.88 + Math.random()*0.25)*(guarding?0.40 :1.0)));
d.pHp=Math.max(0,d.pHp - rawEDmg);
d.logs.unshift(`<span style="color:#ff8a8a;">• ⚔️ ${d.opp.name} phản công bằng ${d.opp.path} gây <strong>-${rawEDmg} HP</strong>!</span>`);
if (global.vanCoSfx) global.vanCoSfx.play("hit");

if (d.pHp<=0) {
d.finished=true;
d.logs.unshift(`<strong style="color:#ff5252;">💀 Thất bại trên võ đài! Mất tiền cược 💎${d.stakeStones.toLocaleString("vi-VN")} (không tổn hại thực thể).</strong>`);
if (g.ui) {g.ui.addLog(`🥊 [Võ Đài ${settlement.name}] Thua tỷ thí trước ${d.opp.name} (-${d.stakeStones}💎).`,"warning");g.ui.updateHubTopbar();}
}
renderView();
});
});
return;
}

// Challenger Selection View
body.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
<span class="sub-text">Thách đấu cao thủ địa phương ngay tại Quán Trọ để thắng gấp đôi Nguyên Thạch, luyện <strong>Độ Thuần Thục Sát Chiêu (+22/lượt)</strong> và cược đoạt Cổ Trùng!</span>
<span class="badge" style="border-color:#ffd700;color:#ffd700;">💎 Hiện có: ${Math.floor(pl.primevalStones).toLocaleString("vi-VN")}</span>
</div>
<div style="display:flex;flex-direction:column;gap:8px;">
${challengers.map((ch,idx)=>{
const guMeta=guDb[ch.guId]||{name:"Cổ Trùng Đặc Sản",icon:"🪲"};
const stake=Math.round(ch.wagerStones*(1 + (pRank - 1)*0.45));
const guStake=Math.round(stake*1.5);
return `
<div class="sim-box" style="border-color:#ff9f43;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:14px;">🥊 ${ch.name} <span class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">${ch.path}</span></strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">${ch.title} (${pRank} Chuyển) • Cổ Trùng cược: <strong>${guMeta.icon} ${guMeta.name} (${pRank}C)</strong></div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;">
<button class="btn-primary fr-ar-start" data-cidx="${idx}" data-gubet="0" ${pl.primevalStones<stake?"disabled" :""}>💰 Cược 💎${stake} (Thắng x2)</button>
<button class="btn-accent fr-ar-start" data-cidx="${idx}" data-gubet="1" ${pl.primevalStones<guStake?"disabled" :""}>🪲 Cược Cổ 💎${guStake}</button>
</div>
</div>
</div>`;
}).join("")}
</div>`;

body.querySelectorAll(".fr-ar-start").forEach(btn=>{
btn.addEventListener("click",()=>{
const ch=challengers[parseInt(btn.getAttribute("data-cidx"),10)];
const isGuBet=btn.getAttribute("data-gubet")==="1";
if (!ch) return;
const baseStake=Math.round(ch.wagerStones*(1 + (pRank - 1)*0.45));
const stakeStones=isGuBet?Math.round(baseStake*1.5) :baseStake;
if (pl.primevalStones<stakeStones) return;
pl.primevalStones -=stakeStones;
if (g.ui) g.ui.updateHubTopbar();

const pMaxHp=Math.max(120,Math.round(pl.maxHp));
const eMaxHp=Math.round(pMaxHp*ch.mult);
this._duel={
opp:ch,
isGuBet,
stakeStones,
wagerLabel:isGuBet?`💎${stakeStones} + 🪲Cổ` :`💎${stakeStones}`,
pHp:pMaxHp,pMaxHp,
eHp:eMaxHp,eMaxHp,
eAtk:Math.max(14,Math.round((pl.atk||18)*ch.mult*0.95)),
finished:false,
logs:[`<span style="color:#ffd700;">🔔 Trận tỷ thí võ đài với 【${ch.name} (${ch.path})】 bắt đầu! Hãy tận dụng Tương Khắc Lưu Phái &amp; Sát Chiêu!</span>`]
};
renderView();
});
});
};

renderView();
modal.classList.remove("hidden");
}
}

global.FiveRegionsInnArena=FiveRegionsInnArena;
})(window);

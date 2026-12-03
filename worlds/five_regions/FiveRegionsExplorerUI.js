(function (global) {
"use strict";
const FiveRegionsExplorer=global.FiveRegionsExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,PX_PER_METER,SPEED_MODES,_intHash}=FiveRegionsExplorer._INTERNAL;
Object.assign(FiveRegionsExplorer.prototype,{
_setZoom(zVal) {
const clamped=Math.max(0.05,Math.min(20.0,Number(zVal)||1.0));
this.cam.zoom=Number(clamped.toFixed(3));
const zEl=this._screen&&this._screen.querySelector("#fr-zoom-lbl");
if (zEl) zEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
const qzEl=this._screen&&this._screen.querySelector("#fr-qz-lbl");
if (qzEl) qzEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
return this.cam.zoom;
},
_adjustZoom(delta) {
const cur=this.cam.zoom||1.0;
const steps=Math.abs(delta) / 0.10;
const mult=delta>=0?Math.pow(1.18,steps) :Math.pow(1 / 1.18,steps);
return this._setZoom(cur*mult);
},
_getFlightInfo() {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (gs&&typeof gs.getFlightSupportInfo==="function") {
return gs.getFlightSupportInfo();
}
return {canFly:false,maxModeIdx:0,bestGu:null,flyMult:1.0,flyStyle:"wings",flyColor:"#7ef7f0",reason:"🔒 Cần Cổ hỗ trợ bay để bay!"};
},
_syncSpeedBtn() {
const btn=this._screen&&this._screen.querySelector("#fr-act-speed");
if (!btn) return;
const fInfo=this._getFlightInfo();
if (!fInfo.canFly) this.speedModeIdx=0;
else if (this.speedModeIdx>1) this.speedModeIdx=1;
if (this.speedModeIdx>=1&&fInfo.canFly) {
btn.textContent=`🪽 Bay (x${fInfo.flyMult}) [F]`;
btn.style.borderColor=fInfo.flyColor||"#4ce6ff";
btn.style.color=fInfo.flyColor||"#4ce6ff";
} else if (this.pl&&this.pl.isSwimming) {
btn.textContent=fInfo.canFly?"🏊 Đang Bơi (Bấm [F] Bay)" :"🏊 Đang Bơi (🔒 Cần Cổ Bay)";
btn.style.borderColor="#4ce6ff";
btn.style.color="#7ef7f0";
} else if (!fInfo.canFly) {
btn.textContent="🚶 Đi Bộ (🔒 Cần Cổ Bay) [F]";
btn.style.borderColor="";
btn.style.color="";
} else {
btn.textContent="🚶 Đi Bộ (x1) [F]";
btn.style.borderColor="#7ef7c4";
btn.style.color="#7ef7c4";
}
},
_cycleSpeedMode() {
const fInfo=this._getFlightInfo();
this._cachedFlightInfo=fInfo;
if (!fInfo.canFly) {
this.speedModeIdx=0;
this._syncSpeedBtn();
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"🔒 Cần Cổ Trùng hỗ trợ bay (Bạch Vũ Dực, Ngự Vân, Ngự Kiếm, Lôi Dực...)!",color:"#ff9f43",life:2.1,maxLife:2.1});
const g=this.sys&&this.sys.game;
if (g&&g.ui&&typeof g.ui.addLog==="function") g.ui.addLog(fInfo.reason,"warning");
return;
}
this.speedModeIdx=this.speedModeIdx===0?1 :0;
this._syncSpeedBtn();
if (this.speedModeIdx>=1) {
const guName=fInfo.bestGu?fInfo.bestGu.name :"Cổ Phi Hành";
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`🪽 Ngự Không Phi Hành x${fInfo.flyMult} (${guName})`,color:fInfo.flyColor||"#4ce6ff",life:1.5,maxLife:1.5});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
} else {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🚶 Đã hạ cánh — Đi Bộ (x1)",color:"#7ef7c4",life:1.1,maxLife:1.1});
}
},
_handleResize() {
if (!this._canvas|| !this._screen) return;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const wrap=this._screen.querySelector(".dream-stage-wrap");
const w=isMob?window.innerWidth :Math.max(320,(wrap?wrap.clientWidth :window.innerWidth) - 8);
const h=isMob?window.innerHeight :Math.max(240,(wrap?wrap.clientHeight :window.innerHeight - 130) - 8);
const dpr=global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function"
?global.vanCoSettings.getRenderDpr()
:Math.min(2.5,window.devicePixelRatio||1);
this._dpr=dpr;this._viewW=w;this._viewH=h;
this._canvas.width=Math.round(w*dpr);this._canvas.height=Math.round(h*dpr);
this._canvas.style.width=`${w}px`;this._canvas.style.height=`${h}px`;
if (this._ctx) {
this._ctx.setTransform(dpr,0,0,dpr,0,0);
this._ctx.imageSmoothingEnabled=true;
try {this._ctx.imageSmoothingQuality=(global.vanCoSettings&&typeof global.vanCoSettings.getSmoothingQuality==="function")?global.vanCoSettings.getSmoothingQuality() :"low";} catch (e) {}
}
},
_blurActiveControl() {
try {
const ae=document.activeElement;
if (!ae||ae===document.body||typeof ae.blur!=="function") return;
const tag=ae.tagName?ae.tagName.toLowerCase() :"";
if (tag==="input"||tag==="textarea") return;
ae.blur();
} catch (err) {}
},
open(regionId="nam_cuong") {
this._blurActiveControl();
const D=global.VanCoFiveRegionsData;
this.regionId=D.FIVE_REGIONS_CONFIG[regionId]?regionId :"nam_cuong";
this.regionCfg=D.getRegionConfig(this.regionId);
this._clearAllChunkCaches();
const seed=this.sys?this.sys.getSeed(this.regionId) :Math.floor(100000 + Math.random()*900000000);
this.worldGen=new global.FiveRegionsWorldGen(this.regionId,seed);

this.speedModeIdx=0;
const spawnPt=(this.worldGen&&typeof this.worldGen.findDrySpawnNear==="function")?this.worldGen.findDrySpawnNear(0,0) :{x:0,y:0};
this.pl={x:spawnPt.x,y:spawnPt.y,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"down",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:spawnPt.x,y:spawnPt.y,zoom:1.0};
this._prewarmChunksAround(this.pl.x,this.pl.y);
this.leaves=[];this.ripples=[];this.floats=[];this.rockDebris=[];
this.projectiles=[];this.aoeRings=[];this.guCooldowns={};this.killerCooldowns={};
this.speedBuffTimer=0;this._lastHotbarSig="";this._compassTarget=null;this._nearbySettlement=null;this._nearbyEncounter=null;
if (this.encounters) this.encounters.reset();
if (this.siege) this.siege.reset();
this.active=true;this.keys={};this._ptrDown=false;

const scr=this._ensureDOM();
scr.querySelector("#fr-title").textContent=this.regionCfg.fullTitle;
scr.querySelector("#fr-region-select").value=this.regionId;
const spBtn=scr.querySelector("#fr-act-speed");
this._syncSpeedBtn();
this._setZoom(1.0);
this._syncGuHotbar(true);
scr.classList.remove("hidden");
this._handleResize();

this.floats.push({x:spawnPt.x,y:spawnPt.y - 34,text:`🌍 Đã Giáng Lâm ${this.regionCfg.name} (Vô Hạn Khám Phá)!`,color:this.regionCfg.color,life:1.8,maxLife:1.8});

if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("hub");
}
const _gFrOpen=this.sys&&this.sys.game;
if (_gFrOpen&&_gFrOpen.combat&&typeof _gFrOpen.combat.attachExplorerBridge==="function") {
_gFrOpen.combat.attachExplorerBridge(this,"five_regions");
}
this._lastTs=performance.now();
if (this._rafId) cancelAnimationFrame(this._rafId);
this._rafId=requestAnimationFrame((ts)=>this._loop(ts));
},
_pingNearestSettlement() {
if (!this.worldGen) return;
const discSet=new Set(Object.keys((this.sys&&this.sys.discoveredSettlements)||{}));
let target=this.worldGen.findNearestSettlement(this.pl.x,this.pl.y,discSet);
if (!target) target=this.worldGen.findNearestSettlement(this.pl.x,this.pl.y,null);
if (!target) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Không tìm thấy làng/thành quanh đây — hãy bay xa hơn!",color:"#ff9f43",life:1.4,maxLife:1.4});
return;
}
this._compassTarget=target;
const distM=Math.round(Math.hypot(target.x - this.pl.x,target.y - this.pl.y) / PX_PER_METER);
this.floats.push({x:this.pl.x,y:this.pl.y - 38,text:`🧭 ${target.isTown?"Thành" :"Làng"} ${target.name} — cách ${distM}m!`,color:"#ffd700",life:1.8,maxLife:1.8});
if (global.vanCoSfx) global.vanCoSfx.play("click");
},
_interactNearbySettlement() {
if (this._nearbyEncounter&&this.encounters&&this.encounters.interactWithTarget(this._nearbyEncounter)) {
return;
}
if (!this._nearbySettlement) {
this._pingNearestSettlement();
return;
}
const st=this._nearbySettlement;
const g=this.sys&&this.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap) return;

let modal=document.getElementById("fr-settlement-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-settlement-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="295";
modal.innerHTML=`
<div class="modal-window" style="max-width:560px;width:94vw;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-sm-title" style="margin:0;font-size:16.5px;color:#ffd700;">🏘️ Giao Lưu</h2>
<button id="fr-sm-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-sm-body" class="modal-body" style="max-height:76dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-sm-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

const renderModal=()=>{
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const mItems=(this.regionCfg.merchantItems||[]).map(iid=>itemDb[iid]).filter(Boolean);
modal.querySelector("#fr-sm-title").textContent=`${st.isTown?"🏯" :"🏘️"} ${st.name} (${this.regionCfg.name})`;
const body=modal.querySelector("#fr-sm-body");
body.innerHTML=`
<div class="sim-box" style="border-color:#7ef7c4;margin-bottom:10px;">
<strong style="color:#7ef7c4;">🏮 Quán Trọ &amp; Nghị Sự Đường (Miễn Phí)</strong>
<p class="sub-text mt-5">Dân làng nhiệt tình tiếp đón Cổ Sư du ngoạn! Nghỉ chân tại đây giúp hồi phục toàn bộ Sinh Mệnh, Tinh Thần và Chân Nguyên.</p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
<button id="fr-sm-rest" class="btn-primary">💚 Nghỉ Ngơi Hồi Đầy 100%</button>
<button id="fr-sm-rumor" class="btn-accent">🧭 Hỏi Đường Tới Thành Thị Tiếp Theo</button>
<button id="fr-sm-arena" class="btn-accent" style="border-color:#ff9f43;color:#ffd8a8;">🥊 Võ Đài Quán Trọ &amp; Cược Cổ</button>
<button id="fr-sm-siege" class="btn-danger" ${this.siege&&this.siege.isActive()?"disabled" :""}>🚨 Bảo Vệ Thôn Trấn (Thú Triều Công Thành)</button>
${(this.sys&&this.sys.getNotoriety(this.regionId)>0)
?`<button id="fr-sm-pardon" class="btn-danger">🕊️ Nộp Phạt Xóa Truy Nã (${this.sys.getNotoriety(this.regionId)*3}💎)</button>`
:""}
</div>
</div>
${st.isTown?`
<div class="sim-box" style="border-color:#c278ff;background:linear-gradient(90deg,rgba(36,18,52,0.88),rgba(12,16,24,0.95));margin-bottom:10px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:13.5px;">🏛️ Sảnh Đấu Giá Ngầm ${st.name}</strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">Tranh giá 3 bảo vật đặc sản ${this.regionCfg.name} (Cổ Trùng hiếm, Cổ Phương, Xá Lợi Cổ) với 3 Cổ Sư địa phương!</div>
</div>
<button id="fr-sm-open-auction" class="btn-accent" style="padding:7px 12px;font-size:12px;">🔨 Vào Đấu Giá Ngầm</button>
</div>
</div>` :""}
<div class="sim-box" style="border-color:#ffd700;">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
<strong style="color:#ffd700;">⚖️ Chợ Địa Phương (${st.isTown?"Thương Trấn" :"Chợ Làng"})${(this.sys&&this.sys.isSettlementDefended(st.id))?" • 🏆 Giảm 25% Vĩnh Viễn!" :""}</strong>
<span style="color:#ffd700;font-size:12px;">💎 ${Math.floor(pl.primevalStones||0).toLocaleString("vi-VN")}</span>
</div>
<div style="display:flex;flex-direction:column;gap:6px;">
${mItems.map(m=>{
const defDisc=(this.sys&&typeof this.sys.isSettlementDefended==="function"&&this.sys.isSettlementDefended(st.id))?0.75 :1.0;
const price=Math.max(10,Math.round((m.value||25)*(st.isTown?0.95 :1.05)*defDisc));
return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:rgba(10,14,22,0.85);border:1px solid #3c3429;border-radius:6px;">
<div>
<strong style="font-size:12.5px;">${m.icon} ${m.name}</strong>
<div class="sub-text" style="font-size:10.5px;">${m.desc}</div>
</div>
<button class="btn-mini btn-primary fr-sm-buy" data-iid="${m.id}" data-price="${price}" ${pl.primevalStones<price?"disabled" :""}>Mua 💎${price}</button>
</div>`;
}).join("")}
</div>
</div>`;

body.querySelector("#fr-sm-rest").addEventListener("click",()=>{
pl.hp=pl.maxHp;pl.mental=pl.maxMental;pl.stamina=pl.maxStamina||100;
if (!ap.isImmortal&&ap.aptitude) ap.currentEssence=ap.aptitude.maxSeaPercent;
if (global.vanCoSfx) global.vanCoSfx.play("refine_ok");
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"💚 Nghỉ Ngơi Quán Trọ — Hồi Đầy 100%!",color:"#7ef7c4",life:1.5,maxLife:1.5});
if (g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
body.querySelector("#fr-sm-rumor").addEventListener("click",()=>{
modal.classList.add("hidden");
this._pingNearestSettlement();
});
const bAuc=body.querySelector("#fr-sm-open-auction");
if (bAuc&&this.auction) {
bAuc.addEventListener("click",()=>{
modal.classList.add("hidden");
this.auction.openTownAuctionModal(st);
});
}
const bArena=body.querySelector("#fr-sm-arena");
if (bArena&&this.innArena) {
bArena.addEventListener("click",()=>{
modal.classList.add("hidden");
this.innArena.openInnArenaModal(st);
});
}
const bSiege=body.querySelector("#fr-sm-siege");
if (bSiege&&this.siege) {
bSiege.addEventListener("click",()=>{
modal.classList.add("hidden");
this.siege.startSiegeAtSettlement(st);
});
}
const bPardon=body.querySelector("#fr-sm-pardon");
if (bPardon&&this.sys) {
bPardon.addEventListener("click",()=>{
const fine=this.sys.getNotoriety(this.regionId)*3;
if (pl.primevalStones<fine) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Không đủ ${fine}💎 nộp phạt!`,color:"#ff6b6b",life:1.3,maxLife:1.3});return;}
pl.primevalStones -=fine;
this.sys.notoriety[this.regionId]=0;
if (g.autoSaveNow) g.autoSaveNow("five_regions_pardon");
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"🕊️ Đã xóa sạch Truy Nã Đại Vực!",color:"#7ef7c4",life:1.6,maxLife:1.6});
if (g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
}
body.querySelectorAll(".fr-sm-buy").forEach(btn=>{
btn.addEventListener("click",()=>{
const iid=btn.getAttribute("data-iid");
const price=parseInt(btn.getAttribute("data-price"),10)||20;
if (pl.primevalStones<price) return;
pl.primevalStones -=price;
pl.addItem(iid,1);
const m=itemDb[iid]||{name:iid,icon:"📦"};
if (global.vanCoSfx) global.vanCoSfx.play("click");
if (g.ui) {g.ui.addLog(`⚖️ Mua 1x ${m.icon} ${m.name} tại ${st.name} (-${price}💎).`,"loot");g.ui.updateHubTopbar();}
renderModal();
});
});
};
renderModal();
modal.classList.remove("hidden");
},
_getAimWorldPoint() {
if (this._canvas&&this._ptrX&&this._ptrY) {
const z=this.cam.zoom||1.0;
const viewW=(this._viewW||this._canvas.width) / z;
const viewH=(this._viewH||this._canvas.height) / z;
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
return {x:camX + this._ptrX / z,y:camY + this._ptrY / z};
}
const dirAng=global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0;
return {x:this.pl.x + Math.cos(dirAng)*220,y:this.pl.y + Math.sin(dirAng)*220};
},
_castEquippedGuSlot(slotIdx) {
const gs=this.sys&&this.sys.game&&this.sys.game.guSystem;
if (!gs) return false;
const gu=gs.getEquippedGuAt(slotIdx);
if (!gu) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô ${slotIdx + 1} trống — Bấm [O] lắp Cổ!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castGuInstanceDirect(gu);
},
_openTeleportMap(gu,fullName) {
const tm=global.vanCoTeleportMap;
const wg=this.worldGen;
if (!tm||!wg) return false;
if (tm.isOpen()) return false;
// Dừng mọi thao tác di chuyển đang giữ
this.keys={};this._ptrDown=false;
if (this._joy&&this._joy.reset) this._joy.reset();
const cfg=this.regionCfg||{};
const ex=this;
tm.open({
title:`🦋 ${fullName} — Định Tiên Du`,
subtitle:`${cfg.name||"Ngũ Vực"} • Chọn nơi đến rồi bấm [Dịch Chuyển]`,
accent:cfg.color||"#7ef7c4",
player:{x:this.pl.x,y:this.pl.y},
zoomable:true,
initialRange:25000,
minRange:120,
maxRange:1e13,
markerMaxRange:52000,
gridN:56,
legend:["<span style=\"color:#ffd700\">■</span> Thành trấn","<span style=\"color:#7ef7c4\">■</span> Thôn làng","<span style=\"color:#c278ff\">◆</span> Dị tượng"],
sample:(wx,wy)=>{
const s=wg.sampleTerrain(wx,wy);
return {rgb:(s.biome&&s.biome.mapRgb)||[34,96,62],water:!!s.isWater,name:s.biome?s.biome.name :""};
},
markers:(x0,y0,x1,y1)=>{
const out=[];
for (const st of wg.getSettlementsNearRect(x0,y0,x1,y1)) {
out.push({
x:st.x,y:st.y,landOffX:0,landOffY:st.isTown?150 :110,
name:st.name,icon:st.isTown?"🏯" :"🏘️",
color:st.isTown?"#ffd700" :"#7ef7c4",size:st.isTown?5.8 :4.0,shape:"square"
});
}
if (ex.encounters) {
for (const an of ex.encounters.getAnomaliesNearRect(x0,y0,x1,y1)) {
const plain=String(an.name||"Dị tượng").replace(/^\S+\s*/,"");
const icon=an.kind==="meteorite"?"☄️" :(an.kind==="inheritance"?"📜" :"🌀");
out.push({x:an.x,y:an.y,landOffX:0,landOffY:90,name:plain,icon,color:an.accent||"#c278ff",size:4.2,shape:"diamond"});
}
}
return out;
},
onConfirm:(t)=>this._finishTeleport(gu,fullName,t.x,t.y,t.marker)
});
return true;
},
_finishTeleport(gu,fullName,tx,ty,marker) {
const g=this.sys&&this.sys.game;
if (!this.active||!g||!g.aperture||!gu||!Number.isFinite(tx)||!Number.isFinite(ty)) return false;
const ap=g.aperture;
if (!gu.isRefined||(gu.hunger||0)<=0) return false;
if (!ap.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path)) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Thiếu Chân/Tiên Nguyên! Bấm [I] nạp thạch!",color:"#ff6b6b",life:1.4,maxLife:1.4});
return false;
}
if (!ap.consumeEssence(gu.essenceCost,gu.rank,gu.path).success) return false;
this.guCooldowns[gu.instanceId]=Math.max(0.35,Number(gu.cooldown||1.2));
if (gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu") gu.hunger=100;else gu.hunger=Math.max(0,Number(((gu.hunger||100) - 0.15).toFixed(2)));
const ox=this.pl.x;const oy=this.pl.y;
this.aoeRings.push({x:ox,y:oy,r:10,maxR:95,color:"#5cc995",life:0.5,maxLife:0.5});
this.pl.x=tx;this.pl.y=ty;
this.pl.z=0;this.pl.vz=0;this.pl.jumpCount=0;
// Dịch chuyển xa: kéo camera tới ngay & dựng sẵn chunk quanh đích để tránh giật / ló ô trống
this.cam.x=tx;this.cam.y=ty;
this._prewarmChunksAround(tx,ty);
this.aoeRings.push({x:tx,y:ty,r:12,maxR:120,color:"#7ef7c4",life:0.55,maxLife:0.55});
const dest=marker?marker.name :`(${Math.round(tx/PX_PER_METER).toLocaleString("vi-VN")}m, ${Math.round(ty/PX_PER_METER).toLocaleString("vi-VN")}m)`;
this.floats.push({x:tx,y:ty - 36,text:`🦋 ${fullName} → ${dest}!`,color:"#7ef7c4",life:1.6,maxLife:1.6});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
this._syncGuHotbar(true);
return true;
},
castGuInstanceDirect(gu) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !gu) return false;
const fullName=(global.GuSystem&&global.GuSystem.formatGuNameWithRank)?global.GuSystem.formatGuNameWithRank(gu) :gu.name;
if (gu.id==="dinh_tien_du_gu"&&global.vanCoTeleportMap) {
if (!gu.isRefined) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] chưa luyện hóa!`,color:"#ff9f43",life:1.2,maxLife:1.2});return false;}
if ((gu.hunger||0)<=0) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] đói (0%)!`,color:"#ff6b6b",life:1.2,maxLife:1.2});return false;}
if (!g.aperture.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path)) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Thiếu Chân/Tiên Nguyên! Bấm [I] nạp thạch!",color:"#ff6b6b",life:1.2,maxLife:1.2});return false;}
return this._openTeleportMap(gu,fullName);
}
if (g.combat&&typeof g.combat.activateGuInstanceDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"five_regions");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateGuInstanceDirect(gu,aim.x,aim.y);
if (ok) {
this.pl.x=g.player.x;this.pl.y=g.player.y;
if (gu.type==="movement") this.speedBuffTimer=Math.max(this.speedBuffTimer,6.0);
if (global.vanCoSfx) global.vanCoSfx.play(gu.type==="movement"?"dash" :"reaction");
this._syncGuHotbar(true);
}
return ok;
}
return false;
},
castKillerMoveDirect(move) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !move) return false;
if (g.combat&&typeof g.combat.activateKillerMoveDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"five_regions");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateKillerMoveDirect(move,aim.x,aim.y);
if (ok) {
this.pl.x=g.player.x;this.pl.y=g.player.y;
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._syncGuHotbar(true);
}
return ok;
}
return false;
},
_castEquippedKillerSlot(kIdx) {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!gs) return false;
const move=gs.getEquippedKillerMoveAt(kIdx);
if (!move) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô Sát Chiêu ${["Z","X","C","V"][kIdx]} chưa gán!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castKillerMoveDirect(move);
},
_syncGuHotbar(force=false) {
const bar=this._screen&&this._screen.querySelector("#fr-gu-hotbar");
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!bar|| !gs) return;
const getGuCd=(id)=>Math.max(this.guCooldowns[id]||0,(g.combat&&typeof g.combat.getGuCooldownRemaining==="function")?g.combat.getGuCooldownRemaining(id) :0);
const getKmCd=(id)=>Math.max(this.killerCooldowns[id]||0,(g.combat&&typeof g.combat.getKillerMoveCooldownRemaining==="function")?g.combat.getKillerMoveCooldownRemaining(id) :0);
const sigParts=[];
for (let i=0;i<8;i++) {const gu=gs.getEquippedGuAt(i);sigParts.push(gu?`${gu.instanceId}:${Math.ceil(getGuCd(gu.instanceId)*10)}` :"_");}
for (let k=0;k<4;k++) {const mv=gs.getEquippedKillerMoveAt(k);sigParts.push(mv?`${mv.id}:${Math.ceil(getKmCd(mv.id)*10)}` :"_");}
const gh=g.guHouse;
if (gh) sigParts.push(`${gh.isBoarded?1 :0}:${gh.activeSlotIdx}:${gh.equippedHouseSlots.join(",")}`);
const sig=sigParts.join("|");
if (!force&&this._lastHotbarSig===sig) return;
this._lastHotbarSig=sig;

const guBtns=[];
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);const cd=gu?getGuCd(gu.instanceId) :0;
const art=gu?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,22,"gu-inline-art") :gu.icon) :"—";
guBtns.push(`<button class="ble-gu-slot ${gu?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-gslot="${i}" title="${gu?gu.name :"Trống"}"><span class="ble-slot-k">${i + 1}</span><span class="ble-slot-art">${art}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const kmKeys=["Z","X","C","V"];const kmBtns=[];
for (let k=0;k<4;k++) {
const mv=gs.getEquippedKillerMoveAt(k);const cd=mv?getKmCd(mv.id) :0;
kmBtns.push(`<button class="ble-km-slot ${mv?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-kslot="${k}" title="${mv?mv.name :"Chưa gán"}"><span class="ble-slot-k">${kmKeys[k]}</span><span class="ble-slot-art">${mv?(mv.icon||"⚡") :"—"}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const ghBtns=[];
if (gh) {
gh._autoFillSlotsIfEmpty();
for (let hi=0;hi<3;hi++) {
const hc=gh.getSlotConfig(hi);const isAct=Boolean(gh.isBoarded&&gh.activeSlotIdx===hi);
ghBtns.push(`<button class="ble-gh-slot ${hc?"filled" :"empty"} ${isAct?"is-boarded" :""}" data-ghslot="${hi}" title="${hc?hc.tpl.name :"Ô Cổ Ốc Trống"}"><span class="ble-slot-k">Ốc${hi + 1}</span><span class="ble-slot-art">${hc?hc.tpl.icon :"🏛️"}</span></button>`);
}
}
bar.innerHTML=`<div class="ble-slots-row">${guBtns.join("")}<span class="ble-slot-sep"></span>${kmBtns.join("")}${ghBtns.length?`<span class="ble-slot-sep"></span>${ghBtns.join("")}` :""}</div>`;
},
_triggerJump() {
if (this.pl.isSwimming||(this.pl.isInWater&&this.speedModeIdx===0&&this.pl.z<=2)) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🏊 Đang bơi không thể nhảy!",color:"#4ce6ff",life:1.1,maxLife:1.1});
}
return;
}
if (this.pl.jumpCount>=1||this.pl.z>2) return;
this.pl.vz=365;
this.pl.z=Math.max(this.pl.z,2);
this.pl.jumpCount=1;
if (global.vanCoSfx) global.vanCoSfx.play("jump");
}
});

})(window);

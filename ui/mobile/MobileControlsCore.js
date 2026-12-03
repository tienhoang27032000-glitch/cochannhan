(function (global) {
"use strict";
// ==============================================================================
// VẠN CỔ TIÊN ĐỒ — BRAND-NEW GROUND-UP MOBILE UI ARCHITECTURE (v78)
// - Mobile Hub: 38px Slim Header + 5-Category Bottom Dock + 1-Tap Sub-Tab Strip
//   (Eliminates cramped sidebar & endless hunting for 15 tabs!)
// - Mobile Battle: Replaces colliding desktop top panels with Minimalist Floating
//   Micro-HUD + Centered Modal Menu (☰) + Compact 2-Deck MOBA Skill Pad
//   (Deck 1: 8 Gu Slots | Deck 2: 4 Killer Moves + 3 Gu House Slots + 1 Ult!)
// - Zero overlapping menus, zero bulky top bars, locked 60 FPS on phones!
// ==============================================================================

const MOBILE_MODE_STORAGE_KEY="van_co_tien_do_mobile_ui_mode";

const HUB_CATEGORIES=[
{
id:"cat_explore",icon:"🗺️",label:"Chinh Phạt",
tabs:[
{id:"tab-maps",label:"🗺️ Bản Đồ"},
{id:"tab-five-regions",label:"🌍 Ngũ Vực"},
{id:"tab-reverse-flow",label:"🌊 Nghịch Lưu"},
{id:"__three_kings__",label:"🦋 Tam Vương"},
{id:"__training_map__",label:"🥋 Luyện Tập"}
]
},
{
id:"cat_cultivate",icon:"☯️",label:"Tu Luyện",
tabs:[
{id:"tab-character",label:"👤 Nhân Vật"},
{id:"tab-aperture",label:"☯️ Không Khiếu"},
{id:"tab-blessed-land",label:"🏡 Phúc Địa"},
{id:"tab-dao-attainment",label:"🌌 Đạo & Mộng"}
]
},
{
id:"cat_arsenal",icon:"🪲",label:"Cổ & Thú",
tabs:[
{id:"tab-gu-storage",label:"🪲 Kho Cổ"},
{id:"tab-gu-roles",label:"🎯 Gán Cổ"},
{id:"tab-killer-moves",label:"⚡ Sát Chiêu"},
{id:"tab-gu-house",label:"🏛️ Cổ Ốc"},
{id:"tab-beast-army",label:"🐺 Thú Triều"}
]
},
{
id:"cat_economy",icon:"⚗️",label:"Luyện & Chợ",
tabs:[
{id:"tab-refinement",label:"⚗️ Luyện Cổ"},
{id:"tab-inventory",label:"🎒 Hành Trang"},
{id:"tab-market",label:"⚖️ Thương Hội"}
]
},
{
id:"cat_world",icon:"🏯",label:"Thế Lực",
tabs:[
{id:"tab-faction",label:"🏯 Thế Lực"},
{id:"tab-codex",label:"🏆 Thành Tựu & Cẩm Nang"},
{id:"tab-settings",label:"💾 Lưu / Tải"}
]
}
];

function safeReadPref(key,fallback) {
try {return localStorage.getItem(key)||fallback;} catch (e) {return fallback;}
}
function safeWritePref(key,val) {
try {localStorage.setItem(key,val);} catch (e) {}
}
function fmtCompact(n) {
const v=Number(n)||0;
if (v>=1000000) return `${(v/1000000).toFixed(1)}M`;
if (v>=10000) return `${(v/1000).toFixed(1)}K`;
return Math.floor(v).toLocaleString("vi-VN");
}
class MobileControls {
constructor(gameEngine) {
this.game=gameEngine;
this.isMobileActive=false;
this.modePreference=safeReadPref(MOBILE_MODE_STORAGE_KEY,"auto");
this._destroyed=false;
this.activeDeck="gu"; // "gu" (8 Gu slots) | "special" (4 Killers + 3 Gu Houses + 1 Ult)
this.minimapVisible=false;
this.activeHubCategory="cat_explore";

this.joystickPointerId=null;
this.lastMoveAngle=0;
this._joystickMetrics=null;
this._joystickPendingPos=null;
this._joystickRafId=null;
this._joystickSprinting=false;
this._canvasPointers=new Map();
this._pinchStartDist=0;
this._pinchStartZoom=1.0;
this.manualAim={active:false,worldX:0,worldY:0,expireAt:0};

this._syncRafId=null;
this._cooldownRafId=null;
this._lastCooldownTickAt=0;
this._resizeDebounceTimer=null;
this._fsResizeTimer=null;
this._triedAutoFs=false;
this._userExitedFs=false;
this._dismissedFsOverlay=false;
this._listeners=[];
this.el={};
this._guBtnRefs=[];
this._killerBtnRefs=[];
this._hudCache={gu:[],killer:[],dashText:null,dashOpacity:null,stoneText:null,herbText:null,hasTarget:null,toastText:null,topSig:""};
this._init();
}
_on(target,eventName,handler,options) {
if (!target||typeof target.addEventListener!=="function") return;
target.addEventListener(eventName,handler,options);
this._listeners.push({target,eventName,handler,options});
}
_init() {
this._injectRotateOverlay();
this._injectMobileHubShell();
this._injectMobileBattleShell();
this._injectSettingsOption();
this._bindGlobalViewportAndFocusEvents();
this._bindCanvasTouchAim();
this._evaluateMobileMode();
this.syncHubState();
this.requestSync(true);
}
_detectTouchDevice() {
const hasTouch=("ontouchstart" in window)||(navigator.maxTouchPoints>0);
const smallSide=Math.min(window.innerWidth,window.innerHeight);
return hasTouch&&smallSide<=920;
}
_evaluateMobileMode() {
if (this._destroyed) return;
const prevActive=this.isMobileActive;
if (this.modePreference==="on") this.isMobileActive=true;
else if (this.modePreference==="off") this.isMobileActive=false;
else this.isMobileActive=this._detectTouchDevice();

document.body.classList.toggle("mobile-ui",this.isMobileActive);
this._syncOrientationClasses();
this._joystickMetrics=null;

// Relocate #minimapCanvas cleanly between desktop slot & mobile floating slot!
this._syncMinimapPlacement();

if (prevActive&& !this.isMobileActive) {
this.resetAllControls();
this._stopAllSyncLoops();
} else if (this.isMobileActive) {
this.syncHubState();
this.requestSync(true);
}
if (this.game&&typeof this.game._handleResize==="function") {
this.game._handleResize();
}
if (this.game&&this.game.blessedLand&&this.game.blessedLand.explorer&&this.game.blessedLand.explorer.active) {
this.game.blessedLand.explorer._handleResize();
}
if (this.game&&this.game.fiveRegions&&this.game.fiveRegions.explorer&&this.game.fiveRegions.explorer.active) {
this.game.fiveRegions.explorer._handleResize();
}
this._syncRotateAndFullscreenPrompt();
}
_syncOrientationClasses() {
if (!document.body) return;
if (!this.isMobileActive) {
document.body.classList.remove("mobile-landscape","mobile-portrait");
return;
}
const isLand=(window.innerWidth>=window.innerHeight&&window.innerWidth>=540);
document.body.classList.toggle("mobile-landscape",isLand);
document.body.classList.toggle("mobile-portrait",!isLand);
}
_syncRotateAndFullscreenPrompt() {
this._syncOrientationClasses();
const ov=document.getElementById("mobile-rotate-overlay");
if (!ov) return;
if (!this.isMobileActive) {
ov.classList.remove("is-visible");
return;
}
const isPortrait=window.innerHeight>window.innerWidth;
const isFs=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
const ignorePortrait=document.body.classList.contains("ignore-portrait-lock");
const needPortraitFix=isPortrait&& !ignorePortrait;
const needFsFix= !isFs&& !this._dismissedFsOverlay&& !this._userExitedFs;
const shouldShow=needPortraitFix||needFsFix;

if (shouldShow) {
const titleEl=ov.querySelector("#m-rot-title");
const descEl=ov.querySelector("#m-rot-desc");
const btnMain=ov.querySelector("#btn-mobile-enter-landscape");
if (isPortrait) {
if (titleEl) titleEl.textContent="📱 Xoay Ngang & Bật Toàn Màn Hình";
if (descEl) descEl.textContent="Trên điện thoại, hãy bật Toàn Màn Hình và xoay ngang thiết bị ngay khi vào game để hiển thị đủ nút chiến đấu và tầm nhìn rộng nhất.";
if (btnMain) btnMain.textContent="⛶ Bật Toàn Màn Hình & Xoay Ngang";
} else {
if (titleEl) titleEl.textContent="⛶ Bật Chế Độ Toàn Màn Hình";
if (descEl) descEl.textContent="Chạm nút bên dưới để vào chế độ Toàn Màn Hình & khóa xoay ngang ngay lập tức!";
if (btnMain) btnMain.textContent="⛶ Vào Toàn Màn Hình Ngay";
}
ov.classList.add("is-visible");
} else {
ov.classList.remove("is-visible");
}
}
_syncMinimapPlacement() {
const mmCanvas=document.getElementById("minimapCanvas");
const desktopHost=document.querySelector(".battle-hud-top-right .minimap-panel");
const mobileHost=this.el.mobileMinimapBox;
if (!mmCanvas|| !desktopHost|| !mobileHost) return;
if (this.isMobileActive) {
if (mmCanvas.parentElement!==mobileHost) mobileHost.appendChild(mmCanvas);
mobileHost.classList.toggle("hidden",!this.minimapVisible);
} else {
if (mmCanvas.parentElement!==desktopHost) desktopHost.appendChild(mmCanvas);
}
}
async enterFullscreenAndLandscape() {
if (this._destroyed) return;
try {
const docEl=document.documentElement;
const reqFs=docEl.requestFullscreen||docEl.webkitRequestFullscreen||docEl.mozRequestFullScreen||docEl.msRequestFullscreen;
if (reqFs&& !document.fullscreenElement&& !document.webkitFullscreenElement) {
await reqFs.call(docEl);
}
} catch (e) {}
try {
if (screen.orientation&&typeof screen.orientation.lock==="function") {
await screen.orientation.lock("landscape");
}
} catch (e) {}
if (this._fsResizeTimer) clearTimeout(this._fsResizeTimer);
this._fsResizeTimer=setTimeout(()=>{
this._fsResizeTimer=null;
if (this._destroyed) return;
this._joystickMetrics=null;
if (this.game&&typeof this.game._handleResize==="function") this.game._handleResize();
},220);
}
async requestAutoFullscreenOnEntry() {
if (this._destroyed||this._userExitedFs) return;
const isFs=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
if (isFs) return;
try {
const docEl=document.documentElement;
const reqFs=docEl.requestFullscreen||docEl.webkitRequestFullscreen||docEl.mozRequestFullScreen||docEl.msRequestFullscreen;
if (reqFs) await reqFs.call(docEl);
} catch (e) {}
if (this.isMobileActive) {
try {
if (screen.orientation&&typeof screen.orientation.lock==="function") {
await screen.orientation.lock("landscape");
}
} catch (e) {}
}
}
async toggleFullscreen() {
const isFs=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
if (!isFs) {
this._userExitedFs=false;
await this.enterFullscreenAndLandscape();
} else {
this._userExitedFs=true;
try {
const exitFs=document.exitFullscreen||document.webkitExitFullscreen;
if (exitFs) await exitFs.call(document);
} catch (e) {}
}
}
_scheduleViewportRecompute(resetControls=false) {
if (this._destroyed) return;
this._joystickMetrics=null;
if (resetControls) this.resetAllControls();
if (this._resizeDebounceTimer) clearTimeout(this._resizeDebounceTimer);
this._resizeDebounceTimer=setTimeout(()=>{
this._resizeDebounceTimer=null;
if (this._destroyed) return;
this._evaluateMobileMode();
},120);
}
_bindGlobalViewportAndFocusEvents() {
this._on(window,"orientationchange",()=>this._scheduleViewportRecompute(true));
this._on(window,"fullscreenchange",()=>this._scheduleViewportRecompute(false));
this._on(window,"webkitfullscreenchange",()=>this._scheduleViewportRecompute(false));
this._on(window,"resize",()=>this._scheduleViewportRecompute(false));
this._on(window,"blur",()=>{this.resetAllControls();this._stopAllSyncLoops();});
this._on(window,"pagehide",()=>{this.resetAllControls();this._stopAllSyncLoops();});
this._on(document,"visibilitychange",()=>{
if (document.hidden) {this.resetAllControls();this._stopAllSyncLoops();}
else if (this.isMobileActive&&this.game&&this.game.currentScreen==="battle") {
this._joystickMetrics=null;
this.requestSync(true);
}
});
const triggerEntryFs=(e)=>{
if (this._triedAutoFs||this._userExitedFs) return;
if (e&&e.target&&e.target.closest&&e.target.closest(".modal-backdrop, .m-modal-backdrop, input, select, textarea, button")) return;
if (document.fullscreenElement||document.webkitFullscreenElement) {this._triedAutoFs=true;return;}
this._triedAutoFs=true;
this.requestAutoFullscreenOnEntry();
};
this._on(document,"pointerdown",triggerEntryFs,{passive:true,capture:true});
this._on(document,"keydown",triggerEntryFs,{passive:true,capture:true});
// Also attempt immediately on load (succeeds in standalone PWA / kiosk contexts)
setTimeout(()=>{if (!this._userExitedFs&& !document.fullscreenElement) this.requestAutoFullscreenOnEntry();},120);
}
onScreenChange(screenName) {
if (this._destroyed) return;
this._syncOrientationClasses();
if (this.el.battleMenuModal) this.el.battleMenuModal.classList.add("hidden");
if (screenName!=="battle") {
this.resetAllControls();
this._stopAllSyncLoops();
if (screenName==="hub"&&this.isMobileActive) this.syncHubState();
} else if (this.isMobileActive) {
this._joystickMetrics=null;
this._syncMinimapPlacement();
this.requestSync(true);
}
}
_injectRotateOverlay() {
let overlay=document.getElementById("mobile-rotate-overlay");
if (!overlay) {
overlay=document.createElement("div");
overlay.id="mobile-rotate-overlay";
overlay.innerHTML=`
<div class="rotate-phone-icon">📱↻</div>
<h2 id="m-rot-title">📱 Xoay Ngang &amp; Bật Toàn Màn Hình</h2>
<p id="m-rot-desc">Trên điện thoại, hãy bật Toàn Màn Hình và xoay ngang thiết bị ngay khi vào game để hiển thị đủ nút chiến đấu và tầm nhìn rộng nhất.</p>
<div class="rotate-actions">
<button id="btn-mobile-enter-landscape" class="btn-primary" style="padding:11px 16px;font-size:14px;">⛶ Bật Toàn Màn Hình &amp; Xoay Ngang</button>
<button id="btn-mobile-bypass-portrait" class="btn-secondary" style="padding:8px 12px;font-size:12px;">Tạm bỏ qua (nếu máy không hỗ trợ)</button>
</div>`;
document.body.appendChild(overlay);
}
this._on(overlay.querySelector("#btn-mobile-enter-landscape"),"click",async ()=>{
this._userExitedFs=false;
this._dismissedFsOverlay=true;
document.body.classList.add("ignore-portrait-lock");
overlay.classList.remove("is-visible");
await this.enterFullscreenAndLandscape();
this._syncOrientationClasses();
this._syncRotateAndFullscreenPrompt();
});
this._on(overlay.querySelector("#btn-mobile-bypass-portrait"),"click",()=>{
document.body.classList.add("ignore-portrait-lock");
this._dismissedFsOverlay=true;
this._syncRotateAndFullscreenPrompt();
});
}
_injectMobileHubShell() {
const hubScreen=document.getElementById("hub-screen");
if (!hubScreen) return;
const rightLog=hubScreen.querySelector(".hub-right-log");

// 1. Slim 38px Mobile Hub Header
let header=document.getElementById("m-hub-header");
if (!header) {
header=document.createElement("div");
header.id="m-hub-header";
header.className="m-hub-header";
header.innerHTML=`
<div class="m-hub-id" id="m-hub-id-btn" title="Mở Không Khiếu">
<strong id="m-hub-name">Phương Nguyên</strong>
<span id="m-hub-realm" class="m-pill-realm">1C Sơ</span>
</div>
<div class="m-hub-res">
<span id="m-hub-hp" class="m-hub-hp-pill" title="Sinh Mệnh">❤️ 100/100</span>
<span id="m-hub-stones" title="Nguyên Thạch">💎 0</span>
<span id="m-hub-imm" title="Tiên Thạch">🌟 0</span>
</div>
<div class="m-hub-tools">
<button id="m-hub-btn-log" class="m-ico-btn" title="Nhật Ký">📜</button>
<button id="m-hub-btn-guide" class="m-ico-btn" title="Cẩm Nang">📖</button>
<button id="m-hub-btn-set" class="m-ico-btn" title="Cài Đặt">⚙️</button>
<button id="m-hub-btn-fs" class="m-ico-btn" title="Toàn Màn">⛶</button>
</div>`;
hubScreen.insertBefore(header,hubScreen.firstChild);
}
this.el.mHubName=header.querySelector("#m-hub-name");
this.el.mHubRealm=header.querySelector("#m-hub-realm");
this.el.mHubHp=header.querySelector("#m-hub-hp");
this.el.mHubStones=header.querySelector("#m-hub-stones");
this.el.mHubImm=header.querySelector("#m-hub-imm");
this._on(this.el.mHubHp,"click",()=>{
if (this.game&&this.game.player&&this.game.player.postDeathWounded) {
this.game.player.postDeathWounded=false;
if (this.game.ui) {
this.game.ui.addLog("🏥 Ngươi bắt đầu tĩnh dưỡng tại Đại Bản Doanh — Sinh Mệnh đang hồi phục trở lại!","cultivation");
this.game.ui.updateHubTopbar();
}
}
});

this._on(header.querySelector("#m-hub-id-btn"),"click",()=>{
if (this.game&&this.game.ui) this.game.ui.switchHubTab("tab-aperture");
});
this._on(header.querySelector("#m-hub-btn-log"),"click",()=>{
if (rightLog) rightLog.classList.toggle("drawer-open");
});
this._on(header.querySelector("#m-hub-btn-guide"),"click",()=>{
if (global.GuideAndOnboardingUI) global.GuideAndOnboardingUI.openGuideModal("guide");
});
this._on(header.querySelector("#m-hub-btn-set"),"click",()=>{
if (global.vanCoSettings) global.vanCoSettings.open();
});
this._on(header.querySelector("#m-hub-btn-fs"),"click",()=>this.toggleFullscreen());

// Ensure right-log close button exists
if (rightLog) {
const logHeader=rightLog.querySelector(".log-header");
if (logHeader&& !logHeader.querySelector("#btn-mobile-close-log")) {
const closeBtn=document.createElement("button");
closeBtn.id="btn-mobile-close-log";
closeBtn.className="btn-mini";
closeBtn.textContent="✕";
closeBtn.style.marginLeft="6px";
logHeader.appendChild(closeBtn);
this._on(closeBtn,"click",()=>rightLog.classList.remove("drawer-open"));
}
}

// 2. Direct Sub-Tab Pill Bar (sits under Header in both Landscape & Portrait!)
let subBar=document.getElementById("m-hub-subbar");
if (!subBar) {
subBar=document.createElement("div");
subBar.id="m-hub-subbar";
subBar.className="m-hub-subbar";
if (header&&header.nextSibling) hubScreen.insertBefore(subBar,header.nextSibling);
else hubScreen.appendChild(subBar);
}

// 3. Mobile 5-Category Navigation Rail (Left Rail in Landscape / Bottom Dock in Portrait!)
let dockWrap=document.getElementById("m-hub-dock-wrap");
if (!dockWrap) {
dockWrap=document.createElement("div");
dockWrap.id="m-hub-dock-wrap";
dockWrap.className="m-hub-dock-wrap";
dockWrap.innerHTML=`
<nav id="m-hub-bottom-nav" class="m-hub-bottom-nav">
${HUB_CATEGORIES.map(c=>`
<button class="m-dock-btn" data-mcat="${c.id}">
<span class="m-dock-ico">${c.icon}</span>
<span class="m-dock-lbl">${c.label}</span>
</button>`).join("")}
</nav>`;
hubScreen.appendChild(dockWrap);
}
this.el.mHubSubbar=subBar;
this.el.mHubDockBtns=Array.from(dockWrap.querySelectorAll(".m-dock-btn"));

this.el.mHubDockBtns.forEach(btn=>{
this._on(btn,"click",()=>{
const catId=btn.getAttribute("data-mcat");
const cat=HUB_CATEGORIES.find(c=>c.id===catId);
if (!cat) return;
this.activeHubCategory=catId;
const curTab=(this.game&&this.game.ui)?this.game.ui.activeHubTab :"tab-maps";
const alreadyInCat=cat.tabs.some(t=>t.id===curTab);
if (!alreadyInCat&&cat.tabs[0]&&cat.tabs[0].id!=="__three_kings__") {
if (this.game&&this.game.ui) this.game.ui.switchHubTab(cat.tabs[0].id);
}
this._renderHubNavUI();
});
});
}
syncHubState() {
this._syncOrientationClasses();
const g=this.game;
if (!g|| !g.player|| !g.aperture) return;
const pl=g.player;
const ap=g.aperture;
if (this.el.mHubName) this.el.mHubName.textContent=pl.name||"Phương Nguyên";
if (this.el.mHubRealm) {
const isPseudoM=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const subNames=["Sơ","Trung","Cao","Đỉnh"];
const shortR=isPseudoM?"Á Tiên Tôn" :(ap.isImmortal?(ap.rank>=9?"9C Tôn Giả" :`${ap.rank}C Tiên`) :`${ap.rank}C ${subNames[ap.subStage]||""}`);
this.el.mHubRealm.textContent=shortR.trim();
this.el.mHubRealm.style.color=isPseudoM?"#00e5ff" :(ap.rank>=9?"#ffd700" :"");
}
if (this.el.mHubHp) {
const hpCur=Math.ceil(pl.hp||0);
const hpMax=Math.max(1,Math.ceil(pl.maxHp||100));
this.el.mHubHp.textContent=pl.postDeathWounded?`🩸 ${hpCur}/${hpMax}` :`❤️ ${fmtCompact(hpCur)}/${fmtCompact(hpMax)}`;
this.el.mHubHp.classList.toggle("is-wounded",Boolean(pl.postDeathWounded));
}
if (this.el.mHubStones) this.el.mHubStones.textContent=`💎 ${fmtCompact(pl.primevalStones)}`;
if (this.el.mHubImm) {
const imm=Math.floor(pl.immortalStones||0);
this.el.mHubImm.textContent=`🌟 ${fmtCompact(imm)}`;
this.el.mHubImm.classList.toggle("hidden",imm<=0&& !ap.isImmortal);
}

const curTab=(g.ui&&g.ui.activeHubTab)||"tab-maps";
for (const cat of HUB_CATEGORIES) {
if (cat.tabs.some(t=>t.id===curTab)) {
this.activeHubCategory=cat.id;
break;
}
}
this._renderHubNavUI();
}
_renderHubNavUI() {
if (!this.el.mHubDockBtns|| !this.el.mHubSubbar) return;
const g=this.game;
const curTab=(g&&g.ui&&g.ui.activeHubTab)||"tab-maps";
const ap=g&&g.aperture;
const hasThreat=Boolean(g&&g.blessedLand&&g.blessedLand.activeThreat);

this.el.mHubDockBtns.forEach(btn=>{
const cid=btn.getAttribute("data-mcat");
btn.classList.toggle("active",cid===this.activeHubCategory);
btn.classList.toggle("has-alert",cid==="cat_cultivate"&&hasThreat);
});

const cat=HUB_CATEGORIES.find(c=>c.id===this.activeHubCategory)||HUB_CATEGORIES[0];
this.el.mHubSubbar.innerHTML=cat.tabs.map(t=>{
const isAct=(t.id===curTab);
const isTk=(t.id==="__three_kings__");
const isRf=(t.id==="tab-reverse-flow");
const tkLock=(isTk&&ap&&(ap.rank||1)<4)||(isRf&&ap&&(!ap.isImmortal||(ap.rank||1)<6));
const alertTag=(t.id==="tab-blessed-land"&&hasThreat)?" 🚨" :"";
const dynLabel=(t.id==="tab-blessed-land"&&ap&&ap.isImmortal&&(ap.rank||1)>=8)?"🌌 Động Thiên" :t.label;
return `<button class="m-sub-pill ${isAct?"active" :""} ${tkLock?"locked" :""}" data-mtab="${t.id}">${dynLabel}${tkLock?" 🔒" :""}${alertTag}</button>`;
}).join("");

this.el.mHubSubbar.querySelectorAll(".m-sub-pill").forEach(pill=>{
pill.addEventListener("click",()=>{
const tid=pill.getAttribute("data-mtab");
if (tid==="__three_kings__") {
const btnSb=document.getElementById("btn-sidebar-three-kings");
if (btnSb) btnSb.click();
else if (g&&g.threeKingsStory) g.threeKingsStory.open();
return;
}
if (tid==="__training_map__") {
if (g&&g.trainingSandbox) g.trainingSandbox.enterTrainingArena();
return;
}
if (g&&g.ui) g.ui.switchHubTab(tid);
this._renderHubNavUI();
});
});
}
_injectMobileBattleShell() {
const battleScreen=document.getElementById("battle-screen");
if (!battleScreen) return;

let wrapper=document.getElementById("mobile-battle-controls");
if (!wrapper) {
wrapper=document.createElement("div");
wrapper.id="mobile-battle-controls";

const guBtnsHtml=[0,1,2,3,4,5,6,7].map((idx)=>`
<button class="m-btn m-skill-btn m-gu-btn" data-mgu="${idx}">
<span class="m-key">${idx + 1}</span>
<span class="m-icon"></span>
<span class="m-cost"></span>
<div class="m-cd-overlay"></div>
<span class="m-cd-text"></span>
<div class="m-no-essence hidden">Cạn</div>
</button>`).join("");

const killerKeys=["Z","X","C","V"];
const killerBtnsHtml=killerKeys.map((k,idx)=>`
<button class="m-btn m-skill-btn m-killer-btn" data-mkiller="${idx}">
<span class="m-key">${k}</span>
<span class="m-icon"></span>
<span class="m-cost"></span>
<div class="m-cd-overlay"></div>
<span class="m-cd-text"></span>
</button>`).join("");

const ghBtnsHtml=[0,1,2].map((idx)=>`
<button class="m-btn m-skill-btn m-gh-btn" data-mgh="${idx}">
<span class="m-key">Ốc${idx + 1}</span>
<span class="m-icon">🏛️</span>
<span class="m-cost">Trống</span>
</button>`).join("");

wrapper.innerHTML=`
<!-- 1. ULTRA-SLIM FLOATING TOP HUD (Zero overlap, <36px height!) -->
<div class="m-quick-zoom-pill" id="m-battle-zoom-pill">
<button id="m-bz-out" title="Thu nhỏ">➖</button>
<button id="m-bz-lbl" class="mqz-lbl" title="Chạm đổi nhanh tầm nhìn">100%</button>
<button id="m-bz-in" title="Phóng to">➕</button>
</div>
<div class="m-bat-topbar">
<div class="m-bat-status" id="m-bat-status">
<div class="m-bat-srow">
<span id="m-bat-realm" class="m-bat-rpill">1C</span>
<span id="m-bat-hptxt" class="m-bat-num">100/100</span>
</div>
<div class="m-micro-bar"><div id="m-bat-hpfill" class="m-micro-fill hp" style="width:100%;"></div></div>
<div class="m-micro-bar"><div id="m-bat-essfill" class="m-micro-fill ess" style="width:72%;"></div></div>
</div>

<div class="m-bat-obj" id="m-bat-obj">
<div id="m-bat-objtxt" class="m-bat-objtxt">Ải 1 • 0/8</div>
<div class="m-micro-bar"><div id="m-bat-progfill" class="m-micro-fill prog" style="width:0%;"></div></div>
</div>

<div class="m-bat-right-tools">
<button id="m-bat-btn-map" class="m-top-ico" title="Bật/Tắt Minimap">🗺️</button>
<button id="m-bat-btn-menu" class="m-top-ico m-top-menu" title="Menu Chiến Trường">☰</button>
</div>
</div>

<!-- Toggleable Compact Minimap Floating Safely Below Top-Right Icons -->
<div id="m-bat-minimap-box" class="m-bat-minimap-box hidden"></div>

<div id="mobile-interact-toast" class="hidden"></div>

<!-- 2. BOTTOM-LEFT: FLOATING JOYSTICK + 3 MINI UTILITY BUBBLES -->
<div class="m-left-pad">
<div class="m-left-utils">
<button class="m-bubble-btn" id="m-btn-stone" title="Hấp thu Nguyên Thạch"><span>💎</span><small id="m-stone-count">0</small></button>
<button class="m-bubble-btn" id="m-btn-herb" title="Dùng Thảo Dược"><span>🌿</span><small id="m-herb-count">0</small></button>
<button class="m-bubble-btn m-btn-interact" id="m-btn-interact" title="Tương tác"><span>🤝</span><small>E</small></button>
<button class="m-bubble-btn" id="m-btn-autobattle" title="Tự Đánh Chiến Thuật"><span>🤖</span><small>AI</small></button>
</div>
<div id="mobile-joystick-zone">
<div class="joystick-base" id="mobile-joystick-base">
<div class="joystick-knob" id="mobile-joystick-knob"></div>
</div>
<span class="joystick-hint" id="mobile-joystick-hint">Di chuyển</span>
</div>
</div>

<!-- 3. BOTTOM-RIGHT: COMPACT 2-DECK MOBA ACTION PAD (Only 2 rows tall!) -->
<div id="mobile-action-cluster">
<div class="m-mob-col">
<button class="m-btn m-move-btn m-btn-jump" id="m-btn-jump"><span>🦘</span><span class="m-sub">Nhảy</span></button>
<button class="m-btn m-move-btn m-btn-dash" id="m-btn-dash"><span>💨</span><span class="m-sub" id="m-dash-cd">Lướt</span></button>
</div>
<div class="mobile-skills-panel">
<div class="m-deck-switcher">
<button class="m-deck-tab active" data-deck="gu">🪲 Cổ (1–8)</button>
<button class="m-deck-tab" data-deck="special">⚡ Chiêu &amp; 🏛️ Ốc</button>
</div>
<div class="mobile-gu-grid" id="m-deck-gu">${guBtnsHtml}</div>
<div class="mobile-special-grid hidden" id="m-deck-special">
${killerBtnsHtml}
${ghBtnsHtml}
<button class="m-btn m-skill-btn m-gh-ult-btn" id="m-btn-gh-ult"><span class="m-key">U</span><span class="m-icon">⚡</span><span class="m-cost">Đại</span></button>
</div>
</div>
</div>

`;
battleScreen.appendChild(wrapper);
}

let bMenuModal=document.getElementById("m-battle-menu-modal");
if (!bMenuModal) {
bMenuModal=document.createElement("div");
bMenuModal.id="m-battle-menu-modal";
bMenuModal.className="m-modal-backdrop hidden";
bMenuModal.innerHTML=`
<div class="m-modal-card">
<div class="m-modal-head">
<strong>☰ Menu Chiến Trường</strong>
<button id="m-bmenu-close" class="btn-mini btn-danger">✕</button>
</div>
<div class="m-modal-zoom-row">
<span>🔍 Tầm Nhìn:</span>
<button id="m-bmenu-zout" class="btn-mini">➖</button>
<button id="m-bmenu-zrst" class="btn-mini" style="color:#ffd700;min-width:52px;">100%</button>
<button id="m-bmenu-zin" class="btn-mini">➕</button>
</div>
<div class="m-modal-grid">
<button id="m-bmenu-bag" class="btn-secondary">🎒 Kho Đồ [I]</button>
<button id="m-bmenu-ap" class="btn-accent">☯️ Khiếu &amp; Cổ [O]</button>
<button id="m-bmenu-gh" class="btn-secondary">🏛️ Đổi Cổ Ốc</button>
<button id="m-bmenu-enslave" class="btn-primary">⛓️ Thu Thú [H]</button>
<button id="m-bmenu-form" class="btn-secondary">🐺 Trận Hình [Y]</button>
<button id="m-bmenu-overdrive" class="btn-accent">🔥 Bộc Phát [B]</button>
<button id="m-bmenu-training" class="btn-primary hidden">🛠️ Studio Luyện Tập</button>
<button id="m-bmenu-settings" class="btn-secondary">⚙️ Cài Đặt</button>
<button id="m-bmenu-fs" class="btn-secondary">⛶ Toàn Màn</button>
<button id="m-bmenu-retreat" class="btn-danger" style="grid-column:1/-1;">🏃 Rút Lui Về Đại Bản Doanh</button>
</div>
</div>`;
document.body.appendChild(bMenuModal);
}

this.el.wrapper=wrapper;
this.el.mBatRealm=wrapper.querySelector("#m-bat-realm");
this.el.mBatHpTxt=wrapper.querySelector("#m-bat-hptxt");
this.el.mBatHpFill=wrapper.querySelector("#m-bat-hpfill");
this.el.mBatEssFill=wrapper.querySelector("#m-bat-essfill");
this.el.mBatObjTxt=wrapper.querySelector("#m-bat-objtxt");
this.el.mBatProgFill=wrapper.querySelector("#m-bat-progfill");
this.el.mobileMinimapBox=wrapper.querySelector("#m-bat-minimap-box");
this.el.battleMenuModal=bMenuModal;
this.el.battleMenuZoomLbl=bMenuModal.querySelector("#m-bmenu-zrst");
this.el.battleQuickZoomLbl=document.getElementById("m-bz-lbl");
const syncBattleZoomLbl=(z)=>{
const txt=`${Math.round((z||1)*100)}%`;
if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=txt;
if (this.el.battleQuickZoomLbl) this.el.battleQuickZoomLbl.textContent=txt;
};
const bindHoldZoom=(btn,delta)=>{
if (!btn) return;
let holdTimer=null;
const step=()=>{if (this.game) syncBattleZoomLbl(this.game.adjustBattleZoom(delta));};
const stop=()=>{if (holdTimer) {clearInterval(holdTimer);holdTimer=null;}};
this._on(btn,"pointerdown",(e)=>{e.preventDefault();e.stopPropagation();step();stop();holdTimer=setInterval(step,105);});
this._on(btn,"pointerup",stop);this._on(btn,"pointercancel",stop);this._on(btn,"pointerleave",stop);
};
bindHoldZoom(document.getElementById("m-bz-out"),-0.14);
bindHoldZoom(document.getElementById("m-bz-in"),0.14);
const bzRst=document.getElementById("m-bz-lbl");
if (bzRst) this._on(bzRst,"pointerdown",(e)=>{
e.preventDefault();e.stopPropagation();
if (!this.game|| !this.game.map) return;
const cur=this.game.map.camera.zoom||1.0;
const next=Math.abs(cur - 1.0)<0.08?0.65 :(cur<0.85?1.35 :1.0);
syncBattleZoomLbl(this.game.setBattleZoom(next,true));
});

this.el.joystickZone=wrapper.querySelector("#mobile-joystick-zone");
this.el.joystickBase=wrapper.querySelector("#mobile-joystick-base");
this.el.joystickKnob=wrapper.querySelector("#mobile-joystick-knob");
this.el.joystickHint=wrapper.querySelector("#mobile-joystick-hint");
this.el.interactToast=wrapper.querySelector("#mobile-interact-toast");
const bAutoMob=document.getElementById("m-btn-autobattle");if (bAutoMob) bAutoMob.addEventListener("click",(e)=>{e.stopPropagation();if (this.game&&this.game.autoBattle) this.game.autoBattle.toggle();});
this.el.btnInteract=wrapper.querySelector("#m-btn-interact");
this.el.btnJump=wrapper.querySelector("#m-btn-jump");
this.el.btnDash=wrapper.querySelector("#m-btn-dash");
this.el.dashCdText=wrapper.querySelector("#m-dash-cd");
this.el.btnStone=wrapper.querySelector("#m-btn-stone");
this.el.btnHerb=wrapper.querySelector("#m-btn-herb");
this.el.stoneCount=wrapper.querySelector("#m-stone-count");
this.el.herbCount=wrapper.querySelector("#m-herb-count");
this.el.origPrompt=document.getElementById("interaction-prompt");

this.el.deckGu=wrapper.querySelector("#m-deck-gu");
this.el.deckSpecial=wrapper.querySelector("#m-deck-special");
this.el.deckTabs=Array.from(wrapper.querySelectorAll(".m-deck-tab"));
this.el.guBtns=Array.from(wrapper.querySelectorAll(".m-gu-btn"));
this.el.killerBtns=Array.from(wrapper.querySelectorAll(".m-killer-btn"));
this.el.ghBtns=Array.from(wrapper.querySelectorAll(".m-gh-btn"));
this.el.ghUltBtn=wrapper.querySelector("#m-btn-gh-ult");

this._guBtnRefs=this.el.guBtns.map((btn)=>({
btn,iconEl:btn.querySelector(".m-icon"),costEl:btn.querySelector(".m-cost"),
cdOverlay:btn.querySelector(".m-cd-overlay"),cdText:btn.querySelector(".m-cd-text"),
noEssEl:btn.querySelector(".m-no-essence")
}));
this._killerBtnRefs=this.el.killerBtns.map((btn)=>({
btn,iconEl:btn.querySelector(".m-icon"),costEl:btn.querySelector(".m-cost"),
cdOverlay:btn.querySelector(".m-cd-overlay"),cdText:btn.querySelector(".m-cd-text")
}));
this._hudCache.gu=this._guBtnRefs.map(()=>({}));
this._hudCache.killer=this._killerBtnRefs.map(()=>({}));

// Bind topbar & centered modal menu actions
this._on(wrapper.querySelector("#m-bat-btn-map"),"click",()=>{
this.minimapVisible= !this.minimapVisible;
if (this.el.mobileMinimapBox) this.el.mobileMinimapBox.classList.toggle("hidden",!this.minimapVisible);
});
const closeBatMenu=()=>{if (this.el.battleMenuModal) this.el.battleMenuModal.classList.add("hidden");};
this._on(wrapper.querySelector("#m-bat-btn-menu"),"click",()=>{
if (!this.el.battleMenuModal) return;
if (this.el.battleMenuZoomLbl&&this.game&&this.game.map) {
this.el.battleMenuZoomLbl.textContent=`${Math.round((this.game.map.camera.zoom||1)*100)}%`;
}
const trBtn=this.el.battleMenuModal.querySelector("#m-bmenu-training");
if (trBtn) trBtn.classList.toggle("hidden",!(this.game&&this.game.activeStage&&this.game.activeStage.isTrainingMap));
this.el.battleMenuModal.classList.remove("hidden");
});
this._on(bMenuModal.querySelector("#m-bmenu-close"),"click",closeBatMenu);
this._on(this.el.battleMenuModal,"click",(e)=>{if (e.target===this.el.battleMenuModal) closeBatMenu();});
this._on(bMenuModal.querySelector("#m-bmenu-zout"),"click",()=>{
if (this.game) {const z=this.game.adjustBattleZoom(-0.15);if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=`${Math.round(z*100)}%`;}
});
this._on(bMenuModal.querySelector("#m-bmenu-zrst"),"click",()=>{
if (this.game) {const z=this.game.setBattleZoom(1.0,true);if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=`${Math.round(z*100)}%`;}
});
this._on(bMenuModal.querySelector("#m-bmenu-zin"),"click",()=>{
if (this.game) {const z=this.game.adjustBattleZoom(0.15);if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=`${Math.round(z*100)}%`;}
});
this._on(bMenuModal.querySelector("#m-bmenu-bag"),"click",()=>{closeBatMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
this._on(bMenuModal.querySelector("#m-bmenu-ap"),"click",()=>{closeBatMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
this._on(bMenuModal.querySelector("#m-bmenu-gh"),"click",()=>{closeBatMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");});
this._on(bMenuModal.querySelector("#m-bmenu-enslave"),"click",()=>{closeBatMenu();if (this.game&&this.game.beastArmy) this.game.beastArmy.attemptEnslaveNearestBeast();});
this._on(bMenuModal.querySelector("#m-bmenu-form"),"click",()=>{closeBatMenu();if (this.game&&this.game.beastArmy) this.game.beastArmy.cycleFormation();});
this._on(bMenuModal.querySelector("#m-bmenu-overdrive"),"click",()=>{closeBatMenu();if (this.game&&this.game.combat) this.game.combat.activateBattleOverdrive();});
this._on(bMenuModal.querySelector("#m-bmenu-training"),"click",()=>{closeBatMenu();if (this.game&&this.game.trainingUI) this.game.trainingUI.openStudio();});
this._on(bMenuModal.querySelector("#m-bmenu-settings"),"click",()=>{closeBatMenu();if (global.vanCoSettings) global.vanCoSettings.open();});
this._on(bMenuModal.querySelector("#m-bmenu-fs"),"click",()=>{closeBatMenu();this.toggleFullscreen();});
this._on(bMenuModal.querySelector("#m-bmenu-retreat"),"click",()=>{closeBatMenu();if (this.game&&typeof this.game.retreatToHub==="function") this.game.retreatToHub();});

// Deck Switcher (🪲 Cổ 1–8 <-> ⚡ Chiêu & 🏛️ Ốc)
this.el.deckTabs.forEach(tab=>{
this._on(tab,"pointerdown",(e)=>{
e.preventDefault();
this.activeDeck=tab.getAttribute("data-deck")||"gu";
this.el.deckTabs.forEach(t=>t.classList.toggle("active",t.getAttribute("data-deck")===this.activeDeck));
if (this.el.deckGu) this.el.deckGu.classList.toggle("hidden",this.activeDeck!=="gu");
if (this.el.deckSpecial) this.el.deckSpecial.classList.toggle("hidden",this.activeDeck!=="special");
if (global.vanCoSfx) global.vanCoSfx.play("tab");
this.requestSync(true);
});
});

this._bindJoystickEvents();
this._bindBattleActionButtons();
}
}
MobileControls._INTERNAL={MOBILE_MODE_STORAGE_KEY,HUB_CATEGORIES,safeReadPref,safeWritePref,fmtCompact};
global.MobileControls=MobileControls;
})(window);

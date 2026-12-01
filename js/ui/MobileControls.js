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

// ==============================================================================
// SHELL 1: BRAND-NEW MOBILE HUB (38px Header + Sub-Tab Strip + 5-Tab Bottom Dock)
// ==============================================================================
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
const tkLock=isTk&&ap&&(ap.rank||1)<4;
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

// ==============================================================================
// SHELL 2: BRAND-NEW MOBILE BATTLE HUD + 2-DECK MOBA PAD + CENTERED MENU MODAL
// ==============================================================================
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

_injectSettingsOption() {
const keybindSelect=document.getElementById("keybind-mode-select");
if (!keybindSelect|| !keybindSelect.parentElement) return;
let group=document.getElementById("mobile-ui-mode-group");
if (!group) {
group=document.createElement("div");
group.id="mobile-ui-mode-group";
group.className="form-group";
group.innerHTML=`
<label for="mobile-ui-mode-select">Giao diện Điều Khiển Mobile (Cảm ứng):</label>
<select id="mobile-ui-mode-select">
<option value="auto">Tự động nhận diện thiết bị</option>
<option value="on">Luôn bật giao diện Mobile</option>
<option value="off">Tắt (Chỉ dùng giao diện PC)</option>
</select>`;
keybindSelect.parentElement.insertAdjacentElement("afterend",group);
}
const selectEl=group.querySelector("#mobile-ui-mode-select");
if (selectEl) {
selectEl.value=this.modePreference;
this._on(selectEl,"change",()=>{
this.modePreference=selectEl.value;
if (global.vanCoSettings) global.vanCoSettings.set("mobileMode",this.modePreference,true);
safeWritePref(MOBILE_MODE_STORAGE_KEY,this.modePreference);
this._evaluateMobileMode();
});
}
}

_computeJoystickMetrics() {
const base=this.el.joystickBase;
if (!base) return null;
const rect=base.getBoundingClientRect();
if (rect.width<=0||rect.height<=0) return null;
this._joystickMetrics={cx:rect.left + rect.width/2,cy:rect.top + rect.height/2,maxR:Math.max(24,rect.width*0.38)};
return this._joystickMetrics;
}

_applyJoystickFrame() {
this._joystickRafId=null;
if (this._destroyed||this.joystickPointerId===null|| !this._joystickPendingPos) return;
const metrics=this._joystickMetrics||this._computeJoystickMetrics();
const knob=this.el.joystickKnob;
const base=this.el.joystickBase;
if (!metrics|| !knob|| !base|| !this.game|| !this.game.input) return;
let dx=this._joystickPendingPos.x - metrics.cx;
let dy=this._joystickPendingPos.y - metrics.cy;
const dist=Math.hypot(dx,dy);
const maxR=metrics.maxR;
if (dist>maxR) {dx=(dx/dist)*maxR;dy=(dy/dist)*maxR;}
knob.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
const normDist=Math.min(1,dist / maxR);
if (normDist<0.10) {
this.game.input.analogX=0;this.game.input.analogY=0;
this.game.input.up=false;this.game.input.down=false;this.game.input.left=false;this.game.input.right=false;
this.game.input.sprint=false;
if (this._joystickSprinting) {this._joystickSprinting=false;base.classList.remove("sprinting");}
return;
}
const angle=Math.atan2(dy,dx);
this.lastMoveAngle=angle;
const nx=dx / maxR;const ny=dy / maxR;
this.game.input.analogX=nx;this.game.input.analogY=ny;
this.game.input.left=nx< -0.25;this.game.input.right=nx>0.25;
this.game.input.up=ny< -0.25;this.game.input.down=ny>0.25;
const isSprint=normDist>=0.86;
this.game.input.sprint=isSprint;
if (isSprint!==this._joystickSprinting) {
this._joystickSprinting=isSprint;
base.classList.toggle("sprinting",isSprint);
}
}

_scheduleJoystickUpdate(clientX,clientY) {
this._joystickPendingPos={x:clientX,y:clientY};
if (this._joystickRafId===null) this._joystickRafId=requestAnimationFrame(()=>this._applyJoystickFrame());
}

resetJoystick() {
this.joystickPointerId=null;
this._joystickPendingPos=null;
this._joystickMetrics=null;
if (this._joystickRafId!==null) {cancelAnimationFrame(this._joystickRafId);this._joystickRafId=null;}
if (this.el.joystickKnob) this.el.joystickKnob.style.transform="translate3d(0,0,0)";
if (this.el.joystickBase) {this.el.joystickBase.classList.remove("active");this.el.joystickBase.classList.remove("sprinting");}
this._joystickSprinting=false;
if (this.game&&this.game.input) {
this.game.input.analogX=0;this.game.input.analogY=0;
this.game.input.up=false;this.game.input.down=false;this.game.input.left=false;this.game.input.right=false;this.game.input.sprint=false;
}
}

resetAllControls() {
this.resetJoystick();
this._canvasPointers.clear();
this._pinchStartDist=0;
this.manualAim.active=false;
if (this.el.wrapper) this.el.wrapper.querySelectorAll(".is-pressed").forEach((btn)=>btn.classList.remove("is-pressed"));
}

_bindJoystickEvents() {
const zone=this.el.joystickZone;
const base=this.el.joystickBase;
if (!zone|| !base) return;
this._on(zone,"pointerdown",(e)=>{
if (!this.isMobileActive||this.joystickPointerId!==null) return;
e.preventDefault();
this.joystickPointerId=e.pointerId;
base.classList.add("active");
this._computeJoystickMetrics();
try {zone.setPointerCapture(e.pointerId);} catch (err) {}
this._scheduleJoystickUpdate(e.clientX,e.clientY);
});
this._on(zone,"pointermove",(e)=>{
if (e.pointerId!==this.joystickPointerId) return;
e.preventDefault();
this._scheduleJoystickUpdate(e.clientX,e.clientY);
});
const endJoy=(e)=>{if (e.pointerId!==this.joystickPointerId) return;e.preventDefault();this.resetJoystick();};
this._on(zone,"pointerup",endJoy);
this._on(zone,"pointercancel",endJoy);
this._on(zone,"lostpointercapture",()=>this.resetJoystick());
}

_bindCanvasTouchAim() {
const canvas=document.getElementById("gameCanvas");
if (!canvas) return;
const syncLbl=(z)=>{
const txt=`${Math.round((z||1)*100)}%`;
if (this.el.battleQuickZoomLbl) this.el.battleQuickZoomLbl.textContent=txt;
if (this.el.battleMenuZoomLbl) this.el.battleMenuZoomLbl.textContent=txt;
};
this._on(canvas,"touchstart",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (document.querySelector(".modal-backdrop:not(.hidden), .m-modal-backdrop:not(.hidden)")) return;
if (e.touches&&e.touches.length>=2&&this.game.map) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
this._pinchStartDist=Math.max(12,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._pinchStartZoom=this.game.map.camera.zoom||1.0;
this._pinchGraceUntil=performance.now() + 260;
}
},{passive:false});
this._on(canvas,"touchmove",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (document.querySelector(".modal-backdrop:not(.hidden), .m-modal-backdrop:not(.hidden)")) return;
if (e.touches&&e.touches.length>=2&&this._pinchStartDist>10&&this.game.map) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
const newDist=Math.max(10,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
const ratio=Math.pow(newDist / this._pinchStartDist,1.18);
const z=this.game.setBattleZoom(this._pinchStartZoom*ratio,true);
syncLbl(z);
this._pinchGraceUntil=performance.now() + 260;
}
},{passive:false});
this._on(canvas,"touchend",(e)=>{
if (!e.touches||e.touches.length<2) this._pinchStartDist=0;
},{passive:true});

this._on(canvas,"pointerdown",(e)=>{
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (this.game.trainingSandbox&&this.game.trainingSandbox.active&&(this.game.trainingSandbox.brushActive||this.game.trainingSandbox.spawnTapMode)) return;
if (this._pinchGraceUntil&&performance.now()<this._pinchGraceUntil) return;
this._canvasPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
if (this._canvasPointers.size===1&&this.game.map) {
const pt=this.game.map.screenToWorld(e.clientX,e.clientY);
this.manualAim={active:true,worldX:pt.x,worldY:pt.y,expireAt:performance.now() + 2600};
this._syncCursorToWorld(pt.x,pt.y);
}
});
const clearPtr=(e)=>{
this._canvasPointers.delete(e.pointerId);
if (this._canvasPointers.size<2) this._pinchStartDist=0;
};
this._on(window,"pointerup",clearPtr);
this._on(window,"pointercancel",clearPtr);
}

_resolveMobileAimTarget() {
const pl=this.game.player;
if (!pl) return {x:4000,y:4000};
const now=performance.now();
if (this.manualAim.active&&now<=this.manualAim.expireAt) {
this._syncCursorToWorld(this.manualAim.worldX,this.manualAim.worldY);
return {x:this.manualAim.worldX,y:this.manualAim.worldY};
}
if (this.game.enemies) {
const candidates=this.game.enemies.getHostileTargetsInRadius(pl.x,pl.y,620);
if (candidates.length>0) {
candidates.sort((a,b)=>(Math.hypot(a.x - pl.x,a.y - pl.y) - (a.isBoss?80 :0)) - (Math.hypot(b.x - pl.x,b.y - pl.y) - (b.isBoss?80 :0)));
const best=candidates[0];
this._syncCursorToWorld(best.x,best.y);
return {x:best.x,y:best.y};
}
}
const tx=pl.x + Math.cos(this.lastMoveAngle)*240;
const ty=pl.y + Math.sin(this.lastMoveAngle)*240;
this._syncCursorToWorld(tx,ty);
return {x:tx,y:ty};
}

_syncCursorToWorld(wx,wy) {
if (!this.game|| !this.game.input|| !this.game.map) return;
this.game.input.mouseWorldX=wx;this.game.input.mouseWorldY=wy;
const scr=this.game.map.worldToScreen(wx,wy);
this.game.input.mouseX=scr.x;this.game.input.mouseY=scr.y;
}

_bindPressVisual(btn) {
if (!btn) return;
const clearPress=()=>btn.classList.remove("is-pressed");
this._on(btn,"pointerup",clearPress);
this._on(btn,"pointercancel",clearPress);
this._on(btn,"pointerleave",clearPress);
this._on(btn,"contextmenu",(e)=>e.preventDefault());
}

_bindBattleActionButtons() {
this.el.guBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const slotIdx=parseInt(btn.getAttribute("data-mgu"),10);
const aim=this._resolveMobileAimTarget();
if (this.game&&this.game.combat) {
this.game.combat.activateGuSlot(slotIdx,aim.x,aim.y);
this.requestSync(false);
}
});
});
this.el.killerBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const kIdx=parseInt(btn.getAttribute("data-mkiller"),10);
const aim=this._resolveMobileAimTarget();
if (this.game&&this.game.combat) {
this.game.combat.activateKillerMoveSlot(kIdx,aim.x,aim.y);
this.requestSync(false);
}
});
});
this.el.ghBtns.forEach((btn)=>{
this._bindPressVisual(btn);
this._on(btn,"pointerdown",(e)=>{
e.preventDefault();
btn.classList.add("is-pressed");
const idx=parseInt(btn.getAttribute("data-mgh"),10)||0;
const gh=this.game&&this.game.guHouse;
if (gh&&gh.getSlotConfig(idx)) {gh.activateHouseSlot(idx,true);this.requestSync(true);}
else if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");
});
});
if (this.el.ghUltBtn) {
this._bindPressVisual(this.el.ghUltBtn);
this._on(this.el.ghUltBtn,"pointerdown",(e)=>{
e.preventDefault();
this.el.ghUltBtn.classList.add("is-pressed");
if (this.game&&this.game.guHouse) {this.game.guHouse.triggerUltimate();this.requestSync(true);}
});
}
if (this.el.btnJump) {
this._bindPressVisual(this.el.btnJump);
this._on(this.el.btnJump,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnJump.classList.add("is-pressed");
if (this.game&&this.game.player&&typeof this.game.player.triggerJump==="function") {
const jRes=this.game.player.triggerJump(this.game.map);
if (jRes&&jRes.jumped) {
if (global.vanCoSfx) global.vanCoSfx.play("jump");
} else if (jRes&&jRes.blockedBySwim&&this.game.combat) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.game.combat.spawnFloatingText(this.game.player.x,this.game.player.y - 28,"🏊 Đang bơi không thể nhảy!","#4ce6ff");
}
}
}
});
}
if (this.el.btnDash) {
this._bindPressVisual(this.el.btnDash);
this._on(this.el.btnDash,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnDash.classList.add("is-pressed");
if (this.game&&this.game.combat) {
this.game.player.aimAngle=this.lastMoveAngle;
this.game.combat.performPhantomDash(false);
this.requestSync(false);
}
});
}
if (this.el.btnInteract) {
this._bindPressVisual(this.el.btnInteract);
this._on(this.el.btnInteract,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnInteract.classList.add("is-pressed");
if (this.game&&typeof this.game._handleInteractKeyInBattle==="function") {
this.game._handleInteractKeyInBattle();
this.requestSync(false);
}
});
}
if (this.el.btnStone) {
this._bindPressVisual(this.el.btnStone);
this._on(this.el.btnStone,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnStone.classList.add("is-pressed");
const orig=document.getElementById("btn-battle-use-stone");
if (orig) orig.click();
this.requestSync(false);
});
}
if (this.el.btnHerb) {
this._bindPressVisual(this.el.btnHerb);
this._on(this.el.btnHerb,"pointerdown",(e)=>{
e.preventDefault();
this.el.btnHerb.classList.add("is-pressed");
const orig=document.getElementById("btn-battle-use-herb");
if (orig) orig.click();
this.requestSync(false);
});
}
}

_stopAllSyncLoops() {
if (this._syncRafId!==null) {cancelAnimationFrame(this._syncRafId);this._syncRafId=null;}
if (this._cooldownRafId!==null) {cancelAnimationFrame(this._cooldownRafId);this._cooldownRafId=null;}
}

requestSync(force=false) {
if (this._destroyed||document.hidden) return;
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (force) this._invalidateHudCache();
if (this._syncRafId!==null) return;
this._syncRafId=requestAnimationFrame(()=>{this._syncRafId=null;this._syncMobileBattleUI();});
}

_invalidateHudCache() {
this._hudCache.gu=this._guBtnRefs.map(()=>({}));
this._hudCache.killer=this._killerBtnRefs.map(()=>({}));
this._hudCache.dashText=null;this._hudCache.dashOpacity=null;
this._hudCache.stoneText=null;this._hudCache.herbText=null;
this._hudCache.hasTarget=null;this._hudCache.toastText=null;
this._hudCache.topSig="";
}

_scheduleCooldownFollowup() {
if (this._destroyed||document.hidden||this._cooldownRafId!==null) return;
if (!this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
this._cooldownRafId=requestAnimationFrame((ts)=>{
this._cooldownRafId=null;
if (this._destroyed||document.hidden|| !this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
if (ts - this._lastCooldownTickAt>=120) {
this._lastCooldownTickAt=ts;
this._syncMobileBattleUI();
} else {
this._scheduleCooldownFollowup();
}
});
}

_syncMobileBattleUI() {
if (this._destroyed|| !this.isMobileActive|| !this.game||this.game.currentScreen!=="battle") return;
const pl=this.game.player;
const ap=this.game.aperture;
const gs=this.game.guSystem;
const combat=this.game.combat;
if (!pl|| !ap|| !gs|| !combat) return;

// 1. Sync Minimalist Top Micro-HUD
const hpPct=Math.max(0,Math.min(100,Math.round((pl.hp / Math.max(1,pl.maxHp))*100)));
const essPct=ap.isImmortal?100 :Math.max(0,Math.min(100,Math.round(ap.currentEssence||0)));
const st=this.game.activeStage;
let objText="Chiến Trường";
let progPct=0;
if (st) {
const shortName=String(st.name||"").replace(/^Ải \d+:\s*/,"").slice(0,18);
if (st.isSpecialResourceStage||st.noBoss) {
objText=`🌾 ${shortName} • ${st.kills||0}`;
progPct=100;
} else if (st.bossSpawned) {
objText=`👹 BOSS • ${st.bossesRemaining||1} còn`;
progPct=100;
} else {
objText=`${shortName} • ${st.kills||0}/${st.targetKills||10}`;
progPct=Math.min(100,Math.round(((st.kills||0)/Math.max(1,st.targetKills||10))*100));
}
}
const isPseudoBat=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const topSig=`${ap.rank}|${ap.subStage}|${Math.ceil(pl.hp)}/${pl.maxHp}|${essPct}|${objText}|${progPct}`;
if (this._hudCache.topSig!==topSig) {
this._hudCache.topSig=topSig;
if (this.el.mBatRealm) this.el.mBatRealm.textContent=isPseudoBat?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank}C`);
if (this.el.mBatHpTxt) this.el.mBatHpTxt.textContent=`${fmtCompact(Math.ceil(pl.hp))}/${fmtCompact(pl.maxHp)}`;
if (this.el.mBatHpFill) this.el.mBatHpFill.style.width=`${hpPct}%`;
if (this.el.mBatEssFill) this.el.mBatEssFill.style.width=`${essPct}%`;
if (this.el.mBatObjTxt) this.el.mBatObjTxt.textContent=objText;
if (this.el.mBatProgFill) this.el.mBatProgFill.style.width=`${progPct}%`;
}

let anyActiveCooldown=false;

// 2. Sync Deck A (8 Gu Slots)
for (let idx=0;idx<this._guBtnRefs.length;idx++) {
const ref=this._guBtnRefs[idx];
const cache=this._hudCache.gu[idx]||(this._hudCache.gu[idx]={});
const gu=gs.getEquippedGuAt(idx);
if (!gu) {
if (cache.empty!==true) {
cache.empty=true;cache.icon="";cache.cost="";cache.cdHeight="0%";cache.cdText="";cache.noEss=false;
ref.btn.classList.add("empty-slot");
ref.iconEl.textContent="";ref.costEl.textContent="";
ref.cdOverlay.style.height="0%";ref.cdText.textContent="";
ref.noEssEl.classList.add("hidden");
}
continue;
}
if (cache.empty!==false) {cache.empty=false;ref.btn.classList.remove("empty-slot");}
const artKey=`${gu.id}_${gu.rank}`;
if (cache.icon!==artKey) {
cache.icon=artKey;
if (global.vanCoGuArt) ref.iconEl.innerHTML=global.vanCoGuArt.renderImgHtml(gu,26,"gu-mobile-art");
else ref.iconEl.textContent=gu.icon||"🪲";
}
const calc=ap.calculateEssenceCost(gu.essenceCost,gu.rank,gu.path);
const costVal=calc.isImmortalCost?`${calc.cost}T` :`${calc.cost}%`;
if (cache.cost!==costVal) {cache.cost=costVal;ref.costEl.textContent=costVal;}
const cdRem=combat.getGuCooldownRemaining(gu.instanceId);
if (cdRem>0.05) anyActiveCooldown=true;
const cdHeight=`${gu.cooldown>0?Math.min(100,Math.round((cdRem / gu.cooldown)*100)) :0}%`;
if (cache.cdHeight!==cdHeight) {cache.cdHeight=cdHeight;ref.cdOverlay.style.height=cdHeight;}
const cdTextVal=cdRem>0.05?cdRem.toFixed(1) :"";
if (cache.cdText!==cdTextVal) {cache.cdText=cdTextVal;ref.cdText.textContent=cdTextVal;}
const noEss= !ap.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path);
if (cache.noEss!==noEss) {cache.noEss=noEss;ref.noEssEl.classList.toggle("hidden",!noEss);}
}

// 3. Sync Deck B (4 Killers + 3 Gu Houses + 1 Ult)
for (let idx=0;idx<this._killerBtnRefs.length;idx++) {
const ref=this._killerBtnRefs[idx];
const cache=this._hudCache.killer[idx]||(this._hudCache.killer[idx]={});
const move=gs.getEquippedKillerMoveAt(idx);
if (!move) {
if (cache.empty!==true) {
cache.empty=true;cache.icon="";cache.cost="";cache.cdHeight="0%";cache.cdText="";
ref.btn.classList.add("empty-slot");
ref.iconEl.textContent="";ref.costEl.textContent="";ref.cdOverlay.style.height="0%";ref.cdText.textContent="";
}
continue;
}
if (cache.empty!==false) {cache.empty=false;ref.btn.classList.remove("empty-slot");}
const iconVal=move.icon||"⚡";
if (cache.icon!==iconVal) {cache.icon=iconVal;ref.iconEl.textContent=iconVal;}
const kmRank=move.moveRank||(move.isImmortal?6 :1);
const kmCalc=ap.calculateEssenceCost(move.essenceCost,kmRank,move.path);
const costVal=kmCalc.isImmortalCost?`${kmCalc.cost}T` :`${kmCalc.cost}%`;
if (cache.cost!==costVal) {cache.cost=costVal;ref.costEl.textContent=costVal;}
const cdRem=combat.getKillerMoveCooldownRemaining(move.id);
if (cdRem>0.05) anyActiveCooldown=true;
const cdHeight=`${move.cooldown>0?Math.min(100,Math.round((cdRem / move.cooldown)*100)) :0}%`;
if (cache.cdHeight!==cdHeight) {cache.cdHeight=cdHeight;ref.cdOverlay.style.height=cdHeight;}
const cdTextVal=cdRem>0.05?cdRem.toFixed(1) :"";
if (cache.cdText!==cdTextVal) {cache.cdText=cdTextVal;ref.cdText.textContent=cdTextVal;}
}

const ghSys=this.game.guHouse;
if (ghSys&&this.el.ghBtns) {
ghSys._autoFillSlotsIfEmpty();
for (let hi=0;hi<3;hi++) {
const btn=this.el.ghBtns[hi];if (!btn) continue;
const cfg=ghSys.getSlotConfig(hi);
const icEl=btn.querySelector(".m-icon");
const cEl=btn.querySelector(".m-cost");
const isAct=Boolean(ghSys.isBoarded&&ghSys.activeSlotIdx===hi);
btn.classList.toggle("is-boarded",isAct);
btn.classList.toggle("empty-slot",!cfg);
if (!cfg) {
if (icEl) icEl.textContent="🏛️";
if (cEl) cEl.textContent="Trống";
btn.style.borderColor="";
} else {
const shP=Math.round((cfg.state.shieldHp / Math.max(1,cfg.state.maxShieldHp))*100);
const rCd=Math.ceil(cfg.state.repairCooldown);
if (rCd>0||cfg.state.ultimateCooldown>0.05) anyActiveCooldown=true;
if (icEl) icEl.textContent=cfg.tpl.icon;
if (cEl) cEl.textContent=rCd>0?`${rCd}s` :`${shP}%`;
btn.style.borderColor=isAct?"#ffd700" :cfg.tpl.color;
}
}
if (this.el.ghUltBtn) {
const ac=ghSys.getEquippedConfig();
const uCd=ac?ac.state.ultimateCooldown :0;
const uIc=this.el.ghUltBtn.querySelector(".m-icon");
const uCt=this.el.ghUltBtn.querySelector(".m-cost");
if (uIc) uIc.textContent=ac?ac.tpl.ultimate.icon :"⚡";
if (uCt) uCt.textContent=uCd>0.05?`${uCd.toFixed(1)}s` :"Đại";
this.el.ghUltBtn.style.opacity=(ghSys.isBoarded&&uCd<=0.05)?"1" :"0.45";
}
}

// 4. Dash, Quick Items & Interact Toast
if (combat.dashCooldown>0.05) anyActiveCooldown=true;
const dashText=combat.dashCooldown>0.05?`${combat.dashCooldown.toFixed(1)}s` :"Lướt";
const dashOpacity=combat.dashCooldown>0.05?"0.55" :"1";
if (this.el.dashCdText&&this._hudCache.dashText!==dashText) {this._hudCache.dashText=dashText;this.el.dashCdText.textContent=dashText;}
if (this.el.btnDash&&this._hudCache.dashOpacity!==dashOpacity) {this._hudCache.dashOpacity=dashOpacity;this.el.btnDash.style.opacity=dashOpacity;}
const stoneText=pl.primevalStones>999?"999+" :String(pl.primevalStones);
if (this.el.stoneCount&&this._hudCache.stoneText!==stoneText) {this._hudCache.stoneText=stoneText;this.el.stoneCount.textContent=stoneText;}
const herbText=String(pl.getItemCount("spirit_herb") + pl.getItemCount("ration_meat"));
if (this.el.herbCount&&this._hudCache.herbText!==herbText) {this._hudCache.herbCount=herbText;this.el.herbCount.textContent=herbText;}

const origPrompt=this.el.origPrompt||document.getElementById("interaction-prompt");
const hasTarget=Boolean(origPrompt&& !origPrompt.classList.contains("hidden"));
if (this.el.btnInteract&&this._hudCache.hasTarget!==hasTarget) {
this._hudCache.hasTarget=hasTarget;
this.el.btnInteract.classList.toggle("active-prompt",hasTarget);
}
if (this.el.interactToast) {
if (hasTarget) {
const toastText=origPrompt.textContent.replace("Nhấn E","Chạm 🤝 để").trim();
if (this._hudCache.toastText!==toastText) {this._hudCache.toastText=toastText;this.el.interactToast.textContent=toastText;}
this.el.interactToast.classList.remove("hidden");
} else if (this._hudCache.toastText!=="") {
this._hudCache.toastText="";
this.el.interactToast.classList.add("hidden");
}
}
if (anyActiveCooldown) this._scheduleCooldownFollowup();
}

destroy() {
if (this._destroyed) return;
this._destroyed=true;
this.resetAllControls();
this._stopAllSyncLoops();
if (this._resizeDebounceTimer) {clearTimeout(this._resizeDebounceTimer);this._resizeDebounceTimer=null;}
if (this._fsResizeTimer) {clearTimeout(this._fsResizeTimer);this._fsResizeTimer=null;}
for (const entry of this._listeners) {
try {entry.target.removeEventListener(entry.eventName,entry.handler,entry.options);} catch (e) {}
}
this._listeners=[];
}
}

global.MobileControls=MobileControls;
function bootstrapMobileControls() {
const game=global.vanCoTienDoGame;
if (!game) {setTimeout(bootstrapMobileControls,80);return;}
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.destroy==="function") {
global.vanCoMobileControls.destroy();
}
global.vanCoMobileControls=new MobileControls(game);
}
if (document.readyState==="loading") {
document.addEventListener("DOMContentLoaded",bootstrapMobileControls);
} else {
bootstrapMobileControls();
}
})(window);

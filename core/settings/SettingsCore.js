(function (global) {
"use strict";
const STORAGE_KEY="vanco_external_settings_v2";

const DEFAULT_KEYBINDS={
moveUp:"KeyW",
moveDown:"KeyS",
moveLeft:"KeyA",
moveRight:"KeyD",
sprint:"ShiftLeft",
jump:"Space",
dash:"KeyG",
interact:"KeyE",
overdrive:"KeyB",
enslave:"KeyH",
formationCycle:"KeyY",
guHouseBoard:"KeyN",
guHouseUlt:"KeyU",
openBag:"KeyI",
openAperture:"KeyO",
gu0:"Digit1",
gu1:"Digit2",
gu2:"Digit3",
gu3:"Digit4",
gu4:"Digit5",
gu5:"Digit6",
gu6:"Digit7",
gu7:"Digit8",
killer0:"KeyZ",
killer1:"KeyX",
killer2:"KeyC",
killer3:"KeyV",
tkAttack:"KeyJ",
tkSpecial:"KeyK",
tkTeleport:"KeyT"
};

const KEYBIND_GROUPS=[
{
title:"🏃 Di Chuyển & Chiến Đấu Cơ Bản",
items:[
{id:"moveUp",label:"Di chuyển Lên"},
{id:"moveDown",label:"Di chuyển Xuống"},
{id:"moveLeft",label:"Di chuyển Trái"},
{id:"moveRight",label:"Di chuyển Phải"},
{id:"sprint",label:"Chạy Nhanh (Giữ)"},
{id:"jump",label:"Nhảy Lên"},
{id:"dash",label:"Lướt Tàn Ảnh (Hoặc Chuột Phải)"},
{id:"interact",label:"Tương Tác / Nhặt Cổ Tài / Đối Thoại"},
{id:"overdrive",label:"Bộc Phát Chân Nguyên (Overdrive)"},
{id:"enslave",label:"Nô Đạo: Thu Phục Dị Thú / Thú Vương"},
{id:"formationCycle",label:"Nô Đạo: Đổi Trận Hình Thú Triều"},
{id:"guHouseBoard",label:"Tiên Cổ Ốc: Triệu Hồi / Thu Hồi"},
{id:"guHouseUlt",label:"Tiên Cổ Ốc: Đại Chiêu Trấn Phái"},
{id:"openBag",label:"Mở Nhanh Kho Đồ / Hành Trang (Mọi Map)"},
{id:"openAperture",label:"Mở Nhanh Không Khiếu & Kho Cổ (Mọi Map)"}
]
},
{
title:"🪲 8 Ô Cổ Trùng (Chiến Trường)",
items:[
{id:"gu0",label:"Ô Cổ Trùng 1"},
{id:"gu1",label:"Ô Cổ Trùng 2"},
{id:"gu2",label:"Ô Cổ Trùng 3"},
{id:"gu3",label:"Ô Cổ Trùng 4"},
{id:"gu4",label:"Ô Cổ Trùng 5"},
{id:"gu5",label:"Ô Cổ Trùng 6"},
{id:"gu6",label:"Ô Cổ Trùng 7"},
{id:"gu7",label:"Ô Cổ Trùng 8"}
]
},
{
title:"⚡ 4 Ô Sát Chiêu (Chiến Trường)",
items:[
{id:"killer0",label:"Ô Sát Chiêu 1"},
{id:"killer1",label:"Ô Sát Chiêu 2"},
{id:"killer2",label:"Ô Sát Chiêu 3"},
{id:"killer3",label:"Ô Sát Chiêu 4"}
]
},
{
title:"🦋 Cốt Truyện Tam Vương Truyền Thừa",
items:[
{id:"tkAttack",label:"Đòn Lực Đạo / Hành Động (Tam Vương)"},
{id:"tkSpecial",label:"Xung Phong / Cổ Nô Lệ / Cổ Kim Hà"},
{id:"tkTeleport",label:"Truyền Tống Địa Linh Bá Quy"}
]
}
];

const DEFAULT_SETTINGS={
// Graphics & Display
graphicsQuality:"medium", // "lowest" | "low" | "medium" | "high" | "ultra" | "ultra_lite"
sharpnessLevel:"medium", // "lowest" | "low" | "medium" | "high" | "ultra"
detailLevel:"medium", // "lowest" | "low" | "medium" | "high" | "ultra"
effectsLevel:"medium", // "lowest" | "low" | "medium" | "high" | "ultra"
lowEndMobileMode:"auto", // "auto" | "on" | "off"
fpsCap:0, // 0=Auto (30fps máy yếu / 60+ PC), 30, 45, 60, -1=Không giới hạn
autoDynamicScale:true,
weatherEffects:true,
vignetteEnabled:true,
floatingTextEnabled:true,
screenShakeEnabled:true,
showFps:false,
uiFontScale:100, // 90 | 100 | 110 | 120
// Audio & BGM
soundEnabled:true,
sfxVolume:80, // 0..100
uiClickSfx:true,
bgmEnabled:true,
bgmVolume:45, // 0..100
bgmTrack:"auto", // "auto" | "guqin_zen" | "battle_drums" | "immortal_wind" | "custom"
customBgmTrackId:"",
customScreenTracks:{hub:"",battle:"",tk_story:""},
// Controls & UI
mobileMode:"auto", // "auto" | "on" | "off"
keybindMode:"hybrid", // "hybrid" | "numbers"
defaultBattleZoom:1.0, // 0.15..20.00
showMinimap:true,
showToasts:true,
// Keybinds
keybinds:{...DEFAULT_KEYBINDS},
// Save & Protection (NO difficulty or essence regen cheat sliders!)
autoSaveEnabled:true,
autoSaveInterval:8, // 5 | 8 | 15 | 30 | 60
tenExtremeSafeMode:false
};

function _formatKeyCode(code) {
if (!code) return "---";
if (code.startsWith("Key")) return code.slice(3);
if (code.startsWith("Digit")) return code.slice(5);
if (code.startsWith("Numpad")) return "Num" + code.slice(6);
const map={
Space:"SPACE",
ShiftLeft:"L-SHIFT",
ShiftRight:"R-SHIFT",
ControlLeft:"L-CTRL",
ControlRight:"R-CTRL",
AltLeft:"L-ALT",
AltRight:"R-ALT",
Tab:"TAB",
Enter:"ENTER",
Backspace:"BKSP",
ArrowUp:"↑",
ArrowDown:"↓",
ArrowLeft:"←",
ArrowRight:"→",
Backquote:"`",
Minus:"-",
Equal:"=",
BracketLeft:"[",
BracketRight:"]",
Semicolon:";",
Quote:"'",
Comma:",",
Period:".",
Slash:"/"
};
return map[code]||code;
}
class SettingsManager {
constructor() {
this.settings={...DEFAULT_SETTINGS,keybinds:{...DEFAULT_KEYBINDS}};
this.activeTab="graphics";
this._modal=null;
this._fpsBadge=null;
this._fpsRafId=null;
this._fpsFrames=0;
this._fpsLastTs=0;
this._audioCtx=null;
this._boundGlobalKeys=false;
this._listeningAction=null;
this._rebindNotice="";
this._dynResMult=1.0;
this._perfSamples=[];
this._perfLastAdjust=0;
this._hwProfile=this._detectHardwareProfile();
this.load();
}
_detectHardwareProfile() {
const ua=(typeof navigator!=="undefined"&&navigator.userAgent)?navigator.userAgent :"";
const isMobUa=/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
const isCoarse=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(pointer: coarse)").matches;
const minDim=typeof window!=="undefined"?Math.min(window.innerWidth||9999,window.innerHeight||9999) :9999;
const isMobile=Boolean(isMobUa||(isCoarse&&minDim<=920));
const mem=(typeof navigator!=="undefined"&&Number(navigator.deviceMemory))||0;
const cores=(typeof navigator!=="undefined"&&Number(navigator.hardwareConcurrency))||0;
const saveData=Boolean(typeof navigator!=="undefined"&&navigator.connection&&navigator.connection.saveData);
const isWeakMobile=Boolean(isMobile&&((mem>0&&mem<=4)||(cores>0&&cores<=4)||saveData||minDim<=430));
return {isMobile,isWeakMobile,mem,cores,saveData};
}
load() {
try {
const raw=localStorage.getItem(STORAGE_KEY)||localStorage.getItem("vanco_external_settings_v1");
if (raw) {
const parsed=JSON.parse(raw);
if (parsed&&typeof parsed==="object") {
const rawKb=(parsed.keybinds&&typeof parsed.keybinds==="object")?{...parsed.keybinds} :{};
if (!rawKb.jump&&rawKb.dash==="Space") {rawKb.dash="KeyG";rawKb.jump="Space";}
const mergedKb={...DEFAULT_KEYBINDS,...rawKb};
this.settings={...DEFAULT_SETTINGS,...parsed,keybinds:mergedKb};
// Strip legacy removed fields if migrated from v1
delete this.settings.difficulty;
delete this.settings.cultivationSpeed;
// Preserve saved custom BGM track ID for IndexedDB auto-restore!
const rawScr=(this.settings.customScreenTracks&&typeof this.settings.customScreenTracks==="object")?this.settings.customScreenTracks :{};
this.settings.customScreenTracks={
hub:String(rawScr.hub||""),
battle:String(rawScr.battle||""),
tk_story:String(rawScr.tk_story||"")
};
this.settings.customBgmTrackId=String(this.settings.customBgmTrackId||"");
if (this.settings.bgmTrack==="custom"&& !this.settings.customBgmTrackId&&(!global.vanCoBgm|| !global.vanCoBgm.hasCustomFile())) {
this.settings.bgmTrack="auto";
}
}
}
const legacyMob=localStorage.getItem("vanco_mobile_ui_mode");
if (legacyMob&&["auto","on","off"].includes(legacyMob)&& !raw) {
this.settings.mobileMode=legacyMob;
}
if (!raw&&this._hwProfile&&this._hwProfile.isWeakMobile) {
this.settings.graphicsQuality="low";
this.settings.sharpnessLevel="low";
this.settings.detailLevel="low";
this.settings.effectsLevel="low";
this.settings.weatherEffects=false;
this.settings.vignetteEnabled=false;
this.settings.fpsCap=0;
this.settings.lowEndMobileMode="auto";
this.settings.autoDynamicScale=true;
}
} catch (e) {
this.settings={...DEFAULT_SETTINGS,keybinds:{...DEFAULT_KEYBINDS}};
}
return this.settings;
}
save() {
try {
localStorage.setItem(STORAGE_KEY,JSON.stringify(this.settings));
} catch (e) {}
}
get(key) {
if (key in this.settings) return this.settings[key];
return DEFAULT_SETTINGS[key];
}
getKeybind(action) {
if (this.settings.keybinds&&this.settings.keybinds[action]) {
return this.settings.keybinds[action];
}
return DEFAULT_KEYBINDS[action]||"";
}
formatKeyCode(code) {
return _formatKeyCode(code);
}
getKeyLabel(action) {
return _formatKeyCode(this.getKeybind(action));
}
isActionKey(action,code) {
if (!code) return false;
const bound=this.getKeybind(action);
if (code===bound) return true;
// Keep ShiftRight as natural fallback if bound to ShiftLeft (and vice versa)
if (action==="sprint"&&((bound==="ShiftLeft"&&code==="ShiftRight")||(bound==="ShiftRight"&&code==="ShiftLeft"))) {
return true;
}
return false;
}
isListeningKey() {
return Boolean(this._listeningAction);
}
getVolumeMultiplier() {
if (!this.settings.soundEnabled) return 0;
return Math.max(0,Math.min(1,(Number(this.settings.sfxVolume)||0) / 100));
}
set(key,value,silent=false) {
this.settings[key]=value;
this.save();
this.applyAll();
if (!silent&&this.settings.uiClickSfx) this.playUiSfx("click");
}
setKeybind(action,newCode) {
if (!action|| !newCode|| !(action in DEFAULT_KEYBINDS)) return;
const forbidden=["Escape","F2","F5","F11","F12"];
if (forbidden.includes(newCode)) {
this._rebindNotice=`⚠️ Phím ${_formatKeyCode(newCode)} là phím hệ thống — hãy chọn phím khác!`;
this._listeningAction=null;
this._renderActiveTabBody();
return;
}
const oldCode=this.getKeybind(action);
// Check if another action already uses newCode -> swap cleanly so no duplicates!
let swappedAction=null;
for (const k of Object.keys(this.settings.keybinds)) {
if (k!==action&&this.settings.keybinds[k]===newCode) {
this.settings.keybinds[k]=oldCode;
swappedAction=k;
break;
}
}
this.settings.keybinds[action]=newCode;
this._listeningAction=null;
this._rebindNotice=swappedAction
?`✓ Đã gán phím [${_formatKeyCode(newCode)}] (tự động hoán đổi phím trùng với hành động khác).`
:`✓ Đã gán phím [${_formatKeyCode(newCode)}] thành công!`;
this.save();
this.applyAll();
if (this.settings.uiClickSfx) this.playUiSfx("confirm");
this._renderActiveTabBody();
}
resetKeybindsOnly() {
this.settings.keybinds={...DEFAULT_KEYBINDS};
this._listeningAction=null;
this._rebindNotice="✓ Đã khôi phục toàn bộ phím bấm về mặc định!";
this.save();
this.applyAll();
if (this.settings.uiClickSfx) this.playUiSfx("confirm");
this._renderActiveTabBody();
}
resetDefaults() {
this.settings={...DEFAULT_SETTINGS,keybinds:{...DEFAULT_KEYBINDS}};
this._listeningAction=null;
this._rebindNotice="";
this.save();
this.applyAll();
this._renderActiveTabBody();
if (this.settings.uiClickSfx) this.playUiSfx("confirm");
const g=global.vanCoTienDoGame;
if (g&&g.ui&&typeof g.ui.showToast==="function") {
g.ui.showToast("⚙️ Đã khôi phục toàn bộ cài đặt về mặc định!","system");
}
}
syncBgmForScreen(screenName) {
if (global.vanCoBgm&&typeof global.vanCoBgm.setScreen==="function") {
global.vanCoBgm.setScreen(screenName);
}
}
playUiSfx(kind="click") {
if (!this.settings.soundEnabled) return;
const vol=this.getVolumeMultiplier();
if (vol<=0.01) return;
try {
const AudioCtx=window.AudioContext||window.webkitAudioContext;
if (!AudioCtx) return;
if (!this._audioCtx) this._audioCtx=new AudioCtx();
if (this._audioCtx.state==="suspended") this._audioCtx.resume();
const ac=this._audioCtx;
const now=ac.currentTime;
const osc=ac.createOscillator();
const gain=ac.createGain();
if (kind==="test") {
osc.type="triangle";
osc.frequency.setValueAtTime(440,now);
osc.frequency.exponentialRampToValueAtTime(880,now + 0.16);
gain.gain.setValueAtTime(0.0001,now);
gain.gain.linearRampToValueAtTime(0.14*vol,now + 0.02);
gain.gain.exponentialRampToValueAtTime(0.0001,now + 0.34);
osc.connect(gain);gain.connect(ac.destination);
osc.start(now);osc.stop(now + 0.36);
} else if (kind==="confirm") {
osc.type="sine";
osc.frequency.setValueAtTime(523.25,now);
osc.frequency.exponentialRampToValueAtTime(783.99,now + 0.14);
gain.gain.setValueAtTime(0.0001,now);
gain.gain.linearRampToValueAtTime(0.10*vol,now + 0.015);
gain.gain.exponentialRampToValueAtTime(0.0001,now + 0.22);
osc.connect(gain);gain.connect(ac.destination);
osc.start(now);osc.stop(now + 0.24);
} else {
osc.type="sine";
osc.frequency.setValueAtTime(580,now);
osc.frequency.exponentialRampToValueAtTime(460,now + 0.055);
gain.gain.setValueAtTime(0.0001,now);
gain.gain.linearRampToValueAtTime(0.065*vol,now + 0.01);
gain.gain.exponentialRampToValueAtTime(0.0001,now + 0.065);
osc.connect(gain);gain.connect(ac.destination);
osc.start(now);osc.stop(now + 0.075);
}
} catch (e) {}
}
_tierToRank(val,fallback=2) {
if (val==="lowest") return 0;
if (val==="low") return 1;
if (val==="medium") return 2;
if (val==="high") return 3;
if (val==="ultra") return 4;
return fallback;
}
getSharpnessRank() {
return this._tierToRank(this.settings&&this.settings.sharpnessLevel,2);
}
getDetailRank() {
return this._tierToRank(this.settings&&this.settings.detailLevel,3);
}
getEffectsRank() {
return this._tierToRank(this.settings&&this.settings.effectsLevel,3);
}
getParticleScale() {
const r=this.getEffectsRank();
return r===0?0.10 :(r===1?0.35 :(r===2?0.70 :(r===3?1.0 :1.55)));
}
getSmoothingQuality() {
const r=this.getSharpnessRank();
return r>=4?"high" :(r>=3?"medium" :"low");
}
isLowEndMobile() {
const pref=(this.settings&&this.settings.lowEndMobileMode)||"auto";
if (pref==="on") return true;
if (pref==="off") return false;
const isMobUi=Boolean(document.body&&document.body.classList.contains("mobile-ui"));
if (this._hwProfile&&this._hwProfile.isWeakMobile) return true;
if (isMobUi&&(this.getSharpnessRank()<=1||this.getDetailRank()<=1||this.getEffectsRank()<=1)) return true;
return false;
}
getTargetFps() {
const cap=Number(this.settings&&this.settings.fpsCap);
if (cap===-1) return 0; // Explicitly uncapped
if (cap===30||cap===45||cap===60) return cap;
// Auto mode: 30 FPS on low-end mobile (prevents 90Hz/120Hz thermal throttle), 60 FPS on normal mobile, uncapped on PC
if (this.isLowEndMobile()) return 30;
if ((this._hwProfile&&this._hwProfile.isMobile)||(document.body&&document.body.classList.contains("mobile-ui"))) return 60;
return 0;
}
getFrameIntervalMs() {
const fps=this.getTargetFps();
return fps>0?(1000 / fps) :0;
}
getSpriteCacheScale() {
const r=this.getSharpnessRank();
if (this.isLowEndMobile()||r<=1) return 1;
if (r>=4) return 3;
return 2;
}
getSpriteCacheCap(baseCap=160) {
if (this.isLowEndMobile()) return Math.max(24,Math.round(baseCap*0.30));
if (document.body&&document.body.classList.contains("mobile-ui")) return Math.max(40,Math.round(baseCap*0.55));
return baseCap;
}
getChunkCacheCap(baseCap=110,visibleCount=12) {
if (this.isLowEndMobile()) return Math.min(44,Math.max(visibleCount + 10,28));
if (document.body&&document.body.classList.contains("mobile-ui")) return Math.min(72,Math.max(visibleCount + 18,48));
return Math.max(visibleCount + 24,baseCap);
}
getMaxChunkBuildsPerFrame(defaultVal=3) {
if (this.isLowEndMobile()) return 1;
if (document.body&&document.body.classList.contains("mobile-ui")) return Math.min(2,defaultVal);
return this.getSharpnessRank()>=4?Math.max(4,defaultVal) :defaultVal;
}
getRenderDpr() {
const r=this.getSharpnessRank();
const nativeDpr=Math.max(1,Number(window.devicePixelRatio)||1);
const lowMob=this.isLowEndMobile();
let base=1.0;
let cap=1.35;
if (r===0) base=lowMob?0.48 :0.55;
else if (r===1) base=lowMob?0.65 :0.75;
else if (r===2) base=lowMob?0.82 :1.0;
else if (r===3) base=lowMob?0.95 :Math.min(1.35,Math.max(1.0,nativeDpr));
else {
cap=2.0;
base=lowMob?1.15 :Math.min(2.0,Math.max(1.65,nativeDpr));
}
const dyn=this.settings&&this.settings.autoDynamicScale?(this._dynResMult||1.0) :1.0;
return Number(Math.max(0.42,Math.min(cap,base*dyn)).toFixed(2));
}
getChunkScale() {
const r=this.getSharpnessRank();
if (this.isLowEndMobile()) {
if (r===0) return 0.50;
if (r===1) return 0.68;
if (r>=4) return 1.0;
return 0.82;
}
if (r===0) return 0.65;
if (r===1) return 0.85;
if (r===2) return 1.0;
if (r===3) return 1.25;
return 1.65;
}
reportFrameTiming(dtMs) {
if (!this.settings|| !this.settings.autoDynamicScale) return;
if (!this.isLowEndMobile()&& !(document.body&&document.body.classList.contains("mobile-ui"))) return;
if (!Number.isFinite(dtMs)||dtMs<=0||dtMs>400) return;
this._perfSamples.push(dtMs);
if (this._perfSamples.length<45) return;
const now=performance.now();
if (now - (this._perfLastAdjust||0)<3200) {
this._perfSamples.length=0;
return;
}
let sum=0;
for (let i=0;i<this._perfSamples.length;i++) sum +=this._perfSamples[i];
const avgMs=sum / this._perfSamples.length;
this._perfSamples.length=0;
const avgFps=1000 / Math.max(1,avgMs);
const target=this.getTargetFps()||45;
let nextMult=this._dynResMult||1.0;
if (avgFps<Math.min(23,target*0.72)&&nextMult>0.65) {
nextMult=Number(Math.max(0.65,nextMult - 0.12).toFixed(2));
} else if (avgFps>=Math.min(target - 2,28)&&nextMult<1.0) {
nextMult=Number(Math.min(1.0,nextMult + 0.06).toFixed(2));
}
if (nextMult!==this._dynResMult) {
this._dynResMult=nextMult;
this._perfLastAdjust=now;
const gNow=global.vanCoTienDoGame;
if (gNow) {
if (gNow.currentScreen==="battle"&&typeof gNow._handleResize==="function") gNow._handleResize();
if (gNow.fiveRegions&&gNow.fiveRegions.explorer&&gNow.fiveRegions.explorer.active) gNow.fiveRegions.explorer._handleResize();
if (gNow.blessedLand&&gNow.blessedLand.explorer&&gNow.blessedLand.explorer.active) gNow.blessedLand.explorer._handleResize();
if (gNow.reverseFlow&&gNow.reverseFlow.arena&&gNow.reverseFlow.arena.active) gNow.reverseFlow.arena._fitCanvas();
}
}
}
flushAllGpuCaches(silent=true) {
const gNow=global.vanCoTienDoGame;
if (gNow) {
if (gNow.map&&typeof gNow.map.clearChunkCache==="function") gNow.map.clearChunkCache();
if (gNow.enemies&&typeof gNow.enemies.clearBeastSpriteCache==="function") gNow.enemies.clearBeastSpriteCache();
if (gNow.blessedLand&&gNow.blessedLand.explorer&&typeof gNow.blessedLand.explorer._clearAllChunkCaches==="function"&& !gNow.blessedLand.explorer.active) {
gNow.blessedLand.explorer._clearAllChunkCaches();
}
if (gNow.fiveRegions&&gNow.fiveRegions.explorer&&typeof gNow.fiveRegions.explorer._clearAllChunkCaches==="function"&& !gNow.fiveRegions.explorer.active) {
gNow.fiveRegions.explorer._clearAllChunkCaches();
}
}
if (global.CharacterArtRenderer&&typeof global.CharacterArtRenderer.clearCache==="function") global.CharacterArtRenderer.clearCache();
if (global.BlessedLandCreatures&&typeof global.BlessedLandCreatures.clearCache==="function") global.BlessedLandCreatures.clearCache();
if (global.MapArtRenderer&&typeof global.MapArtRenderer.clearPropCache==="function") global.MapArtRenderer.clearPropCache();
if (global.VanCoGuHouseRenderer&&typeof global.VanCoGuHouseRenderer.clearCache==="function") global.VanCoGuHouseRenderer.clearCache();
if (!silent&&gNow&&gNow.ui&&typeof gNow.ui.addLog==="function") {
gNow.ui.addLog("🧹 Đã giải phóng toàn bộ bộ nhớ đệm ảnh & bản đồ (RAM/VRAM) cho thiết bị di động!","system");
}
}
applyAll() {
const s=this.settings;
const scalePct=Number(s.uiFontScale)||100;
document.documentElement.style.setProperty("--ui-font-scale",`${scalePct}%`);
if (document.body) {
document.body.style.fontSize=`${(14*scalePct/100).toFixed(1)}px`;
document.body.classList.toggle("hide-minimap-pref",!s.showMinimap);
document.body.classList.toggle("low-fx-mode",this.getEffectsRank()<=1);
document.body.classList.toggle("ultra-fx-mode",this.getEffectsRank()>=4);
document.body.classList.toggle("low-end-mobile",this.isLowEndMobile());
}

// Sync BGM Engine
if (global.vanCoBgm&&typeof global.vanCoBgm.applyConfig==="function") {
global.vanCoBgm.applyConfig({
bgmEnabled:Boolean(s.bgmEnabled),
bgmVolume:Number(s.bgmVolume)||0,
bgmTrack:s.bgmTrack||"auto",
customBgmTrackId:String(s.customBgmTrackId||""),
customScreenTracks:s.customScreenTracks||{hub:"",battle:"",tk_story:""}
});
}

// Sync GameEngine, UIManager & ThreeKingsStory
const g=global.vanCoTienDoGame;
if (g) {
if (g.ui) {
g.ui.keybindMode=s.keybindMode||"hybrid";
if (g.ui.dom&&g.ui.dom.keybindSelect) {
g.ui.dom.keybindSelect.value=g.ui.keybindMode;
}
if (typeof g.ui.updateKeybindLabels==="function") {
g.ui.updateKeybindLabels();
}
if (g.ui.dom&&g.ui.dom.hubAutoSaveStatus) {
g.ui.dom.hubAutoSaveStatus.textContent=s.autoSaveEnabled?`Bật (${s.autoSaveInterval}s)` :"Đang tắt";
g.ui.dom.hubAutoSaveStatus.style.color=s.autoSaveEnabled?"#5cc995" :"#ff9f43";
}
}
if (g.threeKingsStory) {
g.threeKingsStory.soundEnabled=Boolean(s.soundEnabled);
const sfxBtn=document.getElementById("tk-btn-sfx");
if (sfxBtn) sfxBtn.textContent=s.soundEnabled?"🔊" :"🔇";
if (typeof g.threeKingsStory._updateQuestHUD==="function") {
g.threeKingsStory._updateQuestHUD();
}
}
if (g.map&&g.currentScreen==="battle"&&typeof g.setBattleZoom==="function"&& !g.hasUserSetZoom) {
g.setBattleZoom(Number(s.defaultBattleZoom)||1.0,false);
}
}

// Also sync Killer Move hotbar badges directly even if UIManager hasn't booted yet
for (let k=0;k<4;k++) {
const kSlot=document.querySelector(`.killer-slot[data-kslot="${k}"] .slot-key`);
if (kSlot) kSlot.textContent=this.getKeyLabel(`killer${k}`);
}
// Sync Tam Vuong button labels if screen exists
const tkTpBtn=document.getElementById("tk-btn-tp");
if (tkTpBtn) tkTpBtn.textContent=`🐢 Truyền Tống [${this.getKeyLabel("tkTeleport")}]`;
const tkIntSmall=document.querySelector("#tk-act-interact small");
if (tkIntSmall) tkIntSmall.textContent=`Tương Tác [${this.getKeyLabel("interact")}]`;

const mc=global.vanCoMobileControls;
if (mc&&typeof mc._evaluateMobileMode==="function") {
if (mc.modePreference!==s.mobileMode) {
mc.modePreference=s.mobileMode;
try {localStorage.setItem("vanco_mobile_ui_mode",s.mobileMode);} catch (e) {}
mc._evaluateMobileMode();
}
const mobSel=document.getElementById("mobile-ui-mode-select");
if (mobSel) mobSel.value=s.mobileMode;
}

const _curQ=`${s.sharpnessLevel||"medium"}|${s.detailLevel||"high"}|${s.effectsLevel||"high"}|${s.lowEndMobileMode||"auto"}|${s.fpsCap||0}`;
if (this._lastAppliedQuality!==_curQ) {
this._lastAppliedQuality=_curQ;
const gNow=global.vanCoTienDoGame;
if (gNow) {
if (typeof gNow._handleResize==="function") gNow._handleResize();
if (gNow.map&&typeof gNow.map.clearChunkCache==="function") gNow.map.clearChunkCache();else if (gNow.map&&gNow.map._chunkCache) gNow.map._chunkCache.clear();
this.flushAllGpuCaches(true);
if (gNow.blessedLand&&gNow.blessedLand.explorer) {
const ex=gNow.blessedLand.explorer;
if (ex._chunks) ex._chunks.clear();
if (ex._chunkProps) ex._chunkProps.clear();
if (ex._chunkWaterSpans) ex._chunkWaterSpans.clear();
if (ex._chunkCreatures) ex._chunkCreatures.clear();
if (ex._macroChunks) ex._macroChunks.clear();
if (ex._ultraChunks) ex._ultraChunks.clear();
if (ex.active&&typeof ex._handleResize==="function") ex._handleResize();
}
if (gNow.reverseFlow&&gNow.reverseFlow.arena&&gNow.reverseFlow.arena.active&&typeof gNow.reverseFlow.arena._fitCanvas==="function") {
gNow.reverseFlow.arena._fitCanvas();
}
if (gNow.fiveRegions&&gNow.fiveRegions.explorer) {
const fre=gNow.fiveRegions.explorer;
if (typeof fre._clearAllChunkCaches==="function") fre._clearAllChunkCaches();
if (fre.active&&typeof fre._handleResize==="function") fre._handleResize();
}
if (gNow.threeKingsStory&&gNow.currentScreen==="tk_story"&&typeof gNow.threeKingsStory._handleResize==="function") {
gNow.threeKingsStory._handleResize();
}
}
}
this._syncFpsCounter();
}
}
SettingsManager._INTERNAL={STORAGE_KEY,DEFAULT_KEYBINDS,KEYBIND_GROUPS,DEFAULT_SETTINGS,_formatKeyCode};
global.SettingsManager=SettingsManager;
})(window);

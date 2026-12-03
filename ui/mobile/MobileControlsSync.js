(function (global) {
"use strict";
const MobileControls=global.MobileControls;
const {MOBILE_MODE_STORAGE_KEY,HUB_CATEGORIES,safeReadPref,safeWritePref,fmtCompact}=MobileControls._INTERNAL;
Object.assign(MobileControls.prototype,{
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
});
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

(function (global) {
"use strict";
const FiveRegionsExplorer=global.FiveRegionsExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,PX_PER_METER,SPEED_MODES,_intHash}=FiveRegionsExplorer._INTERNAL;
Object.assign(FiveRegionsExplorer.prototype,{
close() {
this.active=false;
const _gFrCls=this.sys&&this.sys.game;
if (_gFrCls&&_gFrCls.combat&&typeof _gFrCls.combat.detachExplorerBridge==="function") {
_gFrCls.combat.detachExplorerBridge();
}
if (this._rafId) {cancelAnimationFrame(this._rafId);this._rafId=null;}
this.keys={};
if (this._joy&&this._joy.reset) this._joy.reset();
if (this._screen) this._screen.classList.add("hidden");
const mm=document.getElementById("fr-mobile-menu-modal");if (mm) mm.classList.add("hidden");
const sm=document.getElementById("fr-settlement-modal");if (sm) sm.classList.add("hidden");
const em=document.getElementById("fr-encounter-modal");if (em) em.classList.add("hidden");
const am=document.getElementById("fr-auction-modal");if (am) am.classList.add("hidden");
const arm=document.getElementById("fr-arena-modal");if (arm) arm.classList.add("hidden");
const g=this.sys&&this.sys.game;
if (global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()) {
this._clearAllChunkCaches();
global.vanCoSettings.flushAllGpuCaches(true);
}
if (g&&g.ui) {
g.ui.updateHubTopbar();
if (g.ui.activeHubTab==="tab-five-regions") g.ui.renderFiveRegionsTab();
}
}
});

})(window);

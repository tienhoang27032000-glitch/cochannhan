(function (global) {
"use strict";
const BlessedLandExplorer=global.BlessedLandExplorer;
const {CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,SQM_PER_ACRE,PX_PER_METER,SPEED_MODES,_intHash}=BlessedLandExplorer._INTERNAL;
Object.assign(BlessedLandExplorer.prototype,{
close() {
this.active=false;
const _gBleCls=this.sys&&this.sys.game;
if (_gBleCls&&_gBleCls.combat&&typeof _gBleCls.combat.detachExplorerBridge==="function") {
_gBleCls.combat.detachExplorerBridge();
}
if (this._rafId) {cancelAnimationFrame(this._rafId);this._rafId=null;}
this.keys={};
if (this._joy&&this._joy.reset) this._joy.reset();
if (this._screen) this._screen.classList.add("hidden");
const _bm=document.getElementById("ble-mobile-menu-modal");if (_bm) _bm.classList.add("hidden");
const _tm=document.getElementById("ble-tame-modal");if (_tm) _tm.classList.add("hidden");
const g=this.sys&&this.sys.game;
if (global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()) {
this._clearAllChunkCaches();
global.vanCoSettings.flushAllGpuCaches(true);
}
if (g&&g.ui) {
g.ui.updateHubTopbar();
if (g.ui.activeHubTab==="tab-blessed-land") g.ui.renderBlessedLandTab();
}
}
});

})(window);

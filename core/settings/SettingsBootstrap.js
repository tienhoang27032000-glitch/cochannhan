(function (global) {
"use strict";
const SettingsManager=global.SettingsManager;
const {STORAGE_KEY,DEFAULT_KEYBINDS,KEYBIND_GROUPS,DEFAULT_SETTINGS,_formatKeyCode}=SettingsManager._INTERNAL;
Object.assign(SettingsManager.prototype,{
initDomBindings() {
this.applyAll();
const bindBtn=(id)=>{
const el=document.getElementById(id);
if (el&& !el.dataset.extSetBound) {
el.dataset.extSetBound="1";
el.addEventListener("click",()=>this.open());
}
};
bindBtn("btn-open-external-settings-top");
bindBtn("btn-open-external-settings-form");
bindBtn("btn-open-external-settings-hub");
bindBtn("btn-open-external-settings-battle");

if (!this._boundGlobalKeys) {
this._boundGlobalKeys=true;
window.addEventListener("keydown",(e)=>{
// Capture new key when user is rebinding in the Keybinds tab!
if (this._listeningAction&&this.isOpen()) {
e.preventDefault();
e.stopImmediatePropagation();
if (e.code==="Escape") {
this._listeningAction=null;
this._rebindNotice="Đã hủy đổi phím.";
this._renderActiveTabBody();
return;
}
this.setKeybind(this._listeningAction,e.code);
return;
}
if (e.code==="F2") {
e.preventDefault();
if (this.isOpen()) this.close();
else this.open();
return;
}
if (e.code==="Escape"&&this.isOpen()) {
e.preventDefault();
e.stopImmediatePropagation();
this.close();
}
},true);
}
}
});
SettingsManager.DEFAULT_KEYBINDS=DEFAULT_KEYBINDS;
const instance=new SettingsManager();

global.vanCoSettings=instance;

if (document.readyState==="loading") {
document.addEventListener("DOMContentLoaded",()=>instance.initDomBindings());
} else {
instance.initDomBindings();
}
})(window);

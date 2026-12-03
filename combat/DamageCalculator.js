(function (global) {
"use strict";
function _calcRankSuppressionCore(skillRank=1,targetRank=1,target=null) {
const playerRank=this.aperture?(this.aperture.rank||1) :1;
const isPseudo=Boolean(this.aperture&&typeof this.aperture.isPseudoVenerable==="function"&&this.aperture.isPseudoVenerable());
const effTargetRank=(target&&target.isVenerable)?Math.max(9,targetRank) :targetRank;
// Thiên Khiển Cảnh Giới Cửu Chuyển Tôn Giả:
// - Á Tiên Tôn đánh Cửu Chuyển: giảm 95% sát thương (chỉ gây 5%)
// - Bát Chuyển (và thấp hơn) đánh Cửu Chuyển: giảm 99% sát thương (chỉ gây 1%)
if (effTargetRank>=9&&playerRank<9) {
if (isPseudo) {
return {
multiplier:0.05,
suppressed:true,
blocked:false,
label:"👑 Uy Áp Cửu Chuyển vs Á Tiên Tôn (-95% Sát Thương)"
};
}
return {
multiplier:0.01,
suppressed:true,
blocked:false,
label:playerRank===8
?"👑 Uy Áp Cửu Chuyển vs Bát Chuyển (-99% Sát Thương)"
:"👑 Tuyệt Đối Uy Áp Cửu Chuyển (-99% Sát Thương)"
};
}
if (playerRank>effTargetRank) {
const adv=playerRank - effTargetRank;
const mult=(playerRank>=6&&effTargetRank<=5)?2.0 :(1 + adv*0.25);
return {multiplier:mult,suppressed:false,blocked:false,label:""};
}
return {multiplier:1.0,suppressed:false,blocked:false,label:""};
}
class DamageCalculator {
constructor(combatSystem) {
this.combat=combatSystem||null;
}
getPassiveDamageMultiplier() {
const game=this.combat&&this.combat.game;
if (!game|| !game.questManager) return {dmgMult:1.0,extraCrit:0,extraLifesteal:0};
const b=game.questManager.getPassiveBonuses();
return {
dmgMult:1 + Math.min(0.28,(b.dmgPct||0)*0.65),
extraCrit:b.critChance||0,
extraLifesteal:b.lifestealBonus||0
};
}
calculateRankSuppression(skillRank=1,targetRank=1,target=null) {
if (!this.combat) return {multiplier:1.0,suppressed:false,blocked:false,label:""};
const res=_calcRankSuppressionCore.call(this.combat,skillRank,targetRank,target);
const sm=this.combat.game&&this.combat.game.stageManager;
if (res&& !res.blocked&&target&&target.isStageBoss&&sm&&sm.bossSealShieldActive) {
return {
...res,
multiplier:res.multiplier*0.30,
suppressed:true,
label:"🔒 Trận Nhãn Chưa Phá (-70% Sát Thương)"
};
}
return res;
}
rollCriticalAndCombo(baseDamage,extraCritBonus=0) {
const c=this.combat;
const passive=this.getPassiveDamageMultiplier();
const vanMarks=(c&&c.player&&typeof c.player.getEffectiveDaoMarks==="function")
?c.player.getEffectiveDaoMarks("Vận Đạo")
:0;
const combo=c?(c.comboCount||0) :0;
const pathCrit=(c&&c.player&&c.player.daoPassiveCrit)?c.player.daoPassiveCrit :0;
const pathLife=(c&&c.player&&c.player.daoPassiveLifesteal)?c.player.daoPassiveLifesteal :0;
const critChance=Math.min(0.88,0.10 + vanMarks*0.0014 + pathCrit + combo*0.006 + passive.extraCrit + (extraCritBonus||0));
const isCrit=Math.random()<critChance;
const comboMultiplier=1 + Math.min(0.18,combo*0.008);
const critMultiplier=isCrit?1.50 :1.0;
const finalDamage=Math.max(1,Math.round(baseDamage*passive.dmgMult*comboMultiplier*critMultiplier));
return {damage:finalDamage,isCrit:isCrit,extraLifesteal:(passive.extraLifesteal||0) + pathLife};
}
}
global.DamageCalculator=DamageCalculator;
})(window);

(function (global) {
"use strict";

const REGIONAL_SIEGE_MOBS={
nam_cuong:{name:"Huyết Lang Công Thành",boss:"Bách Thú Vương Nam Cương",icon:"🐺",color:"#ff6b6b",skin:"u_hon"},
tay_mac:{name:"Sa Mạc Hỏa Hạt",boss:"Xích Sa Ma Đầu",icon:"🦂",color:"#ff9f43",skin:"hong_lien"},
trung_chau:{name:"Hắc Đạo Kiếp Phỉ",boss:"Cổ Hồn Ma Sứ",icon:"😈",color:"#c278ff",skin:"u_hon"},
bac_nguyen:{name:"Băng Nguyên Chiến Lang",boss:"Hắc Phong Lang Vương",icon:"🐺",color:"#74eaff",skin:"hac_lau_lan"},
dong_hai:{name:"Hải Uyên Yêu Thú",boss:"Hải Khấu Cổ Sư",icon:"🐉",color:"#4ce6ff",skin:"hong_lien"}
};

class FiveRegionsSiege {
constructor(explorer) {
this.ex=explorer;
this.active=null; // { settlement, wave, maxWaves, villageHp, maxVillageHp, raiders:[], spawnQueue:0, spawnCd:0 }
}

reset() {
this.active=null;
}

isActive() {
return Boolean(this.active);
}

startSiegeAtSettlement(settlement) {
if (!settlement||this.active) return false;
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap) return false;

const maxVHp=settlement.isTown?1200 :800;
this.active={
settlement,
wave:1,
maxWaves:3,
villageHp:maxVHp,
maxVillageHp:maxVHp,
raiders:[],
spawnQueue:4,
spawnCd:0.5,
totalKilled:0
};
ex.floats.push({x:settlement.x,y:settlement.y - 48,text:`🚨 THÚ TRIỀU CÔNG THÀNH 【${settlement.name}】 — ĐỢT 1/3!`,color:"#ff5252",life:2.5,maxLife:2.5});
if (global.vanCoSfx) global.vanCoSfx.play("boss_alert");
if (g.ui) g.ui.addLog(`🚨 [Thú Triều Công Thành] Đàn yêu thú & ma tu đang vây đánh 【${settlement.name}】! Hãy tiêu diệt hết 3 đợt để nhận thưởng & giảm giá 25% vĩnh viễn tại chợ!`,"danger");
return true;
}

_spawnSiegeRaider(isBoss=false) {
const s=this.active;if (!s) return;
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const Enc=global.FiveRegionsEncounters;
const cRank=(Enc&&typeof Enc.rollCultivatorRank==="function")?Enc.rollCultivatorRank() :3;
const rStats=(Enc&&Enc.STAGE_EQUIVALENT_STATS&&Enc.STAGE_EQUIVALENT_STATS[cRank])||{hp:460,atk:51,def:40,spd:124};
const st=s.settlement;
const theme=REGIONAL_SIEGE_MOBS[st.regionId||ex.regionId]||REGIONAL_SIEGE_MOBS.nam_cuong;

const ang=Math.random()*Math.PI*2;
const spawnR=st.radius + 95 + Math.random()*70;
const sx=Math.round(st.x + Math.cos(ang)*spawnR);
const sy=Math.round(st.y + Math.sin(ang)*spawnR);
const baseHp=Math.max(90,Math.round(rStats.hp*(isBoss?1.65 :0.92)));
const baseAtk=Math.max(10,Math.round(rStats.atk*(isBoss?1.20 :0.95)));
const baseDef=Math.max(5,Math.round(rStats.def*(isBoss?1.12 :0.95)));
const rTag=cRank>=6?`[${cRank}C Tiên]` :`[${cRank}C]`;

s.raiders.push({
id:`siege_${Date.now()}_${Math.floor(Math.random()*9999)}`,
name:isBoss?`👑 ${rTag} ${theme.boss}` :`${theme.icon} ${rTag} ${theme.name}`,
isBoss,
rank:cRank,
color:theme.color,
skinKey:theme.skin,
x:sx,y:sy,
r:isBoss?22 :15,
hp:baseHp,maxHp:baseHp,
spd:isBoss?Math.round(rStats.spd*0.80) :rStats.spd,
atk:baseAtk,
def:baseDef,
atkCd:1.2,
hitFlash:0
});
}

damageRaider(rd,rawDmg) {
const s=this.active;
if (!s|| !rd||rd.hp<=0) return false;
const dmg=Math.max(12,Math.round(rawDmg));
rd.hp -=dmg;
rd.hitFlash=0.14;
this.ex.floats.push({x:rd.x + (Math.random() - 0.5)*14,y:rd.y - 24,text:`-${dmg}`,color:"#ffd700",life:0.8,maxLife:0.8});
if (rd.hp<=0) {
const idx=s.raiders.indexOf(rd);
if (idx>=0) s.raiders.splice(idx,1);
s.totalKilled +=1;
this.ex.aoeRings.push({x:rd.x,y:rd.y,r:10,maxR:rd.isBoss?110 :68,color:rd.color,life:0.4,maxLife:0.4});
if (global.vanCoSfx) global.vanCoSfx.play("hit");
}
return true;
}

damageInRadius(wx,wy,rad,power) {
const s=this.active;if (!s) return 0;
let hits=0;
for (let i=s.raiders.length - 1;i>=0;i--) {
const rd=s.raiders[i];
if (Math.hypot(rd.x - wx,rd.y - wy)<=rad + rd.r) {
this.damageRaider(rd,power);
hits +=1;
}
}
return hits;
}

update(dt) {
const s=this.active;if (!s) return;
const ex=this.ex;const st=s.settlement;

if (s.spawnQueue>0) {
s.spawnCd -=dt;
if (s.spawnCd<=0) {
s.spawnCd=1.0;
const isWaveBoss=(s.wave===s.maxWaves&&s.spawnQueue===1);
this._spawnSiegeRaider(isWaveBoss);
s.spawnQueue -=1;
}
}

for (let i=s.raiders.length - 1;i>=0;i--) {
const rd=s.raiders[i];
if (rd.hitFlash>0) rd.hitFlash=Math.max(0,rd.hitFlash - dt);
const dPlayer=Math.hypot(ex.pl.x - rd.x,ex.pl.y - rd.y);
const dCenter=Math.hypot(st.x - rd.x,st.y - rd.y);
const targetX=(dPlayer<220)?ex.pl.x :st.x;
const targetY=(dPlayer<220)?ex.pl.y :st.y;
const d=Math.hypot(targetX - rd.x,targetY - rd.y)||1;

if (d>36) {
rd.x +=((targetX - rd.x)/d)*rd.spd*dt;
rd.y +=((targetY - rd.y)/d)*rd.spd*dt;
} else {
rd.atkCd -=dt;
if (rd.atkCd<=0) {
rd.atkCd=1.35;
if (dPlayer<65&&ex.encounters) {
ex.encounters._hurtPlayerInOpenWorld(rd.atk,rd.rank||1,rd);
} else if (dCenter<90) {
const vDmg=rd.isBoss?65 :28;
s.villageHp=Math.max(0,s.villageHp - vDmg);
ex.floats.push({x:st.x,y:st.y - 40,text:`🔥 ${st.name} -${vDmg} HP`,color:"#ff5252",life:0.9,maxLife:0.9});
}
}
}
}

if (s.villageHp<=0) {
ex.floats.push({x:st.x,y:st.y - 50,text:`💥 ${st.name} thất thủ trước Thú Triều!`,color:"#ff5252",life:2.2,maxLife:2.2});
this.active=null;
return;
}

if (s.spawnQueue<=0&&s.raiders.length===0) {
if (s.wave<s.maxWaves) {
s.wave +=1;
s.spawnQueue=3 + s.wave*2;
s.spawnCd=1.2;
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 44,text:`🌊 THÚ TRIỀU ĐỢT ${s.wave}/${s.maxWaves} ĐANG KÉO TỚI!`,color:"#ffd700",life:2.0,maxLife:2.0});
if (global.vanCoSfx) global.vanCoSfx.play("boss_alert");
} else {
this._completeSiegeVictory();
}
}
}

_completeSiegeVictory() {
const s=this.active;if (!s) return;
const st=s.settlement;
const ex=this.ex;
const g=ex.sys&&ex.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
const rank=(ap&&ap.rank)?ap.rank :1;

const stones=Math.round((st.isTown?160 :110)*(1 + (rank - 1)*0.45));
if (pl) {
pl.primevalStones +=stones;
pl.addItem("remnant_recipe",1);
}
if (ap) ap.humanQi +=10;
if (g&&g.questManager) g.questManager.addReputation(st.regionId||ex.regionId,35);
if (ex.sys&&typeof ex.sys.recordSettlementDefended==="function") {
ex.sys.recordSettlementDefended(st.id);
}
ex.aoeRings.push({x:st.x,y:st.y,r:30,maxR:280,color:"#ffd700",life:0.75,maxLife:0.75});
ex.floats.push({x:ex.pl.x,y:ex.pl.y - 48,text:`🏆 BẢO VỆ ${st.name} THÀNH CÔNG! +${stones}💎 & GIẢM 25% GIÁ CHỢ!`,color:"#ffd700",life:2.8,maxLife:2.8});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (g&&g.ui) {
g.ui.addLog(`🏆 [Thú Triều Công Thành] Đã đẩy lùi 3 đợt công kích bảo vệ 【${st.name}】! Thưởng +${stones.toLocaleString("vi-VN")}💎, 1x Cổ Phương Tàn Quyển, +35 Danh Vọng & GIẢM 25% GIÁ CHỢ VĨNH VIỄN tại đây!`,"loot");
g.ui.updateHubTopbar();
}
this.active=null;
}

renderWorld(ctx,camX,camY,viewW,viewH,t,ox=0,oy=0) {
const s=this.active;if (!s) return;
const st=s.settlement;
const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};

// Settlement Defense Integrity Ring & Banner
ctx.save();
ctx.translate(st.x - ox,st.y - oy);
const hpPct=Math.max(0,s.villageHp / Math.max(1,s.maxVillageHp));
ctx.strokeStyle="#ff5252";ctx.lineWidth=3;
ctx.beginPath();ctx.arc(0,0,85 + Math.sin(t*4)*5,0,Math.PI*2);ctx.stroke();
ctx.fillStyle="rgba(8,12,20,0.9)";ctx.fillRect(-75,-125,150,12);
ctx.fillStyle=hpPct>0.5?"#5cc995" :"#ff5252";ctx.fillRect(-74,-124,148*hpPct,10);
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;ctx.strokeRect(-75,-125,150,12);
ctx.font="bold 11px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(`🛡️ Thủ Thành Đợt ${s.wave}/${s.maxWaves} (${Math.ceil(hpPct*100)}%)`,0,-132);
ctx.restore();

// Render Raiders
for (const rd of s.raiders) {
if (rd.x<camX - 60||rd.x>camX + viewW + 60||rd.y<camY - 60||rd.y>camY + viewH + 60) continue;
ctx.save();ctx.translate(rd.x - ox,rd.y - oy);
ctx.fillStyle="rgba(255,60,60,0.28)";ctx.beginPath();ctx.ellipse(0,12,rd.r + 4,7,0,0,Math.PI*2);ctx.fill();
if (rd.isBoss&&global.CharacterArtRenderer) {
ctx.scale(1.3,1.3);
global.CharacterArtRenderer.drawCharacter(ctx,skins[rd.skinKey]||skins.u_hon,{bobY:Math.sin(t*8)*2,facing:"down",isMoving:true});
} else {
ctx.fillStyle=rd.hitFlash>0?"#ffffff" :rd.color;
ctx.strokeStyle="#1a0d0d";ctx.lineWidth=2;
ctx.beginPath();ctx.arc(0,0,rd.r,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-4,-3,2.2,0,Math.PI*2);ctx.arc(4,-3,2.2,0,Math.PI*2);ctx.fill();
}
const pct=Math.max(0,rd.hp / Math.max(1,rd.maxHp));
ctx.fillStyle="#080c14";ctx.fillRect(-22,-rd.r - 14,44,4.5);
ctx.fillStyle="#ff4d4d";ctx.fillRect(-22,-rd.r - 14,44*pct,4.5);
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffdf6b";
ctx.fillText(rd.name,0,-rd.r - 19);
ctx.restore();
}
}
}

global.FiveRegionsSiege=FiveRegionsSiege;
})(window);

(function (global) {
"use strict";
const PlayerManager=global.PlayerManager;
const {CHARACTER_SKINS,FIVE_REGIONS,FACTION_ORIGINS,DAO_PATHS,DAO_PATH_PASSIVES,ITEM_DATABASE,DREAM_REALMS,PATH_ATTAINMENT_TIERS,_getPathAttainmentInfo}=PlayerManager._INTERNAL;
Object.assign(PlayerManager.prototype,{
getItemCount(itemId) {
if (itemId==="primeval_stone") return this.primevalStones;
const found=this.inventory.find(i=>i.id===itemId);
return found?found.count :0;
},
useItem(itemId) {
const meta=ITEM_DATABASE[itemId];
if (!meta) return {success:false,message:"Vật phẩm không tồn tại."};
if (this.getItemCount(itemId)<=0) {
return {success:false,message:`Không còn ${meta.name} trong hành trang.`};
}
if (meta.category==="relic_gu") {
if (!this.aperture||this.aperture.rank!==meta.targetRank) {
return {
success:false,
message:`[${meta.name}] chỉ dùng được khi ngươi đang ở cảnh giới ${meta.targetRank} Chuyển!`
};
}
return this.useRelicGu(this.aperture);
}
if (meta.category==="physique_gu") {
if (!this.aperture) {
return {success:false,message:"Chưa có dữ liệu Không Khiếu!"};
}
let res={success:false,message:"Không thể sử dụng Cổ Trùng này."};
if (itemId==="am_duong_chuyen_than_gu"&&typeof this.aperture.applyYinYangRotationGu==="function") {
res=this.aperture.applyYinYangRotationGu();
} else if (itemId==="thach_khieu_gu"&&typeof this.aperture.applyStoneApertureGu==="function") {
res=this.aperture.applyStoneApertureGu();
} else if (itemId==="tinh_khieu_dinh_nguyen_gu"&&typeof this.aperture.applyFreezePressureGu==="function") {
res=this.aperture.applyFreezePressureGu();
}
if (res.success) {
this.removeItem(itemId,1);
this.recalculateStats();
}
return res;
}
if (itemId==="immortal_stone") {
if (!this.aperture|| !this.aperture.isImmortal) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên mới có thể luyện hóa Tiên Nguyên Thạch thành Tiên Nguyên!"};
}
this.removeItem(itemId,1);
const curRank=this.aperture.rank||6;
const gainBeads=5;
this.aperture.immortalEssence[curRank]=Number(((this.aperture.immortalEssence[curRank]||0) + gainBeads).toFixed(2));
const essName=this.aperture.getEssenceQualityName?this.aperture.getEssenceQualityName() :"Tiên Nguyên";
return {success:true,message:`🌟 Đã luyện hóa 1 Tiên Nguyên Thạch thành +${gainBeads} viên ${essName}!`};
}
if (itemId==="aperture_shard") {
if (!this.aperture|| !this.aperture.isImmortal|| !this.aperture.immortalAperture) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên (đã có Tiên Khiếu) mới có thể dung hợp Mảnh Vỡ Tiên Khiếu!"};
}
this.removeItem(itemId,1);
const acreGain=750;
const daoGain=150;
this.aperture.immortalAperture.spaceAcres=(this.aperture.immortalAperture.spaceAcres||2500) + acreGain;
this.addDaoMarks(this.mainPath||"Không Gian Đạo",daoGain);
this.addPathAttainmentExp(this.mainPath||"Không Gian Đạo",90);
return {success:true,message:`🌌 Đã dung hợp 1x Mảnh Vỡ Tiên Khiếu! Tiên Khiếu mở rộng +${acreGain.toLocaleString("vi-VN")} mẫu (Tổng: ${this.aperture.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu), +${daoGain} Đạo Ngân ${this.mainPath} & +90 EXP Lĩnh Ngộ!`};
}
if (itemId==="nine_heavens_fragment") {
if (!this.aperture|| !this.aperture.isImmortal|| !this.aperture.immortalAperture) {
return {success:false,message:"Chỉ Cổ Tiên Lục Chuyển trở lên (đã có Tiên Khiếu) mới có thể ghép Mảnh Vỡ Thái Cổ Cửu Thiên!"};
}
this.removeItem(itemId,1);
const acreGain=2200;
const spaceGain=400;
this.aperture.immortalAperture.spaceAcres=(this.aperture.immortalAperture.spaceAcres||2500) + acreGain;
this.aperture.immortalAperture.timeRatio=Math.min(120,Number(((this.aperture.immortalAperture.timeRatio||12) + 2).toFixed(1)));
this.addDaoMarks("Không Gian Đạo",spaceGain);
this.addPathAttainmentExp("Không Gian Đạo",260);
return {success:true,message:`✨ Đã dung hợp 1x Mảnh Vỡ Thái Cổ Cửu Thiên! Tiên Khiếu mở rộng +${acreGain.toLocaleString("vi-VN")} mẫu (Tổng: ${this.aperture.immortalAperture.spaceAcres.toLocaleString("vi-VN")} mẫu), +${spaceGain} ĐN Không Gian Đạo & +2 tỷ lệ dòng chảy thời gian!`};
}
if (meta.category==="stat_elixir") {
this.removeItem(itemId,1);
const gRes=this.grantPermanentPureStats({
hp:meta.permBaseHp||0,
atk:meta.permBaseAtk||0,
def:meta.permBaseDef||0,
spd:meta.permBaseSpd||0,
mental:meta.permBaseMental||0
},{fullHeal:itemId==="blood_vitality_pill"||itemId==="immortal_marrow_elixir"});
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
return {
success:true,
message:`✨ Đã phục dụng 【${meta.name}】! Dược lực dung nhập cân cốt tăng vĩnh viễn: ${gRes.parts.join(", ")} (HP: ${this.maxHp.toLocaleString("vi-VN")} • ATK: ${this.atk.toLocaleString("vi-VN")} • DEF: ${this.def.toLocaleString("vi-VN")})!`
};
}
if (itemId==="remnant_recipe") {
return {
success:false,
message:"Hãy chuyển sang phân khu [⚗️ Luyện Đạo Các] và bấm nút 'Giải Mã Tàn Phương'!"
};
}
if (!meta.hpRestore&& !meta.staminaRestore&& !meta.mentalRestore) {
return {
success:false,
message:`${meta.name} là cổ tài nuôi dưỡng / hợp luyện. Hãy sử dụng trong mục [Kho Cổ] hoặc [Luyện Đạo Các].`
};
}
this.removeItem(itemId,1);
const effects=[];
if (meta.hpRestore) {
const healed=this.heal(meta.hpRestore);
effects.push(`+${healed} Sinh Mệnh`);
}
if (meta.staminaRestore) {
this.stamina=Math.min(this.maxStamina,this.stamina + meta.staminaRestore);
effects.push(`+${meta.staminaRestore}% Thể Lực`);
}
if (meta.mentalRestore) {
this.mental=Math.min(this.maxMental,this.mental + meta.mentalRestore);
effects.push(`+${meta.mentalRestore} Tinh Thần Lực`);
}
return {
success:true,
message:`Đã sử dụng ${meta.name} (${effects.join(", ")}).`
};
},
getAlignmentTitle() {
if (this.alignment>=50) return `Chính Đạo Tiên Phong (+${this.alignment})`;
if (this.alignment>=15) return `Chính Đạo Cổ Sư (+${this.alignment})`;
if (this.alignment<= -50) return `Đại Ma Đầu (${this.alignment})`;
if (this.alignment<= -15) return `Ma Đạo Cổ Sư (${this.alignment})`;
return `Tán Tu Trung Lập (${this.alignment})`;
},
getEquippedTitle() {
const TS=global.VanCoTitleSystem;
if (!TS) return {id:"so_nhap_co_do",name:"🌱 Sơ Nhập Cổ Đồ",color:"#b8d4c8",bonuses:{}};
return TS.getTitleById(this.equippedTitleId||"so_nhap_co_do");
},
equipTitle(titleId) {
const TS=global.VanCoTitleSystem;
if (!TS) return {success:false,message:"Hệ thống danh hiệu chưa sẵn sàng."};
if (!Array.isArray(this.unlockedTitles)|| !this.unlockedTitles.includes(titleId)) {
return {success:false,message:"Ngươi chưa mở khóa danh hiệu này!"};
}
this.equippedTitleId=titleId;
this.recalculateStats();
const t=TS.getTitleById(titleId);
return {success:true,title:t,message:`🏅 Đã trang bị danh hiệu 【${t.name}】 (${TS.formatTitleBonuses(t)})!`};
},
render(ctx,camera) {
if (!ctx) return;
const screenX=Math.round(this.x - (camera?camera.x :0));
const screenY=Math.round(this.y - (camera?camera.y :0));
const skin=this.getSkinConfig();
ctx.save();
ctx.translate(screenX,screenY);
const pRank=(this.aperture&&this.aperture.rank)?this.aperture.rank :1;
const rt=performance.now()*0.0028;
const haloColors={1:"#38c992",2:"#e6483d",3:"#dce8f2",4:"#f7c948",5:"#b75cff",6:"#4cd964",7:"#ff3b30",8:"#99d6ff",9:"#ffd700"};
const hCol=haloColors[pRank]||"#38c992";

// Rotating Dao Formation Array under feet
ctx.save();
ctx.translate(0,13);
ctx.scale(1,0.44);
ctx.rotate(rt*(pRank>=6?0.9 :0.5));
const arrayR=18 + Math.min(11,pRank*1.1);
ctx.strokeStyle=hCol;
ctx.globalAlpha=pRank>=6?0.68 :0.38;
ctx.lineWidth=pRank>=6?2.2 :1.3;
ctx.beginPath();
ctx.arc(0,0,arrayR,0,Math.PI*2);
ctx.stroke();

ctx.beginPath();
ctx.arc(0,0,arrayR - 4.5,0,Math.PI*2);
ctx.stroke();

if (pRank>=5) {
ctx.beginPath();
for (let i=0;i<6;i++) {
const a=(i*Math.PI)/3;
const x=Math.cos(a)*arrayR;
const y=Math.sin(a)*arrayR;
if (i===0) ctx.moveTo(x,y);
else ctx.lineTo(x,y);
}
ctx.closePath();
ctx.globalAlpha=0.32;
ctx.stroke();
}
ctx.restore();

// Dynamic Ground Shadow when Jumping (shrinks & softens with height!)
const zH=Math.max(0,this.z||0);
if (zH>1) {
const shScale=Math.max(0.45,1 - zH / 120);
ctx.fillStyle=`rgba(0,0,0,${(0.42*shScale).toFixed(2)})`;
ctx.beginPath();
ctx.ellipse(0,15,11*shScale,4.2*shScale,0,0,Math.PI*2);
ctx.fill();
}

// Airborne Khinh Công Jump Rings / Dust / Water Splash Rings
if (this._jumpRings&&this._jumpRings.length>0) {
ctx.save();
for (let i=0;i<this._jumpRings.length;i++) {
const jr=this._jumpRings[i];
const ratio=jr.life / jr.maxLife;
const rad=6 + (jr.maxR - 6)*(1 - ratio);
const rx=jr.x - this.x;
const ry=jr.y - this.y;
ctx.globalAlpha=Math.max(0,ratio*0.85);
ctx.strokeStyle=jr.color;
ctx.lineWidth=jr.isSplash?2.2 :1.8;
ctx.beginPath();
ctx.ellipse(rx,ry,rad,rad*0.48,0,0,Math.PI*2);
ctx.stroke();
}
ctx.restore();
}

// Elevate Character, Orbs, Shield & Slash cleanly by -zH with crisp squash-and-stretch!
ctx.save();
ctx.translate(0,-zH);
if (Math.abs(this.jumpSquash||0)>0.01) {
const sy=1 + this.jumpSquash;
const sx=1 - this.jumpSquash*0.55;
ctx.scale(sx,sy);
}

// Immortal Essence Orbs (Rank 6-9)
if (pRank>=6) {
ctx.save();
const orbCnt=Math.min(6,pRank - 4);
for (let oi=0;oi<orbCnt;oi++) {
const oa=rt*1.5 + (oi*Math.PI*2)/orbCnt;
const ox=Math.cos(oa)*(23 + (pRank>=9?4 :0));
const oy=-4 + Math.sin(oa)*12;
const oGrad=ctx.createRadialGradient(ox,oy,0.5,ox,oy,4.5);
oGrad.addColorStop(0,"#ffffff");
oGrad.addColorStop(0.5,hCol);
oGrad.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=oGrad;
ctx.beginPath();
ctx.arc(ox,oy,4.5,0,Math.PI*2);
ctx.fill();
}
ctx.restore();
}

// Defensive Buff Shimmering Shield Dome
for (const buff of this.activeBuffs) {
if (buff.statMods&&(buff.statMods.def>0||buff.shieldHp>0)) {
const sc=buff.visualColor||"#e0be77";
ctx.save();
const sGrad=ctx.createRadialGradient(0,-2,10,0,-2,26);
sGrad.addColorStop(0,"rgba(255,255,255,0)");
sGrad.addColorStop(0.75,"rgba(255,255,255,0.06)");
sGrad.addColorStop(1,sc);
ctx.globalAlpha=0.35 + Math.sin(rt*3)*0.1;
ctx.fillStyle=sGrad;
ctx.beginPath();
ctx.arc(0,-2,25,0,Math.PI*2);
ctx.fill();
ctx.globalAlpha=0.85;
ctx.strokeStyle=sc;
ctx.lineWidth=2.0;
ctx.beginPath();
ctx.arc(0,-2,25,0,Math.PI*2);
ctx.stroke();
ctx.restore();
break;
}
}

if ((this.virtualShield||0)>0&&this.hp>0&& !this.isDeadVisual) {
const vsRatio=Math.max(0.18,Math.min(1,(this.virtualShield||0) / Math.max(1,this.maxVirtualShield||1)));
ctx.save();
ctx.strokeStyle=(this._undyingInvulnTimer||0)>0?"#ffd700" :"#4ce6ff";
ctx.globalAlpha=0.28 + vsRatio*0.38;
ctx.lineWidth=1.8 + vsRatio*0.8;
ctx.beginPath();
ctx.ellipse(0,-4,18.5,23.5,0,0,Math.PI*2);
ctx.stroke();
ctx.restore();
}
const wp=this.walkPhase||0;
const legOffset=this.isMoving?Math.sin(wp)*3.2 :0;
const armSwing=(this.animState==="attack")? -6.5 :(legOffset*0.85);
const _pDet=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const _gMap=(global.vanCoTienDoGame&&global.vanCoTienDoGame.map)?global.vanCoTienDoGame.map :null;
const _liq=(this.isSwimming&&_gMap&&typeof _gMap.getLiquidStyle==="function")?_gMap.getLiquidStyle() :null;
const _wCol=_liq?(_liq.kind==="blood"?"rgba(145, 16, 28, 0.56)" :(_liq.kind==="lava"?"rgba(195, 58, 16, 0.56)" :(_liq.kind==="poison"?"rgba(68, 28, 92, 0.54)" :(_liq.kind==="time_river"?"rgba(105, 128, 86, 0.52)" :"rgba(24, 128, 168, 0.48)")))) :"rgba(24, 128, 168, 0.48)";
const _fCol=(_liq&&_liq.foam)||"rgba(220, 252, 255, 0.88)";
const _wf=this._waterFlyInfo;
const _isFallen=(this.hp<=0||this.isDeadVisual);
if (_isFallen) {
ctx.translate(0,8);
ctx.rotate(Math.PI*0.48);
ctx.globalAlpha=0.72;
} else if (this.isFlyingOverWater&&zH<=2) {
ctx.translate(0,-14);
}
PlayerManager.drawSkinPixelSprite(ctx,skin,{
bobY:0,
legOffset:legOffset,
armSwing:armSwing,
walkPhase:wp,
facing:this.facing,
isMoving:this.isMoving,
isSwimming:Boolean(this.isSwimming),
isFlying:Boolean(this.isFlyingOverWater),
flyStyle:(_wf&&_wf.flyStyle)||"wings",
flyColor:(_wf&&_wf.flyColor)||"#7ef7f0",
waterColor:_wCol,
waterFoam:_fCol,
allowCache:(_pDet===0)
});

// Crescent Dao-Energy Slash Arc on Attack
const _pFx=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (this.animState==="attack"&&_pFx>=1) {
const prog=Math.max(0,Math.min(1,1 - (this.attackAnimCooldown||0)/0.25));
const slashCol=this.lastCastColor||skin.weaponColor||"#e3c178";
ctx.save();
ctx.rotate(this.aimAngle);
ctx.lineCap="round";
ctx.globalAlpha=(1 - prog*0.65)*0.45;
ctx.strokeStyle=slashCol;ctx.lineWidth=9.5*(1 - prog*0.4);
ctx.beginPath();ctx.arc(4,0,24 + prog*6,-1.05,1.05);ctx.stroke();
ctx.globalAlpha=(1 - prog*0.45)*0.95;
ctx.strokeStyle=slashCol;ctx.lineWidth=4.2*(1 - prog*0.3);
ctx.beginPath();ctx.arc(6,0,25 + prog*6,-0.92,0.92);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.9;
ctx.beginPath();ctx.arc(7,0,26 + prog*6,-0.68,0.68);ctx.stroke();
ctx.restore();
}
// Close Jump Elevation Transform
ctx.restore();
if (this.hp<=0||this.isDeadVisual) {
ctx.save();
ctx.fillStyle="rgba(165,18,28,0.42)";
ctx.beginPath();ctx.ellipse(0,11,18,6.5,0,0,Math.PI*2);ctx.fill();
const sRise=((rt*18) % 24);
ctx.strokeStyle="rgba(190,245,255,0.65)";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,4 - sRise,6 + sRise*0.18,0,Math.PI*2);ctx.stroke();
ctx.restore();
}

// Translucent Live Water Ring around ankles when wading in water!
if (this.isInWater&& !this.isSwimming&&zH<=2) {
const wPulse=Math.sin(rt*4.2)*1.6;
ctx.save();
ctx.fillStyle="rgba(26,115,148,0.34)";
ctx.beginPath();
ctx.ellipse(0,12,11.5 + wPulse*0.5,4.2,0,0,Math.PI*2);
ctx.fill();
ctx.strokeStyle="rgba(190,248,255,0.72)";
ctx.lineWidth=1.4;
ctx.beginPath();
ctx.ellipse(0,12,12.5 + wPulse,4.8,0,0,Math.PI*2);
ctx.stroke();
ctx.restore();
}
const eqT=this.getEquippedTitle();
if (eqT&&eqT.name) {
ctx.font="bold 9.5px Georgia";
ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.75)";
ctx.fillText(eqT.name,1,24);
ctx.fillStyle=eqT.color||"#ffd700";
ctx.fillText(eqT.name,0,23);
}
ctx.restore();
},
toSaveData() {
return {
name:this.name,
skinId:this.skinId,
region:this.region,
origin:this.origin,
alignment:this.alignment,
fame:this.fame,
kills:this.kills,
baseMaxHp:this.baseMaxHp,
hp:this.hp,
baseAtk:this.baseAtk,
baseDef:this.baseDef,
baseSpd:this.baseSpd,
baseVision:this.baseVision,
baseMaxMental:this.baseMaxMental,
mental:this.mental,
stamina:this.stamina,
primevalStones:this.primevalStones,
meritPoints:this.meritPoints,
immortalStones:this.immortalStones,
refinementBonus:Math.max(0,Number(((this.refinementBonus||0) - (this._appliedTitleRefine||0)).toFixed(3))),
tradeDiscount:Math.max(0,Number(((this.tradeDiscount||0) - (this._appliedTitleTrade||0)).toFixed(3))),
mainPath:this.mainPath,
daoMarks:this.daoMarks,
pathAttainment:this.pathAttainment,
pathAttainmentExp:this.pathAttainmentExp,
dreamClears:this.dreamClears,
inventory:this.inventory,
unlockedTitles:Array.isArray(this.unlockedTitles)?[...this.unlockedTitles] :["so_nhap_co_do"],
equippedTitleId:this.equippedTitleId||"so_nhap_co_do",
bodyTrainLevels:{...(this.bodyTrainLevels||{hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0})}
};
},
fromSaveData(data) {
if (!data||typeof data!=="object") return;
this.reset();
const safeNum=(v,fb,min= -Infinity,max=Infinity)=>{
const n=Number(v);
return Number.isFinite(n)?Math.max(min,Math.min(max,n)) :fb;
};
const rawName=typeof data.name==="string"?data.name.replace(/[\x00-\x1F\x7F<>]/g,"").trim() :"";
this.name=rawName?rawName.slice(0,32) :"Cổ Nguyệt Phương Nguyên";
this.skinId=CHARACTER_SKINS[data.skinId]?data.skinId :"phuong_nguyen";
this.region=FIVE_REGIONS[data.region]?data.region :"nam_cuong";
this.origin=FACTION_ORIGINS[data.origin]?data.origin :"righteous_clan";
this.alignment=Math.round(safeNum(data.alignment,20,-1000,1000));
this.fame=Math.floor(safeNum(data.fame,0,0,99999999));
this.kills=Math.floor(safeNum(data.kills,0,0,99999999));
this.baseMaxHp=Math.round(safeNum(data.baseMaxHp,110,50,250000));
this.baseAtk=Math.round(safeNum(data.baseAtk,14,5,50000));
this.baseDef=Math.round(safeNum(data.baseDef,6,1,50000));
this.baseSpd=Math.round(safeNum(data.baseSpd,140,60,900));
this.baseVision=Math.round(safeNum(data.baseVision,260,120,1500));
this.baseMaxMental=Math.round(safeNum(data.baseMaxMental,100,40,100000));
this.bodyTrainLevels={hp:0,atk:0,def:0,spd:0,mental:0,balanced:0,immortal:0};
if (data.bodyTrainLevels&&typeof data.bodyTrainLevels==="object") {
for (const bk of Object.keys(this.bodyTrainLevels)) {
this.bodyTrainLevels[bk]=Math.floor(safeNum(data.bodyTrainLevels[bk],0,0,9999));
}
}
this.primevalStones=Math.floor(safeNum(data.primevalStones,60,0,999999999));
this.meritPoints=Math.floor(safeNum(data.meritPoints,100,0,999999999));
this.immortalStones=Math.floor(safeNum(data.immortalStones,0,0,999999999));
this.refinementBonus=safeNum(data.refinementBonus,0,0,0.5);
this.tradeDiscount=safeNum(data.tradeDiscount,0,0,0.5);
this.mainPath=DAO_PATHS[data.mainPath]?data.mainPath :"Quang Đạo";
if (data.pathAttainmentExp&&typeof data.pathAttainmentExp==="object") {
for (const p of Object.keys(DAO_PATHS)) {
this.pathAttainmentExp[p]=safeNum(data.pathAttainmentExp[p],0,0,99999999);
}
}
if (data.daoMarks&&typeof data.daoMarks==="object") {
if (this.isImmortalCultivator()) {
for (const p of Object.keys(DAO_PATHS)) {
this.daoMarks[p]=safeNum(data.daoMarks[p],0,0,99999999);
}
} else {
for (const [p,val] of Object.entries(data.daoMarks)) {
if (DAO_PATHS[p]) {
this.daoMarks[p]=0;
const numVal=safeNum(val,0,0,99999999);
if (!data.pathAttainmentExp&&numVal>0) {
this.pathAttainmentExp[p]=Math.max(this.pathAttainmentExp[p]||0,numVal);
}
}
}
}
}
for (const p of Object.keys(DAO_PATHS)) {
if (!this.isImmortalCultivator()) this.daoMarks[p]=0;
this._updatePathAttainmentLabel(p);
}
if (data.dreamClears&&typeof data.dreamClears==="object") {
this.dreamClears={...data.dreamClears};
}
if (Array.isArray(data.inventory)) {
this.inventory=data.inventory
.filter(s=>s&&typeof s==="object"&&typeof s.id==="string"&&ITEM_DATABASE[s.id])
.map(s=>({id:s.id,count:Math.max(1,Math.floor(safeNum(s.count,1,1,9999999)))}));
}
if (Array.isArray(data.unlockedTitles)) {
this.unlockedTitles=data.unlockedTitles.filter(x=>typeof x==="string");
if (!this.unlockedTitles.includes("so_nhap_co_do")) this.unlockedTitles.unshift("so_nhap_co_do");
}
if (typeof data.equippedTitleId==="string"&&this.unlockedTitles.includes(data.equippedTitleId)) {
this.equippedTitleId=data.equippedTitleId;
}
this.recalculateStats();
this.hp=Math.min(this.maxHp,safeNum(data.hp,this.maxHp,1,this.maxHp));
this.mental=Math.min(this.maxMental,safeNum(data.mental,this.maxMental,0,this.maxMental));
this.stamina=safeNum(data.stamina,100,0,100);
}
});
PlayerManager.CHARACTER_SKINS=CHARACTER_SKINS;
PlayerManager.FIVE_REGIONS=FIVE_REGIONS;
PlayerManager.FACTION_ORIGINS=FACTION_ORIGINS;
PlayerManager.ORIGIN_CONFIGS=FACTION_ORIGINS;
PlayerManager.DAO_PATHS=DAO_PATHS;
PlayerManager.DAO_PATH_PASSIVES=DAO_PATH_PASSIVES;
PlayerManager.ITEM_DATABASE=ITEM_DATABASE;
PlayerManager.DREAM_REALMS=DREAM_REALMS;
PlayerManager.PATH_ATTAINMENT_TIERS=PATH_ATTAINMENT_TIERS;
PlayerManager.getPathAttainmentInfo=_getPathAttainmentInfo;
})(window);

(function (global) {
"use strict";
const {MIN_ASCENSION_HUMAN_QI,VENERABLE_REQ_DAO_MARKS,VENERABLE_REQ_MYRIAD_TRIBULATIONS,APTITUDE_TIERS,TEN_EXTREME_PHYSIQUES,MORTAL_SUBSTAGES,MORTAL_RANKS,IMMORTAL_RANKS,BLESSED_LAND_GRADES,RITUAL_STEPS_DATA}=global.VanCoApertureData;
Object.assign(global.ApertureSystem.prototype,{
getTotalImmortalEssenceInRank6() {
return (
this.immortalEssence[6]*1 +
this.immortalEssence[7]*100 +
this.immortalEssence[8]*10000 +
this.immortalEssence[9]*1000000
);
},
getRealmDisplayName() {
if (!this.isAwakened) return "Phàm Nhân (Chưa Khai Khiếu)";
if (this.isPseudoVenerable()) {
return "Á Tiên Tôn (Bát Chuyển Cực Hạn)";
}
const sName=MORTAL_SUBSTAGES[this.subStage]?MORTAL_SUBSTAGES[this.subStage].name :"Sơ Giai";
if (this.isImmortal) {
const rankCfg=IMMORTAL_RANKS[this.rank]||IMMORTAL_RANKS[6];
const daoLordTag=(this.rank>=9&&this.daoLordPath)?` — 👑 ${this.daoLordPath} Đạo Chủ` :"";
return `${rankCfg.name} ${sName} (${rankCfg.titleSuffix})${daoLordTag}`;
}
const rName=MORTAL_RANKS[this.rank]?MORTAL_RANKS[this.rank].name :"Nhất Chuyển";
return `${rName} ${sName}`;
},
getApertureWallName() {
if (!this.isAwakened) return "Chưa mở khiếu";
if (this.isImmortal) return this.immortalAperture.gradeName;
return MORTAL_SUBSTAGES[this.subStage]?MORTAL_SUBSTAGES[this.subStage].wallName :"Khinh Mạc";
},
getEssenceQualityName() {
if (!this.isAwakened) return "Không có";
if (this.isImmortal) return IMMORTAL_RANKS[this.rank].essenceName;
return MORTAL_RANKS[this.rank].essenceName;
},
getEssenceCssClass() {
if (this.isImmortal) return IMMORTAL_RANKS[this.rank].cssClass;
return MORTAL_RANKS[this.rank].cssClass;
},
renderRitualCanvas(ctx) {
if (!ctx) return;
const w=ctx.canvas.width;
const h=ctx.canvas.height;
const step=this.ritualState.currentStep||1;
const t=this.ritualState.animTick||0;
const cx=w / 2;
const cy=h / 2;
const bgGrad=ctx.createRadialGradient(cx,cy,12,cx,cy,w*0.72);
bgGrad.addColorStop(0,step>=4?"#162d38" :"#112233");
bgGrad.addColorStop(1,"#05070a");
ctx.fillStyle=bgGrad;
ctx.fillRect(0,0,w,h);
if (step<=3) {
const riverGrad=ctx.createLinearGradient(0,h*0.55,0,h);
riverGrad.addColorStop(0,"rgba(56, 201, 146, 0.28)");
riverGrad.addColorStop(1,"rgba(12, 46, 56, 0.75)");
ctx.fillStyle=riverGrad;
ctx.fillRect(0,h*0.56,w,h*0.44);
ctx.strokeStyle="rgba(126, 247, 240, 0.25)";
ctx.lineWidth=1.5;
for (let row=0;row<3;row++) {
ctx.beginPath();
const baseY=h*(0.64 + row*0.12);
for (let x=0;x<=w;x +=14) {
const y=baseY + Math.sin(x*0.04 + t*2.5 + row)*3;
if (x===0) ctx.moveTo(x,y);
else ctx.lineTo(x,y);
}
ctx.stroke();
}
const personY=step===1?h*0.42 :h*0.52;
ctx.save();
ctx.fillStyle="rgba(226, 191, 117, 0.22)";
ctx.beginPath();
ctx.arc(cx,personY + 8,22 + Math.sin(t*3)*3,0,Math.PI*2);
ctx.fill();
ctx.fillStyle="#18202c";
ctx.fillRect(cx - 9,personY - 4,18,30);
ctx.fillStyle="#e0be77";
ctx.fillRect(cx - 9,personY + 7,18,3);
ctx.fillStyle="#edd2b5";
ctx.beginPath();
ctx.arc(cx,personY - 12,8,0,Math.PI*2);
ctx.fill();
ctx.restore();
for (const p of this.ritualState.particles) {
if (step===3) {
const dx=cx - p.x;
const dy=(personY + 8) - p.y;
p.x +=dx*0.025 + p.vx;
p.y +=dy*0.025 + p.vy*0.4;
if (Math.hypot(dx,dy)<8) {
p.x=Math.random()*w;
p.y=h - 8;
}
} else {
p.x +=p.vx;
p.y +=p.vy;
if (p.y<10) p.y=h - 10;
if (p.x<0) p.x=w;
if (p.x>w) p.x=0;
}
ctx.beginPath();
ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
ctx.fillStyle=`rgba(255, 223, 128, ${p.alpha})`;
ctx.fill();
}
} else {
const radius=72;
ctx.save();
ctx.beginPath();
ctx.arc(cx,cy,radius + 12 + Math.sin(t*4)*3,0,Math.PI*2);
ctx.strokeStyle=this.ritualState.rolledAptitude?.physique
?"rgba(255, 82, 82, 0.45)"
:"rgba(56, 201, 146, 0.38)";
ctx.lineWidth=3;
ctx.stroke();
ctx.restore();
ctx.save();
ctx.beginPath();
ctx.arc(cx,cy,radius,0,Math.PI*2);
ctx.clip();
ctx.fillStyle="#080c12";
ctx.fillRect(cx - radius,cy - radius,radius*2,radius*2);
const targetPct=this.ritualState.rolledAptitude
?this.ritualState.rolledAptitude.maxSeaPercent / 100
:0.5;
const fillRatio=step===4?targetPct*0.35 :(step===5?targetPct*0.72 :targetPct);
const seaHeight=radius*2*fillRatio;
const seaTopY=cy + radius - seaHeight;
const seaGrad=ctx.createLinearGradient(0,seaTopY,0,cy + radius);
seaGrad.addColorStop(0,"#38c992");
seaGrad.addColorStop(1,"#0d3b2a");
ctx.fillStyle=seaGrad;
ctx.beginPath();
ctx.moveTo(cx - radius,cy + radius);
for (let x= -radius;x<=radius;x +=8) {
const yWave=seaTopY + Math.sin(x*0.06 + t*3.2)*3.5;
ctx.lineTo(cx + x,yWave);
}
ctx.lineTo(cx + radius,cy + radius);
ctx.closePath();
ctx.fill();
if (step>=6) {
const orbY=cy - 16 + Math.sin(t*3)*4;
ctx.beginPath();
ctx.arc(cx,orbY,10,0,Math.PI*2);
ctx.fillStyle="#ffd700";
ctx.fill();
ctx.strokeStyle="#ffffff";
ctx.lineWidth=1.5;
ctx.stroke();
}
ctx.restore();
ctx.beginPath();
ctx.arc(cx,cy,radius,0,Math.PI*2);
ctx.lineWidth=4;
ctx.strokeStyle=this.ritualState.rolledAptitude?.physique?"#ff5c5c" :"#e3c178";
ctx.stroke();
if (step>=6&&this.ritualState.rolledAptitude) {
ctx.fillStyle="#ffd700";
ctx.font="bold 12px Georgia";
ctx.textAlign="center";
ctx.fillText(
`${this.ritualState.rolledAptitude.maxSeaPercent}% Biển Nguyên`,
cx,
cy + radius + 16
);
}
}
},
renderApertureCanvas(ctx) {
if (!ctx) return;
const w=ctx.canvas.width;
const h=ctx.canvas.height;
const cx=w / 2;
const cy=h / 2;
const r=Math.min(w,h)*0.40;
const t=performance.now()*0.002;
ctx.clearRect(0,0,w,h);
ctx.fillStyle="#06080b";
ctx.fillRect(0,0,w,h);
if (!this.isAwakened) {
ctx.fillStyle="#968f83";
ctx.font="13px Georgia";
ctx.textAlign="center";
ctx.fillText("Chưa Khai Khiếu",cx,cy);
return;
}
ctx.save();
ctx.beginPath();
ctx.arc(cx,cy,r,0,Math.PI*2);
ctx.clip();
ctx.fillStyle=this.isImmortal?"#10212b" :"#090d14";
ctx.fillRect(cx - r,cy - r,r*2,r*2);
if (!this.isImmortal) {
const pct=Math.max(0,Math.min(100,this.currentEssence)) / 100;
const seaH=r*2*pct;
const topY=cy + r - seaH;
const rankCfg=MORTAL_RANKS[this.rank]||MORTAL_RANKS[1];
const grad=ctx.createLinearGradient(0,topY,0,cy + r);
grad.addColorStop(0,rankCfg.colorSecondary);
grad.addColorStop(1,rankCfg.colorPrimary);
ctx.fillStyle=grad;
ctx.beginPath();
ctx.moveTo(cx - r,cy + r);
for (let x= -r;x<=r;x +=8) {
const yWave=topY + Math.sin(x*0.06 + t*2.2)*3.5;
ctx.lineTo(cx + x,yWave);
}
ctx.lineTo(cx + r,cy + r);
ctx.closePath();
ctx.fill();
const capY=cy + r - (r*2*(this.aptitude.maxSeaPercent / 100));
ctx.strokeStyle="rgba(224, 190, 119, 0.55)";
ctx.setLineDash([4,4]);
ctx.beginPath();
ctx.moveTo(cx - r,capY);
ctx.lineTo(cx + r,capY);
ctx.stroke();
ctx.setLineDash([]);
} else {
ctx.fillStyle="#1f4732";
ctx.fillRect(cx - r,cy + 10,r*2,r);
ctx.fillStyle=IMMORTAL_RANKS[this.rank]?.colorPrimary||"#4cd964";
ctx.beginPath();
ctx.arc(cx,cy - 18,14,0,Math.PI*2);
ctx.fill();
}
const guY=cy - 12 + Math.sin(t*2.5)*5;
ctx.beginPath();
ctx.arc(cx,guY,9,0,Math.PI*2);
ctx.fillStyle="#e0be77";
ctx.fill();
ctx.restore();
ctx.beginPath();
ctx.arc(cx,cy,r,0,Math.PI*2);
ctx.lineWidth=3 + this.subStage*1.2;
ctx.strokeStyle=this.wallPressure>80?"#e05252" :"#b89758";
ctx.stroke();
},
renderImmortalApertureMap(ctx) {
if (!ctx) return;
const w=ctx.canvas.width;
const h=ctx.canvas.height;
ctx.fillStyle="#080b10";
ctx.fillRect(0,0,w,h);
if (!this.isImmortal|| !this.immortalAperture.active) {
ctx.fillStyle="#e0be77";
ctx.font="bold 13px Georgia";
ctx.textAlign="center";
ctx.fillText("CHƯA MỞ TIÊN KHIẾU (CẦN ĐẠT NGŨ CHUYỂN ĐỈNH PHONG)",w / 2,h / 2 - 10);
ctx.fillStyle="#968f83";
ctx.font="12px Georgia";
ctx.fillText(
`Hiện tại: ${this.getRealmDisplayName()} | Nhân Khí: ${Math.floor(this.humanQi)}/${MIN_ASCENSION_HUMAN_QI}`,
w / 2,
h / 2 + 14
);
return;
}
const ap=this.immortalAperture;
const passed=ap.subStageTribulationsPassed||0;
const req=ap.subStageTribulationsRequired||this.getManualTribulationRequirements().tribulationsNeededForNextStage;
const grad=ctx.createRadialGradient(w / 2,h / 2,20,w / 2,h / 2,w*0.55);
grad.addColorStop(0,"#163026");
grad.addColorStop(1,"#091217");
ctx.fillStyle=grad;
ctx.fillRect(8,8,w - 16,h - 16);
ctx.strokeStyle="#b89758";
ctx.lineWidth=1.5;
ctx.strokeRect(8,8,w - 16,h - 16);
const nodes=ap.environmentNodes||[];
nodes.forEach((node,idx)=>{
const nx=node.normX?node.normX*w :(40 + (idx % 5)*58);
const ny=node.normY?node.normY*h :(idx<5?h*0.58 :h*0.82);
ctx.beginPath();
ctx.arc(nx,ny,9,0,Math.PI*2);
ctx.fillStyle=node.color||"#4cd964";
ctx.fill();
ctx.strokeStyle="#000";
ctx.stroke();
ctx.fillStyle="#e6dfd5";
ctx.font="10px Georgia";
ctx.textAlign="center";
ctx.fillText(node.name,nx,ny + 18);
});
ctx.fillStyle="rgba(8, 12, 18, 0.90)";
ctx.fillRect(14,12,w - 28,54);
ctx.strokeStyle="#5e4f38";
ctx.strokeRect(14,12,w - 28,54);
ctx.fillStyle="#e0be77";
ctx.font="bold 12px Georgia";
ctx.textAlign="left";
ctx.fillText(`${ap.gradeName} (${ap.spaceAcres} mẫu) — ${this.getRealmDisplayName()}`,22,29);
ctx.fillStyle="#5cc995";
ctx.font="11px Georgia";
const subLineText=this.isPseudoVenerable()
?`Vạn Kiếp Thành Tôn: ${ap.myriadTribulationsPassed||0}/3 | Phong Tỏa Thiên Đạo: ${this.daoBlockadeBroken?"Đã Phá" :"Chưa Phá"}`
:(this.rank>=9&&this.daoLordPath
?`👑 Đạo Chủ ${this.daoLordPath} | Đạo Ngân Tự Nhiên: ${(this.naturalDaoMarksRefined||0).toLocaleString("vi-VN")}`
:`Tiến độ Tiểu Cảnh Giới: ${passed}/${req} Tai Kiếp | Tổng đã độ: ${ap.heavenlyTribulationsPassed} Kiếp`);
ctx.fillText(subLineText,22,48);
},
toSaveData() {
return {
isAwakened:this.isAwakened,
isImmortal:this.isImmortal,
aptitude:this.aptitude,
rank:this.rank,
subStage:this.subStage,
currentEssence:this.currentEssence,
wallProgress:this.wallProgress,
maxWallProgress:this.maxWallProgress,
wallPressure:this.wallPressure,
wallIntegrity:this.wallIntegrity,
hasExploded:this.hasExploded,
tenExtremeSealed:this.tenExtremeSealed,
pressureFreezeTimer:this.pressureFreezeTimer,
daoBlockadeBroken:this.daoBlockadeBroken,
daoLordPath:this.daoLordPath,
naturalDaoMarksRefined:this.naturalDaoMarksRefined,
lastNaturalDaoRefineAt:this.lastNaturalDaoRefineAt||0,
vitalGuId:this.vitalGuId,
vitalGuName:this.vitalGuName,
humanQi:this.humanQi,
immortalEssence:this.immortalEssence,
immortalAperture:this.immortalAperture,
ascensionState:this.ascensionState
};
},
fromSaveData(data) {
if (!data||typeof data!=="object") return;
this.reset();
const safeNum=(v,fb,min= -Infinity,max=Infinity)=>{
const n=Number(v);
return Number.isFinite(n)?Math.max(min,Math.min(max,n)) :fb;
};
this.isAwakened=Boolean(data.isAwakened);
this.rank=Math.floor(safeNum(data.rank,1,1,9));
this.isImmortal=Boolean(data.isImmortal||this.rank>=6);
if (data.aptitude&&typeof data.aptitude==="object") {
this.aptitude={
...this.aptitude,
...data.aptitude,
maxSeaPercent:Math.round(safeNum(data.aptitude.maxSeaPercent,this.aptitude.maxSeaPercent||72,20,100)),
baseRegen:safeNum(data.aptitude.baseRegen,this.aptitude.baseRegen||1.5,0.2,20),
cultivateMult:safeNum(data.aptitude.cultivateMult,this.aptitude.cultivateMult||1.2,0.4,10)
};
}
const maxSub=(this.isImmortal&&this.rank===8)?4 :3;
this.subStage=Math.floor(safeNum(data.subStage,0,0,maxSub));
this.currentEssence=safeNum(data.currentEssence,this.aptitude.maxSeaPercent,0,this.aptitude.maxSeaPercent);
this.wallProgress=safeNum(data.wallProgress,0,0,99999999);
if (!this.isImmortal) {
const rankCfg=MORTAL_RANKS[this.rank]||MORTAL_RANKS[1];
const subCfg=MORTAL_SUBSTAGES[this.subStage]||MORTAL_SUBSTAGES[0];
this.maxWallProgress=Math.round(rankCfg.baseWallReq*subCfg.statMult);
} else {
this.maxWallProgress=safeNum(data.maxWallProgress,8,1,99999999);
}
this.wallPressure=safeNum(data.wallPressure,5,0,100);
this.wallIntegrity=safeNum(data.wallIntegrity,100,0,100);
this.hasExploded=Boolean(data.hasExploded);
this.tenExtremeSealed=Boolean(data.tenExtremeSealed);
this.pressureFreezeTimer=safeNum(data.pressureFreezeTimer,0,0,36000);
this.daoBlockadeBroken=Boolean(data.daoBlockadeBroken||this.rank>=9);
this.daoLordPath=data.daoLordPath||(this.isImmortal&&this.rank>=9?"Trí Đạo" :null);
this.naturalDaoMarksRefined=Math.floor(safeNum(data.naturalDaoMarksRefined,this.isImmortal&&this.rank>=9?15000 :0,0,400000));
this.lastNaturalDaoRefineAt=Math.floor(safeNum(data.lastNaturalDaoRefineAt,0,0,9999999999999));
if (typeof data.vitalGuId==="string"&&data.vitalGuId) this.vitalGuId=data.vitalGuId;
if (typeof data.vitalGuName==="string"&&data.vitalGuName) this.vitalGuName=data.vitalGuName;
this.humanQi=safeNum(data.humanQi,20,0,99999999);
if (data.immortalEssence&&typeof data.immortalEssence==="object") {
for (const rKey of ["6","7","8","9"]) {
const rawVal=data.immortalEssence[rKey]!==undefined?data.immortalEssence[rKey] :data.immortalEssence[Number(rKey)];
this.immortalEssence[rKey]=safeNum(rawVal,0,0,9999999);
}
}
if (data.immortalAperture&&typeof data.immortalAperture==="object") {
const defaultRes={...this.immortalAperture.resources};
const defaultLiv={...this.immortalAperture.livingBeings};
this.immortalAperture={
...this.immortalAperture,
...data.immortalAperture,
resources:(data.immortalAperture.resources&&typeof data.immortalAperture.resources==="object")
?{...defaultRes,...data.immortalAperture.resources}
:defaultRes,
livingBeings:(data.immortalAperture.livingBeings&&typeof data.immortalAperture.livingBeings==="object")
?{...defaultLiv,...data.immortalAperture.livingBeings}
:defaultLiv,
environmentNodes:Array.isArray(data.immortalAperture.environmentNodes)
?data.immortalAperture.environmentNodes
:this.immortalAperture.environmentNodes
};
this.immortalAperture.subStageTribulationsPassed=Math.floor(safeNum(this.immortalAperture.subStageTribulationsPassed,0,0,9999));
this.immortalAperture.subStageTribulationsRequired=this.getManualTribulationRequirements().tribulationsNeededForNextStage;
if (this.isImmortal) {
this.maxWallProgress=this.immortalAperture.subStageTribulationsRequired;
}
}
if (data.ascensionState&&typeof data.ascensionState==="object") {
this.ascensionState={...this.ascensionState,...data.ascensionState};
}
this.syncImmortalLandTitle();
}
});

})(window);

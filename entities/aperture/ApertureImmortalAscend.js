(function (global) {
"use strict";
const {MIN_ASCENSION_HUMAN_QI,VENERABLE_REQ_DAO_MARKS,VENERABLE_REQ_MYRIAD_TRIBULATIONS,APTITUDE_TIERS,TEN_EXTREME_PHYSIQUES,MORTAL_SUBSTAGES,MORTAL_RANKS,IMMORTAL_RANKS,BLESSED_LAND_GRADES,RITUAL_STEPS_DATA}=global.VanCoApertureData;
Object.assign(global.ApertureSystem.prototype,{
isGrottoHeaven() {
return Boolean(this.isImmortal&&(this.rank||1)>=8);
},
getImmortalLandTypeName() {
return this.isGrottoHeaven()?"Động Thiên" :"Phúc Địa";
},
getImmortalLandIcon() {
return this.isGrottoHeaven()?"🌌" :"🏡";
},
getSpiritEntityName() {
return this.isGrottoHeaven()?"Thiên Linh" :"Địa Linh";
},
syncImmortalLandTitle() {
if (!this.isImmortal|| !this.immortalAperture) return;
const cur=String(this.immortalAperture.gradeName||"").trim();
if (this.rank>=9) {
if (!cur||cur.includes("Phúc Địa")||cur==="Chưa Khai Tiên Khiếu") {
this.immortalAperture.gradeName="Chí Tôn Động Thiên Cửu Chuyển";
}
} else if (this.rank===8) {
if (typeof this.isPseudoVenerable==="function"&&this.isPseudoVenerable()) {
this.immortalAperture.gradeName="Thái Cổ Động Thiên (Á Tiên Tôn)";
} else if (!cur||cur==="Chưa Khai Tiên Khiếu"|| /cửu chuyển|chí tôn/i.test(cur)) {
this.immortalAperture.gradeName="Thái Cổ Động Thiên";
} else if (cur.includes("Phúc Địa")) {
this.immortalAperture.gradeName=cur.replace(/Phúc Địa/g,"Động Thiên");
} else if (!cur.includes("Động Thiên")) {
this.immortalAperture.gradeName=`${cur} Động Thiên`;
}
}
},
isPseudoVenerable() {
return Boolean(this.isImmortal&&this.rank===8&&this.subStage===4);
},
getVenerableReadiness(player,game) {
const mainPath=(player&&player.mainPath)?player.mainPath :"Lực Đạo";
const mainMarks=(player&&player.daoMarks&&player.daoMarks[mainPath])?Math.floor(player.daoMarks[mainPath]) :0;
const myriadPassed=(this.immortalAperture&&this.immortalAperture.myriadTribulationsPassed)?this.immortalAperture.myriadTribulationsPassed :0;
const fateDestroyed=game&&typeof game.getStageClearCount==="function"
?game.getStageClearCount("stage_24")>0
:false;
const isPseudo=this.isPseudoVenerable();
const hasDaoMarks=mainMarks>=VENERABLE_REQ_DAO_MARKS;
const hasBlockade=Boolean(this.daoBlockadeBroken);
const hasMyriad=myriadPassed>=VENERABLE_REQ_MYRIAD_TRIBULATIONS;
return {
isPseudoVenerable:isPseudo,
isAlreadyVenerable:this.isImmortal&&this.rank>=9,
mainPath:mainPath,
mainMarks:mainMarks,
reqMarks:VENERABLE_REQ_DAO_MARKS,
hasDaoMarks:hasDaoMarks,
fateDestroyed:fateDestroyed,
hasBlockade:hasBlockade,
myriadPassed:myriadPassed,
reqMyriad:VENERABLE_REQ_MYRIAD_TRIBULATIONS,
hasMyriad:hasMyriad,
canBreakBlockade:isPseudo&& !hasBlockade&&fateDestroyed,
canAscendVenerable:isPseudo&&hasDaoMarks&&hasBlockade&&hasMyriad
};
},
attemptBreakDaoBlockade(player,game) {
if (!this.isPseudoVenerable()) {
return {success:false,message:"Chỉ cường giả đạt cảnh giới 【Á Tiên Tôn】 mới đủ tư cách xung kích Phong Tỏa Thiên Đạo!"};
}
if (this.daoBlockadeBroken) {
return {success:false,message:"Ngươi đã đột phá Phong Tỏa Thiên Đạo rồi!"};
}
const fateDestroyed=game&&typeof game.getStageClearCount==="function"
?game.getStageClearCount("stage_24")>0
:false;
if (!fateDestroyed) {
return {
success:false,
message:"Túc Mệnh Cổ tại Thiên Đình vẫn còn tồn tại! Hãy vượt qua 【Ải 8-3: Thiên Đình Trung Châu — Túc Mệnh Đại Chiến】 để phá hủy Túc Mệnh Cổ trước khi đột phá Phong Tỏa Thiên Đạo!"
};
}
const essenceReq=60;
const qiReq=250;
const mentalReq=160;
const curEss=this.immortalEssence[8]||0;
if (curEss<essenceReq) {
return {success:false,message:`Không đủ Bạch Lệ Tiên Nguyên (Cần ${essenceReq} viên, hiện có ${curEss.toFixed(1)} viên)!`};
}
if (this.humanQi<qiReq) {
return {success:false,message:`Nhân Khí chưa đủ hùng hậu để phá vỡ xiềng xích Thiên Đạo (Cần ${qiReq}, hiện có ${Math.floor(this.humanQi)})!`};
}
if (player&&player.mental<mentalReq) {
return {success:false,message:`Tinh Thần Lực không đủ (${Math.floor(player.mental)}/${mentalReq})!`};
}
if (player&&player.hp<Math.round(player.maxHp*0.65)) {
return {success:false,message:"Sinh Mệnh phải đạt trên 65% mới chịu nổi phản phệ của Thiên Đạo!"};
}
this.immortalEssence[8]=Math.max(0,curEss - essenceReq);
this.humanQi=Math.max(0,this.humanQi - qiReq);
if (player) {
player.mental=Math.max(0,player.mental - mentalReq);
player.hp=Math.max(1,player.hp - Math.round(player.maxHp*0.55));
}
this.daoBlockadeBroken=true;
return {
success:true,
message:"🌌 OANH!! Đạo ngân bản mệnh va chạm trực diện với ý chí trời đất — NGƯƠI ĐÃ ĐỘT PHÁ THÀNH CÔNG PHONG TỎA THIÊN ĐẠO! Con đường chứng đạo Cửu Chuyển Tôn Giả đã mở toang!"
};
},
enforceVenerableQualification(player,opts={}) {
if (!this.isImmortal||this.rank<9) return {demoted:false};
const reqMarks=VENERABLE_REQ_DAO_MARKS||300000;
const reqMyriad=VENERABLE_REQ_MYRIAD_TRIBULATIONS||3;
const mainPath=(player&&player.mainPath)?player.mainPath :(this.daoLordPath||"Quang Đạo");
const mainMarks=(player&&player.daoMarks&&player.daoMarks[mainPath])?Math.floor(player.daoMarks[mainPath]) :0;
const myriadPassed=Math.max(0,Math.floor((this.immortalAperture&&this.immortalAperture.myriadTribulationsPassed)||0));
const hasDaoMarks=mainMarks>=reqMarks;
const hasMyriad=myriadPassed>=reqMyriad;
if (hasDaoMarks&&hasMyriad) return {demoted:false};

this.rank=8;
this.subStage=4;
if (opts&&opts.rawDaoBlockadeBroken!==undefined) {
this.daoBlockadeBroken=Boolean(opts.rawDaoBlockadeBroken);
}
this.daoLordPath=null;
this.naturalDaoMarksRefined=0;
if (this.immortalAperture) {
this.immortalAperture.subStageTribulationsRequired=reqMyriad;
this.immortalAperture.gradeName="Thái Cổ Động Thiên (Á Tiên Tôn)";
}
this.maxWallProgress=reqMyriad;
this.wallProgress=Math.min(reqMyriad,myriadPassed);
if (this.immortalEssence) {
const ess8=Number(this.immortalEssence[8]||this.immortalEssence["8"]||0);
const ess9=Number(this.immortalEssence[9]||this.immortalEssence["9"]||0);
if (ess8<20&&ess9>0) {
this.immortalEssence[8]=20;
}
}
this.syncImmortalLandTitle();
if (player&&typeof player.name==="string"&& /cửu chuyển/i.test(player.name)) {
player.name=player.name.replace(/Cửu Chuyển/gi,"Á Tiên Tôn");
}
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
}
const reasons=[];
if (!hasDaoMarks) reasons.push(`Đạo Ngân ${mainPath}: ${mainMarks.toLocaleString("vi-VN")}/${reqMarks.toLocaleString("vi-VN")}`);
if (!hasMyriad) reasons.push(`Vạn Kiếp: ${myriadPassed}/${reqMyriad} lần`);
const message=`⚖️ [THIÊN ĐẠO CHỈNH CẢNH] File lưu Cửu Chuyển Tôn Giả chưa đủ điều kiện chứng đạo Thành Tôn (${reasons.join(" • ")}) — đã tự động điều chỉnh xuống 【Á Tiên Tôn (Bát Chuyển Cực Hạn)】! Hãy tích đủ 30 vạn Đạo Ngân & 3 lần Vạn Kiếp để chứng đạo Cửu Chuyển.`;
return {
demoted:true,
checkPath:mainPath,
bestMarks:mainMarks,
reqMarks,
myriadPassed,
reqMyriad,
reasons,
message
};
},
attemptAscendToVenerable(player,game) {
const check=this.getVenerableReadiness(player,game);
if (check.isAlreadyVenerable) {
return {success:false,message:"Ngươi đã là Cửu Chuyển Tôn Giả đứng trên đỉnh thiên địa!"};
}
if (!check.isPseudoVenerable) {
return {success:false,message:"Cần đột phá lên cảnh giới 【Á Tiên Tôn】 trước khi chứng đạo Thành Tôn!"};
}
if (!check.hasDaoMarks) {
return {
success:false,
message:`Chưa đủ 30 Vạn Đạo Ngân! Lưu phái 【${check.mainPath}】 hiện mới đạt ${check.mainMarks.toLocaleString("vi-VN")} / 300.000 Đạo Ngân.`
};
}
if (!check.hasBlockade) {
return {
success:false,
message:"Chưa Đột Phá Phong Tỏa Thiên Đạo! Hãy hoàn thành Ải 8-3 (phá Túc Mệnh Cổ) rồi bấm nút 'Xung Kích Đột Phá Phong Tỏa Thiên Đạo'."
};
}
if (!check.hasMyriad) {
return {
success:false,
message:`Chưa vượt qua đủ 3 lần Vạn Kiếp! Hiện mới độ qua ${check.myriadPassed} / 3 lần Vạn Kiếp.`
};
}
this.rank=9;
this.subStage=0;
this.daoLordPath=check.mainPath;
this.naturalDaoMarksRefined=15000;
this.lastNaturalDaoRefineAt=0;
this.immortalAperture.gradeName="Chí Tôn Tiên Khiếu Động Thiên";
this.immortalAperture.spaceAcres +=25000;
this.immortalAperture.subStageTribulationsPassed=0;
this.immortalAperture.subStageTribulationsRequired=this.getManualTribulationRequirements().tribulationsNeededForNextStage;
this.wallProgress=0;
this.maxWallProgress=this.immortalAperture.subStageTribulationsRequired;
this.immortalEssence[9]=Math.max(15,(this.immortalEssence[9]||0) + 15);
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
player.hp=player.maxHp;
player.mental=player.maxMental;
}
return {
success:true,
daoLordPath:this.daoLordPath,
message:`👑 [CHỨNG ĐẠO THÀNH TÔN — ĐỘC BÁ VẠN CỔ] Ngũ Vực chấn động, Lưỡng Thiên rung chuyển! Ngươi chính thức tấn thăng 【Cửu Chuyển Tôn Giả】, trở thành 【${this.daoLordPath} ĐẠO CHỦ】 (khởi đầu luyện hóa 15.000 Đạo Ngân tự nhiên, +15 viên Hoàng Hạnh Tiên Nguyên, giảm 15% tiêu hao Tiên Nguyên & tăng cường cổ thuật ${this.daoLordPath})!`
};
},
getNaturalDaoRefineCooldownRemaining() {
const last=Number(this.lastNaturalDaoRefineAt)||0;
if (last<=0) return 0;
const remMs=30000 - (Date.now() - last);
return remMs>0?Math.ceil(remMs / 1000) :0;
},
getNaturalDaoRefineConfig(player) {
const RC=global.VanCoRealmCaps;
const caps=(RC&&typeof RC.getCaps==="function")?RC.getCaps(this) :null;
const sub=Math.max(0,Math.min(3,Math.floor(Number(this.subStage)||0)));
const cap=(caps&&caps.naturalDaoMarksCap>0)?caps.naturalDaoMarksCap :([80000,160000,280000,400000][sub]||80000);
const current=Math.max(0,Math.floor(Number(this.naturalDaoMarksRefined)||0));
const atCap=current>=cap;
const nextCapInfo=(RC&&typeof RC.getNextUnlockForCap==="function")?RC.getNextUnlockForCap(this,"naturalDaoMarksCap",current) :null;
const tier=Math.max(0,Math.floor(current / 20000));
const essCost=24 + tier*6;
const immStoneCost=12 + tier*4;
const humanQiCost=80 + tier*25;
const maxM=(player&&Number(player.maxMental))?Number(player.maxMental) :800;
const mentalCost=Math.max(220,Math.round(maxM*0.25));
const natGain=atCap?0 :Math.min(4000,Math.max(0,cap - current));
const ownGain=natGain>0?Math.max(100,Math.round(800*(natGain / 4000))) :0;
const cooldownRem=this.getNaturalDaoRefineCooldownRemaining();
return {cap,current,atCap,nextCapInfo,tier,essCost,immStoneCost,humanQiCost,mentalCost,natGain,ownGain,cooldownRem};
},
refineNaturalDaoMarks(player) {
if (!this.isImmortal||this.rank<9|| !this.daoLordPath) {
return {success:false,message:"Chỉ Cửu Chuyển Tôn Giả đã trở thành Đạo Chủ mới có thể Luyện Hóa Đạo Ngân Tự Nhiên!"};
}
const cfg=this.getNaturalDaoRefineConfig(player);
if (cfg.cooldownRem>0) {
return {success:false,message:`⏳ Thiên Địa Đạo Ngân đang chấn động ổn định lại — chờ ${cfg.cooldownRem}s mới có thể tiếp tục luyện hóa!`};
}
if (cfg.atCap||cfg.natGain<=0) {
const nextNote=cfg.nextCapInfo
?` Hãy độ Tai Kiếp đột phá lên 【${cfg.nextCapInfo.realmLabel}】 để mở rộng trần lên ${cfg.nextCapInfo.nextCap.toLocaleString("vi-VN")}!`
:" Đã đạt cực hạn Đạo Chủ Cửu Chuyển Đỉnh Phong!";
return {success:false,message:`🔒 Đạo Ngân Tự Nhiên đã đạt trần cảnh giới hiện tại (${cfg.current.toLocaleString("vi-VN")}/${cfg.cap.toLocaleString("vi-VN")})!${nextNote}`};
}
const curEss=this.immortalEssence[9]||0;
if (curEss<cfg.essCost) {
return {success:false,message:`Thiếu Hoàng Hạnh Tiên Nguyên (Cần ${cfg.essCost} viên, hiện có ${curEss.toFixed(1)} viên)!`};
}
if (player&&(player.immortalStones||0)<cfg.immStoneCost) {
return {success:false,message:`Thiếu Tiên Nguyên Thạch làm môi giới dẫn đạo (Cần 🌟 ${cfg.immStoneCost}, hiện có ${player.immortalStones||0})!`};
}
if ((this.humanQi||0)<cfg.humanQiCost) {
return {success:false,message:`Thiếu Nhân Khí để áp chế phản phệ Thiên Đạo (Cần ☯ ${cfg.humanQiCost}, hiện có ${Math.floor(this.humanQi||0)})!`};
}
if (player&&player.mental<cfg.mentalCost) {
return {success:false,message:`Thiếu Tinh Thần Lực (Cần ${cfg.mentalCost.toLocaleString("vi-VN")}🧠, hiện có ${Math.floor(player.mental||0).toLocaleString("vi-VN")}🧠)!`};
}
// Deduct all 4 resources atomically
this.immortalEssence[9]=Math.max(0,Number((curEss - cfg.essCost).toFixed(4)));
this.humanQi=Math.max(0,this.humanQi - cfg.humanQiCost);
if (player) {
player.removeItem("immortal_stone",cfg.immStoneCost);
player.mental=Math.max(0,player.mental - cfg.mentalCost);
player.addDaoMarks(this.daoLordPath,cfg.ownGain);
}
this.naturalDaoMarksRefined=Math.min(cfg.cap,cfg.current + cfg.natGain);
this.lastNaturalDaoRefineAt=Date.now();
if (player&&typeof player.recalculateStats==="function") {
player.recalculateStats();
}
return {
success:true,
message:`👑 [${this.daoLordPath} Đạo Chủ] Tiêu hao ${cfg.essCost} Hoàng Hạnh • 🌟${cfg.immStoneCost} • ☯${cfg.humanQiCost} • ${cfg.mentalCost}🧠 → Luyện hóa +${cfg.natGain.toLocaleString("vi-VN")} Đạo Ngân Tự Nhiên (${this.naturalDaoMarksRefined.toLocaleString("vi-VN")}/${cfg.cap.toLocaleString("vi-VN")}) & +${cfg.ownGain.toLocaleString("vi-VN")} Đạo Ngân bản thân! (Hồi 30s)`
};
},
getAscensionReadiness() {
const minHumanQi=MIN_ASCENSION_HUMAN_QI;
const isPeakRank5=this.rank>=5&&this.subStage>=3;
const isWallFull=this.wallProgress>=this.maxWallProgress;
const hasEnoughQi=this.humanQi>=minHumanQi;
return {
canAscend:!this.isImmortal&&isPeakRank5&&isWallFull&&hasEnoughQi,
isPeakRank5:isPeakRank5,
isWallFull:isWallFull,
hasEnoughQi:hasEnoughQi,
minHumanQi:minHumanQi,
currentHumanQi:Math.floor(this.humanQi),
wallProgress:Math.floor(this.wallProgress),
maxWallProgress:this.maxWallProgress
};
},
startImmortalAscension(environmentQi={heaven:150,earth:150}) {
if (this.isImmortal) {
return {success:false,message:"Ngươi đã là Cổ Tiên!"};
}
const readiness=this.getAscensionReadiness();
if (!readiness.isPeakRank5) {
return {
success:false,
message:`Chỉ Cổ Sư đạt Ngũ Chuyển Đỉnh Phong mới đủ tư cách Phá Khiếu Thăng Tiên (Hiện tại: ${this.getRealmDisplayName()})!`
};
}
if (!readiness.isWallFull) {
return {
success:false,
message:`Khiếu Bích Tinh Mạc Ngũ Chuyển Đỉnh Phong chưa đạt viên mãn (${readiness.wallProgress}/${readiness.maxWallProgress})! Chưa thể đập vỡ Khiếu Bích.`
};
}
if (!readiness.hasEnoughQi) {
return {
success:false,
message:`Nhân Khí tích lũy chưa đủ sâu dày (${readiness.currentHumanQi}/${readiness.minHumanQi})! Hãy vượt thêm Bản Đồ Lịch Luyện hoặc thăm dò Mộng Cảnh.`
};
}
const committedHumanQi=Math.max(MIN_ASCENSION_HUMAN_QI,Math.floor(this.humanQi));
const baseHeavenQi=Math.round(committedHumanQi*0.96);
const baseEarthQi=Math.round(committedHumanQi*0.98);
const initialBalance=Math.min(99,Math.round(78 + Math.min(20,(committedHumanQi - MIN_ASCENSION_HUMAN_QI)*0.10)));
this.ascensionState={
inProgress:true,
stage:1,
heavenQi:baseHeavenQi||environmentQi.heaven||150,
earthQi:baseEarthQi||environmentQi.earth||150,
humanQiCommitted:committedHumanQi,
balanceScore:initialBalance,
tribulationHp:100,
tribulationMaxHp:100,
logs:[
`🌌 [Giai đoạn 1/4 - Phá Khiếu] Ngươi dốc toàn bộ Tử Tinh Chân Nguyên đập nát Tinh Mạc Khiếu Bích! Bước đường thành Tiên chính thức bắt đầu (Độ cân bằng Tam Khí: ${initialBalance}%). Hãy bấm tiếp nút Thăng Tiên để dẫn động Thiên Địa Nhị Khí!`
]
};
return {
success:true,
ascensionState:this.ascensionState,
message:this.ascensionState.logs[0]
};
},
adjustThreeQi(actionType="stabilize") {
if (!this.ascensionState.inProgress) {
return {success:false,message:"Hiện chưa bắt đầu quá trình Thăng Tiên."};
}
if (actionType==="absorb_heaven") {
this.ascensionState.heavenQi +=15;
this.ascensionState.balanceScore=Math.min(100,this.ascensionState.balanceScore + 4);
} else if (actionType==="absorb_earth") {
this.ascensionState.earthQi +=15;
this.ascensionState.balanceScore=Math.min(100,this.ascensionState.balanceScore + 4);
} else if (actionType==="burn_human_qi") {
if (this.humanQi>=10) {
this.humanQi -=10;
this.ascensionState.humanQiCommitted +=20;
this.ascensionState.balanceScore=Math.min(100,this.ascensionState.balanceScore + 8);
}
} else if (actionType==="stabilize") {
this.ascensionState.balanceScore=Math.min(100,Math.max(82,this.ascensionState.balanceScore + 6));
}
return {
success:true,
balanceScore:this.ascensionState.balanceScore,
ascensionState:this.ascensionState
};
},
advanceAscensionStage(player) {
if (!this.ascensionState.inProgress) {
return this.startImmortalAscension();
}
const st=this.ascensionState;
if (st.stage===1) {
st.stage=2;
this.currentEssence=0;
this.adjustThreeQi("stabilize");
st.logs.push(
`🌩️ [Giai đoạn 2/4 - Tam Khí Hội Tụ] Thiên Khí từ chín tầng trời giáng xuống, Địa Khí từ lòng đất trào dâng hòa cùng ${st.humanQiCommitted} điểm Nhân Khí của ngươi thành kén khí khổng lồ! Hãy bấm tiếp để nghênh đón Thiên Kiếp Địa Tai!`
);
return {success:true,stage:2,state:st};
}
if (st.stage===2) {
st.stage=3;
st.logs.push(
`⚡ [Giai đoạn 3/4 - Độ Lôi Kiếp] Lôi kiếp vạn trượng giáng xuống khảo nghiệm đạo cơ! Nhờ nền tảng Nhân Khí hùng hậu (Độ dung hợp: ${st.balanceScore}%), ngươi hiên ngang đánh tan kiếp vân! Bấm lần cuối để Nổ Khiếu Hóa Phúc Địa!`
);
return {success:true,stage:3,state:st};
}
if (st.stage>=3) {
st.stage=4;
this._completeImmortalApertureFormation();
st.inProgress=false;
const successMsg=`🎉 [Đắc Đạo Thành Tiên] Tam Khí nổ tung khai thiên lập địa, hóa thành 【${this.immortalAperture.gradeName} (${this.immortalAperture.spaceAcres} mẫu)】! Chúc mừng đạo hữu chính thức tấn thăng 【${this.getRealmDisplayName()}】, sở hữu Lục Đề Tiên Nguyên!`;
st.logs.push(successMsg);
if (player) {
if (typeof player.grantInitialImmortalDaoMarks==="function") {
player.grantInitialImmortalDaoMarks();
}
if (typeof player.addDaoMarksFromTribulation==="function") {
player.addDaoMarksFromTribulation(120);
}
}
return {
success:true,
stage:4,
completed:true,
blessedLandGrade:this.immortalAperture.gradeName,
state:st
};
}
return {success:true,state:st};
},
_completeImmortalApertureFormation() {
const isTrueTenExtremeUnsealed=Boolean(this.aptitude.physique&& !this.tenExtremeSealed);
this.isImmortal=true;
this.rank=6;
this.subStage=0;
this.wallPressure=0;
this.hasExploded=false;
this._pressureWarned=false;
this.pressureFreezeTimer=0;
let gradeKey="MEDIUM";
const totalQi=this.ascensionState.heavenQi + this.ascensionState.earthQi + this.ascensionState.humanQiCommitted;
if (isTrueTenExtremeUnsealed||totalQi>=580||this.humanQi>=220) {
gradeKey="SUPER";
} else if (totalQi>=420||this.humanQi>=165) {
gradeKey="LARGE";
} else if (totalQi>=300) {
gradeKey="MEDIUM";
} else {
gradeKey="SMALL";
}
const cfg=BLESSED_LAND_GRADES[gradeKey];
const acres=Math.floor(cfg.minSpaceAcres + Math.random()*(cfg.maxSpaceAcres - cfg.minSpaceAcres));
this.humanQi=Math.max(10,Math.floor(this.humanQi - MIN_ASCENSION_HUMAN_QI));
this.immortalEssence[6]=Math.max(6,Math.round(cfg.essenceBeadPerYear*0.35));
const firstReq=MORTAL_SUBSTAGES[0].immortalTribulationsReq;
this.wallProgress=0;
this.maxWallProgress=firstReq;
this.immortalAperture={
active:true,
gradeId:gradeKey,
gradeName:cfg.name,
spaceAcres:acres,
timeRatio:cfg.timeRatio,
internalDays:1,
calamityCountdownDays:1200,
lastYieldAt:0,
subStageTribulationsPassed:0,
subStageTribulationsRequired:firstReq,
earthlyCalamitiesPassed:1,
heavenlyTribulationsPassed:1,
grandTribulationsPassed:0,
myriadTribulationsPassed:0,
originCoreStability:100,
resources:{
primevalStonesOutput:Math.max(4,Math.round(acres / 350)),
herbsNodes:Math.max(2,Math.round(acres / 1400)),
oreVeins:Math.max(1,Math.round(acres / 2000)),
guWormsWild:Math.max(4,Math.round(acres / 900)),
immortalMaterialPoints:gradeKey==="SUPER"?4 :2
},
livingBeings:{
mortals:gradeKey==="SUPER"?500 :120,
beasts:35,
variantHumans:0
},
environmentNodes:this._generateInitialApertureNodes(acres)
};
}
});

})(window);

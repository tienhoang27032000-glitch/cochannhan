(function (global) {
"use strict";

const RANK_LABELS={
1:"Nhất Chuyển",2:"Nhị Chuyển",3:"Tam Chuyển",4:"Tứ Chuyển",5:"Ngũ Chuyển",
6:"Lục Chuyển",7:"Thất Chuyển",8:"Bát Chuyển",9:"Cửu Chuyển"
};
const SUB_LABELS=["Sơ Giai","Trung Giai","Cao Giai","Đỉnh Phong"];

function _normState(aperture) {
const ap=aperture||{};
const rank=Math.max(1,Math.min(9,Math.floor(Number(ap.rank)||1)));
const subStage=Math.max(0,Math.min(3,Math.floor(Number(ap.subStage)||0)));
const isImmortal=Boolean(ap.isImmortal||rank>=6);
const isPseudo=Boolean(typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable());
return {rank,subStage,isImmortal,isPseudo};
}

function formatRealmState(rank,subStage,isPseudo=false) {
const r=Math.max(1,Math.min(9,rank||1));
const s=Math.max(0,Math.min(3,subStage||0));
if (r===8&&isPseudo) return "Bát Chuyển Á Tiên Tôn";
return `${RANK_LABELS[r]||`${r} Chuyển`} ${SUB_LABELS[s]||"Sơ Giai"}`;
}

function computeCapsForState(rank,subStage,isImmortal=false,isPseudo=false) {
const r=Math.max(1,Math.min(9,rank||1));
const s=Math.max(0,Math.min(3,subStage||0));
const imm=Boolean(isImmortal||r>=6);

// 1. Luyện Thể Thuần (Body Training) caps — Mở rộng giới hạn tối đa theo từng Tiểu Cảnh & Đại Cảnh!
let bodyBasicCap=0;
if (r<=5) {
// Phàm Cảnh: mỗi Tiểu Cảnh +4 cấp (16 cấp / Đại Cảnh -> 5C Đỉnh Phong = Lv.80)
bodyBasicCap=(r - 1)*16 + (s + 1)*4;
} else if (r<=8) {
// Tiên Cảnh 6-8C: mỗi Tiểu Cảnh +8 cấp (32 cấp / Đại Cảnh; Á Tiên Tôn +12 cấp -> Lv.188)
bodyBasicCap=80 + (r - 6)*32 + (s + 1)*8 + (r===8&&isPseudo?12 :0);
} else {
// Cửu Chuyển Tôn Giả: mỗi Tiểu Cảnh +15 cấp (9C Đỉnh Phong = Lv.250)
bodyBasicCap=188 + (s + 1)*15 + (s===3?2 :0);
}
const bodySpdCap=Math.min(160,bodyBasicCap);

let bodyBalancedCap=0;
if (r<=5) {
// Phàm Cảnh: mỗi Tiểu Cảnh +2 cấp (8 cấp / Đại Cảnh -> 5C Đỉnh Phong = Lv.40)
bodyBalancedCap=(r - 1)*8 + (s + 1)*2;
} else if (r<=8) {
// Tiên Cảnh 6-8C: mỗi Tiểu Cảnh +4 cấp (+8 Á Tiên Tôn -> Lv.96)
bodyBalancedCap=40 + (r - 6)*16 + (s + 1)*4 + (r===8&&isPseudo?8 :0);
} else {
// Cửu Chuyển Tôn Giả: mỗi Tiểu Cảnh +6 cấp (9C Đỉnh Phong = Lv.120)
bodyBalancedCap=Math.min(120,96 + (s + 1)*6);
}

let bodyImmortalCap=0;
if (imm) {
if (r<=8) {
// Tiên Cảnh 6-8C: mỗi Tiểu Cảnh +4 cấp (+8 Á Tiên Tôn -> Lv.56)
bodyImmortalCap=(r - 6)*16 + (s + 1)*4 + (r===8&&isPseudo?8 :0);
} else {
// Cửu Chuyển Tôn Giả: mỗi Tiểu Cảnh +6 cấp (9C Đỉnh Phong = Lv.80)
bodyImmortalCap=Math.min(80,56 + (s + 1)*6);
}
}

// 2. Tiên Cổ Ốc (Lv.1 -> Lv.10): mỗi Đại Cảnh +1 cấp, đạt Cao Giai / Đỉnh Phong mở thêm +1 cấp!
const guHouseLevel=Math.min(10,r + (s>=2?1 :0));

// 3. Công Trình & Trận Pháp Phúc Địa / Động Thiên (6-9C, Lv.1 -> Lv.5)
let blessedLevel=0;
if (imm) {
if (r===6) blessedLevel=(s>=2)?3 :2;
else if (r===7) blessedLevel=(s>=2)?4 :3;
else if (r===8) blessedLevel=(s>=2||isPseudo)?5 :4;
else blessedLevel=5;
}

// 4. Linh Thú / Thú Triều (Lv.1 -> Lv.30 & Tier 0 -> 5)
// Mỗi Tiểu Cảnh +1 cấp Linh Thú (1C Sơ = Lv.3 ... 7C Đỉnh = Lv.30 MAX)
const beastLevel=Math.min(30,(r - 1)*4 + s + 3);
let beastTier=0;
if (r===1) beastTier=(s>=2)?1 :0;
else if (r===2) beastTier=1;
else if (r===3) beastTier=2;
else if (r<=5) beastTier=3;
else if (r<=7) beastTier=4;
else beastTier=5;

// 5. Phàm Cảnh Lĩnh Ngộ Stat Bonus Caps (chống phình HP/ATK/DEF ở 1-5 Chuyển!)
const mortalRankMultTable={1:1.0,2:1.85,3:3.4,4:6.2,5:11.2};
const mortalTotMult=imm?0 :((mortalRankMultTable[r]||1.0)*(1 + s*0.16));
const mortalAttainmentCap=imm?null :{
hp:Math.round(110*mortalTotMult),
atk:Math.round(16*mortalTotMult),
def:Math.round(11*mortalTotMult),
spd:Math.round(12 + (r - 1)*8 + s*2),
mental:Math.round(45*(1 + (r - 1)*0.45 + s*0.10))
};

// 6. Trần Luyện Hóa Đạo Ngân Tự Nhiên của Cửu Chuyển Đạo Chủ theo từng Tiểu Cảnh (9C Sơ -> Đỉnh Phong)
const naturalDaoMarksCap=(imm&&r>=9)?([80000,160000,280000,400000][s]||80000) :0;

return {
rank:r,
subStage:s,
isImmortal:imm,
isPseudo:Boolean(isPseudo),
realmLabel:formatRealmState(r,s,isPseudo),
mortalAttainmentCap:mortalAttainmentCap,
naturalDaoMarksCap:naturalDaoMarksCap,
bodyTrain:{
hp:bodyBasicCap,
atk:bodyBasicCap,
def:bodyBasicCap,
spd:bodySpdCap,
mental:bodyBasicCap,
balanced:bodyBalancedCap,
immortal:bodyImmortalCap
},
guHouseLevel:guHouseLevel,
blessedPlotLevel:blessedLevel,
blessedFormationLevel:blessedLevel,
beastLevel:beastLevel,
beastTier:beastTier
};
}

function getCaps(aperture) {
const st=_normState(aperture);
return computeCapsForState(st.rank,st.subStage,st.isImmortal,st.isPseudo);
}

// Ordered progression timeline of every Tiểu Cảnh / Đại Cảnh (37 steps including Á Tiên Tôn)
const TIMELINE=[];
for (let r=1;r<=9;r++) {
for (let s=0;s<=3;s++) {
TIMELINE.push({rank:r,subStage:s,isImmortal:r>=6,isPseudo:false});
}
if (r===8) TIMELINE.push({rank:8,subStage:3,isImmortal:true,isPseudo:true});
}

function _readCapField(caps,fieldKey) {
if (fieldKey.startsWith("body:")) {
const k=fieldKey.slice(5);
return (caps.bodyTrain&&caps.bodyTrain[k])||0;
}
return caps[fieldKey]||0;
}

function getNextUnlockForCap(aperture,fieldKey,curLevel=null) {
const cur=getCaps(aperture);
const curCap=_readCapField(cur,fieldKey);
const targetVal=curLevel!==null?Math.max(curCap,curLevel) :curCap;
const curIdx=TIMELINE.findIndex(t=>t.rank===cur.rank&&t.subStage===cur.subStage&&t.isPseudo===cur.isPseudo);
for (let i=Math.max(0,curIdx + 1);i<TIMELINE.length;i++) {
const st=TIMELINE[i];
const nextCaps=computeCapsForState(st.rank,st.subStage,st.isImmortal,st.isPseudo);
const nextVal=_readCapField(nextCaps,fieldKey);
if (nextVal>targetVal) {
return {
realmLabel:nextCaps.realmLabel,
nextCap:nextVal,
rank:st.rank,
subStage:st.subStage
};
}
}
return null;
}

function getNextStepRealmLabel(aperture) {
const st=_normState(aperture);
const curIdx=TIMELINE.findIndex(t=>t.rank===st.rank&&t.subStage===st.subStage&&t.isPseudo===st.isPseudo);
if (curIdx>=0&&curIdx + 1<TIMELINE.length) {
const nx=TIMELINE[curIdx + 1];
return formatRealmState(nx.rank,nx.subStage,nx.isPseudo);
}
return null;
}

global.VanCoRealmCaps={
RANK_LABELS,
SUB_LABELS,
formatRealmState,
computeCapsForState,
getCaps,
getNextUnlockForCap,
getNextStepRealmLabel
};
})(window);

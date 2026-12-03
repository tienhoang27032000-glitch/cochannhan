(function (global) {
"use strict";

function _hashId(str) {
const s=String(str||"gu");
let h=2166136261;
for (let i=0;i<s.length;i++) {
h ^=s.charCodeAt(i);
h=Math.imul(h,16777619);
}
return h>>>0;
}

const ROLE_LABELS={
core_strike:{label:"⚔️ Chủ Công",color:"#ff6b6b"},
amplifier:  {label:"🔥 Khuếch Đại",color:"#ff9f43"},
controller: {label:"❄️ Khống Chế",color:"#4ce6ff"},
guide:      {label:"👁️ Dẫn Đường / Điều Hòa",color:"#7ef7f0"},
mobility:   {label:"💨 Thân Pháp / Không Thời",color:"#5cc995"},
sustain:    {label:"🛡️ Hộ Thể / Dưỡng Sinh",color:"#ffd700"}
};

// Path-specific baseline identity (Strengths vs Drawbacks — EVERY path has a clear trade-off!)
const PATH_TEMPLATES={
"Kiếm Đạo":{
archetype:"Kiếm Ý Phá Giáp",color:"#dce8f2",
powerMult:1.18,essenceMult:1.12,cdMult:0.94,rangeMult:1.10,
critAdd:0.10,armorPenPct:0.26,poiseBonus:6,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.15,selfSlowSec:0,
equip:{atkPct:0.05,critAdd:0.03,defPct:-0.035}
},
"Lực Đạo":{
archetype:"Bá Lực Chấn Sơn",color:"#e07a45",
powerMult:1.22,essenceMult:0.92,cdMult:1.16,rangeMult:0.84,
critAdd:0.04,armorPenPct:0.12,poiseBonus:14,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.35,selfSlowSec:0.45,
equip:{hpPct:0.045,atkPct:0.045,spdAdd:-6}
},
"Huyết Đạo":{
archetype:"Huyết Sát Khát Máu",color:"#ff4d4d",
powerMult:1.20,essenceMult:0.78,cdMult:0.92,rangeMult:0.96,
critAdd:0.07,armorPenPct:0.10,poiseBonus:4,
hpRecoilPct:0.035,mentalCost:0,hungerBurnMult:0.80,selfSlowSec:0,
equip:{atkPct:0.055,lifestealAdd:0.018,defPct:-0.045}
},
"Viêm Đạo":{
archetype:"Phần Thiên Cuồng Diễm",color:"#ff6b35",
powerMult:1.24,essenceMult:1.22,cdMult:1.05,rangeMult:1.02,
critAdd:0.08,armorPenPct:0.14,poiseBonus:6,
hpRecoilPct:0.015,mentalCost:0,hungerBurnMult:1.25,selfSlowSec:0,
equip:{atkPct:0.06,hpPct:-0.03}
},
"Lôi Đạo":{
archetype:"Cửu Thiên Bạo Lôi",color:"#c278ff",
powerMult:1.16,essenceMult:1.26,cdMult:0.88,rangeMult:1.12,
critAdd:0.13,armorPenPct:0.16,poiseBonus:8,
dmgMinMult:0.80,dmgMaxMult:1.35,
hpRecoilPct:0,mentalCost:3,hungerBurnMult:1.20,selfSlowSec:0,
equip:{atkPct:0.04,spdAdd:7,defPct:-0.035}
},
"Kim Đạo":{
archetype:"Canh Kim Bất Hoại",color:"#f7c948",
powerMult:1.06,essenceMult:1.04,cdMult:1.14,rangeMult:0.94,
critAdd:0.04,armorPenPct:0.18,poiseBonus:8,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.15,selfSlowSec:0.35,
equip:{defPct:0.065,atkPct:0.02,spdAdd:-7}
},
"Thổ Đạo":{
archetype:"Hậu Thổ Trấn Nhạc",color:"#b89758",
powerMult:0.98,essenceMult:0.95,cdMult:1.22,rangeMult:0.88,
critAdd:0.0,armorPenPct:0.05,poiseBonus:12,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:0.95,selfSlowSec:0.55,
equip:{hpPct:0.06,defPct:0.06,spdAdd:-9}
},
"Mộc Đạo":{
archetype:"Trường Xuân Sinh Cơ",color:"#5cc995",
powerMult:0.88,essenceMult:0.88,cdMult:1.08,rangeMult:1.04,
critAdd:0.0,armorPenPct:0.0,poiseBonus:2,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:0.75,selfSlowSec:0,
equip:{hpPct:0.065,lifestealAdd:0.010,atkPct:-0.025}
},
"Thủy Đạo":{
archetype:"Thương Hải Nhu Thủy",color:"#3b9eff",
powerMult:0.94,essenceMult:0.90,cdMult:0.96,rangeMult:1.08,
critAdd:0.02,armorPenPct:0.06,poiseBonus:4,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:0.90,selfSlowSec:0,
equip:{defPct:0.04,hpPct:0.03,atkPct:-0.02}
},
"Băng Đạo":{
archetype:"Hàn Phách Băng Phong",color:"#74eaff",
powerMult:1.02,essenceMult:1.14,cdMult:1.10,rangeMult:1.06,
critAdd:0.06,armorPenPct:0.10,poiseBonus:6,
hpRecoilPct:0,mentalCost:2,hungerBurnMult:1.05,selfSlowSec:0,
equip:{defPct:0.045,critAdd:0.025,spdAdd:-4}
},
"Phong Đạo":{
archetype:"Thanh Phong Tốc Sát",color:"#7ef7c4",
powerMult:0.92,essenceMult:0.92,cdMult:0.78,rangeMult:1.18,
critAdd:0.07,armorPenPct:0.08,poiseBonus:2,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.10,selfSlowSec:0,
equip:{spdAdd:10,cdRedPct:0.025,hpPct:-0.03}
},
"Quang Đạo":{
archetype:"Hạo Nhật Minh Quang",color:"#fff3a8",
powerMult:1.05,essenceMult:0.86,cdMult:0.90,rangeMult:1.22,
critAdd:0.08,armorPenPct:0.12,poiseBonus:3,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.00,selfSlowSec:0,
equip:{atkPct:0.03,critAdd:0.025,defPct:-0.025}
},
"Ám Đạo":{
archetype:"U Minh Ám Sát",color:"#9fa8da",
powerMult:1.15,essenceMult:1.04,cdMult:0.92,rangeMult:1.05,
critAdd:0.14,armorPenPct:0.20,poiseBonus:4,
hpRecoilPct:0,mentalCost:3,hungerBurnMult:1.15,selfSlowSec:0,
equip:{critAdd:0.045,atkPct:0.035,hpPct:-0.04}
},
"Độc Đạo":{
archetype:"Vạn Độc Thực Giáp",color:"#6cd95c",
powerMult:0.96,essenceMult:0.85,cdMult:0.95,rangeMult:1.02,
critAdd:0.02,armorPenPct:0.28,poiseBonus:2,
hpRecoilPct:0.015,mentalCost:0,hungerBurnMult:1.10,selfSlowSec:0,
equip:{atkPct:0.03,defPct:-0.03,hpPct:-0.02}
},
"Hồn Đạo":{
archetype:"Nhiếp Hồn Đoạt Phách",color:"#a57cff",
powerMult:1.12,essenceMult:1.08,cdMult:1.02,rangeMult:1.06,
critAdd:0.06,armorPenPct:0.22,poiseBonus:10,
hpRecoilPct:0,mentalCost:7,hungerBurnMult:1.30,selfSlowSec:0,
equip:{mentalPct:0.065,lifestealAdd:0.012,hpPct:-0.035}
},
"Trí Đạo":{
archetype:"Thiên Cơ Thôi Diễn",color:"#67b7d1",
powerMult:0.95,essenceMult:1.06,cdMult:0.86,rangeMult:1.18,
critAdd:0.09,armorPenPct:0.14,poiseBonus:4,
hpRecoilPct:0,mentalCost:8,hungerBurnMult:1.25,selfSlowSec:0,
equip:{mentalPct:0.075,cdRedPct:0.03,defPct:-0.03}
},
"Nô Đạo":{
archetype:"Vạn Thú Ngự Quân",color:"#d4a36a",
powerMult:0.94,essenceMult:1.08,cdMult:1.12,rangeMult:1.10,
critAdd:0.02,armorPenPct:0.05,poiseBonus:6,
hpRecoilPct:0,mentalCost:6,hungerBurnMult:1.45,selfSlowSec:0,
equip:{hpPct:0.04,mentalPct:0.05,atkPct:-0.02}
},
"Âm Đạo":{
archetype:"Thiên Lại Chấn Hồn",color:"#f3a6ff",
powerMult:1.04,essenceMult:1.05,cdMult:0.96,rangeMult:1.16,
critAdd:0.06,armorPenPct:0.18,poiseBonus:9,
hpRecoilPct:0,mentalCost:5,hungerBurnMult:1.10,selfSlowSec:0,
equip:{critAdd:0.03,mentalPct:0.04,defPct:-0.025}
},
"Thời Gian Đạo":{
archetype:"Quang Âm Tốc Kiếp",color:"#7ef7f0",
powerMult:1.00,essenceMult:1.18,cdMult:0.74,rangeMult:1.08,
critAdd:0.06,armorPenPct:0.12,poiseBonus:5,
hpRecoilPct:0,mentalCost:6,hungerBurnMult:1.25,selfSlowSec:0,
equip:{cdRedPct:0.045,spdAdd:6,hpPct:-0.03}
},
"Không Gian Đạo":{
archetype:"Hư Không Đoạn Tuyệt",color:"#4ce6ff",
powerMult:1.08,essenceMult:1.28,cdMult:0.90,rangeMult:1.28,
critAdd:0.08,armorPenPct:0.24,poiseBonus:5,
hpRecoilPct:0,mentalCost:5,hungerBurnMult:1.30,selfSlowSec:0,
equip:{spdAdd:8,critAdd:0.03,defPct:-0.035}
},
"Vận Đạo":{
archetype:"Khí Vận Đánh Cược",color:"#ffd700",
powerMult:1.04,essenceMult:1.00,cdMult:0.96,rangeMult:1.06,
critAdd:0.16,armorPenPct:0.10,poiseBonus:4,
dmgMinMult:0.65,dmgMaxMult:1.68,
hpRecoilPct:0,mentalCost:4,hungerBurnMult:1.15,selfSlowSec:0,
equip:{critAdd:0.055,hpPct:-0.025}
},
"Luyện Đạo":{
archetype:"Luyện Lô Dung Đạo",color:"#ffaa44",
powerMult:1.02,essenceMult:1.05,cdMult:1.04,rangeMult:1.00,
critAdd:0.05,armorPenPct:0.16,poiseBonus:6,
hpRecoilPct:0,mentalCost:4,hungerBurnMult:1.35,selfSlowSec:0,
equip:{atkPct:0.03,defPct:0.03,spdAdd:-4}
}
};

// Handcrafted signature overrides for iconic Gu worms from Reverend Insanity!
const SIGNATURE_OVERRIDES={
nguyet_quang_gu:{
archetype:"Nguyệt Nhận Cân Bằng",
powerMult:1.06,essenceMult:0.82,cdMult:0.88,rangeMult:1.18,critAdd:0.08,armorPenPct:0.10,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:0.85,
equip:{atkPct:0.035,critAdd:0.025,defPct:-0.015},
combatRole:"core_strike",
customStrength:"Tiêu hao cực thấp (-18% Chân Nguyên), tầm xa chuẩn xác",
customDrawback:"Phòng ngự mảnh mai (-1.5% DEF khi lắp), sát thương đơn mục tiêu không phá giáp nặng"
},
tuu_trung_gu:{
archetype:"Tinh Luyện Chân Nguyên",
powerMult:0.85,essenceMult:0.68,cdMult:0.90,rangeMult:1.00,critAdd:0,armorPenPct:0,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.40,
equip:{mentalPct:0.04,cdRedPct:0.03,atkPct:-0.02},
combatRole:"sustain",
customStrength:"Giảm 32% hao nguyên, cộng hưởng cực mạnh trong Sát Chiêu (-28% tiêu hao)",
customDrawback:"Uy lực trực chiến thấp (-15%), nghiện rượu (đói nhanh x1.4)"
},
xuan_thu_thien_gu:{
archetype:"Quang Âm Kỳ Cổ • Đệ Thất Kỳ Cổ",
powerMult:1.25,essenceMult:1.32,cdMult:0.72,rangeMult:1.20,critAdd:0.14,armorPenPct:0.22,
hpRecoilPct:0.02,mentalCost:10,hungerBurnMult:0,
equip:{cdRedPct:0.07,spdAdd:14,hpPct:-0.05},
combatRole:"mobility",
customStrength:"Miễn đói vĩnh viễn, giảm mạnh Hồi Chiêu (-28% CD chiêu & -7% CD toàn thân)",
customDrawback:"Áp lực Không Khiếu & Tinh Thần lớn (-10🧠 & -2% HP mỗi lần thúc giục, -5% Max HP)"
},
chi_ton_tien_thai_gu:{
archetype:"Vạn Đạo Bất Xung • Đệ Nhất Chí Bảo",
powerMult:1.42,essenceMult:1.40,cdMult:0.85,rangeMult:1.25,critAdd:0.18,armorPenPct:0.32,
hpRecoilPct:0,mentalCost:12,hungerBurnMult:2.10,
equip:{atkPct:0.12,hpPct:0.10,defPct:0.08,spdAdd:14,critAdd:0.06},
combatRole:"guide",
customStrength:"Xóa bỏ 100% xung đột Đạo Ngân trong Sát Chiêu, cộng toàn diện 5 chỉ số!",
customDrawback:"Khẩu phần khổng lồ (Đói cực nhanh x2.1, tốn +40% Tiên Nguyên & -12🧠/lần)"
},
tri_tue_tien_gu:{
archetype:"Thập Đại Kỳ Cổ • Thôi Diễn Chí Cao",
powerMult:1.28,essenceMult:1.25,cdMult:0.78,rangeMult:1.30,critAdd:0.20,armorPenPct:0.28,
hpRecoilPct:0.03,mentalCost:16,hungerBurnMult:1.50,
equip:{mentalPct:0.14,cdRedPct:0.06,hpPct:-0.06},
combatRole:"guide",
customStrength:"Ổn định cực hạn mọi Sát Chiêu 5–6 Cổ, +20% Bạo Kích & +14% Tinh Thần",
customDrawback:"Thiêu đốt Thọ Nguyên & Tâm Thần (-3% HP & -16🧠 mỗi lần dùng, -6% Max HP)"
},
dinh_tien_du_gu:{
archetype:"Vũ Đạo Thần Hành • Không Gian Tức Thời",
powerMult:1.05,essenceMult:1.38,cdMult:0.86,rangeMult:1.35,critAdd:0.08,armorPenPct:0.22,
hpRecoilPct:0,mentalCost:10,hungerBurnMult:1.45,
equip:{spdAdd:18,cdRedPct:0.03,defPct:-0.05},
combatRole:"mobility",
customStrength:"Tầm xa & cơ động đỉnh cao (+35% tầm đánh, +18 SPD), dịch chuyển Ngũ Vực",
customDrawback:"Tốn Tiên Nguyên cao (+38%) & -10🧠 mỗi lần dùng, giáp mỏng (-5% DEF)"
},
nghich_luu_ho_than_gu:{
archetype:"Nghịch Lưu Phản Chấn • Tuyệt Đối Phòng Ngự",
powerMult:0.95,essenceMult:1.25,cdMult:1.18,rangeMult:0.95,critAdd:0.02,armorPenPct:0.05,
hpRecoilPct:0,mentalCost:8,hungerBurnMult:1.30,selfSlowSec:0.4,
equip:{hpPct:0.11,defPct:0.12,spdAdd:-10},
combatRole:"sustain",
customStrength:"Phòng thủ tối thượng (+11% HP, +12% DEF, hộ thuẫn dày đặc)",
customDrawback:"Nặng nề (-10 SPD, +18% hồi chiêu & +25% Tiên Nguyên tiêu hao)"
},
van_nga_tien_gu:{
archetype:"Nô Lực Hợp Nhất • Vạn Ảnh Đồng Công",
powerMult:1.34,essenceMult:1.24,cdMult:1.06,rangeMult:1.12,critAdd:0.10,armorPenPct:0.18,poiseBonus:14,
hpRecoilPct:0,mentalCost:14,hungerBurnMult:1.65,
equip:{atkPct:0.09,hpPct:0.05,mentalPct:-0.04},
combatRole:"core_strike",
customStrength:"Bùng nổ Nô–Lực (+34% uy lực, +14 Phá Thế, +9% ATK & +5% HP)",
customDrawback:"Phân tâm khống chế vạn ảnh (-14🧠/lần dùng, đói nhanh x1.65)"
},
cau_thi_van_tien_gu:{
archetype:"Cự Dương Khí Vận • Cược Lớn Thắng Lớn",
powerMult:1.12,essenceMult:0.92,cdMult:0.92,rangeMult:1.10,critAdd:0.24,armorPenPct:0.12,
dmgMinMult:0.55,dmgMaxMult:1.95,
hpRecoilPct:0,mentalCost:4,hungerBurnMult:1.20,
equip:{critAdd:0.08,defPct:-0.03},
combatRole:"amplifier",
customStrength:"Khí vận bùng nổ: Sát thương dao động tới x1.95 & +24% Bạo Kích",
customDrawback:"Thiếu ổn định (xui có thể chỉ gây 55% sát thương), -3% DEF"
},
huyet_lo_gu:{
archetype:"Ma Đạo Huyết Lô • Tàn Bạo Hút Sinh",
powerMult:1.32,essenceMult:0.74,cdMult:0.94,rangeMult:0.98,critAdd:0.10,armorPenPct:0.15,
hpRecoilPct:0.055,mentalCost:0,hungerBurnMult:0.75,
equip:{atkPct:0.075,lifestealAdd:0.025,defPct:-0.06},
combatRole:"amplifier",
customStrength:"Uy lực Ma Đạo (+32%), cực ít tốn chân nguyên (-26%), +5% Hút Máu",
customDrawback:"Phản phệ huyết khí nặng (-5.5% HP mỗi lần dùng & -6% Phòng Thủ)"
},
phi_kiem_tien_gu:{
archetype:"Bạc Thanh Kiếm Tiên • Nhất Kiếm Phá Vạn Giáp",
powerMult:1.30,essenceMult:1.18,cdMult:0.88,rangeMult:1.24,critAdd:0.16,armorPenPct:0.38,poiseBonus:10,
hpRecoilPct:0,mentalCost:4,hungerBurnMult:1.30,
equip:{atkPct:0.08,critAdd:0.05,hpPct:-0.045,defPct:-0.04},
combatRole:"core_strike",
customStrength:"Xuyên Giáp cực đại (+38%), +30% uy lực, +16% Bạo Kích, tầm cực xa",
customDrawback:"Thân thể mỏng manh (-4.5% HP & -4% DEF khi lắp, +18% Tiên Nguyên)"
},
ban_son_luc_gu:{
archetype:"Sơn Nhạc Bất Động • Cự Lực Trấn Áp",
powerMult:1.15,essenceMult:0.95,cdMult:1.26,rangeMult:0.80,critAdd:0.02,armorPenPct:0.12,poiseBonus:18,
hpRecoilPct:0,mentalCost:0,hungerBurnMult:1.35,selfSlowSec:0.8,
equip:{hpPct:0.085,defPct:0.08,spdAdd:-12},
combatRole:"sustain",
customStrength:"+8.5% HP, +8% DEF, +18 Phá Thế, đánh cực đầm",
customDrawback:"Cực kỳ nặng nề (-12 SPD, tự chậm 0.8s sau khi đánh, +26% hồi chiêu)"
},
trinh_sat_gu:{
archetype:"Địa Thính Dẫn Lộ • Khóa Mục Tiêu",
powerMult:0.80,essenceMult:0.72,cdMult:0.82,rangeMult:1.35,critAdd:0.12,armorPenPct:0.10,
hpRecoilPct:0,mentalCost:2,hungerBurnMult:0.85,
equip:{critAdd:0.04,cdRedPct:0.025,atkPct:-0.02},
combatRole:"guide",
customStrength:"Mảnh ghép Dẫn Đường vàng cho Sát Chiêu (tăng mạnh Độ Ổn Định & Tự Truy Kích)",
customDrawback:"Sát thương đơn lẻ yếu (-20% uy lực)"
},
thien_ly_nhan_gu:{
archetype:"Thiên Lý Soi Thấu • Trinh Sát Chí Chuẩn",
powerMult:0.84,essenceMult:0.76,cdMult:0.84,rangeMult:1.38,critAdd:0.14,armorPenPct:0.12,
hpRecoilPct:0,mentalCost:2,hungerBurnMult:0.90,
equip:{critAdd:0.045,atkPct:-0.015},
combatRole:"guide",
customStrength:"Mở rộng tầm đánh +38%, khóa tử huyệt +14% Bạo Kích, ổn định Sát Chiêu",
customDrawback:"Sát thương trực tiếp yếu (-16% uy lực)"
}
};

function _inferCombatRole(tpl) {
if (!tpl) return "core_strike";
const id=String(tpl.id||"");
const tag=tpl.killerTrait&&tpl.killerTrait.modifierTag;
if (id==="trinh_sat_gu"||id==="thien_ly_nhan_gu"||id==="chi_ton_tien_thai_gu"||id==="tri_tue_tien_gu"||tag==="homing_guidance"||tpl.path==="Trí Đạo"||tpl.path==="Luyện Đạo") {
return "guide";
}
if (tpl.type==="movement"||tpl.castType==="dash"||tpl.canFly||tpl.path==="Không Gian Đạo"||tpl.path==="Thời Gian Đạo"||tag==="swift_step") {
return "mobility";
}
if (tpl.type==="defensive"||tpl.castType==="heal"||tpl.castType==="shield"||tag==="aegis_shield"||tag==="water_barrier"||tag==="life_bloom"||tag==="essence_saver") {
return "sustain";
}
if (tpl.type==="support"||tpl.path==="Vận Đạo"||tpl.path==="Huyết Đạo"||tag==="power_boost"||tag==="blood_leech") {
return "amplifier";
}
if (["Băng Đạo","Độc Đạo","Âm Đạo","Hồn Đạo","Nô Đạo"].includes(tpl.path)||tag==="frost_chill"||tag==="poison_mist"||tag==="soul_stun") {
return "controller";
}
return "core_strike";
}

function _buildLists(p) {
const strengths=[];
const drawbacks=[];

if (p.customStrength) strengths.push(p.customStrength);
if (p.powerMult>=1.12) strengths.push(`Uy lực cơ bản cao (+${Math.round((p.powerMult - 1)*100)}%)`);
if (p.armorPenPct>=0.15) strengths.push(`Xuyên Giáp +${Math.round(p.armorPenPct*100)}%`);
if (p.critAdd>=0.08) strengths.push(`Bạo Kích +${Math.round(p.critAdd*100)}%`);
if (p.poiseBonus>=8) strengths.push(`Phá Thế Boss +${p.poiseBonus}`);
if (p.cdMult<=0.88) strengths.push(`Hồi chiêu nhanh (-${Math.round((1 - p.cdMult)*100)}% CD)`);
if (p.essenceMult<=0.86) strengths.push(`Tiết kiệm Nguyên (-${Math.round((1 - p.essenceMult)*100)}% tiêu hao)`);
if (p.rangeMult>=1.14) strengths.push(`Tầm đánh xa (+${Math.round((p.rangeMult - 1)*100)}%)`);
if (p.dmgMaxMult>=1.45) strengths.push(`Bùng nổ khí vận (lên tới x${p.dmgMaxMult.toFixed(2)})`);
if (p.equip.atkPct>0.01) strengths.push(`Lắp Ô 1–8: +${(p.equip.atkPct*100).toFixed(1)}% ATK`);
if (p.equip.hpPct>0.01) strengths.push(`Lắp Ô 1–8: +${(p.equip.hpPct*100).toFixed(1)}% HP`);
if (p.equip.defPct>0.01) strengths.push(`Lắp Ô 1–8: +${(p.equip.defPct*100).toFixed(1)}% DEF`);
if (p.equip.spdAdd>=3) strengths.push(`Lắp Ô 1–8: +${p.equip.spdAdd} Tốc Độ`);
if (p.equip.critAdd>=0.02) strengths.push(`Lắp Ô 1–8: +${(p.equip.critAdd*100).toFixed(1)}% Bạo Kích`);
if (p.equip.lifestealAdd>=0.015) strengths.push(`Lắp Ô 1–8: +${(p.equip.lifestealAdd*100).toFixed(1)}% Hút Máu`);
if (p.equip.mentalPct>=0.03) strengths.push(`Lắp Ô 1–8: +${(p.equip.mentalPct*100).toFixed(1)}% Tinh Thần`);
if (p.equip.cdRedPct>=0.02) strengths.push(`Lắp Ô 1–8: -${(p.equip.cdRedPct*100).toFixed(1)}% Hồi Chiêu`);

if (p.customDrawback) drawbacks.push(p.customDrawback);
if (p.hpRecoilPct>=0.01) drawbacks.push(`Phản Phệ HP: tự mất ${(p.hpRecoilPct*100).toFixed(1)}% Máu mỗi lần tung chiêu`);
if (p.mentalCost>=2) drawbacks.push(`Hao Tâm Thần: tốn -${p.mentalCost}🧠 Tinh Thần mỗi lần thúc giục`);
if (p.essenceMult>=1.12) drawbacks.push(`Tốn Nguyên cao (+${Math.round((p.essenceMult - 1)*100)}% Chân/Tiên Nguyên)`);
if (p.cdMult>=1.12) drawbacks.push(`Hồi chiêu chậm (+${Math.round((p.cdMult - 1)*100)}% CD)`);
if (p.powerMult<=0.90) drawbacks.push(`Uy lực đơn lẻ thấp (-${Math.round((1 - p.powerMult)*100)}%)`);
if (p.rangeMult<=0.88) drawbacks.push(`Tầm đánh ngắn (-${Math.round((1 - p.rangeMult)*100)}%)`);
if (p.selfSlowSec>=0.3) drawbacks.push(`Hậu chấn nặng: tự chậm ${p.selfSlowSec.toFixed(1)}s sau khi ra đòn`);
if (p.hungerBurnMult>=1.25) drawbacks.push(`Đói nhanh x${p.hungerBurnMult.toFixed(2)} khi sử dụng`);
if (p.dmgMinMult<=0.82) drawbacks.push(`Sát thương dao động (có thể giảm xuống ${Math.round(p.dmgMinMult*100)}%)`);
if (p.equip.atkPct< -0.01) drawbacks.push(`Lắp Ô 1–8: ${(p.equip.atkPct*100).toFixed(1)}% ATK`);
if (p.equip.hpPct< -0.01) drawbacks.push(`Lắp Ô 1–8: ${(p.equip.hpPct*100).toFixed(1)}% HP`);
if (p.equip.defPct< -0.01) drawbacks.push(`Lắp Ô 1–8: ${(p.equip.defPct*100).toFixed(1)}% DEF`);
if (p.equip.spdAdd<= -3) drawbacks.push(`Lắp Ô 1–8: ${p.equip.spdAdd} Tốc Độ`);
if (p.equip.mentalPct< -0.01) drawbacks.push(`Lắp Ô 1–8: ${(p.equip.mentalPct*100).toFixed(1)}% Tinh Thần`);

return {strengths:strengths.slice(0,5),drawbacks:drawbacks.slice(0,4)};
}

const _cache=new Map();

function getProfile(guOrTpl,rankOverride=null) {
if (!guOrTpl) return null;
const tpl=(typeof guOrTpl==="string")
?(global.GuSystem&&global.GuSystem.GU_DATABASE&&global.GuSystem.GU_DATABASE[guOrTpl])
:((global.GuSystem&&global.GuSystem.GU_DATABASE&&global.GuSystem.GU_DATABASE[guOrTpl.id])||guOrTpl);
if (!tpl) return null;
const rank=Math.max(1,Math.min(9,Number(rankOverride||guOrTpl.rank||tpl.defaultRank||tpl.minRank||1)));
const cacheKey=`${tpl.id}_r${rank}`;
if (_cache.has(cacheKey)) return _cache.get(cacheKey);

const base=PATH_TEMPLATES[tpl.path]||PATH_TEMPLATES["Quang Đạo"];
const sig=SIGNATURE_OVERRIDES[tpl.id]||null;
const h=_hashId(tpl.id);
const v1=((h & 255) / 255) - 0.5;          // -0.5 .. +0.5
const v2=(((h>>>8) & 255) / 255) - 0.5;
const v3=(((h>>>16) & 255) / 255) - 0.5;
const subFlavor=(h>>>24) % 4;             // 4 distinct stat trade-off variants within same path!

// Rank scaling for equipStats (Rank 1..9 scales gently from 1.0x -> 1.8x so Immortal Gu feel stronger!)
const rankScale=1 + (rank - 1)*0.10 + (rank>=6?0.15 :0);

let powerMult=base.powerMult;
let essenceMult=base.essenceMult;
let cdMult=base.cdMult;
let rangeMult=base.rangeMult;
let critAdd=base.critAdd;
let armorPenPct=base.armorPenPct;
let poiseBonus=base.poiseBonus;
let dmgMinMult=base.dmgMinMult||0.95;
let dmgMaxMult=base.dmgMaxMult||1.05;
let hpRecoilPct=base.hpRecoilPct||0;
let mentalCost=base.mentalCost||0;
let hungerBurnMult=base.hungerBurnMult||1.0;
let selfSlowSec=base.selfSlowSec||0;
const equip={
atkPct:base.equip.atkPct||0,
hpPct:base.equip.hpPct||0,
defPct:base.equip.defPct||0,
spdAdd:base.equip.spdAdd||0,
critAdd:base.equip.critAdd||0,
lifestealAdd:base.equip.lifestealAdd||0,
mentalPct:base.equip.mentalPct||0,
cdRedPct:base.equip.cdRedPct||0
};

let flavorSuffix="";
if (!sig) {
// Type adjustments
if (tpl.type==="defensive") {
powerMult*=0.88;
equip.defPct +=0.035;
equip.hpPct +=0.03;
equip.spdAdd -=4;
cdMult*=1.08;
} else if (tpl.type==="movement") {
powerMult*=0.86;
cdMult*=0.86;
equip.spdAdd +=8;
equip.hpPct -=0.025;
} else if (tpl.castType==="heal") {
powerMult*=0.90;
equip.hpPct +=0.04;
equip.atkPct -=0.02;
} else if (tpl.type==="support") {
powerMult*=0.90;
essenceMult*=0.88;
equip.mentalPct +=0.035;
equip.cdRedPct +=0.02;
}

// Per-Gu unique trade-off variant (so two offensive Gu of the same path are STILL distinct!)
if (subFlavor===0) {
// Cuồng Bạo (Burst Glass-Cannon)
flavorSuffix=" • Cực Bạo";
powerMult +=0.10 + v1*0.08;
essenceMult +=0.14;
cdMult +=0.10;
equip.atkPct +=0.02;
equip.defPct -=0.02;
} else if (subFlavor===1) {
// Tốc Xạ (Rapid Fire, Lower per-hit, Higher hunger)
flavorSuffix=" • Tốc Xạ";
powerMult -=0.08 + Math.abs(v2)*0.04;
cdMult -=0.16;
essenceMult -=0.10;
hungerBurnMult +=0.28;
equip.cdRedPct +=0.02;
equip.spdAdd +=4;
} else if (subFlavor===2) {
// Xuyên Thấu (Armor Piercer, Mental drain)
flavorSuffix=" • Xuyên Phá";
armorPenPct +=0.12 + Math.abs(v3)*0.08;
critAdd +=0.05;
mentalCost +=3;
equip.critAdd +=0.02;
equip.hpPct -=0.02;
} else {
// Ổn Cố (Heavy & Durable, Slower)
flavorSuffix=" • Trầm Ổn";
poiseBonus +=6;
equip.hpPct +=0.03;
equip.defPct +=0.025;
equip.spdAdd -=5;
cdMult +=0.08;
rangeMult -=0.06;
}
// Fine deterministic nudges
powerMult=Number(Math.max(0.75,Math.min(1.42,powerMult + v1*0.06)).toFixed(2));
essenceMult=Number(Math.max(0.68,Math.min(1.48,essenceMult + v2*0.06)).toFixed(2));
cdMult=Number(Math.max(0.70,Math.min(1.38,cdMult + v3*0.06)).toFixed(2));
rangeMult=Number(Math.max(0.76,Math.min(1.36,rangeMult + v1*0.08)).toFixed(2));
} else {
powerMult=sig.powerMult!==undefined?sig.powerMult :powerMult;
essenceMult=sig.essenceMult!==undefined?sig.essenceMult :essenceMult;
cdMult=sig.cdMult!==undefined?sig.cdMult :cdMult;
rangeMult=sig.rangeMult!==undefined?sig.rangeMult :rangeMult;
critAdd=sig.critAdd!==undefined?sig.critAdd :critAdd;
armorPenPct=sig.armorPenPct!==undefined?sig.armorPenPct :armorPenPct;
poiseBonus=sig.poiseBonus!==undefined?sig.poiseBonus :poiseBonus;
dmgMinMult=sig.dmgMinMult!==undefined?sig.dmgMinMult :dmgMinMult;
dmgMaxMult=sig.dmgMaxMult!==undefined?sig.dmgMaxMult :dmgMaxMult;
hpRecoilPct=sig.hpRecoilPct!==undefined?sig.hpRecoilPct :hpRecoilPct;
mentalCost=sig.mentalCost!==undefined?sig.mentalCost :mentalCost;
hungerBurnMult=sig.hungerBurnMult!==undefined?sig.hungerBurnMult :hungerBurnMult;
selfSlowSec=sig.selfSlowSec!==undefined?sig.selfSlowSec :selfSlowSec;
if (sig.equip) {
for (const k of Object.keys(equip)) equip[k]=sig.equip[k]||0;
}
}

// Scale equip stats by Gu rank & mentalCost slightly by rank
for (const k of Object.keys(equip)) {
if (k==="spdAdd") equip[k]=Math.round(equip[k]*(1 + (rank - 1)*0.08));
else equip[k]=Number((equip[k]*rankScale).toFixed(3));
}
if (mentalCost>0) {
mentalCost=Math.round(mentalCost*(1 + (rank - 1)*0.16));
}
if (tpl.noFoodNeeded||tpl.id==="xuan_thu_thien_gu") hungerBurnMult=0;

const combatRole=(sig&&sig.combatRole)||_inferCombatRole(tpl);
const roleMeta=ROLE_LABELS[combatRole]||ROLE_LABELS.core_strike;

const prof={
id:tpl.id,
rank,
archetypeName:(sig&&sig.archetype)||(`${base.archetype}${flavorSuffix}`),
archetypeColor:base.color||"#e2bf75",
combatRole,
roleLabel:roleMeta.label,
roleColor:roleMeta.color,
powerMult,
essenceMult,
cdMult,
rangeMult,
critAdd:Number(Math.max(0,Math.min(0.35,critAdd)).toFixed(3)),
armorPenPct:Number(Math.max(0,Math.min(0.45,armorPenPct)).toFixed(3)),
poiseBonus:Math.max(0,Math.round(poiseBonus)),
dmgMinMult,
dmgMaxMult,
hpRecoilPct:Number(Math.max(0,Math.min(0.08,hpRecoilPct)).toFixed(3)),
mentalCost:Math.max(0,Math.round(mentalCost)),
hungerBurnMult:Number(Math.max(0,Math.min(2.5,hungerBurnMult)).toFixed(2)),
selfSlowSec:Number(Math.max(0,Math.min(1.5,selfSlowSec)).toFixed(2)),
equip,
customStrength:sig&&sig.customStrength?sig.customStrength :null,
customDrawback:sig&&sig.customDrawback?sig.customDrawback :null
};

const lists=_buildLists(prof);
prof.strengths=lists.strengths;
prof.drawbacks=lists.drawbacks;
_cache.set(cacheKey,prof);
return prof;
}

function computeEquippedLoadoutSummary(guSystem) {
const tot={
atkPct:0,hpPct:0,defPct:0,spdAdd:0,critAdd:0,lifestealAdd:0,mentalPct:0,cdRedPct:0,
activeCount:0
};
if (!guSystem|| !Array.isArray(guSystem.equippedGuSlots)) return tot;
for (let i=0;i<8;i++) {
const instId=guSystem.equippedGuSlots[i];
if (!instId) continue;
const gu=guSystem.getGuByInstanceId(instId);
if (!gu|| !gu.isRefined) continue;
const noFood=Boolean(gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu");
if (!noFood&&gu.hunger!==undefined&&gu.hunger<=0) continue;
const p=getProfile(gu,gu.rank);
if (!p|| !p.equip) continue;
tot.activeCount +=1;
tot.atkPct +=p.equip.atkPct||0;
tot.hpPct +=p.equip.hpPct||0;
tot.defPct +=p.equip.defPct||0;
tot.spdAdd +=p.equip.spdAdd||0;
tot.critAdd +=p.equip.critAdd||0;
tot.lifestealAdd +=p.equip.lifestealAdd||0;
tot.mentalPct +=p.equip.mentalPct||0;
tot.cdRedPct +=p.equip.cdRedPct||0;
}
// Clamp net buffs & trade-offs so builds stay meaningful and never break to <=0
tot.atkPct=Number(Math.max(-0.25,Math.min(0.65,tot.atkPct)).toFixed(3));
tot.hpPct=Number(Math.max(-0.25,Math.min(0.65,tot.hpPct)).toFixed(3));
tot.defPct=Number(Math.max(-0.30,Math.min(0.65,tot.defPct)).toFixed(3));
tot.spdAdd=Math.max(-55,Math.min(95,Math.round(tot.spdAdd)));
tot.critAdd=Number(Math.max(0,Math.min(0.32,tot.critAdd)).toFixed(3));
tot.lifestealAdd=Number(Math.max(0,Math.min(0.09,tot.lifestealAdd)).toFixed(3));
tot.mentalPct=Number(Math.max(-0.20,Math.min(0.60,tot.mentalPct)).toFixed(3));
tot.cdRedPct=Number(Math.max(0,Math.min(0.28,tot.cdRedPct)).toFixed(3));
return tot;
}

function formatEquipNetChips(tot) {
if (!tot||tot.activeCount<=0) return [];
const chips=[];
const fmtPct=(v,lbl,posCol,negCol)=>{
if (Math.abs(v)<0.005) return;
const s=v>0?`+${Math.round(v*100)}%` :`${Math.round(v*100)}%`;
chips.push({text:`${lbl} ${s}`,color:v>0?posCol :negCol,positive:v>0});
};
fmtPct(tot.atkPct,"⚔️ ATK","#7ef7c4","#ff6b6b");
fmtPct(tot.hpPct,"❤️ HP","#7ef7c4","#ff6b6b");
fmtPct(tot.defPct,"🛡️ DEF","#ffd700","#ff6b6b");
if (tot.spdAdd!==0) chips.push({text:`💨 SPD ${tot.spdAdd>0?"+" + tot.spdAdd :tot.spdAdd}`,color:tot.spdAdd>0?"#4ce6ff" :"#ff9f43",positive:tot.spdAdd>0});
fmtPct(tot.critAdd,"💥 Bạo Kích","#ffd700","#ff6b6b");
fmtPct(tot.lifestealAdd,"🩸 Hút Máu","#ff85c2","#ff6b6b");
fmtPct(tot.mentalPct,"🧠 Tinh Thần","#c278ff","#ff6b6b");
if (tot.cdRedPct>=0.005) chips.push({text:`⏳ CD -${Math.round(tot.cdRedPct*100)}%`,color:"#7ef7f0",positive:true});
return chips;
}

global.VanCoGuProfileSystem={
ROLE_LABELS,
getProfile,
computeEquippedLoadoutSummary,
formatEquipNetChips
};
})(window);

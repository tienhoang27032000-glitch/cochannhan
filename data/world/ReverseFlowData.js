(function (global) {
"use strict";

const ROGUELIKE_BOONS=[
// --- COMMON / RARE PURE MARTIAL ARTS & BODY BOONS (NO GU WORMS!) ---
{
id:"boon_iron_fist",rarity:"common",color:"#ff6b35",icon:"👊",
name:"Thiết Quyền Phá Thạch",
desc:"Tăng +30% sát thương toàn bộ cú Đấm [1] và Đá [2/3] trong lượt leo tầng.",
apply:(b)=>{b.dmgMult +=0.30;}
},
{
id:"boon_rapid_combo",rarity:"rare",color:"#7ef7f0",icon:"🥊",
name:"Liên Hoàn Quyền Cước",
desc:"Tăng +25% tầm đánh cận chiến & giảm 22% hồi chiêu cú Đấm [1].",
apply:(b)=>{b.reachMult +=0.25;b.punchCdMult *=0.78;}
},
{
id:"boon_swift_swim",rarity:"common",color:"#5cc995",icon:"💨",
name:"Đạp Lãng Kiện Bộ",
desc:"Tăng +22% tốc độ bơi ngược dòng & giảm 22% hồi chiêu Lướt Húc Vai [G].",
apply:(b)=>{b.spdMult +=0.22;b.cdMult *=0.82;}
},
{
id:"boon_vital_strike",rarity:"common",color:"#ffd700",icon:"🎯",
name:"Điểm Huyệt Thấu Xương",
desc:"Tăng +22% tỷ lệ Bạo Kích & +45% Sát Thương Bạo Kích khi đấm đá trúng điểm yếu.",
apply:(b)=>{b.critChance +=0.22;b.critMult +=0.45;}
},
{
id:"boon_blood_boil",rarity:"rare",color:"#e03e3e",icon:"🩸",
name:"Khí Huyết Sôi Trào",
desc:"Mỗi cú đấm đá trúng địch hồi 6% Sinh Mệnh theo sát thương & tăng +15% sát thương đấm đá (Tối đa 2 tầng).",
apply:(b)=>{b.lifesteal=Math.min(0.15,b.lifesteal + 0.06);b.dmgMult +=0.15;}
},
{
id:"boon_knockback_force",rarity:"common",color:"#dce8f2",icon:"💪",
name:"Kình Lực Hất Văng",
desc:"Tăng +55% lực đẩy lùi của mọi cú đấm đá & +15% sát thương cận chiến.",
apply:(b)=>{b.knockMult +=0.55;b.dmgMult +=0.15;}
},
{
id:"boon_heavy_shock",rarity:"rare",color:"#ff9f43",icon:"💥",
name:"Chấn Kình Phá Bọt",
desc:"Mỗi cú đấm thứ 3 tạo sóng nước chấn động lan ra kẻ địch xung quanh & làm choáng 0.7s.",
apply:(b)=>{b.thirdHitWave +=1;}
},
{
id:"boon_stomp_wave",rarity:"common",color:"#85c1e9",icon:"🌊",
name:"Đạp Sóng Toái Địa",
desc:"Mỗi lần Nhảy [SPACE] đạp mặt nước tạo sóng đẩy lùi, làm chậm 50% & gây sát thương địch xung quanh.",
apply:(b)=>{b.jumpWave +=1;}
},
{
id:"boon_shoulder_ram",rarity:"rare",color:"#ff7b29",icon:"🐂",
name:"Tấn Bộ Húc Vai",
desc:"Lướt Ngược Dòng [G] húc văng toàn bộ kẻ địch trên đường lướt, gây sát thương lớn & làm choáng 0.8s!",
apply:(b)=>{b.dashRam +=1;}
},
{
id:"boon_kick_mastery",rarity:"rare",color:"#4ce6ff",icon:"🦵",
name:"Toàn Phong Cước Pháp",
desc:"Giảm 28% hồi chiêu Đá Xoay [2/Q] & Phi Cước [3/E] và tăng +25% bán kính quét chân.",
apply:(b)=>{b.cdMult *=0.72;b.reachMult +=0.25;}
},
{
id:"boon_iron_body",rarity:"common",color:"#7ef7c4",icon:"🛡️",
name:"Kim Cương Thể Phách",
desc:"Hồi ngay 35% Sinh Mệnh và tạo lớp Kình Lực Hộ Thể (+20% HP tối đa) ở đầu mỗi tầng (Tối đa 2 tầng).",
apply:(b)=>{b.shieldPerFloor=Math.min(0.45,b.shieldPerFloor + 0.20);b.instantHealPct +=0.35;}
},
{
id:"boon_steady_stance",rarity:"common",color:"#3b8beb",icon:"🪨",
name:"Bàn Sơn Trụ Bộ",
desc:"Giảm 45% lực đẩy xuôi dòng của Nghịch Lưu Hà & giảm 15% sát thương đấm đá nhận vào.",
apply:(b)=>{b.currentResist=Math.min(0.85,b.currentResist + 0.45);b.dmgReduce=Math.min(0.55,b.dmgReduce + 0.15);}
},
// --- SUPREME PERSEVERANCE & BODY MASTERY BOONS (CHÍ TÔN — KHÔNG DÙNG CỔ!) ---
{
id:"sup_perseverance_will",rarity:"supreme",color:"#00e5ff",icon:"🌊",
name:"[Ý Chí Chí Tôn] Kiên Trì Bất Khuất",
desc:"MIỄN HOÀN TOÀN lực đẩy dòng nước Nghịch Lưu Hà + phản chấn 45% sát thương khi bị đánh cận chiến!",
apply:(b)=>{b.currentResist=1.0;b.reflectPct +=0.45;b.dmgReduce=Math.min(0.60,b.dmgReduce + 0.20);}
},
{
id:"sup_counter_brawler",rarity:"supreme",color:"#c2f0ff",icon:"🥊",
name:"[Võ Đạo Chí Tôn] Thiết Cước Liên Kích",
desc:"Mỗi cú Đấm [1] tự động nối kèm 1 cú Đá Quét phụ gây +45% sát thương & tăng +30% tầm đánh!",
apply:(b)=>{b.bonusKickOnPunch +=1;b.reachMult +=0.30;}
},
{
id:"sup_second_wind",rarity:"supreme",color:"#ffd700",icon:"🔥",
name:"[Ý Chí Chí Tôn] Bất Diệt Chấp Niệm",
desc:"Ý chí kiên trì nghịch thiên: Khi HP về 0, gượng dậy hồi 60% HP & hất văng toàn bộ địch (1 lần)!",
apply:(b)=>{b.revives +=1;}
},
{
id:"sup_overlord_body",rarity:"supreme",color:"#52e3a8",icon:"💪",
name:"[Thể Phách Chí Tôn] Nghịch Lưu Bá Thể",
desc:"Sinh lực dồi dào tự hồi 1.8% HP/giây & tăng +35% uy lực Đá Xoay [2/Q] và Phi Cước [3/E] (Tối đa 1 tầng)!",
apply:(b)=>{b.regenPctPerSec=Math.min(0.025,b.regenPctPerSec + 0.018);b.skillMult +=0.35;}
},
{
id:"sup_whirlwind_guard",rarity:"rare",color:"#a8e6ff",icon:"🌀",
name:"[Quyền Ý] Quyền Phong Hộ Thân",
desc:"Luồng quyền phong xoay quanh thân thể liên tục đánh văng & gây sát thương mọi kẻ địch áp sát.",
apply:(b)=>{b.auraBrawl +=1;}
},
{
id:"sup_shock_kick",rarity:"supreme",color:"#ffe066",icon:"⚡",
name:"[Võ Đạo Chí Tôn] Cực Ý Phá Lãng Cước",
desc:"Phi Cước [3/E] chấn động mặt sông làm choáng cứng toàn bộ kẻ địch trong 2.2 giây & +25% lực đấm đá!",
apply:(b)=>{b.stunAllOnUlt=true;b.dmgMult +=0.25;}
}
];

const MILESTONES=[
{floor:3,  title:"Nghịch Thủy Hành Giả", stones:280,  merit:120, itemId:"spirit_herb",         itemQty:3, desc:"Vượt qua Tầng 3 Nghịch Lưu Hà"},
{floor:5,  title:"Phá Lãng Võ Giả",     stones:650,  merit:220, itemId:"remnant_recipe",      itemQty:1, desc:"Vượt qua Tầng 5 Nghịch Lưu Hà"},
{floor:9,  title:"Kiên Trì Tiên Nhân",  stones:1600, merit:420, itemId:"soul_crystal",        itemQty:2, desc:"Vượt qua Tầng 9 Nghịch Lưu Hà"},
{floor:12, title:"Nghịch Lưu Chấp Niệm",stones:3600, merit:750, itemId:"hundred_year_ginseng",itemQty:3, desc:"Vượt qua Tầng 12 Nghịch Lưu Hà"},
{floor:15, title:"Nghịch Lưu Chi Chủ",  stones:8500, merit:1300,itemId:"immortal_stone",      itemQty:3, desc:"Vượt qua Tầng 15 Nghịch Lưu Hà"},
{floor:20, title:"Chí Tôn Kiên Trì",    stones:22000,merit:2500,itemId:"immortal_stone",      itemQty:8, desc:"Vượt qua Tầng 20 Nghịch Lưu Hà"}
];

const BOSS_POOL=[
{name:"Bạch Ngưng Băng (Quyền Cước)",  skinKey:"bach_ngung_bang",color:"#74eaff",icon:"👊"},
{name:"Hắc Lâu Lan (Đại Lực Quyền)",   skinKey:"hac_lau_lan",    color:"#ff9f43",icon:"💪"},
{name:"Phượng Cửu Ca (Chưởng Pháp)",   skinKey:"phuong_cuu_ca",  color:"#76d7c4",icon:"🦵"},
{name:"Hồng Liên Ảnh (Thiết Cước)",    skinKey:"hong_lien",      color:"#ff3b30",icon:"🔥"},
{name:"U Hồn Thể Phách (Tàn Bạo)",     skinKey:"u_hon",          color:"#b75cff",icon:"🥊"},
{name:"Tinh Tú Thân Ảnh (Trụ Bộ)",     skinKey:"tinh_tu",        color:"#4ce6ff",icon:"⭐"}
];

function rollThreeBoons(existingCounts={}) {
const pool=ROGUELIKE_BOONS.filter(b=>{
if (b.id==="sup_perseverance_will"&&(existingCounts[b.id]||0)>=1) return false;
if (b.id==="sup_shock_kick"&&(existingCounts[b.id]||0)>=1) return false;
if (b.id==="sup_second_wind"&&(existingCounts[b.id]||0)>=1) return false;
if (b.id==="sup_overlord_body"&&(existingCounts[b.id]||0)>=1) return false;
if (b.id==="boon_blood_boil"&&(existingCounts[b.id]||0)>=2) return false;
if (b.id==="boon_iron_body"&&(existingCounts[b.id]||0)>=2) return false;
if (b.id==="boon_steady_stance"&&(existingCounts[b.id]||0)>=2) return false;
if (b.id==="boon_vital_strike"&&(existingCounts[b.id]||0)>=2) return false;
if (b.id==="boon_rapid_combo"&&(existingCounts[b.id]||0)>=2) return false;
if (b.id==="boon_kick_mastery"&&(existingCounts[b.id]||0)>=2) return false;
return true;
});
const chosen=[];
const avail=[...pool];
for (let k=0;k<3&&avail.length>0;k++) {
const weights=avail.map(x=>x.rarity==="supreme"?16 :(x.rarity==="rare"?32 :52));
const tot=weights.reduce((a,b)=>a + b,0);
let r=Math.random()*tot;
let pickIdx=avail.length - 1;
for (let i=0;i<avail.length;i++) {
r -=weights[i];
if (r<=0) {pickIdx=i;break;}
}
chosen.push(avail.splice(pickIdx,1)[0]);
}
return chosen;
}

global.VanCoReverseFlowData={
ROGUELIKE_BOONS,
MILESTONES,
BOSS_POOL,
rollThreeBoons
};
})(window);

(function (global) {
"use strict";

// ==============================================================================
// HỆ THỐNG GIÁP ẢO (LINH CƯƠNG HỘ THỂ) & NỘI TẠI CHIẾN ĐẤU (CẢNH GIỚI + 21 ĐẠO)
// ==============================================================================

const REALM_PASSIVES=[
{
id:"rp_virtual_shield",
reqRank:1,
icon:"🔷",
color:"#4ce6ff",
name:"Linh Cương Hộ Thể (Giáp Ảo)",
shortDesc:"Khởi tạo thanh Giáp Ảo hấp thụ sát thương trước HP; tự hồi 9%/giây sau 4.5s rời giao tranh.",
detailFn:(r)=>`Giáp Ảo gốc = ${Math.round((0.18 + (r - 1)*0.03)*100)}% Max HP + DEF×1.8 (tăng thêm theo Gán Cổ Hộ Thể & Lưu Phái).`
},
{
id:"rp_shield_shatter",
reqRank:2,
icon:"⚡",
color:"#7ef7f0",
name:"Phản Chấn Phá Giáp",
shortDesc:"Khi Giáp Ảo bị đánh vỡ: nổ sóng xung kích gây 140% ATK đẩy lùi địch quanh thân & giảm 35% sát thương nhận vào trong 2.5s (Hồi 10s).",
detailFn:()=>"Tự động kích hoạt khi Giáp Ảo tụt từ >0 về 0 — chống bị áp sát dồn sát thương."
},
{
id:"rp_low_hp_fury",
reqRank:3,
icon:"🔥",
color:"#ff6b35",
name:"Huyết Chiến Bất Khuất",
shortDesc:"Khi Sinh Mệnh dưới 45%: +16% Sát Thương gây ra, +8% Tỷ Lệ Bạo Kích & giảm 12% Sát Thương nhận vào.",
detailFn:()=>"Càng lâm nguy càng hung hãn — giữ nhịp lật kèo trước Thủ Lĩnh."
},
{
id:"rp_kill_siphon",
reqRank:5,
icon:"💫",
color:"#7ef7c4",
name:"Trảm Sát Hồi Khí",
shortDesc:"Mỗi lần hạ gục kẻ địch: lập tức hồi +12% Giáp Ảo tối đa, +6% Tinh Thần & +4% Chân Nguyên (+0.18 Tiên Nguyên ở Tiên Cảnh).",
detailFn:()=>"Duy trì Giáp Ảo & Nguyên Khí liên tục khi cày ải đông quái."
},
{
id:"rp_immortal_anti_burst",
reqRank:6,
icon:"🌟",
color:"#ffd700",
name:"Tiên Thể Chống Sốc (Tiên Đạo)",
shortDesc:"Mỗi đòn đơn lẻ từ kẻ địch không thể lấy quá 38% tổng (Max HP + Giáp Ảo) & tăng +20% tốc độ hồi Giáp Ảo.",
detailFn:()=>"Đặc quyền Tiên Thể Lục Chuyển+: chống bốc hơi 1 đòn trước đại chiêu Cổ Tiên & Tôn Giả."
},
{
id:"rp_undying_will",
reqRank:8,
icon:"👑",
color:"#00e5ff",
name:"Bất Diệt Chấp Niệm (Cực Hạn)",
shortDesc:"Khi chịu đòn chí mạng (HP về 0): giữ lại 1 HP, lập tức hồi 35% HP + 60% Giáp Ảo & miễn thương 2.0s (Hồi 75s).",
detailFn:()=>"Ý chí nghịch thiên Bát Chuyển+: bảo toàn tính mạng trước tuyệt kỹ Cửu Chuyển Tôn Giả!"
}
];

const PATH_SIGNATURE_PASSIVES={
"Kiếm Đạo":{name:"Kiếm Ý Xuyên Tâm",icon:"⚔️",color:"#a8f0ff",desc:"Mỗi đòn đánh thứ 4 tăng +22% sát thương & xuyên +25% phòng ngự địch.",hitCycle:4,cycleDmgBonus:0.22,cycleArmorPen:0.25},
"Lực Đạo":{name:"Bá Lực Chấn Phách",icon:"💪",color:"#ff9f43",desc:"+25% sát thương Phá Thế & +16% sát thương lên mục tiêu đang Choáng/Phá Thế.",poiseMult:0.25,staggerDmgBonus:0.16,shieldBonusPct:0.08},
"Trí Đạo":{name:"Thiên Cơ Diệu Toán",icon:"♟️",color:"#7ef7f0",desc:"Mỗi lần tung Sát Chiêu lập tức hồi +14% Giáp Ảo & tăng +8% Bạo Kích trong 4s.",kmShieldPct:0.14,shieldBonusPct:0.10},
"Hồn Đạo":{name:"U Hồn Chấn Nhiếp",icon:"👻",color:"#c278ff",desc:"+12% sát thương lên mục tiêu có Khiên/Giáp & mỗi lần hạ địch hồi thêm +8% Tinh Thần.",vsShieldDmgBonus:0.12,killMentalBonus:0.08},
"Huyết Đạo":{name:"Huyết Hải Cuồng Chiến",icon:"🩸",color:"#ff4d4d",desc:"Đòn Bạo Kích hồi +5% Giáp Ảo & khi HP dưới 60% tăng thêm +14% sát thương.",critShieldPct:0.05,lowHpDmgBonus:0.14},
"Kim Đạo":{name:"Kim Cang Bất Hoại",icon:"🛡️",color:"#ffd700",desc:"+28% Giáp Ảo tối đa & khi còn Giáp Ảo phản chấn 18% sát thương nhận vào.",shieldBonusPct:0.28,shieldReflectPct:0.18},
"Thổ Đạo":{name:"Hậu Thổ Tải Vật",icon:"⛰️",color:"#d4af37",desc:"+26% Giáp Ảo tối đa & giảm 10% mọi sát thương nhận vào khi còn Giáp Ảo.",shieldBonusPct:0.26,shieldDr:0.10},
"Băng Đạo":{name:"Hàn Băng Hộ Giáp",icon:"❄️",color:"#74eaff",desc:"+22% Giáp Ảo tối đa & đòn đánh có 25% làm chậm 30% kẻ địch (tăng +12% ST lên địch bị chậm).",shieldBonusPct:0.22,slowDmgBonus:0.12},
"Thủy Đạo":{name:"Nghịch Lưu Nhu Thủy",icon:"💧",color:"#4ce6ff",desc:"+20% Giáp Ảo tối đa & +35% tốc độ tự hồi Giáp Ảo ngoài giao tranh.",shieldBonusPct:0.20,shieldRegenBonus:0.35},
"Mộc Đạo":{name:"Sinh Cơ Bất Tuyệt",icon:"🌿",color:"#5cc995",desc:"+15% Giáp Ảo tối đa & tự hồi +0.9% HP + 1.8% Giáp Ảo mỗi giây ngay cả trong chiến đấu.",shieldBonusPct:0.15,combatHpRegen:0.009,combatShieldRegen:0.018},
"Viêm Đạo":{name:"Phần Thiên Chi Viêm",icon:"🔥",color:"#ff6b35",desc:"+14% sát thương lên mục tiêu đang Thiêu Đốt/Chảy Máu & đòn Bạo Kích nổ thêm tàn lửa AoE.",dotDmgBonus:0.14,critSplashPct:0.22},
"Lôi Đạo":{name:"Cửu Thiên Lôi Phạt",icon:"⚡",color:"#c278ff",desc:"Mỗi đòn thứ 4 giáng thêm tia sét phụ (+18% sát thương) & +6% Bạo Kích.",hitCycle:4,cycleDmgBonus:0.18,extraCrit:0.06},
"Phong Đạo":{name:"Ngự Phong Vô Ảnh",icon:"🌪️",color:"#7ef7c4",desc:"+12% né tránh nội tại trước đòn đánh thường & lướt Tàn Ảnh hồi +10% Giáp Ảo.",dodgeChance:0.12,dashShieldPct:0.10},
"Quang Đạo":{name:"Thái Dương Diệu Quang",icon:"☀️",color:"#ffe066",desc:"+14% sát thương lên Thủ Lĩnh/Tinh Anh & +12% Giáp Ảo tối đa.",bossDmgBonus:0.14,shieldBonusPct:0.12},
"Ám Đạo":{name:"U Ảnh Thích Sát",icon:"🌑",color:"#9fa8da",desc:"+18% sát thương lên địch đầy máu (>75% HP) & +10% né tránh nội tại.",highHpDmgBonus:0.18,dodgeChance:0.10},
"Độc Đạo":{name:"Vạn Độc Thực Tâm",icon:"🧪",color:"#7ed957",desc:"+16% sát thương lên địch đang trúng Độc/Bất Lợi & giảm 10% sát thương địch trúng độc gây ra.",dotDmgBonus:0.16,poisonedEnemyDr:0.10},
"Âm Đạo":{name:"Phượng Minh Chấn Hồn",icon:"🎵",color:"#85c1e9",desc:"+18% sát thương Phá Thế & giảm 12% sát thương khi bị nhiều địch vây quanh.",poiseMult:0.18,shieldDr:0.08,shieldBonusPct:0.12},
"Thời Gian Đạo":{name:"Quang Âm Lưu Chuyển",icon:"⏳",color:"#ffeaa7",desc:"Giảm 1.2s trễ chờ hồi Giáp Ảo & +25% tốc độ hồi Giáp Ảo.",shieldDelayReduce:1.2,shieldRegenBonus:0.25,shieldBonusPct:0.12},
"Không Gian Đạo":{name:"Hư Không Trốn Ảnh",icon:"🌌",color:"#a29bfe",desc:"+14% né tránh nội tại & lướt Tàn Ảnh lập tức nạp +12% Giáp Ảo.",dodgeChance:0.14,dashShieldPct:0.12},
"Luyện Đạo":{name:"Luyện Thiên Cố Thể",icon:"⚗️",color:"#f7c948",desc:"+18% Giáp Ảo tối đa & tăng +10% uy lực toàn bộ Cổ Trùng & Sát Chiêu.",shieldBonusPct:0.18,flatDmgBonus:0.10},
"Vận Đạo":{name:"Hồng Vận Tề Thiên",icon:"🍀",color:"#ffd700",desc:"+10% Tỷ Lệ Bạo Kích & mỗi đòn Bạo Kích hồi +6% Giáp Ảo.",extraCrit:0.10,critShieldPct:0.06},
"Nô Đạo":{name:"Vạn Thú Hộ Chủ",icon:"🐺",color:"#5cc995",desc:"+18% Giáp Ảo tối đa & giảm 12% sát thương nhận vào khi đang có Giáp Ảo.",shieldBonusPct:0.18,shieldDr:0.12}
};

function getPathPassive(mainPath) {
return PATH_SIGNATURE_PASSIVES[mainPath]||PATH_SIGNATURE_PASSIVES["Quang Đạo"];
}

function getUnlockedRealmPassives(rank=1) {
const r=Math.max(1,Math.floor(Number(rank)||1));
return REALM_PASSIVES.map(p=>({
...p,
unlocked:r>=p.reqRank,
detail:typeof p.detailFn==="function"?p.detailFn(r) :p.shortDesc
}));
}

function computeVirtualShieldStats(player,aperture,roleB,eqB) {
const r=(aperture&&aperture.rank)?Math.max(1,Math.min(9,aperture.rank)) :1;
const isImm=Boolean(aperture&&aperture.isImmortal);
const maxHp=Math.max(50,Number(player&&player.maxHp)||110);
const def=Math.max(0,Number(player&&player.def)||6);
const hpRatio=0.18 + (r - 1)*0.03;
const fromHp=Math.round(maxHp*hpRatio);
const fromDef=Math.round(def*1.8);
const baseShield=fromHp + fromDef;

const pp=getPathPassive(player&&player.mainPath);
const pathPct=pp&&pp.shieldBonusPct?pp.shieldBonusPct :0;
const rolePct=(roleB&&roleB.defPct)?Number((roleB.defPct*0.65).toFixed(3)) :0;
const eqPct=(eqB&&eqB.defPct)?Number((Math.max(0,eqB.defPct)*0.55).toFixed(3)) :0;
const totalMult=Number((1 + pathPct + rolePct + eqPct).toFixed(3));
const maxVirtualShield=Math.max(25,Math.round(baseShield*totalMult));

const baseDelay=4.5;
const regenDelaySec=Math.max(2.0,Number((baseDelay - ((pp&&pp.shieldDelayReduce)||0)).toFixed(2)));
const regenRatePct=Number((0.09*(1 + (isImm?0.20 :0) + ((pp&&pp.shieldRegenBonus)||0))).toFixed(4));

return {
maxVirtualShield,
hpRatio,
fromHp,
fromDef,
baseShield,
pathPct,
rolePct,
eqPct,
totalMult,
regenDelaySec,
regenRatePct,
pathPassive:pp
};
}

function evaluateCombatModifiers(player,target,sourceEffect={}) {
const out={dmgBonus:0,critBonus:0,armorPenBonus:0,poiseBonusMult:0,cycleTriggered:false,cycleLabel:""};
if (!player) return out;
const r=(player.aperture&&player.aperture.rank)?player.aperture.rank :1;
const pp=getPathPassive(player.mainPath);

if (r>=3&&player.maxHp>0&&(player.hp / player.maxHp)<0.45) {
out.dmgBonus +=0.16;
out.critBonus +=0.08;
}

if (pp) {
if (pp.flatDmgBonus) out.dmgBonus +=pp.flatDmgBonus;
if (pp.extraCrit) out.critBonus +=pp.extraCrit;
if (pp.poiseMult) out.poiseBonusMult +=pp.poiseMult;
if (pp.lowHpDmgBonus&&player.maxHp>0&&(player.hp / player.maxHp)<0.60) {
out.dmgBonus +=pp.lowHpDmgBonus;
}
if (target) {
if (pp.staggerDmgBonus&&((target.staggeredTimer||0)>0||(target.stunTimer||0)>0)) {
out.dmgBonus +=pp.staggerDmgBonus;
}
if (pp.vsShieldDmgBonus&&(target.shieldHp||0)>0) {
out.dmgBonus +=pp.vsShieldDmgBonus;
}
if (pp.slowDmgBonus&&(target.slowTimer||0)>0) {
out.dmgBonus +=pp.slowDmgBonus;
}
if (pp.dotDmgBonus&&Array.isArray(target.statusEffects)&&target.statusEffects.length>0) {
out.dmgBonus +=pp.dotDmgBonus;
}
if (pp.bossDmgBonus&&(target.isBoss||target.isElite||target.isVenerable)) {
out.dmgBonus +=pp.bossDmgBonus;
}
if (pp.highHpDmgBonus&&(target.maxHp||0)>0&&(target.hp / target.maxHp)>=0.75) {
out.dmgBonus +=pp.highHpDmgBonus;
}
}
if (pp.hitCycle&&pp.hitCycle>1) {
player._passiveHitCounter=((player._passiveHitCounter||0) + 1) % pp.hitCycle;
if (player._passiveHitCounter===0) {
out.dmgBonus +=pp.cycleDmgBonus||0.18;
if (pp.cycleArmorPen) out.armorPenBonus +=pp.cycleArmorPen;
out.cycleTriggered=true;
out.cycleLabel=`${pp.icon} ${pp.name}!`;
}
}
}
return out;
}

global.VanCoPassiveSystem={
REALM_PASSIVES,
PATH_SIGNATURE_PASSIVES,
getPathPassive,
getUnlockedRealmPassives,
computeVirtualShieldStats,
evaluateCombatModifiers
};
})(window);

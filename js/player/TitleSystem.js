(function (global) {
"use strict";

const JIANGHU_TITLES=[
{
id:"so_nhap_co_do",
name:"🌱 Sơ Nhập Cổ Đồ",
color:"#b8d4c8",
reqText:"Bước chân vào con đường tu hành Cổ Đạo",
bonuses:{hp:25,atk:2},
check:()=>true
},
{
id:"ngu_vuc_hanh_gia",
name:"🌍 Ngũ Vực Hành Giả",
color:"#7ef7c4",
reqText:"Khám phá từ 6 Ngôi Làng / Thành Thị trên Ngũ Vực",
bonuses:{hp:90,atk:9,spd:6},
check:(g)=>Boolean(g&&g.fiveRegions&&(g.fiveRegions.totalSettlementsFound||0)>=6)
},
{
id:"van_ly_thanh_chu",
name:"🏯 Vạn Lý Thành Chủ",
color:"#ffd700",
reqText:"Khám phá 18 Làng/Thành & thắng 2 phiên Đấu Giá Ngầm",
bonuses:{hp:240,atk:22,def:14,tradeDiscount:0.05},
check:(g)=>Boolean(g&&g.fiveRegions&&(g.fiveRegions.totalSettlementsFound||0)>=18&&(g.fiveRegions.auctionsWon||0)>=2)
},
{
id:"tu_phuong_kieu_hung",
name:"⚔️ Tứ Phương Kiêu Hùng",
color:"#ff9f43",
reqText:"Đánh bại 8 Tán Tu / Kiếp Phỉ ngoài hoang dã Ngũ Vực",
bonuses:{hp:180,atk:20,def:10},
check:(g)=>Boolean(g&&g.fiveRegions&&(g.fiveRegions.brawlsWon||0)>=8)
},
{
id:"bach_thu_chi_vuong",
name:"🐾 Bách Thú Chi Vương",
color:"#5cc995",
reqText:"Gặp 12 loài trong Đồ Giám & thuần dưỡng 4 Linh Thú Phúc Địa",
bonuses:{hp:160,atk:14,def:10},
check:(g)=>{
const bl=g&&g.blessedLand;
if (!bl) return false;
const disc=Array.isArray(bl.discoveredSpecies)?bl.discoveredSpecies.length :0;
const tamed=Array.isArray(bl.tamedWildlife)?bl.tamedWildlife.length :0;
return disc>=12&&tamed>=4;
}
},
{
id:"van_linh_chi_chu",
name:"🦄 Vạn Linh Chi Chủ",
color:"#e0aaff",
reqText:"Gặp đủ 20/20 loài sinh vật & thuần dưỡng 8 Linh Thú",
bonuses:{hp:420,atk:32,def:22,mental:25},
check:(g)=>{
const bl=g&&g.blessedLand;
if (!bl) return false;
const disc=Array.isArray(bl.discoveredSpecies)?bl.discoveredSpecies.length :0;
const tamed=Array.isArray(bl.tamedWildlife)?bl.tamedWildlife.length :0;
return disc>=20&&tamed>=8;
}
},
{
id:"nghich_thuy_hanh_gia",
name:"🌊 Nghịch Thủy Hành Giả",
color:"#4ce6ff",
reqText:"Vượt qua Tầng 5 trong Nghịch Lưu Hà (Vô Tận)",
bonuses:{hp:130,atk:12,def:8},
check:(g)=>Boolean(g&&g.reverseFlow&&(g.reverseFlow.bestFloor||0)>=5)
},
{
id:"nghich_luu_chi_chu",
name:"👑 Nghịch Lưu Chi Chủ",
color:"#00e5ff",
reqText:"Vượt qua Tầng 15 trong Nghịch Lưu Hà (Vô Tận)",
bonuses:{hp:480,atk:38,def:26,spd:10},
check:(g)=>Boolean(g&&g.reverseFlow&&(g.reverseFlow.bestFloor||0)>=15)
},
{
id:"co_oc_tong_su",
name:"🏛️ Cổ Ốc Tông Sư",
color:"#f7c948",
reqText:"Lắp ghép thành công từ 3 tòa Tiên Cổ Ốc",
bonuses:{hp:340,atk:26,def:22},
check:(g)=>Boolean(g&&g.guHouse&&typeof g.guHouse.getOwnedHouseIds==="function"&&g.guHouse.getOwnedHouseIds().length>=3)
},
{
id:"van_oc_chi_ton",
name:"🌌 Vạn Ốc Chí Tôn",
color:"#c278ff",
reqText:"Lắp ghép thành công từ 6 tòa Tiên Cổ Ốc",
bonuses:{hp:850,atk:65,def:45},
check:(g)=>Boolean(g&&g.guHouse&&typeof g.guHouse.getOwnedHouseIds==="function"&&g.guHouse.getOwnedHouseIds().length>=6)
},
{
id:"sat_chieu_dai_su",
name:"⚡ Sát Chiêu Đại Sư",
color:"#ff6b35",
reqText:"Đưa 1 Sát Chiêu lên cảnh giới Đại Thành (300+ thuần thục)",
bonuses:{hp:180,atk:24,mental:15},
check:(g)=>{
const moves=(g&&g.guSystem&&Array.isArray(g.guSystem.savedKillerMoves))?g.guSystem.savedKillerMoves :[];
return moves.some(m=>(m.masteryExp||0)>=300);
}
},
{
id:"luyen_dao_tong_su",
name:"⚗️ Luyện Đạo Tông Sư",
color:"#7ef7f0",
reqText:"Sở hữu từ 12 Cổ Trùng đã luyện hóa hoàn chỉnh",
bonuses:{hp:140,mental:15,refinementBonus:0.04},
check:(g)=>{
const list=(g&&g.guSystem&&Array.isArray(g.guSystem.ownedGuList))?g.guSystem.ownedGuList :[];
return list.filter(x=>x&&x.isRefined).length>=12;
}
},
{
id:"phuc_dia_ho_ve",
name:"🛡️ Phúc Địa Hộ Vệ",
color:"#38e8a8",
reqText:"Phòng thủ thành công 3 lần bảo vệ Phúc Địa",
bonuses:{hp:260,atk:16,def:22},
check:(g)=>Boolean(g&&g.blessedLand&&(g.blessedLand.defensesWon||0)>=3)
},
{
id:"co_tien_chi_ton",
name:"🌟 Cổ Tiên Chí Tôn",
color:"#ffd700",
reqText:"Đột phá Phá Khiếu Thăng Tiên đạt Lục Chuyển trở lên",
bonuses:{hp:1200,atk:90,def:60,mental:40},
check:(g)=>Boolean(g&&g.aperture&&(g.aperture.isImmortal||(g.aperture.rank||1)>=6))
}
];

function getTitleById(id) {
return JIANGHU_TITLES.find(t=>t.id===id)||JIANGHU_TITLES[0];
}

function formatTitleBonuses(t) {
if (!t|| !t.bonuses) return "";
const b=t.bonuses;
const parts=[];
if (b.hp) parts.push(`+${b.hp} HP`);
if (b.atk) parts.push(`+${b.atk} ATK`);
if (b.def) parts.push(`+${b.def} DEF`);
if (b.spd) parts.push(`+${b.spd} SPD`);
if (b.mental) parts.push(`+${b.mental} 🧠`);
if (b.tradeDiscount) parts.push(`-${Math.round(b.tradeDiscount*100)}% Giá Chợ`);
if (b.refinementBonus) parts.push(`+${Math.round(b.refinementBonus*100)}% Tỷ Lệ Luyện Cổ`);
return parts.join(" • ");
}

function evaluateAndUnlock(game,notify=true) {
const pl=game&&game.player;
if (!pl) return [];
if (!Array.isArray(pl.unlockedTitles)) pl.unlockedTitles=["so_nhap_co_do"];
if (!pl.unlockedTitles.includes("so_nhap_co_do")) pl.unlockedTitles.unshift("so_nhap_co_do");
if (!pl.equippedTitleId) pl.equippedTitleId="so_nhap_co_do";

const newlyUnlocked=[];
for (const t of JIANGHU_TITLES) {
if (pl.unlockedTitles.includes(t.id)) continue;
let ok=false;
try {ok=Boolean(t.check(game));} catch (e) {ok=false;}
if (ok) {
pl.unlockedTitles.push(t.id);
newlyUnlocked.push(t);
if (notify&&game.ui&&typeof game.ui.addLog==="function") {
game.ui.addLog(`🏅 [DANH HIỆU MỚI] Đã mở khóa danh hiệu 【${t.name}】 (${formatTitleBonuses(t)})!`,"loot");
}
}
}
return newlyUnlocked;
}

global.VanCoTitleSystem={
JIANGHU_TITLES,
getTitleById,
formatTitleBonuses,
evaluateAndUnlock
};
})(window);

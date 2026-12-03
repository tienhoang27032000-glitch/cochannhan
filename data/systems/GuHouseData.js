(function (global) {
"use strict";

const MAX_EQUIPPED_GU_HOUSES=3;

const GU_HOUSES=[
{
id:"bach_cot_xa",
role:"attack",
roleLabel:"⚔️ Công Kích",
name:"Bạch Cốt Xa",
tierLabel:"Phàm Cổ Ốc • Nhị Chuyển",
rank:2,
reqRank:1,
path:"Kim Đạo",
icon:"🦴",
color:"#dce8f2",
accent:"#7ef7f0",
requiredGuIds:["thiet_bi_gu","thiet_cot_gu","thanh_phong_gu","phong_nhan_gu"],
assembleCost:{stones:150,immortalStones:0,itemId:"bronze_ore",itemCount:2},
baseShield:460,
baseTurretDmg:38,
turretInterval:0.85,
turretRange:390,
turretShots:2,
turretColor:"#e6f2fa",
speedMult:1.15,
ultimate:{
name:"Bạch Cốt Trùng Trận",
icon:"🦴",
cooldown:9.0,
essenceCost:18,
powerMult:3.6,
desc:"Phóng 8 mũi Cốt Thương xoay vòng kèm chấn động gây Choáng 1.5s toàn bộ kẻ địch xung quanh."
},
desc:"Chiến xa bằng bạch cốt của Hôi Cốt Tài Tuấn. Vừa lướt nhanh bằng Phong Luân, vừa tự động phóng cốt thương liên hoàn xuyên phá đội hình địch."
},
{
id:"thanh_moc_linh_cu",
role:"support",
roleLabel:"✨ Phụ Trợ",
name:"Thanh Mộc Linh Cư",
tierLabel:"Phàm Cổ Ốc • Tam Chuyển",
rank:3,
reqRank:2,
path:"Mộc Đạo",
icon:"🌿",
color:"#5cc995",
accent:"#7ef7c4",
requiredGuIds:["hoi_xuong_gu","tich_nhuc_gu","moc_linh_giap_gu","phong_nhan_gu"],
assembleCost:{stones:360,immortalStones:0,itemId:"spirit_herb",itemCount:3},
baseShield:960,
baseTurretDmg:72,
turretInterval:0.82,
turretRange:415,
turretShots:3,
turretColor:"#5cc995",
regenHpPerSec:14,
speedMult:1.16,
ultimate:{
name:"Vạn Mộc Sinh Cơ Trận",
icon:"🌿",
cooldown:9.5,
essenceCost:20,
powerMult:3.5,
desc:"Bùng phát Bão Lá Linh Mộc quấn trói Choáng địch, lập tức hồi 35% Sinh Mệnh Cổ Sư & 35% Hộ Thuẫn Cổ Ốc!"
},
desc:"Linh cư bằng cổ mộc ngàn năm kết hợp Phong Đạo. Khi lái sẽ liên tục tỏa sinh cơ hồi phục Sinh Mệnh và bắn phiến lá ngọc truy kích."
},
{
id:"huyet_ha_xa",
role:"attack",
roleLabel:"⚔️ Công Kích",
name:"Huyết Hà Xa",
tierLabel:"Linh Cổ Ốc • Tứ Chuyển",
rank:4,
reqRank:3,
path:"Huyết Đạo",
icon:"🩸",
color:"#e03e3e",
accent:"#ff8a8a",
requiredGuIds:["huyet_nguyet_gu","huyet_tich_gu","huyet_lo_gu","huyet_sat_nhan_gu"],
assembleCost:{stones:680,immortalStones:0,itemId:"beast_blood_core",itemCount:3},
baseShield:1750,
baseTurretDmg:130,
turretInterval:0.78,
turretRange:440,
turretShots:3,
turretColor:"#ff4d4d",
lifesteal:0.22,
speedMult:1.22,
ultimate:{
name:"Huyết Hà Thao Thiên",
icon:"🩸",
cooldown:10.0,
essenceCost:24,
powerMult:4.0,
desc:"Gọi sóng máu càn quét diện rộng + phóng 10 Huyết Nhận truy kích và tự hồi 30% Hộ Thuẫn Cổ Ốc!"
},
desc:"Ma đạo chiến xa nổi tiếng của Huyết Hải Lão Tổ. Lướt trên sóng huyết, mỗi phát bắn tự động hút 22% máu tự sửa chữa Hộ Thuẫn Cổ Ốc."
},
{
id:"han_suong_bang_dien",
role:"defense",
roleLabel:"🛡️ Phòng Ngự",
name:"Hàn Sương Băng Điện",
tierLabel:"Linh Cổ Ốc • Ngũ Chuyển",
rank:5,
reqRank:4,
path:"Băng Đạo",
icon:"❄️",
color:"#74eaff",
accent:"#d6f7ff",
requiredGuIds:["han_bang_gu","tuyet_ngan_gu","bang_nhan_gu","bang_tuyet_phong_gu"],
assembleCost:{stones:1350,immortalStones:0,itemId:"moon_orchid",itemCount:4},
baseShield:3600,
baseTurretDmg:260,
turretInterval:0.74,
turretRange:465,
turretShots:3,
turretColor:"#74eaff",
chillSlow:0.55,
speedMult:1.20,
ultimate:{
name:"Băng Phong Vạn Lý",
icon:"❄️",
cooldown:10.5,
essenceCost:28,
powerMult:4.2,
desc:"Giáng xuống 10 Băng Thương xoay vòng + Bão Tuyết đóng băng toàn bộ kẻ địch xung quanh & hồi 35% Hộ Thuẫn!"
},
desc:"Băng cung lưu động kết tinh từ Hàn Sương Cực Bắc. Tỏa hàn khí làm chậm 55% mọi mục tiêu trúng đạn và chống chịu cực bền."
},
{
id:"can_thuy_lau_dai",
role:"defense",
roleLabel:"🛡️ Phòng Ngự",
name:"Cận Thủy Lâu Đài",
tierLabel:"Tiên Cổ Ốc • Lục Chuyển",
rank:6,
reqRank:5,
path:"Thủy Đạo",
icon:"🌊",
color:"#4ce6ff",
accent:"#7ef7f0",
requiredGuIds:["thuy_tien_gu","thuy_tien_giap_gu","xoay_nuoc_gu","thuy_long_gu"],
assembleCost:{stones:2200,immortalStones:0,itemId:"spirit_herb",itemCount:4},
baseShield:7400,
baseTurretDmg:530,
turretInterval:0.72,
turretRange:490,
turretShots:3,
turretColor:"#4ce6ff",
chillSlow:0.45,
speedMult:1.20,
ultimate:{
name:"Thủy Nguyệt Kính Hoa",
icon:"🌊",
cooldown:11.0,
essenceCost:0.8,
powerMult:4.4,
desc:"Bùng phát Băng Thủy Toàn Phong đóng băng kẻ địch trong bán kính lớn và hồi ngay 40% Hộ Thuẫn Cổ Ốc!"
},
desc:"Tiên Cổ Ốc lừng danh của Linh Duyên Trai Trung Châu. Mái ngói lưu ly bồng bềnh trên sóng nước, tự động phóng Thủy Long Tiễn làm chậm quần địch."
},
{
id:"kinh_hong_loan_dau_dai",
role:"attack",
roleLabel:"⚔️ Công Kích",
name:"Kinh Hồng Loạn Đấu Đài",
tierLabel:"Tiên Cổ Ốc • Thất Chuyển",
rank:7,
reqRank:6,
path:"Lôi Đạo",
icon:"⚡",
color:"#ff9f43",
accent:"#b75cff",
requiredGuIds:["dien_nhan_gu","loi_duc_gu","cuong_loi_gu","hoa_long_gu","hoa_phuong_gu"],
assembleCost:{stones:5800,immortalStones:3,itemId:"red_iron_ore",itemCount:5},
baseShield:21500,
baseTurretDmg:1950,
turretInterval:0.64,
turretRange:540,
turretShots:4,
turretColor:"#ff9f43",
speedMult:1.30,
ultimate:{
name:"Kinh Hồng Lôi Hỏa Phá Thiên",
icon:"⚡",
cooldown:11.0,
essenceCost:1.1,
powerMult:4.9,
desc:"Kích phát chuỗi Lôi Đình nhảy 6 mục tiêu + 10 cầu Hỏa Phượng thiêu đốt hủy diệt toàn chiến trường!"
},
desc:"Tiên Cổ Ốc công phạt dữ dội bậc nhất với tốc độ bay +30%, kết hợp Lôi Đạo và Viêm Đạo đốt cháy mọi vật cản."
},
{
id:"dong_hai_long_cung",
role:"defense",
roleLabel:"🛡️ Phòng Ngự",
name:"Đông Hải Long Cung",
tierLabel:"Tiên Cổ Ốc • Thất Chuyển",
rank:7,
reqRank:6,
path:"Thủy Đạo",
icon:"🐉",
color:"#ffd700",
accent:"#4ce6ff",
requiredGuIds:["kim_long_gu","thuy_long_gu","thai_co_long_luc_gu","kim_chung_trao_gu","nghich_luu_ho_than_gu"],
assembleCost:{stones:6500,immortalStones:3,itemId:"jade_bone",itemCount:4},
baseShield:25000,
baseTurretDmg:1880,
turretInterval:0.68,
turretRange:540,
turretShots:4,
turretColor:"#ffd700",
speedMult:1.26,
ultimate:{
name:"Long Uy Chấn Hải",
icon:"🐉",
cooldown:11.5,
essenceCost:1.2,
powerMult:4.8,
desc:"Bắn 3 đạo Long Quang Trụ xuyên thấu toàn chiến trường kèm sóng chấn động làm Choáng Boss!"
},
desc:"Tiên Cổ Ốc huyền thoại ẩn sâu đáy Đông Hải. Kim trụ chạm rồng tỏa uy áp vạn cổ, hộ thuẫn kiên cố bậc nhất."
},
{
id:"u_minh_hon_dien",
role:"support",
roleLabel:"✨ Phụ Trợ",
name:"U Minh Hồn Điện",
tierLabel:"Chí Tôn Cổ Ốc • Bát Chuyển",
rank:8,
reqRank:7,
path:"Hồn Đạo",
icon:"👻",
color:"#c278ff",
accent:"#7ef7f0",
requiredGuIds:["quy_dien_hoa_gu","hon_khieu_gu","u_minh_hon_gu","dang_hon_tien_gu","thuc_hon_tien_gu"],
assembleCost:{stones:16500,immortalStones:7,itemId:"soul_crystal",itemCount:6},
baseShield:72000,
baseTurretDmg:6100,
turretInterval:0.60,
turretRange:580,
turretShots:4,
turretColor:"#c278ff",
lifesteal:0.25,
speedMult:1.26,
ultimate:{
name:"Vạn Hồn Thôn Thiên Trận",
icon:"👻",
cooldown:11.8,
essenceCost:1.5,
powerMult:5.3,
desc:"Bùng nổ Hồn Khiếu Chấn Đãng gây Choáng + phóng 12 Quỷ Hồn truy kích hút 30% Sinh Mệnh & hồi 40% Hộ Thuẫn!"
},
desc:"Tiên Cổ Ốc Ma Đạo mang sát ý U Hồn Ma Tôn, liên tục phóng Hồn Tiễn truy kích hút sinh lực bồi đắp cho chủ nhân."
},
{
id:"chan_duong_lau",
role:"support",
roleLabel:"✨ Phụ Trợ",
name:"Bát Thập Bát Giác Chân Dương Lâu",
tierLabel:"Chí Tôn Cổ Ốc • Bát Chuyển",
rank:8,
reqRank:7,
path:"Vận Đạo",
icon:"🏛️",
color:"#ffe066",
accent:"#ff9f43",
requiredGuIds:["cam_ly_van_gu","tinh_quang_gu","cau_thi_van_tien_gu","kiep_van_dan_tien_gu","chu_van_oa_tien_gu"],
assembleCost:{stones:18000,immortalStones:8,itemId:"soul_crystal",itemCount:5},
baseShield:80000,
baseTurretDmg:5900,
turretInterval:0.62,
turretRange:590,
turretShots:4,
turretColor:"#ffe066",
speedMult:1.24,
ultimate:{
name:"Chân Dương Phổ Chiếu",
icon:"☀️",
cooldown:12.0,
essenceCost:1.6,
powerMult:5.2,
desc:"Phóng 12 chùm Thái Dương Vận Quang hủy diệt tứ phía, hồi 45% Hộ Thuẫn và kích hoạt Chiến Ý Bạo Kích!"
},
desc:"Tiên Cổ Ốc trấn tộc của Cự Dương Tiên Tôn tại Vương Đình Bắc Nguyên. Tháp bát giác hoàng kim tỏa ánh dương bất diệt, xoay chuyển khí vận trời đất."
},
{
id:"van_kiem_tien_dien",
role:"attack",
roleLabel:"⚔️ Công Kích",
name:"Vô Cực Vạn Kiếm Tiên Điện",
tierLabel:"Chí Tôn Tiên Cổ Ốc • Cửu Chuyển",
rank:9,
reqRank:8,
path:"Kiếm Đạo",
icon:"🌌",
color:"#c2f0ff",
accent:"#b75cff",
requiredGuIds:["phi_kiem_tien_gu","kiem_don_tien_gu","kiem_mi_tien_gu","thien_phong_kiem_gu","dinh_tien_du_gu"],
assembleCost:{stones:45000,immortalStones:16,itemId:"soul_crystal",itemCount:8},
baseShield:245000,
baseTurretDmg:19800,
turretInterval:0.55,
turretRange:650,
turretShots:5,
turretColor:"#a8f0ff",
speedMult:1.32,
ultimate:{
name:"Vạn Kiếm Quy Tông • Tru Tiên Trận",
icon:"⚔️",
cooldown:12.5,
essenceCost:2.2,
powerMult:5.8,
desc:"Phóng 14 thanh Tiên Kiếm tự truy kích + 4 đạo Kiếm Quang Trụ xé rách hư không, quét sạch Tôn Giả!"
},
desc:"Tòa Tiên Điện tối thượng kết hợp tinh hoa Kiếm Đạo và Không Gian Đạo. Lơ lửng giữa tinh vân, vạn kiếm hộ thân tự động trảm sát bất kỳ kẻ địch nào tiến gần."
}
];

function getGuHouseById(id) {
return GU_HOUSES.find(h=>h.id===id)||null;
}

function getUpgradeCost(house,curLevel) {
const lv=Math.max(1,Number(curLevel)||1);
const baseS=house.assembleCost.stones||200;
const baseImm=house.assembleCost.immortalStones||0;
const stones=Math.round(baseS*(0.55 + lv*0.45 + lv*lv*0.14));
const imm=baseImm>0
?Math.max(1,Math.round(baseImm*(0.35 + lv*0.25 + Math.pow(lv,1.5)*0.08)))
:(lv>=6?Math.max(1,lv - 4) :0);
return {stones,immortalStones:imm};
}

function computeGuHouseStats(house,level=1,player=null) {
const lv=Math.max(1,Math.min(10,Number(level)||1));
const shieldLvMult=1 + (lv - 1)*0.18;
const dmgLvMult=1 + (lv - 1)*0.16;
const daoAmp=(player&&typeof player.calculateDaoAmplification==="function")
?Math.min(4.0,player.calculateDaoAmplification(house.path,[]).multiplier)
:1.0;
const maxShield=Math.round(house.baseShield*shieldLvMult*(0.85 + daoAmp*0.15));
const turretDmg=Math.round(house.baseTurretDmg*dmgLvMult*daoAmp);
const ultDmg=Math.round(turretDmg*(house.ultimate.powerMult||4.0));
return {maxShield,turretDmg,ultDmg,daoAmp,level:lv};
}

global.VanCoGuHouseData={
MAX_EQUIPPED_GU_HOUSES,
GU_HOUSES,
getGuHouseById,
getUpgradeCost,
computeGuHouseStats
};
})(window);
